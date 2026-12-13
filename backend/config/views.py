"""System-level views for the RydLink backend."""

from django.http import JsonResponse
from django.views.decorators.http import require_GET


@require_GET
def health_check(request):
    """Lightweight health-check endpoint.

    Returns HTTP 200 when the backend is reachable and healthy.
    Intentionally performs no database or external-service checks so
    that it remains fast and safe to poll frequently. No sensitive
    system information is exposed.
    """
    return JsonResponse({"status": "healthy"})
