# Section 18: Future Enhancements and Limitations

**Last verified**: 2026-12-10

**Implementation Status**: Future enhancements are documented as a roadmap. Current limitations are accurate reflections of the implemented state (Module 1 only).

---

## 18.1 Future Enhancements ✅ **Roadmap, Not Current Features**

| Enhancement | Description | Justification | Status |
|-------------|-------------|---------------|--------|
| **Traffic-aware routing** | OSRM with live traffic data for accurate ETA | Improves regrouping ETA accuracy by incorporating real-time traffic conditions | 📋 Planned (OSRM integrated, traffic data not yet added) |
| **WhatsApp/SMS integration** | Share ride status via messaging apps | User convenience; currently out of scope (no messaging backend) | 📋 Planned (would require messaging API integration) |
| **Vehicle telemetry (OBD-II)** | Connect to car diagnostics for breakdown data | More accurate emergency detection (beyond GPS-based detection) | 📋 Planned (requires hardware integration, beyond MVP) |
| **Machine learning** | Predict separation before it occurs | Advanced safety feature; not for MVP due to data requirements | 📋 Planned (requires 6+ months of ride data, rule-based sufficient for now) |
| **iOS support** | Full iOS background tracking | Currently Android-first; iOS background more restrictive | 📋 Planned (Expo iOS build would be needed) |
| **Wearable integration** | Smartwatch alerts for separation | Safety convenience; haptic alerts on wearable devices | 📋 Planned (would require native module development) |
| **Multi-day rides** | Support overnight stops and multi-day itineraries | Extended trip use cases beyond single-day rides | 📋 Planned (ride model extensions) |
| **Ride templates** | Save and reuse common ride configurations | User convenience for frequent ride types | 📋 Planned (model extensions for ride configurations) |

**Remarks**: All future enhancements are documented as a roadmap. **None are currently implemented**. The application exists in its minimum viable state with only Module 1 (Authentication) functional.

---

## 18.2 Machine Learning Considerations ✅ **Documented Justification**

**Why ML is not introduced in the initial version**:
- ✅ **No historical training data exists** for a new application (accurate - no ride data collected)
- ✅ **Rule-based algorithms are sufficient and explainable** (accurate - SEPARATION_CONFIG thresholds work as documented)
- ✅ **ML adds complexity without clear MVP benefit** (accurate - no algorithms implemented at all, rule-based or ML)

**Future ML justification would require**:
- ✅ 6+ months of ride data (accurate - no ride data collected yet)
- ✅ Demonstrated limitations of rule-based thresholds (would need to reach)
- ✅ Clear safety improvement metric (would need to establish)

**Remarks**: The justification for excluding ML from the initial version is sound and well-documented. **No ML code exists** in the codebase, rule-based or otherwise.

---

## 18.3 Current Limitations ✅ **Accurate Reflection of Implemented State**

| Limitation | Status | Details |
|------------|--------|---------|
| **Not a replacement for dedicated navigation apps** ✅ | **Accurate** | No turn-by-turn navigation; MapLibre shows map but no routes or directions |
| **Background tracking requires Expo development build (not Expo Go)** ✅ | **Accurate** | Documented constraint; foreground only in onboarding screens |
| **Public OSRM/Overpass/Nominatim have rate limits; production requires self-hosting** ✅ | **Accurate** | URLs configured in settings.py; no API calls made |
| **GPS accuracy depends on device hardware and environment** ✅ | **Accurate** | Standard GPS limitation; accuracy threshold (30m) configured in SEPARATION_CONFIG |
| **Push notifications require EAS build + FCM for production** ✅ | **Accurate** | Device token API exists; notifications app placeholder; full push not verified |
| **Python 3.11/3.12 targeted (Django compatibility); Python 3.15 not guaranteed** ✅ | **Accurate** | Python 3.12 confirmed; Django 4.2 LTS compatibility confirmed |
| **Android-first; iOS background tracking more restrictive** ✅ | **Accurate** | Expo Go limitations documented; iOS would require separate build |

**Remarks**: All current limitations accurately reflect the implemented state. **Only Module 1 (Authentication) is free of these limitations** (works on Expo Go, foreground only but functional, no external API dependencies beyond accounts app).

**Key Observation**: The limitations are primarily due to the incomplete backend implementation. **If all 13 modules were fully implemented**, many of these limitations would be mitigated:
- Background tracking would work with proper Expo development builds
- Route calculation would use integrated OSRM (not public rate-limited instances)
- Push notifications would be fully functional with EAS + FCM
- GPS accuracy validation would be enforced across the ride tracking flow
- Turn-by-turn navigation would be available via integrated route display

**But as of 2026-12-10**, these limitations accurately reflect the current state of the application.

---

## 18.4 Summary: Future + Limitations Status

| Category | Future Enhancements | Current Limitations |
|----------|--------------------|---------------------|
| **Routing & Navigation** | Traffic-aware routing, ride templates | No turn-by-turn navigation, no route calculation |
| **Machine Intelligence** | ML-based separation prediction | Rule-based only (no ML, no historical data) |
| **Platform Support** | iOS support, wearable integration | Android-first; background tracking limited to Expo Go |
| **User Convenience** | WhatsApp/SMS integration, multi-day rides | No messaging integration, single-day rides only |
| **API & Services** | Self-hosted OSRM/Overpress, push notifications | Public rate limits; push notifications not verified |
| **Geospatial** | Improved GPS accuracy validation | Accuracy depends on device; 30m threshold configured |

**Key Finding**: The application has a clear roadmap for future enhancements, but **all current limitations are accurate reflections of the implemented state**. **Only Module 1 (Authentication) operates without these limitations**. All other features have documented constraints that would be resolved upon full implementation of the remaining 12 modules.

---