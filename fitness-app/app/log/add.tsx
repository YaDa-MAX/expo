import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ALL_EXERCISES, BUILT_IN_PROGRAMS, getExercise } from '@/content';
import { addDays, formatDate, todayIso, weekdayName } from '@/domain/dates';
import { buildTimeline } from '@/domain/session';
import type { LoggedSet, PlanDay, Program, WorkoutLog } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, SectionTitle } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

/**
 * Backfilling past sessions. The plan day supplies the targets, the athlete only
 * corrects what was actually done — much faster than typing a workout from
 * scratch, and it feeds the same progression rules as a live session.
 */
export default function AddLogScreen() {
  const settings = useAppStore((state) => state.settings);
  const customPrograms = useAppStore((state) => state.customPrograms);
  const progress = useAppStore((state) => state.progress);
  const saveWorkout = useAppStore((state) => state.saveWorkout);

  const programs = useMemo(() => [...BUILT_IN_PROGRAMS, ...customPrograms], [customPrograms]);
  const [programId, setProgramId] = useState(programs[0].id);
  const program = programs.find((entry) => entry.id === programId) ?? programs[0];
  const level = progress[program.id]?.level ?? 1;
  const milestone = program.milestones.find((entry) => entry.level === level) ?? program.milestones[0];
  const trainingDays = milestone.days.filter((day) => !day.restDay);

  const [date, setDate] = useState(addDays(todayIso(), -1));
  const [dayId, setDayId] = useState(trainingDays[0]?.id ?? '');
  const day = trainingDays.find((entry) => entry.id === dayId) ?? trainingDays[0];

  const steps = useMemo(
    () => (day ? buildTimeline(day, settings, ALL_EXERCISES).filter((step) => step.kind === 'work') : []),
    [day, settings]
  );

  const [values, setValues] = useState<Record<string, number>>({});
  const [minutes, setMinutes] = useState('45');

  const valueOf = (stepId: string, fallback: number) => values[stepId] ?? fallback;

  const save = () => {
    if (!day) return;
    const sets: LoggedSet[] = steps.map((step) => {
      const target = step.targetReps ?? step.targetDistanceM ?? step.seconds ?? 0;
      const value = valueOf(step.id, target);
      return {
        exerciseId: step.exerciseId,
        reps: step.targetReps ? value : undefined,
        distanceM: step.targetDistanceM ? value : undefined,
        seconds: step.seconds ? value : undefined,
        targetReps: step.targetReps,
        targetDistanceM: step.targetDistanceM,
        targetSeconds: step.seconds,
        skipped: value === 0,
      };
    });

    const durationSeconds = (Number.parseInt(minutes, 10) || 45) * 60;
    const activeSeconds = sets.reduce(
      (sum, set) => sum + (set.seconds ?? (set.reps ?? 0) * 3 + (set.distanceM ?? 0) / 3),
      0
    );

    const log: WorkoutLog = {
      id: `${date}-${day.id}-${Date.now()}`,
      date,
      sportId: program.sportId,
      programId: program.id,
      milestoneLevel: level,
      planDayId: day.id,
      title: day.title,
      sets,
      durationSeconds,
      activeSeconds: Math.min(activeSeconds, durationSeconds),
      bodyweightKg: settings.bodyweightKg,
      source: 'manual',
    };

    saveWorkout(log);
    router.back();
  };

  const recentDates = Array.from({ length: 14 }, (_, index) => addDays(todayIso(), -index));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Datum</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
        {recentDates.map((entry) => (
          <Pressable
            key={entry}
            onPress={() => setDate(entry)}
            accessibilityRole="button"
            accessibilityState={{ selected: date === entry }}
            accessibilityLabel={`Datum ${formatDate(entry)}`}
            style={[styles.dateChip, date === entry && styles.dateChipActive]}>
            <Text style={[styles.dateChipDay, date === entry && styles.dateChipTextActive]}>
              {entry === todayIso() ? 'Heute' : weekdayName(entry).slice(0, 2)}
            </Text>
            <Text style={[styles.dateChipDate, date === entry && styles.dateChipTextActive]}>
              {formatDate(entry).replace(/\s.*/, '')}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionTitle>Programm</SectionTitle>
      <View style={styles.chips}>
        {programs.map((entry: Program) => (
          <Chip
            key={entry.id}
            label={entry.name}
            selected={entry.id === programId}
            onPress={() => {
              setProgramId(entry.id);
              const next = entry.milestones[0].days.find((planDay: PlanDay) => !planDay.restDay);
              setDayId(next?.id ?? '');
              setValues({});
            }}
          />
        ))}
      </View>

      <SectionTitle>Einheit</SectionTitle>
      <View style={styles.chips}>
        {trainingDays.map((entry) => (
          <Chip
            key={entry.id}
            label={entry.title}
            selected={entry.id === day?.id}
            onPress={() => {
              setDayId(entry.id);
              setValues({});
            }}
          />
        ))}
      </View>

      <SectionTitle>Sätze</SectionTitle>
      <Card>
        <Text style={styles.hint}>
          Vorbelegt mit der Planvorgabe. Korrigiere nur, was abweicht — 0 bedeutet „nicht gemacht“.
        </Text>
        {steps.map((step) => {
          const target = step.targetReps ?? step.targetDistanceM ?? step.seconds ?? 0;
          const unit = step.targetReps ? 'Wdh.' : step.targetDistanceM ? 'm' : 's';
          const value = valueOf(step.id, target);
          const increment = step.targetDistanceM ? 50 : step.seconds ? 10 : 1;
          return (
            <View key={step.id} style={styles.setRow}>
              <View style={styles.setLabelGroup}>
                <Text style={styles.setName} numberOfLines={1}>
                  {getExercise(step.exerciseId)?.name ?? step.exerciseId}
                </Text>
                <Text style={styles.setMeta}>
                  Satz {step.setIndex + 1}/{step.setCount} · Ziel {target} {unit}
                </Text>
              </View>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepperButton}
                  accessibilityRole="button"
                  accessibilityLabel={`${step.exerciseName}: ${increment} weniger`}
                  onPress={() => setValues({ ...values, [step.id]: Math.max(0, value - increment) })}>
                  <Text style={styles.stepperText}>−</Text>
                </Pressable>
                <Text style={styles.stepperValue}>{value}</Text>
                <Pressable
                  style={styles.stepperButton}
                  accessibilityRole="button"
                  accessibilityLabel={`${step.exerciseName}: ${increment} mehr`}
                  onPress={() => setValues({ ...values, [step.id]: value + increment })}>
                  <Text style={styles.stepperText}>+</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
      </Card>

      <SectionTitle>Dauer</SectionTitle>
      <Card>
        <View style={styles.durationRow}>
          <TextInput
            style={styles.input}
            value={minutes}
            keyboardType="number-pad"
            onChangeText={setMinutes}
            placeholderTextColor={colors.textFaint}
          />
          <Text style={styles.setMeta}>Minuten gesamt</Text>
        </View>
      </Card>

      <Button title="Training speichern" onPress={save} />
      <Button title="Abbrechen" variant="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  dateRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  dateChip: {
    width: 58,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  dateChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  dateChipDay: { ...typography.caption, color: colors.textMuted },
  dateChipDate: { ...typography.label, color: colors.text },
  dateChipTextActive: { color: '#fff' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18 },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  setLabelGroup: { flex: 1 },
  setName: { ...typography.body, color: colors.text },
  setMeta: { ...typography.caption, color: colors.textFaint },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: { ...typography.heading, color: colors.text },
  stepperValue: { ...typography.label, color: colors.text, minWidth: 44, textAlign: 'center' },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  input: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.text,
    width: 90,
    ...typography.body,
  },
});
