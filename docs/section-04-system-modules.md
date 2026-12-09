# Section 4: Detailed System Modules

**Last verified**: 2026-12-10

**Implementation Status**: Module 1 (Authentication) fully implemented. Modules 2-13 are placeholders or not implemented. Only the accounts app has complete code.

---

## Module 1: User Authentication and Profile Management

**Purpose**: Provide secure access to the application and manage user information.

**Implementation Status**: ✅ **Fully Implemented**

**Working Process**:
1. User submits registration (email, password, phone). ✅ Backend validates uniqueness of email, hashes password (Django validators), creates user record. ✅ (accounts app)
2. User logs in with email/password. ✅ Backend verifies credentials, issues JWT access (15 min) + refresh (7 days) tokens. ✅ (accounts app)
3. Frontend stores tokens securely, includes access token in API headers. ✅ (frontend auth screens)
4. Profile endpoints allow GET/PATCH on authenticated user's record. ✅ (ProfileView in accounts app)
5. Password reset: email-based token flow. ✅ (Forgot/Reset Password views in accounts app)

**User Interactions**: Register screen, Login screen, Profile screen, Forgot password screen. ✅ All implemented

**Inputs**: Registration payload, login credentials, profile update fields, reset token. ✅

**Outputs**: JWT tokens, user profile data, success/error responses. ✅

**Functional Requirements**: FR-001 to FR-004. ✅ **All implemented** (accounts app)

**Backend Responsibilities**: ✅ **Implemented**
- Validate input ✅ (accounts app serializers)
- Hash passwords ✅ (Django `set_password()`)
- Issue/verify JWT ✅ (Simple JWT)
- Manage refresh token rotation ✅ (Simple JWT settings)
- Email verification ✅ (EmailOTP model + OTP flow)

**Frontend Responsibilities**: ✅ **Implemented**
- Token storage (secure storage) ✅ (frontend)
- Auth header injection ✅ (Axios interceptors)
- Token refresh interceptor ✅ (refresh endpoint)
- Auth guards on screens ✅ (onboarding/login flow)

**Database Requirements**: ✅ **Implemented** (accounts app migrations)
- `users` table (id, email, password_hash, phone, first_name, last_name, is_active, email_verified, created_at, updated_at) ✅ (3 migrated tables)

**REST API**: ✅ **All Implemented**
- `POST /api/accounts/register/` ✅
- `POST /api/accounts/login/` ✅
- `POST /api/accounts/refresh/` ✅
- `POST /api/accounts/logout/` ✅
- `GET/PATCH /api/auth/profile/` ✅
- `POST /api/accounts/forgot-password/` ✅
- `POST /api/accounts/reset-password/` ✅

**WebSocket**: Not applicable. ✅

**Technologies**: Django REST Framework, Simple JWT, PostgreSQL. ✅ (accounts app only)

**Dependencies**: None. ✅ (accounts app is standalone)

**Validation Rules**: ✅ **Implemented** (accounts app)
- Email unique ✅
- password ≥ 8 chars ✅ (Django validate_password)
- phone format E.164 ✅ (regex validation)
- email format valid ✅ (DRF serializer)

**Error Handling**: ✅ **Implemented** (accounts app)
- 400 validation errors ✅
- 401 invalid credentials ✅
- 409 duplicate email ✅
- 404 user not found ✅

**Security**: ✅ **Implemented** (accounts app)
- HTTPS only ✅ (configured in settings)
- Password never logged ✅ (Django defaults)
- Rate limiting on login/register ✅ (Simple JWT config)
- Refresh token rotation ✅ (Simple JWT SIMPLE_JWT setting)

**Testing Scenarios**: ✅ **Implemented** (accounts app tests)
- Valid/invalid registration ✅
- Duplicate email ✅
- Wrong password ✅
- Expired token ✅
- Refresh token rotation ✅

---

## Module 2: Ride Creation and Group Management

**Purpose**: Allow authenticated users to create group rides and become Ride Leader.

**Implementation Status**: ❌ **Not Implemented** (rides app is placeholder)

**Working Process** (documented but not functional):
1. User submits ride creation form (name, start location, destination, departure time, ride type). ❌ No backend ride creation
2. Backend validates inputs, geocodes start/destination if needed, creates `rides` record with `status = 'planned'`, `creator = current user`. ❌ (no Ride model)
3. Backend automatically inserts creator into `ride_participants` with `role = 'leader'`, `status = 'joined'`. ❌ (no ride_participants model)
4. System generates unique invitation code. ❌ (invitations app placeholder)
5. Ride Leader can view, update (before start), or cancel the ride. ❌ (no ride modification code)

**User Interactions**: Create Ride screen, Ride Details screen, Ride Settings screen. ❌ No backend

**Inputs**: Ride name, start location (lat/lng + address), destination (lat/lng + address), departure datetime, ride type. ❌

**Outputs**: Ride ID, invitation code, ride details object. ❌

**Functional Requirements**: FR-005, FR-006. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Ride CRUD ❌ (rides app: models.py is placeholder comment only)
- Geocoding integration (Nominatim optional) ❌
- Invitation code generation ❌
- Leader assignment ❌
- Ride status lifecycle ❌

**Frontend Responsibilities**: ⚠️ **Frontend exists, backend not connected**
- Ride creation form ✅ (onboarding/concept only)
- Location picker (map-based) ✅ (onboarding illustrations)
- Ride details display ❌ (no ride details API)

**Database Requirements**: ❌ **Not implemented** (no rides migrations)
- `rides` table (id, name, leader_id, start_lat, start_lng, start_address, dest_lat, dest_lng, dest_address, departure_time, status, created_at, started_at, ended_at) ❌

**REST API**: ❌ **Not implemented**
- `POST /api/v1/rides` ❌ (no ride creation endpoint)
- `GET /api/v1/rides/{id}` ❌ (no ride details)
- `PATCH /api/v1/rides/{id}` ❌ (no ride update)
- `DELETE /api/v1/rides/{id}` ❌
- `GET /api/v1/rides` (list my rides) ❌

**WebSocket**: ❌ Not applicable (no ride status changes broadcasted)

