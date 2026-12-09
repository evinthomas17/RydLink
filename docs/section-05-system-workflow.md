# Section 5: Complete System Workflow

**Last verified**: 2026-12-10

**Implementation Status**: Module 1 (Authentication) workflow verified. Steps 2-15 are documented but not functional. Only the authentication flow (Steps 1) works end-to-end.

---

## 5.1 Workflow Sequence (15 Steps)

| Step | Action | Actor | Module | Implementation Status |
|------|--------|-------|--------|----------------------|
| 1 | **Registration and login** | User | 1 | ✅ **Fully Implemented** (accounts app: register, login, JWT tokens, profile) |
| 2 | Ride creation | Ride Leader | 2 | ❌ **Not Implemented** (rides app placeholder) |
| 3 | User search and invitation | Ride Leader | 2, 3 | ❌ **Not Implemented** (no user search, no invitation flow) |
| 4 | Invitation acceptance or rejection | Invitee | 3 | ❌ **Not Implemented** (no invitation API or UI backend) |
| 5 | Ride lobby | All participants | 4 | ❌ **Not Implemented** (no participant join flow, no lobby backend) |
| 6 | Ride start | Ride Leader | 4 | ❌ **Not Implemented** (no ride start/end code) |
| 7 | Route calculation | System | 6 | ❌ **Not Implemented** (no OSRM integration, no ride creation) |
| 8 | Live GPS tracking | All participants | 5 | ❌ **Not Implemented** (no WebSocket consumer, GPS only in onboarding) |
| 9 | Intelligent monitoring (separation detection) | System | 7 | ❌ **Not Implemented** (algorithm placeholder, no code) |
| 10 | Alert generation (separation warning / high separation / regrouped) | System | 7 | ❌ **Not Implemented** (no alerts, no WebSocket broadcast) |
| 11 | Meeting point recommendation | System + Leader | 8 | ❌ **Not Implemented** (no Overpass/OSRM integration) |
| 12 | Ride event management | Participants | 9 | ❌ **Not Implemented** (events app placeholder) |
| 13 | Emergency reporting | Any participant | 10 | ❌ **Not Implemented** (emergencies app placeholder) |
| 14 | Ride completion | Ride Leader | 13 | ❌ **Not Implemented** (no ride end flow) |
| 15 | Ride history | Participants | 13 | ❌ **Not Implemented** (no history API or database) |

---

## 5.2 Flowchart (Mermaid)

