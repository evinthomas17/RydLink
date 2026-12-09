# Section 2: Requirement Analysis

## 2.1 Functional Requirements

| ID | Requirement | Module | Priority | Status |
|----|-------------|--------|----------|--------|
| FR-001 | User shall register with email, password, and phone number. | 1 | High | **Implemented** ✅ |
| FR-002 | User shall log in and receive JWT access + refresh tokens. | 1 | High | **Implemented** ✅ |
| FR-003 | User shall view and update profile (name, phone, profile picture, emergency contact). | 1 | Medium | **Implemented** ✅ (profile view/update) |
| FR-004 | User shall change password and reset via email. | 1 | Medium | **Implemented** ✅ (forgot/password reset flow) |
| FR-005 | Authenticated user shall create a ride (name, start, destination, departure time, ride type). | 2 | High | ❌ Not implemented |
| FR-006 | Ride creator shall be automatically assigned as Ride Leader. | 2 | High | ❌ Not implemented |
| FR-007 | Ride Leader shall invite registered users by username/email. | 2, 3 | High | ⚠️ Partially implemented (frontend Register/Onboarding, no backend) |
| FR-008 | System shall generate unique invitation code per ride. | 3 | High | ❌ Not implemented |
| FR-009 | Invited user shall accept or reject invitation. | 3 | High | ❌ Not implemented |
| FR-010 | Ride Leader shall view and manage participants (approve, remove). | 4 | High | ❌ Not implemented |
| FR-011 | Participant shall view ride details and participant list in lobby. | 4 | High | ❌ Not implemented |
| FR-012 | Ride Leader shall start and end the ride. | 4, 13 | High | ❌ Not implemented |
| FR-013 | App shall acquire GPS coordinates (latitude, longitude, accuracy, timestamp). | 5 | High | ❌ Not implemented (frontend GPS code exists in onboarding, not in ride tracking) |
| FR-014 | App shall transmit location updates to backend via WebSocket. | 5 | High | ❌ Not implemented |
| FR-015 | Backend shall broadcast location updates to ride participants via WebSocket. | 5 | High | ❌ Not implemented |
| FR-016 | Map shall display all participants as markers with ride status. | 5 | High | ❌ Not implemented |
| FR-017 | System shall calculate route (polyline, distance, ETA) between start and destination via OSRM. | 6 | High | ❌ Not implemented |
| FR-018 | Route shall be displayed on map as polyline. | 6 | High | ❌ Not implemented |
| FR-019 | System shall detect group separation using configurable distance thresholds with confirmation duration. | 7 | High | ❌ Not implemented |
| FR-020 | System shall detect route deviation based on distance-from-route threshold. | 7 | High | ❌ Not implemented |
| FR-021 | System shall detect unusual stationary activity (speed < threshold, duration). | 7 | High | ❌ Not implemented |
| FR-022 | System shall generate and broadcast alerts via WebSocket. | 7 | High | ❌ Not implemented |
| FR-034 | System shall validate GPS accuracy (≤ 30 metres) before using location for separation evaluation. | 7 | High | ❌ Not implemented (config exists in settings, not in code) |
| FR-035 | System shall validate location timestamp freshness before using location for separation evaluation. | 7 | High | ❌ Not implemented (config exists in settings, not in code) |
| FR-036 | System shall classify rider distance from group as Normal (0–300 m), Monitoring (300–500 m), Separation Warning (>500 m for 60s), or High Separation (>1,000 m for 30s). | 7 | High | ❌ Not implemented |
| FR-037 | System shall generate Separation Warning alert when rider remains >500 m from group continuously for 60 seconds. | 7 | High | ❌ Not implemented |
| FR-038 | System shall generate High Separation Alert when rider remains >1,000 m from group continuously for 30 seconds. | 7 | High | ❌ Not implemented |
| FR-039 | System shall automatically resolve separation alert when rider returns within 300 m of group continuously for 30 seconds. | 7 | High | ❌ Not implemented |
| FR-040 | System shall pause/reset confirmation timer when rider returns below the relevant distance threshold. | 7 | High | ❌ Not implemented |
| FR-041 | System shall prevent repeated alerts for the same unresolved separation event. | 7 | High | ❌ Not implemented |
| FR-042 | System shall calculate group reference position using current locations of active ride participants. | 7 | High | ❌ Not implemented |
| FR-043 | System shall not classify a disconnected participant as separated solely because location updates have stopped. | 7 | High | ❌ Not implemented |
| FR-044 | System shall notify Ride Leader of separation alerts; affected rider shall receive appropriate feedback. | 7 | High | ❌ Not implemented |
| FR-023 | System shall recommend meeting points based on participant locations. | 8 | High | ❌ Not implemented |
| FR-024 | Ride Leader shall approve or reject meeting point recommendation. | 8 | High | ❌ Not implemented |
| FR-025 | Approved meeting point shall be shared with all participants via WebSocket. | 8 | High | ❌ Not implemented |
| FR-026 | Participant shall create ride events (fuel, food, rest, breakdown, emergency). | 9, 10 | High | ❌ Not implemented |
| FR-027 | Ride events shall be broadcast to participants via WebSocket. | 9 | High | ❌ Not implemented |
| FR-028 | Emergency reports shall trigger high-priority push notification + WebSocket alert. | 10 | Critical | ❌ Not implemented |
| FR-029 | System shall send push notifications for invitations, alerts, events, emergencies. | 11 | High | ⚠️ Configuration present (Expo Notifications + FCM), not verified functional |
| FR-030 | App shall detect network disconnection and show stale-location indicators. | 12 | Medium | ❌ Not implemented |
| FR-031 | App shall resume location sharing on reconnection. | 12 | Medium | ❌ Not implemented |
| FR-032 | Ride Leader shall mark ride as completed; ride archived to history. | 13 | High | ❌ Not implemented |
| FR-033 | Participant shall view completed ride history (duration, participants, events, alerts). | 13 | Medium | ❌ Not implemented |

