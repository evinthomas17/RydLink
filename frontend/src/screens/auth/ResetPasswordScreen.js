
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  Image,
  TextInput,
  Animated,
  Easing,
  Pressable,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import styles from '../../style/ResetPasswordStyle';
import { colors } from '../../style/SplashStyle';

// Password strength calculation
const getPasswordStrength = (password) => {
  if (!password) return 0;

  let score = 0;

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  return score;
};

const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function ResetPasswordScreen({
  navigation,
  route,
  onResetPassword,
}) {
  const resetToken = route.params?.resetToken ?? route.params?.token ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Refs
  const scrollRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  // Animations
  const headerIn = useRef(new Animated.Value(0)).current;
  const formIn = useRef(new Animated.Value(0)).current;
  const leaving = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  const strength = getPasswordStrength(password);

  // Reset form state when a new deep-link token arrives while already on this screen
  useEffect(() => {
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setRequestError('');
    setSuccess(false);
    setSuccessMessage('');
  }, [resetToken]);

  // Entrance animation
  useEffect(() => {
    const animation = Animated.parallel([
      Animated.spring(headerIn, {
        toValue: 1,
        friction: 8,
        tension: 60,
        delay: 100,
        useNativeDriver: true,
      }),

      Animated.spring(formIn, {
        toValue: 1,
        friction: 8,
        tension: 60,
        delay: 250,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [headerIn, formIn]);

  // Rise animation
  const rise = (value) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [25, 0],
        }),
      },
    ],
  });

  // Shake animation
  const doShake = () => {
    shake.setValue(0);

    Animated.sequence([
      Animated.timing(shake, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: -1,
        duration: 70,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: 1,
        duration: 70,
        useNativeDriver: true,
      }),

      Animated.timing(shake, {
        toValue: 0,
        duration: 70,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Password validation
  const validate = () => {
    const newErrors = {};

    if (password.length < 8) {
      newErrors.password =
        'Password must contain at least 8 characters.';
    } else if (
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password)
    ) {
      newErrors.password =
        'Include uppercase, lowercase and numeric characters.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword =
        'Please confirm your new password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword =
        'Passwords do not match.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit new password
  const handleResetPassword = async () => {
    if (loading || success) return;

    setRequestError('');

    if (!validate()) {
      doShake();

      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

      return;
    }

    if (!String(resetToken).trim()) {
      setRequestError(
        'Missing or invalid password reset token. Please open the reset link from your email.'
      );
      doShake();
      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });
      return;
    }

    setLoading(true);

    try {
      if (typeof onResetPassword !== 'function') {
        throw new Error(
          'Password reset service is unavailable. Please try again.'
        );
      }

      const result = await onResetPassword({
        token: String(resetToken).trim(),
        password,
      });

      setSuccessMessage(
        result?.message ||
          'Your RydLink account password has been updated. You can now log in using your new password.'
      );
      setSuccess(true);

      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

    } catch (e) {
      setRequestError(
        e?.message ||
          'Unable to reset your password. Your recovery link may have expired or become invalid.'
      );

      doShake();

    } finally {
      setLoading(false);
    }
  };

  // Button animations
  const handlePressIn = () => {
    Animated.spring(press, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(press, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  // Navigate to Login
  const handleLogin = () => {
    if (loading) return;

    Animated.timing(leaving, {
      toValue: 1,
      duration: 220,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => navigation.navigate('Login'));
  };

  // Shake style
  const shakeStyle = {
    transform: [
      {
        translateX: shake.interpolate({
          inputRange: [-1, 1],
          outputRange: [-8, 8],
        }),
      },
    ],
  };

  return (
    <Animated.View
      style={[
        styles.flex,
        {
          opacity: leaving.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),

          transform: [
            {
              scale: leaving.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.03],
              }),
            },
          ],
        },
      ]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.bg}
      />

      <View style={styles.flex}>

        {/* FIXED HEADER */}

        <View style={styles.fixedHeader}>
          <Pressable
            onPress={handleLogin}
            disabled={loading}
            hitSlop={12}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ← Back to Login
            </Text>
          </Pressable>
        </View>

        {/* SCROLLABLE CONTENT */}

        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >

          {/* PAGE HEADER */}

          <Animated.View
            style={[
              styles.header,
              rise(headerIn),
            ]}
          >
            <View style={styles.logoWrap}>
              <Image
                source={require('../../assets/images/RydLink_icon_orange.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.title}>
              Create New
            </Text>

            <Text style={styles.titleAccent}>
              Password
            </Text>

            <Text style={styles.subtitle}>
              Choose a strong password to keep your RydLink
              account safe and secure.
            </Text>
          </Animated.View>

          {!success ? (

            /* PASSWORD FORM */

            <Animated.View
              style={[
                styles.form,
                rise(formIn),
                shakeStyle,
              ]}
            >

              {!!requestError && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>
                    {requestError}
                  </Text>
                </View>
              )}

              {/* NEW PASSWORD */}

              <View style={styles.fieldBlock}>
                <Text style={styles.label}>
                  New Password
                </Text>

                <View
                  style={[
                    styles.inputRow,
                    errors.password && styles.inputError,
                  ]}
                >
                  <TextInput
                    ref={passwordRef}
                    style={styles.input}
                    placeholder="Enter new password"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    selectionColor={colors.primary}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={password}
                    onChangeText={(value) => {
                      setPassword(value);

                      setErrors((prev) => ({
                        ...prev,
                        password: '',
                      }));

                      setRequestError('');
                    }}
                    returnKeyType="next"
                    onSubmitEditing={() =>
                      confirmRef.current?.focus()
                    }
                    blurOnSubmit={false}
                  />

                  <Pressable
                    onPress={() =>
                      setShowPassword((prev) => !prev)
                    }
                    hitSlop={10}
                  >
                    <Text style={styles.toggleText}>
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </Pressable>
                </View>

                {!!errors.password && (
                  <Text style={styles.errorText}>
                    {errors.password}
                  </Text>
                )}

                {/* PASSWORD STRENGTH */}

                {password.length > 0 ? (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBars}>
                      {[1, 2, 3, 4].map((item) => (
                        <View
                          key={item}
                          style={[
                            styles.strengthBar,
                            item <= strength &&
                              styles.strengthActive,
                          ]}
                        />
                      ))}
                    </View>

                    <Text style={styles.strengthText}>
                      Password strength: {strengthLabels[strength]}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.hint}>
                    Use at least 8 characters with uppercase,
                    lowercase and numbers.
                  </Text>
                )}
              </View>

              {/* CONFIRM PASSWORD */}

              <View style={styles.fieldBlock}>
                <Text style={styles.label}>
                  Confirm New Password
                </Text>

                <View
                  style={[
                    styles.inputRow,
                    errors.confirmPassword && styles.inputError,
                  ]}
                >
                  <TextInput
                    ref={confirmRef}
                    style={styles.input}
                    placeholder="Re-enter new password"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    selectionColor={colors.primary}
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={confirmPassword}
                    onChangeText={(value) => {
                      setConfirmPassword(value);

                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: '',
                      }));

                      setRequestError('');
                    }}
                    returnKeyType="done"
                    onSubmitEditing={handleResetPassword}
                  />

                  <Pressable
                    onPress={() =>
                      setShowConfirm((prev) => !prev)
                    }
                    hitSlop={10}
                  >
                    <Text style={styles.toggleText}>
                      {showConfirm ? 'Hide' : 'Show'}
                    </Text>
                  </Pressable>
                </View>

                {!!errors.confirmPassword && (
                  <Text style={styles.errorText}>
                    {errors.confirmPassword}
                  </Text>
                )}

                {confirmPassword.length > 0 &&
                  password === confirmPassword && (
                    <Text style={styles.matchText}>
                      ✓ Passwords match
                    </Text>
                  )}
              </View>

              {/* RESET BUTTON */}

              <Pressable
                onPress={handleResetPassword}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={loading}
              >
                <Animated.View
                  style={[
                    styles.button,
                    {
                      transform: [{ scale: press }],
                    },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.bg} />
                  ) : (
                    <Text style={styles.buttonText}>
                      Reset Password
                    </Text>
                  )}
                </Animated.View>
              </Pressable>

              {/* FOOTER */}

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  Remember your password?{' '}
                </Text>

                <Pressable
                  onPress={handleLogin}
                  disabled={loading}
                >
                  <Text style={styles.footerLink}>
                    Log in
                  </Text>
                </Pressable>
              </View>

            </Animated.View>

          ) : (

            /* SUCCESS SCREEN */

            <Animated.View
              style={[
                styles.successContainer,
                rise(formIn),
              ]}
            >
              <View style={styles.successIcon}>
                <Text style={styles.successIconText}>
                  ✓
                </Text>
              </View>

              <Text style={styles.successTitle}>
                Password Reset Successful!
              </Text>

              <Text style={styles.successDescription}>
                {successMessage}
              </Text>

              <Pressable
                style={styles.button}
                onPress={handleLogin}
              >
                <Text style={styles.buttonText}>
                  Continue to Login
                </Text>
              </Pressable>
            </Animated.View>

          )}

        </ScrollView>
      </View>
    </Animated.View>
  );
}