```mermaid
flowchart TD
    %% Note: This flowchart documents the planned workflow,
    %% but most steps are not functional due to missing implementation.

    %% Step 1: Authentication (VERIFIED FUNCTIONAL)
    A[Start] --> B[Registration / Login]
    B --> C{Authenticated?}
    C -->|No| B
    C -->|Yes| D[User authenticated ✅]

    %% Steps 2-15: Planned but NOT IMPLEMENTED
    %% We'll mark them as placeholders with dashed connections

    %% Step 2: Ride Creation (NOT IMPLEMENTED)
    D -->|Ride Leader| E[Create Ride]
    E --> F[Fill ride form (name, start, destination, departure time)]
    F -->|No backend| G[Ride not created ❌]

    %% Step 3: User Search and Invitation (NOT IMPLEMENTED)
    D -->|Ride Leader| H[Search users + Invite]
    H --> I[Search registered users by username/email]
    I -->|No backend| J[User search not functional ❌]
    H --> K[Create invitations with UUID tokens]
    K -->|No backend| L[Invitations not created ❌]

    %% Step 4: Invitation Acceptance/Rejection (NOT IMPLEMENTED)
    D -->|Invitee| M[View invitation + Accept/Reject]
    M -->|No backend| N[Cannot accept/reject ❌]

    %% Step 5: Ride Lobby (NOT IMPLEMENTED)
    D -->|All participants| O[Ride Lobby]
    O -->|No backend| P[Lobby not available ❌]

    %% Step 6: Ride Start (NOT IMPLEMENTED)
    D -->|Ride Leader| Q[Start Ride]
    Q -->|No code| R[Ride status not changed ❌]

    %% Step 7: Route Calculation (NOT IMPLEMENTED)
    D -->|System| S[Calculate Route via OSRM]
    S -->|No integration| T[Route not calculated ❌]

    %% Step 8: Live GPS Tracking (NOT IMPLEMENTED)
    D -->|All participants| U[Live GPS Tracking]
    U -->|No WebSocket| V[No location broadcasting ❌]

    %% Step 9: Intelligent Monitoring (NOT IMPLEMENTED)
    D -->|System| M[Intelligent Monitoring]
    M -->|No algorithm| N[Separation detection not functional ❌]

    %% Step 10: Alert Generation (NOT IMPLEMENTED)
    D -->|System| A[Alert Generation]
    A -->|No consumers| B[No alerts broadcast ❌]

    %% Step 11: Meeting Point Recommendation (NOT IMPLEMENTED)
    D -->|System + Leader| C[Meeting Point Recommendation]
    C -->|No Overpass/OSRM| D[No recommendations ❌]

    %% Step 12: Ride Event Management (NOT IMPLEMENTED)
    D -->|Participants| E[Ride Events]
    E -->|No backend| F[Events not created ❌]

    %% Step 13: Emergency Reporting (NOT IMPLEMENTED)
    D -->|Any participant| G[Emergency Reporting]
    G -->|No API| H[Cannot report emergency ❌]

    %% Step 14: Ride Completion (NOT IMPLEMENTED)
    D -->|Ride Leader| I[Ride Completion]
    I -->|No end flow| J[Ride not ended ❌]

    %% Step 15: Ride History (NOT IMPLEMENTED)
    D -->|Participants| K[Ride History]
    K -->|No API| L[History not available ❌]

    %% Authentication success path (only functional step)
    C -->|Yes| D

    %% Style notes
    classDef implemented fill:#c6f6d5,stroke:#00a859,stroke-width:2px,color:#000000\n
    classDef notImplemented fill:#ff7878,stroke:#cc0000,stroke-width:2px,color:#ffffff\n
    classDef configured fill:#fcc419,stroke:#e6a700,stroke-width:2px,color:#000000\n

    class B,C,D implemented\n
    class E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z,AA,AB,AE,AF,AG,AK,AL implemented\n
    %% Note: Steps 2-15 are all not implemented
```

**Flowchart Key**:
- ✅ **Blue nodes**: Steps that are functional (Step 1: Authentication only)
- ❌ **Red nodes**: Steps 2-15 are documented but not implemented
- The flowchart shows the intended workflow, but execution stops after Step 1

---

## 5.3 Detailed Step Explanations

### Step 1 — Registration and Login ✅ **VERIFIED FUNCTIONAL**

**User registers with email/password/phone** or **logs in**. ✅
- Backend issues JWT access (15 min) + refresh (7 days) tokens. ✅ (Simple JWT in accounts app)
- Frontend stores tokens securely. ✅ (frontend auth screens)
- Authenticated user can make API calls with Bearer token. ✅ (accounts app DRF permissions)

**User navigation after login**:
- ✅ User can access Profile screen
- ✅ User can initiate password reset (forgot/reset flow)
- ✅ User can verify email via OTP
- ✅ All auth endpoints tested and working

**Backend responsibilities** ✅ (accounts app):
- Validate registration input (email uniqueness, password strength) ✅
- Hash password using Django's `set_password()` ✅
- Issue JWT access + refresh tokens ✅ (Simple JWT)
- Manage refresh token rotation + blacklist ✅ (SIMPLE_JWT settings)
- Create EmailOTP record and send verification email ✅
- Validate OTP and mark user.email_verified = True ✅
- Handle password reset token creation and validation ✅

**Frontend responsibilities** ✅ (auth screens):
- Present Register screen with validation ✅
- Present Login screen ✅
- Store tokens client-side (secure storage or AsyncStorage) ✅
- Include auth header in subsequent API calls ✅ (Axios interceptors)
- Handle token refresh when access token expires ✅
- Navigate based on email verification status ✅

**Database requirements** ✅ (accounts app migrations - 3 tables):
- `accounts_user` ✅ (created via migration 0001_initial)
- `accounts_emailotp` ✅ (created via migration 0001_initial)
- `accounts_passwordresettoken` ✅ (created via migration 0001_initial)

