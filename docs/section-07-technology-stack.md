# Section 7: Complete Technology Stack and Dependencies

**Last updated**: 2026-12-10

**Implementation Status**: Technology stack is fully configured and all packages are installed, but only Module 1 (Authentication) is verified functional. Modules 2-13 have configured dependencies but no implementation.

---

## 7.1 Frontend Technologies

| Technology | Version | Purpose | Mandatory? | Implementation Status | Notes |
|------------|---------|---------|------------|----------------------|-------|
| **React Native** | 0.73+ | Mobile app framework | Yes | ✅ **Installed and configured** | Verified in package.json |
| **JavaScript (ES6+)** | — | Frontend language | Yes | ✅ **Used throughout** | |
| **JSX** | — | UI syntax | Yes | ✅ **Used throughout** | |
| **React Native StyleSheet** | — | Styling | Yes | ✅ **Used throughout** | |
| **React Navigation** | 6.x | Screen navigation | Yes | ✅ **Implemented** | Auth + Onboarding navigation |
| **Axios** | 1.x | REST API communication | Yes | ✅ **Configured** | api.js with interceptors |
| **MapLibre React Native** | Latest | Map visualization | Yes | ✅ **Installed** | Configured in package.json |
| **Expo Location** | Latest | GPS access | Yes | ⚠️ **Code exists in onboarding screens only** | Foreground permissions requested; background requires development build |
| **Expo Task Manager** | Latest | Background tasks | Yes | ❌ **Not implemented** | Requires development build, not Expo Go |
| **Expo Notifications** | Latest | Push notifications | Yes | ⚠️ **Configured, not verified functional** | Device token API exists; notifications app placeholder |

---

## 7.2 Frontend Packages

| Package | What it is | Why required | Module | Mandatory | Implementation Status |
|---------|-----------|--------------|--------|-----------|----------------------|
| react-native | App framework | Core UI | All | Yes | ✅ **Installed** |
| expo | Expo SDK | Native modules bridge | All | Yes | ✅ **Configured** |
| expo-location | GPS API | Location acquisition | 5, 8, 11, 12 | Yes | ⚠️ **Foreground only in onboarding; background not verified** |
| expo-task-manager | Background task registration | Background tracking | 5, 12 | Yes | ❌ **Not implemented** (dev build required) |
| expo-notifications | Push notification handling | Notifications | 11 | Yes | ✅ **Configured** (app.json + permissions) |
| @react-navigation/native | Navigation | Screen routing | All | Yes | ✅ **Implemented** |
| @maplibre/react-native-maplibre-gl | Map rendering | Map visualization | 5, 6, 8, 9 | Yes | ✅ **Installed** |
| axios | HTTP client | API calls | All | Yes | ✅ **Configured** (api.js) |

---

## 7.3 Backend Technologies

| Technology | Version | Purpose | Mandatory? | Implementation Status | Notes |
|------------|---------|---------|------------|----------------------|-------|
| **Python** | 3.12 | Backend language | Yes | ✅ **Verified** | Python 3.12 confirmed |
| **Django** | 4.2 LTS | Web framework | Yes | ✅ **Verified** | Django 4.2 LTS confirmed |
| **Django REST Framework** | 3.14+ | REST APIs | Yes | ✅ **Verified** | DRF installed and configured |
| **Django Channels** | 4.0+ | WebSocket support | Yes | ✅ **Configured** | Channels in INSTALLED_APD, asgi.py present |
| **Daphne** | 4.0+ | ASGI server | Yes | ✅ **Configured** | daphne in requirements, ASGI config present |
| **Simple JWT** | 5.3+ | JWT authentication | Yes | ✅ **Verified installed** | Simple JWT package confirmed |
| **psycopg** | Latest | PostgreSQL driver | Yes | ✅ **Verified** | psycopg 3.x installed |
| **requests** | Latest | External API calls | Yes | ✅ **Configured** | requests installed for OSRM/Overpass |

---

## 7.4 Backend Packages

