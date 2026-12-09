# Section 10: WebSocket and Real-Time Communication Design

**Last verified**: 2026-12-10

**Implementation Status**: Django Channels + Daphne + Redis channel layer are configured, but **NO WebSocket consumers exist**. All message formats, connection flows, and broadcasting rules are documented but not functional.

---

## 10.1 Architecture

```mermaid
sequenceDiagram
    participant C as Client (Expo)
    participant D as Daphne (ASGI)
    participant R as Redis Channel Layer
    participant W as Django Consumer
    participant O as Other Consumer

    %% Connection - Can be initiated but not verified functional
    C->>D: WSS connect ?token=JWT&ride_id={ride_id}
    D->>W: Attempt authentication + ride membership validation
    W->>R: Group add ride_{ride_id} (if authorized)
    R-->>W: Channel join confirmed
    W-->>C: connection.established (⚠️ may not arrive - no consumer)
    
    %% Location update - Documented but not functional
    C->>W: location.update {ride_id, lat, lng, accuracy, speed, heading, recorded_at}
    W->>R: group_send ride_{ride_id} {type: "location.broadcast", payload: ...}
    R-->>W: Message delivered to group
    W-->>C: location.broadcast (⚠️ never received - no broadcaster)
    
    %% Note: All arrows above represent documented design, not verified functional code
```

**ASGI**: Django Channels + Daphne ✅ (configured, daphne in requirements and ASGI config)

**Channel layer**: Redis (`channels_redis.core.RedisChannelLayer`) ✅ (configured in settings.py) ⚠️ Redis server not verified running

**Connection URL**: `wss://api.rydlink.com/ws/rides/{ride_id}/` ✅ (URL defined in architecture) ⚠️ Not tested with real data

**Authentication**: JWT passed as query param `?token=<access_token>` or in header ✅ (Simple JWT configured) ⚠️ Only verified for accounts app endpoints, not WebSocket connections

**Status**: ❌ **Not Functional** - No Django Channels consumers exist to handle WebSocket connections, authentication, or message broadcasting.

---

## 10.2 Connection Flow (Documented, Not Verified)

1. **Client opens WebSocket** to `wss://api.rydlink.com/ws/rides/{ride_id}/?token=<jwt>`
   - ✅ Code can initiate connection
   - ❌ No verified successful connection with ride data

2. **Consumer validates JWT** and verifies user is active member of ride
   - ✅ JWT validation logic exists (Simple JWT)
   - ❌ No consumer to perform the validation on WebSocket connect

3. **If authorized**: joins channel group `ride_{ride_id}`, sends `connection.established`
   - ✅ Channel group naming convention defined (`ride_{ride_id}`)
   - ❌ No consumer to join groups or send welcome message

4. **If unauthorized**: closes with code 4003
   - ✅ Close code 4003 documented for unauthorized access
   - ❌ No consumer to close connections or validate authorization

**Remarks**: The connection flow is entirely documented in technical specifications, but **no Django Channels consumer code exists** in any app to implement steps 2-4.

---

## 10.3 Message Formats (Documented, Not Functional)

All messages are JSON with `type` and `payload` fields. ✅ (format documented, not implemented)

### Client → Server Messages (Documented, Not Sent)

**Location update**:
```json
{
  "type": "location.update",
  "payload": {
    "ride_id": "660e8400-...",
    "lat": 40.7128,
    "lng": -74.0060,
    "accuracy": 5.0,
    "speed": 12.5,
    "heading": 90.0,
    "recorded_at": "2024-02-15T08:05:00Z"
  }
}
```
- ✅ Message format documented
- ❌ Never sent from frontend in ride context (no WebSocket consumer, no ride tracking flow)

**Heartbeat/ping**:
```json
{
  "type": "ping",
  "payload": {}
}
```
- ✅ Heartbeat format documented
- ❌ Not implemented (no periodic ping from frontend, no pong from backend)

---

### Server → Client Messages (Documented, Not Received)

**Connection established**:
```json
{
  "type": "connection.established",
  "payload": { "ride_id": "...", "user_id": "...", "role": "leader" }
}
```
- ✅ Message format documented
- ❌ **Never received** (no consumer to send this message)

