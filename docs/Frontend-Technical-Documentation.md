### 3.2 Screen Documentation (Module 1 - Authentication)

This section documents all nine implemented screens for Module 1: Splash and Authentication. Each screen documentation follows the same format for consistency.

| # | Screen | Purpose | Key UI Elements | User Inputs | Navigation |
|---|--------|---------|-----------------|-------------|------------|
| 1 | **Splash Screen** | Initial welcome screen shown when the app launches. Displays the RydLink logo, animated ripple effects, orbiting riders, and headline text. | Animated logo, ripple effects, orbiting riders, "Let's ride" CTA button, subtitle text. | None (read-only screen). | Transitions to Onboarding1 screen on CTA press. Animated fade-out transition. |
| 2 | **Onboarding Screen 1** | First onboarding screen introducing the core concept of group ride coordination. | Animated map illustration, feature icons ("Create a ride in seconds", "Invite friends directly"), page indicators, "Skip" and "Next" buttons. | None (read-only screen). | "Skip" navigates to Login. "Next" navigates to Onboarding2. |
| 3 | **Onboarding Screen 2** | Second onboarding screen showing live GPS tracking and location sharing preview. | Moving rider illustration on route, live preview badge, toggle switch for location sharing, feature icons ("Live GPS tracking", "Location shared only during the ride"). | None (read-only screen). | "Back" navigates to Onboarding1. "Skip" navigates to Login. "Next" navigates to Onboarding3. |
| 4 | **Onboarding Screen 3** | Third onboarding screen demonstrating separation alerts and regrouping recommendations. | Safety demonstration map with rider animations, separation alert badges, regroup point visualization, feature icons ("Separation alerts", "Recommended meeting points"). "Get Started" button. | None (read-only screen). | "Back" navigates to Onboarding2. "Get Started" navigates to Login screen. |
| 5 | **Login Screen** | Screen for existing users to log in with email and password. | Email input, password input with visibility toggle, "Forgot password?" link, "Create account" link, login button with ActivityIndicator. | Email (validated with regex), Password (min 8 characters). | "Forgot password?" navigates to ForgotPassword screen. "Create account" navigates to Register screen. Password visibility toggle shows/hides password. |
| 6 | **Registration Screen** | Screen for new users to create an account. | Full name, email, phone number, password, confirm password, password strength meter, "Create account" button, "Already have an account? Log in" link. | Full name (min 2 characters), Email (validated with regex), Phone (10-15 digits), Password (min 8 chars, strength indicator), Confirm password (must match password). | Password visibility toggles for both password and confirm password. "Create account" navigates to EmailOTP screen on success. "Log in" navigates to Login screen. |
| 7 | **Forgot Password Screen** | Screen for users who need to recover their password. | Email input, "Send Reset Link" button, loading/error/success states. | Email (validated with regex). | "Send Reset Link" triggers placeholder 1.2s delay then shows success state. Success state shows email and "Back to Login" button. "Log in" navigates to Login screen. |
| 8 | **Reset Password Screen** | Screen for setting a new password after reset request. | New password field, confirm password field, password strength indicator, "Reset Password" button, loading/error/success states. | New password (min 8 chars, must include uppercase, lowercase, numeric), Confirm password (must match new password). | Password visibility toggles for both fields. "Reset Password" navigates to Login on success. "Back to Login" button returns to Login screen. |
| 9 | **Email OTP Verification Screen** | Screen for verifying the 6-digit OTP sent to the user's email. | Display of verified email address, 6-digit OTP input boxes (auto-focus between boxes), Resend OTP button with countdown, Verify button. | 6-digit OTP entered across 6 input boxes. | Email displayed from route parameter. "Back" navigates to Login. "Resend OTP" triggers 60-second countdown before re-enabling. "Verify" validates 6-digit OTP and navigates to Login on success. |

#### Screen-by-Screen Details

**1. Splash Screen**
- **Purpose**: First-time user experience, app introduction with animations.
- **Main UI Elements**: RydLink orange logo, animated ripple effects, three riders orbiting the logo, headline text ("RydLink", "Ride together", "Never lose the squad"), subtitle ("Live map, regroup alerts and SOS for every group ride"), CTA button ("Let's ride"), animated convoy dots, footer text.
- **User Interactions**: Press "Let's ride" CTA to proceed to onboarding flow.
- **Loading State**: Animated logo entrance, orbiting riders appearing, subtitle fading in, CTA sliding up - all coordinated via Animated.timing/spring animations.
- **Error State**: Not applicable (read-only animated screen).
- **Success State**: Transition to Onboarding1 screen via Animated.timing animation (leaving value animates opacity/scale out, then navigates to Onboarding1).
- **Password Visibility**: Not applicable.
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented frontend with animated logo, riders, and transition logic. Backend authentication not connected - transition is immediate without verification.

