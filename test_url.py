import django, os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()
from apps.accounts.services import build_password_reset_url

# Test 1: Default behavior (no env var)
url1 = build_password_reset_url("test-token-123")
print(f"Default URL: {url1}")
assert url1 == "rydlink://reset-password?token=test-token-123", f"Expected deep link, got: {url1}"

# Test 2: With HTTP URL env var set to dev URL
os.environ["DJANGO_FRONTEND_RESET_PASSWORD_HTTP_URL"] = "http://127.0.0.1:8000/reset-password"
url2 = build_password_reset_url("test-token-123")
print(f"With HTTP URL: {url2}")
assert url2 == "http://127.0.0.1:8000/reset-password?token=test-token-123", f"Expected HTTP URL, got: {url2}"

# Test 3: With HTTP URL env var set to production URL
os.environ["DJANGO_FRONTEND_RESET_PASSWORD_HTTP_URL"] = "https://rydlink.com/reset-password"
url3 = build_password_reset_url("test-token-123")
print(f"Production URL: {url3}")
assert url3 == "https://rydlink.com/reset-password?token=test-token-123", f"Expected prod URL, got: {url3}"

# Test 4: Fallback to deep link when env var is empty string
os.environ["DJANGO_FRONTEND_RESET_PASSWORD_HTTP_URL"] = ""
url4 = build_password_reset_url("test-token-123")
print(f"Empty HTTP URL (fallback): {url4}")
assert url4 == "rydlink://reset-password?token=test-token-123", f"Expected deep link fallback, got: {url4}"

print("\nAll backend URL generation tests passed!")
