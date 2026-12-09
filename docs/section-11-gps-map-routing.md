# Section 11: GPS, Map and Routing Design

**Last verified**: 2026-12-10

**Implementation Status**: GPS code exists in onboarding screens only. MapLibre installed but no live GPS data. OSRM/Overpass not integrated. All routing and map features are documented but not connected.

---

## 11.1 GPS Coordinate Acquisition ⚠️ **Foreground Only in Onboarding**

**Foreground**: `expo-location` `getCurrentPositionAsync` + `watchPositionAsync`, interval 5–10 seconds, highest accuracy ✅
- ✅ Code exists in onboarding screens (Onboarding2Screen)
- ❌ Not connected to ride tracking flow
- ❌ Background tracking requires development build (not Expo Go)

**Background**: `expo-task-manager` registered task, interval 30–60 seconds, requires foreground service (Android) / background mode (iOS) ❌
- ❌ Requires Expo development build, not Expo Go (documented constraint)
- ❌ No background GPS tracking in ride context
- ❌ Permissions code exists in onboarding only

**Permissions** ⚠️ (code in onboarding screens):
- `ACCESS_FINE_LOCATION`, `ACCESS_BACKGROUND_LOCATION` (Android) ✅ (concepts in onboarding)
- `NSLocationAlwaysAndWhenInUseUsageDescription` (iOS) ✅ (concepts in onboarding)
- ❌ Not verified on device for ride tracking

**Accuracy check** ⚠️ (settings configured, not enforced in ride code):
- Reject updates with accuracy > 30 metres or timestamp older than 2 minutes ✅ (SEPARATION_CONFIG in settings.py)
- Updates with accuracy > 30 m are ignored for separation evaluation but still displayed on map ✅ (config only, not code)
- ❌ No GPS accuracy validation code in ride tracking flow

**Remarks**: GPS coordinate acquisition code exists in onboarding screens only. No ride tracking GPS flow is implemented. Background tracking requires Expo development build, which cannot be created in Expo Go.

---

## 11.2 Location Update Transmission ❌ **Not Implemented**

**Each valid location → WebSocket `location.update` message** ❌
- ✅ Message format documented (see section-10)
- ❌ No WebSocket consumer to receive location updates
- ❌ No location updates sent from frontend in ride context

**Include**: ride_id, lat, lng, accuracy, speed, heading, recorded_at ❌
- ✅ All fields documented in message format
- ❌ No code sends these fields via WebSocket during rides

**Backend validates GPS accuracy (≤ 30 metres) and timestamp freshness (< 2 minutes) ❌**
- ✅ GPS accuracy threshold and location freshness configured in SEPARATION_CONFIG (settings.py)
- ❌ No code validates these criteria during ride tracking
- ❌ Inaccurate or stale GPS readings are not filtered in any ride code

**Inaccurate or stale GPS readings are stored but marked as `ignored_for_separation: true`** ❌
- ❌ No LocationUpdate model, no storage code
- ❌ No `ignored_for_separation` field in any model

**If WebSocket disconnected: cache locally, resend on reconnect with original timestamps** ❌
- ❌ No WebSocket disconnect/reconnect flow in ride context
- ❌ No local caching of location updates for ride tracking

**Map marker colour indicates separation status** ❌
- ✅ Colour scheme documented (green/yellow/orange/red)
- ❌ No separation status data received from backend (no WebSocket messages)

**Remarks**: Location update transmission is entirely documented but not functional. No WebSocket location broadcasting occurs during rides.

---

## 11.3 Map Marker Updates ⚠️ **Map Exists, No Live Data**

**MapLibre receives `location.broadcast` messages** ❌
- ✅ MapLibre React Native installed and configured ✅
- ❌ Never receives location.broadcast messages (no WebSocket broadcaster)

**Marker per participant: avatar, name, speed, last-updated timestamp** ❌
- ✅ Marker component concepts exist
- ❌ No participant location data received from backend

**Stale indicator: marker turns gray if no update > 2 minutes; offline if > 5 minutes** ❌
- ✅ Stale indicator design documented
- ❌ No live updates to trigger stale/offline states

**Own marker: distinct color/style** ❌
- ✅ Own marker design documented
- ❌ No own marker displayed in ride context (no ride tracking)

**Remarks**: MapLibre is installed and configured with OpenStreetMap tiles (default in SplashStyle). All marker designs exist, but no live GPS data feeds into the map during rides.

---

## 11.4 Planned Route Display ❌ **Not Implemented**

**Route polyline from `ride_routes.geometry` (GeoJSON LineString)** ❌
- ❌ No RideRoute model exists
- ❌ No route polylines stored in database
- ❌ No route calculation (OSRM) integration