**Technologies**: Django REST Framework, PostgreSQL, Nominatim (optional). ✅ Configured, ❌ Not integrated

**Dependencies**: Module 1 (authentication). ✅ Auth works, ❌ Ride creation depends on auth

**Validation Rules**: ❌ **Not implemented**
- Start != destination ❌
- departure_time in future ❌
- ride name non-empty ❌
- leader must be authenticated user ❌ (would work if ride creation existed)

**Error Handling**: ❌ **Not implemented**
- 400 invalid coordinates ❌
- 403 not leader ❌ (would work if ride modification existed)
- 404 ride not found ❌
- 409 ride already started ❌

**Security**: ❌ **Not implemented**
- Only leader can modify ride ❌
- Ride membership required to view details ❌

**Testing Scenarios**: ❌ **Not implemented**
- Successful creation ❌
- Missing fields ❌
- Past departure time ❌
- Non-leader modification attempt ❌
- Ride cancellation ❌

---

## Module 3: In-App Ride Invitation Management

**Purpose**: Ride Leader invites registered users; invitees accept/reject.

**Implementation Status**: ❌ **Not Implemented** (invitations app is placeholder)

**Working Process** (documented but not functional):
1. Ride Leader searches for users by username/email. ❌ No user search API
2. Leader selects users to invite; backend creates `ride_invitations` records (ride_id, inviter_id, invitee_id, token, status = 'pending', expires_at = now + 24h). ❌ (no invitation models)
3. Invitee receives notification (WebSocket if online, push if offline). ❌ (no notification code)
4. Invitee views invitation, accepts or rejects. ❌ (no invitation UI/backend)
5. On accept: backend creates `ride_participants` record (role = 'participant', status = 'joined'), updates invitation status to 'accepted'. ❌
6. On reject: invitation status = 'rejected'. ❌

**User Interactions**: User Search screen, Invite screen, Invitations screen (received), Invitation detail. ❌ No backend

**Inputs**: Invitee identifier (username/email), ride ID, accept/reject action, invitation token. ❌

**Outputs**: Invitation status, participant created (on accept). ❌

**Functional Requirements**: FR-007, FR-008, FR-009. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Invitation CRUD ❌ (invitations app: placeholder comments only)
- Token generation (UUID) ❌
- Expiry enforcement ❌
- Single-use validation ❌
- Duplicate invitation prevention ❌
- Status transitions ❌

**Frontend Responsibilities**: ❌ **Not implemented**
- Search UI ❌
- Invitation list ❌
- Accept/reject buttons ❌

**Database Requirements**: ❌ **Not implemented** (no ride_invitations model or migrations)
- `ride_invitations` table (id, ride_id, inviter_id, invitee_id, token, status, expires_at, created_at, responded_at) ❌

**REST API**: ❌ **Not implemented**
- `POST /api/v1/rides/{id}/invitations` ❌
- `GET /api/v1/invitations` (received) ❌
- `POST /api/v1/invitations/{token}/respond` ❌

**WebSocket**: ❌ Invitation notification not implemented (no WebSocket consumers)

**Technologies**: Django REST Framework, UUID, PostgreSQL. ✅ Configured, ❌ Not used for invitations

**Dependencies**: Module 1 (users), Module 2 (rides). ⚠️ Module 1 works, Module 2 not available

**Validation Rules**: ❌ **Not implemented**
- Inviter must be ride leader ❌
- invitee must exist ❌
- invitee not already participant ❌
- invitation not expired ❌
- token single-use ❌
- no duplicate pending invitation ❌

**Error Handling**: ❌ **Not implemented**
- 403 not leader ❌
- 404 user/ride/invitation not found ❌
- 409 duplicate invitation ❌
- 410 expired invitation ❌

**Security**: ❌ **Not implemented**
- Tokens unguessable (UUID v4) ❌ (no token generation code)
- leader-only invitation sending ❌
- invitee-only response ❌

**Testing Scenarios**: ❌ **Not implemented**
- Send invitation ❌
- Accept ❌
- Reject ❌
- Expired invitation ❌
- Duplicate invitation ❌
- Non-leader sending ❌
- Invalid token ❌

---

## Module 4: Ride Lobby and Participant Management

**Purpose**: Pre-ride space where participants view ride details and leader manages the group.

**Implementation Status**: ❌ **Not Implemented** (participants app is placeholder)

**Working Process** (documented but not functional):
1. Participants join ride; appear in lobby with status. ❌ (no participant join flow)
2. Ride Leader views participant list, can approve pending join requests or remove participants. ❌ (no participant management)
3. Leader starts ride: `rides.status` changes to 'active', `started_at` set. ❌ (no ride start/end)
4. All participants receive WebSocket notification that ride started; location sharing begins. ❌ (no WebSocket consumers)
5. Lobby transitions to active ride screen. ❌ (no ride state transition)

**User Interactions**: Ride Lobby screen, Participant List screen, Start Ride button (leader only). ❌ No backend

**Inputs**: Ride ID, participant action (approve/remove), start ride action. ❌

**Outputs**: Participant list, ride status change. ❌

**Functional Requirements**: FR-010, FR-011, FR-012. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Participant status management ❌ (no ride_participants model)
- Ride start/end transitions ❌
- Broadcast ride state changes ❌ (no WebSocket)

**Frontend Responsibilities**: ❌ **Not implemented**
- Lobby UI ❌ (no ride lobby without backend)
- Participant avatars/status badges ❌
- Start ride button (conditional on leader role) ❌

**Database Requirements**: ❌ **Not implemented** (no ride_participants model or migrations)
- `ride_participants` table (id, ride_id, user_id, role, status, joined_at, left_at, is_active) ❌
- `rides.status` field ❌ (would work if rides existed)

**REST API**: ❌ **Not implemented**
- `GET /api/v1/rides/{id}/participants` ❌
- `PATCH /api/v1/rides/{id}/participants/{user_id}` ❌
- `POST /api/v1/rides/{id}/start` ❌
- `POST /api/v1/rides/{id}/end` ❌

**WebSocket**: ❌ Ride state broadcast not implemented (no consumers)

