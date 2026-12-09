# Section 12: Intelligent Monitoring and Recommendation Algorithms

**Last verified**: 2026-12-10

**Implementation Status**: Algorithms are fully documented in pseudocode and configuration, but **NO algorithm code exists** in the codebase. The monitoring engine, separation detection, timer management, and regrouping logic are all placeholder-only.

---

## 12.1 Group Separation Detection ❌ **Not Implemented**

**Logic** (documented but not coded):
- **Reference**: group centroid (average of all participant locations) OR distance from leader ✅ (concept only)
- **GPS validation**: accept readings with accuracy ≤ 30 m; ignore inaccurate readings ✅ (SEPARATION_CONFIG in settings.py) ❌ (not enforced in code)
- **Location freshness**: participant location must be < 2 minutes old ✅ (SEPARATION_CONFIG, 2 minutes) ❌ (not validated without consumer)
- **Do not classify disconnected participant as separated solely because updates stopped** ✅ (documented design) ❌ (no participant tracking to test this)
- **Distance calculation**: Haversine formula or PostGIS `ST_Distance` in metres ✅ (formula documented, not called)
- **Group reference position**: geographic centroid of active participants; handles distributed groups ✅ (algorithm defined in technical-specification.md) ❌ (not integrated into any view)

**Prototype thresholds** (configurable, documented) ✅:
| Condition | Distance | Confirmation Duration | System Behaviour |
|-----------|----------|----------------------|------------------|
| Normal | 0–300 m | — | No separation alert |
| Monitoring | 300–500 m | — | Monitor rider's movement |
| Separation Warning | > 500 m | 60 seconds | Generate a separation warning |
| High Separation | > 1,000 m | 30 seconds | Generate a high-separation alert |
| Regrouped | Within 300 m | 30 seconds | Automatically resolve the separation alert |

✅ All threshold values configured in `SEPARATION_CONFIG` in `settings.py`
❌ **No code integrates these configuration values** into any separation detection logic

**Pseudocode** (✅ documented, ❌ not implemented):
- `detect_separation(participants, group_ref, config)` function documented
- Full separation detection logic with zone transitions, timer management, and alert generation
- ❌ **No Python function exists** with this name or similar in the codebase
- ❌ **No monitoring engine** that calls this function periodically

**Remarks**: The complete separation detection algorithm is detailed in pseudocode, but **zero lines of separation detection code exist** in the codebase. The SEPARATION_CONFIG values in settings.py are configured but completely ignored by any running code.

---

## 12.2 Timer Management ❌ **Not Implemented**

**Confirmation timer** starts when rider crosses into a new distance zone ❌
- ✅ Timer management logic documented in pseudocode (section-12.2)
- ❌ No timer management code in any backend module

**Timer pauses/resets when rider returns below the relevant threshold** ❌
- ✅ Pause/reset logic documented
- ❌ No code implements timer pausing/resetting

**Duplicate alert prevention** ❌
- ✅ After generating an alert, reset timer to prevent repeated alerts for same event ✅ (documented)
- ❌ No code prevents duplicate alerts (no alerts generated at all)

**Timer state persisted in `ride_participants.separation_timer_started_at`** ❌
- ✅ Timer state field documented
- ❌ No `ride_participants` model exists (participants app placeholder)
- ❌ No timer state persistence code

**Remarks**: Timer management is entirely documented in the algorithm specs, but **no timer code exists** in the codebase. The `ride_participants` model (needed for timer persistence) is absent.

---

## 12.3 Automatic Regrouping Detection ❌ **Not Implemented**

**When separated rider returns within 300 m of group, start regrouping confirmation timer** ❌
- ✅ Regrouping design documented
- ❌ No code detects regrouping conditions

**If rider remains within 300 m continuously for 30 seconds, auto-resolve active separation alert** ❌
- ✅ Auto-resolve design documented
- ❌ No auto-resolve implementation

**Update rider's `separation_status` to `normal`** ❌
- ✅ Status update design documented
- ❌ No status update code

**Send `separation.regrouped` notification via WebSocket to all participants** ❌
- ✅ WebSocket message format documented (section-10)
- ❌ No WebSocket broadcaster, no regrouping notifications sent

**Reset detection timers after resolution** ❌
- ✅ Timer reset design documented
- ❌ No timer reset code

**Remarks**: Automatic regrouping detection is entirely speculative. No code exists to detect when a separated rider returns within range, auto-resolve alerts, or broadcast regrouping notifications.

---

## 12.4 Alert Management ❌ **Not Implemented**

**Alert Types** (documented with trigger conditions) ✅:
| Alert Type | Severity | Trigger Condition |
|------------|----------|-------------------|
| `separation_warning` | warning | Rider > 500 m from group for 60 continuous seconds |
| `high_separation` | high | Rider > 1,000 m from group for 30 continuous seconds |
| `regrouped` | info | Rider within 300 m of group for 30 continuous seconds |

✅ All alert types and severity levels documented
❌ **No alerts generated anywhere** (no detection algorithm, no timer management)

**Alert Fields** (documented) ✅:
| Field | Description |
|-------|-------------|
| `alert_id` | Unique identifier (UUID) |
| `ride_id` | Associated ride |
| `user_id` | Affected participant |
| `type` | Alert type |
| `severity` | Alert severity |
| `detected_distance` | Distance from group at detection (metres) |
| `detection_timestamp` | When alert was generated |
| `resolution_timestamp` | When alert was resolved (for `regrouped`) |
| `message` | Human-readable alert message |