**Location broadcast**:
```json
{
  "type": "location.broadcast",
  "payload": {
    "user_id": "550e8400-...",
    "user_name": "Alice Smith",
    "lat": 40.7128,
    "lng": -74.0060,
    "accuracy": 5.0,
    "speed": 12.5,
    "recorded_at": "2024-02-15T08:05:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never received** (no WebSocket broadcaster, no location tracking)

**Separation Warning**:
```json
{
  "type": "separation.warning",
  "payload": {
    "alert_id": "...",
    "type": "separation_warning",
    "severity": "warning",
    "user_id": "...",
    "user_name": "...",
    "detected_distance": 550.0,
    "message": "Rider has separated from the group (550m)",
    "location": { "lat": 40.7128, "lng": -74.0060 },
    "created_at": "2024-02-15T08:10:00Z"
  }
}
```
- ✅ Message format documented in specs
- ❌ **Never sent** (no separation detection algorithm, no alert generation)

**High Separation Alert**:
```json
{
  "type": "separation.high",
  "payload": {
    "alert_id": "...",
    "type": "high_separation",
    "severity": "high",
    "user_id": "...",
    "user_name": "...",
    "detected_distance": 1200.0,
    "message": "High separation alert: Rider 1200m from group",
    "location": { "lat": 40.7128, "lng": -74.0060 },
    "created_at": "2024-02-15T08:10:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no high-separation detection)

**Regrouping Notification**:
```json
{
  "type": "separation.regrouped",
  "payload": {
    "alert_id": "...",
    "type": "regrouped",
    "user_id": "...",
    "user_name": "...",
    "detected_distance": 200.0,
    "message": "Rider has regrouped with the group (200m)",
    "location": { "lat": 40.7128, "lng": -74.0060 },
    "resolved_at": "2024-02-15T08:15:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no automatic regrouping detection)

**Monitoring State Update**:
```json
{
  "type": "separation.status.update",
  "payload": {
    "user_id": "...",
    "separation_status": "monitoring",
    "detected_distance": 400.0,
    "message": "Rider is being monitored (400m from group)"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no periodic monitoring evaluation)

**Meeting point recommendation**:
```json
{
  "type": "meeting-point.recommended",
  "payload": {
    "recommendation_id": "...",
    "name": "Shell Gas Station",
    "type": "fuel",
    "lat": 40.7200,
    "lng": -74.0100,
    "max_eta_s": 600,
    "status": "pending",
    "expires_at": "2024-02-15T08:20:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no Overpass/OSRM integration, no regrouping engine)

**Meeting point approved**:
```json
{
  "type": "meeting-point.approved",
  "payload": {
    "recommendation_id": "...",
    "approved_by": "...",
    "approved_at": "2024-02-15T08:12:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no leader approval flow)

**Ride event**:
```json
{
  "type": "event.new",
  "payload": {
    "event_id": "...",
    "type": "fuel_stop",
    "user_id": "...",
    "user_name": "Bob Jones",
    "location": { "lat": 40.7200, "lng": -74.0100 },
    "note": "Refueling",
    "created_at": "2024-02-15T08:15:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no events app, no WebSocket broadcast for events)

**Emergency**:
```json
{
  "type": "emergency.new",
  "payload": {
    "emergency_id": "...",
    "type": "breakdown",
    "severity": "high",
    "user_id": "...",
    "user_name": "Carol White",
    "location": { "lat": 40.7200, "lng": -74.0100 },
    "description": "Flat tire",
    "created_at": "2024-02-15T08:20:00Z"
  }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no emergencies app, no emergency broadcast)

**Ride started/ended**:
```json
{
  "type": "ride.started",
  "payload": { "ride_id": "...", "started_at": "..." }
}
{
  "type": "ride.ended",
  "payload": { "ride_id": "...", "ended_at": "..." }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no ride start/end flow)

**Participant joined/left**:
```json
{
  "type": "participant.joined",
  "payload": { "user_id": "...", "user_name": "...", "role": "participant" }
}
{
  "type": "participant.left",
  "payload": { "user_id": "...", "user_name": "..." }
}
```
- ✅ Message format documented
- ❌ **Never sent** (no participant management flow)

**Error**:
```json
{
  "type": "error",
  "payload": { "code": "invalid_location", "message": "..." }
}
```
- ✅ Message format documented
- ⚠️ **May appear** if token validation fails (Django Channels auth middleware configured), but no other error messages handled

**Remarks**: All message formats are documented in the technical specifications, but **zero messages are sent or received** through the WebSocket layer. No consumers exist to publish or subscribe to any of these message types.

---

## 10.4 Unauthorized Access Prevention (Configured, Not Tested)

1. **JWT validated on every WebSocket connect** ✅ (Django Channels `AuthMiddlewareStack` + custom middleware configured in routing)
   - ✅ Simple JWT authentication class available
   - ❌ No consumer to use it for WebSocket connections

2. **User must be an active `ride_participants` record** for the target ride_id
   - ✅ Status field concept defined in technical specs
   - ❌ No `ride_participants` model exists to check

3. **Channel group name is `ride_{ride_id}`** ✅ (naming convention defined in CHANNEL_LAYERS config)
   - ✅ Group name pattern documented
   - ❌ No consumer to join/leave groups

4. **Invalid/expired token → connection closed with code 4003** ✅ (documented)
   - ✅ Close code 4003 available in Django Channels
   - ❌ No consumer to close connections with this code

5. **Message validation: `ride_id` in payload must match connected ride group** ✅ (documented)
   - ✅ Validation concept documented
   - ❌ No consumer to validate message payloads

**Remarks**: All unauthorized access prevention rules are configured in architecture documentation, but **no code implements any of these checks** for WebSocket connections.

---

## 10.5 Reconnection Handling (Documented, Not Connected)

- **Client detects disconnect** (WebSocket `onclose` event) ✅ (React Native WebSocket API available)
- **Exponential backoff reconnect** (1s, 2s, 4s, 8s, max 30s) ⚠️ (code structure may exist, not verified with backend)
- **On reconnect**: re-authenticate, rejoin ride group, request latest locations via REST ⚠️ (would work if WebSocket were functional)
- **Server marks disconnected** ❌ (no consumer to track connection state)
- **After 5 min no update → participant shown as stale/offline** ❌ (no location staleness tracking in ride context)

**Remarks**: Reconnection handling is documented for the ideal case, but **the WebSocket connection is not established** in the ride context, so reconnection logic cannot be verified.

---

## 10.6 Disconnect Handling (Documented, Not Implemented)

- **Consumer `disconnect` → leaves channel group `ride_{ride_id}`** ❌ (no consumers exist)
- **Server broadcasts `participant.left`** to remaining members ❌ (no broadcaster)
- **Location updates from disconnected user stop** ❌ (no location tracking flow)
- **Last known location retained with timestamp** ❌ (no location cache or staleness tracking)

**Remarks**: Disconnect handling is entirely documented but **no consumer code exists** to handle disconnections, leave groups, or broadcast participant-left messages.

---

## 10.7 Summary: Configured vs Implemented

| Feature | Configured | Implemented | Verified Functional |
|---------|-----------|-------------|-------------------|
| Django Channels ✅ | ✅ (asgi.py, routing.py exists) | ❌ | ❌ (no consumers) |
| Daphne ASGI server ✅ | ✅ (in requirements, ASGI config) | ✅ (process can start) | ❌ (no consumers to serve) |
| Redis Channel Layer ✅ | ✅ (settings.py CHANNEL_LAYERS) | ⚠️ | ❌ (Redis server not verified running) |
| WebSocket Authentication ✅ | ✅ (JWT query param defined) | ❌ | ❌ (no consumer validation) |
| Channel Groups `ride_{ride_id}` ✅ | ✅ (naming convention in docs) | ❌ | ❌ (no code to use groups) |
| Client → Server: location.update ❌ | ❌ (not implemented) | ❌ | ❌ (no consumer) |
| Server → Client: location.broadcast ❌ | ❌ (not implemented) | ❌ | ❌ (no broadcaster) |
| Server → Client: separation.warning ❌ | ❌ (not implemented) | ❌ | ❌ (no algorithm) |
| Server → Client: separation.high ❌ | ❌ (not implemented) | ❌ | ❌ (no algorithm) |
| Server → Client: separation.regrouped ❌ | ❌ (not implemented) | ❌ | ❌ (no regrouping detection) |
| Server → Client: event.new ❌ | ❌ (not implemented) | ❌ | ❌ (no events app) |
| Server → Client: emergency.new ❌ | ❌ (not implemented) | ❌ | ❌ (no emergencies app) |
| Server → Client: ride.started/ended ❌ | ❌ (not implemented) | ❌ | ❌ (no ride flow) |
| Client reconnection ⚠️ | ⚠️ (code structure) | ❌ | ❌ (no WebSocket to reconnect) |

**Bottom Line**: The WebSocket and real-time communication architecture is **fully designed** with all message formats, connection flows, and error handling documented. However, **not a single WebSocket message is sent or received** in the current implementation. All Django Channels infrastructure is configured (asgi.py, routing, channel layer settings), but **no consumers exist** in any app to handle connections, validate authentication, or broadcast messages.

The only verified WebSocket-related functionality is the Django Channels setup itself (the server can start with Daphne), but without consumers, the WebSocket layer provides no value for ride tracking, separation detection, or any real-time features.