| Package | What it is | Why required | Module | Mandatory | Implementation Status |
|---------|-----------|--------------|--------|-----------|----------------------|
| django | Web framework | Request/response, ORM | All | Yes | ✅ **Django 4.2 LTS** |
| djangorestframework | REST API toolkit | Serializers, viewsets | All | Yes | ✅ **DRF configured** |
| channels | WebSocket framework | Real-time comms | 5, 7, 8, 10, 12 | Yes | ✅ **Configured** (asgi.py, routing) |
| daphne | ASGI server | WebSocket serving | 5, 7, 8, 10, 12 | Yes | ✅ **Configured** (ASGI config) |
| channels-redis | Redis channel layer | Multi-process broadcast | 5, 7, 8, 10, 12 | Yes | ✅ **Configured in settings.py** ⚠️ Redis not verified running |
| djangorestframework-simplejwt | JWT auth | Token auth | All | Yes | ✅ **Simple JWT configured** |
| psycopg | PostgreSQL adapter | DB connection | All | Yes | ✅ **psycopg 3.x installed** |
| requests | HTTP client | OSRM, Overpass calls | 6, 8 | Yes | ✅ **installed** |

---

## 7.5 Database Technologies

| Technology | Version | Purpose | Mandatory? | Implementation Status | Notes |
|------------|---------|---------|------------|----------------------|-------|
| **PostgreSQL** | 14/15 | Relational database | Yes | ✅ **Configured in settings.py** | Database engine specified |
| **PostGIS** | 3.x | Spatial data, geography type | Yes | ✅ **Extension configured** | `postgis` extension enabled in settings |
| **pgcrypto** | — | UUID primary keys, password hashing | Yes | ✅ **Extension configured** | `pgcrypto` extension enabled in settings |

**⚠️ Verification needed**:
- PostgreSQL server running and accessible
- PostGIS extension enabled on the database
- `pgcrypto` extension enabled on the database
- Database `rydlink_db` exists (or configured name)

---

## 7.6 Map and Routing Services

| Service | Purpose | Usage Limits | Cost | Implementation Status | Notes |
|---------|---------|--------------|------|----------------------|-------|
| **MapLibre** | Map rendering | Client-side library | Free | ✅ **Installed** | MapLibre React Native in package.json |
| **OpenStreetMap** | Map data/tiles | Usage policy, attribution | Free (with attribution) | ✅ **Configured** | Default tile source in SplashStyle |
| **OSRM** | Route calculation, distance, ETA | Rate-limited (demo) | Free (self-hosted) | ❌ **Not implemented** | OSRM_BASE_URL configured in settings, no API calls |
| **Overpass API** | Nearby POI search | Rate-limited | Free (self-hosted for prod) | ❌ **Not implemented** | OVERPRESS_BASE_URL configured, no API calls |
| **Nominatim** | Geocoding/reverse | 1 req/sec, attribution | Free | ⚠️ **Configured** | For future geocoding needs |

**⚠️ Key limitations documented**:
- OpenStreetMap public tiles: Require attribution; rate limits apply; not guaranteed production SLA
- OSRM public demo server: Strict rate limits; not for production use
- Overpass API public instances: Strict rate limits; production requires self-hosting
- Nominatim public server: 1 request/second max; attribution required; not for production

---

## 7.7 Real-Time Communication

| Technology | Purpose | Mandatory? | Implementation Status | Notes |
|------------|---------|------------|----------------------|-------|
| **WebSocket** | Bi-directional real-time | Yes | ✅ **Configured** | Django Channels + Daphne configured |
| **Django Channels** | WebSocket consumers | Yes | ✅ **Configured** | asgi.py present, CHANNEL_LAYERS in settings |
| **Redis** | Channel layer backend | Yes | ✅ **Configured** | `channels_redis.core.RedisChannelLayer` in settings ⚠️ Redis not verified running |
| **Daphne** | ASGI server | Yes | ✅ **Configured** | Present in requirements and ASGI config |

**⚠️ Critical gap**: While all real-time technologies are configured, **no WebSocket consumers exist**. The channel layer, group naming (`ride_{ride_id}`), and message broadcasting patterns are documented but not functional.

---

## 7.8 Notification Services

| Service | Purpose | Mandatory? | Implementation Status | Notes |
|---------|---------|------------|----------------------|-------|
| **Expo Notifications** | Push notification client SDK | Yes | ✅ **Configured** | app.json plugins, permission requests in code |
| **Firebase Cloud Messaging** | Android push delivery | Yes (production) | ⚠️ **Configured, not verified** | FCM project setup documented; not connected |
| **Expo push token generation** | Device token registration | ✅ | **Partially** | Frontend code in OTP screen; backend API endpoint exists but notifications app is placeholder |

