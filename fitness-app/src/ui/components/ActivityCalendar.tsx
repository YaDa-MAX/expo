import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { addDays, formatDate, startOfWeek, todayIso } from '@/domain/dates';
import { colors, spacing, typography } from '@/ui/theme';

export interface CalendarDay {
  date: string;
  sessions: number;
  rest: boolean;
  /** Active seconds of that day — drives the heat. */
  intensity: number;
}

const WEEKDAY_INITIALS = ['M', 'D', 'M', 'D', 'F', 'S', 'S'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

function monthOf(iso: string): number {
  return Number(iso.slice(5, 7)) - 1;
}

/**
 * Five weeks of activity as a Monday-aligned grid: one column per week, one row
 * per weekday, with month markers above and a tappable day below.
 */
export function ActivityCalendar({
  days,
  accent = colors.accent,
  onSelect,
  selected,
}: {
  days: CalendarDay[];
  accent?: string;
  onSelect?: (date: string) => void;
  selected?: string | null;
}) {
  const today = todayIso();

  const weeks = useMemo(() => {
    const byDate = new Map(days.map((day) => [day.date, day]));
    const first = days[0]?.date ?? today;
    const start = startOfWeek(first);
    const columns: { start: string; days: (CalendarDay | null)[] }[] = [];

    for (let week = 0; ; week += 1) {
      const weekStart = addDays(start, week * 7);
      if (weekStart > today) break;
      columns.push({
        start: weekStart,
        days: Array.from({ length: 7 }, (_, index) => {
          const date = addDays(weekStart, index);
          if (date > today) return null;
          return byDate.get(date) ?? { date, sessions: 0, rest: false, intensity: 0 };
        }),
      });
      if (columns.length > 10) break;
    }
    return columns;
  }, [days, today]);

  return (
    <View style={styles.wrapper}>
      {/* Absolute so a three-letter month never wraps inside a 15px column. */}
      <View style={styles.monthRow}>
        {weeks.map((week, index) => {
          const previous = weeks[index - 1];
          if (previous && monthOf(previous.start) === monthOf(week.start)) return null;
          return (
            <Text
              key={week.start}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              style={[styles.monthLabel, { left: GUTTER + index * (CELL + 4) }]}>
              {MONTH_SHORT[monthOf(week.start)]}
            </Text>
          );
        })}
      </View>

      <View style={styles.grid}>
        <View style={styles.weekdayGutter}>
          {WEEKDAY_INITIALS.map((initial, index) => (
            <Text key={index} style={styles.weekdayLabel} maxFontSizeMultiplier={1.1}>
              {initial}
            </Text>
          ))}
        </View>

        {weeks.map((week) => (
          <View key={week.start} style={styles.week}>
            {week.days.map((day, index) => {
              if (!day) return <View key={index} style={[styles.cell, styles.cellEmpty]} />;
              const isToday = day.date === today;
              const isSelected = selected === day.date;
              return (
                <Pressable
                  key={day.date}
                  onPress={() => onSelect?.(day.date)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${formatDate(day.date)}: ${
                    day.sessions > 0
                      ? `${day.sessions} Einheit${day.sessions > 1 ? 'en' : ''}`
                      : day.rest
                        ? 'geplanter Ruhetag'
                        : 'nichts erfasst'
                  }`}
                  style={[
                    styles.cell,
                    day.sessions > 0 && { backgroundColor: heat(day.intensity, accent) },
                    day.sessions === 0 && day.rest && styles.cellRest,
                    isToday && styles.cellToday,
                    isSelected && { borderColor: colors.text, borderWidth: 1.5 },
                  ]}>
                  {day.sessions === 0 && day.rest ? <View style={styles.restDot} /> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendText}>weniger</Text>
        <View style={[styles.legendCell, { backgroundColor: colors.surfaceHigh }]} />
        <View style={[styles.legendCell, { backgroundColor: heat(600, accent) }]} />
        <View style={[styles.legendCell, { backgroundColor: heat(1500, accent) }]} />
        <View style={[styles.legendCell, { backgroundColor: heat(3000, accent) }]} />
        <Text style={styles.legendText}>mehr</Text>
        <View style={styles.legendSpacer} />
        <View style={[styles.legendCell, styles.cellRest]}>
          <View style={styles.restDot} />
        </View>
        <Text style={styles.legendText}>Ruhetag</Text>
      </View>
    </View>
  );
}

/** Cold surface to full accent over 40 minutes of active time. */
export function heat(activeSeconds: number, accent: string): string {
  const intensity = Math.min(1, activeSeconds / 2400);
  const alpha = 0.28 + intensity * 0.72;
  const r = parseInt(accent.slice(1, 3), 16);
  const g = parseInt(accent.slice(3, 5), 16);
  const b = parseInt(accent.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const CELL = 15;
const GUTTER = 14;

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  monthRow: { height: 12 },
  monthLabel: { ...typography.caption, color: colors.textFaint, fontSize: 9, position: 'absolute', top: 0 },
  grid: { flexDirection: 'row', gap: 4 },
  weekdayGutter: { width: GUTTER - 2, gap: 4, marginRight: 2 },
  weekdayLabel: {
    ...typography.caption,
    color: colors.textFaint,
    fontSize: 9,
    height: CELL,
    lineHeight: CELL,
    textAlign: 'center',
  },
  week: { gap: 4 },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 4,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellEmpty: { backgroundColor: 'transparent' },
  cellRest: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.rest },
  cellToday: { borderWidth: 1, borderColor: colors.textMuted },
  restDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.rest },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.xs, flexWrap: 'wrap' },
  legendCell: { width: 12, height: 12, borderRadius: 3, alignItems: 'center', justifyContent: 'center' },
  legendSpacer: { width: spacing.md },
  legendText: { ...typography.caption, color: colors.textFaint, fontSize: 11 },
});
