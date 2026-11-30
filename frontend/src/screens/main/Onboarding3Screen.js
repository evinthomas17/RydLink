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
import styles from '../../style/OnboardingStyle3';
import { colors } from '../../style/SplashStyle';

/* ---------- Illustrative status messages ---------- */

const SAMPLE_BADGES = {
  alert: 'Separation alert',
  info: 'Regroup point suggested',
  ok: 'Back with the group',
};

const SAMPLE_REGROUP_LABEL = 'Regroup point';

/* ---------- Stable animation settings ---------- */

const LOOP_EASING = Easing.inOut(Easing.sin);
const STORY_EASING = Easing.linear;
const RING_EASING = Easing.out(Easing.quad);

/* ---------- Route and regrouping animation ---------- */

const P = [
  { x: CARD_W * 0.08, y: CARD_H * 0.2 },
  { x: CARD_W * 0.5, y: CARD_H * 0.0 },
  { x: CARD_W * 0.4, y: CARD_H * 1.0 },
  { x: CARD_W * 0.92, y: CARD_H * 0.8 },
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

const clamp = (value) => Math.max(0, Math.min(1, value));

const ease = (value) =>
  value * value * (3 - 2 * value);

// The group waits at this position for the separated rider.
const REGROUP_S = 0.58;

// The group gradually moves to the regroup point and waits there.
const sGroup = (t) =>
  0.48 + 0.10 * ease(clamp(t / 0.4));

// The separated rider falls behind and then returns to the group.
const sYou = (t) =>
  t <= 0.5
    ? 0.44 + 0.02 * (t / 0.5)
    : 0.46 +
      (REGROUP_S - 0.46) *
        ease(clamp((t - 0.5) / 0.3));

const RIDERS = [
  { label: 'A', s: (t) => sGroup(t) + 0.02, delay: 500 },
  { label: 'S', s: (t) => sGroup(t) + 0.01, delay: 650 },
  { label: 'R', s: sGroup, delay: 800 },
  { label: 'You', s: sYou, delay: 950, you: true },
];

const N = 80;

// Hide the riders during the animation loop reset.
const fade = (t) =>
  clamp(Math.min(t, 1 - t) / 0.06);

function keyframes(pairs) {
  return {
    inputRange: pairs.map((pair) => pair[0]),
    outputRange: pairs.map((pair) => pair[1]),
  };
}

/* ---------- Animation helper ---------- */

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

/* ---------- Moving rider ---------- */

function StoryRider({ story, label, s, delay, you }) {
  const pop = useRef(new Animated.Value(0)).current;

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

  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const point = bez(s(t));

    inputRange.push(t);
    xs.push(point.x - 18);
    ys.push(point.y - 18);
    opacities.push(fade(t));
  }

  return (
    <Animated.View
      style={[
        styles.mover,
        {
          opacity: story.interpolate({
            inputRange,
            outputRange: opacities,
          }),

          transform: [
            {
              translateX: story.interpolate({
                inputRange,
                outputRange: xs,
              }),
            },
            {
              translateY: story.interpolate({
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

/* ---------- Animated status badge ---------- */

function Badge({ story, type, text, icon, pairs }) {
  const kind = {
    alert: styles.badgeAlert,
    info: styles.badgeInfo,
    ok: styles.badgeOk,
  }[type];

  const textColor =
    type === 'info' ? colors.secondary : colors.bg;

  const iconBox =
    type === 'info'
      ? styles.badgeIconPrimary
      : styles.badgeIconDark;

  const iconColor =
    type === 'ok'
      ? colors.secondary
      : type === 'alert'
        ? colors.primary
        : colors.bg;

  return (
    <Animated.View
      style={[
        styles.badge,
        kind,
        {
          opacity: story.interpolate(keyframes(pairs)),

          transform: [
            {
              translateY: story.interpolate({
                inputRange: pairs.map((pair) => pair[0]),
                outputRange: pairs.map((pair) =>
                  pair[1] === 0 ? 8 : 0
                ),
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.badgeIcon, iconBox]}>
        <Text
          style={[
            styles.badgeIconText,
            { color: iconColor },
          ]}
        >
          {icon}
        </Text>
      </View>

      <Text
        style={[
          styles.badgeText,
          { color: textColor },
        ]}
      >
        {text}
      </Text>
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

/* ---------- Onboarding Screen 3 ---------- */

export default function Onboarding3Screen({ navigation }) {
  const cardIn = useRef(new Animated.Value(0)).current;
  const titleIn = useRef(new Animated.Value(0)).current;
  const feat1 = useRef(new Animated.Value(0)).current;
  const feat2 = useRef(new Animated.Value(0)).current;
  const footIn = useRef(new Animated.Value(0)).current;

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

  const pulse = useLoop(1100);

  const ping = useLoop(1500, {
    yoyo: false,
    easing: RING_EASING,
  });

  // One shared animation clock for the complete safety demonstration.
  const story = useLoop(11000, {
    yoyo: false,
    easing: STORY_EASING,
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
    ]);

    intro.start();

    return () => intro.stop();
  }, [cardIn, titleIn, feat1, feat2, footIn]);

  /* ---------- Navigation ---------- */

  const leave = (screen, direction = -1) => {
    if (busy.current) return;

    busy.current = true;

    Animated.timing(leaving, {
      toValue: direction,
      duration: 260,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        navigation.navigate(screen);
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

  /* ---------- Regrouping illustration ---------- */

  const regroupPos = bez(REGROUP_S);

  const guideDots = Array.from(
    { length: 9 },
    (_, i) =>
      bez(0.47 + (i / 8) * (REGROUP_S - 0.47))
  );

  const regroupVisible = keyframes([
    [0, 0],
    [0.44, 0],
    [0.5, 1],
    [0.9, 1],
    [0.96, 0],
    [1, 0],
  ]);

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
      </View>

      {/* Safety demonstration map */}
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

        {/* Suggested path and regroup point */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.storyOverlay,
            {
              opacity: story.interpolate(regroupVisible),
            },
          ]}
        >
          {guideDots.map((point, index) => (
            <View
              key={index}
              style={[
                styles.guideDot,
                {
                  left: point.x - 3,
                  top: point.y - 3,
                },
              ]}
            />
          ))}

          {/* Regroup marker */}
          <View
            style={[
              styles.regroupWrap,
              {
                left: regroupPos.x - 7,
                top: regroupPos.y - 7,
              },
            ]}
          >
            <Animated.View
              style={[
                styles.regroupPing,
                {
                  opacity: ping.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.7, 0],
                  }),

                  transform: [
                    {
                      scale: ping.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 3],
                      }),
                    },
                  ],
                },
              ]}
            />

            <View style={base.dest} />
          </View>

          {/* Regroup label */}
          <View
            style={[
              styles.regroupLabel,
              {
                left: regroupPos.x - 38,
                top: regroupPos.y + 14,
              },
            ]}
          >
            <Text style={styles.regroupLabelText}>
              {SAMPLE_REGROUP_LABEL}
            </Text>
          </View>
        </Animated.View>

        {/* Group riders */}
        {RIDERS.map((rider) => (
          <StoryRider
            key={rider.label}
            story={story}
            {...rider}
          />

        ))}

        {/* Separation alert */}
        <Badge
          story={story}
          type="alert"
          text={SAMPLE_BADGES.alert}
          icon="!"
          pairs={[
            [0, 0],
            [0.22, 0],
            [0.3, 1],
            [0.5, 1],
            [0.56, 0],
            [1, 0],
          ]}
        />

        {/* Regroup recommendation */}
        <Badge
          story={story}
          type="info"
          text={SAMPLE_BADGES.info}
          icon="*"
          pairs={[
            [0, 0],
            [0.5, 0],
            [0.56, 1],
            [0.74, 1],
            [0.8, 0],
            [1, 0],
          ]}
        />

        {/* Group reunited */}
        <Badge
          story={story}
          type="ok"
          text={SAMPLE_BADGES.ok}
          icon="✓"
          pairs={[
            [0, 0],
            [0.76, 0],
            [0.82, 1],
            [0.94, 1],
            [1, 0],
          ]}
        />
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
        <Text style={base.title}>Stay safe,</Text>

        <Text style={base.titleAccent}>
          regroup fast.
        </Text>

        <Text style={base.sub}>
          Get alerts when someone falls behind, goes off route
          or stops unexpectedly. RydLink can also recommend
          a meeting point to bring everyone together.
        </Text>
      </Animated.View>

      {/* Main features */}
      <View style={base.features}>
        <Feature
          icon="!"
          text="Separation, route deviation and unusual-stop alerts"
          anim={feat1}
        />

        <Feature
          icon="+"
          text="Recommended meeting points to regroup"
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
          <View style={base.pageDot} />
          <View
            style={[
              base.pageDot,
              base.pageDotActive,
            ]}
          />
        </View>

        <Pressable
          onPress={() => leave('Login')}
          onPressIn={pressIn}
          onPressOut={pressOut}
        >
          <Animated.View
            style={[
              base.nextWrap,
              {
                width: 170,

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
            <View
              style={[
                base.nextShadow,
                { width: 170 },
              ]}
            />

            <View
              style={[
                base.next,
                { width: 170 },
              ]}
            >
              <Text style={base.nextText}>
                Get started
              </Text>
            </View>
          </Animated.View>
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}