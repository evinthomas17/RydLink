
import React from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from './src/screens/auth/SplashScreen';
import Onboarding1Screen from './src/screens/main/Onboarding1Screen';
import Onboarding2Screen from './src/screens/main/Onboarding2Screen';
import Onboarding3Screen from './src/screens/main/Onboarding3Screen';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/auth/ResetPasswordScreen';
import EmailOTPScreen from './src/screens/auth/EmailOTPScreen';
import SuccessScreen from './src/screens/auth/SuccessScreen';

const Stack = createNativeStackNavigator();

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'http://10.14.31.89:8000/api/v1'
).replace(/\/+$/, '');

/* ---------- Error Handling ---------- */

function extractErrorMessage(data) {
  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const values = Object.values(data.errors).flat();

      for (const item of values) {
        if (typeof item === 'string' && item.trim().length > 0) {
          return item;
        }
      }
    }

    if (typeof data.detail === 'string' && data.detail.trim().length > 0) {
      return data.detail;
    }

    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message;
    }
  }

  return '';
}

/* ---------- API Request ---------- */

async function postAuth(endpoint, payload, networkErrorMessage) {
  const url = `${API_BASE_URL}${endpoint}`;

  console.log('[RydLink API] URL:', url);
  console.log('[RydLink API] Method: POST');

  let response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error('[RydLink API] Network error:', err);

    throw new Error(
      `${networkErrorMessage} (${err?.message || 'Unknown error'})`
    );
  }

  console.log('[RydLink API] Status:', response.status);

  let result = null;

  try {
    result = await response.json();
  } catch (err) {
    console.error('[RydLink API] Response parsing error:', err);
  }

  const data = result && typeof result === 'object' ? result : {};

  console.log('[RydLink API] Response:', JSON.stringify(data));

  return { response, data };
}

/* ---------- Clear Stored Authentication ---------- */

async function clearStoredAuth() {
  try {
    await AsyncStorage.multiRemove([
      'accessToken',
      'refreshToken',
      'user',
    ]);
  } catch (err) {
    console.error('[RydLink Auth] Storage cleanup error:', err);
  }
}

/* ---------- Login ---------- */

async function login({ email, password }) {
  let response;
  let data;

  try {
    ({ response, data } = await postAuth(
      '/auth/login/',
      { email, password },
      'Unable to connect to the login service. Please try again.'
    ));
  } catch (err) {
    await clearStoredAuth();
    throw err;
  }

  if (response.status === 401 || response.status === 400) {
    await clearStoredAuth();

    const message = extractErrorMessage(data);

    if (message) {
      throw new Error(message);
    }

    return false;
  }

  if (!response.ok) {
    await clearStoredAuth();

    const message = extractErrorMessage(data);

    if (message) {
      throw new Error(message);
    }

    throw new Error('Login service is unavailable. Please try again.');
  }

  const hasValidTokens =
    typeof data.access === 'string' &&
    data.access.trim().length > 0 &&
    typeof data.refresh === 'string' &&
    data.refresh.trim().length > 0;

  if (!hasValidTokens) {
    await clearStoredAuth();

    throw new Error('Invalid authentication response from server.');
  }

  await AsyncStorage.multiSet([
    ['accessToken', data.access],
    ['refreshToken', data.refresh],
    ['user', JSON.stringify(data.user || null)],
  ]);

  console.log('[RydLink Auth] Login successful.');

  return true;
}

/* ---------- Registration ---------- */

async function register({ fullName, email, phone, password }) {
  const { response, data } = await postAuth(
    '/auth/register/',
    { fullName, email, phone, password },
    'Unable to connect to the registration service. Please try again.'
  );

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(data) ||
        'Could not create your account. Please try again.'
    );
  }

  return data;
}

/* ---------- Verify Email OTP ---------- */

async function verifyEmailOtp({ email, otp }) {
  const { response, data } = await postAuth(
    '/auth/verify-email/',
    { email, otp },
    'Unable to connect to the verification service. Please try again.'
  );

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(data) ||
        'Unable to verify OTP. Please try again.'
    );
  }

  return data;
}

/* ---------- Resend Email OTP ---------- */

async function resendEmailOtp({ email }) {
  const { response, data } = await postAuth(
    '/auth/resend-otp/',
    { email },
    'Unable to connect to the verification service. Please try again.'
  );

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(data) ||
        'Unable to resend OTP. Please try again.'
    );
  }

  return data;
}

/* ---------- Forgot Password ---------- */

async function forgotPassword(input) {
  const email =
    typeof input === 'string' ? input : input?.email || '';

  const { response, data } = await postAuth(
    '/auth/forgot-password/',
    { email },
    'Unable to connect to the password recovery service. Please try again.'
  );

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(data) ||
        'Unable to process your request. Please try again.'
    );
  }

  return data;
}

/* ---------- Reset Password ---------- */

async function resetPassword({ token, password }) {
  const { response, data } = await postAuth(
    '/auth/reset-password/',
    { token, password },
    'Unable to connect to the password reset service. Please try again.'
  );

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(data) ||
        'Unable to reset your password. Please try again.'
    );
  }

  return data;
}

/* ---------- Deep Linking ---------- */

const linking = {
  prefixes: ['rydlink://'],

  config: {
    initialRouteName: 'Login',

    screens: {
      Splash: 'splash',
      Onboarding1: 'onboarding-1',
      Onboarding2: 'onboarding-2',
      Onboarding3: 'onboarding-3',
      Login: 'login',
      Register: 'register',
      ForgotPassword: 'forgot-password',
      ResetPassword: 'reset-password',
      EmailOTP: 'verify-email',
      Success: 'success',
    },
  },
};

/* ---------- Main Application ---------- */

export default function App() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
        />

        <Stack.Screen
          name="Onboarding1"
          component={Onboarding1Screen}
        />

        <Stack.Screen
          name="Onboarding2"
          component={Onboarding2Screen}
        />

        <Stack.Screen
          name="Onboarding3"
          component={Onboarding3Screen}
        />

        <Stack.Screen name="Login">
          {(props) => (
            <LoginScreen
              {...props}
              onLogin={login}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Register">
          {(props) => (
            <RegisterScreen
              {...props}
              onRegister={register}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ForgotPassword">
          {(props) => (
            <ForgotPasswordScreen
              {...props}
              onForgotPassword={forgotPassword}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ResetPassword">
          {(props) => (
            <ResetPasswordScreen
              {...props}
              onResetPassword={resetPassword}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="EmailOTP">
          {(props) => (
            <EmailOTPScreen
              {...props}
              onVerifyOtp={verifyEmailOtp}
              onResendOtp={resendEmailOtp}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="Success"
          component={SuccessScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
