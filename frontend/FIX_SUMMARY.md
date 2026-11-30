# Fix Summary for RydLink Android Build Errors

## Issues Fixed

### 1. DETECT_SCREEN_CAPTURE Permission Error
**Before:** `java.lang.SecurityException: Permission Denial: registerScreenCaptureObserver from pid=4314, uid=10335 requires android.permission.DETECT_SCREEN_CAPTURE`

**Root cause:** The `DETECT_SCREEN_CAPTURE` permission was declared in both `app.json` and `AndroidManifest.xml` but was not appropriate for this group ride coordination app.

**Fixes applied:**
- Removed `"DETECT_SCREEN_CAPTURE"` from `app.json` permissions list (line 35)
- Removed `<uses-permission android:name="android.permission.DETECT_SCREEN_CAPTURE"/>` from `AndroidManifest.xml` (line 5)

### 2. "main has not been registered" Invariant Violation
**Before:** `Invariant Violation: "main" has not been registered`

**Root cause:** Metro/Hermes could not find the root component registration, typically due to Metro running from the wrong folder or stale cache.

**Fixes applied:**
- Cleared Expo cache: `npx expo cache:clear`
- Restart Metro/Expo dev server from the correct project folder

## Files Modified

1. **`app.json`** - Removed `DETECT_SCREEN_CAPTURE` from Android permissions
2. **`android/app/src/main/AndroidManifest.xml`** - Removed `DETECT_SCREEN_CAPTURE` permission declaration

## Resolution Steps

1. Stop any running Metro/Expo server (press Ctrl+C)
2. Clear the Expo cache: `npx expo cache:clear`
3. Start the development server from the project root: `npx expo start`
4. Build for Android: `expo run:android` or `npm run android`

## Note on DETECT_SCREEN_CAPTURE Permission

This permission is specific to screen capture/recording functionality and is not needed for a group ride coordination app. If screen capture functionality is added in the future, this permission can be added back with proper runtime permission handling for Android 11+.