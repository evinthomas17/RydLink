import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Easing,
  Pressable,
  StatusBar,
} from 'react-native';

import styles, { colors } from '../../style/SplashStyle';

/* ---------- helpers ---------- */

// Endless 0 -> 1 loop (optionally yoyo 0 -> 1 -> 0)
function useLoop(duration, { yoyo = true, delay = 0, easing = Easing.inOut(Easing.sin) } = {}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const up = Animated.timing(v, { toValue: 1, duration, easing, useNativeDriver: true });
    const down = Animated.timing(v, { toValue: 0, duration, easing, useNativeDriver: true });
    const loop = Animated.loop(
      Animated.sequence([Animated.delay(delay), yoyo ? Animated.sequence([up, down]) : up])
    );
    loop.start();
    return () => loop.stop();
  }, [v, duration, yoyo, delay, easing]);
  return v;
}

// Pop-in text, one unit (word or letter) at a time
function PopText({ units, delay = 0, textStyle, rowStyle, spacing = 6 }) {
  const vals = useRef(units.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.stagger(
        units.length > 6 ? 45 : 110,
        vals.map((v) =>
          Animated.spring(v, { toValue: 1, friction: 6, tension: 110, useNativeDriver: true })
        )
      ),
    ]);
    anim.start();
    return () => anim.stop();
  }, [vals, delay, units.length]);

  return (
    <View style={[styles.wordsRow, rowStyle]}>
      {units.map((u, i) => (
        <Animated.Text
          key={i}
          style={[
            textStyle,
            {
              marginHorizontal: spacing / 2,
              opacity: vals[i],
              transform: [
                { translateY: vals[i].interpolate({ inputRange: [0, 1], outputRange: [34, 0] }) },
                { scale: vals[i].interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
              ],
            },
          ]}
        >
          {u}
        </Animated.Text>
      ))}
    </View>
  );
}

// Expanding ring behind the logo (live-location ping)
function Ripple({ delay = 0 }) {
  const p = useLoop(2600, { yoyo: false, delay, easing: Easing.out(Easing.quad) });
  return (
    <Animated.View
      style={[
        styles.ripple,
        {
          opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
          transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.8, 2.4] }) }],
        },
      ]}
    />
  );
}

// Three riders circling the logo
function Orbit({ visible }) {
  const spin = useLoop(9000, { yoyo: false, easing: Easing.linear });
  const R = 104;
  const riders = [
    { angle: 0, style: styles.dotPrimary },
    { angle: 120, style: styles.dotSecondary },
    { angle: 240, style: styles.dotSoft },
  ];
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orbit,
        {
          opacity: visible,
          transform: [
            { scale: visible.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
            { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
          ],
        },
      ]}
    >
      {riders.map((r, i) => {
        const rad = (r.angle * Math.PI) / 180;
        return (
          <View
            key={i}
            style={[
              styles.orbitDot,
              r.style,
              {
                left: 110 + R * Math.cos(rad) - 8,
                top: 110 + R * Math.sin(rad) - 8,
              },
            ]}
          />
        );
      })}
    </Animated.View>
  );
}

