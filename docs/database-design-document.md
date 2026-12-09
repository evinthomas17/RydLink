# RydLink - Database Design Document

## Document Status
**Last verified**: 2026-12-10  
**Implementation Status**: Only the `accounts` app database tables exist and have been migrated. All other apps are placeholders with no models or migrations.

---

## 1. Overview

The RydLink database consists of **15+ tables** designed to support the complete feature set of the intelligent group ride coordination system. However, only the **accounts app tables** have been actually created through Django migrations. All other table definitions exist as specifications but have not been implemented.

### 1.1 Database Engine
- **PostgreSQL** 14/15 with **PostGIS** 3.x extension
- **pgcrypto** extension for UUID primary keys and password hashing
- **GiST spatial indexes** for geographic queries

### 1.2 Current Implementation Status
| Status | Count |
|--------|-------|
| ✅ Implemented (migrated) | 3 tables (accounts_user, accounts_emailotp, accounts_passwordresettoken) |
| ❌ Planned, not migrated | 12+ tables (all other apps) |
| ✅ Configured in settings | Database engine, extensions, connections |

---

## 2. Entity Relationship Summary

The database consists of the following tables with their relationships:

### 2.1 Implemented Relationships (accounts app only)

- **users** (1) ↔↘ **email_otps** (1-to-many) - One user can have multiple OTP records
- **users** (1) ↔↘ **password_reset_tokens** (1-to-many) - One user can have multiple password reset tokens

### 2.2 Planned Relationships (all apps)

- **users** ↔↘ **ride_participants** (one-to-many, per-ride role)
- **rides** ↔↘ **ride_participants** (one-to-many)
- **rides** ↔↘ **ride_invitations** (one-to-many)
- **rides** ↔↘ **location_updates** (one-to-many, high volume)
- **rides** ↔↘ **ride_routes** (one-to-one)
- **rides** ↔↘ **ride_alerts** (one-to-many)
- **rides** ↔↘ **meeting_point_recommendations** (one-to-many)
- **rides** ↔↘ **ride_events** (one-to-many)
- **rides** ↔↘ **emergency_reports** (one-to-many)
- **users** ↔↘ **device_tokens** (one-to-many)
- **users** ↔↘ **notifications** (one-to-many)
- **ride_alerts** ↔↘ **meeting_point_recommendations** (many-to-one)

**Key Constraints (planned, only accounts app has actual constraints):**
- All tables use `UUID` primary keys with `gen_random_uuid()` (requires `pgcrypto`)
- `ride_participants` has UNIQUE constraint on `(ride_id, user_id)` - planned
- `ride_invitations` has UNIQUE constraint on `token` - planned
- `device_tokens` has UNIQUE constraint on `token` - planned
- `ride_routes` has UNIQUE constraint on `ride_id` - planned
- Cascading deletes on `rides` affects all dependent tables - planned
- Check constraints on all enum-like columns - planned

---

## 3. Table Specification Summary

### 3.1 Implemented Tables (accounts app - ✅ Migrated)

| # | Table | Key Columns | Purpose | Migration Status |
|---|-------|-------------|---------|-----------------|
| 1 | `accounts_user` | `id` (UUID), `email` (VARCHAR), `password_hash`, `is_active`, `email_verified`, `created_at`, `updated_at`, `phone`, `first_name`, `last_name` | User accounts | ✅ `python manage.py makemigrations accounts` + `migrate` |
| 2 | `accounts_emailotp` | `id` (UUID), `user` (FK), `otp_hash` (CHAR, 128), `expires_at` (DATETIME), `is_verified` (BOOLEAN), `attempts` (INTEGER), `created_at` (DATETIME) | Email OTP verification | ✅ Created via migration |
| 3 | `accounts_passwordresettoken` | `id` (UUID), `user` (FK), `token_hash` (CHAR, 128), `expires_at` (DATETIME), `is_used` (BOOLEAN), `created_at` (DATETIME) | Password reset token management | ✅ Created via migration |

### 3.2 Planned Tables (all other apps - ❌ No migrations)