**2. Onboarding Screen 1**
- **Purpose**: Introduce core value proposition of group ride coordination.
- **Main UI Elements**: Animated group ride map, "Ride together, stay together" title, subtitle text, feature icons ("Create a ride in seconds", "Invite friends directly"), page dot indicators, "Skip" button (top right), "Next" button (bottom center with pulse animation).
- **User Interactions**: "Skip" navigates to Login screen. "Next" navigates to Onboarding2.
- **Back Navigation**: Back button in top bar navigates to Login (configured in navigation).
- **Loading State**: Feature items animate in one by one via Animated.stagger/spring.
- **Error State**: Not applicable (read-only screen).
- **Success State**: Transition to Onboarding2 screen via navigation.navigate('Onboarding2').
- **Password Visibility**: Not applicable.
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with animated map, rider pins, feature icons, and navigation. No backend connectivity.

**3. Onboarding Screen 2**
- **Purpose**: Explain live GPS tracking and location sharing features.
- **Main UI Elements**: Moving rider illustration along a route, live preview badge ("LIVE PREVIEW"), location sharing toggle track, feature icons ("Live GPS tracking for every rider", "Location shared only during the ride"), page dot indicators, "Skip" button (top left), "Back" button (top left, visible), "Next" button (bottom center with pulse animation).
- **User Interactions**: "Back" navigates to Onboarding1. "Skip" navigates to Login. "Next" navigates to Onboarding3.
- **Back Navigation**: "Back" button in top bar navigates to Onboarding1 via navigation.goBack().
- **Loading State**: Map elements and rider animations animate in on screen mount.
- **Error State**: Not applicable.
- **Success State**: Transition to Onboarding3 screen.
- **Password Visibility**: Not applicable.
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with moving rider illustration, live preview badge, and navigation. No backend GPS data.

**4. Onboarding Screen 3**
- **Purpose**: Demonstrate separation alerts and regrouping recommendations.
- **Main UI Elements**: Safety demonstration map with animated riders, regroup point visualization, separation alert badges (!, *, ✓), feature icons ("Separation, route deviation and unusual-stop alerts", "Recommended meeting points to regroup"), page dot indicators, "Back" button (top left), "Get Started" button (bottom center, wide, orange pulse-animated).
- **User Interactions**: "Back" navigates to Onboarding2. "Get Started" navigates to Login screen.
- **Back Navigation**: "Back" button navigates to Onboarding2 via navigation.goBack().
- **Loading State**: Rider animations and badge visibility animate in via shared animation clock.
- **Error State**: Not applicable.
- **Success State**: Transition to Login screen via navigation.navigate('Login').
- **Password Visibility**: Not applicable.
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with safety demonstration animation, regrouping badges, and navigation. No backend alert logic.

**5. Login Screen**
- **Purpose**: Authenticate returning users with email and password.
- **Main UI Elements**: Fixed header with RydLink logo and "Welcome" title, email input, password input with visibility toggle, "Forgot password?" link, "Create account" link, shake animation on failed validation, loading ActivityIndicator on login button, error banner for incorrect credentials, footer with "New to RydLink? Create account" link.
- **User Interactions**: Enter email and password, press "Log in" or press "Enter" key on keyboard. Password visibility toggle shows/hides password. "Forgot password?" navigates to ForgotPassword screen. "Create account" navigates to Register screen.
- **Input Validation**: Email must match valid email regex. Password must be at least 8 characters. On failure, inputs shake and error message displays.
- **Password Visibility**: Toggle button (Show/Hide) available on password field. Tapping reveals/hides password text.
- **Loading State**: Login button shows ActivityIndicator and becomes disabled during auth request (900ms placeholder delay).
- **Error State**: Banner at top of screen with "Incorrect email or password. Please try again." Shake animation on inputs. Error banner fades out after animation completes.
- **Success State**: Screen animates out (leaving transition), then keeps user on Login screen (Module 2 dashboard not yet implemented). Form resets for new attempt.
- **Password Visibility Controls**: Yes - Pressable toggle on password field.
- **OTP Input**: Not applicable (OTP flow is separate, triggered from Register screen).
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with validation, animations, password toggle, and navigation. Placeholder login logic (900ms timeout until backend integration). Password minimum updated to 8 characters to match registration screen.

