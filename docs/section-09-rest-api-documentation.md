# Section 9: Complete REST API Documentation

**Last verified**: 2026-12-10

**Implementation Status**: Only Module 1 (Authentication) API endpoints are verified functional. All other endpoints are documented but return 404 or errors due to missing backend implementation.

---

## 9.1 API Conventions

| Convention | Value | Status |
|------------|-------|--------|
| **Base URL** (development) | `http://127.0.0.1:8000/api/accounts/` ✅ (accounts app) | ✅ Verified |
| **Base URL** (Android emulator) | `http://10.0.2.2:8000/api/accounts/` ✅ | ✅ Verified |
| **Base URL** (other modules) | `http://127.0.0.1:8000/api/` ❌ (no other app URLs configured) | ❌ Not verified |
| **Auth** | `Authorization: Bearer <access_token>` ✅ (Simple JWT) | ✅ Verified (accounts endpoints) |
| **Content-Type** | `application/json` ✅ | ✅ Verified |
| **Date format** | ISO 8601 (`2026-01-15T10:30:00Z`) ✅ | ✅ Verified |
| **ID format** | UUID ✅ | ✅ Verified |
| **Error envelope** | `{ "error": "code", "message": "...", "details": {} }` ⚠️ (accounts app consistent) | ✅ Verified |
| **Success envelope** | `{ "data": {...} }` or `{ "results": [...], "count": N }` ✅ | ✅ Verified |

---

## 9.2 Module 1: Authentication ✅ **FULLY IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Request Body | Status |
|--------|-----|---------|------|------|--------------|--------|
| POST | `/api/accounts/register/` | Register user | No | – | `{ fullName, email, phone, password }` | ✅ **Verified** |
| POST | `/api/accounts/verify-email/` | Verify email OTP | No | – | `{ email, otp (6-digit numeric) }` | ✅ **Verified** |
| POST | `/api/accounts/resend-otp/` | Resend email verification OTP | No | – | `{ email }` | ✅ **Verified** |
| POST | `/api/accounts/login/` | Login | No | – | `{ email, password }` | ✅ **Verified** |
| POST | `/api/accounts/token/refresh/` | Refresh access token | No | – | `{ refresh }` | ✅ **Verified** |
| POST | `/api/accounts/forgot-password/` | Request password reset | No | – | `{ email }` | ✅ **Verified** |
| POST | `/api/accounts/reset-password/` | Reset password using token | No | – | `{ token, password }` | ✅ **Verified** |
| GET/PATCH | `/api/accounts/profile/` | Retrieve/update profile | Yes | Any | `{ first_name, last_name, phone }` (PATCH) | ✅ **Verified** |

**Success Responses** ✅ (all verified):
- **Registration (201)**: `{ "message": "Account created successfully...", "user": { ... } }` ✅
- **Login (200)**: `{ "message": "Login successful.", "access": "...", "refresh": "...", "user": { ... } }` ✅
- **Profile (200)**: `{ "message": "Profile updated successfully.", "user": { ... } }` ✅

**Error Responses** ✅ (all verified):
- **400 Validation**: `{ "errors": { "field": ["error message"] } }` ✅
- **401 Unauthorized**: `{ "errors": { "non_field": ["error message"] } }` ✅
- **409 Duplicate**: `{ "errors": { "email": ["error message"] } }` ✅

**Remarks**: Only Module 1 has working API endpoints. All password validation, email uniqueness, OTP verification, and JWT token flows have been tested and confirmed working.

---

## 9.3 Module 2: Rides ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| POST | `/api/rides/` | Create ride | Yes | Any | `{ name, start_lat, start_lng, start_address, dest_lat, dest_lng, dest_address, departure_time }` | ❌ **404** (no ride app) |
| GET | `/api/rides/{id}` | Get ride details | Yes | Member | – | ❌ **404** |
| PATCH | `/api/rides/{id}` | Update ride | Yes | Leader | `{ name, departure_time, ... }` | ❌ **404** |
| DELETE | `/api/rides/{id}` | Cancel ride | Yes | Leader | – | ❌ **404** |
| GET | `/api/rides/` | List my rides | Yes | Any | `?status=planned\|active\|completed\|cancelled` | ❌ **404** |
| POST | `/api/rides/{id}/start` | Start ride | Yes | Leader | – | ❌ **404** |
| POST | `/api/rides/{id}/end` | End/complete ride | Yes | Leader | – | ❌ **404** |

**Validation** (documented, not enforced): departure_time > now; start ≠ destination; only leader can patch/delete/start/end

**Remarks**: All ride endpoints return 404 or errors. The `rides` app has `models.py`, `serializers.py`, `views.py`, `urls.py` all containing only `\"placeholder for future implementation\"` comments or `urlpatterns = []`. No ride creation, details, update, start, or end functionality exists.

---

## 9.4 Module 3: Invitations ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| POST | `/api/rides/{id}/invitations` | Send invitation | Yes | Leader | `{ invitee_email \| invitee_username }` | ❌ **404** |
| GET | `/api/invitations` | List received invitations | Yes | Any | `?status=pending` | ❌ **404** |
| POST | `/api/invitations/{token}/respond` | Accept/reject | Yes | Invitee | `{ action: accept\|reject }` | ❌ **404** |