**Technologies**: Django REST Framework, Django Channels, Redis, PostgreSQL. ✅ Configured, ❌ Not integrated for rides

**Dependencies**: Module 2 (rides), Module 3 (invitations). ❌ Neither module is implemented

**Validation Rules**: ❌ **Not implemented**
- Only leader can start/end/modify participants ❌
- participant must be active member ❌
- ride must be 'planned' to start ❌
- ride must be 'active' to end ❌

**Error Handling**: ❌ **Not implemented**
- 403 not leader ❌
- 409 wrong ride status ❌
- 404 participant not found ❌

**Security**: ❌ **Not implemented**
- Ride membership verification on all endpoints ❌
- WebSocket group authorization ❌

**Testing Scenarios**: ❌ **Not implemented**
- Leader starts ride ❌
- participant joins ❌
- leader removes participant ❌
- non-leader start attempt ❌
- ride already started ❌

---

## Module 5: Live Location Tracking and Map Visualization

**Purpose**: Real-time GPS sharing and map display of all participants.

**Implementation Status**: ❌ **Not Implemented** (no WebSocket consumers, no location tracking flow)

**Working Process** (documented but not functional):
1. App requests location permissions (foreground + background). ⚠️ Foreground permissions code exists in onboarding screens only
2. Foreground: `expo-location` gets position every 5–10 seconds; background: every 30–60 seconds via task manager. ❌ (background requires development build, not Expo Go)
3. Each location update sent via WebSocket to backend (`location.update` message with ride_id, lat, lng, accuracy, timestamp, speed). ❌ (no WebSocket consumer)
4. Backend validates ride membership, validates GPS accuracy (≤ 30 metres) and timestamp freshness. ❌ (no consumer)
5. Updates `location_updates` table (or latest location cache), broadcasts to all ride participants via WebSocket group. ❌ (no model, no consumer)
6. Frontend receives updates, updates map markers via MapLibre. ⚠️ Map exists, no location data

**User Interactions**: Map screen (main), location permission dialog, tracking toggle. ⚠️ Onboarding screens only

**Inputs**: GPS coordinates, accuracy, timestamp, speed, ride ID. ❌ (no tracking flow)

**Outputs**: Broadcast location updates, map marker positions, separation status per participant. ❌

**Functional Requirements**: FR-013, FR-014, FR-015, FR-016, FR-034, FR-035, FR-042. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- WebSocket connection handling ❌ (no consumers)
- Ride membership validation ❌ (no ride_participants model)
- GPS accuracy validation (≤ 30 m) ❌ (config in settings only)
- Timestamp freshness validation ❌ (config in settings only)
- Location storage/update ❌ (no LocationUpdate model)
- Broadcast to ride group ❌ (no WebSocket consumer)
- Group reference position calculation ❌ (algorithm not implemented)

**Frontend Responsibilities**: ⚠️ **Partial**
- Location permission requests ✅ (code in onboarding screens)
- Foreground/background tracking setup ⚠️ (foreground only in onboarding)
- WebSocket connection ❌ (not connected to backend)
- Map rendering ✅ (MapLibre installed)
- Marker updates ❌ (no location data received)
- Separation status indicator display ❌ (no separation data)

**Database Requirements**: ❌ **Not implemented** (no location_updates model, no migrations)
- `location_updates` table (id, ride_id, user_id, latitude, longitude, accuracy, speed, heading, recorded_at, server_received_at) with PostGIS `geography` point ❌
- `ride_participants` separation status fields ❌

**REST API**: ❌ **Not implemented**
- `GET /api/v1/rides/{id}/locations` (latest locations of all participants with separation status) ❌

**WebSocket**: ❌ **Not implemented**
- `client → server: location.update` ❌ (no consumer)
- `server → client: location.broadcast` ❌ (no broadcaster)
- `server → client: separation.alert` ❌ (not implemented)
- `server → client: separation.resolved` ❌ (not implemented)

**Technologies**: Expo Location, Expo Task Manager, MapLibre React Native, Django Channels, Redis, PostgreSQL + PostGIS. ✅ All packages installed, ❌ None integrated for live tracking

**Dependencies**: Module 1 (auth) ✅ (works), Module 4 (ride membership) ❌ (not available), Module 7 (monitoring) ❌ (algorithm not implemented)

**Validation Rules**: ❌ **Not implemented**
- Coordinates within valid range (-90 to 90, -180 to 180) ⚠️ (frontend validation in onboarding only)
- accuracy ≤ 30 metres for separation evaluation ❌ (settings configured, not used)
- timestamp not in future ❌ (not validated without consumer)
- user is active ride member ❌ (no ride membership model)

**Error Handling**: ❌ **Not implemented**
- GPS unavailable → show last known + stale warning ❌ (onboarding only)
- GPS accuracy > 30 m → ignore for separation evaluation but still display ❌
- permission denied → prompt again or disable tracking ❌ (onboarding only)
- WebSocket disconnect → reconnect + resubscribe ❌ (no WebSocket connection)

**Security**: ❌ **Not implemented**
- Location only shared within ride group ❌ (no group tracking)
- No public location exposure ❌ (would require implementation)

**Testing Scenarios**: ❌ **Not implemented**
- Location update broadcast ❌
- Marker movement ❌
- GPS permission denied ❌ (code in onboarding only)
- Stale location indicator ❌ (not in ride screens)
- WebSocket reconnect ❌ (no WebSocket)
- GPS accuracy below threshold ❌ (not evaluated)

---

## Module 6: Route Management and Navigation

**Purpose**: Planned route visualization, distance, ETA.

**Implementation Status**: ❌ **Not Implemented** (routes app is placeholder)

**Working Process** (documented but not functional):
1. At ride creation, start and destination coordinates are stored. ❌ (no ride creation)
2. Backend calls OSRM (`/route/v1/driving/{start_lng},{start_lat};{dest_lng},{dest_lat}`) to get polyline, distance, duration. ❌ (no OSRM integration code)
3. Route polyline (GeoJSON LineString) stored in `ride_routes` table with PostGIS geometry. ❌ (no RideRoute model)
4. Frontend fetches route, renders polyline on MapLibre alongside participant markers. ❌ (no route data)
5. User can tap "Open in external nav" to launch Google Maps/Waze for turn-by-turn. ❌ (no route data)