| # | Table | Key Columns | Purpose |
|---|-------|-------------|---------|
| 4 | `rides` | `id` (UUID), `leader_id` (FK), `status`, `departure_time`, `start_lat`, `start_lng`, `dest_lat`, `dest_lng`, `created_at` | Ride definitions |
| 5 | `ride_participants` | `ride_id`, `user_id`, `role`, `status`, `separation_status`, `separation_timer_started_at` | Ride membership with separation tracking |
| 6 | `ride_invitations` | `ride_id`, `inviter_id`, `invitee_id`, `token`, `status` | Invitation lifecycle |
| 7 | `location_updates` | `ride_id`, `user_id`, `location` (geography), `accuracy`, `speed`, `heading`, `recorded_at` | GPS location history |
| 8 | `ride_routes` | `ride_id`, `geometry` (geometry), `distance_m`, `duration_s` | Route polylines |
| 9 | `ride_alerts` | `ride_id`, `user_id`, `type`, `message`, `status`, `resolved_by` | Monitoring alerts |
| 10 | `meeting_point_recommendations` | `ride_id`, `alert_id`, `name`, `type`, `lat`, `lng`, `rank_score`, `max_eta_s`, `status` | Regrouping candidates |
| 11 | `ride_events` | `ride_id`, `user_id`, `type`, `lat`, `lng`, `status` | Fuel/food/rest/breakdown events |
| 12 | `emergency_reports` | `ride_id`, `user_id`, `type`, `severity`, `description`, `location_lat`, `location_lng`, `status` | Emergency/breakdown reports |
| 13 | `device_tokens` | `user_id`, `token` (TEXT UNIQUE), `platform` (ios/android), `created_at`, `last_used_at` | Push notification tokens |
| 14 | `notifications` | `user_id`, `ride_id`, `type`, `title`, `body`, `data` (JSONB), `read_at`, `created_at` | Notification history |
| 15 | ... | ... | ... (modules 9-13) |

### 3.3 PostGIS Spatial Fields

| Table | Field | Type | SRID | Purpose |
|-------|-------|------|------|---------|
| `location_updates` | `location` | `geography(Point, 4326)` | 4326 | Participant GPS point |
| `ride_routes` | `geometry` | `geometry(LineString, 4326)` | 4326 | Planned route polyline |

**Spatial Indexes (planned, only accounts app has no spatial indexes):**
- `lu_location_gist` on `location_updates.location` (GiST)
- `rr_geometry_gist` on `ride_routes.geometry` (GiST)

### 3.4 Data Retention Strategy

| Data | Active Ride | Completed Ride | Deletion Method |
|------|-------------|----------------|-----------------|
| Location updates | Latest per user per ride | 90 days | Scheduled job / Django management command |
| Ride metadata | — | Indefinite | Manual archive |
| Alerts, events, emergencies | — | 90 days | Scheduled job / Django management command |
| Invitations | 24h expiry | — | Status update (is_active flag) |
| Device tokens | Until logout/revoke | — | On invalid token / manual cleanup |
| User profiles | Indefinite | — | User-initiated account deletion after 30-day grace period |

### 3.5 Django Model Mapping

| Table | Django Model | GIS Field | Migration Status |
|-------|-------------|-----------|-----------------|
| `accounts_user` | `User` | — | ✅ Implemented |
| `accounts_emailotp` | `EmailOTP` | — | ✅ Implemented |
| `accounts_passwordresettoken` | `PasswordResetToken` | — | ✅ Implemented |
| `rides` | `Ride` | — | ❌ Placeholder - no model |
| `ride_participants` | `RideParticipant` | — | ❌ Placeholder - no model |
| `ride_invitations` | `RideInvitation` | — | ❌ Placeholder - no model |
| `location_updates` | `LocationUpdate` | `PointField(geography=True)` | ❌ Placeholder - no model |
| `ride_routes` | `RideRoute` | `LineStringField` | ❌ Placeholder - no model |
| `ride_alerts` | `RideAlert` | — | ❌ Placeholder - no model |
| `meeting_point_recommendations` | `MeetingPointRecommendation` | — | ❌ Placeholder - no model |
| `ride_events` | `RideEvent` | — | ❌ Placeholder - no model |
| `emergency_reports` | `EmergencyReport` | — | ❌ Placeholder - no model |
| `device_tokens` | `DeviceToken` | — | ❌ Placeholder - no model |
| `notifications` | `Notification` | — | ❌ Placeholder - no model |

