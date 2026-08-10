import { useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Line, Path } from 'react-native-svg';

import type { MovementAnimationId } from '@/domain/types';
import { cycleMs, getAnimation, samplePose } from '@/ui/animations';
import { colors, radius, spacing, typography } from '@/ui/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

/** Ground contact line of the 100×122 stage. */
const GROUND = 114;

/** Age of the four trail ghosts behind a punching fist, in milliseconds. */
const TRAIL_AGES = [55, 110, 170, 235];
const TRAIL_OPACITY = [0.32, 0.22, 0.14, 0.08];

interface Props {
  animation: MovementAnimationId;
  size?: number;
  color?: string;
  paused?: boolean;
  showCaption?: boolean;
}

/**
 * Animated stick figure of the current movement.
 *
 * The runner shows this before and during every set, so the athlete always sees
 * which movement is due without reading a description. Everything below the
 * `useSharedValue` runs on the UI thread: the figure keeps its 60 fps while
 * JavaScript is busy saving a workout or building the next screen.
 */
export function MovementVisual({ animation, size = 200, color = colors.accent, paused, showCaption = true }: Props) {
  const spec = useMemo(() => getAnimation(animation), [animation]);
  const total = useMemo(() => cycleMs(spec), [spec]);
  const stillOffset = useMemo(
    () => spec.frames.slice(0, spec.stillFrame).reduce((sum, frame) => sum + frame.ms, 0),
    [spec]
  );

  const reduceMotion = useReducedMotion();
  const [appActive, setAppActive] = useState(() => AppState.currentState !== 'background');

  // Nothing should keep ticking while the phone is in a pocket between sets.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state !== 'background'));
    return () => subscription.remove();
  }, []);

  const playing = !paused && appActive && !reduceMotion && total > 0 && spec.frames.length > 1;

  const clock = useSharedValue(stillOffset);

  useEffect(() => {
    cancelAnimation(clock);
    if (!playing) {
      clock.value = stillOffset;
      return;
    }
    clock.value = 0;
    clock.value = withRepeat(withTiming(total, { duration: total, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [clock, playing, stillOffset, total]);

  const pose = useDerivedValue(() => samplePose(spec, clock.value), [spec]);

  // Limbs are drawn in two weights: the segment closer to the trunk is thicker,
  // which is what makes the figure read as a body instead of a wire.
  const rearHeavy = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.shoulder[0]} ${p.shoulder[1]}L${p.elbowR[0]} ${p.elbowR[1]}` +
        `M${p.hip[0]} ${p.hip[1]}L${p.kneeR[0]} ${p.kneeR[1]}`,
    };
  });

  const rearLight = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.elbowR[0]} ${p.elbowR[1]}L${p.handR[0]} ${p.handR[1]}` +
        `M${p.kneeR[0]} ${p.kneeR[1]}L${p.footR[0]} ${p.footR[1]}`,
    };
  });

  const torso = useAnimatedProps(() => {
    const p = pose.value;
    return { d: `M${p.shoulder[0]} ${p.shoulder[1]}L${p.hip[0]} ${p.hip[1]}` };
  });

  const frontHeavy = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.shoulder[0]} ${p.shoulder[1]}L${p.elbowL[0]} ${p.elbowL[1]}` +
        `M${p.hip[0]} ${p.hip[1]}L${p.kneeL[0]} ${p.kneeL[1]}`,
    };
  });

  const frontLight = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.elbowL[0]} ${p.elbowL[1]}L${p.handL[0]} ${p.handL[1]}` +
        `M${p.kneeL[0]} ${p.kneeL[1]}L${p.footL[0]} ${p.footL[1]}`,
    };
  });

  // Zero-length segments with a round cap: one path draws every joint.
  const joints = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.shoulder[0]} ${p.shoulder[1]}L${p.shoulder[0]} ${p.shoulder[1]}` +
        `M${p.hip[0]} ${p.hip[1]}L${p.hip[0]} ${p.hip[1]}` +
        `M${p.elbowL[0]} ${p.elbowL[1]}L${p.elbowL[0]} ${p.elbowL[1]}` +
        `M${p.kneeL[0]} ${p.kneeL[1]}L${p.kneeL[0]} ${p.kneeL[1]}`,
    };
  });

  const feet = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.footL[0]} ${p.footL[1]}L${p.footL[0]} ${p.footL[1]}` +
        `M${p.footR[0]} ${p.footR[1]}L${p.footR[0]} ${p.footR[1]}`,
    };
  });

  const hands = useAnimatedProps(() => {
    const p = pose.value;
    return {
      d:
        `M${p.handL[0]} ${p.handL[1]}L${p.handL[0]} ${p.handL[1]}` +
        `M${p.handR[0]} ${p.handR[1]}L${p.handR[0]} ${p.handR[1]}`,
    };
  });

  const head = useAnimatedProps(() => {
    const p = pose.value;
    return { cx: p.head[0], cy: p.head[1] };
  });

  // Two eye dots that slide together into a profile as the gaze turns away.
  const gaze = useAnimatedProps(() => {
    const p = pose.value;
    const spread = 3 * (1 - Math.abs(p.gaze));
    const centre = p.head[0] + p.gaze * 4;
    const y = p.head[1] - 1;
    return {
      d: `M${centre - spread} ${y}L${centre - spread} ${y}M${centre + spread} ${y}L${centre + spread} ${y}`,
    };
  });

  // The shadow shrinks and fades as the figure leaves the floor.
  const shadow = useAnimatedProps(() => {
    const p = pose.value;
    const lowest = Math.max(p.footL[1], p.footR[1], p.handL[1], p.handR[1]);
    const lift = Math.max(0, Math.min(30, GROUND - lowest));
    return {
      cx: (p.footL[0] + p.footR[0]) / 2,
      rx: Math.max(7, 17 - lift * 0.3),
      ry: Math.max(1.6, 3 - lift * 0.04),
      opacity: Math.max(0.07, 0.34 - lift * 0.011),
    };
  });

  const showTrail = Boolean(spec.trail) && playing;

  return (
    <View style={[styles.wrapper, { width: size }]}>
      <View
        style={[styles.stage, { height: size }]}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Bewegungsablauf: ${spec.caption}`}>
        <Svg viewBox="0 0 100 122" width="100%" height="100%">
          <Line x1="2" y1={GROUND + 4} x2="98" y2={GROUND + 4} stroke={colors.border} strokeWidth={2} strokeLinecap="round" />
          <AnimatedEllipse animatedProps={shadow} cy={GROUND + 3} fill={color} />

          {showTrail
            ? TRAIL_AGES.map((age, index) => (
                <TrailDot
                  key={age}
                  clock={clock}
                  spec={spec}
                  age={age}
                  color={color}
                  opacity={TRAIL_OPACITY[index]}
                  radius={3.6 - index * 0.5}
                />
              ))
            : null}

          <AnimatedPath
            animatedProps={rearHeavy}
            stroke={color}
            strokeOpacity={0.42}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <AnimatedPath
            animatedProps={rearLight}
            stroke={color}
            strokeOpacity={0.42}
            strokeWidth={4.2}
            strokeLinecap="round"
            fill="none"
          />

          <AnimatedPath animatedProps={torso} stroke={color} strokeWidth={7.5} strokeLinecap="round" fill="none" />

          <AnimatedPath animatedProps={frontHeavy} stroke={color} strokeWidth={6.2} strokeLinecap="round" fill="none" />
          <AnimatedPath animatedProps={frontLight} stroke={color} strokeWidth={4.4} strokeLinecap="round" fill="none" />

          <AnimatedPath
            animatedProps={joints}
            stroke={colors.background}
            strokeOpacity={0.55}
            strokeWidth={2.6}
            strokeLinecap="round"
            fill="none"
          />
          <AnimatedPath animatedProps={feet} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" />

          <AnimatedCircle animatedProps={head} r={9} fill={colors.surface} stroke={color} strokeWidth={3.6} />
          <AnimatedPath animatedProps={gaze} stroke={color} strokeWidth={2.4} strokeLinecap="round" fill="none" />

          {/* Hands last: in the guard the fists belong in front of the face. */}
          <AnimatedPath
            animatedProps={hands}
            stroke={color}
            strokeWidth={spec.hands === 'fist' ? 8.4 : 6}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </View>
      {showCaption ? (
        <Text style={styles.caption}>
          {reduceMotion ? `${spec.caption} (Animation aus)` : spec.caption}
        </Text>
      ) : null}
    </View>
  );
}

/** One fading ghost of the trailed joint, sampled `age` milliseconds ago. */
function TrailDot({
  clock,
  spec,
  age,
  color,
  opacity,
  radius: dotRadius,
}: {
  clock: ReturnType<typeof useSharedValue<number>>;
  spec: ReturnType<typeof getAnimation>;
  age: number;
  color: string;
  opacity: number;
  radius: number;
}) {
  const joint = spec.trail ?? 'handL';
  const props = useAnimatedProps(() => {
    const past = samplePose(spec, clock.value - age);
    const point = past[joint];
    return { cx: point[0], cy: point[1] };
  }, [spec, joint, age]);

  return <AnimatedCircle animatedProps={props} r={dotRadius} fill={color} opacity={opacity} />;
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  stage: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  caption: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
});
