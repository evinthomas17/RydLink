
import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Animated,
  Easing,
  Pressable,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import base, { ERROR } from '../../style/LoginStyle';
import styles from '../../style/RegistrationStyle';
import { colors } from '../../style/SplashStyle';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GREEN = '#4ADE80';

/* ---------- Password Helpers ---------- */

function passwordScore(pw) {
  let score = 0;

  if (pw.length >= 8) score += 1;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  return pw.length === 0 ? 0 : Math.max(score, 1);
}

const STRENGTH = [
  { label: '', color: 'transparent' },
  { label: 'Weak', color: ERROR },
  { label: 'Fair', color: colors.primary },
  { label: 'Good', color: colors.primary },
  { label: 'Strong', color: GREEN },
];

/* ---------- Password Strength Meter ---------- */

function StrengthMeter({ score, style }) {
  const strength = STRENGTH[score];

  return (
    <View style={[styles.strengthRow, style]}>
      <View style={styles.strengthBar}>
        {[1, 2, 3, 4].map((n) => (
          <View
            key={n}
            style={[
              styles.segment,
              n <= score && {
                backgroundColor: strength.color,
              },
            ]}
          />
        ))}
      </View>

      <Text
        style={[
          styles.strengthText,
          { color: strength.color },
        ]}
      >
        {strength.label}
      </Text>
    </View>
  );
}

/* ---------- Input Field ---------- */