**6. Registration Screen**
- **Purpose**: Create a new user account.
- **Main UI Elements**: Fixed header with "Back to Login" button and "RydLink" brand, full name input, email input, phone number input, password input with strength meter, confirm password input, "Create account" button, footer with "Already have an account? Log in" link. Fixed header remains visible during scroll.
- **User Interactions**: Enter full name, email, phone, password, and confirm password. Press "Create account" or press "Enter" on keyboard. Password strength meter updates as user types. Password visibility toggles available for both password and confirm password fields.
- **Input Validation**: Full name min 2 characters. Email must match valid email regex. Phone must be 10-15 digits (after stripping formatting). Password min 8 characters with strength meter (Weak/Fair/Good/Strong). Confirm password must match password. On failure, inputs shake and error messages display. Scroll view adjusts to keep inputs visible.
- **Password Visibility**: Toggle buttons for both password ("Show"/"Hide") and confirm password ("Show"/"Hide"). Each has its own state (showPw, showConfirm).
- **Loading State**: "Create account" button shows ActivityIndicator and becomes disabled during registration request (900ms placeholder delay). On success, animates out and navigates to EmailOTP screen with email parameter.
- **Error State**: Banner at top of screen with error message. Input fields show red border. Shake animation on invalid fields. Error banner persists until user corrects input or navigates away.
- **Success State**: Animation triggers, navigates to EmailOTP screen with email: `navigation.navigate('EmailOTP', { email: email.trim() })`.
- **Password Visibility Controls**: Yes - two toggles (password and confirm password), each with its own state.
- **OTP Input**: Not applicable during registration; OTP verification happens after registration on EmailOTP screen.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with all validation, strength meter, password toggles, and navigation. Placeholder registration logic (900ms timeout until backend integration). Fixed header stays visible during scroll.

**7. Forgot Password Screen**
- **Purpose**: Allow users to request a password reset email.
- **Main UI Elements**: Fixed header with "← Back to login" button and RydLink logo, page title ("Forgot your password?"), subtitle text, email input field, "Send Reset Link" button, loading/error/success states, footer with "Remember your password? Log in" button. Fixed header remains visible during scroll. Success state shows checkmark icon, "Check your email" title, and email address.
- **User Interactions**: Enter registered email address and press "Send Reset Link". On success, screen transitions to success state showing checkmark and email. "Back to Login" returns to Login screen. "Log in" navigates to Login screen.
- **Input Validation**: Email must match valid email regex. On failure, error message displays above email field.
- **Password Visibility**: Not applicable (no password fields on this screen).
- **Loading State**: "Send Reset Link" button shows ActivityIndicator and becomes disabled during request (1.2s placeholder delay).
- **Error State**: Red error banner at top of screen with message "Unable to process your request. Please try again." Input field shows red border. Shake animation on input.
- **Success State**: Checkmark icon, "Check your email" title, email address highlighted, text "password reset instructions will be sent to that address." "Back to Login" button navigates to Login screen.
- **Password Visibility**: Not applicable.
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with email validation, loading/error/success states, and navigation. Placeholder logic (1.2s delay instead of actual backend call). Fixed header stays visible during scroll. Success state clearly indicates email was submitted.

**8. Reset Password Screen**
- **Purpose**: Allow users to set a new password after receiving a reset link.
- **Main UI Elements**: Fixed header with "← Back to login" button and RydLink logo, page title ("Create New Password"), subtitle text, new password field with strength indicator, confirm password field, "Reset Password" button, loading/error/success states. Fixed header remains visible during scroll. Success state shows checkmark, "Password Reset Successful!" title, and "Continue to Login" button.
- **User Interactions**: Enter new password and confirm password. Press "Reset Password" or press "Enter" on keyboard. Password strength indicator updates as user types. Password visibility toggles available for both fields.
- **Input Validation**: New password min 8 characters, must include uppercase, lowercase, and numeric characters. Confirm password must match new password. On failure, inputs shake and error messages display. Confirm password match indicator shows "✓ Passwords match" when matching.
- **Password Visibility**: Toggle buttons for both new password ("Show"/"Hide") and confirm password ("Show"/"Hide"). Each has its own state (showPassword, showConfirm).
- **Loading State**: "Reset Password" button shows ActivityIndicator and becomes disabled during request (1.2s placeholder delay).
- **Error State**: Red error banner at top of screen with message "Unable to reset your password. Your recovery link may have expired or became invalid." Input fields show red border. Shake animation on invalid fields.
- **Success State**: Checkmark icon, "Password Reset Successful!" title, description "Your RydLink account password has been updated. You can now log in using your new password." "Continue to Login" button navigates to Login screen.
- **Password Visibility Controls**: Yes - two toggles (password and confirm password).
- **OTP Input**: Not applicable.
- **Resend Countdown**: Not applicable.
- **Implementation Status**: Fully implemented with password validation, strength indicator, password toggles, and navigation. Placeholder reset logic (1.2s delay until backend integration). Fixed header stays visible during scroll.

