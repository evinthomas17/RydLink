"""Tests for Module 1 authentication backend."""

import hashlib
import re
import smtplib
from datetime import timedelta
from unittest.mock import patch

from django.core import mail
from django.core.cache import cache
from django.test import Client, TestCase, override_settings
from django.urls import reverse
from django.utils import timezone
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
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)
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
        self.assertTrue(admin.is_active)
        self.assertTrue(admin.email_verified)

    def test_superuser_django_admin_access(self):
        User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPass123",
        )
        client = Client()
        login_response = client.post(
            "/admin/login/",
            {"username": "admin@example.com", "password": "AdminPass123", "next": "/admin/"},
        )
        self.assertEqual(login_response.status_code, 302)
        admin_response = client.get("/admin/")
        self.assertEqual(admin_response.status_code, 200)

    def test_regular_user_denied_django_admin_access(self):
        User.objects.create_user(
            email="regular@example.com",
            password="UserPass123",
            email_verified=True,
        )
        client = Client()
        login_response = client.post(
            "/admin/login/",
            {"username": "regular@example.com", "password": "UserPass123", "next": "/admin/"},
        )
        self.assertEqual(login_response.status_code, 200)
        admin_response = client.get("/admin/")
        self.assertEqual(admin_response.status_code, 302)
        self.assertIn("/admin/login/", admin_response.url)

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
        self.assertEqual(mail.outbox[-1].to, ["john@example.com"])
        otp_values = re.findall(r"(?<!\d)\d{6}(?!\d)", mail.outbox[-1].body)
        self.assertEqual(len(otp_values), 1)
        otp_record = EmailOTP.objects.get(user__email="john@example.com")
        self.assertEqual(
            otp_record.otp_hash,
            hashlib.sha256(otp_values[0].encode("utf-8")).hexdigest(),
        )

    @override_settings(
        EMAIL_BACKEND="django.core.mail.backends.smtp.EmailBackend",
        EMAIL_HOST="smtp.gmail.com",
        EMAIL_HOST_USER="",
        EMAIL_HOST_PASSWORD="",
        EMAIL_USE_TLS=True,
        EMAIL_USE_SSL=False,
    )
    def test_registration_reports_missing_smtp_configuration(self):
        response = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertIn("EMAIL_HOST_USER", response.data["errors"]["email"])
        self.assertNotIn("otp", response.data)

    @patch(
        "apps.accounts.views.send_otp_email",
        side_effect=smtplib.SMTPAuthenticationError(535, b"authentication failed"),
    )
    def test_registration_reports_smtp_failure(self, send_otp_email):
        response = self.client.post(self.url, self.valid_payload, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertIn("could not be sent", response.data["errors"]["email"])
        self.assertNotIn("authentication failed", str(response.data))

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


class ResendOTPViewTest(TestCase):
    """Tests for the resend verification OTP endpoint."""

    def setUp(self):
        self.client = APIClient()
        self.url = reverse("resend-otp")
        self.user = User.objects.create_user(
            email="resend@example.com",
            password="SecurePass123",
            email_verified=False,
        )
        self.previous_otp = EmailOTP.objects.create(
            user=self.user,
            otp_hash="previous-hash",
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        EmailOTP.objects.filter(pk=self.previous_otp.pk).update(
            created_at=timezone.now() - timedelta(seconds=61)
        )

    def test_resend_sends_email_to_registered_address(self):
        response = self.client.post(
            self.url, {"email": self.user.email}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(mail.outbox[-1].to, [self.user.email])
        self.assertEqual(
            EmailOTP.objects.filter(user=self.user, is_verified=False).count(),
            1,
        )

    @patch(
        "apps.accounts.views.send_otp_email",
        side_effect=smtplib.SMTPException("SMTP unavailable"),
    )
    def test_resend_reports_smtp_failure(self, send_otp_email):
        response = self.client.post(
            self.url, {"email": self.user.email}, format="json"
        )
        self.assertEqual(response.status_code, 503)
        self.assertIn("could not be sent", response.data["errors"]["email"])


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
        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

    def test_password_whitespace_is_not_trimmed_on_login(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "SecurePass123 "},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

    def test_case_insensitive_email_login(self):
        User.objects.create_user(
            email="MixedCase@Example.COM",
            password="SecurePass123",
            email_verified=True,
        )
        response = self.client.post(
            self.url,
            {"email": "mixedcase@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_response_does_not_expose_password(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("password", response.data["user"])
        self.assertNotIn("password", response.data)

    def test_incorrect_email_is_rejected(self):
        for password in ("SecurePass123", "WrongPass123"):
            with self.subTest(password_valid=password == "SecurePass123"):
                response = self.client.post(
                    self.url,
                    {"email": "unknown@example.com", "password": password},
                    format="json",
                )
                self.assertEqual(response.status_code, 401)
                self.assertNotIn("access", response.data)
                self.assertNotIn("refresh", response.data)

    def test_empty_email_is_rejected(self):
        response = self.client.post(
            self.url,
            {"email": "", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertIn("email", response.data["errors"])

    def test_empty_password_is_rejected(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": ""},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertIn("password", response.data["errors"])

    def test_inactive_user_cannot_login(self):
        self.user.is_active = False
        self.user.save(update_fields=["is_active"])

        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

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
        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

    def test_nonexistent_email_generic_error(self):
        # Should not reveal whether the email exists
        response = self.client.post(
            self.url,
            {"email": "nonexistent@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_successful_login_token_authorizes_protected_profile(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )
        profile_response = self.client.get(reverse("profile"), format="json")
        self.assertEqual(profile_response.status_code, 200)
        self.assertEqual(
            profile_response.data["user"]["email"], "login@example.com"
        )

    def test_failed_login_cannot_access_protected_profile(self):
        response = self.client.post(
            self.url,
            {"email": "login@example.com", "password": "WrongPass123"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

        profile_response = self.client.get(reverse("profile"), format="json")
        self.assertEqual(profile_response.status_code, 401)

    @override_settings(
        REST_FRAMEWORK={
            "DEFAULT_AUTHENTICATION_CLASSES": (
                "rest_framework_simplejwt.authentication.JWTAuthentication",
            ),
            "DEFAULT_PERMISSION_CLASSES": (
                "rest_framework.permissions.IsAuthenticated",
            ),
            "DEFAULT_THROTTLE_CLASSES": [],
            "DEFAULT_THROTTLE_RATES": {
                "login": "5/hour",
            },
        }
    )
    def test_login_rate_limiting_enforced_at_five_attempts(self):
        cache.clear()
        try:
            for attempt in range(5):
                response = self.client.post(
                    self.url,
                    {"email": "login@example.com", "password": "WrongPass123"},
                    format="json",
                )
                self.assertEqual(
                    response.status_code,
                    401,
                    f"Attempt {attempt + 1} should return 401 before throttle limit.",
                )

            throttled = self.client.post(
                self.url,
                {"email": "login@example.com", "password": "SecurePass123"},
                format="json",
            )
            self.assertEqual(throttled.status_code, 429)
            self.assertNotIn("access", throttled.data)
            self.assertNotIn("refresh", throttled.data)

            # Verify other auth endpoints are not affected by the login throttle scope
            forgot_response = self.client.post(
                reverse("forgot-password"),
                {"email": "login@example.com"},
                format="json",
            )
            self.assertEqual(forgot_response.status_code, 200)
        finally:
            cache.clear()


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

    def test_forgot_password_email_contains_deep_link_and_resets_password(self):
        response = self.client.post(
            self.url,
            {"email": "forgot@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(mail.outbox[-1].to, ["forgot@example.com"])

        match = re.search(
            r"rydlink://reset-password\?token=([^\s<\"']+)",
            mail.outbox[-1].body,
        )
        self.assertIsNotNone(match)
        plain_token = match.group(1)

        reset_response = self.client.post(
            reverse("reset-password"),
            {"token": plain_token, "password": "NewSecurePass123"},
            format="json",
        )
        self.assertEqual(reset_response.status_code, 200)

        # New password works for login; old password fails
        new_login = self.client.post(
            reverse("login"),
            {"email": "forgot@example.com", "password": "NewSecurePass123"},
            format="json",
        )
        self.assertEqual(new_login.status_code, 200)
        self.assertIn("access", new_login.data)

        old_login = self.client.post(
            reverse("login"),
            {"email": "forgot@example.com", "password": "SecurePass123"},
            format="json",
        )
        self.assertEqual(old_login.status_code, 401)

        # Token cannot be reused
        reuse_response = self.client.post(
            reverse("reset-password"),
            {"token": plain_token, "password": "AnotherPass123"},
            format="json",
        )
        self.assertEqual(reuse_response.status_code, 400)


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


class AccountsAdminTest(TestCase):
    """Tests for Django Admin registration of accounts models."""

    def setUp(self):
        self.admin_user = User.objects.create_superuser(
            email="admin@example.com",
            password="AdminPass123!",
            first_name="Admin",
            last_name="User",
        )
        self.regular_user = User.objects.create_user(
            email="rider@example.com",
            password="RiderPass123!",
            first_name="Rider",
            last_name="One",
            email_verified=True,
        )
        self.otp = EmailOTP.objects.create(
            user=self.regular_user,
            otp_hash=hashlib.sha256(b"123456").hexdigest(),
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        self.reset_token = PasswordResetToken.objects.create(
            user=self.regular_user,
            token_hash=hashlib.sha256(b"secret-reset-token").hexdigest(),
            expires_at=timezone.now() + timedelta(hours=1),
        )
        self.client = Client()
        self.client.force_login(self.admin_user)

    def test_admin_index_lists_accounts_models(self):
        response = self.client.get("/admin/")
        self.assertEqual(response.status_code, 200)
        content = response.content.decode("utf-8")
        self.assertIn("/admin/accounts/user/", content)
        self.assertIn("/admin/accounts/emailotp/", content)
        self.assertIn("/admin/accounts/passwordresettoken/", content)

    def test_user_admin_changelist_search_filter_and_password_protection(self):
        changelist = self.client.get("/admin/accounts/user/")
        self.assertEqual(changelist.status_code, 200)
        self.assertIn(b"rider@example.com", changelist.content)

        search_resp = self.client.get("/admin/accounts/user/", {"q": "rider@example.com"})
        self.assertEqual(search_resp.status_code, 200)
        self.assertIn(b"rider@example.com", search_resp.content)
        self.assertNotIn(b"admin@example.com", search_resp.content)

        filter_resp = self.client.get("/admin/accounts/user/", {"is_staff__exact": "1"})
        self.assertEqual(filter_resp.status_code, 200)
        self.assertIn(b"admin@example.com", filter_resp.content)
        self.assertNotIn(b"rider@example.com", filter_resp.content)

        change_resp = self.client.get(f"/admin/accounts/user/{self.regular_user.id}/change/")
        self.assertEqual(change_resp.status_code, 200)
        self.assertNotIn(b"RiderPass123!", change_resp.content)

    def test_user_admin_add_hashes_password(self):
        add_get = self.client.get("/admin/accounts/user/add/")
        self.assertEqual(add_get.status_code, 200)

        add_post = self.client.post(
            "/admin/accounts/user/add/",
            {
                "email": "created.via.admin@example.com",
                "first_name": "Created",
                "last_name": "Admin",
                "phone": "1234567890",
                "password1": "StrongAdminPass123!",
                "password2": "StrongAdminPass123!",
                "is_active": "on",
            },
        )
        self.assertEqual(add_post.status_code, 302)
        created = User.objects.get(email="created.via.admin@example.com")
        self.assertNotEqual(created.password, "StrongAdminPass123!")
        self.assertTrue(created.check_password("StrongAdminPass123!"))
        self.assertFalse(created.is_staff)

    def test_email_otp_admin_changelist_search_filter_and_protection(self):
        changelist = self.client.get("/admin/accounts/emailotp/")
        self.assertEqual(changelist.status_code, 200)
        self.assertIn(b"rider@example.com", changelist.content)

        search_resp = self.client.get("/admin/accounts/emailotp/", {"q": "rider@example.com"})
        self.assertEqual(search_resp.status_code, 200)
        self.assertIn(b"rider@example.com", search_resp.content)

        filter_resp = self.client.get("/admin/accounts/emailotp/", {"is_verified__exact": "1"})
        self.assertEqual(filter_resp.status_code, 200)
        self.assertNotIn(b"rider@example.com", filter_resp.content)

        change_resp = self.client.get(f"/admin/accounts/emailotp/{self.otp.id}/change/")
        self.assertEqual(change_resp.status_code, 200)
        self.assertNotIn(self.otp.otp_hash.encode("utf-8"), change_resp.content)

        add_resp = self.client.get("/admin/accounts/emailotp/add/")
        self.assertEqual(add_resp.status_code, 403)

    def test_password_reset_token_admin_changelist_search_filter_and_protection(self):
        changelist = self.client.get("/admin/accounts/passwordresettoken/")
        self.assertEqual(changelist.status_code, 200)
        self.assertIn(b"rider@example.com", changelist.content)

        search_resp = self.client.get(
            "/admin/accounts/passwordresettoken/", {"q": "rider@example.com"}
        )
        self.assertEqual(search_resp.status_code, 200)
        self.assertIn(b"rider@example.com", search_resp.content)

        filter_resp = self.client.get(
            "/admin/accounts/passwordresettoken/", {"is_used__exact": "1"}
        )
        self.assertEqual(filter_resp.status_code, 200)
        self.assertNotIn(b"rider@example.com", filter_resp.content)

        change_resp = self.client.get(
            f"/admin/accounts/passwordresettoken/{self.reset_token.id}/change/"
        )
        self.assertEqual(change_resp.status_code, 200)
        self.assertNotIn(self.reset_token.token_hash.encode("utf-8"), change_resp.content)

        add_resp = self.client.get("/admin/accounts/passwordresettoken/add/")
        self.assertEqual(add_resp.status_code, 403)
