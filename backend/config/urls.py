"""URL configuration for RydLink backend."""

from django.contrib import admin
from django.urls import path, include
from importlib import import_module

from config.views import health_check

try:
    spectacular_views = import_module("drf_spectacular.views")
except ModuleNotFoundError:
    spectacular_views = None

try:
    scalar_view = import_module("django_scalar.views").scalar_viewer
except ModuleNotFoundError:
    scalar_view = None

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health_check, name="health"),
    path("api/v1/", include("config.api_urls")),
]

if spectacular_views is not None:
    urlpatterns.append(
        path("api/schema/", spectacular_views.SpectacularAPIView.as_view(), name="schema")
    )
    if scalar_view is not None:
        urlpatterns.append(path("scalar/", scalar_view, name="scalar"))
