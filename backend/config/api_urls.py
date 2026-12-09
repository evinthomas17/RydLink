"""API URL configuration - includes all app URL modules."""

from django.urls import path, include

urlpatterns = [
    path("auth/", include("apps.accounts.urls")),
    path("rides/", include("apps.rides.urls")),
    path("participants/", include("apps.participants.urls")),
    path("invitations/", include("apps.invitations.urls")),
    path("alerts/", include("apps.alerts.urls")),
    path("routes/", include("apps.routes.urls")),
    path("monitoring/", include("apps.monitoring.urls")),
    path("events/", include("apps.events.urls")),
    path("emergencies/", include("apps.emergencies.urls")),
    path("notifications/", include("apps.notifications.urls")),
    path("history/", include("apps.history.urls")),
]
