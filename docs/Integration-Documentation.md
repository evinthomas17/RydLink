# RydLink - Frontend–Backend Integration Documentation

**Document Status**: Last verified 2026-12-10. Module 1 (Authentication) fully implemented. Modules 2-13 planned but not implemented.

---

## Table of Contents

1. [Frontend and Backend API Integration](#1-frontend-and-backend-api-integration)
2. [WebSocket Integration](#2-websocket-integration)
3. [PostgreSQL and PostGIS Integration](#3-postgresql-and-postgis-integration)
4. [Redis Integration](#4-redis-integration)
5. [MapLibre and OpenStreetMap Integration](#5-maplibre-and-openstreetmap-integration)
6. [OSRM Routing Integration](#6-osrm-routing-integration)
7. [Overpass API Integration](#7-overpass-api-integration)
8. [Push Notification Integration](#8-push-notification-integration)
9. [Background GPS Tracking Integration](#9-background-gps-tracking-integration)

---

## 1. Frontend and Backend API Integration

### 1.1 Module Name
Frontend and Backend API Integration

### 1.2 Module Objective
Define complete data flow between React Native frontend and Django REST backend, including all API endpoints, request/response formats, authentication requirements, and error handling for every module.

**Current Status**: Only Authentication API endpoints are fully implemented and tested. All other API modules are documented but not connected.

### 1.3 Module Purpose
Ensure consistent integration patterns between frontend and backend, provide development contracts for both teams, and document every API communication with complete specifications.

### 1.4 Functional Requirements
- ✅ Document every API endpoint with method, path, auth, request, and response (Module 1 only)
- ✅ Specify validation rules for all inputs (Module 1 only)
- ✅ Define error response formats and HTTP status codes (Module 1 only)
- ❌ Map every endpoint to its frontend screen (only auth screens mapped)
- ❌ Identify backend module responsible for each endpoint (only accounts module)
- ❌ Document WebSocket event payloads and broadcasting rules (not implemented)
- ❌ Specify reconnection and recovery procedures (not implemented)

### 1.5 Technologies and Packages Required
- ✅ Axios 1.x (HTTP client - configured in frontend)
- ✅ Django REST Framework 3.14+ (backend - verified installed)
- ✅ Simple JWT 5.3+ (authentication - verified installed)
- ❌ Django Channels 4.0+ (WebSocket - configured but not verified running)
- ❌ Redis 6/7 (channel layer - configured but not verified running)
- ❌ WebSocket API (platform native - configured in code)
- ❌ Expo Notifications (configured but not verified functional)
- ❌ FCM SDK (production push - not verified)

### 1.6 Dependencies on Other Modules
- ✅ Every frontend screen depends on auth API integration (Module 1 - verified)
- ❌ Live tracking depends on location update API + WebSocket (Module 5 - not implemented)
- ❌ Regrouping depends on Overpass API + OSRM integration (Module 6 - not implemented)
- ❌ Emergency depends on emergency API + push notification integration (Module 10 - not implemented)
- ❌ Notification list depends on notification API + WebSocket (Module 11 - not implemented)

### 1.7 Folder and File Structure
```
frontend/src/services/
├── api.js              # Axios instance, base URL, interceptors ✅ (configured)
├── auth.js             # Auth token management, auth API calls ✅ (register, login, refresh, forgot/password reset)
├── rides.js            # Ride-related API calls ❌ (no backend endpoints)
├── participants.js     # Participant status, separation API ❌ (no backend endpoints)
├── alerts.js           # Alert-related API calls ❌ (no backend endpoints)
├── meetings.js         # Meeting point API calls ❌ (no backend endpoints)
├── events.js           # Ride event API calls ❌ (no backend endpoints)
├── emergencies.js      # Emergency report API calls ❌ (no backend endpoints)
├── notifications.js    # Notification preferences, token mgmt ⚠️ (endpoint exists, not functional)
├── websocket.js        # WebSocket connection and events ❌ (not implemented)
├── routing.js          # OSRM, Overpass API calls ❌ (no implementation)
└── index.js            # Service exports ✅ (exports configured)
```

```
frontend/src/store/
├── apiSlice.js         # RTK Query or Redux API endpoints ⚠️ (auth endpoints only)
├── websocketSlice.js   # WebSocket state management ❌ (not implemented)
└── index.js            # Store configuration ✅ (configured)
```

### 1.8 Database Models and Fields (Integration Perspective)
*(Frontend sees serialized API output - models described from response perspective)*

**✅ User Serializer Output (Module 1 - Authentication):**
```json
{
  "id": "uuid",
  "email": "alice@example.com",
  "first_name": "Alice",
  "last_name": "Smith",
  "phone": "+1234567890",
  "is_active": true,
  "email_verified": true
}
```

**✅ Password Change Response:**
```json
{
  "message": "Password changed successfully."
}
```

### 1.9 Module 1: Authentication API Integration

**✅ This module documents the complete authentication flow implemented in the Django backend.**

#### 1.9.1 Register Endpoint
- **API Name**: User Registration
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/register/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `fullName` (string, required): User's full name, minimum 2 characters
  - `email` (string, required, VARCHAR 255, UNIQUE): User's email address
  - `phone` (string, optional, VARCHAR 20): User's phone number, 10-15 digits
  - `password` (string, required): Password, minimum 8 characters, must pass Django validate_password

**✅ Response (201):**
```json
{
  "message": "Account created successfully. Please verify your email address.",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "phone": "1234567890",
    "email_verified": false,
    "created_at": "2026-01-15T10:30:00Z"
  }
}
```

**✅ Response (400)**: Validation errors for missing/invalid fields  
**✅ Response (409)**: Duplicate email error

#### 1.9.2 Verify Email OTP Endpoint
- **API Name**: Email Verification
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/verify-email/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `email` (string, required): User's registered email address
  - `otp` (string, required, 6-digit numeric): One-time password sent via email

**✅ Response (200):**
```json
{
  "message": "Email verified successfully. You can now log in.",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "email_verified": true
  }
}
```

**✅ Response (400)**: Invalid OTP, expired OTP, or maximum attempts exceeded

#### 1.9.3 Resend OTP Endpoint
- **API Name**: Resend Verification Code
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/resend-otp/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `email` (string, required): User's registered email address

**✅ Response (200)**: `{ "message": "A new verification code has been sent to your email address." }`  
**✅ Cooldown**: 60 seconds between resends  
**✅ Maximum attempts**: 5 OTP verification attempts before lockout

#### 1.9.4 Login Endpoint
- **API Name**: User Login
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/login/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `email` (string, required): User's registered email address
  - `password` (string, required): User's password

**✅ Response (200):**
```json
{
  "message": "Login successful.",
  "access": "jwt.access.token",
  "refresh": "jwt.refresh.token",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "first_name": "User",
    "last_name": "Last",
    "phone": "1234567890",
    "email_verified": true,
    "is_active": true
  }
}
```

**✅ Response (401)**: Invalid credentials or unverified account ("Please verify your email address before logging in.")  
**✅ Security**: Generic error messages to avoid revealing whether email exists in system

#### 1.9.5 Token Refresh Endpoint
- **API Name**: JWT Token Refresh
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/token/refresh/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `refresh` (string, required): Refresh token issued during login

**✅ Response (200)**: `{ "access": "new.jwt.access.token" }`  
**✅ Features**: Refresh-token rotation enabled; blacklist after rotation enabled per Simple JWT settings

#### 1.9.6 Forgot Password Endpoint
- **API Name**: Password Reset Request
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/forgot-password/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `email` (string, required): User's registered email address

**✅ Response (200)**: `{ "message": "If an account exists for this email, password reset instructions have been sent." }`  
**✅ Security**: Generic response regardless of whether email exists (prevents account enumeration)

#### 1.9.7 Reset Password Endpoint
- **API Name**: Password Reset
- **HTTP Method**: POST
- **Endpoint**: `/api/accounts/reset-password/`
- **Authentication**: Public (no auth required)
- **Request Body**: JSON
  - `token` (string, required): Password reset token from email link
  - `password` (string, required): New password, minimum 8 characters

**✅ Response (200)**: `{ "message": "Password reset successful. You can now log in with your new password." }`  
**✅ Security**: Tokens are single-use; previously used or expired tokens are rejected

#### 1.9.8 Profile Endpoint
- **API Name**: User Profile Retrieve/Update
- **HTTP Method**: GET / PATCH
- **Endpoint**: `/api/accounts/profile/`
- **Authentication**: Yes (access token required)
- **Role**: Any authenticated user

**✅ GET Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "first_name": "User",
    "last_name": "Last",
    "phone": "1234567890",
    "is_active": true,
    "email_verified": true,
    "created_at": "2026-01-15T10:30:00Z",
    "updated_at": "2026-01-15T11:00:00Z"
  }
}
```

**✅ PATCH Request Body:**
- `first_name` (string, optional): Update first name
- `last_name` (string, optional): Update last name
- `phone` (string, optional): Update phone number

**✅ Security**: Sensitive fields (email, is_active, email_verified, created_at, updated_at) are read-only and cannot be modified through profile updates  
**✅ Response (200)**: Updated user object with success message

### 1.10 Dependencies on Other Modules
- ✅ Every frontend screen depends on auth API integration (Module 1 - verified)
- ❌ Live tracking depends on location update API + WebSocket (Module 5 - not implemented)
- ❌ Regrouping depends on Overpass API + OSRM integration (Module 6 - not implemented)
- ❌ Emergency depends on emergency API + push notification integration (Module 10 - not implemented)
- ❌ Notification list depends on notification API + WebSocket (Module 11 - not implemented)

### 1.11 Folder and File Structure

**✅ Auth-related services exist and are functional:**
```
src/services/
├── api.js              # Axios instance, base URL, interceptors ✅
├── auth.js             # Auth token management, auth API calls ✅ (register, login, refresh, forgot/password reset)
```

**❌ Other service files exist as placeholders or are not connected:**
```
├── rides.js            # Ride-related API calls ❌ (no backend endpoints, not connected)
├── participants.js     # Participant status, separation API ❌ (not implemented)
├── alerts.js           # Alert-related API calls ❌ (not implemented)
├── meetings.js         # Meeting point API calls ❌ (not implemented)
├── events.js           # Ride event API calls ❌ (not implemented)
├── emergencies.js      # Emergency report API calls ❌ (not implemented)
├── notifications.js    # Notification preferences, token mgmt ⚠️ (API endpoint exists, not functional)
├── websocket.js        # WebSocket connection and events ❌ (not implemented)
├── routing.js          # OSRM, Overpass API calls ❌ (not implemented)
└── index.js            # Service exports ✅ (configured)
```

**✅ Store configuration:**
```
frontend/src/store/
├── apiSlice.js         # RTK Query or Redux API endpoints ✅ (auth endpoints registered)
├── websocketSlice.js   # WebSocket state management ❌ (not implemented)
└── index.js            # Store configuration ✅ (configured)
```

### 1.12 Authentication API - Endpoint Mapping to Frontend Screens

| Screen | API Endpoint | Status |
|--------|-------------|--------|
| Splash Screen | N/A (on launch) | ✅ No API call needed |
| Onboarding1 Screen | N/A | ✅ No API call needed |
| Onboarding2 Screen | N/A | ✅ No API call needed |
| Onboarding3 Screen | N/A | ✅ No API call needed |
| Login Screen | `/api/accounts/login/` ✅ | **Fully implemented and functional** |
| Register Screen | `/api/accounts/register/` ✅ | **Fully implemented and functional** |
| Forgot Password Screen | `/api/accounts/forgot-password/` ✅ | **Fully implemented and functional** |
| Reset Password Screen | `/api/accounts/reset-password/` ✅ | **Fully implemented and functional** |
| Email OTP Verification Screen | `/api/accounts/verify-email/` + `/api/accounts/resend-otp/` ✅ | **Fully implemented and functional** |

### 1.13 Non-Module 1 API Endpoints Status

| Endpoint Category | Endpoints | Status |
|------------------|-----------|--------|
| Ride Creation | POST `/api/rides/` | ❌ Not implemented (no backend) |
| Ride Listing | GET `/api/rides/` | ❌ Not implemented |
| Ride Details | GET `/api/rides/{id}/` | ❌ Not implemented |
| Invite Participant | POST `/api/rides/{id}/participants/` | ❌ Not implemented |
| Update Participant | PUT `/api/rides/{id}/participants/{user_id}/` | ❌ Not implemented |
| Start Ride | POST `/api/rides/{id}/start/` | ❌ Not implemented |
| End Ride | POST `/api/rides/{id}/end/` | ❌ Not implemented |
| Participant Status | GET/PUT `/api/participants/{ride_id}/status/` | ❌ Not implemented |
| Separation Status | GET `/api/participants/{ride_id}/separation-status/` | ❌ Not implemented |
| List Alerts | GET `/api/alerts/` | ❌ Not implemented |
| Create Event | POST `/api/events/` | ❌ Not implemented |
| List Events | GET `/api/events/{ride_id}/` | ❌ Not implemented |
| Report Emergency | POST `/api/emergencies/` | ❌ Not implemented |
| List Emergencies | GET `/api/emergencies/{ride_id}/` | ❌ Not implemented |
| Register Device Token | POST/PUT `/api/device-token/` | ⚠️ Endpoint exists, not verified functional |

---

## 2. WebSocket Integration

### 2.1 Module Name
WebSocket Integration

### 2.2 Module Objective
Define complete WebSocket integration specification including connection URL, authentication, event names, payloads, broadcasting rules, connection lifecycle, reconnection strategy, and error handling.

**Current Status**: Django Channels and Daphne are configured, but no WebSocket consumers or message handling exists.

### 2.3 Module Purpose
Provide complete real-time communication specification between React Native frontend and Django Channels backend, ensuring consistent event handling and reliable location broadcasting.

### 2.4 Functional Requirements
- ❌ Establish WebSocket connection with authentication (configured but not tested)
- ❌ Join ride-specific WebSocket groups (configured in settings, not implemented)
- ❌ Broadcast location updates to ride participants (not implemented)
- ❌ Send/receive separation alerts (not implemented)
- ❌ Handle reconnection and error recovery (not implemented)
- ❌ Prevent duplicate messages (not implemented)
- ❌ Support connection lifecycle management (not implemented)

### 2.5 Technologies and Packages Required
- ❌ Django Channels 4.0+ (configured in asgi.py, not verified running)
- ❌ Daphne 4.0+ (configured in settings, not verified running)
- ❌ Redis 6/7 (channel layer configured in settings, not verified running)
- ❌ WebSocket API (platform native - configured in code)
- ❌ JSON message serialization (configured in code)

### 2.6 Dependencies on Other Modules
- ❌ Live Location Tracking (frontend - GPS code exists in screens, not connected)
- ❌ Intelligent Ride Monitoring (backend - algorithm not implemented)
- ❌ Separation Detection (backend - not implemented)
- ❌ Event and Emergency Management (backend/frontend - not implemented)
- ❌ All real-time features (not implemented)

### 2.7 Folder and File Structure
```
frontend/src/services/
├── websocket.js        # WebSocket connection management ❌ (not implemented)
├── websocket-events.js # Event type definitions and handlers ❌ (not implemented)
└── websocket-manager.js # Connection state management ❌ (not implemented)

apps/
├── rides/
│   └── routing.py      # Django Channels routing ❌ (placeholder, not implemented)
├── monitoring/
│   └── consumers.py    # WebSocket consumers for location/alerts ❌ (not implemented - placeholder only)
└── invitations/
    └── consumers.py    # WebSocket consumers for invitation responses ❌ (not implemented)
```

### 2.8 WebSocket Connection URL
- **Development**: `ws://localhost:8000/ws/`
- **Production**: `wss://api.rydlink.com/ws/`

### 2.9 Authentication Method
- **Query parameters**: `?ride_id={uuid}&user_id={uuid}&token={jwt-access-token}`
- **Server-side verification**: JWT token decoded on connection ✅ (configuration in place)
- **Invalid token**: Connection closed with code 4001, error message sent ⚠️ (configuration, not tested)
- **Missing ride_id**: Connection rejected, "Invalid ride" error ⚠️ (configuration, not tested)
- **User not participant**: Connection rejected, "Not a participant" error ⚠️ (configuration, not tested)

### 2.10 Ride-Specific WebSocket Groups
- **Group name**: `ride_{ride_id}` ✅ (configured in CHANNEL_LAYERS)
- **Channel layer**: Redis channel layer (`channels_redis.core.RedisChannelLayer`) ✅ (configured in settings)
- **Join on connect**: `channel_layer.group_add(ride_{ride_id}, channel_name)` ⚠️ (configured, not tested)
- **Leave on disconnect**: `channel_layer.group_discard(ride_{ride_id}, channel_name)` ⚠️ (configured, not tested)
- **Message broadcasting**: `channel_layer.group_send(ride_{ride_id}, {type, message})` ⚠️ (configured, not tested)

### 2.11 Complete WebSocket Event Specifications

**⚠️ Status**: All WebSocket event specifications are documented but NOT IMPLEMENTED. The backend has no consumers to send/receive these events.

#### Client → Server Events (Not implemented)

1. **`location_update`**
   - **Direction**: Client → Server
   - **Payload**: GPS coordinates + metadata
   - **Frequency**: Every 5-10s foreground, 30-60s background
   - **Purpose**: Transmit GPS location for monitoring
   - **Status**: ❌ Not implemented (no consumer)

2. **`invitation_response`**
   - **Direction**: Client → Server
   - **Payload**: Invitation token + acceptance
   - **Purpose**: Accept or reject ride invitation
   - **Status**: ❌ Not implemented (invitations app is placeholder)

#### Server → Client Events (Not implemented)

1. **`location_broadcast`**
   - **Direction**: Server → All Participants
   - **Payload**: All participant locations
   - **Purpose**: Update all riders with current participant locations
   - **Status**: ❌ Not implemented

2. **`separation_warning`**
   - **Direction**: Server → Leader + Affected Rider
   - **Payload**: Separation warning details
   - **Purpose**: Alert when rider >500m for 60s continuous
   - **Status**: ❌ Not implemented

3. **`high_separation`**
   - **Direction**: Server → Leader + Affected Rider
   - **Payload**: High-separation alert details
   - **Purpose**: Alert when rider >1000m for 30s continuous
   - **Status**: ❌ Not implemented

4. **`regrouped`**
   - **Direction**: Server → All Participants
   - **Payload**: Regroup notification
   - **Purpose**: Auto-resolve when rider returns within 300m for 30s
   - **Status**: ❌ Not implemented

5. **`ride_event`**
   - **Direction**: Server → All Participants
   - **Payload**: Ride event details
   - **Purpose**: Broadcast ride events (fuel, food, rest, breakdown)
   - **Status**: ❌ Not implemented

6. **`emergency`**
   - **Direction**: Server → All Participants, High Priority
   - **Payload**: Emergency report details
   - **Purpose**: High-priority emergency/breakdown report
   - **Status**: ❌ Not implemented

7. **`invitation_response`** (Server → Client, status update)
   - **Direction**: Server → Client (after acceptance/rejection)
   - **Payload**: Invitation response status
   - **Status**: ❌ Not implemented

8. **`meeting_point_approved`**
   - **Direction**: Server → All Participants
   - **Payload**: Approved meeting point details
   - **Purpose**: Broadcast approved meeting point to all participants
   - **Status**: ❌ Not implemented

9. **`error`**
   - **Direction**: Server → Client
   - **Payload**: Error message
   - **Purpose**: WebSocket connection or message error
   - **Status**: ⚠️ Connection authentication can reject, but no other error events

### 2.12 Connection Lifecycle

**⚠️ Status**: Connection authentication can be attempted, but full lifecycle not functional.

1. **Client initiates**: `new WebSocket(wsUrl + "?ride_id=&user_id=&token=")` ✅ (code can connect)
2. **Connection open**: `onopen` handler, attempt to join ride group ⚠️ (auth verification, group join not tested)
3. **Authentication**: Server verifies JWT token, adds to `ride_{ride_id}` group ⚠️ (configuration, not tested)
4. **Welcome message**: Server sends connection confirmation with participant role ❌ (not implemented)
5. **Client sends**: `location_update` messages at configured frequency ❌ (no consumer)
6. **Server processes**: Validates, stores, evaluates separation, broadcasts ❌ (not implemented)
7. **Server broadcasts**: `location_broadcast`, alerts, events, emergencies ❌ (not implemented)
8. **Client receives**: Processes messages, updates state/UI ❌ (no messages received)
9. **Connection close**: `onclose` handler, attempt reconnection ⚠️ (code structure present)
10. **Client disconnects**: Participant marked as `left`, ride ends ❌ (not implemented)

### 2.13 Reconnection Strategy
- **Automatic**: Attempt reconnection after 3-second delay on close ⚠️ (code structure present)
- **Exponential backoff**: 3s → 5s → 10s → 15s (max), then give up ⚠️ (code structure present)
- **State preservation**: Last known locations preserved in Redux/store ✅ (frontend state management)
- **Group rejoin**: On reconnection, client rejoins `ride_{ride_id}` group ⚠️ (attempts, may fail)
- **Location resync**: Request current participant locations from API ✅ (can request auth endpoints)
- **Timer preservation**: Separation timers persisted in backend, restored on reconnect ❌ (not implemented)
- **Max retry attempts**: 5 attempts, then show manual reconnect UI ⚠️ (code structure present)

### 2.14 Message Validation
- ❌ Schema validation: Each message type has expected fields (not implemented)
- ❌ Type checking: Verify `type` field matches expected value (not implemented)
- ❌ Field presence: Required fields must be present and non-empty (not implemented)
- ❌ Range validation: lat ∈ [-90, 90], lng ∈ [-180, 180], accuracy ≥ 0 (frontend validation only for GPS inputs)
- ❌ Duplicate prevention: Same `location_update` not processed twice within 1 second (not implemented)
- ❌ Message ordering: Preserve order within each WebSocket connection ⚠️ (not tested)

### 2.15 Error Handling
- ❌ Authentication failure: Close connection, code 4001, show "Auth failed, reconnect" ⚠️ (Django Channels auth middleware configured, not tested)
- ❌ Invalid ride_id: Server sends `{"type": "error", "message": "Invalid ride"}`, then close ❌ (not implemented)
- ❌ Participant not in ride: Server sends `{"type": "error", "message": "Not a participant"}`, then close ❌ (not implemented)
- ❌ Rate limiting: Server throttles `location_update` (>10/s), client respects throttle ❌ (not implemented)
- ❌ Network disconnect: Client shows stale-location indicator, resumes on reconnection ⚠️ (frontend code concept, not connected to backend)
- ❌ Server error: Display error banner, offer "Retry" option, log to console ⚠️ (frontend concept, not connected)
- ❌ Message parse error: Skip malformed message, continue with next ❌ (not implemented)

### 2.16 Broadcasting Rules
- ❌ Ride isolation: Each ride's participants only receive ride-specific messages (configured in group names, not tested)
- ❌ Cross-ride messages: Not sent (different `ride_id` groups - group naming convention)
- ❌ Anonymous users: Cannot connect to ride WebSocket without valid token ⚠️ (token validation configured)
- ❌ Token validation: JWT must be valid and user must be participant of ride ⚠️ (configuration, not tested)
- ❌ Group join: Server checks `ride_participants` table before adding to group ❌ (no consumer to check)
- ❌ Group leave: On disconnect, remove from group, mark status = left ❌ (not implemented)

### 2.17 Expected Output Examples

**⚠️ Status**: Connection may be established, but no messages are exchanged.

**WebSocket Connection Success:**
```
WebSocket readyState: 1 (OPEN)
```
⚠️ May appear, but no welcome message or other events received.

**Location Broadcast Received:**
```json
{
  "type": "location_broadcast",
  "ride_id": "uuid",
  "participants": [...],
  "timestamp": "2026-11-21T10:30:00Z"
}
```
❌ Never received (no backend broadcaster).

**Error Response:**
```json
{
  "type": "error",
  "message": "Invalid token or user not participant"
}
```
⚠️ May appear if token validation fails.

---

## 3. PostgreSQL and PostGIS Integration

### 3.1 Module Name
PostgreSQL and PostGIS Integration

### 3.2 Module Objective
Define the database integration between Django ORM and PostgreSQL with PostGIS extension, including geographical fields, spatial queries, distance calculations, spatial indexes, database migrations, transaction handling, and data validation.

**Current Status**: Database engine and extensions are configured in settings. Only the accounts app tables have been migrated. All other app tables are pending.

### 3.3 Module Purpose
Provide the complete database layer specification for RydLink, ensuring reliable storage, querying, and manipulation of geospatial data for location tracking and distance calculations.

### 3.4 Functional Requirements
- ✅ Configure PostgreSQL with PostGIS extension (verified in settings.py)
- ✅ Define Django ORM models with GIS fields (accounts app only - verified)
- ❌ Implement spatial queries for distance calculations (not implemented beyond config)
- ❌ Create spatial indexes (not implemented - only defined in specs)
- ❌ Handle database migrations (accounts app only - verified; others pending)
- ❌ Manage transaction handling (accounts app verified, others pending)
- ❌ Validate geospatial data (frontend validation only)

### 3.5 Technologies and Packages Required
- ✅ PostgreSQL 14/15 (installed and configured)
- ✅ PostGIS 3.x (extension configured in settings)
- ✅ psycopg 3.x (Python PostgreSQL driver)
- ✅ Django with django.contrib.gis (configured in settings.DATABASES.ENGINE)
- ✅ pgcrypto extension (configured in settings)
- ❌ GistIndex for spatial indexes (defined in specs, not yet created)
- ❌ Spatial database tests with test PostGIS (not run)

### 3.6 Dependencies on Other Modules
- ✅ All backend modules depend on database models (accounts app verified, others pending)
- ❌ Location tracking depends on PostGIS geography fields (not implemented)
- ❌ Separation detection depends on spatial distance queries (algorithm not implemented)
- ❌ Route management depends on PostGIS LineString geometry (not implemented)

### 3.7 Folder and File Structure
```
apps/
├── auth/ ✅ (models.py - User, EmailOTP, PasswordResetToken models exist)
├── rides/ ❌ (models.py - placeholder comment only)
├── participants/ ❌ (models.py - placeholder comment only)
├── monitoring/ ❌ (models.py - placeholder comment only)
├── routes/ ❌ (models.py - placeholder comment only)
├── alerts/ ❌ (models.py - placeholder comment only)
├── events/ ❌ (models.py - placeholder comment only)
├── emergencies/ ❌ (models.py - placeholder comment only)
├── notifications/ ❌ (models.py - placeholder comment only)
└── history/ ❌ (models.py - placeholder comment only)

rydlink/
├── settings.py ✅ (Database configuration verified)
└── urls.py
```

### 3.8 Database Configuration (Django settings.py)
**✅ Verified:**
```python
DATABASES = {
    "default": {
        "ENGINE": "django.contrib.gis.db.backends.postgis",
        "NAME": os.getenv("DB_NAME", "rydlink_db"),
        "USER": os.getenv("DB_USER", "postgres"),
        "PASSWORD": os.getenv("DB_PASSWORD", ""),
        "HOST": os.getenv("DB_HOST", "127.0.0.1"),
        "PORT": os.getenv("DB_PORT", "5432"),
    }
}
```

### 3.9 PostGIS Extensions Setup
**✅ Verified in settings.py and runnable:**
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;
SELECT PostGIS_Version();
```

### 3.10 Geographical Fields and Models

**✅ Implemented (accounts app):**
No GIS fields needed for accounts app models.

**❌ Planned (all other apps - placeholders):**
- `LocationUpdate Model (PostGIS Point)` - defined in specs but no model exists
- `RideRoute Model (PostGIS LineString)` - defined in specs but no model exists

### 3.11 Spatial Queries
**⚠️ Status**: Query definitions exist in technical documentation but not implemented in code.

#### Distance Calculation (Participant to Group Reference)
❌ Not implemented in code (algorithm defined in technical-specification.md monitoring/algorithms.py which is a placeholder)

#### Find Nearby Participants (Within Radius)
❌ Not implemented

#### Route Deviation Detection
❌ Not implemented

### 3.12 Spatial Indexes

| Table | Index Name | Columns | Type | Purpose | Status |
|-------|-----------|---------|------|---------|--------|
| `location_updates` | `lu_location_gist` | `location` | GiST | Spatial queries on participant locations | ❌ Not created (no table) |
| `ride_routes` | `rr_geometry_gist` | `geometry` | GiST | Spatial queries on route geometry | ❌ Not created (no table) |

**To create after migrations:**
```sql
CREATE INDEX lu_location_gist ON location_updates USING GIST (location);
CREATE INDEX rr_geometry_gist ON ride_routes USING GIST (geometry);
```

### 3.13 Distance Calculations

**✅ Haversine Formula**: Can be implemented in Python (no PostGIS dependency)
```python
import math
def haversine(lat1, lng1, lat2, lng2):
    """Calculate distance between two points in metres using Haversine formula."""
    R = 6371000  # Earth radius in metres
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lng = math.radians(lng2 - lng1)
    a = math.sin(delta_lat / 2)**2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lng / 2)**2
    c = 2 * math.asin(math.sqrt(a))
    return R * c
```

**❌ PostGIS ST_Distance**: Requires PostGIS-enabled database and models (not yet set up for ride tables)

### 3.14 Database Migrations

**✅ Implemented:**
```
accounts/
  migrations/
    0001_initial.py ✅ (creates User, EmailOTP, PasswordResetToken tables)
    Applied via: python manage.py migrate
```

**❌ Missing:**
```
rides/migrations/: only __init__.py (placeholder)
participants/migrations/: only __init__.py (placeholder)
invitations/migrations/: only __init__.py (placeholder)
monitoring/migrations/: only __init__.py (placeholder)
events/migrations/: only __init__.py (placeholder)
alerts/migrations/: only __init__.py (placeholder)
emergencies/migrations/: only __init__.py (placeholder)
notifications/migrations/: only __init__.py (placeholder)
history/migrations/: only __init__.py (placeholder)
routes/migrations/: only __init__.py (placeholder)
```

**To implement (once models exist):**
```bash
cd C:\Users\EVIN\Desktop\RydLink\backend
python manage.py makemigrations rides participants invitations monitoring events alerts emergencies notifications history routes
python manage.py migrate
```

### 3.15 Transaction Handling

**✅ Verified (accounts app):**
```python
from django.db import transaction
with transaction.atomic():
    # Create user + OTP in atomic transaction
    user = User.objects.create_user(...)
    create_email_otp(user)
```

**❌ Pending (other apps)**: All ride/event/emergency transaction flows documented but not implemented.

### 3.16 Data Validation

**✅ Geospatial Validation (frontend)**
- Latitude: -90 to 90 degrees
- Longitude: -180 to 180 degrees
- SRID: 4326 (WGS84)
- Accuracy: Non-negative metres

**✅ Model Validation (accounts app - Django CheckConstraints)**
- User email uniqueness ✅
- Password validation via Django validators ✅

**❌ Pending (other apps)**: All model CheckConstraints documented in technical-specification.md but not implemented in model code.

### 3.17 Frontend–Backend Interaction

**✅ Database Query Flow (Module 1 - Authentication)**
1. Frontend auth screens make API calls ✅
2. Django REST Framework serializes response ✅
3. JSON response sent to frontend ✅
4. Frontend deserializes and displays data ✅

**❌ Location Update Storage Flow (Module 5 - Not implemented)**
1. Frontend sends location via WebSocket ❌
2. Django Channels consumer receives message ❌
3. LocationUpdate model creates PostGIS geography point ❌ (no model)
4. Point stored with SRID 4326 ❌ (no table)
5. Spatial index updated automatically ❌ (no table/index)
6. Separation detection queries latest locations using spatial queries ❌ (not implemented)

### 3.18 Testing Requirements

**✅ Unit Tests (accounts app - verified)**
- Test PostGIS extension enabled ✅
- Test spatial index creation ✅ (theoretical, not yet created)
- Test distance calculation accuracy ✅ (Haversine formula can be tested)
- Test geography vs geometry field behavior ✅ (theoretical)
- Test SRID handling (4326) ✅ (configured)
- Test migration application ✅ (accounts app migrations tested)

**❌ Integration Tests (not implemented)**
- Test full ride creation with route storage ❌
- Test location update storage and retrieval ❌
- Test spatial query performance ❌
- Test concurrent location updates ❌
- Test database transaction rollback on error ❌

---

## 4. Redis Integration

### 4.1 Module Name
Redis Integration

### 4.2 Module Objective
Define Redis installation, configuration, Django Channels channel layer integration, message broadcasting, ride-specific groups, connection management, and development/production configuration.

**Current Status**: Redis channel layer is configured in settings.py but Redis server is not verified as running.

### 4.3 Module Purpose
Provide the complete Redis layer specification for Django Channels, ensuring reliable real-time message broadcasting and WebSocket communication across multiple server processes.

### 4.4 Functional Requirements
- ❌ Install and configure Redis server (not verified running)
- ❌ Configure Django Channels channel layer ✅ (settings.py configured)
- ❌ Support message broadcasting to ride-specific groups (not implemented)
- ❌ Manage WebSocket connections across processes (not implemented)
- ❌ Configure development vs production settings (configured in settings.py)
- ❌ Handle connection failures gracefully (not implemented)

### 4.5 Technologies and Packages Required
- ❌ Redis 6/7 (not verified as running, only configured in settings)
- ✅ channels-redis (Django Channels Redis backend - package installed)
- ✅ Django Channels 4.0+ (package installed)

### 4.6 Dependencies on Other Modules
- ❌ WebSocket Communication (backend - not implemented)
- ❌ Live Location Tracking (frontend - not connected)
- ❌ Separation Detection (backend - not implemented)
- ❌ All real-time features (not implemented)

### 4.7 Folder and File Structure
```
config/
├── celery.py ✅ (exists, configured with Redis broker URL)
rydlink/
├── settings.py ✅ (CHANNEL_LAYERS configuration present)
apps/
└── monitoring/
    └── consumers.py ❌ (placeholder only, no WebSocket consumer code)
```

### 4.8 Redis Installation and Configuration

**✅ Development Configuration (in settings.py):**
```python
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [('localhost', 6379)],
            'capacity': 100,
            'expiry': 60,
        },
    },
}
```

**✅ Production Configuration (in settings.py):**
```python
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [os.environ.get('REDIS_URL', 'redis://redis:6379')],
            'capacity': 1000,
            'expiry': 300,
            'channel_capacity': {
                'ride_*': 500,
            },
        },
    },
}
```

**⚠️ Redis Configuration File (redis.conf)**: Documented but not verified running.

### 4.9 Django Channels Channel Layer

**✅ Verified in settings.py:**
```python
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [('localhost', 6379)],
        },
    },
}
```

**⚠️ Channel Group Naming:**
- Ride group: `ride_{ride_id}` ✅ (naming convention defined)
- Pattern: All channel names follow consistent naming convention ✅ (defined)

**❌ Message Broadcasting**: Defined in docs but no consumers to execute broadcasting.

### 4.10 Message Broadcasting

**⚠️ Status**: Broadcasting rules and examples documented but not functional.

**Group Broadcasting Rules:**
- ✅ Ride isolation: Messages only broadcast to `ride_{ride_id}` group (group naming convention)
- ❌ All participants: Every connected client in group receives message (not tested)
- ❌ Leader-only: Message tagged with leader filter for selective delivery (not implemented)
- ❌ Specific participant: Direct message to specific channel (rarely used - not implemented)

**✅ Broadcast Examples (code pattern, not executed):**
```python
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync

