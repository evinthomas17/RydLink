"""Auth app models - custom User, EmailOTP, and PasswordResetToken."""

import uuid

from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Custom manager for the email-based User model."""

    def create_user(self, email, password=None, **extra_fields):
        """Create and save a regular user with the given email and password."""
        if not email:
            raise ValueError("The email address must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """Create and save a superuser with the given email and password."""
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("email_verified", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Custom email-based user model.

    Authentication is performed using the email address instead of a username.
    Passwords are stored using Django's secure password hashing mechanism.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True, max_length=255)
    phone = models.CharField(max_length=20, blank=True, null=True)
    first_name = models.CharField(max_length=100, blank=True, null=True)
    last_name = models.CharField(max_length=100, blank=True, null=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        db_table = "accounts_user"
        verbose_name = "user"
        verbose_name_plural = "users"

    def __str__(self):
        return self.email

    def get_full_name(self):
        """Return the user's full name, combining first and last name."""
        full_name = f"{self.first_name or ''} {self.last_name or ''}".strip()
        return full_name or self.email

    def get_short_name(self):
        """Return the user's first name."""
        return self.first_name or self.email


class EmailOTP(models.Model):
    """One-time password for email verification.

    Only the hashed OTP is stored. Each OTP expires after a configurable
    window and is single-use. Attempts are tracked to enforce rate limits.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="email_otps",
        db_index=True,
    )
    otp_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField(db_index=True)
    is_verified = models.BooleanField(default=False)
    attempts = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "accounts_emailotp"
        verbose_name = "email OTP"
        verbose_name_plural = "email OTPs"
        indexes = [
            models.Index(fields=["user", "expires_at"]),
        ]

    def __str__(self):
        return f"OTP for {self.user.email}"

    @property
    def is_expired(self):
        """Return True if the OTP has expired."""
        return timezone.now() > self.expires_at

    @property
    def is_usable(self):
        """Return True if the OTP can still be used for verification."""
        return not self.is_verified and not self.is_expired and self.attempts < 5


class PasswordResetToken(models.Model):
    """Password reset token.

    Only the hashed reset token is stored. Tokens are single-use and expire
    after a configurable window. Used tokens cannot be reused.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_reset_tokens",
        db_index=True,
    )
    token_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField(db_index=True)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "accounts_passwordresettoken"
        verbose_name = "password reset token"
        verbose_name_plural = "password reset tokens"
        indexes = [
            models.Index(fields=["user", "expires_at"]),
        ]

    def __str__(self):
        return f"Password reset token for {self.user.email}"

    @property
    def is_expired(self):
        """Return True if the reset token has expired."""
        return timezone.now() > self.expires_at

    @property
    def is_usable(self):
        """Return True if the reset token can still be used."""
        return not self.is_used and not self.is_expired
