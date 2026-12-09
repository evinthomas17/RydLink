"""URL configuration for RydLink backend."""

from django.contrib import admin
from django.urls import path, include
from importlib import import_module

try:
    spectacular_views = import_module("drf_spectacular.views")
except ModuleNotFoundError:
    spectacular_views = None

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include("config.api_urls")),
]

if spectacular_views is not None:
    urlpatterns += [
        path("api/schema/", spectacular_views.SpectacularAPIView.as_view(), name="schema"),
        path(
            "scalar/",
            spectacular_views.SpectacularScalarView.as_view(url_name="schema"),
            name="scalar",
        ),
    ]
