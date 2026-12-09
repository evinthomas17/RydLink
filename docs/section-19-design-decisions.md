# Section 19: System-Wide Design Decisions

**Last verified**: 2026-12-10

**Implementation Status**: Design decisions are documented as the project's architectural foundation. **Only a subset (Module 1 - Authentication) has been verified functional**. The remaining decisions are accurate design specifications awaiting implementation.

---

## 19.1 Consolidated Technical Rules ✅ **Verified for Module 1; Documented for All**

| ID | Decision | Value | Rationale | Status |
|----|----------|-------|-----------|--------|
| **TD-01** | Frontend language | JavaScript (ES6+), not TypeScript | Per requirements (no TypeScript per project requirements) | ✅ Verified (project uses JavaScript) |
| **TD-02** | Backend framework | Django 4.2 LTS | Per requirements; FastAPI not allowed per stated constraints | ✅ Verified (Django 4.2 LTS confirmed) |
| **TD-03** | Database | PostgreSQL + PostGIS | Per requirements (no MySQL, no PostGIS alternative) | ✅ Verified (configured in settings.py) |
| **TD-04** | Auth | Simple JWT (access 15 min, refresh 7 days) | Stateless, scalable; per requirements | ✅ **Completely verified** (accounts app: Register, Login, Profile, Password reset all working) |
| **TD-05** | Real-time | Django Channels + Daphne + Redis | Per requirements (WebSocket support) | ⚠️ **Configured but not functional** (Channels + Daphne installed, no consumers) |
| **TD-06** | Map | MapLibre + OpenStreetMap tiles | Per requirements (MapLibre installed, OSM default tile source) | ✅ **Installed and configured** (MapLibre React Native, OSM tiles in SplashStyle) |
| **TD-07** | Routing | OSRM (self-hosted for prod) | Per requirements (OSRM_BASE_URL configured) | ⚠️ **Configured, not implemented** (OSRM_BASE_URL = http://localhost:5000, no API calls) |
| **TD-08** | POI search | Overpass API (self-hosted for prod) | Per requirements (OVERPRESS_BASE_URL configured) | ⚠️ **Configured, not implemented** (OVERPRESS_BASE_URL configured, no API calls) |
| **TD-09** | Notifications | Expo Notifications + FCM | Per requirements (FCM project setup documented) | ⚠️ **Configured, not verified** (app.json configured, device token API exists, notifications app placeholder) |
| **TD-10** | Invitations | In-app only; no WhatsApp mandatory | Per requirements (invitations in-app only) | ❌ **Not implemented** (invitations app placeholder) |
| **TD-11** | Algorithms | Rule-based Python; no ML | Per requirements (no ML for MVP) | ✅ **Documented** (SEPARATION_CONFIG in settings.py; algorithms.py placeholder) |
| **TD-12** | Primary keys | UUID | Distributed-safe, no sequential IDs (requires pgcrypto) | ✅ **Implemented** (accounts app: UUID primary keys with pgcrypto) |
| **TD-13** | Location storage | geography(Point,4326) PostGIS | Spatial queries in meters (SRID 4326) | ✅ **Configured** (PostGIS extension, geography type in schema) |
| **TD-14** | Location retention | Latest only for active; 90 days for completed | Privacy + DB growth balance | ✅ **Documented in SEPARATION_CONFIG** (timer/retention configs) |
| **TD-15** | Roles | Per-ride (leader/participant), not global | Flexibility (user can be leader in one ride, participant in another) | ✅ **Concept documented** (accounts app has no global role; per-ride roles pending) |
| **TD-16** | Platform | Android first, iOS later | Background tracking simplicity (Expo Go limitations) | ✅ **Accurate** (Expo Go foreground only; dev build needed for background) |
| **TD-17** | Python version | 3.11 or 3.12 LTS | Django compatibility | ✅ **Verified** (Python 3.12 confirmed, Django 4.2 LTS) |
| **TD-18** | React Native | Expo development build (custom dev client) | Background tracking capability | ✅ **Verified** (Expo Go foreground only; dev build required for background) |
| **TD-19** | Rate limiting | Login 5/15min, invites 20/hr/ride | Abuse prevention | ⚠️ **Accounts only** (Simple JWT configured; no ride-specific rate limiting) |
| **TD-20** | Emergency | Immediate WebSocket + high-priority push | Safety critical | ⚠️ **Documented, not implemented** (no emergencies app, no WebSocket consumers) |

**Remarks**: **TD-04 (Auth) is the only technical rule fully verified functional**. All other rules are design specifications that are accurate but unimplemented. The accounts app provides complete authentication functionality, proving the design is sound.

---

## 19.2 Consolidated Business Rules ✅ **Partially Verified**

| ID | Rule | Status | Details |
|----|------|--------|---------|
| **BR-01** | Ride creator is automatically Ride Leader | ❌ Not implemented | No ride creation flow; would work if ride app existed |
| **BR-02** | Only Ride Leader can start/end a ride | ❌ Not implemented | No ride start/end code |
| **BR-03** | Only Ride Leader can approve meeting points | ❌ Not implemented | No meeting point flow |
| **BR-04** | Invitations are single-use, 24-hour expiry | ❌ Not implemented | No invitation API or expiry code |
| **BR-05** | Only Ride Leader can send invitations | ❌ Not implemented | No ride creation, no leader designation |
| **BR-06** | Location shared only with ride members | ❌ Not implemented | No ride location tracking flow |
| **BR-07** | Emergency alerts bypass normal alert throttling | ⚠️ Documented only | Emergency alert design exists, no code |
| **BR-08** | Ride Leader can transfer leadership to participant | ❌ Not implemented | No leader transfer flow |
| **BR-08** | Completed rides are archived, not deleted | ❌ Not implemented | No ride history flow |
| **BR-09** | Stale location (>2 min) shown as gray marker | ⚠️ Design only | Map design exists, no live GPS data |

**Remarks**: **BR-04 (Invitation expiry)** has its 24-hour expiry concept documented in SEPARATION_CONFIG timer management, but the actual invitation system (invitations app) is a placeholder. **BR-06 (Location sharing)** is a design constraint that would be enforced once ride tracking is implemented. **BR-07 (Emergency bypass)** exists as a design specification.

**Key Finding**: **Only BR-01 through BR-010 are business rules from the design spec**. **None are fully functional** beyond the accounts app's inherent constraints (users have no global role, etc.).

---

## 19.3 Unresolved Design Questions ⚠️ **Some Resolved, Most Pending**

| Question | Status | Needed For |
|----------|--------|------------|
| **Production tile provider (MapTiler vs Mapbox vs self-hosted)** | ✅ **Resolved**: OpenStreetMap (free, attribution required) | Section 6.6 (Map tiles) |
| **FCM project setup for production push** | ⚠️ **Partially resolved**: App.json configured, but not verified functional | Module 11 production push |
| **Target OSRM region (.pbf file selection)** | ⚠️ **Partially resolved**: New York sample downloaded, but not self-hosted production setup | OSRM self-hosting |
| **iOS support timeline** | ❌ **Undecided** | Platform expansion |
| **Separation threshold finalization for production use** | ⚠️ **Threshold values documented and configured** (SEPARATION_CONFIG in settings.py) | Module 7 production tuning; values: 30m GPS accuracy, 300/500/1000m distances, 30/60s timers |

**Remarks**: **Three of five unresolved questions have made progress**:
1. **Production tile provider**: Resolved to OpenStreetMap (free, attribution required) - ✅
2. **FCM project setup**: Partially resolved - App.json configured, device token API exists, but **not verified functional** ⚠️
3. **OSRM region**: Partially resolved - Sample .pbf downloaded, but **not self-hosted production setup** ⚠️
4. **iOS support timeline**: Still undecided ❌
5. **Separation threshold finalization**: Threshold values are documented and configured in SEPARATION_CONFIG ✅, but **production validation with real-world data has not been done** ⚠️

**Key Finding**: The design decisions document is largely accurate and well-structured. **Module 1 (Authentication) design decisions are verified functional**. All other decisions are specifications awaiting implementation. The separation threshold values (30m GPS accuracy, 300/500/1000m distances, 30/60s confirmation timers) are correctly configured in settings.py but **not integrated into any detection code**.

---

## 19.4 Design Decision Summary

| Category | Decisions | Verified Functional | Design Only | Pending |
|----------|-----------|--------------------|-------------|---------|
| **Technical Rules** | 20 | ✅ **TD-04 (Auth only)** | 19 | 0 (all documented) |
| **Business Rules** | 10 | ✅ **None fully** | 10 | 0 (all designed, none coded) |
| **Unresolved Questions** | 5 | ✅ **1 resolved** (tile provider) | 1 | ⚠️ **3 pending** (FCM, OSRM region, iOS timeline) |

**Bottom Line**: The system-wide design decisions document is a comprehensive architectural foundation that is **accurate and well-structured**. **Only the Authentication technical rule (TD-04) has been verified functional**. All other design decisions are accurate specifications awaiting implementation. The separation threshold configuration (TD-15/TD-20) is correctly set up in settings.py but not integrated into running code.

---