**Validation** (documented, not enforced): inviter is leader; invitee exists; not already participant; token not expired; single-use

**Remarks**: Invitations app is a placeholder with no models, serializers, views, or URLs. All invitation-related endpoints are non-functional.

---

## 9.5 Module 4: Participants ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/{id}/participants` | List participants | Yes | Member | – | ❌ **404** |
| PATCH | `/api/rides/{id}/participants/{user_id}` | Approve/remove | Yes | Leader | `{ status: joined\|left }` | ❌ **404** |

**Validation** (documented, not enforced): only leader can modify; user must be member

**Remarks**: Participants app is a placeholder. No participant listing or management endpoints exist.

---

## 9.6 Module 5: Locations ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/{id}/locations` | Latest locations all participants | Yes | Member | – | ❌ **404** |

**WebSocket handles real-time updates; REST is for initial sync.**

**Remarks**: No location API endpoints exist. Real-time location broadcasting via WebSocket is not implemented (no consumers). The frontend onboarding screens have GPS code, but no ride tracking location flow.

---

## 9.7 Module 6: Routes ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/{id}/route` | Get route polyline, distance, ETA | Yes | Member | – | ❌ **404** |

**Remarks**: Routes app is a placeholder. No route calculation (OSRM) integration, no route storage, no route retrieval API.

---

## 9.8 Module 7: Alerts ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/{id}/alerts` | List alerts | Yes | Member | `?status=active` | ❌ **404** |
| GET | `/api/rides/{id}/separation-status` | Get rider separation status | Yes | Member | – | ❌ **404** |
| PATCH | `/api/alerts/{id}/resolve` | Resolve alert | Yes | Leader | – | ❌ **404** |

**Alert types** (documented in specs):
- `separation_warning` — Rider > 500 m from group for 60 seconds
- `high_separation` — Rider > 1,000 m from group for 30 seconds
- `regrouped` — Rider returned within 300 m for 30 seconds

**Validation** (documented, not enforced): only leader can resolve; user must be ride member

**Remarks**: No alerts infrastructure exists. No RideAlert model, no WebSocket alert broadcast, no alert API endpoints. All alert type definitions exist only in technical specifications and SEPARATION_CONFIG.

---

## 9.9 Module 8: Meeting Points ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/{id}/meeting-points` | List recommendations | Yes | Member | – | ❌ **404** |
| POST | `/api/meeting-points/{id}/approve` | Approve recommendation | Yes | Leader | – | ❌ **404** |
| POST | `/api/meeting-points/{id}/reject` | Reject recommendation | Yes | Leader | – | ❌ **404** |

**Remarks**: No meeting point infrastructure. No MeetingPointRecommendation model, no Overpass/OSRM integration, no recommendation storage or leader approval flow.

---

## 9.10 Module 9: Ride Events ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| POST | `/api/rides/{id}/events` | Create event | Yes | Member | `{ type, lat, lng, address, note, planned_time }` | ❌ **404** |
| GET | `/api/rides/{id}/events` | List events | Yes | Member | – | ❌ **404** |
| PATCH | `/api/events/{id}` | Update/complete event | Yes | Creator or Leader | `{ status }` | ❌ **404** |

**Remarks**: Events app is a placeholder. No event creation, listing, or update endpoints exist.

---

## 9.11 Module 10: Emergencies ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| POST | `/api/rides/{id}/emergencies` | Report emergency | Yes | Member | `{ type, severity, description, lat, lng }` | ❌ **404** |
| GET | `/api/rides/{id}/emergencies` | List emergencies | Yes | Member | – | ❌ **404** |
| PATCH | `/api/emergencies/{id}` | Update status | Yes | Reporter or Leader | `{ status }` | ❌ **404** |

**Remarks**: Emergencies app is a placeholder. No emergency report API, no emergency listing, no status update endpoints.

---

## 9.12 Module 11: Devices & Notifications ⚠️ **API ENDPOINT EXISTS, NOT VERIFIED FUNCTIONAL**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| POST | `/api/devices/tokens` | Register device token | Yes | Any | `{ token, platform }` | ⚠️ **Endpoint exists in accounts app urls.py, but notifications app is placeholder** |
| GET | `/api/notifications` | My notification history | Yes | Any | `?read=false` | ❌ **No notifications app** |

**Remarks**: 
- The `/api/devices/tokens` URL pattern exists in the accounts app's `urls.py`, but the notifications app has no models, serializers, views, or additional URL patterns.
- Device token registration code exists in the frontend (EmailOTP screen calls `ExpoNotif.getExpoPushTokenAsync()` and sends to this endpoint), but the backend cannot store or manage device tokens (no DeviceToken model).
- Push notification delivery is not verified functional.

---

## 9.13 Module 12: Connectivity

| Method | URL | Purpose | Status |
|--------|-----|---------|--------|
| GET | `/health` | Health check | ✅ **Django health check endpoint available** |