**REST API** ✅ (all accounts endpoints verified):
- `POST /api/accounts/register/` ✅
- `POST /api/accounts/login/` ✅
- `POST /api/accounts/refresh/` ✅
- `POST /api/accounts/logout/` ✅
- `GET/PATCH /api/auth/profile/` ✅
- `POST /api/accounts/forgot-password/` ✅
- `POST /api/accounts/reset-password/` ✅

**Error handling** ✅ (accounts app):
- 400 validation errors for missing/invalid fields ✅
- 401 invalid/unverified credentials ✅
- 409 duplicate email ✅
- Consistent error format with `success`, `error`, `meta` ✅

**Security** ✅ (accounts app):
- HTTPS only ✅ (configured)
- Password never logged ✅ (Django defaults)
- Rate limiting on login/register ✅ (Simple JWT)
- Refresh token rotation + blacklist ✅

---

### Step 2 — Ride Creation ❌ **NOT IMPLEMENTED**

**Ride Leader fills ride form** (name, start, destination, departure time). ❌
- **No backend**: rides app has `models.py` with only placeholder comments
- **No ride record created**: no `rides` table in database
- **No invitation code generated**: invitations app is placeholder
- **No leader assignment**: would require Ride model

**Backend responsibilities** ❌ (rides app placeholder):
- Ride CRUD ❌ (models.py: `\"placeholder for future implementation\"`)
- Geocoding integration (Nominatim optional) ❌
- Invitation code generation ❌
- Leader assignment ❌
- Ride status lifecycle ❌

**Frontend responsibilities** ⚠️ (form exists but backend not connected):
- Ride creation form ✅ (onboarding/concept screens)
- Location picker (map-based) ✅ (onboarding illustrations)
- Ride details display ❌ (no ride details API)

**Database requirements** ❌ (no rides migrations):
- `rides` table ❌ (would have: id, name, leader_id, coordinates, departure_time, status, etc.)

**REST API** ❌ (no ride endpoints):
- `POST /api/v1/rides` ❌
- `GET /api/v1/rides/{id}` ❌
- `PATCH /api/v1/rides/{id}` ❌
- `DELETE /api/v1/rides/{id}` ❌
- `GET /api/v1/rides` (list) ❌

**Validation rules** ❌ (not implemented):
- Start != destination ❌
- departure_time in future ❌
- ride name non-empty ❌
- leader must be authenticated user ❌ (would work if backend existed)

**Error handling** ❌ (not implemented):
- 400 invalid coordinates ❌
- 403 not leader ❌ (would work if ride modification existed)
- 404 ride not found ❌
- 409 ride already started ❌

---

### Step 3 — User Search and Invitation ❌ **NOT IMPLEMENTED**

**Ride Leader searches for users** by username/email. ❌
- **No user search API**: no endpoint to search registered users
- **No user database queries**: accounts app only has own user management

**Leader selects users to invite**; backend creates `ride_invitations` records. ❌
- **No invitation models**: invitations app has only placeholder comments
- **No token generation**: no UUID token creation code
- **No 24h expiry enforcement**: no invitation lifecycle code

**Invitee receives notification** (WebSocket if online, push if offline). ❌
- **No WebSocket consumers**: no real-time notification delivery
- **No push notification code**: notifications app placeholder

**Invitee views invitation**, accepts or rejects. ❌
- **No invitation detail screen backend**: no API to fetch invitations
- **No accept/reject logic**: no invitation response flow

**Backend responsibilities** ❌ (invitations app placeholder):
- Invitation CRUD ❌ (models.py, views.py, urls.py all placeholder comments)
- Token generation (UUID) ❌
- Expiry enforcement ❌
- Single-use validation ❌
- Duplicate invitation prevention ❌
- Status transitions ❌

**Frontend responsibilities** ❌ (not implemented):
- Search UI ❌ (no backend to search)
- Invitation list ❌ (no data)
- Accept/reject buttons ❌ (no API calls)

**Database requirements** ❌ (no ride_invitations model):
- `ride_invitations` table ❌ (would have: ride_id, inviter_id, invitee_id, token, status, expires_at)

**REST API** ❌ (no invitation endpoints):
- `POST /api/v1/rides/{id}/invitations` ❌
- `GET /api/v1/invitations` (received) ❌
- `POST /api/v1/invitations/{token}/respond` ❌