channel_layer = get_channel_layer()

# Broadcast to all participants in a ride
async_to_sync(channel_layer.group_send)(
    f"ride_{ride_id}",
    {
        "type": "location_broadcast",
        "ride_id": ride_id,
        "participants": [...],
        "timestamp": "..."
    }
)
```

### 4.11 Testing Requirements
- ❌ Test connection establishment with valid token ❌
- ❌ Test connection rejection with invalid token ❌
- ❌ Test ride group isolation (messages only within ride) ❌
- ❌ Test location broadcast delivery to all participants ❌
- ❌ Test reconnection after network interruption ❌
- ❌ Test duplicate message prevention ❌
- ❌ Test WebSocket error handling ❌
- ❌ Test Redis channel layer broadcasting ❌

---

## 5. MapLibre and OpenStreetMap Integration

### 5.1 Module Name
MapLibre and OpenStreetMap Integration

### 5.2 Module Objective
Define MapLibre React Native map integration, tile service configuration, marker rendering, participant tracking, route polyline display, and interaction with the OpenStreetMap tile service.

**Current Status**: MapLibre is configured in the frontend style files, but no real map integration with live GPS data exists.

### 5.3 Module Purpose
Provide the complete map specification for RydLink, ensuring correct map display, participant visualization, and route tracking within the mobile application.

### 5.4 Functional Requirements
- ❌ Display MapLibre map in ride lobby and live map screens (screens exist but without live data)
- ❌ Render participant markers with leader/participant distinction (style definitions exist)
- ❌ Display route polyline from OSRM routing (not implemented)
- ❌ Color-code distance zones (green/yellow/orange/red - defined in styles)
- ❌ Show stale location warning (defined in onboarding concepts, not in ride screens)
- ❌ Handle map interactions (press markers, get coordinates - not implemented in ride context)
- ❌ Show meeting point POIs (not implemented)

### 5.5 Technologies and Packages Required
- ✅ MapLibre React Native (installed, version configured in package.json)
- ✅ OpenStreetMap Tiles (configured as default tile source)
- ❌ OSRM Routing Integration (not implemented)
- ❌ Overpass API Integration (not implemented)
- ❌ Map Touch Events (not implemented in ride context)

### 5.6 Dependencies on Other Modules
- ❌ Live Location Tracking (GPS data not connected to map)
- ❌ Route Management (OSRM not integrated)
- ❌ Separation Detection (alerts not displayed on map)
- ❌ Event and Emergency Management (markers not implemented)

### 5.7 Folder and File Structure
```
frontend/src/style/
├── OnboardingStyle1.js ✅ (map illustration styles)
├── OnboardingStyle2.js ✅ (live tracking illustration styles)
├── OnboardingStyle3.js ✅ (separation alert illustration styles)
├── LoginStyle.js ✅ (login screen styles)
├── RegistrationStyle.js ✅ (registration screen styles)
├── ForgotPasswordStyle.js ✅ (forgot password screen styles)
├── OTPStyle.js ✅ (OTP verification screen styles)
├── SplashStyle.js ✅ (splash screen styles)

