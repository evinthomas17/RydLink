# Section 6: System Architecture

**Last verified**: 2026-12-10

**Implementation Status**: Architecture diagram shows complete design, but only Module 1 (Authentication) components are verified functional. All other layers are placeholders or not connected.

---

## 6.1 Overall System Architecture

```mermaid
graph TB
    %% Mobile Frontend - Only auth screens verified
    subgraph Mobile_Frontend "Mobile Frontend (React Native + Expo)"
        A[App UI Layer]
        B[MapLibre Map] ✅ (installed, no live data)
        C[Expo Location GPS] ⚠️ (foreground only in onboarding)
        D[WebSocket Client] ❌ (not connected to backend)
        E[Expo Notifications] ⚠️ (configured, not verified functional)
        F[NetInfo Network Monitor] ⚠️ (available, not ride-context)
    end

    %% API Layer - Only auth endpoints verified
    subgraph API_Gateway "API Layer (Django + DRF)"
        G[REST Controllers] ✅ (accounts app: verified)
        H[JWT Authentication] ✅ (Simple JWT, verified)
        I[Request Validation] ✅ (accounts app serializers)
    end

    %% Real-Time Layer - No consumers implemented
    subgraph Real_Time "Real-Time Layer (Django Channels + Daphne)"
        J[WebSocket Consumers] ❌ (NO consumers implemented)
        K[Ride Groups] ❌ (configured in settings, not tested)
        L[Event Broadcasting] ❌ (no broadcasters)
    end

    %% Business Logic - Only accounts app functional
    subgraph Business_Logic "Business Logic Layer"
        M[Ride Service] ❌ (rides app: placeholder only)
        N[Monitoring Engine] ❌ (algorithms.py: placeholder comments)
        O[Regrouping Algorithm] ❌ (not implemented)
        P[Event Service] ❌ (events app: placeholder only)
        Q[Emergency Service] ❌ (emergencies app: placeholder only)
    end

    %% Data Layer - Only accounts app tables migrated
    subgraph Data_Layer "Data Layer (PostgreSQL + PostGIS)"
        R[Users Table] ✅ (3 accounts tables migrated)
        S[Rides Table] ❌ (no migrations, no Ride model)
        T[Ride Participants] ❌ (no ride_participants model)
        U[Location Updates] ❌ (no LocationUpdate model)
        V[Alerts Table] ❌ (no RideAlert model)
        W[Events Table] ❌ (no RideEvent model)
        X[Emergency Reports] ❌ (no EmergencyReport model)
    end

    %% External Services - Configured but not integrated
    subgraph External_Services "External Services"
        Y[OSRM Routing] ⚠️ (URL configured in settings, no API calls)
        Z[Overpass API] ⚠️ (URL configured, no integration)
        AA[OpenStreetMap Tiles] ✅ (MapLibre installed, default tile source)
        AB[FCM / Expo Push] ⚠️ (configured, not verified functional)
    end

    %% Cache - Configured but Redis not verified
    subgraph Cache "Cache (Redis)"
        AC[Channel Layer] ✅ (configured in settings.py) ⚠️ Redis not verified running
        AD[Session Cache] ⚠️ (configured, not verified)
    end

    %% Connections - Only auth flows functional
    A -->|Auth API calls| G
    G -->|JWT validate| H
    G -->|User data| R
    E -->|Push notifications| AB
    C -->|GPS positions (onboarding)| D
    D -->|Would send location_updates| J ❌ (no consumer)

    %% Dashed lines indicate planned but not functional connections
    %% Auth-only solid connections
    classDef verified fill:#c6f6d5,stroke:#00a859,stroke-width:2px,color:#000000\n
    classDef partial fill:#fcc419,stroke:#e6a700,stroke-width:2px,color:#000000\n
    classDef notImplemented fill:#ff7878,stroke:#cc0000,stroke-width:2px,color:#ffffff\n

    %% Mark implemented vs not implemented
    %% The frontend UI, map, and GPS exist but don't connect to backend for ride features
    class A,B,C,E,F partial\n
    %% API controllers only accounts app is verified
    class G,H,I verified\n
    %% Real-time consumers don't exist
    class J,K,L notImplemented\n
    %% Business logic apps are placeholders
    class M,N,O,P,Q notImplemented\n
    %% Only accounts tables migrated
    class R verified\n
    %% Other tables don't exist
    class S,T,U,V,W,X notImplemented\n
    %% OSRM URL configured but not called
    class Y partial\n
    %% Overpass URL configured but not called
    class Z partial\n
    %% OpenStreetMap tiles work (MapLibre installed)
    class AA verified\n
    %% FCM configured but not verified
    class AB partial\n
    %% Channel layer configured but Redis not verified
    class AC partial\n
    %% Session cache configured
    class AD partial\n
```