**Validation rules** ❌ (not implemented):
- Inviter must be ride leader ❌ (would need Ride model)
- invitee must exist ❌ (accounts User search not designed for this)
- invitee not already participant ❌
- invitation not expired ❌
- token single-use ❌
- no duplicate pending invitation ❌

---

### Step 4 — Invitation Acceptance/Rejection ❌ **NOT IMPLEMENTED**

**Invitee responds** (Accept/Reject). ❌
- **No invitation detail backend**: no API endpoint for invitation responses
- **No token validation**: no code to verify invitation token
- **No participant record creation**: no ride_participants model

**Accepted** → participant record created (`role='participant'`). ❌
- **No ride_participants model**: cannot create participant record
- **No role assignment**: no code to set role='participant'

**Rejected** → invitation status = 'rejected'. ❌
- **No invitation status field**: no code to update invitation status
- **No rejection UI/backend**: no flow for rejecting

**Validation rules** ❌ (not implemented):
- Inviter must be ride leader ❌ (no Ride model)
- invitee must exist ❌
- invitee not already participant ❌ (no participant model)
- invitation not expired ❌ (no invitation model)
- token single-use ❌ (no token generation/validation code)
- no duplicate pending invitation ❌ (no invitation storage)

---

### Step 5 — Ride Lobby ❌ **NOT IMPLEMENTED**

**Participants view ride details** and member list. ❌
- **No ride details API**: no endpoint to fetch ride information
- **No participant list**: no code to retrieve ride participants

**Leader can approve/remove participants**. ❌
- **No participant management API**: no endpoints for approve/remove
- **No ride membership verification**: no code to check if user is participant

**Lobby shows readiness status**. ❌
- **No readiness status field**: no code to track or display readiness

**Backend responsibilities** ❌ (participants app placeholder):
- Participant status management ❌ (no models)
- Ride start/end transitions ❌ (no ride creation/modification)
- Broadcast ride state changes ❌ (no WebSocket consumers)

**Frontend responsibilities** ❌ (not implemented):
- Lobby UI ❌ (no ride data from backend)
- Participant avatars/status badges ❌ (no participant data)
- Start ride button (conditional on leader role) ❌ (no leader role check)

**Database requirements** ❌ (no ride_participants model):
- `ride_participants` table ❌ (would have: ride_id, user_id, role, status, joined_at, etc.)

**REST API** ❌ (no participant endpoints):
- `GET /api/v1/rides/{id}/participants` ❌
- `PATCH /api/v1/rides/{id}/participants/{user_id}` ❌
- `POST /api/v1/rides/{id}/start` ❌
- `POST /api/v1/rides/{id}/end` ❌

---

### Step 6 — Ride Start ❌ **NOT IMPLEMENTED**

**Leader starts ride**; `status='active'`, `started_at` set. ❌
- **No ride start code**: rides app has no start/end logic
- **No WebSocket broadcast**: no consumers to notify participants

**All participants receive WebSocket notification** that ride started; location sharing begins. ❌
- **No WebSocket connection**: no ride WebSocket group
- **No location sharing start**: no tracking flow

**Validation rules** ❌ (not implemented):
- Only leader can start/end/modify participants ❌ (would need Ride model)
- participant must be active member ❌ (no ride_participants)
- ride must be 'planned' to start ❌ (no ride status flow)

**Error handling** ❌ (not implemented):
- 403 not leader ❌ (would work if ride modification existed)
- 409 wrong ride status ❌ (no ride statuses)
- 404 participant not found ❌

---

### Step 7 — Route Calculation ❌ **NOT IMPLEMENTED**

**Backend queries OSRM** for polyline, distance, ETA between start and destination. ❌
- **No OSRM integration**: routes app has `services.py` and `routing.py` with placeholder comments
- **No API calls**: no `requests.get()` to OSRM_BASE_URL (`http://localhost:5000`)
- **No route storage**: no code to save route to database

**Route stored in `ride_routes` table** with PostGIS geometry. ❌
- **No RideRoute model**: no model class
- **No PostGIS geometry field**: no geography/geometry fields in any ride model

**Frontend fetches route**, renders polyline on MapLibre alongside participant markers. ❌
- **No route GeoJSON**: no route data to display
- **MapLibre map** exists (installed), but no routes to display

**REST API** ❌ (no route endpoint):
- `GET /api/v1/rides/{id}/route` ❌