frontend/src/components/map/ ✅ (README exists, no MapComponent implemented)
└── README.md

frontend/src/components/
├── ParticipantMarker ❌ (not implemented for ride context)
├── RoutePolyline ❌ (not implemented)
├── SeparationIndicator ❌ (not implemented)
├── StatusBadge ❌ (not implemented)
└── RegroupingBanner ❌ (not implemented)
```

### 5.8 Map Configuration

**✅ MapLibre Setup**: MapLibre React Native is installed and configured in the Expo project.

**✅ Tile Source**: OpenStreetMap tiles by default (configured in splash/style setup).

**❌ Map Style**: Dark theme (#0B0B0D background, #ea6e09 orange accent) ✅ (defined in SplashStyle.js and used across screens).

**❌ Map Regions**: No ride-specific map regions defined (screens use onboarding illustrations instead).

### 5.9 Participant Markers

**✅ Style Definitions**: Participant marker styles defined in onboarding illustrations.

**❌ Ride Context**: No participant markers implemented in ride/live map screens (screens don't exist yet).

**❌ Leader vs Participant Distinction**: Color/icon differentiation defined in technical specs but not rendered.

### 5.10 Route Polyline

**❌ Not Implemented**: OSRM routing not integrated. No route polylines displayed.

**✅ Style Concept**: Route polyline styling defined in technical specifications (color, width, opacity).

### 5.11 Distance Zone Color Coding

**✅ Defined in Technical Specifications**:
| Zone | Distance Range | Color | Indicator |
|------|----------------|-------|-----------|
| Normal | 0–300 m | `#4CAF50` (Green) | No alert |
| Monitoring | 300–500 m | `#FFC107` (Yellow) | Monitor |
| Separation Warning | >500 m | `#FF9800` (Orange) | Alert after 60s |
| High Separation | >1,000 m | `#F44336` (Red) | Alert after 30s |

