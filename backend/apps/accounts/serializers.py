"""Auth app serializers."""

import hashlib
import re

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.accounts.models import EmailOTP, PasswordResetToken, User


class RegisterSerializer(serializers.Serializer):
    """Serializer for user registration.

    Accepts fullName, email, phone, and password. Validates that the email
    is unique, the password meets Django's validation rules, and creates
    an unverified user account.
    """

    fullName = serializers.CharField(max_length=200, required=True)
    email = serializers.EmailField(required=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    password = serializers.CharField(
        max_length=128, required=True, write_only=True, min_length=8, trim_whitespace=False
    )

    def validate_fullName(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Enter your full name.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def validate_phone(self, value):
        if value:
            digits = re.sub(r"[\s\-()]", "", value)
            if not re.fullmatch(r"\d{10,15}", digits):
                raise serializers.ValidationError(
                    "Enter a valid phone number (10 to 15 digits)."
                )
        return value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def create(self, validated_data):
        """Create a new unverified user account."""
        full_name = validated_data.pop("fullName")
        email = validated_data.pop("email")
        phone = validated_data.pop("phone", "") or ""
        password = validated_data.pop("password")

        # Split full name into first and last name
        name_parts = full_name.split(" ", 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ""

        user = User.objects.create_user(
            email=email,
            password=password,
            phone=phone,
            first_name=first_name,
            last_name=last_name,
            is_active=True,
            email_verified=False,
        )
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for email-and-password login.

    Validates credentials without revealing whether the email exists.
    Returns an error if the account is unverified.
    """

    email = serializers.EmailField(required=True)
    password = serializers.CharField(required=True, write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")

        user = (
            User.objects.filter(email=email).first()
            or User.objects.filter(email__iexact=email).first()
        )
        if user is None:
            # Generic error to avoid revealing whether the email exists
            raise serializers.ValidationError(
                "Incorrect email or password. Please try again."
            )

        if not user.check_password(password):
            raise serializers.ValidationError(
                "Incorrect email or password. Please try again."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "This account has been deactivated. Please contact support."
            )

        if not user.email_verified:
            raise serializers.ValidationError(
                "Please verify your email address before logging in."
            )

        attrs["user"] = user
        return attrs


class EmailOTPSerializer(serializers.Serializer):
    """Serializer for email OTP verification.

    Validates the 6-digit OTP against the stored hash, checks expiry and
    attempt limits, and marks the user as verified on success.
    """

    email = serializers.EmailField(required=True)
    otp = serializers.CharField(max_length=6, min_length=6, required=True)

    def validate_otp(self, value):
        if not re.fullmatch(r"\d{6}", value):
            raise serializers.ValidationError("Enter a valid 6-digit OTP.")
        return value

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        otp = attrs.get("otp", "")

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError(
                "Invalid email or OTP. Please try again."
            )

        # Get the most recent unverified OTP for this user
        otp_record = (
            EmailOTP.objects.filter(user=user, is_verified=False)
            .order_by("-created_at")
            .first()
        )

        if not otp_record:
            raise serializers.ValidationError(
                "No active OTP found. Please request a new one."
            )

        if otp_record.attempts >= 5:
            raise serializers.ValidationError(
                "Maximum verification attempts reached. Please request a new OTP."
            )

        if otp_record.is_expired:
            raise serializers.ValidationError(
                "The OTP has expired. Please request a new one."
            )

        # Hash the provided OTP and compare
        otp_hash = hashlib.sha256(otp.encode("utf-8")).hexdigest()
        if otp_record.otp_hash != otp_hash:
            otp_record.attempts += 1
            otp_record.save(update_fields=["attempts"])
            raise serializers.ValidationError(
                "Incorrect OTP. Please try again."
            )

        # Mark OTP as verified and activate the user
        otp_record.is_verified = True
        otp_record.save(update_fields=["is_verified"])

        user.email_verified = True
        user.save(update_fields=["email_verified"])

        # Invalidate any other unverified OTPs for this user
        EmailOTP.objects.filter(user=user, is_verified=False).update(
            is_verified=True
        )

        attrs["user"] = user
        return attrs


class ResendOTPSerializer(serializers.Serializer):
    """Serializer for OTP resend.

    Validates the email, applies cooldown/rate limiting, invalidates the
    previous active OTP, and prepares for a new OTP to be generated and sent.
    """

    email = serializers.EmailField(required=True)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Generic response to avoid revealing whether the email exists
            raise serializers.ValidationError(
                "If an account exists for this email, a new OTP has been sent."
            )

        if not user.is_active:
            raise serializers.ValidationError(
                "This account has been deactivated."
            )

        if user.email_verified:
            raise serializers.ValidationError(
                "This email address is already verified."
            )

        # Check for recent OTP to apply cooldown
        recent_otp = (
            EmailOTP.objects.filter(user=user, is_verified=False)
            .order_by("-created_at")
            .first()
        )

        if recent_otp and not recent_otp.is_expired:
            from datetime import timedelta

            from django.utils import timezone

            cooldown_seconds = 60
            elapsed = (timezone.now() - recent_otp.created_at).total_seconds()
            if elapsed < cooldown_seconds:
                remaining = int(cooldown_seconds - elapsed)
                raise serializers.ValidationError(
                    f"Please wait {remaining} seconds before requesting a new OTP."
                )

        # Invalidate previous active OTP
        EmailOTP.objects.filter(user=user, is_verified=False).update(
            is_verified=True
        )

        attrs["user"] = user
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    """Serializer for password reset request.

    Accepts an email address, generates a reset token, and sends a reset
    link via email. Returns a generic response regardless of whether the
    email exists to prevent account enumeration.
    """

    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        return value.strip().lower()


class ResetPasswordSerializer(serializers.Serializer):
    """Serializer for password reset using a reset token.

    Validates the token hash, checks expiry and single-use status,
    validates the new password, and updates the user's password.
    """

    token = serializers.CharField(required=True)
    password = serializers.CharField(
        max_length=128, required=True, write_only=True, min_length=8, trim_whitespace=False
    )

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    def validate(self, attrs):
        token = attrs.get("token", "")
        password = attrs.get("password", "")

        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()

        try:
            reset_token = PasswordResetToken.objects.get(token_hash=token_hash)
        except PasswordResetToken.DoesNotExist:
            raise serializers.ValidationError(
                "Invalid or expired password reset link."
            )

        if not reset_token.is_usable:
            if reset_token.is_used:
                raise serializers.ValidationError(
                    "This password reset link has already been used."
                )
            raise serializers.ValidationError(
                "This password reset link has expired."
            )

        user = reset_token.user
        if not user.is_active:
            raise serializers.ValidationError(
                "This account has been deactivated."
            )

        attrs["user"] = user
        attrs["reset_token"] = reset_token
        return attrs

    def save(self):
        """Update the user's password and mark the reset token as used."""
        user = self.validated_data["user"]
        reset_token = self.validated_data["reset_token"]
        password = self.validated_data["password"]

        user.set_password(password)
        user.save(update_fields=["password", "updated_at"])

        reset_token.is_used = True
        reset_token.save(update_fields=["is_used"])

        # Invalidate other outstanding reset tokens for this user
        PasswordResetToken.objects.filter(user=user, is_used=False).update(
            is_used=True
        )

        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile retrieval and updates.

    Sensitive fields (email, is_active, email_verified, is_staff,
    is_superuser) are read-only and cannot be modified through profile
    updates.
    """

    full_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "first_name",
            "last_name",
            "phone",
            "is_active",
            "email_verified",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "email",
            "is_active",
            "email_verified",
            "created_at",
            "updated_at",
        ]

    def get_full_name(self, obj):
        return obj.get_full_name()

    def update(self, instance, validated_data):
        """Update permitted profile fields only."""
        instance.first_name = validated_data.get(
            "first_name", instance.first_name
        )
        instance.last_name = validated_data.get(
            "last_name", instance.last_name
        )
        instance.phone = validated_data.get("phone", instance.phone)
        instance.save()
        return instance
