import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { formatDate } from '@/domain/dates';
import type { TrendWeek } from '@/store/selectors';
import { colors, radius, spacing, typography } from '@/ui/theme';

export type TrendMetric = 'sessions' | 'activeSeconds' | 'kcal';

const METRICS: { id: TrendMetric; label: string; format: (value: number) => string }[] = [
  { id: 'sessions', label: 'Einheiten', format: (value) => `${value}` },
  { id: 'activeSeconds', label: 'Aktive Zeit', format: (value) => `${Math.round(value / 60)} min` },
  { id: 'kcal', label: 'Kalorien', format: (value) => `${Math.round(value)}` },
];

/**
 * Eight weeks of training as bars. Numbers alone hide the trend that matters:
 * whether the weeks are getting fuller or thinner.
 */
export function TrendChart({ weeks, accent = colors.accent }: { weeks: TrendWeek[]; accent?: string }) {
  const [metric, setMetric] = useState<TrendMetric>('sessions');
  const spec = METRICS.find((entry) => entry.id === metric)!;
  const values = weeks.map((week) => week[metric]);
  const peak = Math.max(1, ...values);
  const last = values[values.length - 1] ?? 0;
  const previous = values[values.length - 2] ?? 0;
  const delta = last - previous;

  const empty = values.every((entry) => entry === 0);

  return (
    <View style={styles.wrapper}>
      <View style={styles.tabs}>
        {METRICS.map((entry) => (
          <Pressable
            key={entry.id}
            onPress={() => setMetric(entry.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: metric === entry.id }}
            style={[styles.tab, metric === entry.id && styles.tabActive]}>
            <Text style={[styles.tabText, metric === entry.id && styles.tabTextActive]}>{entry.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.plot} accessibilityLabel={`${spec.label} der letzten ${weeks.length} Wochen`}>
        {weeks.map((week, index) => (
          <Bar
            key={week.start}
            share={values[index] / peak}
            highlight={index === weeks.length - 1}
            accent={accent}
            label={formatDate(week.start).split(' ')[0]}
            value={spec.format(values[index])}
          />
        ))}
      </View>

      {empty ? (
        <Text style={styles.summary}>
          Noch nichts zu zeigen — ab der ersten erfassten Einheit füllt sich der Verlauf Woche für Woche.
        </Text>
      ) : (
      <Text style={styles.summary}>
        Diese Woche {spec.format(last)}
        {weeks.length > 1
          ? delta === 0
            ? ' — genau wie in der Vorwoche.'
            : delta > 0
              ? ` — ${spec.format(Math.abs(delta))} mehr als in der Vorwoche.`
              : ` — ${spec.format(Math.abs(delta))} weniger als in der Vorwoche.`
          : '.'}
      </Text>
      )}
    </View>
  );
}

function Bar({
  share,
  highlight,
  accent,
  label,
  value,
}: {
  share: number;
  highlight: boolean;
  accent: string;
  label: string;
  value: string;
}) {
  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(0);

  useEffect(() => {
    grow.value = withTiming(Math.max(0, Math.min(1, share)), { duration: reduceMotion ? 0 : 520 });
  }, [grow, share, reduceMotion]);

  const style = useAnimatedStyle(() => ({ height: `${Math.max(2, grow.value * 100)}%` }));

  return (
    <View style={styles.column}>
      <Text style={styles.value} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {value}
      </Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.bar,
            style,
            // Past weeks keep the accent, just quieter — the shape is the story.
            { backgroundColor: accent, opacity: highlight ? 1 : 0.42 },
          ]}
        />
      </View>
      <Text style={styles.label} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  tabs: { flexDirection: 'row', backgroundColor: colors.surfaceHigh, borderRadius: radius.pill, padding: 3, gap: 3 },
  tab: { flex: 1, paddingVertical: 7, borderRadius: radius.pill, alignItems: 'center' },
  tabActive: { backgroundColor: colors.background },
  tabText: { ...typography.caption, color: colors.textMuted },
  tabTextActive: { color: colors.text },
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 132 },
  column: { flex: 1, alignItems: 'center', gap: 3, height: '100%' },
  track: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: radius.sm },
  value: { ...typography.caption, color: colors.textMuted, fontSize: 10 },
  label: { ...typography.caption, color: colors.textFaint, fontSize: 10 },
  summary: { ...typography.caption, color: colors.textMuted, lineHeight: 17 },
});