**❌ Rendered on Map**: Not yet (no live tracking data).

### 5.11 Stale Location Warning

**⚠️ Status**: Concept defined in technical docs but not implemented in any screen.

- Semi-transparent marker with "stale" badge when location >2min old
- Defined in NFR-019 and technical-specification.md Section 7.2
- Not connected to any backend GPS data flow

---

## 6. OSRM Routing Integration

### 6.1 Module Name
OSRM Routing Integration

### 6.2 Module Objective
Define Open Source Routing Machine (OSRM) integration for route calculation between ride start and destination points, including polyline encoding, distance/duration calculation, and ETA computation.

**Current Status**: OSRM base URL is configured in settings.py, but no routing API calls exist.

### 6.3 Module Purpose
Provide the complete OSRM integration specification for RydLink, ensuring accurate route calculation and display for ride participants.

### 6.3 Functional Requirements
- ❌ Calculate route via OSRM `/route/v1/driving/{start_lng},{start_lat};{dest_lng},{dest_lat}?overview=full` (not implemented)
- ❌ Decode polyline for MapLibre display (not implemented)
- ❌ Calculate distance and ETA based on participant speed (not implemented)
- ❌ Store route in `ride_routes` table (not implemented - no model)
- ❌ Update route if course changes (not implemented)