**Architecture Status Summary**:

| Layer | Status | Details |
|-------|--------|---------|
| **Mobile Frontend UI** | ⚠️ Partially | All screens exist (9 auth screens verified), ride/lobby/map screens exist as concepts but no backend data |
| **API Layer** | ✅ Partially | Only accounts app DRF endpoints verified (auth, profile, password). All other app endpoints not implemented |
| **WebSocket Layer** | ❌ Not Implemented | No consumers exist. Channels + Daphne configured, but zero WebSocket message handling |
| **Business Logic** | ❌ Not Implemented | All apps (rides, participants, monitoring, etc.) are placeholders with stubbed code |
| **Data Layer** | ⚠️ Partially | Only 3 accounts tables migrated (accounts_user, accounts_emailotp, accounts_passwordresettoken). All other app tables exist as specifications only |
| **External Services** | ⚠️ Partially | OSRM/Overpass URLs configured in settings, not called. OpenStreetMap + MapLibre installed and working. FCM configured but not verified |
| **Cache/Redis** | ⚠️ Partially | Channel layer configured in settings.py, but Redis server not verified as running |

**Key Observation**: The architecture is beautifully designed and all technologies are properly configured and installed, but **the connections between layers are broken**. Only the authentication subsystem (frontend screens → accounts app API → database) works end-to-end.

---

## 6.2 Frontend Architecture

```
Frontend Layers:
├── Presentation Layer ✅ (all 9 auth screens implemented; ride/lobby/map screens as concepts)
│   ├── Screens ✅ (Splash, Onboarding1-3, Login, Register, Forgot Password, Reset Password, EmailOTP)
│   └── Components ✅ (auth components) ❌ (ride/lobby/map components not connected)
├── Navigation Layer ✅ (React Navigation configured)
├── State Layer ✅ (Redux/Context for auth state)
├── Service Layer
│   ├── API Client ✅ (api.js with JWT interceptor, works for auth endpoints)
│   ├── WebSocket Client ❌ (not connected to backend)
│   ├── Location Service ⚠️ (Expo Location in onboarding only, not ride tracking)
│   ├── Notification Service ⚠️ (Expo Notifications configured, not verified)
│   └── Network Service ⚠️ (NetInfo available, not ride-context)
└── Map Layer ✅ (MapLibre React Native installed, OpenStreetMap tiles default)
```

**Frontend Status**:
- ✅ **9 authentication screens** fully implemented with UI, animations, validation, and navigation
- ⚠️ **Onboarding screens** have GPS code and illustrations but not connected to ride tracking
- ❌ **Ride/lobby/map/alerts/events/history screens** exist as concepts/designs only, no backend data flow
- ❌ **WebSocket client** can connect but has no purpose (no messages received from backend)
- ❌ **MapLibre** installed and configured with OpenStreetMap tiles, but no participant markers, routes, or alerts to display

---

## 6.3 Backend Architecture

```
Backend Layers (Django):
├── API Layer (Django REST Framework)
│   ├── ViewSets ✅ (accounts app: complete)
│   │   - Register, Login, Verify, Resend, TokenRefresh, Forgot, Reset, Profile, Logout
│   └── ViewSets ❌ (all other apps: placeholder comments only)
│   ├── Serializers ✅ (accounts app: Register, Login, OTP, Password reset, Profile)
│   └── Serializers ❌ (all other apps: placeholder)
│   ├── Permissions ✅ (accounts app: IsAuthenticated for auth endpoints)
│   └── Permissions ❌ (all other apps: not implemented; IsRideLeader/IsParticipant defined in docs but require Ride model)
│   ├── Authentication ✅ (Simple JWT - verified)
│   └── Authentication ❌ (token only works for accounts endpoints)
└── Data Layer ✅ (accounts app: 3 migrated tables) ❌ (all other apps: no models, no migrations)

├── WebSocket Layer (Django Channels + Daphne)
│   ├── Consumers ❌ (NO consumers exist in any app)
│   ├── Channel layer ✅ (configured in settings.py) ⚠️ Redis not verified running
│   ├── ASGI application ✅ (asgi.py present with channels)
│   └── Routing ❌ (config/routing.py empty or minimal)

├── Service Layer
│   ├── RideService ❌ (rides app: placeholder only)
│   ├── MonitoringEngine ❌ (algorithms.py: "placeholder for future implementation (separation detection)")
│   ├── RegroupingAlgorithm ❌ (not implemented)
│   ├── NotificationService ❌ (notifications app: placeholder only)
│   └── OSRMClient / OverpassClient ❌ (no API integration code)

├── Data Layer (Django ORM → PostgreSQL + PostGIS)
│   ├── ✅ Accounts models ✅ (User, EmailOTP, PasswordResetToken - migrated)
│   └── ❌ All other models ❌ (placeholder comments only, no migrations)
```