**User Interactions**: Route preview (ride creation), Route view (active ride), External navigation button. ❌ No backend

**Inputs**: Start coordinates, destination coordinates, OSRM response. ❌

**Outputs**: Route polyline, distance (meters), duration (seconds), ETA. ❌

**Functional Requirements**: FR-017, FR-018. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- OSRM integration ❌ (routes app: services.py/routing.py are placeholders)
- Route storage ❌ (no RideRoute model)
- Route retrieval API ❌

**Frontend Responsibilities**: ❌ **Not implemented**
- MapLibre polyline rendering ❌ (no route GeoJSON)
- Distance/ETA display ❌ (no route data)
- External nav deep-link ❌ (no route data)

**Database Requirements**: ❌ **Not implemented** (no ride_routes model or migrations)
- `ride_routes` table (id, ride_id, geometry PostGIS LineString, distance_m, duration_s, created_at) ❌

**REST API**: ❌ **Not implemented**
- `GET /api/v1/rides/{id}/route` ❌ (no route endpoint)

**WebSocket**: ❌ Not applicable (route is static per ride, but never created)

**Technologies**: OSRM, MapLibre, PostgreSQL + PostGIS, Django REST Framework. ✅ All packages installed, ❌ None integrated

**Dependencies**: Module 2 (ride start/destination). ❌ Module 2 not available

**Validation Rules**: ❌ **Not implemented**
- OSRM response valid ❌
- coordinates within service region ❌

**Error Handling**: ❌ **Not implemented**
- OSRM unavailable → show direct line or error message ❌
- route fetch failure → retry, fallback to straight-line distance ❌

**Security**: ❌ **Not implemented**
- Route data only accessible to ride members ❌ (no route data)

**Testing Scenarios**: ❌ **Not implemented**
- Route calculation success ❌
- OSRM unavailable ❌
- route display on map ❌
- external nav launch ❌

---

## Module 7: Intelligent Ride Monitoring and Alert Management

**Purpose**: Detect rider separation from group, route deviations, stationary activity; generate alerts; detect automatic regrouping.

**Implementation Status**: ❌ **Not Implemented** (monitoring app is placeholder, algorithm not implemented)

**Working Process** (documented but not functional):
1. Backend monitoring service runs periodically (every 30 seconds) on latest validated locations. ❌ (no Celery beat or async loop)
2. **GPS Validation**: Before evaluating separation, check GPS accuracy (≤ 30 metres) and timestamp freshness (< 2 minutes). ❌ (config in settings only, not in code)
3. **Group Reference Position**: Calculate using current locations of all active ride participants (geographic centroid or leader-based reference). ❌ (algorithm defined in specs, not integrated)
4. **Distance Calculation**: For each active participant, calculate geographical distance from rider to group reference using Haversine formula or PostGIS `ST_Distance`. ❌ (not implemented)
5. **Separation Classification**:
   - **Normal (0–300 m):** No separation alert. ❌ (not implemented)
   - **Monitoring (300–500 m):** Monitor rider's movement; no alert generated. ❌
   - **Separation Warning (> 500 m):** Start/continue 60-second confirmation timer. If rider remains > 500 m continuously for 60 seconds, generate Separation Warning alert. ❌
   - **High Separation (> 1,000 m):** Start/continue 30-second confirmation timer. If rider remains > 1,000 m continuously for 30 seconds, generate High Separation Alert. ❌
6. **Timer Management**: Pause or reset confirmation timer when rider returns below the relevant threshold. ❌ (config in SEPARATION_CONFIG only)
7. **Automatic Regrouping**: When separated rider returns within 300 m of group, start 30-second regrouping confirmation timer. ❌ (not implemented)
8. Alerts stored in `ride_alerts` table, broadcast via WebSocket to ride group, push notification sent for high-severity alerts. ❌ (no models, no consumers)
9. Alerts can be resolved by Ride Leader or auto-resolve on regrouping. ❌

**User Interactions**: Alert display screen, Alert list, Acknowledge/Resolve button, Separation status indicator on map. ❌ (no alert UI connected to backend)

**Inputs**: Location updates, route geometry, thresholds, timestamps, group reference position. ❌

**Outputs**: Alert objects, broadcast notifications, separation status per participant, regrouping notification. ❌

**Functional Requirements**: FR-019, FR-020, FR-021, FR-022, FR-034 through FR-044. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Monitoring algorithm execution (separation, deviation, stationary) ❌ (algorithms.py is placeholder)
- GPS validation ❌ (config only)
- Group reference position calculation ❌ (not called from any view)
- Distance calculation ❌ (not implemented)
- Confirmation timer management ❌ (config only)
- Alert creation and resolution ❌ (no RideAlert model)
- Broadcast ❌ (no WebSocket consumer)
- Push notification triggering ❌ (notifications app placeholder)

**Frontend Responsibilities**: ❌ **Not implemented**
- Alert UI ❌ (no alerts received from backend)
- Acknowledge button ❌
- Alert history ❌
- Separation status indicator on map markers ❌
- Regrouping notification display ❌

**Database Requirements**: ❌ **Not implemented** (no ride_alerts model, no participant separation fields)
- `ride_alerts` table (id, ride_id, type, user_id, location_lat, location_lng, detected_distance, severity, message, status, created_at, resolved_at, resolved_by) ❌
- `ride_participants` separation status fields (separation_status, separation_distance, separation_timer_started_at, regrouping_timer_started_at) ❌

**REST API**: ❌ **Not implemented**
- `GET /api/v1/rides/{id}/alerts` ❌
- `GET /api/v1/rides/{id}/separation-status` ❌
- `PATCH /api/v1/alerts/{id}/resolve` ❌

**WebSocket**: ❌ **Not implemented**
- `server → client: alert.new` ❌
- `alert.resolved` ❌
- `separation.status.update` ❌
- `separation.regrouped` ❌

**Technologies**: Python, Django, Django Channels, PostgreSQL + PostGIS (ST_Distance), WebSocket. ✅ All packages installed, ❌ None integrated for monitoring

