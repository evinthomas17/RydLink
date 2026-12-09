# Section 1: Project Overview

## 1.1 Project Title

**RydLink – Intelligent Group Ride Coordination and Safety System**

## 1.2 Abstract

RydLink is a cross-platform mobile application that enables groups of people travelling together in separate vehicles to coordinate their journey, share real-time GPS locations, monitor each other on a common interactive map, and receive intelligent safety alerts. The system detects group separation, route deviations, and unusual stationary activity, and recommends meeting points for regrouping. It supports ride events (fuel stops, food breaks, rest stops), emergency and breakdown reporting, push notifications, and ride history. RydLink complements—but does not replace—existing navigation apps such as Google Maps.

**Current Implementation Status**: Module 1 (Authentication) is fully implemented. Modules 2-13 are planned but not yet implemented. Only the authentication subsystem exists with complete frontend and backend code.

## 1.3 Introduction

Group travel in multiple vehicles faces common problems: vehicles get separated at traffic signals, participants take wrong turns, stops are uncoordinated, and emergencies go unnoticed until too late. Existing navigation tools are designed for individual drivers, not groups. RydLink fills this gap by providing a shared group context: live location sharing, intelligent monitoring, regrouping recommendations, and safety alerts—all within a single application.

## 1.4 Problem Statement

- No centralized view of all participants in a multi-vehicle group.
- No automatic detection of group separation or route deviation.
- No intelligent meeting point recommendation when separated.
- No standardized way to share ride events (fuel, food, breakdown, emergency).
- No ride history or post-ride summary for completed journeys.

**Note**: Problems 1-5 remain unresolved in the current implementation. Only user registration and login are functional.

## 1.5 Objectives

| ID | Objective | Status |
|----|-----------|--------|
| OBJ-01 | Enable users to create and join group rides. | Not implemented |
| OBJ-02 | Provide in-app invitations for registered users. | Partially implemented (frontend only, no backend) |
| OBJ-03 | Enable real-time GPS location sharing. | Not implemented |
| OBJ-04 | Display all ride participants on a common interactive map. | Not implemented |
| OBJ-05 | Provide route visualization, distance, and estimated travel time. | Not implemented |
| OBJ-06 | Detect potential group separation. | Not implemented |
| OBJ-07 | Detect route deviations. | Not implemented |
| OBJ-08 | Detect unusual stationary activity. | Not implemented |
| OBJ-09 | Recommend suitable meeting points. | Not implemented |
| OBJ-10 | Support ride events and planned stops. | Not implemented |
| OBJ-11 | Provide emergency and breakdown reporting. | Not implemented |
| OBJ-12 | Send important notifications. | Partially implemented (structure exists, not functional) |
| OBJ-13 | Maintain completed ride history. | Not implemented |

## 1.6 Project Scope

### In Scope
- User registration, login, profile management (Module 1) - **IMPLEMENTED**
- Ride creation, configuration, group management (Module 2) - Not implemented
- In-app ride invitation lifecycle (Module 3) - Partially implemented (frontend screens only)
- Ride lobby and participant management (Module 4) - Not implemented
- Live GPS tracking and map visualization (Module 5) - Not implemented
- Route management and navigation via OSRM (Module 6) - Not implemented
- Intelligent ride monitoring and alert management (Module 7) - Not implemented
- Intelligent regrouping and meeting point recommendation (Module 8) - Not implemented
- Ride event and stop management (Module 9) - Not implemented
- Emergency and breakdown management (Module 10) - Not implemented
- Push notification management (Module 11) - Structure configured, not functional
- Network connectivity and location recovery (Module 12) - Not implemented
- Ride completion and history management (Module 13) - Not implemented

### Out of Scope
- Turn-by-turn navigation within RydLink (external app integration only)
- WhatsApp/SMS integration (not mandatory)
- Machine learning / AI features (rule-based only)
- Payment processing, vehicle telemetry (OBD-II), or hardware integration

## 1.7 Existing System

Participants use separate navigation apps (Google Maps, Waze) and messaging apps (WhatsApp, SMS) to coordinate. Location sharing is manual and fragmented. There is no automated detection of separation, deviation, or stationary incidents. Emergency reporting relies on phone calls.

**Current State**: User registration and login functionality is operational via the accounts app.

## 1.8 Proposed System

A unified mobile application with:

- **Backend**: Python, Django 4.2 LTS, Django REST Framework, Django Channels, Daphne, Simple JWT, PostgreSQL + PostGIS
- **Frontend**: React Native (JavaScript), Expo SDK 50, JavaScript, React Navigation, Axios, MapLibre React Native
- **Real-time**: WebSocket via Django Channels + Redis channel layer
- **Maps/Routing**: MapLibre, OpenStreetMap, OSRM, Overpass API, Nominatim
- **Notifications**: Expo Notifications, Firebase Cloud Messaging (FCM)

**Current State**: System architecture is configured but only authentication functionality is connected between frontend and backend.

## 1.9 Advantages

- Single shared map view for all ride participants (planned)
- Automated safety alerts (separation, deviation, stationary) (planned)
- Intelligent meeting point recommendations based on travel time and distance (planned)
- Ride event sharing and emergency reporting (planned)
- Ride history for completed journeys (planned)
- Role-based access control (Ride Leader vs. Participant) (planned, accounts app provides foundation)

## 1.10 Limitations

- Not a replacement for dedicated navigation apps
- **Current**: Only authentication screens functional; all other features unimplemented
- Background tracking requires Expo development build (not Expo Go)
- Public OSRM/Overpass/Nominatim instances have rate limits; production requires self-hosting
- GPS accuracy depends on device hardware and environmental conditions
- Push notifications require EAS build + FCM for production
- Python 3.11/3.12 targeted (Django compatibility); Python 3.15 not guaranteed
- Full feature set not yet available

## 1.11 Implementation Status Summary

| Category | Status |
|----------|--------|
| User Authentication (Registration, Login, OTP, Password Reset) | **Implemented** ✅ |
| Ride Creation and Management | ❌ Not implemented |
| Invitation System | ⚠️ Partially implemented (frontend screens only) |
| GPS Location Sharing and Tracking | ❌ Not implemented |
| WebSocket Real-time Communication | ⚠️ Configured (Redis channel layer), not verified running |
| Separation Detection and Alerts | ❌ Not implemented |
| Route Calculation via OSRM | ❌ Not implemented |
| Meeting Point Recommendations | ❌ Not implemented |
| Ride Events (fuel, food, rest, breakdown) | ❌ Not implemented |
| Emergency Reporting | ❌ Not implemented |
| Push Notifications | ⚠️ Configuration present, not verified functional |
| Ride History | ❌ Not implemented |
| Database (PostgreSQL + PostGIS) | ✅ Configured, migrations exist for accounts app only |
| Redis Channel Layer | ⚠️ Configured, not verified running |

---
<small>Last updated: 2026-12-10. This documentation reflects the actual implementation status verified against source code.</small>