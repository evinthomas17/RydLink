
"""
Django settings for RydLink backend.
Generated for development environment setup.
"""
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "dev-secret-key-change-in-production")
DEBUG = os.getenv("DEBUG", "True") == "True"
ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv("ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if host.strip()
]

# GDAL library path for Django's PostGIS backend (Windows)
GDAL_LIBRARY_PATH = os.getenv(
    "GDAL_LIBRARY_PATH",
    r"C:\Program Files\PostgreSQL\18\bin\libgdal-39.dll",
)
# GEOS library path for Django's PostGIS backend (Windows)
GEOS_LIBRARY_PATH = os.getenv(
    "GEOS_LIBRARY_PATH",
    r"C:\Program Files\PostgreSQL\18\bin\libgeos_c.dll",
)

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.gis",

    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "channels",
    "drf_spectacular",
    "django_scalar",

    "apps.accounts",
    "apps.rides",
    "apps.participants",
    "apps.invitations",
    "apps.alerts",
    "apps.routes",
    "apps.monitoring",
    "apps.events",
    "apps.emergencies",
    "apps.notifications",
    "apps.history",

    "corsheaders",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.contrib.gis.db.backends.postgis",
        "NAME": os.getenv("DB_NAME", "rydlink_db"),
        "USER": os.getenv("DB_USER", "postgres"),
        "PASSWORD": os.getenv("DB_PASSWORD", ""),
        "HOST": os.getenv("DB_HOST", "127.0.0.1"),
        "PORT": os.getenv("DB_PORT", "5432"),
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "register": "10/hour",
        "login": "5/hour",
        "otp_verify": "20/hour",
        "otp_resend": "5/hour",
        "password_reset": "5/hour",
        "anon": "100/day",
        "user": "1000/day",
    },
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
}

from datetime import timedelta

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(seconds=int(os.getenv("JWT_ACCESS_TOKEN_LIFETIME", "900"))),
    "REFRESH_TOKEN_LIFETIME": timedelta(seconds=int(os.getenv("JWT_REFRESH_TOKEN_LIFETIME", "604800"))),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
}

CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {
            "hosts": [(os.getenv("REDIS_HOST", "127.0.0.1"), int(os.getenv("REDIS_PORT", "6379")))],
        },
    },
}

# Separation detection thresholds (configurable via environment)
SEPARATION_CONFIG = {
    "NORMAL_DISTANCE_M": float(os.getenv("NORMAL_DISTANCE_M", "300")),
    "MONITORING_DISTANCE_M": float(os.getenv("MONITORING_DISTANCE_M", "500")),
    "SEPARATION_WARNING_DISTANCE_M": float(os.getenv("SEPARATION_WARNING_DISTANCE_M", "500")),
    "SEPARATION_WARNING_CONFIRMATION_S": int(os.getenv("SEPARATION_WARNING_CONFIRMATION_S", "60")),
    "HIGH_SEPARATION_DISTANCE_M": float(os.getenv("HIGH_SEPARATION_DISTANCE_M", "1000")),
    "HIGH_SEPARATION_CONFIRMATION_S": int(os.getenv("HIGH_SEPARATION_CONFIRMATION_S", "30")),
    "REGENERATING_DISTANCE_M": float(os.getenv("REGENERATING_DISTANCE_M", "300")),
    "REGENERATING_CONFIRMATION_S": int(os.getenv("REGENERATING_CONFIRMATION_S", "30")),
    "GPS_ACCURACY_THRESHOLD_M": float(os.getenv("GPS_ACCURACY_THRESHOLD_M", "30")),
    "LOCATION_FRESHNESS_MINUTES": int(os.getenv("LOCATION_FRESHNESS_MINUTES", "2")),
    "MONITORING_INTERVAL_S": int(os.getenv("MONITORING_INTERVAL_S", "30")),
}

# External service URLs
OSRM_BASE_URL = os.getenv("OSRM_BASE_URL", "http://localhost:5000")
OVERPASS_BASE_URL = os.getenv("OVERPASS_BASE_URL", "https://overpass-api.de/api/interpreter")

WS_BASE_URL = os.getenv("WS_BASE_URL", "ws://localhost:8000/ws")

# Email configuration
EMAIL_BACKEND = os.getenv(
    "EMAIL_BACKEND",
    "django.core.mail.backends.smtp.EmailBackend"
)

EMAIL_HOST = os.getenv("EMAIL_HOST", "smtp.gmail.com")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", "587"))

EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD", "")

EMAIL_USE_TLS = os.getenv("EMAIL_USE_TLS", "True").lower() == "true"
EMAIL_USE_SSL = os.getenv("EMAIL_USE_SSL", "False").lower() == "true"

DEFAULT_FROM_EMAIL = os.getenv(
    "DEFAULT_FROM_EMAIL", EMAIL_HOST_USER or "noreply@rydlink.com"
)

# Existing mobile password reset deep-link
FRONTEND_RESET_PASSWORD_URL = os.getenv(
    "DJANGO_FRONTEND_RESET_PASSWORD_HTTP_URL",
    "http://localhost:5173/"
)
# Browser-based password reset webpage HTTP URL
# Uses the local Vite frontend during development.
# The existing backend/.env file remains unchanged.
FRONTEND_RESET_PASSWORD_HTTP_URL = "http://10.14.31.89:5173/"

AUTH_USER_MODEL = "accounts.User"

CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://10.14.31.89:5173",
]