**Dependencies**: Module 5 (locations) ❌ (no location tracking), Module 6 (route) ❌ (no routes), Module 11 (push notifications) ❌ (notifications app placeholder)

**Validation Rules**: ❌ **Not implemented**
- Alert type in enum (separation_warning, high_separation, regrouped) ❌
- status in (active, resolved) ❌
- severity in (warning, high, info) ❌
- user is ride participant ❌ (no ride_participants)
- distance ≥ 0 ❌ (not calculated)

**Error Handling**: ❌ **Not implemented**
- Algorithm errors logged, don't block location processing ❌ (no algorithm)
- missing route → skip deviation check ❌ (no deviation check)
- GPS unavailable → use last valid location, mark as stale ❌ (no location processing)
- disconnected participant → mark as connectivity issue, not confirmed separation ❌ (no participant tracking)

**Security**: ❌ **Not implemented**
- Alerts visible only to ride members ❌ (no alerts)
- separation status not exposed publicly ❌ (no separation status)

**Testing Scenarios**: ❌ **Not implemented**
- Separation detected ❌
- deviation detected ❌
- stationary detected ❌
- alert resolved ❌ (no alerts)
- false positive prevention ❌ (no algorithm)
- GPS accuracy below threshold ❌ (not evaluated)
- stale location ❌ (no location processing)
- disconnected participant ❌ (no participant tracking)
- multiple riders at different distances ❌ (no distance calculation)
- repeated threshold crossing ❌ (no timer management)
- automatic regrouping ❌ (not implemented)

---

## Module 8: Intelligent Regrouping and Meeting Point Recommendation

**Purpose**: Recommend meeting points when participants are separated from the group.

**Implementation Status**: ❌ **Not Implemented** (monitoring app algorithms.py and constants.py are placeholder comments)

**Working Process** (documented but not functional):
1. Separation Warning or High Separation Alert triggers regrouping flow (or leader requests manually). ❌ (no separation alerts generated)
2. Backend identifies separated participants (those beyond 500 m threshold from group). ❌ (no distance calculation, no threshold evaluation)
3. Backend queries Overpass API for nearby POIs (fuel stations, restaurants, parking) around each separated participant's location. ❌ (no Overpass API integration)
4. For each candidate POI, OSRM calculates route + ETA from each participant. ❌ (no OSRM integration)
5. Ranking algorithm: minimize max travel time (minimize worst-case reunite time), prefer POI with amenities. ❌ (not implemented)
6. Top recommendation presented to Ride Leader; leader approves/rejects. ❌ (no meeting point flow)
7. Approved point shared with all participants via WebSocket; displayed on map. ❌ (no WebSocket broadcast)
8. Automatic regrouping detection (Module 7) monitors when separated rider returns within 300 m for 30 seconds to resolve alert. ❌ (Module 7 not implemented)

**User Interactions**: Meeting point recommendation screen, Approve/Reject buttons, Map with candidate markers. ❌ (no backend to support)

**Inputs**: Separated participant locations, ride ID, POI preferences. ❌

**Outputs**: Ranked meeting point candidates, approved meeting point. ❌

**Functional Requirements**: FR-023, FR-024, FR-025, FR-039. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- POI search (Overpass) ❌ (no Overpass API calls)
- route calculation (OSRM) ❌ (no OSRM calls)
- ranking algorithm ❌ (not implemented)
- recommendation storage ❌ (no MeetingPointRecommendation model)
- leader approval workflow ❌ (no API endpoints)
- regrouping detection integration ❌ (Module 7 not done)

**Frontend Responsibilities**: ❌ **Not implemented**
- Candidate display ❌ (no data from backend)
- leader decision UI ❌ (no meeting point flow)
- map markers for candidates/approved point ❌ (no POIs)
- regrouped status indicator ❌ (no regrouping notifications)

**Database Requirements**: ❌ **Not implemented** (no meeting_point_recommendations model or migrations)
- `meeting_point_recommendations` table (id, ride_id, alert_id, name, lat, lng, type, address, rank_score, max_eta, status, created_at, approved_by, approved_at, expires_at) ❌

**REST API**: ❌ **Not implemented**
- `GET /api/v1/rides/{id}/meeting-points` ❌
- `POST /api/v1/meeting-points/{id}/approve` ❌
- `POST /api/v1/meeting-points/{id}/reject` ❌

**WebSocket**: ❌ **Not implemented**
- `server → client: meeting-point.recommended` ❌
- `meeting-point.approved` ❌
- `separation.regrouped` ❌ (Module 7 not done)

**Technologies**: Python, Overpass API, OSRM, PostgreSQL + PostGIS, Django REST Framework, Django Channels. ✅ All packages installed, ❌ None integrated

**Dependencies**: Module 7 (separation alerts) ❌ (not implemented), Module 5 (locations) ❌ (no tracking), Module 6 (route/OSRM) ❌ (no OSRM integration)

**Validation Rules**: ❌ **Not implemented**
- Recommendation tied to active ride ❌
- leader-only approve/reject ❌ (would need ride/alert models)
- expiry enforcement ❌ (no model)

**Error Handling**: ❌ **Not implemented**
- Overpass/OSRM unavailable → return error, leader can manually enter meeting point ❌ (no fallback)
- no candidates → notify leader ❌ (no notification flow)

**Security**: ❌ **Not implemented**
- Recommendations visible only to ride members ❌ (no recommendations)
- approval restricted to leader ❌ (no approval flow)

**Testing Scenarios**: ❌ **Not implemented**
- Recommendation generated ❌
- leader approves ❌
- leader rejects ❌
- no POIs found ❌ (no Overpass integration)
- OSRM unavailable ❌ (no fallback)
- expiry ❌ (no model)
- automatic regrouping resolution ❌ (Module 7 not done)

---

## Module 9: Ride Event and Stop Management

**Purpose**: Share ride events (fuel, food, rest) with group.

**Implementation Status**: ❌ **Not Implemented** (events app is placeholder)

