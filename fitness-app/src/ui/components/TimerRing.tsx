import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors, spacing, stepColors, typography } from '@/ui/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const PHASES = ['prepare', 'work', 'rest'] as const;
export type Phase = (typeof PHASES)[number];

const PHASE_COLORS = [stepColors.prepare, stepColors.work, stepColors.rest];

interface Props {
  phase: Phase;
  /** Share of the current step that is done, or `null` for an open rep set. */
  progress: number | null;
  /** The big digits in the middle. */
  value: string;
  /** Small line above the digits — usually the phase name. */
  caption: string;
  /** Small line under the digits. */
  hint?: string;
  /** Set for the last three seconds: one visible beat per second. */
  pulse?: boolean;
  /** Beat counter — a new value fires exactly one pulse. */
  pulseKey?: number;
  size?: number;
  /** Full sentence for the screen reader; falls back to caption + value. */
  accessibilityLabel?: string;
}

/**
 * The clock of the session: a ring that empties while the step runs, in the
 * colour of the current phase. Phase changes glide instead of jumping, and the
 * last three seconds beat once per second in sync with the haptic cue.
 */
export function TimerRing({
  phase,
  progress,
  value,
  caption,
  hint,
  pulse,
  pulseKey = 0,
  size = 226,
  accessibilityLabel,
}: Props) {
  const reduceMotion = useReducedMotion();
  const stroke = size * 0.055;
  const radius = (size - stroke) / 2 - 2;
  const circumference = 2 * Math.PI * radius;

  const phaseValue = useSharedValue(PHASES.indexOf(phase));
  const sweep = useSharedValue(progress ?? 0);
  const beat = useSharedValue(0);
  const handover = useSharedValue(1);

  // `stroke` is a string prop and does not survive the animated-props fast path
  // on every platform, so the sweep is drawn twice — the outgoing colour below,
  // the incoming one fading in on top.
  const [ramp, setRamp] = useState({ from: phase, to: phase });

  useEffect(() => {
    phaseValue.value = withTiming(PHASES.indexOf(phase), { duration: reduceMotion ? 0 : 420 });
    setRamp((current) => (current.to === phase ? current : { from: current.to, to: phase }));
  }, [phase, phaseValue, reduceMotion]);

  useEffect(() => {
    handover.value = 0;
    handover.value = withTiming(1, { duration: reduceMotion ? 0 : 420 });
  }, [handover, ramp, reduceMotion]);

  useEffect(() => {
    // The runner ticks once per second; the ring glides across that second so
    // it reads as a countdown and not as a stepper.
    const target = progress ?? 0;
    const jumped = Math.abs(target - sweep.value) > 0.3;
    sweep.value =
      reduceMotion || jumped
        ? target
        : withTiming(target, { duration: 980, easing: Easing.linear });
  }, [progress, sweep, reduceMotion]);

  useEffect(() => {
    if (!pulse || reduceMotion) {
      beat.value = 0;
      return;
    }
    beat.value = withSequence(
      withTiming(1, { duration: 130, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 520, easing: Easing.out(Easing.quad) })
    );
  }, [beat, pulse, pulseKey, reduceMotion]);

  const tint = useDerivedValue(() => interpolateColor(phaseValue.value, [0, 1, 2], PHASE_COLORS));

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - Math.max(0, Math.min(1, sweep.value))),
  }));

  const incomingProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - Math.max(0, Math.min(1, sweep.value))),
    opacity: handover.value,
  }));

  const haloProps = useAnimatedProps(() => ({
    r: radius + 4 + beat.value * 7,
    opacity: beat.value * 0.4,
  }));

  const digitStyle = useAnimatedStyle(() => ({
    color: tint.value,
    transform: [{ scale: 1 + beat.value * 0.04 }],
  }));

  const captionStyle = useAnimatedStyle(() => ({ color: tint.value }));

  return (
    <View
      style={[styles.wrapper, { width: size, height: size }]}
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={accessibilityLabel ?? `${caption}, ${value}`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <AnimatedCircle
          animatedProps={haloProps}
          cx={size / 2}
          cy={size / 2}
          fill="none"
          stroke={PHASE_COLORS[PHASES.indexOf(ramp.to)]}
          strokeWidth={2}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceHigh}
          strokeWidth={stroke}
          fill="none"
        />
        {progress === null ? null : (
          <>
            <AnimatedCircle
              animatedProps={ringProps}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={PHASE_COLORS[PHASES.indexOf(ramp.from)]}
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              // Start the sweep at twelve o'clock instead of three.
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
            <AnimatedCircle
              animatedProps={incomingProps}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={PHASE_COLORS[PHASES.indexOf(ramp.to)]}
              strokeWidth={stroke}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </>
        )}
      </Svg>

      <View style={styles.centre} pointerEvents="none">
        <Animated.Text style={[styles.caption, captionStyle]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
          {caption.toUpperCase()}
        </Animated.Text>
        <Animated.Text
          style={[styles.value, digitStyle]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          maxFontSizeMultiplier={1.25}>
          {value}
        </Animated.Text>
        {hint ? (
          <Text style={styles.hint} numberOfLines={2} maxFontSizeMultiplier={1.3}>
            {hint}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centre: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  caption: {
    ...typography.caption,
    letterSpacing: 1.6,
  },
  value: {
    ...typography.timer,
    textAlign: 'center',
  },
  hint: {
    ...typography.label,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
  },
});