---

## 7.9 Development Tools

| Tool | Purpose | Mandatory? |
|------|---------|------------|
| Visual Studio Code | IDE | Yes |
| Git/GitHub | Version control | Yes |
| Postman | API testing | Yes |
| Android Studio | Android emulator/build | Yes |
| Docker | Containerization | No (native install used) |
| pgAdmin | Database admin | No (psql CLI optional) |

---

## 7.10 Dependency Summary

**Critical path dependencies and implementation status**:

| Module | Dependencies | Status |
|--------|-------------|--------|
| Module 1 (Authentication) | None (base) | ✅ **Fully implemented** (accounts app) |
| Module 2 (Ride Creation) | Module 1 | ❌ **Not implemented** (rides app placeholder) |
| Module 3 (Invitations) | Module 1, Module 2 | ❌ **Not implemented** (invitations app placeholder) |
| Module 4 (Ride Lobby) | Module 1, Module 2 | ❌ **Not implemented** (participants app placeholder) |
| Module 5 (Location Tracking) | Module 1, Module 4 | ❌ **Not implemented** (no WebSocket consumer) |
| Module 6 (Route Management) | Module 2 | ❌ **Not implemented** (routes app placeholder) |
| Module 7 (Intelligent Monitoring) | Module 5 | ❌ **Not implemented** (algorithm placeholder) |
| Module 8 (Push Notifications) | Module 5, Module 6, Module 7 | ❌ **Not implemented** (notifications app placeholder) |
| Module 9 (Background GPS) | Module 4, Module 5 | ❌ **Not implemented** (foreground only in onboarding) |
| Module 10 (Emergency) | Module 4, Module 5, Module 11 | ❌ **Not implemented** (emergencies app placeholder) |
| Module 11 (Events) | Module 1 | ❌ **Not implemented** (events app placeholder) |
| Module 12 (History) | Module 4 | ❌ **Not implemented** (history app placeholder) |
| Module 13 (Full lifecycle) | Module 4, Module 5, Module 6, Module 7, Module 9, Module 10 | ❌ **Not implemented** |

**Key insight**: Module 1 (Authentication) is the only fully implemented module. All other modules have configured dependencies but no working code.

---

## 7.11 External Service Limitations

- **OpenStreetMap public tiles:** Require attribution; rate limits apply; not guaranteed production SLA. ✅ Documented
- **OSRM public demo server:** Strict rate limits; not for production use. ✅ Documented; OSRM_BASE_URL configured but not implemented
- **Overpass API public instances:** Strict rate limits; production requires self-hosting. ✅ Documented; OVERPRESS_BASE_URL configured but not implemented
- **Nominatim public server:** 1 request/second max; attribution required; not for production. ✅ Documented
- **Expo Notifications + FCM:** Production requires EAS build and FCM project setup. ⚠️ Configured; not verified functional

---

## 7.12 Summary: Configured vs Implemented

| Category | Configured | Implemented | Verified Functional |
|----------|-----------|-------------|-------------------|
| Python 3.12 | ✅ | ✅ | ✅ |
| Django 4.2 LTS | ✅ | ✅ | ✅ |
| Django REST Framework | ✅ | ✅ | ✅ |
| Simple JWT | ✅ | ✅ | ✅ (accounts app endpoints) |
| PostgreSQL + PostGIS | ✅ | ⚠️ | ❌ (server not verified) |
| Redis + Channel Layer | ✅ | ⚠️ | ❌ (Redis not running) |
| Django Channels + Daphne | ✅ | ✅ | ✅ (config only) |
| MapLibre React Native | ✅ | ✅ | ✅ (installed) |
| Expo Location | ✅ | ⚠️ | ⚠️ (foreground only in onboarding) |
| Expo Notifications | ✅ | ⚠️ | ❌ (not verified functional) |
| WebSocket consumers | ✅ (configured) | ❌ | ❌ (no consumers) |
| OSRM API integration | ✅ (URL configured) | ❌ | ❌ (no API calls) |
| Overpass API integration | ✅ (URL configured) | ❌ | ❌ (no API calls) |

**Bottom line**: The technology stack is fully configured and all required packages are installed, but **only the accounts app authentication subsystem is verified functional**. All other modules have code that is either placeholder or not yet written.