**Working Process** (documented but not functional):
1. Participant creates event: type, location, optional note, optional planned time. ❌ (no event creation API)
2. Backend stores in `ride_events` table, broadcasts via WebSocket to ride group. ❌ (no event models, no consumers)
3. All participants see event marker on map and in event list. ❌ (no event data)
4. Events can be marked completed; history preserved after ride ends. ❌ (no event lifecycle)

**User Interactions**: Create Event screen, Event List screen, Event map markers. ❌ (no backend)

**Inputs**: Event type (enum), location, note, planned time. ❌

**Outputs**: Event object, broadcast notification. ❌

**Functional Requirements**: FR-026, FR-027. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Event CRUD ❌ (events app: placeholder comments only)
- Broadcast ❌ (no WebSocket consumer)
- Status management ❌ (no event models)

**Frontend Responsibilities**: ❌ **Not implemented**
- Event creation form ❌ (no backend API)
- event list ❌ (no endpoint)
- map markers ❌ (no event data)

**Database Requirements**: ❌ **Not implemented** (no ride_events model or migrations)
- `ride_events` table (id, ride_id, user_id, type, lat, lng, address, note, planned_time, status, created_at, completed_at) ❌

**REST API**: ❌ **Not implemented**
- `POST /api/v1/rides/{id}/events` ❌
- `GET /api/v1/rides/{id}/events` ❌
- `PATCH /api/v1/events/{id}` ❌

**WebSocket**: ❌ **Not implemented**
- `server → client: event.new` ❌
- `event.updated` ❌ (no event broadcasts)

**Technologies**: Django REST Framework, Django Channels, PostgreSQL + PostGIS. ✅ All packages installed, ❌ Not used for events

**Dependencies**: Module 4 (ride membership) ❌ (not available), Module 5 (locations) ❌ (no tracking)

**Validation Rules**: ❌ **Not implemented**
- Event type in enum ❌
- user is active ride participant ❌ (no ride_participants)
- location valid ❌ (no validation without event model)

**Error Handling**: ❌ **Not implemented**
- Event creation failure → retry ❌ (no event creation)
- broadcast failure → event still stored, sync later ❌ (no event storage)

**Security**: ❌ **Not implemented**
- Events visible only to ride members ❌ (no events)
- creator can edit/delete own events ❌ (no event models)

**Testing Scenarios**: ❌ **Not implemented**
- Create fuel stop event ❌
- view event list ❌
- mark completed ❌
- event map marker ❌
- non-member access denied ❌ (no endpoints)

---

## Module 10: Emergency and Breakdown Management

**Purpose**: Report breakdowns and emergencies to group.

**Implementation Status**: ❌ **Not Implemented** (emergencies app is placeholder)

**Working Process** (documented but not functional):
1. Participant reports emergency/breakdown: type, description, location (auto or manual), severity. ❌ (no emergency report API)
2. Backend creates `emergency_reports` record with `status = 'active'`, high priority. ❌ (no EmergencyReport model)
3. Immediate WebSocket broadcast to all ride participants + high-priority push notification. ❌ (no WebSocket consumer, no push notification)
4. Ride Leader and participants can coordinate response; status updated (acknowledged, resolved, false_alarm). ❌ (no status flow)
5. Reporter can update status; incident logged in ride history. ❌ (no history integration)

**User Interactions**: Emergency Report screen, Emergency alert display, Status update. ❌ (no backend)

**Inputs**: Emergency type, description, location, severity. ❌

**Outputs**: Emergency report, broadcast alert, push notification. ❌

**Functional Requirements**: FR-028. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Emergency report creation ❌ (no EmergencyReport model)
- immediate broadcast ❌ (no WebSocket consumer)
- push notification trigger ❌ (notifications app placeholder)
- status lifecycle ❌ (no status fields)

**Frontend Responsibilities**: ❌ **Not implemented**
- Emergency reporting UI (prominent, accessible) ❌ (no backend API)
- alert display ❌ (no alerts received)
- status updates ❌ (no API to call)

**Database Requirements**: ❌ **Not implemented** (no emergency_reports model or migrations)
- `emergency_reports` table (id, ride_id, user_id, type, severity, description, lat, lng, status, created_at, acknowledged_at, resolved_at, resolved_by) ❌

**REST API**: ❌ **Not implemented**
- `POST /api/v1/rides/{id}/emergencies` ❌
- `GET /api/v1/rides/{id}/emergencies` ❌
- `PATCH /api/v1/emergencies/{id}` ❌

**WebSocket**: ❌ **Not implemented**
- `server → client: emergency.new` (high priority) ❌
- `emergency.updated` ❌ (no emergency broadcasts)

**Technologies**: Django REST Framework, Django Channels, Expo Notifications (push), PostgreSQL + PostGIS. ✅ All packages installed, ❌ Not integrated for emergencies

**Dependencies**: Module 4 (membership) ❌ (not available), Module 11 (notifications) ❌ (notifications app placeholder), Module 5 (location) ❌ (no location tracking)

**Validation Rules**: ❌ **Not implemented**
- Emergency type in enum ❌
- user is active ride participant ❌ (no ride_participants)
- severity in (low, medium, high, critical) ❌ (config in settings only)

**Error Handling**: ❌ **Not implemented**
- Push notification failure → WebSocket still delivers ❌ (no either/or)
- offline participants see alert on reconnect ❌ (no WebSocket or offline handling)

**Security**: ❌ **Not implemented**
- Emergency visible to all ride members ❌ (no emergencies)
- status updates by reporter or leader ❌ (no status flow)

**Testing Scenarios**: ❌ **Not implemented**
- Emergency reported ❌
- broadcast received ❌
- status updated ❌
- push notification delivered ❌ (notifications app placeholder)
- false alarm resolution ❌ (no emergency flow)

---

## Module 11: Push Notification Management

**Purpose**: Notify participants of important events when app is backgrounded/closed.

**Implementation Status**: ❌ **Not Implemented** (notifications app is placeholder, device token API endpoint exists but not verified functional)