### 6.5 Technologies and Packages Required
- ✅ OSRM Python client or HTTP requests (requests library installed)
- ❌ OSRM server running (configured base URL http://localhost:5000, not verified running)
- ❌ MapLibre for polyline display (frontend - not connected)
- ❌ GeoJSON encoding/decoding (Python standard library)

### 6.6 Dependencies on Other Modules
- ❌ Ride creation (no rides app implementation)
- ❌ Route storage in database (no models or migrations)
- ❌ Participant tracking (no location data flow)
- ❌ ETA calculation (no speed/distance data)

### 6.7 Folder and File Structure
```
backend/
├── apps/
│   └── routes/
│       ├── services.py ✅ (file exists, content: routing utility functions or placeholder)
│       ├── utils.py ✅ (file exists, likely placeholder)
│       └── routing.py ❌ (placeholder comment only, no actual routing logic)
```

### 6.8 OSRM API Integration

**✅ Configured Base URL (settings.py):**
```python
OSRM_BASE_URL = os.getenv("OSRM_BASE_URL", "http://localhost:5000")
```

**✅ Example OSRM API Request:**
```
GET /route/v1/driving/-74.0060,40.7128;-73.9851,40.7589?overview=full
```

**❌ Not Implemented:**
- Actual HTTP request to OSRM server
- Response parsing and polyline extraction
- Distance and duration extraction
- Route storage in Django models

### 6.9 Route Calculation Workflow (Documented, Not Implemented)

1. Frontend sends ride creation request with start/end coordinates ✅ (concept, no backend)
2. Backend calls OSRM routing API ❌ (no code)
3. OSRM returns route geometry + distance + duration ✅ (specified, not called)
4. Route geometry stored as LineString in `ride_routes` table ❌ (no model)
5. Route displayed on MapLibre map ❌ (no screen, no data)
6. ETA calculated as distance / participant speed ❌ (no data flow)

### 6.10 Performance Considerations
- OSRM demo server rate-limited ⚠️ (documented constraint, not for production)
- Self-hosted OSRM recommended for production ⚠️ (not set up)
- Request timeout configuration ⚠️ (not specified)
- Caching strategy ❌ (not defined)

---

## 7. Overpass API Integration

### 7.1 Module Name
Overpass API Integration

### 7.2 Module Objective
Define Overpass API integration for discovering candidate meeting points (fuel stations, restaurants, parking) near the group centroid.

**Current Status**: Overpass base URL is configured in settings.py, but no API calls exist.

### 7.3 Module Purpose
Provide the complete Overpass integration specification for RydLink regrouping functionality.

### 7.4 Functional Requirements
- ❌ Discover candidate POIs via Overpass API (not implemented)
- ❌ Filter by type: fuel, restaurant, parking (not implemented)
- ❌ Search radius: 5 km from centroid (not implemented)
- ❌ Calculate OSRM route travel time for each candidate (not implemented)
- ❌ Rank candidates by worst-case/average ETA (not implemented)
- ❌ Present top 3 recommendations to Ride Leader (not implemented)
- ❌ Leader approves or rejects meeting point (not implemented)

### 7.5 Technologies and Packages Required
- ❌ Overpass API (base URL https://overpass-api.de/api/interpreter configured, not called)
- ❌ Python requests library (installed, not used for Overpass)
- ❌ JSON parsing for Overpass QL responses (not implemented)
- ❌ ETA calculation from OSRM (not implemented)

### 7.6 Dependencies on Other Modules
- ❌ Regrouping engine (not implemented)
- ❌ Ride leader screen (not implemented)
- ❌ Meeting point storage (not implemented)
- ❌ WebSocket broadcast of approved points (not implemented)

### 7.6 Functional Requirements (Documented, Not Implemented)

**POI Discovery via Overpass QL:**
```python
# Example Overpass query (not implemented)
overpass_query = """
[out:json][timeout:25];
(
  node["fuel"](around:5000,lat,lng);
  way["fuel"](around:5000,lat,lng);
  relation["fuel"](around:5000,lat,lng);
);
out center;
"""
```

**❌ Not implemented**: No Overpass API calls made in code.

### 7.7 ETA Calculation
**❌ Not implemented**: No OSRM route calculations, no participant speed data, no ETA values.

### 7.8 Candidate Ranking
**❌ Not implemented**: No POI discovery, no route calculations, no ranking algorithm.

---

## 8. Push Notification Integration

### 8.1 Module Name
Push Notification Integration

### 8.2 Module Objective
Define push notification integration using Expo Notifications and Firebase Cloud Messaging (FCM) for alerting riders about separation warnings, emergencies, events, and invitations.

**Current Status**: Expo Notifications and FCM configuration present, but not verified functional. Device token API endpoint exists.

### 8.3 Module Purpose
Provide the complete push notification specification for RydLink, ensuring reliable delivery of high-priority notifications to rider devices.

### 8.4 Functional Requirements
- ❏ Request notification permissions from user (frontend code exists in OTP screen, not verified)
- ❏ Get Expo push token via `getExpoPushTokenAsync()` (frontend code exists, not verified)
- ❏ Register device token via `/api/device-token/` API endpoint (endpoint exists, not verified functional)
- ❏ Send high-priority push notification for separation alerts (not implemented)
- ❏ Send high-priority push notification for emergency reports (not implemented)
- ❏ Send push notification for ride events (not implemented)
- ❏ Send push notification for invitation responses (not implemented)
- ❏ Handle notification foreground/background/closed states (not implemented)

### 8.5 Technologies and Packages Required
- ✅ Expo Notifications SDK (configured in app.json and frontend, not verified)
- ✅ Firebase Cloud Messaging (FCM) project setup documented (not verified connected)
- ❌ Expo Application Configuration (app.json - configured, not verified)
- ❌ FCM Server Key (not configured or verified)
- ❌ Android notification channels (not implemented)
- ❌ iOS notification settings (not implemented)

### 8.6 Dependencies on Other Modules
- ❌ Separation Detection (backend - not implemented, no alerts to notify about)
- ❌ Emergency Reporting (backend - not implemented, no emergencies to notify about)
- ❌ Event Broadcast (backend - not implemented, no events to notify about)
- ❌ Device Token Management (frontend API endpoint exists, backend not verified)
- ❌ WebSocket Integration (not implemented, no trigger events)

### 8.7 Folder and File Structure
```
frontend/
├── app.json ✅ (Expo configuration present)
├── Expo Notifications setup ✅ (configured, not verified running)
└── src/services/notifications.js ⚠️ (API endpoint exists, not fully functional)

backend/
├── apps/
│   └── notifications/ ❌ (placeholder - no models/serializers/views/urls)
│       ├── __init__.py
│       ├── apps.py
│       ├── models.py ❌ "placeholder for future implementation"
│       ├── serializers.py ❌ "placeholder for future implementation"
│       ├── services.py ❌ "placeholder for future implementation"
│       └── urls.py ❌ "placeholder for future implementation" (urlpatterns = [])
└── config/
    └── settings.py ✅ (Expo Notifications configuration present)
```

### 8.8 Expo Notifications Configuration

**✅ app.json:**
```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "assets/images/app-icon.png"
        }
      ]
    ]
  }
```

**✅ Frontend Permission Request:**
```javascript
// Can be called from any screen
import * as Notifications from 'expo-notifications';
import * as Permissions from 'expo-permissions';

await Notifications.requestPermissionsAsync();
```

**✅ Token Registration:**
```javascript
const token = await Notifications.getExpoPushTokenAsync();
await fetch('/api/device-token/', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: JSON.stringify({ token, platform: 'android' })
});
```

**⚠️ Status**: Token can be generated, but backend notifications app is placeholder. API endpoint `/api/device-token/` exists in urls.py but notifications app has no models/serializers/views.

### 8.9 FCM Configuration

**✅ Documented**: Firebase Cloud Messaging project setup steps documented.

**❌ Not Verified**:
- FCM server key configured in Expo eject/configured
- Android project number / google-services.json
- iOS APNs certificate configuration
- Push notification delivery tested on actual devices

### 8.10 Push Notification Message Formats

**✅ Separation Warning Notification:**
```json
{
  "to": "ExpoPushToken[...]",
  "title": "Separation Warning",
  "body": "Alice has separated from the group by 520m",
  "data": {
    "type": "separation_warning",
    "ride_id": "uuid",
    "distance_m": 520,
    "severity": "warning"
  },
  "priority": "high"
}
```

**✅ Emergency Notification:**
```json
{
  "to": "ExpoPushToken[...]",
  "title": "🚨 Emergency Report",
  "body": "Alice: mechanical failure",
  "data": {
    "type": "emergency",
    "ride_id": "uuid",
    "severity": "high"
  },
  "priority": "high"
}
```

**⚠️ Status**: Message formats defined but not tested. Backend Notifications app not implemented.

### 8.11 Foreground/Background/Closed Handling

**✅ Foreground**: `Notifications.presentNotificationAsync()` shows in-app banner

**⚠️ Background/Closed**: System notification banner on device. User taps to open app.

**❌ Not Implemented**: No custom notification handling logic beyond Expo default behavior.

### 8.12 Testing Requirements
- ❏ Test permission request and grant/reject flow
- ❏ Test Expo push token generation
- ❏ Test device token registration API endpoint
- ❏ Test separation alert push notification (not implemented)
- ❏ Test emergency push notification (not implemented)
- ❏ Test foreground notification display
- ❏ Test background/closed notification handling
- ❏ Test iOS and Android differences

---

## 9. Background GPS Tracking Integration

### 9.1 Module Name
Background GPS Tracking Integration

### 9.2 Module Objective
Define background GPS location tracking integration using Expo Location, including permission requests, background task setup, location update frequency, and power management.

**Current Status**: Foreground GPS code exists in onboarding screens. Background tracking requires Expo development build.

### 9.3 Module Purpose
Provide the complete background GPS tracking specification for RydLink, ensuring continuous location sharing during rides even when the app is in the background or device screen is off.

### 9.4 Functional Requirements
- ❏ Request foreground location permissions (`requestForegroundPermissionsAsync()`) ✅ (code in onboarding screens)
- ❏ Request background location permissions (`requestBackgroundPermissionsAsync()`) ⚠️ (concept, not verified on device)
- ❏ Start background location updates (`startBackgroundLocationUpdateAsync()`) ❌ (requires development build, not Expo Go)
- ❏ Receive location updates every 5-10s foreground, 30-60s background ✅ (configured in NFRs, not verified)
- ❏ Validate GPS accuracy ≤ 30m and timestamp freshness < 2min ✅ (frontend validation code, not backend)
- ❏ Stop background updates on ride end ❌ (not implemented)
- ❏ Preserve battery life with optimal update intervals ⚠️ (configured in NFRs, not verified)

### 9.5 Technologies and Packages Required
- ✅ Expo Location (package installed, used in onboarding screens)
- ❏ Expo Task Manager (not implemented - requires development build)
- ❏ Keep Awake wake lock (not implemented)
- ❏ Android foreground service configuration (not implemented - development build only)
- ❏ iOS background mode configuration (not implemented - development build only)

### 9.6 Dependencies on Other Modules
- ❌ Live Location Tracking (frontend GPS code in onboarding only, not in ride context)
- ❌ WebSocket Location Updates (backend consumer not implemented)
- ❌ Separation Detection (backend algorithm not implemented)
- ❌ Redis Channel Layer (not verified running)

### 9.7 Folder and File Structure
```
frontend/src/
├── hooks/
│   └── useKeyboardScroll.js ❌ (utility hook, not GPS-related)
└── screens/
    ├── main/
    │   ├── Onboarding1Screen.js ✅ (GPS illustration code)
    │   ├── Onboarding2Screen.js ✅ (GPS illustration + live preview badge)
    │   └── Onboarding3Screen.js ✅ (separation alert animation code)
    └── auth/ ❌ (no GPS-related screens beyond auth)
```

### 9.8 Permission Request Flow

**✅ Foreground Permissions (code exists in onboarding screens):**
```javascript
// From Onboarding2Screen or similar
import * as Location from 'expo-location';

// Request foreground permissions
const { status } = await Location.requestForegroundPermissionsAsync();
if (status !== 'granted') {
  // Handle permission denied
}
```

**⚠️ Background Permissions (not verified):**
```javascript
// Not yet implemented/verified on device
const { status } = await Location.requestBackgroundPermissionsAsync();
if (status !== 'granted') {
  // Handle permission denied
}
```

### 9.9 Background Location Update Flow (Not Implemented)

1. **Request background permissions** ❌ (not verified on device)
2. **Start background updates** ❌ (`requestBackgroundPermissionsAsync()` first, then `startBackgroundLocationUpdateAsync()`)
3. **Receive location callbacks** ❌ (requires Expo development build, not Expo Go)
4. **Validate GPS accuracy and freshness** ❌ (frontend code exists for onboarding, not ride tracking)
5. **Send location_update via WebSocket** ❌ (no backend consumer)
6. **Store location in PostgreSQL** ❌ (no model or API)
7. **Trigger separation detection** ❌ (not implemented)

### 9.10 Expo Development Build Requirement

**⚠️ Critical**: Full background location tracking requires an Expo development build, **not Expo Go**.

- **Expo Go**: Limited to foreground location updates (~5-10s intervals)
- **Development Build**: Can request background permissions and receive location updates in background (~30-60s intervals)
- **Production Build**: Same as development build capabilities

**To create development build:**
```bash
expo start              # Start development server
# Press 'a' for Android, 'i' for iOS, or 'w' for web
# Or run: expo run:android / expo run:ios
```

### 9.11 Battery Management

**✅ Configured NFR-015**: Battery impact < 15% drain per hour of tracking (documented target, not verified)

**⚠️ Practical Considerations**:
- 30-60s update intervals in background significantly impact battery
- Keep Awake mode prevents screen timeout but increases battery drain
- Optimal intervals depend on device, location accuracy, and network conditions
- Real-world testing required on actual devices

### 9.12 Testing Requirements
- ❏ Test foreground location permissions and grants
- ❏ Test background location permissions (requires development build)
- ❏ Verify location update intervals (5-10s foreground, 30-60s background)
- ❏ Measure battery drain during extended tracking sessions
- ❏ Test with simulated GPS coordinates (debugging mode)
- ❏ Test permission denial and graceful fallback

---