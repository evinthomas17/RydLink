"""Tests for Module 1 authentication backend."""

from datetime import timedelta
from django.utils import timezone
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User, EmailOTP, PasswordResetToken


class UserModelTest(TestCase):
    """Tests for the custom User model."""

    def test_create_user(self):
        user = User.objects.create_user(
            email="test@example.com",
            password="SecurePass123",
            first_name="John",
            last_name="Doe",
            phone="1234567890",
        )
        self.assertEqual(user.email, "test@example.com")
        self.assertTrue(user.check_password("SecurePass123"))
        self.assertFalse(user.email_verified)
        self.assertTrue(user.is_active)
        self.assertEqual(user.get_full_name(), "John Doe")

    def test_create_user_email_normalization(self):
        user = User.objects.create_user(
            email="Test@Example.COM",
            password="SecurePass123",
        )
        # Django normalize_email lowercases the domain part only
        self.assertEqual(user.email, "Test@example.com")

    def test_create_user_unique_email(self):
        User.objects.create_user(
            email="test@example.com",
            password="SecurePass123",
        )
        with self.assertRaises(Exception):
            User.objects.create_user(
                email="test@example.com",
                password="SecurePass123",
            )

    def test_create_superuser(self):
        admin = User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPass123",
        )
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)
        self.assertTrue(admin.email_verified)

    def test_password_is_hashed(self):
        user = User.objects.create_user(
            email="hashed@example.com",
            password="SecurePass123",
        )
        # Password should not be stored in plain text
        user_from_db = User.objects.get(email="hashed@example.com")
        self.assertNotEqual(user_from_db.password, "SecurePass123")
        # Password should be in Django's hashed format (algorithm$...)
        self.assertIn("$", user_from_db.password)


class EmailOTPModelTest(TestCase):
    """Tests for the EmailOTP model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email="otp@example.com",
            password="SecurePass123",
        )

    def test_create_otp(self):
        otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash="hashed_otp",
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        self.assertEqual(otp.user, self.user)
        self.assertFalse(otp.is_verified)
        self.assertEqual(otp.attempts, 0)

    def test_is_expired(self):
        otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash="hashed_otp",
            expires_at=timezone.now() - timedelta(minutes=1),
        )
        self.assertTrue(otp.is_expired)

    def test_is_usable(self):
        otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash="hashed_otp",
            expires_at=timezone.now() + timedelta(minutes=10),
            attempts=0,
        )
        self.assertTrue(otp.is_usable)

    def test_otp_not_usable_after_max_attempts(self):
        otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash="hashed_otp",
            expires_at=timezone.now() + timedelta(minutes=10),
            attempts=5,
        )
        self.assertFalse(otp.is_usable)

    def test_otp_hash_not_plain_text(self):
        import hashlib

        otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash=hashlib.sha256("123456".encode()).hexdigest(),
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        # The stored value is a hash (SHA-256 = 64 hex chars), not plain OTP
        self.assertEqual(len(otp.otp_hash), 64)
        self.assertNotEqual(otp.otp_hash, "123456")


class PasswordResetTokenModelTest(TestCase):
    """Tests for the PasswordResetToken model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email="reset@example.com",
            password="SecurePass123",
        )

    def test_create_reset_token(self):
        token = PasswordResetToken.objects.create(
            user=self.user,
            token_hash="hashed_token",
            expires_at=timezone.now() + timedelta(hours=1),
        )
        self.assertEqual(token.user, self.user)
        self.assertFalse(token.is_used)

    def test_token_hash_not_plain_text(self):
        import hashlib

        token = PasswordResetToken.objects.create(
            user=self.user,
            token_hash=hashlib.sha256("some_token".encode()).hexdigest(),
            expires_at=timezone.now() + timedelta(hours=1),
        )
        # The stored value is a hash (SHA-256 = 64 hex chars), not plain token
        self.assertEqual(len(token.token_hash), 64)
        self.assertNotEqual(token.token_hash, "some_token")

    def test_is_usable(self):
        token = PasswordResetToken.objects.create(
            user=self.user,
            token_hash="hashed_token",
            expires_at=timezone.now() + timedelta(hours=1),
        )
        self.assertTrue(token.is_usable)

    def test_not_usable_after_use(self):
        token = PasswordResetToken.objects.create(
            user=self.user,
            token_hash="hashed_token",
            expires_at=timezone.now() + timedelta(hours=1),
            is_used=True,
        )
        self.assertFalse(token.is_usable)