**Rendered on MapLibre beneath participant markers** ❌
- ✅ MapLibre can render polylines (client-side capability)
- ❌ No route GeoJSON data to render

**Distance and ETA displayed in ride header** ❌
- ✅ Distance and ETA design documented
- ❌ No ride data to display distance/ETA

**Remarks**: Route display is entirely speculative. OSRM integration not implemented (see section-07). No routes calculated, stored, or displayed.

---

## 11.5 Distance and ETA Calculation ❌ **Not Implemented**

**OSRM**: `GET /route/v1/driving/{start_lng},{start_lat};{dest_lng},{dest_lat}?overview=full&geometries=geojson` ❌
- ✅ OSRM_BASE_URL configured in settings.py: `http://localhost:5000`
- ✅ Example OSRM API request format documented
- ❌ No HTTP requests to OSRM server in codebase
- ❌ No response parsing, polyline extraction, or distance/duration extraction

**Returns**: polyline, distance (meters), duration (seconds) ❌ (never called)
- ✅ OSRM response format documented
- ❌ Never executed in code

**Stored in `ride_routes` table at ride creation** ❌
- ❌ No RideRoute model
- ❌ No ride creation flow (see section-04)

**Remarks**: OSRM client routing not implemented. All distance and ETA calculations are documented but not code-integrated.

---

## 11.6 Nearby Points of Interest ❌ **Not Implemented**

**Overpass API query for amenities**: `fuel`, `restaurant`, `parking` within radius (default 5km) ❌
- ✅ OVERPRESS_BASE_URL configured in settings.py: `https://overpass-api.de/api/interpreter`
- ✅ Overpass QL query format documented
- ❌ No Overpress API calls made in codebase
- ❌ No POI discovery functionality

**Returns POI name, type, lat/lng, address** ❌ (never called)
- ✅ Overpass response format documented
- ❌ Never executed

**Used by regrouping algorithm (Module 8)** ❌ (Module 8 not implemented)
- ✅ Regrouping algorithm design documented
- ❌ No Overpass integration, no ranking algorithm, no recommendation storage

**Remarks**: Overpress API integration is configured (URL in settings) but never called in code. No POI discovery or ranking functionality exists.

---

## 11.7 Service Responsibilities and Limitations ✅ **Configuration Verified**

| Service | Responsibility | Limitation Status |
|---------|---------------|-------------------|
| **MapLibre** | Map rendering, markers, polylines | ✅ Client-side library installed (package.json) |
| **OpenStreetMap** | Map data and tiles | ✅ Default tile source configured (SplashStyle.js) ⚠️ Attribution required, rate limits |
| **OSRM** | Route calculation, distance, ETA | ✅ URL configured (`http://localhost:5000`) ⚠️ Public demo server rate-limited |
| **Overpass API** | Nearby POI search | ✅ URL configured (`https://overpass-api.de/api/interpreter`) ⚠️ Public instances rate-limited |
| **Nominatim** | Geocoding/reverse (optional) | ✅ Configured for future use ⚠️ 1 req/sec max, attribution required |

**Remarks**: All service configurations are verified in settings.py and documentation. The key limitations (OSRM demo server rate limits, Overpress public instance restrictions, OpenStreetMap attribution) are properly documented. However, **no actual API calls are made** to any of these services in the ride tracking context.

---

## 11.8 Summary: GPS + Map + Routing Status

| Feature | Code Status | Integration Status |
|---------|-------------|-------------------|
| GPS foreground acquisition | ✅ In onboarding screens only | ❌ Not connected to ride tracking |
| GPS background tracking | ❌ Requires dev build, not Expo Go | ❌ Not implemented |
| GPS accuracy validation | ✅ Config in SEPARATION_CONFIG | ❌ Not enforced in ride code |
| WebSocket location.update | ✅ Format documented | ❌ No consumer, no messages sent |
| MapLibre map display | ✅ Installed, OpenStreetMap tiles | ⚠️ Working, but no live data |
| Participant markers | ❌ Design only, no data | ❌ No participant location data |
| Route calculation (OSRM) | ❌ Not implemented | ❌ URL configured, no API calls |
| Route display on map | ❌ No route data | ❌ Nothing to display |
| Overpass POI search | ❌ Not implemented | ❌ URL configured, no API calls |
| Distance / ETA calculation | ❌ Not implemented | ❌ OSRM not integrated |
| Stale/offline marker indicators | ❌ Design only | ❌ No live updates to trigger |

**Bottom Line**: GPS code exists in onboarding screens, MapLibre is installed and renders maps with OpenStreetMap tiles, but **no live GPS tracking during rides**, **no route calculation**, and **no POI discovery** are implemented. All designs are documented but not connected to backend code.