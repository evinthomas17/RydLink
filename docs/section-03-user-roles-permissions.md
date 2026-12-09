# Section 3: User Roles and Permissions

## Implementation Status: Module 1 (Authentication) verified; Modules 2-13 planned but not implemented

**Last verified**: 2026-12-10

This section documents the user roles and permission structure for RydLink. The role definitions and permission matrix are fully specified in the technical design, but the actual implementation status varies significantly across modules.

---

## 3.1 Role Definitions

| Role | Description | Account Type? | Implementation Status |
|------|-------------|---------------|----------------------|
| **Registered User** | Base account. Can register, login, manage profile. | Yes (standalone account) | ✅ **Implemented** - accounts app has complete User model |
| **Ride Leader** | The user who created a specific ride. Ride-specific role, not a separate account type. | No (derived per-ride) | ❌ **Not implemented** - rides app is placeholder; leader checks would fail |
| **Ride Participant** | A user who joined a ride via invitation. Ride-specific role. | No (derived per-ride) | ❌ **Not implemented** - participants app is placeholder |

**Key rule**: A Registered User can be Ride Leader in Ride A and Ride Participant in Ride B simultaneously. Roles are scoped per ride. ✅ **Concept documented**, ❌ **Not implemented in code**.

---

## 3.2 Role-Specific Functionalities

### Registered User (Global) - ✅ Partially Implemented (accounts app)

- Register, login, logout ✅ (accounts app complete)
- Manage profile (name, phone, profile picture, emergency contact) ✅ (ProfileView in accounts app)
- Change password, password reset ✅ (Forgot/Reset Password views in accounts app)
- **Create group rides** ❌ Not implemented (rides app placeholder)
- Search registered users by username/email ❌ Not implemented
- Send and receive ride invitations ❌ Not implemented (invitations app placeholder)
- Join rides via invitation code/link ❌ Not implemented
- **Share live GPS location during active rides** ❌ Not implemented (no WebSocket/consumer)
- **View other participants on map** ❌ Not implemented (no location tracking)
- **Share ride events (fuel, food, rest, breakdown)** ❌ Not implemented (events app placeholder)
- **Report emergencies** ❌ Not implemented (emergencies app placeholder)
- Receive notifications ⚠️ Device token API endpoint exists, notifications app placeholder
- **View completed ride history** ❌ Not implemented (history app placeholder)

### Ride Leader (Per Ride) - ❌ Not Implemented

- Create and configure rides ❌ (rides app placeholder - no models/serializers/views)
- Generate invitation code/link ❌ (invitations app placeholder)
- Search and invite registered users to the ride ❌ Not implemented
- **Manage participants (approve join requests, remove participants)** ❌ Not implemented
- **View live locations of all participants** ❌ Not implemented (no tracking)
- **Start the ride** ❌ Not implemented
- **End/complete the ride** ❌ Not implemented
- **Monitor group alerts (separation, deviation, stationary)** ❌ Not implemented (no separation detection)
- **Review and approve/reject meeting point recommendations** ❌ Not implemented
- **Coordinate ride events and emergencies** ❌ Not implemented

### Ride Participant (Per Ride) - ❌ Not Implemented

- **Receive and respond to ride invitations (accept/reject)** ❌ Not implemented
- **Join group rides** ❌ Not implemented
- **Share live location during journey** ❌ Not implemented (GPS code only in onboarding screens)
- **View other participants' locations on map** ❌ Not implemented
- **Receive alerts and regrouping recommendations** ❌ Not implemented
- **Share ride events** ❌ Not implemented
- **Report breakdowns and emergencies** ❌ Not implemented
- **Follow approved meeting point recommendations** ❌ Not implemented
- **View ride updates and completed ride information** ❌ Not implemented

---

## 3.3 Permission Matrix

| Action | Registered User | Ride Leader | Ride Participant | Auth Required | Ride Membership |
|--------|:---:|:---:|:---:|:---:|:---:|
| Register / Login | ✓ | – | – | **No** | No |
| Manage own profile | ✓ | – | – | Yes | No |
| Create a ride | ✓ | (becomes leader) | – | Yes | No |
| View ride details | ✓ | ✓ | ✓ | Yes | Yes (member) |
| Invite users to ride | – | ✓ | – | Yes | Yes (leader) |
| Accept/reject invitation | ✓ | ✓ | ✓ | Yes | No (until joined) |
| Join a ride | ✓ | ✓ | ✓ | Yes | Yes (via invite) |
| View participant list | ✓ | ✓ | ✓ | Yes | Yes |
| Approve/remove participants | – | ✓ | – | Yes | Yes (leader) |
| **Share live location** | ✓ | ✓ | ✓ | **Yes** | **Yes (active ride)** |
| **View others' locations** | ✓ | ✓ | ✓ | **Yes** | **Yes** |
| Start a ride | – | ✓ | – | Yes | Yes (leader) |
| End/complete a ride | – | ✓ | – | Yes | Yes (leader) |
| Receive group alerts | ✓ | ✓ | ✓ | Yes | Yes |
| Approve meeting point | – | ✓ | – | Yes | Yes (leader) |
| Share ride event | ✓ | ✓ | ✓ | Yes | Yes |
| Report emergency | ✓ | ✓ | ✓ | Yes | Yes |
| View ride history | ✓ | ✓ | ✓ | Yes | Yes (if participated) |