## 2.2 Non-Functional Requirements

| ID | Requirement | Category | Target | Status |
|----|-------------|----------|--------|--------|
| NFR-001 | Location update frequency (foreground) | Performance | Every 5–10 seconds | ✅ Configured (frontend onboarding screens) |
| NFR-002 | Location update frequency (background) | Performance | Every 30–60 seconds | ❌ Not verified |
| NFR-003 | WebSocket message latency | Performance | < 500 ms | ❌ Not implemented |
| NFR-004 | API response time (95th percentile) | Performance | < 800 ms | ⚠️ Backend configured, not tested |
| NFR-005 | Concurrent rides supported | Scalability | 1,000+ | ❌ Not implemented |
| NFR-006 | Participants per ride | Scalability | 50 max | ❌ Not implemented |
| NFR-007 | Password hashing algorithm | Security | bcrypt / Argon2 | ✅ Django default password validators configured |
| NFR-008 | JWT access token expiry | Security | 15 minutes | ✅ Configured in settings.Simple JWT |
| NFR-009 | JWT refresh token expiry | Security | 7 days | ✅ Configured in settings.Simple JWT |
| NFR-016 | Separation detection evaluation interval | Performance | Every 30 seconds | ❌ Not implemented |
| NFR-017 | Separation alert delivery latency | Performance | < 1 second from detection | ❌ Not implemented |
| NFR-018 | GPS accuracy threshold for separation evaluation | Data | ≤ 30 metres | ✅ Configured in settings.SEPARATION_CONFIG |
| NFR-019 | Location staleness threshold for separation evaluation | Data | < 2 minutes | ✅ Configured in settings.SEPARATION_CONFIG |
| NFR-020 | Separation threshold configurability | Maintainability | Thresholds stored in configuration, not hardcoded | ✅ Implemented in settings.py SEPARATION_CONFIG |

## 2.3 Separation Threshold Configuration (Initial Values)

| Condition | Distance | Confirmation Duration | System Behaviour |
|-----------|----------|----------------------|------------------|
| Normal | 0–300 m | — | No separation alert |
| Monitoring | 300–500 m | — | Monitor rider's movement |
| Separation Warning | > 500 m | 60 seconds | Generate a separation warning |
| High Separation | > 1,000 m | 30 seconds | Generate a high-separation alert |
| Regrouped | Within 300 m | 30 seconds | Automatically resolve the separation alert |