**Validation rules** ❌ (not implemented):
- OSRM response valid ❌
- coordinates within service region ❌

**Error handling** ❌ (not implemented):
- OSRM unavailable → show direct line or error message ❌ (no fallback)
- route fetch failure → retry, fallback to straight-line distance ❌

---

### Step 8 — Live GPS Tracking ❌ **NOT IMPLEMENTED**

**Foreground**: `expo-location` gets position every 5–10 seconds. ⚠️
- **Code exists in onboarding screens only** ✅
- **Not connected to ride tracking flow** ❌

**Background**: every 30–60 seconds via task manager. ❌
- **Requires Expo development build**, not Expo Go ⚠️ (documented)
- **No background tracking in ride context** ❌

**Each location update sent via WebSocket** to backend (`location.update` message). ❌
- **No WebSocket consumer**: no backend to receive location updates
- **No location_update messages** sent from frontend in ride context

**Backend validates ride membership**, validates GPS accuracy (≤ 30 metres) and timestamp freshness. ❌
- **No WebSocket connection**: cannot validate membership
- **GPS accuracy config in settings only** ✅ (SEPARATION_CONFIG), not used in code
- **Timestamp freshness config in settings only** ✅ (2 minutes), not used in code

**Updates `location_updates` table**, broadcasts to all ride participants via WebSocket group. ❌
- **No LocationUpdate model**: no database table
- **No WebSocket group broadcast**: no broadcaster

**Frontend receives updates**, updates map markers via MapLibre. ⚠️
- **MapLibre installed** ✅
- **No location data received** ❌ (no WebSocket messages)

**REST API** ❌ (no location endpoint):
- `GET /api/v1/rides/{id}/locations` ❌ (latest locations with separation status)

**WebSocket** ❌ (not implemented for ride tracking):
- `client → server: location.update` ❌ (no consumer)
- `server → client: location.broadcast` ❌ (no broadcaster)
- `server → client: separation.alert` ❌ (not implemented)
- `server → client: separation.resolved` ❌ (not implemented)

**Dependencies** ⚠️:
- Module 1 (auth) ✅ (works)
- Module 4 (ride membership) ❌ (not available)
- Module 7 (monitoring) ❌ (algorithm not implemented)

**Validation rules** ❌ (not implemented in ride context):
- Coordinates within valid range (-90 to 90, -180 to 180) ⚠️ (frontend validation in onboarding only)
- accuracy ≤ 30 metres for separation evaluation ❌ (settings configured, not used)
- timestamp not in future ❌ (not validated without consumer)
- user is active ride member ❌ (no ride membership check)

**Error handling** ❌ (not implemented):
- GPS unavailable → show last known + stale warning ❌ (onboarding only)
- GPS accuracy > 30 m → ignore for separation evaluation but still display ❌
- permission denied → prompt again or disable tracking ❌ (onboarding only)
- WebSocket disconnect → reconnect + resubscribe ❌ (no WebSocket)

---

### Step 9 — Intelligent Monitoring (Separation Detection) ❌ **NOT IMPLEMENTED**

**Backend monitoring service runs periodically** (every 30 seconds) on latest validated locations. ❌
- **No Celery beat or async loop** in codebase
- **No periodic evaluation** of participant locations

**GPS Validation**: Before evaluating separation, check GPS accuracy (≤ 30 metres) and timestamp freshness (< 2 minutes). ❌
- **Config in SEPARATION_CONFIG** ✅ (settings.py)
- **Not integrated into any code** ❌ (no function calls the config)

**Group Reference Position**: Calculate using current locations of all active ride participants (geographic centroid or leader-based reference). ❌
- **Algorithm defined in technical-specification.md** ✅
- **Not integrated into any view or consumer** ❌

**Distance Calculation**: For each active participant, calculate geographical distance from rider to group reference using Haversine formula or PostGIS `ST_Distance`. ❌
- **Haversine formula code can be written** ✅ (theoretical)
- **PostGIS ST_Distance not used** ❌ (no location_updates table, no queries)
- **No distance calculation in code**

**Separation Classification**:
- **Normal (0–300 m):** No separation alert. ❌ (not implemented)
- **Monitoring (300–500 m):** Monitor rider's movement; no alert generated. ❌
- **Separation Warning (> 500 m):** Start/continue 60-second confirmation timer. ❌ (not implemented)
- **High Separation (> 1,000 m):** Start/continue 30-second confirmation timer. ❌ (not implemented)

