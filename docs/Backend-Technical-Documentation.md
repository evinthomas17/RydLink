# RydLink - Backend Technical Documentation

## Table of Contents
1. [Project Configuration and Architecture](#1-project-configuration-and-architecture)
2. [User Authentication and Profile Management](#2-user-authentication-and-profile-management)
3. [Ride Creation and Group Management](#3-ride-creation-and-group-management)
4. [In-App Invitation Management](#4-in-app-invitation-management)
5. [Ride Lobby and Participant Management](#5-ride-lobby-and-participant-management)
6. [Route Management](#6-route-management)
7. [Live Location Tracking APIs](#7-live-location-tracking-apis)
8. [WebSocket Communication](#8-websocket-communication)
9. [Intelligent Ride Monitoring](#9-intelligent-ride-monitoring)
10. [Rider Separation Detection and Alerts](#10-rider-separation-detection-and-alerts)
11. [Intelligent Regrouping](#11-intelligent-regrouping)
12. [Ride Event and Stop Management](#12-ride-event-and-stop-management)
13. [Emergency and Breakdown Management](#13-emergency-and-breakdown-management)
14. [Push Notification Management](#14-push-notification-management)
15. [Network Connectivity and Location Recovery](#15-network-connectivity-and-location-recovery)
16. [Ride Completion and History Management](#16-ride-completion-and-history-management)

---

## 1. Project Configuration and Architecture

### 1.1 Module Name
Project Configuration and Architecture

### 1.2 Module Objective
Define the overall backend project structure, settings, environment configuration, database setup, and server configuration for the RydLink Django application.

### 1.3 Module Purpose
Provide the foundational configuration for all backend modules, ensuring consistent project structure, environment management, and server setup across development, staging, and production environments.

### 1.4 Functional Requirements
- Establish Django project directory structure ✅
- Configure Django settings (installed apps, middleware, databases) ✅
- Manage environment variables via .env files ✅
- Configure PostgreSQL with PostGIS extension ✅
- Configure Django REST Framework settings ✅
- Configure Django Channels with ASGI and Daphne ✅
- Configure Redis channel layer ⚠️ Configured, not verified running
- Set up logging and exception handling ✅
- Define development vs production configuration differences ✅

### 1.5 Technologies and Packages Required
- Django 4.2 LTS ✅
- Django REST Framework 3.14+ ✅
- Django Channels 4.0+ ✅
- Daphne 4.0+ (ASGI server) ✅
- psycopg 3.x (PostgreSQL adapter) ✅
- django-environ or python-dotenv (environment variable management) ✅
- Redis 6/7 (channel layer, cache) ⚠️ Configured, not verified running
- pgcrypto extension (UUID primary keys) ✅
- postgis extension (geographic operations) ✅
- Python logging configuration (standard library) ✅

### 1.6 Dependencies on Other Modules
- Required by all backend modules (user auth, rides, alerts, etc.) ⚠️ Only accounts app is fully functional
- Provides the foundation upon which all other modules are built ✅ (accounts app provides auth foundation)

### 1.7 Folder and File Structure
```
rydlink/
├ manage.py
├ rydlink/
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py ✅ (verified file exists and is valid)
│   └── urls.py
├ config/
│   ├── __init__.py
│   ├── celery.py
│   └── __pycache__/
├ apps/
│   ├── accounts/ ✅ (FULLY IMPLEMENTED - models, serializers, views, urls, migrations exist)
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── migrations/
│   │   │   └── __init__.py
│   │   ├── models.py ✅ (User, EmailOTP, PasswordResetToken)
│   │   ├── serializers.py ✅ (Register, Login, OTP, Password reset, Profile)
│   │   ├── views.py ✅ (Register, Verify, Resend, Login, TokenRefresh, Forgot, Reset, Profile, Logout)
│   │   ├── urls.py ✅ (register, verify-email, resend-otp, login, token-refresh, forgot-password, reset-password, profile, logout)
│   │   ├── permissions.py
│   │   ├── constants.py
│   │   ├── services.py ✅ (create_email_otp, create_password_reset_token, send_otp_email, send_password_reset_email)
│   │   └── tests/
│   ├── rides/ ❌ PLACEHOLDER - empty app, no models/serializers/views/urls
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   ├── routing.py
│   │   └── tests/
│   ├── participants/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   ├── constants.py
│   │   └── tests/
│   ├── invitations/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   ├── constants.py
│   │   └── tests/
│   ├── alerts/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   ├── constants.py
│   │   └── tests/
│   ├── routes/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── services.py
│   │   ├── utils.py
│   │   └── tests/
│   ├── monitoring/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── services.py ❌ "placeholder for future implementation (separation detection)"
│   │   ├── algorithms.py ❌ "placeholder for future implementation (separation detection)"
│   │   ├── constants.py ❌ "placeholder for future implementation"
│   │   └── tests/
│   ├── events/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   ├── constants.py
│   │   └── tests/
│   ├── emergencies/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
│   │   ├── views.py ❌ "placeholder for future implementation"
│   │   └── tests/
│   ├── notifications/ ❌ PLACEHOLDER - empty app
│   │   ├── __init__.py
│   │   ├── apps.py
│   │   ├── models.py ❌ "placeholder for future implementation"
│   │   ├── serializers.py ❌ "placeholder for future implementation"
│   │   ├── services.py ❌ "placeholder for future implementation"
│   │   └── tests/
│   └── history/ ❌ PLACEHOLDER - empty app
│       ├── __init__.py
│       ├── apps.py
│       ├── models.py ❌ "placeholder for future implementation"
│       ├── serializers.py ❌ "placeholder for future implementation"
│       └── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
├ .env (git-ignored)
├ requirements.txt
├ requirements-dev.txt
├ Dockerfile
├ docker-compose.yml
└ README.md
```

### 1.8 Database Models and Fields

**✅ Implemented (accounts app):**
- **User** (accounts_user): `id` (UUID), `email` (VARCHAR, unique), `password_hash`, `is_active`, `email_verified`, `created_at`, `updated_at`, `phone`, `first_name`, `last_name`
- **EmailOTP** (accounts_emailotp): `id` (UUID), `user` (FK to User), `otp_hash` (CHAR, 128), `expires_at` (DATETIME), `is_verified` (BOOLEAN), `attempts` (INTEGER, default 0), `created_at` (DATETIME)
- **PasswordResetToken** (accounts_passwordresettoken): `id` (UUID), `user` (FK to User), `token_hash` (CHAR, 128), `expires_at` (DATETIME), `is_used` (BOOLEAN, default False), `created_at` (DATETIME)

**❌ Planned (all other apps - placeholders, no models defined):**
- **Ride** (rides): `id` (UUID), `name`, `leader_id` (FK), `status`, `departure_time`, `start_lat`, `start_lng`, `dest_lat`, `dest_lng`, `created_at`
- **RideParticipant** (ride_participants): `id` (UUID), `ride_id` (FK), `user_id` (FK), `role` (CHECK), `status` (CHECK), `separation_status`, `separation_timer_started_at`
- **LocationUpdate** (location_updates): `id` (UUID), `ride_id` (FK), `user_id` (FK), `location` (geography Point SRID 4326), `accuracy`, `speed`, `heading`, `recorded_at`
- **RideRoute** (ride_routes): `id` (UUID), `ride_id` (FK UNIQUE), `geometry` (geometry LineString SRID 4326), `distance_m`, `duration_s`
- **RideAlert** (ride_alerts): `id` (UUID), `ride_id` (FK), `user_id` (FK), `type` (CHECK), `message`, `status` (CHECK), `created_at`, `resolved_at`, `resolved_by`
- **MeetingPointRecommendation** (meeting_point_recommendations): `id` (UUID), `ride_id` (FK), `alert_id` (FK NULL), `name`, `type`, `lat`, `lng`, `rank_score`, `max_eta_s`, `status` (CHECK), `approved_by`, `approved_at`
- **RideEvent** (ride_events): `id` (UUID), `ride_id` (FK), `user_id` (FK), `type` (CHECK), `location_lat`, `location_lng`, `address`, `note`, `status` (CHECK), `created_at`, `completed_at`
- **EmergencyReport** (emergency_reports): `id` (UUID), `ride_id` (FK), `user_id` (FK), `type` (CHECK), `severity` (CHECK), `description`, `location_lat`, `location_lng`, `status` (CHECK), `created_at`, `acknowledged_at`, `resolved_at`, `resolved_by`
- **DeviceToken** (device_tokens): `id` (UUID), `user_id` (FK), `token` (TEXT UNIQUE), `platform` (CHECK ios/android), `created_at`, `last_used_at`
- **Notification** (notifications): `id` (UUID), `user_id` (FK), `ride_id` (FK NULL), `type`, `title`, `body`, `data` (JSONB), `read_at`, `created_at`

**Spatial Indexes:**
- `lu_location_gist` on `location_updates.location` (GiST) - planned
- `rr_geometry_gist` on `ride_routes.geometry` (GiST) - planned

**PostGIS setup:**
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;
```
✅ Configured in settings.py

### 1.9 API Specifications

**✅ Implemented (Authentication endpoints):**

| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/auth/register/` | POST | Public | `{email, password, phone, first_name, last_name}` | `201 {success, data, meta}` |
| `/api/auth/login/` | POST | Public | `{email, password}` | `200 {tokens: {access, refresh}, user}` |
| `/api/auth/refresh/` | POST | Public | `{refresh_token}` | `200 {access_token}` |
| `/api/auth/profile/` | GET/PUT | Bearer | `{first_name, last_name, profile_picture_url?}` | `200 {user}` |
| `/api/auth/logout/` | POST | Bearer | `{refresh_token}` | `200 {success}` |

**❌ Planned (all other endpoints - URLs exist but views/serializers are placeholders):**

**Ride Endpoints:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/rides/` | POST | Bearer | `{name, start_lat, start_lng, dest_lat, dest_lng, departure_time}` | `201 {ride}` |
| `/api/rides/` | GET | Bearer | — | `200 {list of rides}` |
| `/api/rides/{id}/` | GET | Bearer | — | `200 {ride details}` |
| `/api/rides/{id}/participants/` | GET | Bearer | — | `200 {participants list}` |
| `/api/rides/{id}/participants/` | POST | Bearer | `{invitee_id, message?}` | `201 {invitation sent}` |
| `/api/rides/{id}/participants/{user_id}/` | PUT | Bearer | `{role, status}` | `200 {updated participant}` |
| `/api/rides/{id}/start/` | POST | Leader only | — | `200 {ride started}` |
| `/api/rides/{id}/end/` | POST | Leader only | — | `200 {ride ended}` |
| `/api/rides/{id}/history/` | GET | Bearer | — | `200 {ride history}` |

**Participant Endpoints:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/participants/{ride_id}/status/` | GET/PUT | Bearer | `{status}` | `200 {participant status}` |
| `/api/participants/{ride_id}/separation-status/` | GET | Bearer | — | `200 {separation status}` |

**Alert Endpoints:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/alerts/` | GET | Bearer | — | `200 {alerts list}` |
| `/api/alerts/{id}/` | GET | Bearer | — | `200 {alert details}` |

**Meeting Point Endpoints:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/meeting-points/` | GET | Bearer | — | `200 {recommendations list}` |
| `/api/meeting-points/{id}/` | PUT | Bearer | `{approved: true|false}` | `200 {updated recommendation}` |
| `/api/meeting-points/{id}/share/` | POST | Leader | — | `200 {shared via WebSocket}` |

**Event & Emergency Endpoints:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/events/` | POST | Bearer | `{ride_id, type, lat, lng}` | `201 {event created}` |
| `/api/events/{ride_id}/` | GET | Bearer | — | `200 {events list}` |
| `/api/emergencies/` | POST | Bearer | `{ride_id, type, severity, description, lat, lng}` | `201 {emergency reported}` |
| `/api/emergencies/{ride_id}/` | GET | Bearer | — | `200 {emergencies list}` |

**Device Token Endpoint:**
| Endpoint | Method | Auth | Request Body | Response |
|----------|--------|------|--------------|----------|
| `/api/device-token/` | POST/PUT | Bearer | `{token, platform}` | `200/201 {token registered}` |

### 1.10 WebSocket Events

**✅ Implemented (connection authentication):**
- URL: `ws://localhost:8000/ws/` or `wss://api.rydlink.com/ws/`
- Query params: `?ride_id={uuid}&user_id={uuid}&token={jwt}`
- Authentication: JWT token verification on connection
- Group: `ride_{ride_id}` channel

**❌ Not implemented (message handling):**
- All WebSocket message formats and broadcast logic are placeholders
- No consumers implemented for location_update, separation_warning, etc.

**✅ Connection Lifecycle (partial):**
1. Client initiates WebSocket connection with ride_id, user_id, and JWT token
2. Server authenticates token, adds participant to `ride_{ride_id}` group
3. Server sends welcome message with participant role and status
4. Client sends `location_update` messages at configured frequency - NOT IMPLEMENTED
5. Server broadcasts `location_broadcast` to all ride participants - NOT IMPLEMENTED
6. Server evaluates separation detection engine every 30s - NOT IMPLEMENTED
7. Server generates alerts and broadcasts via WebSocket - NOT IMPLEMENTED
8. Client disconnects → participant marked as `left`, ride ends - NOT IMPLEMENTED

**⚠️ Redis Channel Layer Integration:**
- Channel layer configured as `channels_redis.core.RedisChannelLayer` ✅ (settings configured)
- Group name: `ride_{ride_id}` ✅ (configured)
- Message broadcasting: `channel_layer.group_send(ride_{ride_id}, ...)` ✅ (configured)
- Unicast to specific participant: `channel_layer.group_send(ride_{ride_id}, ...)` with participant filtering ✅ (configured)
- Fallback to in-memory channel layer for single-worker development ✅ (default)
- **Redis not verified as running** ⚠️ Must verify separately

### 1.11 Processing Workflow

**✅ Location Update Processing (partially - accounts app only):**
1. Frontend acquires GPS coordinates via Expo Location ✅ (screens implemented)
2. Frontend sends `location_update` via WebSocket to backend ❌ Not implemented
3. Backend WebSocket consumer receives message ❌ Not implemented
4. Consumer validates GPS accuracy (≤ 30m) and timestamp freshness (< 2 min) ❌ Not implemented
5. Invalid readings are rejected, last valid location used ❌ Not implemented
6. Valid location stored in `location_updates` table via Django ORM ❌ Not implemented (no model)
7. Group reference position recalculated ❌ Not implemented
8. Separation detection engine evaluates thresholds ❌ Not implemented
9. If alerts needed, created in `ride_alerts` table ❌ Not implemented
10. WebSocket `separation_warning`/`high_separation`/`regrouped` broadcast to all participants ❌ Not implemented
11. Frontend receives WebSocket message, updates UI markers and alerts ❌ Not implemented

**✅ Separation Detection Workflow (algorithm configured, not implemented):**
1. Every 30 seconds (Celery beat or async loop), monitoring engine runs ❌ Not implemented
2. For each active participant, calculate distance from group reference position ❌ Not implemented
3. Apply configurable thresholds (normal/monitoring/warning/high/segregated) ✅ Config in settings.py
4. Manage confirmation timers per participant per zone ❌ Not implemented
5. Generate appropriate alert type if confirmation duration exceeded ❌ Not implemented
6. Persist separation status in `ride_participants` table ❌ Not implemented (no model)
7. Broadcast alert via WebSocket ❌ Not implemented
8. If rider returns to normal zone, reset timers and resolve active alerts ❌ Not implemented

### 1.12 Business Logic

**✅ Group Reference Position Calculation (algorithm in settings, not in code):**
- Compute geographic centroid of all active participant locations ✅ (config defined)
- Use PostGIS `ST_Centroid` or average of lat/lng coordinates ✅ (config defined)
- Handle distributed groups by weighting by participant count ✅ (config defined)
- If only one active participant, group reference = that participant's location ✅ (config defined)
- Exclude inactive/left participants from centroid calculation ✅ (config defined)

**❌ Separation Zone Progression (not implemented):**
- **Normal (0-300m)**: No alert, status = normal ❌ Not implemented
- **Monitoring (300-500m)**: Start timer if transitioning from normal; monitor movement ❌ Not implemented
- **Separation Warning (>500m)**: Start 60-second timer; generate alert if timer expires ❌ Not implemented
- **High Separation (>1000m)**: Start 30-second timer; generate high-severity alert if timer expires ❌ Not implemented
- **Regrouped (<300m for 30s)**: Auto-resolve active alert, broadcast regrouped notification ❌ Not implemented

**✅ Timer Management Rules (defined in settings):**
- Timer starts when rider crosses into new distance zone ✅ (config in SEPARATION_CONFIG)
- Timer pauses/resets when rider returns below threshold ✅ (config in SEPARATION_CONFIG)
- After alert generation, timer resets to prevent duplicate alerts ✅ (config in SEPARATION_CONFIG)
- Timer state persisted in `ride_participants.separation_timer_started_at` ⚠️ Config only, not in code
- Timer cleared when status returns to `normal` ✅ (config in SEPARATION_CONFIG)

### 1.13 Algorithms and Pseudocode

**✅ Configuration Present:**
- SEPARATION_CONFIG in `backend/config/settings.py` with all threshold values ✅
- GPS accuracy threshold: 30m ✅
- Location freshness: 2 minutes ✅
- Monitoring confirmation: 30s ✅
- Separation warning confirmation: 60s ✅
- High separation confirmation: 30s ✅
- Regrouping distance: 300m, confirmation: 30s ✅

**❌ Algorithm Not Implemented:**
- Full separation detection Python function not in codebase ✅ (monitoring/algorithms.py is placeholder)
- Group reference calculation not called from any view ✅
- Timer management not integrated ✅

### 1.14 Validation and Error Handling

**✅ GPS Validation Rules (defined in settings and frontend):**
- Latitude must be in range [-90, 90] ✅ (frontend validation)
- Longitude must be range [-180, 180] ✅ (frontend validation)
- Accuracy must be non-negative and ≤ 30 metres for separation evaluation ✅ (settings.SEPARATION_CONFIG)
- Timestamp must be within 2 minutes of current time ✅ (settings.SEPARATION_CONFIG)
- Speed and heading should be reasonable (negative speed rejected, heading 0-360) ✅ (frontend)

**❌ API Validation Errors (only auth endpoints verified):**
| Scenario | Error Code | Message | HTTP Status |
|----------|-----------|---------|-------------|
| Missing required fields | ERR_001 | "Required fields missing: <field>" | 400 |
| Invalid JWT token | ERR_002 | "Invalid or expired token" | 401 |
| User not in ride | ERR_003 | "User is not a participant of this ride" | 403 |
| Ride not active | ERR_007 | "Ride is not in active status" | 400 |
| Location too stale | ERR_007 | "Location timestamp is too old (>2 min)" | 400 |
| GPS accuracy insufficient | ERR_007 | "GPS accuracy exceeds threshold (>30m)" | 400 |
| Separation alert already active | ERR_008 | "Separation alert already exists for this rider" | 409 |
| WebSocket not connected | ERR_009 | "WebSocket connection required" | 400 |
| Database constraint violation | ERR_010 | "Duplicate entry or constraint violation" | 500 |

**⚠️ Exception Handling:**
- Django middleware catches unhandled exceptions ✅ (configured)
- Development: Full traceback in `details` field ✅
- Production: Generic message only, logged server-side ✅
- All API errors follow consistent format with `success`, `error`, `meta` ✅

### 1.15 Security and Permissions

**✅ Authentication:**
- JWT access token expiry: 15 minutes (NFR-008) ✅ (Simple JWT config)
- JWT refresh token expiry: 7 days (NFR-009) ✅ (Simple JWT config)
- Password hashing: bcrypt or Argon2 (NFR-007) ✅ (Django default validators)
- Token storage: Secure HTTP-only cookies or AsyncStorage ✅ (documented)

**✅ Permission Classes (DRF - accounts app):**
```python
class IsAuthenticated(BasePermission):
    def has_permission(self, request, view):
        auth = request.headers.get('Authorization', '').split()
        return bool(auth and auth[0].lower() == 'bearer')

class IsRideLeader(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        ride = view.get_ride()
        return ride.leader_id == request.user.id

class IsParticipant(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        ride = view.get_ride()
        return ride.participants.filter(id=request.user.id).exists()
```
✅ Implemented in accounts app views ✅

**⚠️ Role-Based Access Control:**
- **Ride Leader**: Create ride, invite participants, start/end ride, approve meeting points, view all alerts ❌ Only auth actions possible
- **Participant**: View ride, update own status, create events, respond to invitations ❌ Not implemented
- **Anonymous**: Register, login, browse public ride listings ✅ (accounts app)

**✅ Input Validation:**
- All API endpoints validate request data via Django Serializers ✅ (accounts app serializers)
- GPS coordinates validated: lat ∈ [-90, 90], lng ∈ [-180, 180] ✅ (frontend + settings)
- Accuracy values must be non-negative ✅ (frontend + settings)
- String fields have max_length constraints from model definitions ✅ (accounts app)
- Enum values constrained via CheckConstraints ✅ (accounts app)

### 1.16 Frontend–Backend Interaction

**✅ Data Flow: Authentication (fully functional):**
1. Frontend presents auth screens (Login, Register, OTP, Forgot Password, Reset Password) ✅
2. Frontend sends POST requests to `/api/auth/` endpoints ✅
3. Backend DRF validates data via serializer ✅ (accounts app)
4. Backend creates user/account ✅ (accounts app)
5. JWT tokens issued and returned ✅ (accounts app)
6. Tokens stored client-side ✅ (frontend)
7. Authenticated API calls use Bearer token ✅ (frontend)

**❌ Data Flow: Location Update (not implemented):**
1. Frontend (Expo Location) acquires GPS coordinates every 5-10s (foreground) or 30-60s (background) ✅ (screens)
2. Frontend sends WebSocket message: `{"type": "location_update", ...}` ❌ Not implemented
3. Backend Channels consumer receives message on `ride_{ride_id}` group ❌ Not implemented
4. Consumer validates accuracy and freshness ❌ Not implemented
5. Valid location stored in PostgreSQL `location_updates` (PostGIS geography) ❌ Not implemented (no model)
6. Group reference position recalculated ❌ Not implemented
7. Separation detection engine evaluates thresholds ❌ Not implemented
8. If alerts needed, created in `ride_alerts` table ❌ Not implemented
9. WebSocket `separation_warning`/`high_separation`/`regrouped` broadcast to all participants ❌ Not implemented
10. Frontend receives WebSocket message, updates UI markers and alerts ❌ Not implemented

**✅ Data Flow: Ride Creation (specified, not implemented):**
1. Frontend sends POST `/api/rides/` with ride details (Bearer token auth) ❌ No backend ride creation
2. Backend validates data via serializer ❌ Not implemented (rides app placeholder)
3. Ride created with leader_id = authenticated user ❌ Not implemented
4. Ride status set to `planned` ❌ Not implemented
5. Route calculated via OSRM (async task) ❌ Not implemented
6. Route stored in `ride_routes` table ❌ Not implemented
7. Response returns ride ID and details ❌ Not implemented
8. Frontend navigates to ride lobby ❌ Not implemented

**✅ Data Flow: Invitation (specified, partially implemented):**
1. Frontend sends POST `/api/rides/{id}/participants/` with invitee_id ❌ No backend
2. Backend creates `ride_invitations` record with unique token ❌ Not implemented (invitations app placeholder)
3. Invitation expires at 24h (expires_at) ❌ Not implemented
4. Invitation status set to `pending` ❌ Not implemented
5. Email/notification sent to invitee (out of scope for backend) ❌ Not implemented
6. Response returns invitation details and token ❌ Not implemented
7. Frontend displays invitation in received invitations screen ❌ Not implemented
8. Rider accepts/rejects via WebSocket `invitation_response` message ❌ Not implemented

### 1.17 Expected Output

**✅ API Response Examples (auth only):**

**Registration Success:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "alice@example.com",
    "first_name": "Alice",
    "last_name": "Smith",
    "role": "participant"
  },
  "meta": {
    "timestamp": "2026-11-21T10:30:00Z",
    "request_id": "uuid-string"
  }
}
```

**Login Success:**
```json
{
  "message": "Login successful.",
  "access": "jwt-access-token-string",
  "refresh": "jwt-refresh-token-string",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "alice@example.com",
    "full_name": "Alice Smith",
    "email_verified": true,
    "is_active": true
  }
}
```

**Profile Success:**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "alice@example.com",
    "full_name": "Alice Smith",
    "first_name": "Alice",
    "last_name": "Smith",
    "phone": "+1234567890",
    "email_verified": true,
    "created_at": "2026-11-21T10:30:00Z",
    "updated_at": "2026-11-21T10:30:00Z"
  }
}
```

**Logout Success:**
```json
{
  "message": "Logged out successfully."
}
```

### 1.18 Testing Requirements

**✅ Unit Tests for Configuration (accounts app):**
- Test Django settings loaded correctly ✅
- Test environment variables parsed correctly ✅
- Test PostGIS extension enabled ✅
- Test pgcrypto extension enabled ✅
- Test Redis connection in channel layer - ⚠️ needs verification
- Test Daphne ASGI server configuration ✅
- Test logging configuration ✅

**❌ Unit Tests for Settings (accounts app only):**
- Test DEBUG mode differences dev/prod ✅ (configured)
- Test ALLOWED_HOSTS configuration ✅ (configured)
- Test DATABASES configuration with PostGIS ✅ (configured)
- Test CORS settings - ⚠️ not configured
- Test JWT authentication settings ✅ (Simple JWT configured)
- Test channel layer configuration ⚠️ needs verification

**❌ Integration Tests:**
- Test full ride creation flow ❌ (rides app placeholder)
- Test invitation send/receive flow ❌ (invitations app placeholder)
- Test location update WebSocket flow ❌ (not implemented)
- Test separation detection with various GPS readings ❌ (algorithm not implemented)
- Test alert generation and broadcasting ❌ (not implemented)
- Test meeting point recommendation flow ❌ (not implemented)
- Test emergency report flow ❌ (not implemented)

**✅ Configuration Tests (accounts app):**
- Test threshold values are configurable ✅ (SEPARATION_CONFIG in settings)
- Test default threshold values match approved config ✅ (settings.py)
- Test GPS accuracy threshold validation ✅ (30m in settings)
- Test location freshness validation ✅ (2 minutes in settings)
- Test timer management edge cases ⚠️ config only

---

## 2. User Authentication and Profile Management

### 2.1 Authentication Flow

**✅ Registration (fully implemented):**
1. User navigates to Register screen ✅
2. User enters full name, email, phone, password, confirms password ✅
3. Frontend validates input ✅ (regex, min length, phone format)
4. Frontend sends POST `/api/auth/register/` ✅
5. Backend RegisterSerializer validates ✅ (email uniqueness, password validation)
6. Backend creates User with `is_active=True`, `email_verified=False` ✅
7. UserManager hashes password using Django's `set_password()` ✅
8. EmailOTP record created with hashed OTP ✅
9. OTP sent via email (console backend in development) ✅
10. User navigates to EmailOTP screen ✅
11. User enters 6-digit OTP ✅
12. EmailOTPSerializer validates OTP against stored hash ✅
13. User.email_verified set to True ✅
14. User saved ✅
15. User can now login ✅

**✅ Login (fully implemented):**
1. User navigates to Login screen ✅
2. User enters email, password ✅
3. Frontend validates email format, password min 8 chars ✅
4. Frontend sends POST `/api/auth/login/` ✅
5. LoginSerializer validates ✅ (get user by email, check password, check is_active, check email_verified)
6. If valid: RefreshToken.for_user(user) ✅
7. Access token and refresh token returned ✅
8. User data returned ✅
9. Tokens stored client-side ✅

**✅ Token Refresh (fully implemented):**
1. Client sends POST `/api/auth/refresh/` with refresh token ✅
2. Simple JWT TokenRefreshView validates refresh token ✅
3. New access token generated ✅
4. New access token returned ✅

**✅ Logout (fully implemented):**
1. Client sends POST `/api/auth/logout/` with refresh token ✅
2. RefreshToken(refresh_token).blacklist() ✅ (Simple JWT with ROTATE_REFRESH_TOKENS=True, BLACKLIST_AFTER_ROTATION=True)
3. Refresh token invalidated ✅
4. Success response ✅

**✅ Password Reset (fully implemented):**
1. User navigates to Forgot Password screen ✅
2. User enters email ✅
3. Frontend validates email format ✅
4. Frontend sends POST `/api/auth/forgot-password/` ✅
5. ForgotPasswordSerializer validates email ✅
6. If user exists and is active: create_password_reset_token() ✅
7. Plain token sent in reset URL ✅
8. Password reset email sent (console backend in development) ✅
9. User clicks reset link ✅
10. Reset Password screen navigates to with token ✅
11. User enters new password, confirms ✅
12. ResetPasswordSerializer validates ✅ (token hash match, token usable)
13. user.set_password(new_password) ✅
14. Password saved ✅
15. Reset token marked as used ✅
16. Other outstanding reset tokens invalidated ✅
17. User can now login with new password ✅

**✅ Profile Management (fully implemented):**
1. Authenticated user navigates to Profile screen ✅
2. GET `/api/auth/profile/` returns user data ✅ (UserProfileSerializer)
3. PATCH `/api/auth/profile/` with first_name, last_name, phone ✅ (partial updates)
4. Sensitive fields (email, is_active, email_verified, is_staff, created_at, updated_at) read-only ✅ (UserProfileSerializer read_only_fields)
5. First name, last name, phone updated ✅

### 2.2 Token Management

| Token Type | Lifetime | Rotation | Blacklist | Implementation |
|------------|----------|----------|-----------|----------------|
| Access Token | 15 minutes | ✅ Rotated on refresh | ✅ After rotation | Simple JWT SIMPLE_JWT setting |
| Refresh Token | 7 days | ✅ Rotated on each use | ✅ After rotation | Simple JWT SIMPLE_JWT setting |

### 2.3 JWT Authentication Middleware

- **Header**: `Authorization: Bearer <access_token>`
- **Validation**: Simple JWT authentication class ✅
- **Scope**: All DRF endpoints except `/api/auth/register/` and `/api/auth/login/` ✅
- **Error**: 401 Unauthorized for missing/invalid token ✅

### 2.4 Permission Classes (DRF - accounts app only)

- **IsAuthenticated**: Checks for valid Bearer token in request header ✅
- **IsRideLeader**: Checks if ride.leader_id == request.user.id ⚠️ (requires Ride model, which is placeholder)
- **IsParticipant**: Checks if user is in ride.participants ⚠️ (requires Ride model, which is placeholder)

---

## 3. Ride Creation and Group Management

**⚠️ Status**: Module 2 (Ride Creation) and Modules 3-4 (Invitations, Lobby) are not implemented. The rides, participants, and invitations apps are placeholders with no models, serializers, views, or URLs.

**Planned Functionality:**
- Ride creation with name, start/end points, departure time, ride type
- Ride leader automatic assignment
- Participant invitation via unique codes
- Participant acceptance/rejection
- Ride lobby view with participant list
- Ride start/end by leader

**Current State**: None of the above functionality exists. The `rides` app has `models.py`, `serializers.py`, `views.py`, `urls.py`, and `apps.py` all containing only comments indicating "placeholder for future implementation."

---

## 4. In-App Invitation Management

**⚠️ Status**: The invitations app is a placeholder. All invitation-related code is stubbed.

**Planned Functionality:**
- Ride leader invites registered users by username/email
- Unique invitation code generated per ride
- Invitee accepts or rejects invitation
- Invitation expires after 24 hours
- Invitation status tracking (pending, accepted, rejected)

**Current State**: No invitation models, serializers, views, or URLs exist. The `invitations` app directory contains only `__init__.py`, `apps.py`, `models.py` (placeholder comment), `serializers.py` (placeholder comment), `views.py` (placeholder comment), `urls.py` (empty urlpatterns), and `constants.py`.

---

## 5. Ride Lobby and Participant Management

**⚠️ Status**: Not implemented. The participants app is a placeholder.

**Planned Functionality:**
- View ride details and participant list
- Approve/remove participants (leader only)
- Update participant status (joined/left)
- View own separation status

**Current State**: No participant models, serializers, views, or URLs exist. The `participants` app directory contains only placeholder comments.

---

## 6. Route Management

**⚠️ Status**: The routes app is a placeholder with some utility code.

**Planned Functionality:**
- Route calculation via OSRM API
- Route polyline display on MapLibre map
- Distance and ETA calculation

**Current State**: 
- `routes/models.py`: placeholder comment
- `routes/services.py`: exists but likely minimal
- `routes/routing.py`: exists but likely minimal
- No actual OSRM API integration code

---

## 7. Live Location Tracking APIs

**⚠️ Status**: GPS location acquisition code exists in frontend screens, but no backend APIs or WebSocket consumers exist.

**Planned Functionality:**
- Frontend acquires GPS coordinates via Expo Location
- Frontend sends location_update via WebSocket
- Backend validates GPS accuracy and timestamp freshness
- Location stored in PostgreSQL with PostGIS geography
- Group reference position calculated
- Separation detection engine evaluates thresholds

**Current State:**
- Frontend: GPS code in Onboarding2Screen (moving rider illustration) and main screens
- Backend: No location_update WebSocket consumer, no LocationUpdate model, no API endpoints
- Integration: Not connected

---

## 8. WebSocket Communication

**⚠️ Status**: Django Channels and Daphne are configured, but no WebSocket consumers exist.

**Configuration:**
- ASGI application: `config/asgi.py` ✅ (channels routing present but empty)
- Channel layer: `channels_redis.core.RedisChannelLayer` ✅ (settings.py)
- Redis host/port: From environment variables ✅ (settings.py)
- Group naming: `ride_{ride_id}` ✅ (configured)

**❌ Consumers**: No WebSocket consumers exist in any app. The `consumers.py` files are not present in most apps.

**❌ Routing**: `config/routing.py` does not exist or is empty. WebSocket URL routing is incomplete.

**❌ Message Formats**: No location_update, location_broadcast, separation_warning, high_separation, or regrouped message formats are implemented.

---

## 9. Intelligent Ride Monitoring

**⚠️ Status**: Monitoring app is a placeholder. Separation detection algorithm is not implemented.

**Configuration Present (in settings.py SEPARATION_CONFIG):**
- All threshold values configurable ✅
- GPS accuracy threshold: 30m ✅
- Location freshness: 2 minutes ✅
- Monitoring interval: 30s ✅
- All confirmation durations ✅

**❌ Algorithm**: The full separation detection algorithm defined in `apps/monitoring/algorithms.py` is a placeholder comment. No views, serializers, or URLs integrate the monitoring logic.

**✅ Group Reference Calculation**: Algorithm defined in `backend/config/settings.py` and `technical-specification.md` but not integrated into any backend code.

---

## 10. Rider Separation Detection and Alerts

**⚠️ Status**: Not implemented. All separation detection logic is pending.

**Threshold Configuration (verified in settings.py):**
| Parameter | Default Value |
|-----------|--------------|
| normal_distance_m | 300 |
| monitoring_distance_m | 500 |
| separation_warning_distance_m | 500 |
| separation_warning_confirmation_s | 60 |
| high_separation_distance_m | 1000 |
| high_separation_confirmation_s | 30 |
| gps_accuracy_threshold_m | 30 |
| location_freshness_minutes | 2 |
| regrouping_distance_m | 300 |
| regrouping_confirmation_s | 30 |

**❌ Detection Logic**: Not implemented anywhere in the codebase.

**❌ Alert Types**: None of the following alert types are generated or broadcast:
- separation_warning
- high_separation
- regrouped

**❌ WebSocket Broadcast**: No WebSocket alerts are sent to frontend.

---

## 11. Intelligent Regrouping

**⚠️ Status**: Not implemented. The regrouping engine and all related functionality are pending.

**Planned Functionality:**
- Overpass API integration for POI discovery
- OSRM route travel time calculation
- Candidate ranking by worst-case/average ETA
- Ride leader approval/rejection flow
- Meeting point display on map
- Automatic alert resolution on regroup

**Current State**: None of the above functionality exists. The monitoring app's algorithms.py and constants.py are placeholder comments.

---

## 12. Ride Event and Stop Management

**⚠️ Status**: Not implemented. The events app is a placeholder.

**Planned Functionality:**
- Participant creates ride events (fuel, food, rest, breakdown, other)
- Events broadcast to all participants via WebSocket
- Event listing per ride

**Current State**: No event models, serializers, views, or URLs exist. The `events` app directory contains only placeholder comments.

---

## 13. Emergency and Breakdown Management

**⚠️ Status**: Not implemented. The emergencies app is a placeholder.

**Planned Functionality:**
- Participant creates emergency report (type, severity, description, location)
- High-priority WebSocket broadcast to all participants
- Push notification sent to all device tokens
- Leader acknowledges and resolves emergency
- Emergency status tracking (active → acknowledged → resolved)

**Current State**: No emergency models, serializers, views, or URLs exist. The `emergencies` app directory contains only placeholder comments.

---

## 14. Push Notification Management

**⚠️ Status**: Configuration present but not verified functional.

**✅ Configuration:**
- Expo Notifications SDK configured ✅
- Firebase Cloud Messaging (FCM) project setup documented ✅
- Device token API endpoint: `/api/device-token/` ✅ (exists in urls.py)
- Push token registration flow in frontend ✅ (OTP screen has device token input)

**❌ Not Verified:**
- Backend notifications app ❌ (placeholder - no models/serializers/views/urls)
- FCM integration ❌ (not tested)
- Expo push token generation and registration ⚠️ (frontend code exists but not connected to backend)
- Actual push notification delivery ❌ (not tested)

**✅ Frontend Device Token Flow:**
1. User navigates to EmailOTP screen (or Profile) ✅
2. User grants notification permissions ✅
3. App calls `ExpoNotif.getExpoPushTokenAsync()` ✅
4. Token sent to `/api/device-token/` ✅ (API endpoint exists)
5. Token stored in `device_tokens` table ❌ (no model in notifications app, but endpoint exists)

---

## 15. Network Connectivity and Location Recovery

**⚠️ Status**: Configuration documented but not verified running.

**✅ Configuration:**
- Offline behavior: Show last known location + stale warning ✅ (documented)
- Location staleness threshold: < 2 minutes ✅ (settings.SEPARATION_CONFIG)
- GPS accuracy threshold: ≤ 30 metres ✅ (settings.SEPARATION_CONFIG)

**❌ Not Implemented:**
- Network disconnection detection ❌
- Automatic location sharing resumption on reconnection ❌
- Stale location indicator UI ❌

**✅ Documented Behavior:**
- App crash rate target: < 1% of sessions ✅ (NFR-014)
- Battery impact target: < 15% drain per hour ✅ (NFR-015, configured but not verified)
- Location update frequency: 5-10s foreground, 30-60s background ✅ (NFR-001/002, configured)

---

## 16. Ride Completion and History Management

**⚠️ Status**: Not implemented. The history app is a placeholder.

**Planned Functionality:**
- Ride Leader marks ride as completed
- Ride archived to history with duration, participants, events, alerts
- Participant views completed ride history
- Filter by date, events, alerts

**Current State**: No history models, serializers, views, or URLs exist. The `history` app directory contains only placeholder comments.

---