**Additional configuration:**
- Primary separation threshold: 500 metres
- Primary confirmation duration: 60 seconds
- High separation threshold: 1,000 metres
- High separation confirmation duration: 30 seconds
- GPS accuracy requirement: 30 metres or better
- Regrouping threshold: Within 300 metres for 30 seconds

**Note**: These are initial configurable project values, not universal standards. The system shall allow future adjustments through configuration rather than hardcoding thresholds throughout the application.

Configuration present in `backend/config/settings.py` SEPARATION_CONFIG, but separation detection algorithm not implemented.

## 2.4 User Requirements

- Users can register/login with email and password. ✅ **Implemented**
- Users can create rides and invite friends. ❌ **Not implemented** (frontend registration exists, no backend ride creation)
- Users can see friends on a map during a ride. ❌ **Not implemented**
- Users get alerts if someone falls behind or stops unexpectedly. ❌ **Not implemented**
- Ride Leader can end the ride and view history. ❌ **Not implemented**

## 2.5 Hardware Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| Mobile device | Android 8.0 / iOS 13 | Android 12+ / iOS 15+ |
| GPS | Built-in GPS | A-GPS + GLONASS |
| RAM | 2 GB | 4 GB |
| Storage | 1 GB free | 2 GB free |
| Network | 3G | 4G/5G or Wi-Fi |
| Backend server | 2 vCPU, 4 GB RAM | 4 vCPU, 8 GB RAM |
| Database | PostgreSQL 14 + PostGIS 3.x | PostgreSQL 15 + PostGIS 3.3+ |
| Cache | Redis 6.x | Redis 7.x |

## 2.6 Software Requirements

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | React Native (JavaScript) | 0.73+ |
| Frontend | Expo SDK | 50+ |
| Maps | MapLibre React Native | Latest |
| Backend | Python | 3.12 (verified) |
| Backend | Django | 4.2 LTS |
| Backend | Django REST Framework | 3.14+ (requirement) |
| Backend | Django Channels | 4.0+ (requirement) |
| Backend | Daphne | 4.0+ (requirement) |
| Backend | Simple JWT | 5.3+ (verified installed) |
| Database | PostgreSQL | 14/15 |
| Database | PostGIS | 3.x |
| Cache | Redis | 6/7 |
| Routing | OSRM (self-hosted) | Latest |
| Notifications | Expo Notifications + FCM | Latest |

## 2.7 System Constraints

- Expo Go does not support full background location tracking; development build required. ✅ Verified
- Public OSRM demo server rate-limited; not for production. ✅ Documented
- Public Overpass API instances have strict rate limits. ✅ Documented
- Public Nominatim limited to 1 request/second; requires attribution. ✅ Documented
- Push notifications in production require EAS build and FCM project. ⚠️ Configured, not verified
- Python 3.15 compatibility with Django not guaranteed; use 3.11/3.12. ✅ Verified Python 3.12

## 2.8 Assumptions and Dependencies

| ID | Assumption / Dependency |
|----|-------------------------|
| ASSUMP-01 | Participants have smartphones with GPS and internet connectivity. ✅ Reasonable |
| ASSUMP-02 | Ride Leader has stable internet during the ride. ❌ Assumption for future development |
| ASSUMP-03 | OSRM road network data is available for the ride region. ❌ Assumption for future development |
| ASSUMP-04 | Users grant location permissions (foreground + background). ❌ Assumption for future development |
| DEP-01 | PostgreSQL with PostGIS extension installed and enabled. ✅ Configured in settings |
| DEP-02 | Redis running for Django Channels channel layer. ⚠️ Must verify separately |
| DEP-03 | OSRM backend running for route calculation. ❌ For future development |
| DEP-04 | FCM project configured for production push notifications. ⚠️ Not verified |
| DEP-05 | Map tile source configured (public tiles for dev, paid/self-hosted for prod). ✅ Documented |

---
<small>Last updated: 2026-12-10. Status reflects verification against source code and configuration files.</small>