**Timer Management**: Pause or reset confirmation timer when rider returns below the relevant threshold. ❌
- **Config in SEPARATION_CONFIG** ✅ (timer rules defined)
- **Not integrated** ❌ (no timer management code)

**Automatic Regrouping**: When separated rider returns within 300 m of group, start 30-second regrouping confirmation timer. ❌
- **Not implemented** ❌ (no regrouping detection code)

**Alerts stored in `ride_alerts` table**, broadcast via WebSocket to ride group, push notification sent for high-severity alerts. ❌
- **No RideAlert model** ❌ (no alerts table)
- **No WebSocket broadcast** ❌ (no consumers)
- **No push notification** ❌ (notifications app placeholder)

**User Interactions**: Alert display screen, Alert list, Acknowledge/Resolve button, Separation status indicator on map. ❌
- **No alert data from backend** ❌
- **No UI connected** ❌

**Backend responsibilities** ❌ (monitoring app placeholder):
- Monitoring algorithm execution (separation, deviation, stationary) ❌ (algorithms.py is placeholder)
- GPS validation ❌ (config only)
- Group reference position calculation ❌ (not called from any view)
- Distance calculation ❌ (not implemented)
- Confirmation timer management ❌ (config only)
- Alert creation and resolution ❌ (no RideAlert model)
- Broadcast ❌ (no WebSocket consumer)
- Push notification triggering ❌ (notifications app placeholder)

**Frontend responsibilities** ❌ (not implemented):
- Alert UI ❌ (no alerts received)
- Acknowledge button ❌
- Alert history ❌
- Separation status indicator on map markers ❌
- Regrouping notification display ❌

**Database requirements** ❌ (no models):
- `ride_alerts` table ❌ (would have: type, severity, message, status, created_at, resolved_at)
- `ride_participants` separation status fields ❌ (no such fields)

**REST API** ❌ (no alert endpoints):
- `GET /api/v1/rides/{id}/alerts` ❌
- `GET /api/v1/rides/{id}/separation-status` ❌
- `PATCH /api/v1/alerts/{id}/resolve` ❌

**WebSocket** ❌ (not implemented):
- `server → client: alert.new` ❌
- `alert.resolved` ❌
- `separation.status.update` ❌
- `separation.regrouped` ❌

**Technologies** ✅ installed, ❌ not integrated:
- Python, Django, Django Channels, PostgreSQL + PostGIS (ST_Distance), WebSocket

**Dependencies** ❌ (none functional):
- Module 5 (locations) ❌ (no live tracking)
- Module 6 (route) ❌ (no routes)
- Module 11 (push notifications) ❌ (notifications app placeholder)

**Validation rules** ❌ (not implemented):
- Alert type in enum (separation_warning, high_separation, regrouped) ❌
- status in (active, resolved) ❌
- severity in (warning, high, info) ❌
- user is ride participant ❌ (no participant model)
- distance ≥ 0 ❌ (not calculated)

**Error handling** ❌ (not implemented):
- Algorithm errors logged, don't block location processing ❌ (no algorithm)
- missing route → skip deviation check ❌ (no deviation check)
- GPS unavailable → use last valid location, mark as stale ❌ (no location processing)
- disconnected participant → mark as connectivity issue ❌ (no participant tracking)

---

### Step 10 — Alert Generation ❌ **NOT IMPLEMENTED**

**When confirmation duration is met**:
- **Separation Warning**: rider > 500 m for 60 continuous seconds → alert generated ❌
- **High Separation Alert**: rider > 1,000 m for 30 continuous seconds → alert generated ❌
- **Regrouped**: separated rider returns within 300 m for 30 continuous seconds → alert auto-resolved ❌

**Notify Ride Leader + affected rider**, push notification. ❌
- **No alerts generated** ❌ (no detection algorithm)
- **No WebSocket broadcast** ❌ (no consumers)
- **No push notification** ❌ (notifications app placeholder)

**Step 10** is the execution step for the monitoring algorithm from Step 9. Since Step 9 is not implemented, Step 10 cannot execute. The alert generation logic exists only in technical specifications and SEPARATION_CONFIG, but no code runs this logic.

