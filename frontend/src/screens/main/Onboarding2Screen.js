import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  Pressable,
  StatusBar,
} from 'react-native';

import base, { CARD_W, CARD_H } from '../../style/OnboardingStyle1';
import styles from '../../style/OnboardingStyle2';
import { colors } from '../../style/SplashStyle';

// This is an illustrative label, not actual GPS sharing.
const SAMPLE_SHARE_LABEL = 'Location sharing preview';

// Stable easing functions prevent unnecessary animation restarts.
const LOOP_EASING = Easing.inOut(Easing.sin);
const RING_EASING = Easing.out(Easing.quad);

/* ---------- Animation helper ---------- */

function useLoop(
  duration,
  { yoyo = true, delay = 0, easing = LOOP_EASING } = {}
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

    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        yoyo ? Animated.sequence([up, down]) : up,
      ])
    );

    loop.start();

    return () => loop.stop();
  }, [value, duration, yoyo, delay, easing]);

  return value;
}

/* ---------- Illustrative route ---------- */

const P = [
  { x: CARD_W * 0.08, y: CARD_H * 0.78 },
  { x: CARD_W * 0.3, y: CARD_H * 0.25 },
  { x: CARD_W * 0.62, y: CARD_H * 0.95 },
  { x: CARD_W * 0.92, y: CARD_H * 0.3 },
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

const ROUTE_DOTS = Array.from({ length: 36 }, (_, i) =>
  bez(i / 35)
);

// Decorative rider positions along the route.
const RIDERS = [
  { label: 'A', phase: 0.28, delay: 600 },
  { label: 'R', phase: 0.36, delay: 750 },
  { label: 'S', phase: 0.45, delay: 900 },
  { label: 'You', phase: 0.54, delay: 1050, you: true },
];

const SAMPLES = 48;

/* ---------- Moving rider illustration ---------- */

function MovingRider({ travel, label, phase, delay, you }) {
  const pop = useRef(new Animated.Value(0)).current;

  const ring = useLoop(1800, {
    yoyo: false,
    easing: RING_EASING,
    delay: delay % 900,
  });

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

  const inputRange = [];
  const xs = [];
  const ys = [];
  const opacities = [];

  for (let i = 0; i <= SAMPLES; i++) {
    const t = (phase + i / SAMPLES) % 1;
    const point = bez(t);

    inputRange.push(i / SAMPLES);
    xs.push(point.x - 18);
    ys.push(point.y - 18);

    opacities.push(
      Math.max(0, Math.min(1, Math.min(t, 1 - t) / 0.08))
    );
  }

  return (
    <Animated.View
      style={[
        styles.mover,
        {
          opacity: travel.interpolate({
            inputRange,
            outputRange: opacities,
          }),
          transform: [
            {
              translateX: travel.interpolate({
                inputRange,
                outputRange: xs,
              }),
            },
            {
              translateY: travel.interpolate({
                inputRange,
                outputRange: ys,
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        style={{
          width: 36,
          height: 36,
          opacity: pop,
          transform: [{ scale: pop }],
        }}
      >
        <View style={base.pinWrap}>
          <Animated.View
            style={[
              styles.broadcast,
              {
                opacity: ring.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 0],
                }),
                transform: [
                  {
                    scale: ring.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 2.1],
                    }),
                  },
                ],
              },
            ]}
          />

          <View
            style={[
              base.pin,
              you ? base.pinLeader : base.pinMember,
            ]}
          >
            <Text
              style={
                you
                  ? styles.youText
                  : [base.pinText, base.pinTextMember]
              }
            >
              {label}
            </Text>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

/* ---------- Feature item ---------- */

function Feature({ icon, text, anim }) {
  return (
    <Animated.View
      style={[
        base.feature,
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
      <View style={base.featureIcon}>
        <Text style={base.featureIconText}>{icon}</Text>
      </View>

      <Text style={base.featureText}>{text}</Text>
    </Animated.View>
  );
}

/* ---------- Onboarding Screen 2 ---------- */

export default function Onboarding2Screen({ navigation }) {
  const cardIn = useRef(new Animated.Value(0)).current;
  const titleIn = useRef(new Animated.Value(0)).current;
  const feat1 = useRef(new Animated.Value(0)).current;
  const feat2 = useRef(new Animated.Value(0)).current;
  const footIn = useRef(new Animated.Value(0)).current;
  const knob = useRef(new Animated.Value(0)).current;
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
  const livePulse = useLoop(900);

  // Shared animation clock for all riders.
  const travel = useLoop(14000, {
    yoyo: false,
    easing: Easing.linear,
  });

  /* ---------- Intro animations ---------- */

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

      Animated.sequence([
        Animated.delay(1400),
        Animated.timing(knob, {
          toValue: 1,
          duration: 320,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);

    intro.start();

    return () => intro.stop();
  }, [cardIn, titleIn, feat1, feat2, footIn, knob]);

  /* ---------- Navigation ---------- */

  const leave = (screen, direction = -1, goBack = false) => {
    if (busy.current) return;

    busy.current = true;

    Animated.timing(leaving, {
      toValue: direction,
      duration: 260,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        if (goBack) {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            busy.current = false;
          }
        } else {
          navigation.navigate(screen);
        }
      } else {
        busy.current = false;
      }
    });
  };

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

  /* ---------- UI ---------- */

  return (
    <Animated.View
      style={[
        base.container,
        {
          opacity: leaving.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [0, 1, 0],
          }),
          transform: [
            {
              translateX: leaving.interpolate({
                inputRange: [-1, 0, 1],
                outputRange: [-50, 0, 50],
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

      {/* Top navigation */}
      <View style={styles.topBarRow}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
        >
          <Text style={styles.back}>Back</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('Login')}
          hitSlop={12}
        >
          <Text style={base.skip}>Skip</Text>
        </Pressable>
      </View>

      {/* Illustrative live tracking map */}
      <Animated.View
        style={[
          base.card,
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
              base.gridH,
              { top: CARD_H * fraction },
            ]}
          />
        ))}

        {[0.25, 0.5, 0.75].map((fraction) => (
          <View
            key={`v${fraction}`}
            style={[
              base.gridV,
              { left: CARD_W * fraction },
            ]}
          />
        ))}

        {/* Decorative route */}
        {ROUTE_DOTS.map((point, index) => (
          <View
            key={index}
            style={[
              base.routeDot,
              base.routeTodo,
              {
                left: point.x - 3,
                top: point.y - 3,
              },
            ]}
          />
        ))}

        {/* Moving group members */}
        {RIDERS.map((rider) => (
          <MovingRider
            key={rider.label}
            travel={travel}
            {...rider}
          />
        ))}

        {/* Preview badge */}
        <View style={styles.liveBadge}>
          <Animated.View
            style={[
              styles.liveBadgeDot,
              {
                opacity: livePulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.25],
                }),
              },
            ]}
          />

          <Text style={styles.liveBadgeText}>
            LIVE PREVIEW
          </Text>
        </View>

        {/* Illustrative location-sharing indicator */}
        <View style={styles.sharePill}>
          <Text style={styles.shareText}>
            {SAMPLE_SHARE_LABEL}
          </Text>

          <View style={styles.toggleTrack}>
            <Animated.View
              style={[
                styles.toggleKnob,
                {
                  transform: [
                    {
                      translateX: knob.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 20],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
        </View>
      </Animated.View>

      {/* Screen description */}
      <Animated.View
        style={[
          base.textBlock,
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
        <Text style={base.title}>See everyone,</Text>

        <Text style={base.titleAccent}>
          in real time.
        </Text>

        <Text style={base.sub}>
          Your location updates on the group map as you ride,
          so nobody has to ask "where are you?"
        </Text>
      </Animated.View>

      {/* Main features */}
      <View style={base.features}>
        <Feature
          icon="⌖"
          text="Live GPS tracking for every rider"
          anim={feat1}
        />

        <Feature
          icon="◷"
          text="Location shared only during the ride"
          anim={feat2}
        />
      </View>

      {/* Footer */}
      <Animated.View
        style={[
          base.footer,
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
        <View style={base.dots}>
          <View style={base.pageDot} />
          <View
            style={[
              base.pageDot,
              base.pageDotActive,
            ]}
          />
          <View style={base.pageDot} />
        </View>

        <Pressable
          onPress={() => leave('Onboarding3')}
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <Animated.View
            style={[
              base.nextWrap,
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
            <View style={base.nextShadow} />

            <View style={base.next}>
              <Text style={base.nextText}>Next</Text>
            </View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}
