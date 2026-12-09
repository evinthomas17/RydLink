"""Auth app views - Module 1 authentication endpoints."""

from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.models import EmailOTP, PasswordResetToken, User
from apps.accounts.serializers import (
    EmailOTPSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    ResendOTPSerializer,
    UserProfileSerializer,
)
from apps.accounts.services import (
    create_email_otp,
    create_password_reset_token,
    send_otp_email,
    send_password_reset_email,
)


class RegisterView(APIView):
    """POST /api/v1/auth/register/ — Register a new user account."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()

            # Generate and send email verification OTP
            _, plain_otp = create_email_otp(user)
            try:
                send_otp_email(user, plain_otp)
            except Exception:
                # Email failure should not block registration
                pass

            return Response(
                {
                    "message": "Account created successfully. Please verify your email address.",
                    "user": {
                        "id": str(user.id),
                        "email": user.email,
                        "full_name": user.get_full_name(),
                        "phone": user.phone,
                        "email_verified": user.email_verified,
                        "created_at": user.created_at,
                    },
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class VerifyEmailView(APIView):
    """POST /api/v1/auth/verify-email/ — Verify email OTP."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EmailOTPSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data["user"]
            return Response(
                {
                    "message": "Email verified successfully. You can now log in.",
                    "user": {
                        "id": str(user.id),
                        "email": user.email,
                        "full_name": user.get_full_name(),
                        "email_verified": user.email_verified,
                    },
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class ResendOTPView(APIView):
    """POST /api/v1/auth/resend-otp/ — Resend email verification OTP."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendOTPSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data["user"]

            _, plain_otp = create_email_otp(user)
            try:
                send_otp_email(user, plain_otp)
            except Exception:
                pass

            return Response(
                {
                    "message": "A new verification code has been sent to your email address.",
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class LoginView(APIView):
    """POST /api/v1/auth/login/ — Authenticate user and issue JWT tokens."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data["user"]

            refresh = RefreshToken.for_user(user)
            access_token = refresh.access_token

            return Response(
                {
                    "message": "Login successful.",
                    "access": str(access_token),
                    "refresh": str(refresh),
                    "user": {
                        "id": str(user.id),
                        "email": user.email,
                        "full_name": user.get_full_name(),
                        "first_name": user.first_name,
                        "last_name": user.last_name,
                        "phone": user.phone,
                        "email_verified": user.email_verified,
                        "is_active": user.is_active,
                    },
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_401_UNAUTHORIZED,
        )


class CustomTokenRefreshView(TokenRefreshView):
    """POST /api/v1/auth/token/refresh/ — Refresh JWT access token.

    Uses Simple JWT's built-in TokenRefreshView with rotation and
    blacklisting already configured via SIMPLE_JWT settings.
    """

    permission_classes = [AllowAny]


class ForgotPasswordView(APIView):
    """POST /api/v1/auth/forgot-password/ — Request password reset link."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data["email"]

            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                # Generic response to avoid account enumeration
                return Response(
                    {
                        "message": "If an account exists for this email, password reset instructions have been sent."
                    },
                    status=status.HTTP_200_OK,
                )

            if not user.is_active:
                return Response(
                    {
                        "message": "If an account exists for this email, password reset instructions have been sent."
                    },
                    status=status.HTTP_200_OK,
                )

            _, plain_token = create_password_reset_token(user)
            reset_url = (
                f"{request.build_absolute_uri('/')}"
                f"reset-password?token={plain_token}"
            )

            try:
                send_password_reset_email(user, plain_token, reset_url)
            except Exception:
                pass

            return Response(
                {
                    "message": "If an account exists for this email, password reset instructions have been sent."
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class ResetPasswordView(APIView):
    """POST /api/v1/auth/reset-password/ — Reset password using reset token."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Password reset successful. You can now log in with your new password."
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class ProfileView(APIView):
    """GET/PATCH /api/v1/auth/profile/ — Retrieve or update user profile."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(
            {"user": serializer.data},
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        serializer = UserProfileSerializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Profile updated successfully.",
                    "user": serializer.data,
                },
                status=status.HTTP_200_OK,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class LogoutView(APIView):
    """POST /api/v1/auth/logout/ — Blacklist the refresh token."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response(
                {"errors": {"refresh": "Refresh token is required."}},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(
                {"message": "Logged out successfully."},
                status=status.HTTP_200_OK,
            )
        except Exception:
            return Response(
                {
                    "errors": {
                        "refresh": "Invalid or already blacklisted token."
                    }
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