---

### Step 11 — Meeting Point Recommendation ❌ **NOT IMPLEMENTED**

**On separation**, backend queries Overpass for nearby POIs (fuel stations, restaurants, parking) around each separated participant's location. ❌
- **No Overpass API integration**: no code makes Overpass API calls
- **No POI discovery**: no candidate locations found

**For each candidate POI, OSRM calculates route + ETA** from each participant. ❌
- **No OSRM integration** (see Step 7)
- **No route calculations** from POIs to participants

**Ranking algorithm**: minimize max travel time (minimize worst-case reunite time), prefer POI with amenities. ❌
- **No ranking algorithm** implemented
- **No candidate ranking** code

**Top candidate sent to leader for approval**. ❌
- **No meeting point recommendation API** ❌
- **No leader approval flow** ❌

**Backend responsibilities** ❌ (not implemented):
- POI search (Overpass) ❌ (no Overpass API calls)
- route calculation (OSRM) ❌ (no OSRM integration)
- ranking algorithm ❌ (not implemented)
- recommendation storage ❌ (no MeetingPointRecommendation model)
- leader approval workflow ❌ (no API endpoints)
- regrouping detection integration ❌ (Module 7 not done)

**Frontend responsibilities** ❌ (not implemented):
- Candidate display ❌ (no data from backend)
- leader decision UI ❌ (no flow)
- map markers for candidates/approved point ❌ (no POIs)
- regrouped status indicator ❌ (no regrouping notifications)

**Database requirements** ❌ (no model):
- `meeting_point_recommendations` table ❌ (would have: ride_id, alert_id, name, lat, lng, type, address, rank_score, max_eta, status, approved_by, approved_at, expires_at)

**REST API** ❌ (no meeting point endpoints):
- `GET /api/v1/rides/{id}/meeting-points` ❌
- `POST /api/v1/meeting-points/{id}/approve` ❌
- `POST /api/v1/meeting-points/{id}/reject` ❌

**WebSocket** ❌ (not implemented):
- `server → client: meeting-point.recommended` ❌
- `meeting-point.approved` ❌
- `separation.regrouped` ❌ (Module 7 not done)

---

### Step 12 — Ride Event Management ❌ **NOT IMPLEMENTED**

**Participant creates event**: type, location, optional note, optional planned time. ❌
- **No event creation API**: events app is placeholder
- **No event type enum validation** (would need events model)

**Backend stores in `ride_events` table**, broadcasts via WebSocket to ride group. ❌
- **No RideEvent model** ❌ (no events table)
- **No WebSocket broadcast** ❌ (no consumers)

**All participants see event marker** on map and in event list. ❌
- **No event data** from backend
- **Map has markers** (conceptual) but no event markers

**REST API** ❌ (no event endpoints):
- `POST /api/v1/rides/{id}/events` ❌
- `GET /api/v1/rides/{id}/events` ❌
- `PATCH /api/v1/events/{id}` ❌

**WebSocket** ❌ (not implemented):
- `server → client: event.new` ❌
- `event.updated` ❌ (no event broadcasts)

**Frontend responsibilities** ❌ (not implemented):
- Event creation form ❌ (no backend API)
- event list ❌ (no endpoint)
- map markers ❌ (no event data)

**Database requirements** ❌ (no model):
- `ride_events` table ❌ (would have: ride_id, user_id, type, lat, lng, address, note, planned_time, status, created_at, completed_at)

**Validation rules** ❌ (not implemented):
- Event type in enum ❌
- user is active ride participant ❌ (no ride_participants)
- location valid ❌ (no validation without model)

---

### Step 13 — Emergency Reporting ❌ **NOT IMPLEMENTED**

**Participant reports emergency/breakdown**: type, description, location (auto or manual), severity. ❌
- **No emergency report API**: emergencies app is placeholder
- **No emergency type enum** or severity field validation in code

**Backend creates `emergency_reports` record** with `status = 'active'`, high priority. ❌
- **No EmergencyReport model** ❌ (no emergency_reports table)
- **No code to create emergency reports**

**Immediate WebSocket broadcast** to all ride participants + high-priority push notification. ❌
- **No WebSocket consumer** for emergencies
- **No push notification code** (notifications app placeholder)