**Working Process** (documented but not functional):
1. Backend triggers notification on events: new invitation, separation warning, high separation alert, deviation alert, stationary alert, meeting point recommended/approved, regrouping notification, new event, emergency, ride started/ended. ❌ (no notification triggering code)
2. Backend calls Expo Notifications API (or FCM directly) with device token, title, body, data payload. ❌ (notifications app placeholder)
3. Frontend registers device token on login, handles incoming notifications (foreground + background). ⚠️ Token registration code in OTP screen, not connected to backend
4. Notification tapped → deep link to relevant ride/screen. ❌ (no deep link flow)
5. Notification history optionally stored in `notifications` table. ❌ (no notifications model)

**User Interactions**: Notification display, notification settings, permission dialog. ⚠️ Onboarding/OTP screens only

**Inputs**: Device token, notification payload, user preferences. ❌ (notifications app not available)

**Outputs**: Push notifications delivered to devices. ❌

**Functional Requirements**: FR-029, FR-038 (high separation push notification). ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Notification triggering ❌ (no notification code)
- device token management ❌ (no DeviceToken model, but /api/device-token/ endpoint exists in urls.py)
- Expo/FCM API integration ❌ (notifications app placeholder)
- separation alert notification routing (Ride Leader + affected rider) ❌ (no separation alerts)

**Frontend Responsibilities**: ⚠️ **Partial**
- Token registration ✅ (code in EmailOTP screen, calls `ExpoNotif.getExpoPushTokenAsync()`)
- notification handling ❌ (not connected to backend events)
- permission requests ✅ (code in onboarding/OTP screens)
- deep-link handling ❌ (not connected to backend)
- separation alert display ❌ (no separation alerts from backend)

**Database Requirements**: ❌ **Not implemented** (no device_tokens model, no notifications table)
- `device_tokens` table (id, user_id, token, platform, created_at, last_used_at) ❌ (no model, but API endpoint exists in urls.py)
- optional `notifications` table ❌