**PostGIS setup (verified in settings.py):**
```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS postgis;
```

### 3.6 Sample Data

**users:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "alice@example.com",
  "password_hash": "$2b$12$...",
  "phone": "+1234567890",
  "first_name": "Alice",
  "last_name": "Smith",
  "is_active": true,
  "email_verified": true
}
```
✅ This data can be created via the accounts app API.

**rides:**
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Weekend Trip",
  "leader_id": "550e8400-e29b-41d4-a716-446655440000",
  "start_lat": 40.7128,
  "start_lng": -74.0060,
  "dest_lat": 40.7589,
  "dest_lng": -73.9851,
  "status": "planned"
}
```
❌ This table does not exist yet - no migrations have been created.

**location_updates (PostGIS):**
```sql
INSERT INTO location_updates (ride_id, user_id, location, accuracy, speed, recorded_at)
VALUES (
  '660e8400-...',
  '550e8400-...',
  ST_SetSRID(ST_MakePoint(-74.0060, 40.7128), 4326)::geography,
  5.0, 12.5, NOW()
);
```
❌ This table does not exist yet.

**ride_routes:**
```json
{
  "id": "880e8400-...",
  "ride_id": "660e8400-...",
  "geometry": { "type": "LineString", "coordinates": [[-74.0060, 40.7128], [-73.9851, 40.7589]] },
  "distance_m": 4500,
  "duration_s": 600
}
```
❌ This table does not exist yet.

---

## 4. Spatial Indexes

**Planned indexes (not yet created):**
| Index Name | Table | Field | Type | Purpose |
|------------|-------|-------|------|---------|
| `lu_location_gist` | `location_updates` | `location` | GiST | Fast geography point queries within distance |
| `rr_geometry_gist` | `ride_routes` | `geometry` | GiST | Fast line string spatial queries |

**To create after migrations:**
```sql
CREATE INDEX lu_location_gist ON location_updates USING GIST (location);
CREATE INDEX rr_geometry_gist ON ride_routes USING GIST (geometry);
```

---

## 5. Database Migrations Status

### 5.1 Implemented Migrations

The following migration files exist and have been applied:

```
accounts/
  migrations/
    0001_initial.py ✅ (creates User, EmailOTP, PasswordResetToken tables)

other apps/
  migrations/
    __init__.py only (no migration files beyond the initial placeholder)
```

### 5.2 Missing Migrations

All other apps have no migrations:
- `rides/migrations/`: only `__init__.py` with placeholder comment
- `participants/migrations/`: only `__init__.py` with placeholder comment
- `invitations/migrations/`: only `__init__.py` with placeholder comment
- `monitoring/migrations/`: only `__init__.py` with placeholder comment
- `events/migrations/`: only `__init__.py` with placeholder comment
- `alerts/migrations/`: only `__init__.py` with placeholder comment
- `emergencies/migrations/`: only `__init__.py` with placeholder comment
- `notifications/migrations/`: only `__init__.py` with placeholder comment
- `history/migrations/`: only `__init__.py` with placeholder comment
- `routes/migrations/`: only `__init__.py` with placeholder comment

### 5.3 To Implement

Run the following to generate and apply migrations for the remaining apps (once models are implemented):

```bash
# From the backend directory
cd C:\Users\EVIN\Desktop\RydLink\backend
python manage.py makemigrations rides participants invitations monitoring events alerts emergencies notifications history routes
python manage.py migrate
```

---

## 6. Environment Configuration

### 6.1 Database Connection

**settings.py (verified):**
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

