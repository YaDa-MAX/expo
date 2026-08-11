import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, elevation, radius, spacing, typography } from '@/ui/theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionTitleText} accessibilityRole="header">
        {children}
      </Text>
      {action}
    </View>
  );
}

export function StatTile({
  label,
  value,
  hint,
  accent = colors.text,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: string;
}) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}${hint ? ` ${hint}` : ''}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color: accent }]} maxFontSizeMultiplier={1.5}>
        {value}
      </Text>
      {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  style,
  accessibilityLabel,
  accessibilityHint,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: Boolean(disabled) }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        (pressed || disabled) && styles.buttonPressed,
        style,
      ]}>
      <Text
        style={[
          styles.buttonText,
          variant === 'secondary' && { color: colors.text },
          variant === 'ghost' && { color: colors.textMuted },
        ]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  accent = colors.accent,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  accent?: string;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={onPress ? { selected: Boolean(selected) } : undefined}
      onPress={onPress}
      style={[styles.chip, selected && { backgroundColor: accent, borderColor: accent }]}>
      <Text style={[styles.chipText, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, accent = colors.accent }: { value: number; accent?: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: accent }]} />
    </View>
  );
}

/** "Satz 2 von 3" as a row of dots — countable without reading. */
export function SetDots({
  total,
  done,
  current,
  accent = colors.accent,
}: {
  total: number;
  done: number;
  current?: number;
  accent?: string;
}) {
  return (
    <View style={styles.dots} accessible accessibilityLabel={`Satz ${Math.min(total, done + 1)} von ${total}`}>
      {Array.from({ length: total }, (_, index) => {
        const isDone = index < done;
        const isCurrent = index === current;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              isDone && { backgroundColor: accent, borderColor: accent },
              isCurrent && { borderColor: accent, width: 22, backgroundColor: 'transparent' },
            ]}
          />
        );
      })}
    </View>
  );
}

/**
 * Minus / value / plus. Both the builder and the backfill screen used to grow
 * their own, in different sizes and with different hit areas — this is the one
 * with 44 px targets and a tabular value that does not jump while counting.
 */
export function Stepper({
  label,
  sublabel,
  value,
  onChange,
  minusLabel,
  plusLabel,
  atMinimum,
  compact,
}: {
  label?: string;
  sublabel?: string;
  value: string;
  onChange: (delta: number) => void;
  minusLabel?: string;
  plusLabel?: string;
  atMinimum?: boolean;
  compact?: boolean;
}) {
  return (
    <View style={styles.stepperRow}>
      {label ? (
        <View style={styles.stepperLabels}>
          <Text style={styles.stepperLabel} numberOfLines={1}>
            {label}
          </Text>
          {sublabel ? (
            <Text style={styles.stepperSublabel} numberOfLines={1}>
              {sublabel}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.stepper, compact && styles.stepperCompact]}>
        <Pressable
          onPress={() => onChange(-1)}
          disabled={atMinimum}
          accessibilityRole="button"
          accessibilityLabel={minusLabel ?? `${label ?? 'Wert'} verringern`}
          accessibilityState={{ disabled: Boolean(atMinimum) }}
          style={({ pressed }) => [styles.stepperButton, pressed && styles.buttonPressed]}>
          <Text style={[styles.stepperSign, atMinimum && { color: colors.textFaint }]}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {value}
        </Text>
        <Pressable
          onPress={() => onChange(1)}
          accessibilityRole="button"
          accessibilityLabel={plusLabel ?? `${label ?? 'Wert'} erhöhen`}
          style={({ pressed }) => [styles.stepperButton, pressed && styles.buttonPressed]}>
          <Text style={styles.stepperSign}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    ...elevation.card,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  sectionTitleText: {
    ...typography.heading,
    color: colors.text,
  },
  stat: {
    flex: 1,
    minWidth: 90,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: 2,
    ...elevation.card,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statValue: {
    ...typography.number,
  },
  statHint: {
    ...typography.caption,
    color: colors.textFaint,
  },
  button: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonPrimary: {
    backgroundColor: colors.accent,
    ...elevation.card,
  },
  buttonSecondary: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
  },
  buttonDanger: {
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  buttonPressed: {
    opacity: 0.65,
  },
  buttonText: {
    ...typography.label,
    fontSize: 15,
    color: '#fff',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    ...typography.label,
    color: colors.textMuted,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  stepperLabels: { flex: 1, gap: 1 },
  stepperLabel: { ...typography.body, color: colors.text },
  stepperSublabel: { ...typography.caption, color: colors.textFaint },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepperCompact: { transform: [{ scale: 0.92 }] },
  stepperButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  stepperSign: { ...typography.heading, fontSize: 22, color: colors.text },
  stepperValue: {
    ...typography.label,
    color: colors.text,
    minWidth: 62,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  empty: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyTitle: {
    ...typography.heading,
    color: colors.textMuted,
    textAlign: 'center',
  },
  emptyHint: {
    ...typography.body,
    color: colors.textFaint,
    textAlign: 'center',
  },
});