✅ All alert fields documented
❌ **No alert records created** (no RideAlert model, no alert storage)

**Alert Distribution** (documented) ✅:
- **Separation Warning**: Ride Leader + affected rider receive WebSocket + push notification
- **High Separation Alert**: Ride Leader + affected rider receive high-priority WebSocket + push notification
- **Regrouped**: All ride participants receive `separation.regrouped` WebSocket notification

✅ Alert distribution design documented
❌ **No alerts distributed** (no WebSocket consumers, no alerts to distribute)

**Remarks**: Complete alert management system is documented, but **zero alerts exist** in the system. No RideAlert model, no WebSocket broadcast, no push notification triggers.

---

## 12.5 Integration with Architecture ❌ **Not Connected**

```
React Native (Expo Location)
    ↓ GPS coordinates (5–10s foreground, 30–60s background)
WebSocket → Django Channels → Monitoring Engine
    ↓ GPS validation (accuracy ≤ 30 m, timestamp freshness < 2 min)
    ↓ Group reference calculation (centroid of active participants)
    ↓ Distance calculation (Haversine/PostGIS ST_Distance)
    ↓ Threshold evaluation (configurable: 300/500/1000 m)
    ↓ Confirmation timer management (60s/30s)
    ↓ Alert creation → WebSocket broadcast
    ↓ Frontend: separation status indicator on map
```

**Responsibility boundaries** (documented) ✅:
- GPS collection → Frontend (Expo Location)
- Location transmission → Frontend/Backend WebSocket
- Separation calculation → Backend Monitoring Engine
- Alert delivery → Backend + Frontend
- Regrouping detection → Backend Monitoring Engine

✅ Responsibility boundaries clearly documented
❌ **No code follows these boundaries** (no GPS collection in ride context, no WebSocket location updates, no monitoring engine, no alert generation)

**Remarks**: The complete algorithm-to-architecture mapping is documented, but **no component in the chain is functional**. From GPS collection through to frontend alert display, every step is unimplemented.

---

## 12.7 Configuration ✅ **Configured, Not Used**

All thresholds are configurable via application settings (not hardcoded) ✅ (SEPARATION_CONFIG in settings.py):

| Parameter | Default Value | Configurable |
|-----------|--------------|--------------|
| `normal_distance_m` | 300 | Yes |
| `monitoring_distance_m` | 500 | Yes |
| `separation_warning_distance_m` | 500 | Yes |
| `separation_warning_confirmation_s` | 60 | Yes |
| `high_separation_distance_m` | 1000 | Yes |
| `high_separation_confirmation_s` | 30 | Yes |
| `gps_accuracy_threshold_m` | 30 | Yes |
| `location_freshness_minutes` | 2 | Yes |
| `regrouping_distance_m` | 300 | Yes |
| `regrouping_confirmation_s` | 30 | Yes |

✅ **All thresholds are configurable** through Django settings
✅ **Default values match approved project configuration**
❌ **No code reads or uses these configuration values** for separation detection

**Note**: These are initial configurable project values. The system shall allow future adjustments through configuration rather than hardcoding thresholds throughout the application.

**Remarks**: The configuration exists and is properly structured in settings.py, which is the **only verified functional aspect** of the entire algorithm system. All threshold values are set correctly, but **no backend code references SEPARATION_CONFIG** to perform separation detection.

---

## 12.8 Summary: Algorithms Status

| Algorithm Component | Documentation Status | Code Status | Integration Status |
|-------------------|---------------------|-------------|-------------------|
| Separation detection algorithm | ✅ Full pseudocode | ❌ Not implemented | ❌ Not connected |
| GPS validation (accuracy/freshness) | ✅ Config in settings | ⚠️ Config only, not enforced | ❌ Not connected to ride code |
| Timer management | ✅ Full logic | ❌ Not implemented | ❌ No ride_participants model |
| Automatic regrouping | ✅ Full design | ❌ Not implemented | ❌ No detection code |
| Alert types (3 types) | ✅ Full definition | ❌ Not implemented | ❌ No RideAlert model |
| Alert distribution | ✅ Full design | ❌ Not implemented | ❌ No WebSocket broadcaster |
| Group reference calculation | ✅ Algorithm defined | ❌ Not called | ❌ No integration |
| Timer persistence | ✅ Field design | ❌ No ride_participants model | ❌ Absent |

**Key Finding**: The **only verified functional aspect** of the algorithm system is the `SEPARATION_CONFIG` dictionary in `backend/config/settings.py`, which contains all threshold values correctly configured. **Every other component**—pseudocode, timer management, alert generation, WebSocket broadcast, model integration—is **not implemented**. The algorithms exist as design documents and configuration, but **no code runs these algorithms**.

---

## 12.9 Configuration Reference

```python
# From backend/config/settings.py - SEPARATION_CONFIG
SEPARATION_CONFIG = {
    'normal_distance_m': 300,        # metres
    'monitoring_distance_m': 500,    # metres
    'separation_warning_distance_m': 500,  # metres
    'separation_warning_confirmation_s': 60,  # seconds
    'high_separation_distance_m': 1000,   # metres
    'high_separation_confirmation_s': 30,   # seconds
    'gps_accuracy_threshold_m': 30,       # metres
    'location_freshness_minutes': 2,      # minutes
    'regrouping_distance_m': 300,         # metres
    'regrouping_confirmation_s': 30,      # seconds
}
```

**Status**: ✅ Config verified and correct ❌ No backend code uses these values for their intended purpose.