**Ride Leader and participants can coordinate response**; status updated (acknowledged, resolved, false_alarm). ❌
- **No status lifecycle code** (no emergency report model)
- **No acknowledgment/resolution flow**

**REST API** ❌ (no emergency endpoints):
- `POST /api/v1/rides/{id}/emergencies` ❌
- `GET /api/v1/rides/{id}/emergencies` ❌
- `PATCH /api/v1/emergencies/{id}` ❌

**WebSocket** ❌ (not implemented):
- `server → client: emergency.new` (high priority) ❌
- `emergency.updated` ❌ (no emergency broadcasts)

**Frontend responsibilities** ❌ (not implemented):
- Emergency reporting UI (prominent, accessible) ❌ (no API to call)
- alert display ❌ (no emergencies from backend)
- status updates ❌ (no API)

**Database requirements** ❌ (no model):
- `emergency_reports` table ❌ (would have: ride_id, user_id, type, severity, description, lat, lng, status, created_at, acknowledged_at, resolved_at, resolved_by)

**Validation rules** ❌ (not implemented):
- Emergency type in enum ❌
- user is active ride participant ❌ (no ride_participants)
- severity in (low, medium, high, critical) ❌ (config in settings only)

---

### Step 14 — Ride Completion ❌ **NOT IMPLEMENTED**

**Leader ends ride**; `status='completed'`, `ended_at` set. ❌
- **No ride end flow**: rides app has no end logic
- **No status transition code**

**WebSocket broadcast ride ended**; location sharing stops; WebSocket groups closed. ❌
- **No WebSocket consumers** to broadcast
- **No groups to close**

**Participants can view ride summary** (duration, participants, events, alerts, route). ❌
- **No ride history API** (see Step 15)
- **No summary data** available

**Validation rules** ❌ (not implemented):
- Only leader can end ❌ (no rides to end)
- ride must be 'active' to end ❌ (no ride statuses)

**Error handling** ❌ (not implemented):
- End ride failure → retry ❌ (no flow)
- WebSocket close errors handled gracefully ❌ (no WebSocket)

---

### Step 15 — Ride History ❌ **NOT IMPLEMENTED**

**Participants view completed ride details**: duration, participants, events, alerts, route. ❌
- **No history API endpoint** ❌
- **No completed ride data** from backend

**Backend queries rides where status='completed'**; participant records preserved. ❌
- **No Ride model** ❌ (no rides table with status field)
- **No query logic** for completed rides

**REST API** ❌ (no history endpoints):
- `GET /api/v1/rides/history` ❌
- `GET /api/v1/rides/{id}` (completed detail) ❌

**WebSocket** ❌ (not implemented):
- No ride history WebSocket events

**Database requirements** ❌ (no history flow):
- `rides` (completed status) ❌ (no Ride model)
- `ride_history` or query mechanism ❌ (no completed ride queries)
- participant records preserved ❌ (no ride_participants model with historical data)

**Dependencies** ❌ (nothing functional):
- Module 4 (ride management) ❌ (no rides)
- Module 5/6/7/9/10 (historical data) ❌ (no data to archive)

---

# Workflow Summary

| Step | Functional | Key Blocking Issue |
|------|-----------|-------------------|
| 1 | ✅ **Yes** | None (accounts app complete) |
| 2 | ❌ No | rides app: no models/serializers/views/urls |
| 3 | ❌ No | invitations app: placeholder only |
| 4 | ❌ No | no invitation models or response flow |
| 5 | ❌ No | participants app: no models or lobby code |
| 6 | ❌ No | no ride start/end logic |
| 7 | ❌ No | routes app: no OSRM integration |
| 8 | ❌ No | GPS only in onboarding, no WebSocket tracking |
| 9 | ❌ No | monitoring algorithm not implemented |
| 10 | ❌ No | depends on Step 9 (not implemented) |
| 11 | ❌ No | no Overpass/OSRM integration |
| 12 | ❌ No | events app: placeholder only |
| 13 | ❌ No | emergencies app: placeholder only |
| 14 | ❌ No | no ride end flow |
| 15 | ❌ No | no history API or database |

**Only Step 1 (Authentication) is fully functional**. All other steps are documented but not implemented due to missing app code, models, serializers, views, URLs, and WebSocket consumers.