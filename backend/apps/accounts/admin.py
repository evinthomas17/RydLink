"""Django Admin configuration for the accounts app."""

from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import BaseUserCreationForm, UserChangeForm

from apps.accounts.models import EmailOTP, PasswordResetToken, User


class CustomUserCreationForm(BaseUserCreationForm):
    """Admin form for creating a new User identified by email."""

    class Meta:
        model = User
        fields = ("email", "first_name", "last_name", "phone")

    def clean_email(self):
        email = self.cleaned_data.get("email", "").strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("A user with this email already exists.")
        return email


class CustomUserChangeForm(UserChangeForm):
    """Admin form for updating an existing User without exposing raw passwords."""

    class Meta(UserChangeForm.Meta):
        model = User
        fields = "__all__"


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin configuration for the custom email-based User model."""

    form = CustomUserChangeForm
    add_form = CustomUserCreationForm

    list_display = (
        "email",
        "full_name",
        "is_staff",
        "is_active",
        "email_verified",
        "created_at",
    )
    list_filter = (
        "is_staff",
        "is_superuser",
        "is_active",
        "email_verified",
        "created_at",
    )
    search_fields = ("email", "first_name", "last_name", "phone")
    ordering = ("-created_at",)
    readonly_fields = ("id", "last_login", "created_at", "updated_at")

    fieldsets = (
        (None, {"fields": ("id", "email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "phone")}),
        (
            "Permissions & status",
            {
                "fields": (
                    "is_active",
                    "email_verified",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Important dates", {"fields": ("last_login", "created_at", "updated_at")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "first_name",
                    "last_name",
                    "phone",
                    "password1",
                    "password2",
                    "is_active",
                    "email_verified",
                    "is_staff",
                ),
            },
        ),
    )

    @admin.display(description="Full name")
    def full_name(self, obj):
        return obj.get_full_name()


@admin.register(EmailOTP)
class EmailOTPAdmin(admin.ModelAdmin):
    """Admin configuration for EmailOTP records."""

    list_display = (
        "user",
        "is_verified",
        "attempts",
        "expires_at",
        "created_at",
        "is_expired_display",
    )
    list_filter = ("is_verified", "expires_at", "created_at")
    search_fields = ("user__email", "user__first_name", "user__last_name")
    ordering = ("-created_at",)
    exclude = ("otp_hash",)
    readonly_fields = ("id", "user", "attempts", "expires_at", "created_at")

    @admin.display(boolean=True, description="Expired")
    def is_expired_display(self, obj):
        return obj.is_expired

    def has_add_permission(self, request):
        return False


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    """Admin configuration for PasswordResetToken records."""

    list_display = (
        "user",
        "is_used",
        "expires_at",
        "created_at",
        "is_expired_display",
    )
    list_filter = ("is_used", "expires_at", "created_at")
    search_fields = ("user__email", "user__first_name", "user__last_name")
    ordering = ("-created_at",)
    exclude = ("token_hash",)
    readonly_fields = ("id", "user", "expires_at", "created_at")

    @admin.display(boolean=True, description="Expired")
    def is_expired_display(self, obj):
        return obj.is_expired

    def has_add_permission(self, request):
        return False
