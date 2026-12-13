
"""Email service for sending OTP and password reset emails."""

import hashlib
import secrets
from datetime import timedelta
from urllib.parse import quote

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.utils import timezone

from apps.accounts.models import EmailOTP, PasswordResetToken, User


OTP_EXPIRY_MINUTES = 10
RESET_TOKEN_EXPIRY_HOURS = 1
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 60


def _validate_otp_email_configuration() -> None:
    """Validate the email configuration before sending OTP emails."""
    smtp_backend = "django.core.mail.backends.smtp.EmailBackend"

    if "console.EmailBackend" in settings.EMAIL_BACKEND:
        raise ImproperlyConfigured(
            "OTP emails cannot be delivered with the console email backend. "
            "Configure Gmail SMTP in backend/.env."
        )

    if settings.EMAIL_BACKEND == smtp_backend:
        if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
            raise ImproperlyConfigured(
                "Set EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in backend/.env. "
                "Use your Gmail address and a Google App Password."
            )

        if settings.EMAIL_HOST.lower() == "smtp.gmail.com":
            if not settings.EMAIL_USE_TLS or settings.EMAIL_USE_SSL:
                raise ImproperlyConfigured(
                    "Gmail SMTP requires EMAIL_USE_TLS=True "
                    "and EMAIL_USE_SSL=False."
                )


def generate_otp() -> str:
    """Generate a cryptographically secure 6-digit numeric OTP."""
    return str(secrets.randbelow(1000000)).zfill(6)


def generate_reset_token() -> str:
    """Generate a cryptographically secure password reset token."""
    return secrets.token_urlsafe(32)


def hash_value(value: str) -> str:
    """Hash a sensitive value using SHA-256."""
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def send_otp_email(user: User, otp: str) -> None:
    """Send an email verification OTP to the user's email address."""
    _validate_otp_email_configuration()

    subject = "Verify your RydLink email address"

    context = {
        "user": user,
        "otp": otp,
        "expiry_minutes": OTP_EXPIRY_MINUTES,
    }

    message = render_to_string(
        "accounts/email/otp_email.txt",
        context,
    )

    html_message = render_to_string(
        "accounts/email/otp_email.html",
        context,
    )

    send_mail(
        subject=subject,
        message=message,
        html_message=html_message,
        from_email=None,
        recipient_list=[user.email],
        fail_silently=False,
    )


def send_password_reset_email(
    user: User,
    token: str,
    reset_url: str,
) -> None:
    """Send a password reset link to the user's email address."""
    subject = "Reset your RydLink password"

    context = {
        "user": user,
        "token": token,
        "reset_url": reset_url,
        "expiry_hours": RESET_TOKEN_EXPIRY_HOURS,
    }

    message = render_to_string(
        "accounts/email/password_reset_email.txt",
        context,
    )

    html_message = render_to_string(
        "accounts/email/password_reset_email.html",
        context,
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
    """
    Create a new EmailOTP record for the user.

    Invalidates previous unverified OTPs, generates a new OTP,
    stores only its hash, and returns (record, plaintext_otp).
    """
    EmailOTP.objects.filter(
        user=user,
        is_verified=False,
    ).update(is_verified=True)

    plain_otp = generate_otp()

    expires_at = timezone.now() + timedelta(
        minutes=OTP_EXPIRY_MINUTES
    )

    record = EmailOTP.objects.create(
        user=user,
        otp_hash=hash_value(plain_otp),
        expires_at=expires_at,
        is_verified=False,
        attempts=0,
    )

    return record, plain_otp


def build_password_reset_url(token: str) -> str:
    """
    Build the browser-based password reset URL.

    Uses FRONTEND_RESET_PASSWORD_HTTP_URL when configured.
    Otherwise, falls back to the existing mobile deep-link URL.
    """
    http_url = getattr(
        settings,
        "FRONTEND_RESET_PASSWORD_HTTP_URL",
        None,
    )

    if (
        http_url
        and http_url != "http://127.0.0.1:8000/reset-password"
    ):
        base_url = http_url.rstrip("/")
    else:
        base_url = settings.FRONTEND_RESET_PASSWORD_URL.rstrip("/")

    separator = "&" if "?" in base_url else "?"

    return (
        f"{base_url}{separator}"
        f"token={quote(token, safe='')}"
    )


def create_password_reset_token(user: User) -> tuple:
    """
    Create a new PasswordResetToken record for the user.

    Invalidates previous unused tokens, generates a new token,
    stores only its hash, and returns (record, plaintext_token).
    """
    PasswordResetToken.objects.filter(
        user=user,
        is_used=False,
    ).update(is_used=True)

    plain_token = generate_reset_token()

    expires_at = timezone.now() + timedelta(
        hours=RESET_TOKEN_EXPIRY_HOURS
    )

    record = PasswordResetToken.objects.create(
        user=user,
        token_hash=hash_value(plain_token),
        expires_at=expires_at,
        is_used=False,
    )

    return record, plain_token
