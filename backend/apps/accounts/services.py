"""Email service for sending OTP and password reset emails."""

import hashlib
import secrets
from datetime import timedelta

from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone

from apps.accounts.models import EmailOTP, PasswordResetToken, User

OTP_EXPIRY_MINUTES = 10
RESET_TOKEN_EXPIRY_HOURS = 1
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60


def generate_otp() -> str:
    """Generate a cryptographically secure 6-digit numeric OTP."""
    return str(secrets.randbelow(1000000)).zfill(6)


def generate_reset_token() -> str:
    """Generate a cryptographically secure random password reset token."""
    return secrets.token_urlsafe(32)


def hash_value(value: str) -> str:
    """Hash a sensitive value using SHA-256."""
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def send_otp_email(user: User, otp: str) -> None:
    """Send an email verification OTP to the user's email address."""
    subject = "Verify your RydLink email address"
    context = {
        "user": user,
        "otp": otp,
        "expiry_minutes": OTP_EXPIRY_MINUTES,
    }
    message = render_to_string(
        "accounts/email/otp_email.txt", context
    )
    html_message = render_to_string(
        "accounts/email/otp_email.html", context
    )
    send_mail(
        subject=subject,
        message=message,
        html_message=html_message,
        from_email=None,
        recipient_list=[user.email],
        fail_silently=False,
    )


def send_password_reset_email(user: User, token: str, reset_url: str) -> None:
    """Send a password reset link to the user's email address."""
    subject = "Reset your RydLink password"
    context = {
        "user": user,
        "token": token,
        "reset_url": reset_url,
        "expiry_hours": RESET_TOKEN_EXPIRY_HOURS,
    }
    message = render_to_string(
        "accounts/email/password_reset_email.txt", context
    )
    html_message = render_to_string(
        "accounts/email/password_reset_email.html", context
    )
    send_mail(
        subject=subject,
        message=message,
        html_message=html_message,
        from_email=None,
        recipient_list=[user.email],
        fail_silently=False,
    )


def create_email_otp(user: User) -> tuple:
    """Create a new EmailOTP record for the user.

    Invalidates any previous unverified OTPs, generates a new OTP,
    stores only its hash, and returns (record, plaintext_otp).
    """
    EmailOTP.objects.filter(user=user, is_verified=False).update(
        is_verified=True
    )

    plain_otp = generate_otp()
    expires_at = timezone.now() + timedelta(minutes=OTP_EXPIRY_MINUTES)

    record = EmailOTP.objects.create(
        user=user,
        otp_hash=hash_value(plain_otp),
        expires_at=expires_at,
        is_verified=False,
        attempts=0,
    )
    return record, plain_otp


def create_password_reset_token(user: User) -> tuple:
    """Create a new PasswordResetToken record for the user.

    Invalidates any previous unused tokens, generates a new token,
    stores only its hash, and returns (record, plaintext_token).
    """
    PasswordResetToken.objects.filter(user=user, is_used=False).update(
        is_used=True
    )

    plain_token = generate_reset_token()
    expires_at = timezone.now() + timedelta(hours=RESET_TOKEN_EXPIRY_HOURS)

    record = PasswordResetToken.objects.create(
        user=user,
        token_hash=hash_value(plain_token),
        expires_at=expires_at,
        is_used=False,
    )
    return record, plain_token
