import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { stepSeconds, type TimelineStep } from '@/domain/session';
import { colors, radius, spacing, typography } from '@/ui/theme';

/** Segments thinner than this vanish visually, so they get a floor instead. */
const MIN_SHARE = 0.006;

/**
 * The shape of the session in one bar: how much of it is work, where the rests
 * sit, how long it runs. Answers "was kommt da auf mich zu" before the first
 * exercise name is read.
 */
export function SessionTimeline({
  steps,
  accent = colors.accent,
  compact,
}: {
  steps: TimelineStep[];
  accent?: string;
  compact?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const reveal = useSharedValue(0);

  const total = steps.reduce((sum, step) => sum + stepSeconds(step), 0);
  const work = steps.filter((step) => step.kind === 'work').reduce((sum, step) => sum + stepSeconds(step), 0);
  // The countdown before a set is not training time either, so it counts as
  // pause here. Both parts are derived from the rounded total, so the three
  // numbers in the legend always add up on screen.
  const totalMinutes = Math.round(total / 60);
  const workMinutes = Math.round(work / 60);
  const restMinutes = Math.max(0, totalMinutes - workMinutes);

  useEffect(() => {
    reveal.value = 0;
    reveal.value = withTiming(1, { duration: reduceMotion ? 0 : 520 });
  }, [reveal, reduceMotion, steps.length]);

  const grow = useAnimatedStyle(() => ({ width: `${reveal.value * 100}%` }));

  if (total <= 0) return null;

  return (
    <View
      style={styles.wrapper}
      accessible
      accessibilityLabel={`Aufbau der Einheit: ${workMinutes} Minuten Arbeit, ${restMinutes} Minuten Pause, ${totalMinutes} Minuten gesamt.`}>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, grow]}>
          {steps.map((step) => (
            <View
              key={step.id}
              style={{
                flexGrow: Math.max(MIN_SHARE, stepSeconds(step) / total),
                flexBasis: 0,
                backgroundColor: step.kind === 'work' ? accent : colors.rest,
                opacity: step.kind === 'work' ? 1 : step.kind === 'rest' ? 0.5 : 0.28,
              }}
            />
          ))}
        </Animated.View>
      </View>

      {compact ? null : (
        <View style={styles.legend}>
          <Key color={accent} label={`${workMinutes} min Arbeit`} />
          <Key color={colors.rest} label={`${restMinutes} min Pause`} faded />
          <Text style={styles.total}>{totalMinutes} min gesamt</Text>
        </View>
      )}
    </View>
  );
}

function Key({ color, label, faded }: { color: string; label: string; faded?: boolean }) {
  return (
    <View style={styles.key}>
      <View style={[styles.keyDot, { backgroundColor: color, opacity: faded ? 0.45 : 1 }]} />
      <Text style={styles.keyLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  fill: { flexDirection: 'row', height: '100%' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  key: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  keyDot: { width: 8, height: 8, borderRadius: radius.pill },
  keyLabel: { ...typography.caption, color: colors.textMuted },
  total: { ...typography.caption, color: colors.textFaint, marginLeft: 'auto' },
});
