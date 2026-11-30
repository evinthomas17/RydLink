import React, { useEffect, useRef } from 'react';

import {
  View,
  Text,
  Animated,
  Easing,
  Pressable,
  StatusBar,
} from 'react-native';

import styles, { CARD_W, CARD_H } from '../../style/OnboardingStyle1';
import { colors } from '../../style/SplashStyle';

/* ---------- illustration labels ---------- */

const MAP_RIDE_LABEL = 'Group ride';
const MAP_LIVE_LABEL = 'Live location';

/* ---------- animation helpers ---------- */

const LOOP_EASING = Easing.inOut(Easing.sin);
const PING_EASING = Easing.out(Easing.quad);

function useLoop(
  duration,
  {
    yoyo = true,
    delay = 0,
    easing = LOOP_EASING,
  } = {}
) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const up = Animated.timing(value, {
      toValue: 1,
      duration,
      easing,
      useNativeDriver: true,
    });

    const down = Animated.timing(value, {
      toValue: 0,
      duration,
      easing,
      useNativeDriver: true,
    });

    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        yoyo
          ? Animated.sequence([up, down])
          : up,
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [value, duration, yoyo, delay, easing]);

  return value;
}

/* ---------- illustrative map route ---------- */

// Static illustration only. It does not represent real ride data.

const P = [
  { x: CARD_W * 0.1, y: CARD_H * 0.82 },
  { x: CARD_W * 0.55, y: CARD_H * 0.98 },
  { x: CARD_W * 0.25, y: CARD_H * 0.1 },
  { x: CARD_W * 0.88, y: CARD_H * 0.28 },
];

function bez(t) {
  const u = 1 - t;

  return {
    x:
      u * u * u * P[0].x +
      3 * u * u * t * P[1].x +
      3 * u * t * t * P[2].x +
      t * t * t * P[3].x,

    y:
      u * u * u * P[0].y +
      3 * u * u * t * P[1].y +
      3 * u * t * t * P[2].y +
      t * t * t * P[3].y,
  };
}

const ROUTE_DOTS = Array.from(
  { length: 34 },
  (_, index) => ({
    t: index / 33,
    ...bez(index / 33),
  })
);

// Decorative rider markers for the onboarding illustration.

const RIDERS = [
  { t: 0.1, label: 'A', delay: 700 },
  { t: 0.32, label: 'R', delay: 850 },
  { t: 0.56, label: 'S', delay: 1000 },
  { t: 0.8, label: 'M', delay: 1150, leader: true },
];

/* ---------- rider pin ---------- */

function RiderPin({ t, label, delay, leader }) {
  const pop = useRef(new Animated.Value(0)).current;

  const bob = useLoop(1600, {
    delay: delay % 600,
  });

  const ping = useLoop(2000, {
    yoyo: false,
    easing: PING_EASING,
    delay,
  });

  const position = bez(t);

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.delay(delay),

      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        tension: 120,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [pop, delay]);

  return (
    <Animated.View
      style={[
        styles.pinWrap,
        {
          left: position.x - 18,
          top: position.y - 18,
          opacity: pop,

          transform: [
            { scale: pop },
            {
              translateY: bob.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -5],
              }),
            },
          ],
        },
      ]}
    >
      {leader && (
        <Animated.View
          style={[
            styles.pinPing,
            {
              opacity: ping.interpolate({
                inputRange: [0, 1],
                outputRange: [0.6, 0],
              }),

              transform: [
                {
                  scale: ping.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 2.2],
                  }),
                },
              ],
            },
          ]}
        />
      )}

      <View
        style={[
          styles.pin,
          leader ? styles.pinLeader : styles.pinMember,
        ]}
      >
        <Text
          style={[
            styles.pinText,
            leader
              ? styles.pinTextLeader
              : styles.pinTextMember,
          ]}
        >
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}

/* ---------- feature item ---------- */

