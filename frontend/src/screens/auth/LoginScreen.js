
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

import styles, { ERROR } from '../../style/LoginStyle';
import { colors } from '../../style/SplashStyle';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Input Field ---------- */

function Field({
  label,
  error,
  right,
  inputRef,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? ERROR
    : focused
    ? colors.primary
    : 'rgba(255,255,255,0.14)';

  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.label}>{label}</Text>

      <View style={[styles.inputRow, { borderColor }]}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholderTextColor="rgba(255,255,255,0.35)"
          selectionColor={colors.primary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />

        {right}
      </View>

      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

/* ---------- Login Screen ---------- */

export default function LoginScreen({ navigation, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const passwordRef = useRef(null);

  const headerIn = useRef(new Animated.Value(0)).current;
  const formIn = useRef(new Animated.Value(0)).current;
  const footIn = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const leaving = useRef(new Animated.Value(0)).current;

  /* ---------- Entrance Animations ---------- */

  useEffect(() => {
    const seq = (v, delay) =>
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(v, {
          toValue: 1,
          friction: 8,
          tension: 60,
          useNativeDriver: true,
        }),
      ]);

    const intro = Animated.parallel([
      seq(headerIn, 80),
      seq(formIn, 260),
      seq(footIn, 440),
    ]);

    intro.start();

    return () => intro.stop();
  }, [headerIn, formIn, footIn]);

  /* ---------- Animation Styles ---------- */

  const rise = (v, from = 36) => ({
    opacity: v,
    transform: [
      {
        translateY: v.interpolate({
          inputRange: [0, 1],
          outputRange: [from, 0],
        }),
      },
    ],
  });

  /* ---------- Shake Animation ---------- */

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

  /* ---------- Validation ---------- */

  const validate = () => {
    const next = {};

    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }

    if (password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  /* ---------- Login Handler ---------- */

  const handleLogin = async () => {
    if (loading) return;

    setAuthError('');

    if (!validate()) {
      doShake();
      return;
    }

    setLoading(true);

    try {
      if (typeof onLogin !== 'function') {
        throw new Error('Login service is unavailable. Please try again.');
      }

      const ok =
        (await onLogin({
          email: email.trim(),
          password,
        })) === true;

      if (!ok) {
        throw new Error('invalid');
      }

      navigation.navigate('Success');
      setLoading(false);
    } catch (e) {
      setAuthError(
        e?.message === 'invalid'
          ? 'Incorrect email or password. Please try again.'
          : e?.message || 'Unable to log in. Please try again.'
      );

      doShake();
      setLoading(false);
    }
  };

  /* ---------- Button Animations ---------- */

  const pressIn = () => {
    Animated.spring(press, {
      toValue: 0.95,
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

  /* ---------- UI ---------- */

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
                outputRange: [1, 1.06],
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
        {/* Updated ScrollView */}

        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scroll,
            {
              flexGrow: 1,
              paddingBottom: 40,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
        >
          {/* Header */}

          <Animated.View
            style={[styles.header, rise(headerIn)]}
          >
            <View style={styles.logoWrap}>
              <View style={styles.logoShadow} />

              <View style={styles.logoTile}>
                <Image
                  source={require('../../assets/images/RydLink_icon_orange.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <Text style={styles.title}>Welcome,</Text>

            <Text style={styles.titleAccent}>rider.</Text>

            <Text style={styles.sub}>
              Log in to rejoin your group rides.
            </Text>
          </Animated.View>

          {/* Login Form */}

          <Animated.View
            style={[
              rise(formIn),
              {
                transform: [
                  ...rise(formIn).transform,
                  {
                    translateX: shake.interpolate({
                      inputRange: [-1, 1],
                      outputRange: [-8, 8],
                    }),
                  },
                ],
              },
            ]}
          >
            {!!authError && (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>
                  {authError}
                </Text>
              </View>
            )}

            {/* Email */}

            <Field
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={(t) => {
                setEmail(t);

                if (authError) {
                  setAuthError('');
                }

                if (errors.email) {
                  setErrors((e) => ({
                    ...e,
                    email: undefined,
                  }));
                }
              }}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              returnKeyType="next"
              onSubmitEditing={() =>
                passwordRef.current &&
                passwordRef.current.focus()
              }
              blurOnSubmit={false}
            />

            {/* Password */}

            <Field
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={(t) => {
                setPassword(t);

                if (authError) {
                  setAuthError('');
                }

                if (errors.password) {
                  setErrors((e) => ({
                    ...e,
                    password: undefined,
                  }));
                }
              }}
              error={errors.password}
              inputRef={passwordRef}
              secureTextEntry={!showPw}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              right={
                <Pressable
                  onPress={() =>
                    setShowPw((s) => !s)
                  }
                  hitSlop={10}
                >
                  <Text style={styles.toggle}>
                    {showPw ? 'Hide' : 'Show'}
                  </Text>
                </Pressable>
              }
            />

            {/* Forgot Password */}

            <View style={styles.forgotRow}>
              <Pressable
                onPress={() =>
                  navigation.navigate('ForgotPassword')
                }
                hitSlop={10}
              >
                <Text style={styles.forgot}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>

            {/* Login Button */}

            <Pressable
              onPress={handleLogin}
              onPressIn={pressIn}
              onPressOut={pressOut}
              disabled={loading}
            >
              <Animated.View
                style={[
                  styles.btnWrap,
                  {
                    transform: [{ scale: press }],
                  },
                ]}
              >
                <View style={styles.btnShadow} />

                <View style={styles.btn}>
                  {loading ? (
                    <ActivityIndicator color={colors.bg} />
                  ) : (
                    <Text style={styles.btnText}>
                      Log in
                    </Text>
                  )}
                </View>
              </Animated.View>
            </Pressable>
          </Animated.View>

          {/* Footer */}

          <Animated.View
            style={[
              styles.footerRow,
              rise(footIn, 20),
            ]}
          >
            <Text style={styles.footerText}>
              New to RydLink?{' '}
            </Text>

            <Pressable
              onPress={() =>
                navigation.navigate('Register')
              }
              hitSlop={10}
            >
              <Text style={styles.footerLink}>
                Create account
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </View>
    </Animated.View>
  );
}