function Field({
  label,
  error,
  right,
  below,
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
    <View style={base.fieldBlock}>
      <Text style={base.label}>{label}</Text>

      <View style={[base.inputRow, { borderColor }]}>
        <TextInput
          ref={inputRef}
          style={base.input}
          placeholderTextColor="rgba(255,255,255,0.35)"
          selectionColor={colors.primary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />

        {right}
      </View>

      {!!error && (
        <Text style={base.errorText}>{error}</Text>
      )}

      {!error && below}
    </View>
  );
}

/* ---------- Registration Screen ---------- */

export default function RegisterScreen({
  navigation,
  onRegister,
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  /* ---------- Refs ---------- */

  const scrollRef = useRef(null);

  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  /* ---------- Animations ---------- */

  const items = useRef(
    Array.from(
      { length: 7 },
      () => new Animated.Value(0)
    )
  ).current;

  const shake = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;
  const leaving = useRef(new Animated.Value(0)).current;

  /* ---------- Entrance Animation ---------- */

  useEffect(() => {
    const intro = Animated.stagger(
      90,
      items.map((v) =>
        Animated.spring(v, {
          toValue: 1,
          friction: 8,
          tension: 60,
          useNativeDriver: true,
        })
      )
    );

    intro.start();

    return () => intro.stop();
  }, [items]);

  /* ---------- Rise Animation ---------- */

  const rise = (i) => ({
    opacity: items[i],
    transform: [
      {
        translateY: items[i].interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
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

  /* ---------- Clear Errors ---------- */

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((e) => ({
        ...e,
        [key]: undefined,
      }));
    }
  };

  /* ---------- Validation ---------- */

  const validate = () => {
    const next = {};

    const phoneDigits = phone.replace(
      /[\s\-()+]/g,
      ''
    );

    if (fullName.trim().length < 2) {
      next.fullName = 'Enter your full name';
    }

    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Enter a valid email address';
    }

    if (!/^\d{10,15}$/.test(phoneDigits)) {
      next.phone =
        'Enter a valid phone number (10 to 15 digits)';
    }

    if (password.length < 8) {
      next.password =
        'Password must be at least 8 characters';
    }

    if (!confirm) {
      next.confirm = 'Confirm your password';
    } else if (confirm !== password) {
      next.confirm = 'Passwords do not match';
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  /* ---------- Registration Handler ---------- */

  const handleRegister = async () => {
    if (loading) return;

    setFormError('');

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
      let ok = true;

      const data = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.replace(/[\s\-()]/g, ''),
        password,
      };

      if (onRegister) {
        ok = (await onRegister(data)) !== false;
      } else {
        // Temporary placeholder until backend integration
        await new Promise((resolve) =>
          setTimeout(resolve, 900)
        );
      }

      if (!ok) {
        throw new Error('Registration failed');
      }

      Animated.timing(leaving, {
        toValue: 1,
        duration: 260,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        navigation.navigate('EmailOTP', {
          email: email.trim(),
        });
      });

    } catch (e) {
      setFormError(
        'Could not create your account. This email may already be registered.'
      );

      doShake();

      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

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

  /* ---------- Password Information ---------- */

  const score = passwordScore(password);

  const passwordsMatch =
    confirm.length > 0 && confirm === password;

  /* ---------- Password Visibility ---------- */

  const toggle = (shown, setShown) => (
    <Pressable
      onPress={() => setShown((s) => !s)}
      hitSlop={10}
    >
      <Text style={base.toggle}>
        {shown ? 'Hide' : 'Show'}
      </Text>
    </Pressable>
  );

  /* ---------- Shake Style ---------- */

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

  /* ---------- UI ---------- */

  return (
    <Animated.View
      style={[
        base.flex,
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

      <View style={base.flex}>

        {/* FIXED HEADER */}

        <View style={styles.fixedHeader}>
          <View style={styles.topRow}>
            <Pressable
              onPress={() => navigation.navigate('Login')}
              hitSlop={12}
            >
              <Text style={styles.back}>Back</Text>
            </Pressable>

            <Text style={styles.brand}>RydLink</Text>
          </View>
        </View>

        {/* SCROLLABLE REGISTRATION CONTENT */}

        <ScrollView
          ref={scrollRef}
          style={base.flex}
          contentContainerStyle={[
            base.scroll,
            {
              flexGrow: 1,
              justifyContent: 'flex-start',
              paddingTop: 24,
              paddingBottom: 40,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >

          {/* Registration Title */}

          <Animated.View style={rise(0)}>
            <View
              style={[
                base.header,
                { marginBottom: 26 },
              ]}
            >
              <Text style={base.title}>
                Create your
              </Text>

              <Text style={base.titleAccent}>
                account.
              </Text>

              <Text style={base.sub}>
                Sign up to start or join group rides.
              </Text>
            </View>
          </Animated.View>

          {/* Registration Form */}

          <Animated.View style={shakeStyle}>

            {!!formError && (
              <View style={base.banner}>
                <Text style={base.bannerText}>
                  {formError}
                </Text>
              </View>
            )}

            {/* Full Name */}

            <Animated.View style={rise(1)}>
              <Field
                label="Full name"
                placeholder="Your name"
                value={fullName}
                onChangeText={(t) => {
                  setFullName(t);
                  clearError('fullName');
                }}
                error={errors.fullName}
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="next"
                onSubmitEditing={() =>
                  emailRef.current?.focus()
                }
                blurOnSubmit={false}
              />
            </Animated.View>

            {/* Email */}

            <Animated.View style={rise(2)}>
              <Field
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  clearError('email');
                }}
                error={errors.email}
                inputRef={emailRef}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() =>
                  phoneRef.current?.focus()
                }
                blurOnSubmit={false}
                below={
                  <Text style={styles.hint}>
                    Used to log in and recover your password
                  </Text>
                }
              />
            </Animated.View>

            {/* Phone Number */}

            <Animated.View style={rise(3)}>
              <Field
                label="Phone number"
                placeholder="e.g. 9876543210"
                value={phone}
                onChangeText={(t) => {
                  setPhone(t);
                  clearError('phone');
                }}
                error={errors.phone}
                inputRef={phoneRef}
                keyboardType="phone-pad"
                autoComplete="tel"
                returnKeyType="next"
                onSubmitEditing={() =>
                  passwordRef.current?.focus()
                }
                blurOnSubmit={false}
                below={
                  <Text style={styles.hint}>
                    Group members can reach you during rides
                  </Text>
                }
              />
            </Animated.View>

            {/* Password */}

            <Animated.View style={rise(4)}>
              <Field
                label="Password"
                placeholder="At least 8 characters"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  clearError('password');
                }}
                error={errors.password}
                inputRef={passwordRef}
                secureTextEntry={!showPw}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password-new"
                returnKeyType="next"
                onSubmitEditing={() =>
                  confirmRef.current?.focus()
                }
                blurOnSubmit={false}
                right={toggle(showPw, setShowPw)}
                below={
                  password.length > 0 ? (
                    <StrengthMeter score={score} />
                  ) : null
                }
              />

              {!!errors.password && password.length > 0 && (
                <StrengthMeter
                  score={score}
                  style={{
                    marginTop: -10,
                    marginBottom: 14,
                  }}
                />
              )}
            </Animated.View>

            {/* Confirm Password */}

            <Animated.View style={rise(5)}>
              <Field
                label="Confirm password"
                placeholder="Re-enter your password"
                value={confirm}
                onChangeText={(t) => {
                  setConfirm(t);
                  clearError('confirm');
                }}
                error={errors.confirm}
                inputRef={confirmRef}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password-new"
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                right={toggle(
                  showConfirm,
                  setShowConfirm
                )}
                below={
                  passwordsMatch ? (
                    <Text style={styles.matchText}>
                      Passwords match
                    </Text>
                  ) : null
                }
              />
            </Animated.View>

            {/* Create Account Button */}

            <Animated.View
              style={[
                rise(6),
                { marginTop: 6 },
              ]}
            >
              <Pressable
                onPress={handleRegister}
                onPressIn={pressIn}
                onPressOut={pressOut}
                disabled={loading}
              >
                <Animated.View
                  style={[
                    base.btnWrap,
                    {
                      transform: [
                        { scale: press },
                      ],
                    },
                  ]}
                >
                  <View style={base.btnShadow} />

                  <View style={base.btn}>
                    {loading ? (
                      <ActivityIndicator color={colors.bg} />
                    ) : (
                      <Text style={base.btnText}>
                        Create account
                      </Text>
                    )}
                  </View>
                </Animated.View>
              </Pressable>

              {/* Footer */}

              <View
                style={[
                  base.footerRow,
                  { marginTop: 32 },
                ]}
              >
                <Text style={base.footerText}>
                  Already have an account?{' '}
                </Text>

                <Pressable
                  onPress={() =>
                    navigation.navigate('Login')
                  }
                  hitSlop={10}
                >
                  <Text style={base.footerLink}>
                    Log in
                  </Text>
                </Pressable>
              </View>
            </Animated.View>

          </Animated.View>
        </ScrollView>
      </View>
    </Animated.View>
  );
}