// Loader: riders hop one after another
function Convoy() {
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.stagger(
        170,
        dots.map((v) =>
          Animated.sequence([
            Animated.timing(v, { toValue: 1, duration: 260, useNativeDriver: true }),
            Animated.timing(v, { toValue: 0, duration: 260, useNativeDriver: true }),
            Animated.delay(500),
          ])
        )
      )
    );
    loop.start();
    return () => loop.stop();
  }, [dots]);

  const dotStyles = [styles.dotPrimary, styles.dotSecondary, styles.dotSoft];
  return (
    <View style={styles.convoy}>
      <View style={styles.convoyLine} />
      {dots.map((v, i) => (
        <Animated.View
          key={i}
          style={[
            styles.dot,
            dotStyles[i],
            {
              transform: [
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) },
                { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

/* ---------- screen ---------- */

export default function SplashScreen({ navigation }) {
  // entrance values
  const logoIn = useRef(new Animated.Value(0)).current;
  const orbitIn = useRef(new Animated.Value(0)).current;
  const subIn = useRef(new Animated.Value(0)).current;
  const btnIn = useRef(new Animated.Value(0)).current;
  // interaction values
  const press = useRef(new Animated.Value(1)).current;
  const leaving = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      leaving.setValue(0);
      busy.current = false;
    });

    return unsubscribe;
  }, [navigation, leaving]);

  // ambient loops
  const float = useLoop(2200);
  const wiggle = useLoop(3000);
  const pulse = useLoop(1100);
  const glow = useLoop(1800, { yoyo: false, easing: Easing.out(Easing.quad) });

  useEffect(() => {
    const intro = Animated.parallel([
      // logo drops in and bounces
      Animated.spring(logoIn, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
      // riders appear around it
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(orbitIn, { toValue: 1, duration: 600, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }),
      ]),
      // sub text
      Animated.sequence([
        Animated.delay(2000),
        Animated.timing(subIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      // button slides up
      Animated.sequence([
        Animated.delay(2300),
        Animated.spring(btnIn, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      ]),
    ]);
    intro.start();
    return () => intro.stop();
  }, [logoIn, orbitIn, subIn, btnIn]);

  const go = () => {
    if (busy.current) return;
    busy.current = true;
    Animated.timing(leaving, {
      toValue: 1,
      duration: 320,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => navigation.navigate('Onboarding1'));
  };

  const pressIn = () => Animated.spring(press, { toValue: 0.94, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(press, { toValue: 1, friction: 4, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: leaving.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          transform: [{ scale: leaving.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
        },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* logo + ripples + orbiting riders */}
      <View style={styles.logoArea}>
        <Ripple delay={0} />
        <Ripple delay={1300} />
        <Orbit visible={orbitIn} />

        <Animated.View
          style={{
            opacity: logoIn.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
            transform: [
              { translateY: logoIn.interpolate({ inputRange: [0, 1], outputRange: [-320, 0] }) },
              { scale: logoIn.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
            ],
          }}
        >
          {/* gentle floating + wiggle once landed */}
          <Animated.View
            style={[
              styles.logoWrap,
              {
                transform: [
                  { translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] }) },
                  { rotate: wiggle.interpolate({ inputRange: [0, 1], outputRange: ['-9deg', '-3deg'] }) },
                ],
              },
            ]}
          >
            <View style={styles.logoShadow} />
            <View style={styles.logoTile}>
              <Image
                source={require('../../assets/images/RydLink_icon_orange.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
          </Animated.View>
        </Animated.View>
      </View>

      {/* headline, word by word */}
      <View style={styles.textBlock}>
        <PopText units={'RydLink'.split('')} delay={900} textStyle={styles.brand} spacing={0} />
        <PopText units={['Ride', 'together.']} delay={1200} textStyle={styles.headline} />
        <PopText units={['Never', 'lose', 'the', 'squad.']} delay={1550} textStyle={styles.headlineAccent} />
        <Animated.Text
          style={[
            styles.sub,
            {
              opacity: subIn,
              transform: [{ translateY: subIn.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
            },
          ]}
        >
          Live map, regroup alerts and SOS for every group ride.
        </Animated.Text>
      </View>

      {/* loader + CTA */}
      <View style={styles.bottom}>
        <Animated.View style={{ opacity: subIn }}>
          <Convoy />
        </Animated.View>

        <Animated.View
          style={{
            opacity: btnIn,
            transform: [{ translateY: btnIn.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }],
          }}
        >
          <Pressable onPress={go} onPressIn={pressIn} onPressOut={pressOut}>
            <Animated.View
              style={[
                styles.ctaWrap,
                {
                  transform: [
                    { scale: Animated.multiply(press, pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] })) },
                  ],
                },
              ]}
            >
              {/* sonar ring */}
              <Animated.View
                style={[
                  styles.ctaGlow,
                  {
                    opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
                    transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }],
                  },
                ]}
              />
              <View style={styles.ctaShadow} />
              <View style={styles.cta}>
                <Text style={styles.ctaText}>Let's ride</Text>
              </View>
            </Animated.View>
          </Pressable>
        </Animated.View>

        <Animated.Text style={[styles.footer, { opacity: subIn }]}>
          Intelligent group ride coordination
        </Animated.Text>
      </View>
    </Animated.View>
  );
}