**9. Email OTP Verification Screen**
- **Purpose**: Verify the 6-digit OTP sent to the user's email after registration.
- **Main UI Elements**: Fixed header with "← Back" button and RydLink logo, "Verify Your Email" title, "A verification code has been sent to" subtitle, verified email address (display-only, non-editable), 6-digit OTP input boxes (6 individual centered boxes), auto-focus between boxes, error banner for invalid OTP, Resend OTP button with countdown timer, Verify button. Fixed header remains visible during scroll.
- **User Interactions**: Enter 6-digit OTP across the 6 input boxes. Auto-focus advances to next box on input, backspace deletes from current box and focuses previous box. "Resend OTP" sends new code and starts 60-second countdown. "Verify" validates the OTP and navigates to Login on success. "Back" navigates to Login screen.
- **OTP Input Behavior**: Each of 6 input boxes accepts exactly 1 character. Auto-focus moves to next box after entry. Backspace deletes current box and focuses previous box. Pasting multiple digits distributes them across starting from the focused box. Error shows "Please enter a 6-digit OTP." if length != 6.
- **Resend Countdown**: Starts at 60 seconds. Countdown displays as "Resend in MM:SS". Button disabled during countdown. After 60 seconds, button enables and shows "Resend OTP".
- **Password Visibility**: Not applicable.
- **Loading State**: "Verify" button shows small ActivityIndicator and becomes disabled during verification (1.2s placeholder timeout).
- **Error State**: Red error banner at top with "Please enter a 6-digit OTP." if OTP length != 6.
- **Success State**: Checkmark icon, "Verification Successful" title, description "Your email has been verified successfully. You can now log in to your account." "Continue to Login" button navigates to Login screen.
- **Navigation**: "Back" navigates to Login. "Continue to Login" on success navigates to Login. "Resend OTP" triggers new code request.
- **Implementation Status**: Fully implemented with 6-digit OTP input, auto-focus, backspace, pasting, countdown timer, and navigation. Placeholder verification (1.2s timeout instead of backend API). Fixed header stays visible during scroll.

#### Overall Module 1 Documentation Notes

- **Theme Consistency**: All screens use the RydLink dark theme (#0B0B0D background, #ea6e09 orange accent, #FFFFFF white). Consistent typography, spacing, and color usage across all pages.
- **Loading States**: All screens with user input show ActivityIndicator during backend requests. Placeholder delays range from 900ms to 1200ms until backend integration.
- **Error States**: All screens show error banners or inline error messages on validation failure. Consistent use of #FF6B6B error color.
- **Success States**: All screens show success icons/titles/descriptions with navigation to the next screen (typically Login).
- **Password Visibility**: Login, Register, Reset Password, and Forgot Password screens all have password visibility toggle controls.
- **OTP Input**: Only the Email OTP Verification screen has 6-digit OTP input with auto-focus, backspace, and resend countdown.
- **Backend Integration Status**: ✅ All nine authentication screens are fully implemented with UI, animations, validation, and navigation. Backend connectivity is partially complete - JWT authentication, registration, and login flows have backend support via the accounts app. OTP verification, password reset, and profile management are simulated with placeholder timeouts (900ms/1200ms) and will connect to backend APIs in future modules.
- **Navigation Flow**: Splash → Onboarding1 → Onboarding2 → Onboarding3 → (Login/Register) → EmailOTP → Login. Forgot Password → Reset Password → Login. Register → EmailOTP → Login.
- **Fixed Headers**: Register, Forgot Password, and Reset Password screens have fixed headers that remain visible during scroll.
- **Keyboard Handling**: All authentication screens use ScrollView with keyboardShouldPersistTaps="handled" and keyboardDismissMode="on-drag" to prevent keyboard covering input fields.

#### Module 2-13 Frontend Status Summary

| Feature | Status | Notes |
|---------|--------|-------|
| Ride Creation Screen | ❌ Not implemented | No screen exists beyond onboarding |
| Ride Lobby Screen | ❌ Not implemented | No screen exists |
| Live Map Screen | ❌ Not implemented | No screen exists |
| GPS Location Tracking | ❌ Not implemented | GPS code exists in onboarding only |
| WebSocket Connection | ❌ Not implemented | No WebSocket service implemented |
| Separation Alerts | ❌ Not implemented | No alert logic |
| Meeting Point Recommendations | ❌ Not implemented | No screen or logic |
| Ride Events (fuel/food/rest/breakdown) | ❌ Not implemented | No screen or API integration |
| Emergency Reporting | ❌ Not implemented | No screen or API integration |
| Push Notifications | ⚠️ Configuration present | Device token API endpoint exists but not functional |
| Ride History | ❌ Not implemented | No screen exists |