function Feature({ icon, text, anim }) {
  return (
    <Animated.View
      style={[
        styles.feature,
        {
          opacity: anim,

          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.featureIcon}>
        <Text style={styles.featureIconText}>
          {icon}
        </Text>
      </View>

      <Text style={styles.featureText}>
        {text}
      </Text>
    </Animated.View>
  );
}

/* ---------- onboarding screen ---------- */

export default function Onboarding1Screen({ navigation }) {
  const cardIn = useRef(new Animated.Value(0)).current;
  const titleIn = useRef(new Animated.Value(0)).current;
  const feat1 = useRef(new Animated.Value(0)).current;
  const feat2 = useRef(new Animated.Value(0)).current;
  const footIn = useRef(new Animated.Value(0)).current;

  const press = useRef(new Animated.Value(1)).current;
  const leaving = useRef(new Animated.Value(0)).current;

  const busy = useRef(false);
  // Reset exit animation whenever this screen becomes active again.
  useEffect(() => {
      const unsubscribe = navigation.addListener('focus', () => {
        leaving.setValue(0);
        busy.current = false;
      });

   return unsubscribe;
  }, [navigation, leaving]);

  const pulse = useLoop(1100);

  /* Intro animation */

  useEffect(() => {
    const sequence = (value, delay, spring) =>
      Animated.sequence([
        Animated.delay(delay),

        spring
          ? Animated.spring(value, {
              toValue: 1,
              friction: 7,
              tension: 70,
              useNativeDriver: true,
            })
          : Animated.timing(value, {
              toValue: 1,
              duration: 450,
              useNativeDriver: true,
            }),
      ]);

    const intro = Animated.parallel([
      sequence(cardIn, 100, true),
      sequence(titleIn, 1300, false),
      sequence(feat1, 1600, false),
      sequence(feat2, 1800, false),
      sequence(footIn, 2000, true),
    ]);

    intro.start();

    return () => intro.stop();
  }, [cardIn, titleIn, feat1, feat2, footIn]);

  /* Navigation animation */

  const leave = (screen) => {
    if (busy.current) return;

    busy.current = true;

    Animated.timing(leaving, {
      toValue: 1,
      duration: 260,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        navigation.navigate(screen);
      }
    });
  };

  /* Button animation */

  const pressIn = () => {
    Animated.spring(press, {
      toValue: 0.94,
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

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: leaving.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
          }),

          transform: [
            {
              translateX: leaving.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -50],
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

      {/* TOP BAR */}

      <View style={styles.topBar}>
        <Text style={styles.brand}>
          RydLink
        </Text>

        <Pressable
          onPress={() => leave('Login')}
          hitSlop={12}
        >
          <Text style={styles.skip}>
            Skip
          </Text>
        </Pressable>
      </View>

      {/* ANIMATED GROUP RIDE MAP */}

      <Animated.View
        style={[
          styles.card,
          {
            opacity: cardIn,

            transform: [
              {
                translateY: cardIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [60, 0],
                }),
              },

              {
                scale: cardIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.92, 1],
                }),
              },
            ],
          },
        ]}
      >
        {/* Map grid */}

        {[0.25, 0.5, 0.75].map((fraction) => (
          <View
            key={`h${fraction}`}
            style={[
              styles.gridH,
              { top: CARD_H * fraction },
            ]}
          />

        ))}

        {[0.25, 0.5, 0.75].map((fraction) => (
          <View
            key={`v${fraction}`}
            style={[
              styles.gridV,
              { left: CARD_W * fraction },
            ]}
          />

        ))}

        {/* Decorative route */}

        {ROUTE_DOTS.map((dot, index) => (
          <View
            key={index}
            style={[
              styles.routeDot,

              dot.t <= 0.8
                ? styles.routeDone
                : styles.routeTodo,

              {
                left: dot.x - 3,
                top: dot.y - 3,
              },
            ]}
          />
        ))}

        {/* Destination marker */}

        <View
          style={[
            styles.dest,
            {
              left: P[3].x - 7,
              top: P[3].y - 7,
            },
          ]}
        />

        {/* Decorative group members */}

        {RIDERS.map((rider) => (
          <RiderPin
            key={rider.label}
            {...rider}
          />
        ))}

        {/* Map information */}

        <View style={styles.chipTop}>
          <View style={styles.liveDot} />

          <Text style={styles.chipText}>
            {MAP_LIVE_LABEL}
          </Text>
        </View>

        <View style={styles.chipBottom}>
          <Text style={styles.chipText}>
            {MAP_RIDE_LABEL}
          </Text>
        </View>
      </Animated.View>

      {/* INTRODUCTION TEXT */}

      <Animated.View
        style={[
          styles.textBlock,
          {
            opacity: titleIn,

            transform: [
              {
                translateY: titleIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [24, 0],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={styles.title}>
          Ride together,
        </Text>

        <Text style={styles.titleAccent}>
          stay together.
        </Text>

        <Text style={styles.sub}>
          Create a group ride, invite your friends and
          see everyone live on one shared map.
        </Text>
      </Animated.View>

      {/* KEY FEATURES */}

      <View style={styles.features}>
        <Feature
          icon="+"
          text="Create a ride in seconds"
          anim={feat1}
        />

        <Feature
          icon="↗"
          text="Invite friends directly in RydLink"
          anim={feat2}
        />
      </View>

      {/* FOOTER */}

      <Animated.View
        style={[
          styles.footer,
          {
            opacity: footIn,

            transform: [
              {
                translateY: footIn.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        {/* Page indicators */}

        <View style={styles.dots}>
          <View
            style={[
              styles.pageDot,
              styles.pageDotActive,
            ]}
          />

          <View style={styles.pageDot} />
          <View style={styles.pageDot} />
        </View>

        {/* Next button */}

        <Pressable
          onPress={() => leave('Onboarding2')}
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <Animated.View
            style={[
              styles.nextWrap,
              {
                transform: [
                  {
                    scale: Animated.multiply(
                      press,
                      pulse.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.04],
                      })
                    ),
                  },
                ],
              },
            ]}
          >
            <View style={styles.nextShadow} />

            <View style={styles.next}>
              <Text style={styles.nextText}>
                Next
              </Text>
            </View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}