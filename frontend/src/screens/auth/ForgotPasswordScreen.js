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

import styles from '../../style/ForgotPasswordStyle';
import { colors } from '../../style/SplashStyle';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen({
  navigation,
  onForgotPassword,
}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');

  const scrollRef = useRef(null);
  const emailRef = useRef(null);

  const headerIn = useRef(new Animated.Value(0)).current;
  const formIn = useRef(new Animated.Value(0)).current;
  const leaving = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  // Entrance animation
  useEffect(() => {
    const intro = Animated.parallel([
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

    intro.start();

    return () => intro.stop();
  }, [headerIn, formIn]);

  // Fade and rise animation
  const rise = (value) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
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

  // Email validation
  const validate = () => {
    if (!EMAIL_RE.test(email.trim())) {
      setError('Enter a valid email address');
      return false;
    }

    setError('');
    return true;
  };

  // Send password recovery request
  const handleSubmit = async () => {
    if (loading) return;

    setRequestError('');

    if (!validate()) {
      doShake();

      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

      return;
    }

    setLoading(true);

    try {
      if (typeof onForgotPassword !== 'function') {
        throw new Error(
          'Password recovery service is unavailable. Please try again.'
        );
      }

      const result = await onForgotPassword(email.trim());

      setSubmittedMessage(
        result?.message ||
          'If an account exists for this email, password reset instructions have been sent.'
      );
      setSubmitted(true);

      // Show success content from the top
      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

    } catch (e) {
      setRequestError(
        e?.message || 'Unable to process your request. Please try again.'
      );

      doShake();

    } finally {
      setLoading(false);
    }
  };

  // Button press animations
  const pressIn = () => {
    Animated.spring(press, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(press, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  // Back navigation
  const handleBack = () => {
    if (loading) return;

    Animated.timing(leaving, {
      toValue: 1,
      duration: 220,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      navigation.navigate('Login');
    });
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
                outputRange: [1, 1.04],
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
            onPress={handleBack}
            disabled={loading}
            hitSlop={12}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ← Back to login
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
              Forgot your
            </Text>

            <Text style={styles.titleAccent}>
              password?
            </Text>

            <Text style={styles.subtitle}>
              Don't worry! It happens. Enter your registered
              email address and we'll help you recover your account.
            </Text>
          </Animated.View>

          {/* FORM */}

          {!submitted ? (

            <Animated.View
              style={[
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

              {/* EMAIL FIELD */}

              <View style={styles.fieldBlock}>
                <Text style={styles.label}>
                  Email Address
                </Text>

                <View
                  style={[
                    styles.inputRow,
                    error && styles.inputError,
                  ]}
                >
                  <TextInput
                    ref={emailRef}
                    style={styles.input}
                    placeholder="you@example.com"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    selectionColor={colors.primary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      setError('');
                      setRequestError('');
                    }}
                    returnKeyType="send"
                    onSubmitEditing={handleSubmit}
                    blurOnSubmit={true}
                  />
                </View>

                {!!error && (
                  <Text style={styles.errorText}>
                    {error}
                  </Text>
                )}

                <Text style={styles.hint}>
                  Enter the email address associated with your
                  RydLink account.
                </Text>
              </View>

              {/* SEND RESET LINK BUTTON */}

              <Pressable
                onPress={handleSubmit}
                onPressIn={pressIn}
                onPressOut={pressOut}
                disabled={loading}
              >
                <Animated.View
                  style={[
                    styles.button,
                    {
                      transform: [
                        { scale: press },
                      ],
                    },
                  ]}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.bg} />
                  ) : (
                    <Text style={styles.buttonText}>
                      Send Reset Link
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
                  onPress={handleBack}
                  disabled={loading}
                >
                  <Text style={styles.footerLink}>
                    Log in
                  </Text>
                </Pressable>
              </View>

            </Animated.View>

          ) : (

            /* SUCCESS STATE */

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
                Check your email
              </Text>

              <Text style={styles.successDescription}>
                {submittedMessage}
              </Text>

              <Pressable
                style={styles.button}
                onPress={handleBack}
              >
                <Text style={styles.buttonText}>
                  Back to Login
                </Text>
              </Pressable>
            </Animated.View>

          )}

        </ScrollView>
      </View>
    </Animated.View>
  );
}