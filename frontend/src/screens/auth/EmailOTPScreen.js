import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StatusBar,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';

import styles from '../../style/OTPStyle';
import { colors } from '../../style/SplashStyle';

// How long the user must wait before asking for a new code (seconds)
const RESEND_SECONDS = 60;

// 60 -> "01:00", 45 -> "00:45"
const formatTime = (totalSeconds) => {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export default function EmailOTPScreen({ navigation, route }) {
  const email = route.params?.email || '';

  const [otp, setOtp] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  // The first code was just sent when this screen opens, so the timer starts running now.
  // Use useState(0) instead if you want "Resend OTP" to be available immediately.
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);

  const otpRefs = useRef([]);

  const canResend = resendSeconds === 0;

  // Countdown for resending OTP
  useEffect(() => {
    if (resendSeconds <= 0) return;

    const timer = setTimeout(() => {
      setResendSeconds((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendSeconds]);

  // Handle OTP input and pasted digits
  const handleChange = (index, text) => {
    const digits = text.replace(/\D/g, '');

    if (digits.length > 1) {
      const updatedOtp = otp.split('');

      for (let i = 0; i < digits.length && index + i < 6; i++) {
        updatedOtp[index + i] = digits[i];
      }

      const newOtp = Array.from(
        { length: 6 },
        (_, i) => updatedOtp[i] || ''
      ).join('');

      setOtp(newOtp);

      const nextIndex = Math.min(index + digits.length, 5);
      setFocusedIndex(nextIndex);
      otpRefs.current[nextIndex]?.focus();

      return;
    }

    const updatedOtp = Array.from(
      { length: 6 },
      (_, i) => otp[i] || ''
    );

    updatedOtp[index] = digits;

    setOtp(updatedOtp.join(''));

    if (digits && index < 5) {
      setFocusedIndex(index + 1);
      otpRefs.current[index + 1]?.focus();
    }

    setError('');
    setVerified(false);
  };

  // Handle backspace
  const handleKeyPress = (index, key) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      setFocusedIndex(index - 1);
      otpRefs.current[index - 1]?.focus();
    }
  };

  // Verify OTP
  const verifyOtp = () => {
    if (otp.length !== 6) {
      setError('Please enter a 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');

    // Temporary verification simulation.
    // Connect your backend OTP verification API here.
    setTimeout(() => {
      setLoading(false);
      setVerified(true);
    }, 1200);
  };

  // Resend OTP
  const resendOtp = () => {
    if (!canResend || loading) return;

    setOtp('');
    setError('');
    setVerified(false);
    setFocusedIndex(0);
    setResendSeconds(RESEND_SECONDS);

    otpRefs.current[0]?.focus();

    // Connect your backend OTP resend API here.
  };

  return (
    <View style={styles.flex}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.bg}
      />

      {/* Fixed Header */}
      <View style={styles.fixedHeader}>
        <Pressable
          onPress={() => navigation.navigate('Login')}
          style={styles.backButton}
          hitSlop={12}
        >
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {/* Header Content */}
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <Image
              source={require('../../assets/images/RydLink_icon_orange.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>
            Verify Your Email
          </Text>

          <Text style={styles.subtitle}>
            A verification code has been sent to
          </Text>
        </View>

        {/* Form */}
        <View>
          <Text style={styles.label}>
            Email Address
          </Text>

          <View style={styles.fieldBlock}>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="rgba(255,255,255,0.35)"
                selectionColor={colors.primary}
                value={email}
                editable={false}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* OTP Input */}
          <Text style={styles.label}>
            Enter 6-Digit OTP
          </Text>

          <View style={styles.otpContainer}>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <View key={index} style={styles.otpBox}>
                <TextInput
                  ref={(ref) => {
                    otpRefs.current[index] = ref;
                  }}
                  style={[
                    styles.otpInput,
                    index === focusedIndex && styles.otpInputFocused,
                  ]}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp[index] || ''}
                  onChangeText={(text) => handleChange(index, text)}
                  onKeyPress={({ nativeEvent }) =>
                    handleKeyPress(index, nativeEvent.key)
                  }
                  onFocus={() => setFocusedIndex(index)}
                  selectionColor={colors.primary}
                  textAlign="center"
                  selectTextOnFocus
                />
              </View>
            ))}
          </View>

          {/* Error Message */}
          {!!error && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>
                {error}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          {!verified && (
            <View style={styles.actions}>
              <Pressable
                onPress={resendOtp}
                style={[
                  styles.resendButton,
                  !canResend && styles.disabledButton,
                ]}
                disabled={!canResend || loading}
              >
                <Text style={styles.resendText}>
                  {canResend
                    ? 'Resend OTP'
                    : `Resend in ${formatTime(resendSeconds)}`}
                </Text>
              </Pressable>

              <Pressable
                onPress={verifyOtp}
                style={styles.verifyButton}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.bg}
                  />
                ) : (
                  <Text style={styles.verifyText}>
                    Verify
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {/* Success State */}
          {verified && (
            <View style={styles.successContainer}>
              <Text style={styles.successIcon}>✓</Text>

              <Text style={styles.successTitle}>
                Verification Successful
              </Text>

              <Text style={styles.successDescription}>
                Your email has been verified successfully.
                You can now log in to your account.
              </Text>

              <Pressable
                style={styles.button}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.buttonText}>
                  Continue to Login
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}