**REST API**: ⚠️ **Endpoint exists but not verified functional**
- `POST /api/v1/devices/tokens` ⚠️ (URL pattern exists in accounts app urls.py, but notifications app has no models/serializers/views)
- `GET /api/v1/notifications` (user's notification history) ❌ (no notifications app)

**WebSocket**: ❌ Not applicable (push is separate channel, but no triggers exist)

**Technologies**: Expo Notifications, Firebase Cloud Messaging (FCM), Django. ✅ All packages configured, ❌ Not verified functional

**Dependencies**: Module 1 (users) ⚠️ (token registration code exists), all event modules ❌ (no events to notify about)

**Validation Rules**: ❌ **Not implemented**
- Device token format valid ❌ (not verified without functional notifications app)
- platform in (ios, android) ❌ (not verified)
- user owns token ❌ (not verified)

**Error Handling**: ❌ **Not implemented**
- Invalid token → remove from DB ❌ (not verified)
- FCM/Expo API failure → log and retry ❌ (not verified)
- user disabled notifications → respect preference ❌ (not verified)

**Security**: ❌ **Not implemented**
- Device tokens tied to user, never exposed publicly ❌ (not verified)
- push payloads contain no sensitive location data (ride IDs only) ❌ (not verified)

**Testing Scenarios**: ❌ **Not implemented**
- Token registration ⚠️ (code exists in OTP screen, not verified end-to-end)
- notification on invitation ❌ (no flow)
- notification on separation warning ❌ (no separation alerts)
- notification on high separation alert ❌ (no flow)
- notification on regrouping ❌ (no flow)
- tapped notification deep-link ❌ (not connected)
- disabled notifications respected ❌ (not verified)

---

## Module 12: Network Connectivity and Location Recovery

**Purpose**: Handle network interruptions gracefully; maintain location context; distinguish disconnected participants from separated participants.

**Implementation Status**: ❌ **Not Implemented** (no WebSocket connection, no network monitoring in ride context)

**Working Process** (documented but not functional):
1. Frontend monitors network status (NetInfo). ⚠️ NetInfo concept, not connected to ride context
2. On disconnect: WebSocket closes, app shows "Offline" indicator, continues collecting GPS locally (cached). ❌ (no WebSocket connection in ride context)
3. Last known location + timestamp retained; other participants see "stale" marker with age. ❌ (no location sharing flow)
4. On reconnect: WebSocket reconnects, re-authenticates, resubscribes to ride groups, sends buffered location updates. ❌ (no WebSocket)
5. Backend marks disconnected participants; clears stale status after configurable threshold (e.g., 5 minutes no update). ❌ (no backend WebSocket management)
6. **Separation distinction**: A disconnected participant (no location updates) is NOT classified as separated. ❌ (no separation evaluation)
7. On reconnection, buffered locations are processed for separation evaluation using their original timestamps. ❌ (no reconnection flow)

**User Interactions**: Connection status indicator, stale location marker, reconnecting UI, location unavailable indicator. ❌ (no ride context)

**Inputs**: Network status events, WebSocket connect/disconnect, buffered locations. ❌

**Outputs**: Connection status UI, stale indicators, resync of locations, separation status (not triggered by disconnect alone). ❌

**Functional Requirements**: FR-030, FR-031, FR-043. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- WebSocket connection management ❌ (no consumers)
- disconnect detection ❌ (no consumers)
- stale location marking ❌ (no location_updates model)
- reconnection handling ❌ (no WebSocket)
- separation evaluation using buffered locations with original timestamps ❌ (no algorithm)

**Frontend Responsibilities**: ⚠️ **Partial**
- Network monitoring ⚠️ (NetInfo available in React Native, not connected to ride context)
- local cache ❌ (no ride location caching)
- reconnection logic ❌ (no WebSocket to reconnect)
- stale UI ❌ (no ride stale location indicators)
- location unavailable indicator ❌ (no ride context)

**Database Requirements**: ❌ **Not implemented** (no caching/staleness model)
- `location_updates` (or latest location cache) with `server_received_at` for staleness calculation ❌ (no model)

**REST API**: ❌ Not primary (WebSocket-driven, but no WebSocket)

**WebSocket**: ❌ **Not implemented**
- Reconnect + resume ❌ (no WebSocket connection)
- heartbeat/ping-pong ❌ (no WebSocket)
- separation status update ❌ (no monitoring)

**Technologies**: React Native NetInfo, Django Channels, Redis. ✅ All packages available, ❌ Not integrated for ride tracking

**Dependencies**: Module 5 (location tracking) ❌ (no live tracking), Module 7 (monitoring) ❌ (no algorithm)

**Validation Rules**: ❌ **Not implemented**
- Reconnection requires valid JWT ❌ (would work if WebSocket existed)
- ride membership re-verified on reconnect ❌ (no WebSocket)
- disconnected participant not classified as separated ❌ (no separation evaluation)

**Error Handling**: ❌ **Not implemented**
- Prolonged disconnect → participant shown as offline/location unavailable ❌ (no ride context)
- auto-reconnect with exponential backoff ❌ (no WebSocket reconnection)
- buffered locations processed on reconnect with original timestamps ❌ (no reconnection flow)

**Security**: ❌ **Not implemented**
- Re-authentication required on reconnect ❌ (would work if WebSocket existed)
- no session hijacking via reconnect ❌ (not applicable without WebSocket)

**Testing Scenarios**: ❌ **Not implemented**
- Network disconnect ❌ (no ride WebSocket to disconnect)
- stale location shown ❌ (no ride stale indicators)
- reconnect + resync ❌ (no WebSocket reconnect)
- prolonged offline → offline status ❌ (no ride offline state)
- disconnected participant not classified as separated ❌ (no separation evaluation)
- buffered location processing on reconnect ❌ (no reconnect flow)

---

## Module 13: Ride Completion and History Management

**Purpose**: End rides and maintain completed ride history.

**Implementation Status**: ❌ **Not Implemented** (no ride creation, no ride end flow, history app placeholder)

**Working Process** (documented but not functional):
1. Ride Leader ends ride: `rides.status = 'completed'`, `ended_at` set. ❌ (no Ride model, no modification)
2. WebSocket broadcast ride ended; location sharing stops; WebSocket groups closed. ❌ (no WebSocket consumers)
3. Ride moved to history; participants can view summary (duration, participants, events, alerts, route). ❌ (no history flow)
4. Historical location data subject to retention policy (NFR-010/NFR-011). ❌ (no retention policy implemented)

**User Interactions**: End Ride button (leader), Ride History screen, Completed ride detail. ❌ (no backend)

**Inputs**: Ride ID, end ride action. ❌

**Outputs**: Completed ride record, history list. ❌

**Functional Requirements**: FR-012 (end), FR-032, FR-033. ❌ **Not implemented**

**Backend Responsibilities**: ❌ **Not implemented**
- Ride status transition ❌ (no Ride model)
- WebSocket group cleanup ❌ (no consumers)
- history archival ❌ (no history app)
- retention enforcement ❌ (no policies)

**Frontend Responsibilities**: ❌ **Not implemented**
- End ride confirmation ❌ (no ride to end)
- history list ❌ (no API endpoints)
- ride detail view ❌ (no ride detail API)

**Database Requirements**: ❌ **Not implemented** (no ride history flow)
- `rides` (completed status) ❌ (no Ride model)
- `ride_history` or query rides where status='completed' ❌ (no completed rides)
- participant records preserved ❌ (no ride_participants model)

**REST API**: ❌ **Not implemented**
- `POST /api/v1/rides/{id}/end` ❌
- `GET /api/v1/rides/history` ❌
- `GET /api/v1/rides/{id}` (completed detail) ❌

**WebSocket**: ❌ **Not implemented**
- `server → client: ride.ended` ❌ (no WebSocket consumers)

**Technologies**: Django REST Framework, Django Channels, PostgreSQL. ✅ All packages installed, ❌ Not used for ride completion/history

**Dependencies**: Module 4 (ride management) ❌ (no rides), Module 5/6/7/9/10 (historical data) ❌ (no data to archive)

**Validation Rules**: ❌ **Not implemented**
- Only leader can end ❌ (no rides to end)
- ride must be 'active' to end ❌ (no ride status flow)

**Error Handling**: ❌ **Not implemented**
- End ride failure → retry ❌ (no ride end flow)
- WebSocket close errors handled gracefully ❌ (no WebSocket)

**Security**: ❌ **Not implemented**
- History visible only to ride participants ❌ (no history)

**Testing Scenarios**: ❌ **Not implemented**
- Leader ends ride ❌ (no rides)
- history view ❌ (no history API)
- participant cannot end ride ❌ (no flow)
- ride ended broadcast ❌ (no WebSocket)

---

# Implementation Summary Overview

| Module | Status | Key Reason |
|--------|--------|------------|
| Module 1: Authentication | ✅ **Fully Implemented** | accounts app: models, serializers, views, URLs, migrations all complete |
| Module 2: Ride Creation | ❌ **Not Implemented** | rides app: placeholder comments in models/serializers/views/urls |
| Module 3: Invitation Management | ❌ **Not Implemented** | invitations app: placeholder comments, no models/serializers/views/urls |
| Module 4: Ride Lobby | ❌ **Not Implemented** | participants app: placeholder comments only |
| Module 5: Location Tracking | ❌ **Not Implemented** | no WebSocket consumers, no LocationUpdate model, GPS only in onboarding |
| Module 6: Route Management | ❌ **Not Implemented** | routes app: placeholder, no OSRM integration |
| Module 7: Intelligent Monitoring | ❌ **Not Implemented** | monitoring app: algorithms.py placeholder, no integration |
| Module 8: Regrouping | ❌ **Not Implemented** | no Overpass/OSRM integration, no models |
| Module 9: Ride Events | ❌ **Not Implemented** | events app: placeholder comments only |
| Module 10: Emergency | ❌ **Not Implemented** | emergencies app: placeholder comments only |
| Module 11: Push Notifications | ❌ **Not Implemented** | notifications app: placeholder, device token API exists but not verified |
| Module 12: Network Recovery | ❌ **Not Implemented** | no WebSocket, no ride context for network monitoring |
| Module 13: Ride Completion/History | ❌ **Not Implemented** | no ride creation/end flow, history app placeholder |

**Only Module 1 (Authentication) is fully implemented and verified**. All other modules have configured dependencies, installed packages, and documented specifications, but no working code beyond placeholder comments.