class RegistrationViewTest(TestCase):
    """Tests for the registration endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("register")
        self.valid_payload = {
            "fullName": "John Doe",
            "email": "john@example.com",
            "phone": "1234567890",
            "password": "SecurePass123",
        }

    def test_successful_registration(self):
        response = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["user"]["email"], "john@example.com")
        self.assertFalse(response.data["user"]["email_verified"])
        self.assertIn("message", response.data)

    def test_duplicate_email_rejected(self):
        User.objects.create_user(
            email="john@example.com",
            password="SecurePass123",
        )
        response = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("errors", response.data)

    def test_invalid_email_format(self):
        payload = dict(self.valid_payload)
        payload["email"] = "not-an-email"
        response = self.client.post(self.url, payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_password_too_short(self):
        payload = dict(self.valid_payload)
        payload["password"] = "short"
        response = self.client.post(self.url, payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_password_not_stored_plain_text(self):
        self.client.post(self.url, self.valid_payload, format="json")
        user = User.objects.get(email="john@example.com")
        self.assertNotEqual(user.password, "SecurePass123")

    def test_email_verification_otp_created(self):
        self.client.post(self.url, self.valid_payload, format="json")
        user = User.objects.get(email="john@example.com")
        self.assertTrue(EmailOTP.objects.filter(user=user).exists())


class VerifyEmailViewTest(TestCase):
    """Tests for the email OTP verification endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("verify-email")
        self.user = User.objects.create_user(
            email="verify@example.com",
            password="SecurePass123",
            email_verified=False,
        )

    def _create_otp_record(self, otp="123456", expired=False, attempts=0):
        import hashlib

        expires_at = timezone.now() - timedelta(minutes=1) if expired else timezone.now() + timedelta(minutes=10)
        return EmailOTP.objects.create(
            user=self.user,
            otp_hash=hashlib.sha256(otp.encode()).hexdigest(),
            expires_at=expires_at,
            attempts=attempts,
        )

    def test_successful_verification(self):
        self._create_otp_record(otp="123456")
        response = self.client.post(
            self.url,
            {"email": "verify@example.com", "otp": "123456"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.email_verified)

    def test_incorrect_otp(self):
        self._create_otp_record(otp="123456")
        response = self.client.post(
            self.url,
            {"email": "verify@example.com", "otp": "000000"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.user.refresh_from_db()
        self.assertFalse(self.user.email_verified)

    def test_expired_otp(self):
        self._create_otp_record(otp="123456", expired=True)
        response = self.client.post(
            self.url,
            {"email": "verify@example.com", "otp": "123456"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_otp_attempt_limit(self):
        self._create_otp_record(otp="123456", attempts=5)
        response = self.client.post(
            self.url,
            {"email": "verify@example.com", "otp": "123456"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_otp_not_stored_plain_text(self):
        self._create_otp_record(otp="123456")
        otp_record = EmailOTP.objects.get(user=self.user)
        self.assertNotEqual(otp_record.otp_hash, "123456")

    def test_user_marked_verified(self):
        self._create_otp_record(otp="123456")
        self.client.post(
            self.url,
            {"email": "verify@example.com", "otp": "123456"},
            format="json",
        )
        self.user.refresh_from_db()
        self.assertTrue(self.user.email_verified)


class LoginViewTest(TestCase):
    """Tests for the login endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("login")
        self.user = User.objects.create_user(
            email="login@example.com",
            password="SecurePass123",
            email_verified=True,
        )

    def test_successful_login(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)
        self.assertEqual(response.data["user"]["email"], "login@example.com")

    def test_incorrect_password(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "WrongPass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_unverified_user_cannot_login(self):
        unverified = User.objects.create_user(
            email="unverified@example.com",
            password="SecurePass123",
            email_verified=False,
        )
        response = self.client.post(
            self.url,
            {"email": "unverified@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_nonexistent_email_generic_error(self):
        # Should not reveal whether the email exists
        response = self.client.post(
            self.url,
            {"email": "nonexistent@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)


class TokenRefreshViewTest(TestCase):
    """Tests for the JWT refresh endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="refresh@example.com",
            password="SecurePass123",
            email_verified=True,
        )
        self.refresh = RefreshToken.for_user(self.user)
        self.url = reverse("token-refresh")

    def test_successful_refresh(self):
        response = self.client.post(
            self.url,
            {"refresh": str(self.refresh)},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)


class ForgotPasswordViewTest(TestCase):
    """Tests for the forgot password endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("forgot-password")
        self.user = User.objects.create_user(
            email="forgot@example.com",
            password="SecurePass123",
            email_verified=True,
        )

    def test_forgot_password_existing_email(self):
        response = self.client.post(
            self.url,
            {"email": "forgot@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("message", response.data)

    def test_forgot_password_nonexistent_email(self):
        # Should not reveal whether the email exists
        response = self.client.post(
            self.url,
            {"email": "nonexistent@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("message", response.data)

    def test_reset_token_created(self):
        self.client.post(
            self.url,
            {"email": "forgot@example.com"},
            format="json",
        )
        self.assertTrue(
            PasswordResetToken.objects.filter(user=self.user).exists()
        )

    def test_reset_token_not_stored_plain_text(self):
        self.client.post(
            self.url,
            {"email": "forgot@example.com"},
            format="json",
        )
        token = PasswordResetToken.objects.get(user=self.user)
        # Token hash should be SHA-256 (64 hex chars)
        self.assertEqual(len(token.token_hash), 64)


class ResetPasswordViewTest(TestCase):
    """Tests for the reset password endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("reset-password")
        self.user = User.objects.create_user(
            email="resetpw@example.com",
            password="OldPass123",
            email_verified=True,
        )

    def _create_valid_token(self, token="reset-token-123"):
        import hashlib

        return PasswordResetToken.objects.create(
            user=self.user,
            token_hash=hashlib.sha256(token.encode()).hexdigest(),
            expires_at=timezone.now() + timedelta(hours=1),
        )

    def test_successful_password_reset(self):
        self._create_valid_token(token="reset-token-123")
        response = self.client.post(
            self.url,
            {
                "token": "reset-token-123",
                "password": "NewSecurePass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("NewSecurePass123"))

    def test_invalid_reset_token(self):
        response = self.client.post(
            self.url,
            {
                "token": "invalid-token",
                "password": "NewSecurePass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_expired_reset_token(self):
        import hashlib

        PasswordResetToken.objects.create(
            user=self.user,
            token_hash=hashlib.sha256("expired-token".encode()).hexdigest(),
            expires_at=timezone.now() - timedelta(hours=1),
        )
        response = self.client.post(
            self.url,
            {
                "token": "expired-token",
                "password": "NewSecurePass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_reset_token_single_use(self):
        self._create_valid_token(token="single-use-token")
        # First reset
        self.client.post(
            self.url,
            {
                "token": "single-use-token",
                "password": "NewSecurePass123",
            },
            format="json",
        )
        # Second reset with same token should fail
        response = self.client.post(
            self.url,
            {
                "token": "single-use-token",
                "password": "AnotherNewPass123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_password_not_stored_plain_text(self):
        self._create_valid_token(token="notplain")
        self.client.post(
            self.url,
            {
                "token": "notplain",
                "password": "NewSecurePass123",
            },
            format="json",
        )
        self.user.refresh_from_db()
        self.assertNotEqual(self.user.password, "NewSecurePass123")


class ProfileViewTest(TestCase):
    """Tests for the profile endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="profile@example.com",
            password="SecurePass123",
            first_name="Jane",
            last_name="Smith",
            phone="1234567890",
            email_verified=True,
        )
        self.client.force_authenticate(user=self.user)
        self.url = reverse("profile")

    def test_retrieve_profile(self):
        response = self.client.get(self.url, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["email"], "profile@example.com")
        self.assertEqual(response.data["user"]["first_name"], "Jane")
        self.assertEqual(response.data["user"]["last_name"], "Smith")

    def test_update_profile(self):
        response = self.client.patch(
            self.url,
            {"first_name": "Updated", "phone": "0987654321"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "Updated")
        self.assertEqual(self.user.phone, "0987654321")

    def test_cannot_update_sensitive_fields(self):
        response = self.client.patch(
            self.url,
            {
                "is_active": False,
                "email_verified": True,
                "email": "hacked@example.com",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.is_active)
        self.assertEqual(self.user.email, "profile@example.com")

    def test_unauthenticated_access_rejected(self):
        self.client.force_authenticate(user=None)
        response = self.client.get(self.url, format="json")
        self.assertEqual(response.status_code, 401)


class LogoutViewTest(TestCase):
    """Tests for the logout endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="logout@example.com",
            password="SecurePass123",
            email_verified=True,
        )
        self.client.force_authenticate(user=self.user)
        self.refresh = RefreshToken.for_user(self.user)
        self.url = reverse("logout")

    def test_successful_logout(self):
        response = self.client.post(
            self.url,
            {"refresh": str(self.refresh)},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        # Token should be blacklisted
        from rest_framework_simplejwt.token_blacklist.models import (
            BlacklistedToken,
            OutstandingToken,
        )
        outstanding = OutstandingToken.objects.get(token=str(self.refresh))
        self.assertTrue(BlacklistedToken.objects.filter(token=outstanding).exists())

    def test_logout_without_refresh_token(self):
        response = self.client.post(
            self.url,
            {},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_logout_with_invalid_token(self):
        response = self.client.post(
            self.url,
            {"refresh": "invalid-token"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