**Authorization Rules:**

1. **Authentication**: All API endpoints except `/api/auth/register/` and `/api/auth/login/` require a valid JWT access token in `Authorization: Bearer <token>` header. ✅ **Implemented** (Simple JWT in accounts app)

2. **Ride Membership**: Any action targeting a specific ride (location sharing, viewing participants, events) requires the user to be an active member of that ride (record in `ride_participants` with `is_active = true`). ❌ **Not implemented** (no ride_participants model)

3. **Leader-Only Actions**: Ride configuration, participant management, ride start/end, meeting point approval require `role = 'leader'` for that ride. ❌ **Not implemented** (no Ride model or participant roles)

4. **Self-Only Actions**: Profile updates, password changes, own location sharing are restricted to the authenticated user's own record. ✅ **Implemented** (accounts app ProfileView with read-only fields)

5. **WebSocket Authorization**: A client may only join a ride's WebSocket group if it presents a valid JWT and is a member of that ride. ⚠️ **Configured but not tested** (token verification on connection configured, no consumer to check ride membership)

6. **Invitation Security**: Invitations can only be sent by the ride leader. Invitation tokens are single-use and expire after 24 hours. ❌ **Not implemented** (invitations app is placeholder)

---

## 3.4 Ride-Specific Role Handling

- Roles are stored in the `ride_participants` table, not in the `users` table. ✅ **Concept documented**, ❌ **Table does not exist** (no ride_participants model or migration)
- A user record has no global `role` column. ✅ **Implemented** (accounts User model has no role field)
- Ride membership is established via an accepted `ride_invitation`. ❌ **Not implemented** (no invitation models)
- The ride creator is inserted into `ride_participants` with `role = 'leader'` at ride creation. ❌ **Not implemented** (no ride creation flow)
- All other accepted invitees have `role = 'participant'`. ❌ **Not implemented**
- On ride completion, participant records are preserved for history but `is_active` is set to false. ❌ **Not implemented** (no ride completion flow)

---

## 3.5 Authorization Rules Summary

| Category | Status | Details |
|----------|--------|---------|
| JWT Authentication | ✅ Implemented | Simple JWT with 15min access / 7min refresh tokens (accounts app) |
| Token Validation | ✅ Implemented | DRF Simple JWT authentication class configured |
| Ride Membership Checks | ❌ Not implemented | No `ride_participants` model or queries exist |
| Leader-Only Permission Checks | ❌ Not implemented | `IsRideLeader` class exists in docs but requires Ride model |
| Participant Permission Checks | ❌ Not implemented | `IsParticipant` class exists in docs but requires Ride model |
| WebSocket Group Authorization | ⚠️ Configured | Token verification on connection configured in settings, no consumer validation |
| Invitation Validation | ❌ Not implemented | No models or views for invitation sending/acceptance |
| Profile Management | ✅ Implemented | GET/PATCH `/api/auth/profile/` fully functional (accounts app) |

---

## 3.6 Implementation Status Summary

| Feature | Status | Notes |
|---------|--------|-------|
| User registration ✅ | **Implemented** | accounts app: RegisterSerializer, view, URL |
| User login ✅ | **Implemented** | accounts app: LoginSerializer, view, URL |
| User profile view ✅ | **Implemented** | accounts app: ProfileView, serializer, URL |
| User profile update ✅ | **Implemented** | accounts app: PATCH/profile/ with read-only fields |
| Password change ✅ | **Implemented** | accounts app: Forgot/Reset Password views |
| Role-based permissions | ❌ Not implemented | Permission classes defined but require Ride model |
| Ride leader privileges | ❌ Not implemented | No rides app implementation |
| Participant role assignment | ❌ Not implemented | No ride_participants model or migrations |
| Invitation system | ❌ Not implemented | Invitations app is placeholder |
| WebSocket group authorization | ⚠️ Configured only | Token verification configured, no consumer checks |

**Note**: Only the authentication subsystem (Module 1) is fully implemented with complete frontend screens and backend code. All role-based features for ride creation, participation, separation detection, and group management are planned but not implemented.