**Backend Status**:
- ✅ **accounts app**: Complete - models, serializers, views, URLs, migrations, tests
- ❌ **All other Django apps**: Placeholder only - `models.py`, `serializers.py`, `views.py`, `urls.py` contain only `\"placeholder for future implementation\"` comments or empty `urlpatterns = []`
- ✅ **Django 4.2 LTS**, **DRF**, **Simple JWT**, **PostgreSQL + PostGIS**: All installed and configured
- ❌ **Django Channels consumers**: None exist. The entire real-time architecture has no message handling code.
- ✅ **SEPARATION_CONFIG** in settings.py: All threshold values configured (30m GPS accuracy, 300/500/1000m distances, 30/60s timers)
- ❌ **No code integrates SEPARATION_CONFIG** into any monitoring or detection logic

---

## 6.4 Database Architecture

```
Primary: PostgreSQL 14/15 + PostGIS 3.x ✅ (configured in settings.py)
- geography type for points (SRID 4326) ✅ (theoretical, for location_updates)
- geometry type for route linestrings ✅ (theoretical, for ride_routes)
- Spatial indexes (GiST) on location and route columns ❌ (not created, no tables)
- Indexes on foreign keys, status fields, timestamps ✅ (accounts app)

Actual Implemented Tables (accounts app migrations - verified):
✅ accounts_user (id, email, password_hash, is_active, email_verified, created_at, updated_at, phone, first_name, last_name)
✅ accounts_emailotp (id, user, otp_hash, expires_at, is_verified, attempts, created_at)
✅ accounts_passwordresettoken (id, user, token_hash, expires_at, is_used, created_at)

Expected Tables (all other apps - not yet created):
❌ rides (id, name, leader_id, status, departure_time, coordinates, created_at, started_at, ended_at)
❌ ride_participants (ride_id, user_id, role, status, joined_at, left_at, is_active, separation_status, separation_timer_started_at)
❌ ride_invitations (ride_id, inviter_id, invitee_id, token, status, expires_at, created_at, responded_at)
❌ location_updates (ride_id, user_id, location geography, accuracy, speed, heading, recorded_at, server_received_at)
❌ ride_routes (ride_id, geometry geometry, distance_m, duration_s, created_at)
❌ ride_alerts (ride_id, user_id, type, severity, message, status, created_at, resolved_at, resolved_by)
❌ ride_events (ride_id, user_id, type, lat, lng, address, note, planned_time, status, created_at, completed_at)
❌ emergency_reports (ride_id, user_id, type, severity, description, lat, lng, status, created_at, acknowledged_at, resolved_at, resolved_by)
❌ device_tokens (user_id, token, platform, created_at, last_used_at)
❌ notifications (user_id, ride_id, type, title, body, data JSONB, read_at, created_at)
```

**Spatial Indexes (planned, not yet created)**:
| Index Name | Table | Field | Type | Purpose | Status |
|------------|-------|-------|------|---------|--------|
| `lu_location_gist` | `location_updates` | `location` | GiST | Fast geography point queries within distance | ❌ Not created (no table) |
| `rr_geometry_gist` | `ride_routes` | `geometry` | GiST | Fast line string spatial queries | ❌ Not created (no table) |

**To create after models are implemented**:
```sql
CREATE INDEX lu_location_gist ON location_updates USING GIST (location);
CREATE INDEX rr_geometry_gist ON ride_routes USING GIST (geometry);
```

---

## 6.5 Real-Time Communication Architecture

```
Client (Expo) ← WebSocket (WSS) → Daphne (ASGI) → Redis Channel Layer → Django Consumers
                                              ↳ Broadcasts to ride groups
```

**Connection URL**: `wss://api.rydlink.com/ws/` with JWT query param `?ride_id={uuid}&user_id={uuid}&token={jwt}`

**Status**: ❌ **Not Functional**

