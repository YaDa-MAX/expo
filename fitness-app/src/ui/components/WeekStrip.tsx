import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { formatDate } from '@/domain/dates';
import type { RhythmDay } from '@/store/selectors';
import { colors, radius, spacing, typography } from '@/ui/theme';

const INITIALS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

/**
 * Monday to Sunday at a glance. The Today screen otherwise only answers "what
 * is due now" — this answers "how is the week going" without a tab change.
 */
export function WeekStrip({ days, accent = colors.accent }: { days: RhythmDay[]; accent?: string }) {
  return (
    <View style={styles.wrapper}>
      {days.map((day, index) => {
        const trained = day.sessions > 0;
        const state = trained
          ? `${day.sessions} Einheit${day.sessions > 1 ? 'en' : ''}`
          : day.rest
            ? 'Ruhetag'
            : day.isFuture
              ? 'geplant'
              : 'nichts erfasst';
        return (
          <View
            key={day.date}
            style={styles.day}
            accessible
            accessibilityLabel={`${INITIALS[index]}, ${formatDate(day.date)}: ${state}`}>
            <Text style={[styles.label, day.isToday && { color: colors.text }]} maxFontSizeMultiplier={1.2}>
              {INITIALS[index]}
            </Text>
            <View
              style={[
                styles.mark,
                day.isFuture && styles.markFuture,
                day.rest && !trained && styles.markRest,
                trained && { backgroundColor: accent, borderColor: accent },
                day.isToday && styles.markToday,
              ]}>
              {trained ? (
                <Ionicons name="checkmark" size={13} color="#fff" />
              ) : day.rest ? (
                <View style={styles.restDot} />
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  label: { ...typography.caption, color: colors.textFaint },
  mark: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markFuture: { backgroundColor: 'transparent', borderStyle: 'dashed' },
  markRest: { backgroundColor: 'transparent', borderColor: colors.rest },
  markToday: { borderColor: colors.text, borderWidth: 2 },
  restDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.rest },
});
