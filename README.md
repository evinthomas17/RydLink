# RydLink – Intelligent Group Ride Coordination and Safety System

## Project Structure

```
RydLink/
├── backend/              # Django REST API + Django Channels backend
│   ├── config/           # Django project settings, URLs, ASGI, WSGI
│   ├── apps/             # Django applications (auth, rides, participants, etc.)
│   ├── management/       # Custom Django management commands
│   ├── requirements.txt  # Python production dependencies
│   ├── requirements-dev.txt  # Python development dependencies
│   ├── manage.py         # Django management entry point
│   └── .env.example      # Backend environment variable template
├── frontend/             # React Native (Expo) mobile application
│   ├── src/              # Application source code
│   ├── package.json      # Node.js dependencies
│   ├── app.json          # Expo configuration
│   ├── .env.example      # Frontend environment variable template
│   └── README.md         # Frontend-specific documentation
├── docs/                 # Project documentation (Sections 01-20 + technical docs)
├── config/               # Project-level configuration
├── .gitignore            # Git ignore rules
├── README.md             # This file
└── LICENSE               # Project license
```

## Technology Stack

**Frontend:** React Native (Expo SDK 50), JavaScript, React Navigation 6.x, Axios, MapLibre React Native, Expo Location, Expo Task Manager, Expo Notifications

**Backend:** Python 3.12, Django 4.2 LTS, Django REST Framework 3.15, Django Channels 4.3, Daphne 4.2, Simple JWT 5.5, psycopg 3.3, requests

**Database:** PostgreSQL 18 + PostGIS 3.7 (Docker)

**Cache:** Redis 8 (Docker)

**External Services:** OSRM (routing), Overpass API (POI), OpenStreetMap (tiles), Nominatim (geocoding, optional), Expo Notifications + FCM (push)

## Development Setup

### Prerequisites
- Python 3.11 or 3.12 (Django 4.2 LTS compatibility)
- Node.js 20/22 LTS (React Native/Expo)
- JDK 17
- Android Studio + Android SDK
- Docker Desktop
- Git

### Backend Setup
```bash
# Create virtual environment
python -m venv venv
venv\Scripts\Activate.ps1  # Windows

# Install dependencies
pip install -r backend/requirements.txt

# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials

# Run migrations
cd backend
python manage.py migrate

# Start development server (Daphne for WebSocket support)
daphne -p 8000 config.asgi:application
```

### Frontend Setup
```bash
cd frontend
npm install
npx expo start
```

### External Services (Docker)
PostgreSQL + PostGIS and Redis are already running via Docker:
- PostgreSQL: localhost:5433, database: rydlink_db
- Redis: 127.0.0.1:6379

## Implementation Roadmap

1. Environment setup (this phase)
2. Module 1: Authentication and Profile Management
3. Module 2: Ride Creation and Group Management
4. Module 3: In-App Ride Invitation Management
5. Module 4: Ride Lobby and Participant Management
6. Module 5: Live GPS Tracking and Map Visualization
7. Module 6: Route Management and Navigation
8. Module 7: Intelligent Ride Monitoring and Alert Management
9. Module 8: Intelligent Regrouping and Meeting Point Recommendation
10. Module 9: Ride Event and Stop Management
11. Module 10: Emergency and Breakdown Management
12. Module 11: Push Notification Management
13. Module 12: Network Connectivity and Location Recovery
14. Module 13: Ride Completion and History Management

## Important Notes

- Do not implement application modules during the setup phase.
- Never hardcode database passwords in source code; use .env files.
- Python 3.15 is NOT compatible with Django 4.2; use Python 3.11 or 3.12.
- Background location tracking requires Expo development build (not Expo Go).