**⚠️ Verification needed:**
- PostgreSQL server running and accessible
- PostGIS extension enabled on the database
- `pgcrypto` extension enabled on the database
- Database `rydlink_db` exists (or the configured name)

### 6.2 Environment Variables (.env)

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_NAME` | `rydlink_db` | Database name |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | `` (empty) | Database password |
| `DB_HOST` | `127.0.0.1` | Database host |
| `DB_PORT` | `5432` | Database port |
| `GDAL_LIBRARY_PATH` | `C:\Program Files\PostgreSQL\18\bin\libgdal-39.dll` | Windows GDAL library path |
| `GEOS_LIBRARY_PATH` | `C:\Program Files\PostgreSQL\18\bin\libgeos_c.dll` | Windows GEOS library path |
| `SEPARATION_WARNING_CONFIRMATION_S` | `60` | Separation warning confirmation in seconds |
| `REDIS_HOST` | `127.0.0.1` | Redis host for channel layer |
| `REDIS_PORT` | `6379` | Redis port for channel layer |
| `JWT_ACCESS_TOKEN_LIFETIME` | `900` | Access token expiry in seconds (15 min) |
| `JWT_REFRESH_TOKEN_LIFETIME` | `168` | Refresh token expiry in hours (7 days) |
| `OSRM_BASE_URL` | `http://localhost:5000` | OSRM routing server URL |
| `OVERPASS_BASE_URL` | `https://overpass-api.de/api/interpreter` | Overpass API URL |
| `WS_BASE_URL` | `ws://localhost:8000/ws` | WebSocket base URL |

---

## 7. Setup and Migration Guide

### 7.1 Initial Database Setup (verified)

```bash
# From the backend directory
cd C:\Users\EVIN\Desktop\RydLink\backend

# 1. Create the database
createdb rydlink_db

# 2. Enable extensions
psql -d rydlink_db -c "CREATE EXTENSION IF NOT EXISTS pgcrypto;"
psql -d rydlink_db -c "CREATE EXTENSION IF NOT EXISTS postgis;"

# 3. Run Django migrations (accounts app only - verified)
python manage.py makemigrations accounts
python manage.py migrate

# 4 Verify tables created
python manage.py shell -c "
from django.db import connection
with connection.cursor() as cursor:
    cursor.execute(\"SELECT table_name FROM information_schema.tables WHERE table_schema='public'\")
    print([row[0] for row in cursor.fetchall()])
"
# Expected output: ['accounts_user', 'accounts_emailotp', 'accounts_passwordresettoken']
```

### 7.2 Adding New App Migrations (once models are implemented)

```bash
# Generate migrations for a new app
python manage.py makemigrations rides

# Apply migrations
python manage.py migrate

# Create initial schema for the app
# (This will create the app's tables in the database)
```

---

## 8. Quick Reference: Implemented vs Planned Tables

| Table Name | Status | Notes |
|------------|--------|-------|
| `accounts_user` | ✅ Implemented | 3 migrations exist and have been run |
| `accounts_emailotp` | ✅ Implemented | Part of accounts app migrations |
| `accounts_passwordresettoken` | ✅ Implemented | Part of accounts app migrations |
| `rides` | ❌ Not implemented | Placeholder comment in models.py |
| `ride_participants` | ❌ Not implemented | Placeholder comment in models.py |
| `ride_invitations` | ❌ Not implemented | Placeholder comment in models.py |
| `location_updates` | ❌ Not implemented | No model; would use PostGIS geography |
| `ride_routes` | ❌ Not implemented | No model; would use geometry LineString |
| `ride_alerts` | ❌ Not implemented | No model |
| `meeting_point_recommendations` | ❌ Not implemented | No model |
| `ride_events` | ❌ Not implemented | No model |
| `emergency_reports` | ❌ Not implemented | No model |
| `device_tokens` | ❌ Not implemented | No model |
| `notifications` | ❌ Not implemented | No model |

---
<small>Last updated: 2026-12-10. This documentation reflects the actual database implementation status verified against migration files and model definitions.</small>