**Remarks**: No dedicated REST endpoints for connectivity-driven features (WebSocket-driven features have no endpoints). The `/health` endpoint is the only non-API-auth endpoint confirmed available.

---

## 9.14 Module 13: Ride History ❌ **NOT IMPLEMENTED**

| Method | URL | Purpose | Auth | Role | Body | Status |
|--------|-----|---------|------|------|------|--------|
| GET | `/api/rides/history` | My completed rides | Yes | Any | – | ❌ **404** |
| GET | `/api/rides/{id}` | Completed ride detail | Yes | Participant | – | ❌ **404** |

**Remarks**: No history app, no completed ride queries, no ride history API endpoints.

---

## 9.15 Example: Create Ride (Not Functional)

**Request**: `POST /api/v1/rides`
```json
{
  "name": "Weekend Mountain Trip",
  "start_lat": 40.7128,
  "start_lng": -74.0060,
  "start_address": "New York, NY",
  "dest_lat": 40.7589,
  "dest_lng": -73.9851,
  "dest_address": "Times Square, NY",
  "departure_time": "2024-02-15T08:00:00Z"
}
```

**Response 201**: ❌ **Cannot respond** (no ride creation backend)
```json
{
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Weekend Mountain Trip",
    "status": "planned",
    "invitation_code": "RYD-A1B2C3",
    "leader_id": "550e8400-e29b-41d4-a716-446655440000",
    "created_at": "2024-02-10T10:00:00Z"
  }
}
```

**Remarks**: This is a specification-only example. Actual `POST /api/rides/` returns 404 (no ride app).

---

## 9.16 Example: Send Invitation (Not Functional)

**Request**: `POST /api/v1/rides/{ride_id}/invitations`
```json
{ "invitee_email": "bob@example.com" }
```

**Response 201**: ❌ **Cannot respond** (no invitation backend)
```json
{
  "data": {
    "id": "770e8400-...",
    "token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "status": "pending",
    "expires_at": "2024-02-11T10:00:00Z"
  }
}
```

**Remarks**: Specification-only example. Actual endpoint does not function.

---

## 9.17 Example: Location Query (REST Fallback - Not Functional)

**Request**: `GET /api/v1/rides/{ride_id}/locations`

**Response 200**: ❌ **Cannot respond** (no location backend)
```json
{
  "data": [
    {
      "user_id": "550e8400-...",
      "user_name": "Alice Smith",
      "location": { "lat": 40.7128, "lng": -74.0060 },
      "accuracy": 5.0,
      "speed": 12.5,
      "recorded_at": "2024-02-15T08:05:00Z",
      "server_received_at": "2024-02-15T08:05:01Z"
    }
  ]
}
```

**Remarks**: REST fallback for location data. Real-time updates are supposed to come via WebSocket, but neither the REST endpoint nor the WebSocket broadcaster is implemented.

---

## 9.18 API Status Summary

| Module | Endpoints | Status | Key Issue |
|--------|-----------|--------|-----------|
| Module 1: Authentication | 8 endpoints | ✅ **All verified working** | None - accounts app complete |
| Module 2: Rides | 8 endpoints | ❌ **All 404** | rides app: placeholder only |
| Module 3: Invitations | 3 endpoints | ❌ **All 404** | invitations app: placeholder only |
| Module 4: Participants | 2 endpoints | ❌ **All 404** | participants app: placeholder only |
| Module 5: Locations | 1 endpoint | ❌ **404** | no WebSocket consumer, no LocationUpdate model |
| Module 6: Routes | 1 endpoint | ❌ **404** | routes app: no OSRM integration |
| Module 7: Alerts | 3 endpoints | ❌ **All 404** | no RideAlert model, no monitoring algorithm |
| Module 8: Meeting Points | 3 endpoints | ❌ **All 404** | no MeetingPointRecommendation model |
| Module 9: Ride Events | 3 endpoints | ❌ **All 404** | events app: placeholder only |
| Module 10: Emergencies | 3 endpoints | ❌ **All 404** | emergencies app: placeholder only |
| Module 11: Devices & Notifications | 2 endpoints | ⚠️ **1 exists, 1 not** | /api/devices/tokens endpoint exists but notifications app placeholder |
| Module 12: Connectivity | 1 endpoint | ✅ **/health works** | Only health check |
| Module 13: Ride History | 2 endpoints | ❌ **All 404** | no history app or completed ride data |

**Overall**: Only Module 1 (Authentication) has fully functional API endpoints. All other modules have documented endpoints that return 404 or errors due to missing backend implementation.

---

## 9.19 Versioning and Future Changes

- **API Version**: Not currently versioned (v1 not explicitly in URLs, but referenced in documentation)
- **Deprecation**: Not applicable (API still early-stage development)
- **Breaking Changes**: Potential when modules 2-13 are implemented (URL patterns may change)
- **Migration Guide**: Not applicable until modules are implemented

**Last tested**: 2026-12-10 - Only authentication endpoints tested and verified functional.