**Detailed breakdown**:
- **Client → WebSocket**: Client can initiate connection code, but no successful connections have been verified with ride data
- **WebSocket → Daphne**: Daphne ASGI server configured and running (development), but no consumers accept connections for ride groups
- **Daphne → Redis**: Redis channel layer configured in settings.py (`channels_redis.core.RedisChannelLayer`), but Redis server not verified as running
- **Redis → Django Consumers**: No consumers exist to receive or send messages through the channel layer
- **Groups**: `ride_{ride_id}` naming convention defined in settings, but no code joins/leaves groups or broadcasts messages

**Expected message flow** (documented, not functional):
1. Client connects with `?ride_id=&user_id=&token=`
2. Server authenticates JWT, adds participant to `ride_{ride_id}` group
3. Client sends `location_update` messages
4. Consumer validates GPS accuracy, stores location, evaluates separation
5. Server broadcasts `location_broadcast`, `separation_warning`, `high_separation`, `regrouped`
6. Frontend receives messages, updates UI markers and alerts

**None of the above steps have been verified functional.**

---

## 6.6 External Service Integration Architecture

| Service | Purpose | Integration Status | Fallback |
|---------|---------|-------------------|----------|
| **OSRM** | Route calculation, distance, ETA | ⚠️ URL configured (`http://localhost:5000`), no API calls implemented | Straight-line distance formula |
| **Overpass API** | Nearby POIs (fuel, food, parking) | ⚠️ URL configured (`https://overpass-api.de/api/interpreter`), no integration | Manual leader entry |
| **OpenStreetMap** | Map tiles | ✅ MapLibre React Native installed, default tile source in SplashStyle | Cached/offline tiles |
| **Nominatim** | Geocoding (optional) | ⚠️ Configured for future use, not integrated | User-entered coordinates |
| **FCM/Expo Push** | Push notifications | ⚠️ Configured (app.json, device token API endpoint), not verified functional | In-app only |

**OSRM Integration**: 
- ✅ Base URL configured in settings.py: `OSRM_BASE_URL = os.getenv("OSRM_BASE_URL", "http://localhost:5000")`
- ❌ No HTTP requests to OSRM server in codebase
- ❌ No response parsing, polyline extraction, or distance/duration extraction
- ❌ No route storage in Django models

**Overpass API Integration**:
- ✅ Base URL configured in settings.py: `OVERPRESS_BASE_URL = os.getenv("OVERPRESS_BASE_URL", "https://overpass-api.de/api/interpreter")`
- ❌ No API calls made in code
- ❌ No Overpass QL queries for POI discovery
- ❌ No candidate POI ranking algorithm

**Push Notification Integration**:
- ✅ Expo Notifications SDK configured in app.json
- ✅ Device token API endpoint: `/api/device-token/` exists in accounts app urls.py
- ❌ Notifications app has no models/serializers/views/urls
- ❌ FCM server key not configured or verified
- ❌ Push notification delivery not tested on devices
- ❌ Foreground/background/closed notification handling not implemented

---

## 6.7 Deployment Architecture

```
Production:
[Mobile Clients] → [HTTPS Load Balancer] → [Daphne ASGI Workers] → [Redis] → [PostgreSQL + PostGIS]
                                                ↳ [OSRM Container] ← [Road Network .pbf]
                                                ↳ [Overpass Container]
```

**Development**:
- Django runserver + Daphne for WebSocket
- PostgreSQL + Redis installed natively
- OSRM demo server or local build

**Deployment Status**: ⚠️ **Configuration Only**

**What's Ready**:
- ✅ Django project structure (config/, apps/ directories)
- ✅ Dockerfile and docker-compose.yml configured
- ✅ PostgreSQL + PostGIS configuration in settings.py
- ✅ Redis channel layer configuration in settings.py
- ✅ Environment variables (.env template with all required vars)
- ✅ OSRM and Overpass base URLs configured
- ✅ Django 4.2 LTS, Python 3.12 confirmed running

**What's Missing**:
- ❌ PostgreSQL server running and accessible with PostGIS extension enabled
- ❌ Redis server running for channel layer
- ❌ OSRM server (self-hosted recommended for production) or verified demo server access
- ❌ Overpass API access (public instances rate-limited, self-hosted for production)
- ❌ Django Channels Daphne process running with WebSocket consumers (none exist)
- ❌ Production-ready environment configuration (security, allowed hosts, CORS)
- ❌ Static files and media configuration
- ❌ Security headers and HTTPS configuration

**Key Deployment Blockers**:
1. **No running services**: PostgreSQL and Redis must be running with proper extensions
2. **No WebSocket consumers**: Daphne can start, but has no consumers to handle connections
3. **No integrated code**: All app code is placeholder; nothing integrates the architecture layers