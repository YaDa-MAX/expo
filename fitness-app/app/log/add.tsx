import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ALL_EXERCISES, BUILT_IN_PROGRAMS, getExercise } from '@/content';
import { addDays, formatDate, formatMinutes, todayIso, weekdayName } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { buildTimeline, type TimelineStep } from '@/domain/session';
import type { LoggedSet, PlanDay, Program, WorkoutLog } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, SectionTitle, Stepper } from '@/ui/components/primitives';
import { colors, elevation, radius, spacing, typography } from '@/ui/theme';

/**
 * Backfilling past sessions. The plan day supplies the targets, the athlete only
 * corrects what was actually done — much faster than typing a workout from
 * scratch, and it feeds the same progression rules as a live session.
 */
export default function AddLogScreen() {
  const insets = useSafeAreaInsets();
  const settings = useAppStore((state) => state.settings);
  const customPrograms = useAppStore((state) => state.customPrograms);
  const progress = useAppStore((state) => state.progress);
  const logs = useAppStore((state) => state.logs);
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
  const [minutes, setMinutes] = useState(45);

  const targetOf = (step: TimelineStep) => step.targetReps ?? step.targetDistanceM ?? step.seconds ?? 0;
  const valueOf = (step: TimelineStep) => values[step.id] ?? targetOf(step);
  const unitOf = (step: TimelineStep) => (step.targetReps ? 'Wdh.' : step.targetDistanceM ? 'm' : 's');
  const incrementOf = (step: TimelineStep) => (step.targetDistanceM ? 50 : step.seconds ? 10 : 1);

  /** One card per exercise instead of one flat list of every single set. */
  const groups = useMemo(() => {
    const byEntry = new Map<number, TimelineStep[]>();
    for (const step of steps) {
      const bucket = byEntry.get(step.entryIndex) ?? [];
      bucket.push(step);
      byEntry.set(step.entryIndex, bucket);
    }
    return Array.from(byEntry.entries()).map(([entryIndex, entrySteps]) => ({ entryIndex, steps: entrySteps }));
  }, [steps]);

  const buildSets = (): LoggedSet[] =>
    steps.map((step) => {
      const value = valueOf(step);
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

  const done = steps.filter((step) => valueOf(step) > 0).length;
  const alreadyLogged = logs.filter((log) => log.date === date);

  const draft = useMemo<WorkoutLog | null>(() => {
    if (!day) return null;
    const sets = buildSets();
    const durationSeconds = minutes * 60;
    const activeSeconds = sets.reduce(
      (sum, set) => sum + (set.seconds ?? (set.reps ?? 0) * 3 + (set.distanceM ?? 0) / 3),
      0
    );
    return {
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
    // The draft is a pure projection of the form; recomputing it on every keystroke is cheap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, date, minutes, values, program, level, settings.bodyweightKg, steps]);

  const save = () => {
    if (!draft) return;
    saveWorkout(draft);
    router.back();
  };

  const setAll = (entrySteps: TimelineStep[], factor: 0 | 1) =>
    setValues((previous) => {
      const next = { ...previous };
      for (const step of entrySteps) next[step.id] = factor === 0 ? 0 : targetOf(step);
      return next;
    });

  const recentDates = Array.from({ length: 14 }, (_, index) => addDays(todayIso(), -index));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 104 + insets.bottom }]}>
        {/* What is about to be saved, updated while the form is edited. */}
        <Card style={styles.summary}>
          <Text style={styles.summaryKicker}>
            {weekdayName(date)}, {formatDate(date)}
          </Text>
          <Text style={styles.summaryTitle}>{day?.title ?? 'Keine Einheit'}</Text>
          <View style={styles.summaryRow}>
            <SummaryFact label="Sätze" value={`${done}/${steps.length}`} />
            <SummaryFact label="Dauer" value={formatMinutes(minutes * 60)} />
            <SummaryFact
              label="Kalorien"
              value={draft ? `${estimateKcal(draft, getExercise, settings.bodyweightKg)}` : '—'}
            />
          </View>
          {alreadyLogged.length > 0 ? (
            <View style={styles.warnRow}>
              <Ionicons name="information-circle" size={16} color={colors.prepare} />
              <Text style={styles.warnText}>
                Für diesen Tag ist bereits {alreadyLogged.length === 1 ? 'eine Einheit' : `${alreadyLogged.length} Einheiten`}{' '}
                erfasst.
              </Text>
            </View>
          ) : null}
        </Card>

        <SectionTitle>Datum</SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
          {recentDates.map((entry) => {
            const selected = date === entry;
            const hasLog = logs.some((log) => log.date === entry);
            return (
              <Pressable
                key={entry}
                onPress={() => setDate(entry)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${weekdayName(entry)}, ${formatDate(entry)}${hasLog ? ', bereits erfasst' : ''}`}
                style={[styles.dateChip, selected && styles.dateChipActive]}>
                <Text style={[styles.dateChipDay, selected && styles.dateChipTextActive]}>
                  {entry === todayIso() ? 'Heute' : weekdayName(entry).slice(0, 2)}
                </Text>
                <Text style={[styles.dateChipDate, selected && styles.dateChipTextActive]}>
                  {formatDate(entry).split(' ')[0]}
                </Text>
                <View style={[styles.dateDot, hasLog && { backgroundColor: selected ? '#fff' : colors.success }]} />
              </Pressable>
            );
          })}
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
        <Text style={styles.hint}>
          Vorbelegt mit der Planvorgabe. Korrigiere nur, was abweicht — 0 bedeutet „nicht gemacht“.
        </Text>

        {groups.map((group) => {
          const first = group.steps[0];
          const exercise = getExercise(first.exerciseId);
          const unit = unitOf(first);
          const groupDone = group.steps.filter((step) => valueOf(step) > 0).length;
          return (
            <Card key={group.entryIndex} style={styles.group}>
              <View style={styles.groupHeader}>
                <View style={styles.groupTitleGroup}>
                  <Text style={styles.groupName} numberOfLines={1}>
                    {exercise?.name ?? first.exerciseId}
                  </Text>
                  <Text style={styles.groupMeta}>
                    {groupDone}/{group.steps.length} Sätze · Ziel {targetOf(first)} {unit}
                  </Text>
                </View>
                <View style={styles.groupActions}>
                  <Pressable
                    onPress={() => setAll(group.steps, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`${exercise?.name ?? first.exerciseId}: alle Sätze auf Ziel`}
                    style={styles.groupAction}>
                    <Text style={styles.groupActionText}>Auf Ziel</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAll(group.steps, 0)}
                    accessibilityRole="button"
                    accessibilityLabel={`${exercise?.name ?? first.exerciseId}: nicht gemacht`}
                    style={styles.groupAction}>
                    <Text style={styles.groupActionText}>Nicht gemacht</Text>
                  </Pressable>
                </View>
              </View>

              {group.steps.map((step) => {
                const value = valueOf(step);
                const increment = incrementOf(step);
                return (
                  <View key={step.id} style={[styles.setRow, value === 0 && styles.setRowSkipped]}>
                    <Stepper
                      label={`Satz ${step.setIndex + 1}`}
                      sublabel={value === 0 ? 'nicht gemacht' : `${value} ${unit}`}
                      value={`${value}`}
                      atMinimum={value === 0}
                      minusLabel={`Satz ${step.setIndex + 1}: ${increment} ${unit} weniger`}
                      plusLabel={`Satz ${step.setIndex + 1}: ${increment} ${unit} mehr`}
                      onChange={(delta) =>
                        setValues((previous) => ({
                          ...previous,
                          [step.id]: Math.max(0, value + delta * increment),
                        }))
                      }
                    />
                  </View>
                );
              })}
            </Card>
          );
        })}

        <SectionTitle>Dauer</SectionTitle>
        <Card>
          <Stepper
            label="Gesamtdauer"
            sublabel="inklusive Pausen"
            value={`${minutes} min`}
            atMinimum={minutes <= 5}
            minusLabel="Fünf Minuten weniger"
            plusLabel="Fünf Minuten mehr"
            onChange={(delta) => setMinutes((current) => Math.max(5, Math.min(240, current + delta * 5)))}
          />
        </Card>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Button
          title="Abbrechen"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.dockSecondary}
        />
        <Button
          title="Speichern"
          onPress={save}
          disabled={!day || done === 0}
          accessibilityHint={`${done} von ${steps.length} Sätzen für ${formatDate(date)}`}
          style={styles.dockPrimary}
        />
      </View>
    </View>
  );
}

function SummaryFact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  summary: { borderColor: colors.accent },
  summaryKicker: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  summaryTitle: { ...typography.title, color: colors.text },
  summaryRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
  fact: { gap: 1 },
  factLabel: { ...typography.caption, color: colors.textMuted },
  factValue: { ...typography.number, fontSize: 18, color: colors.text },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  warnText: { ...typography.caption, color: colors.prepare, flex: 1 },
  dateRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  dateChip: {
    width: 60,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 2,
  },
  dateChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  dateChipDay: { ...typography.caption, color: colors.textMuted },
  dateChipDate: { ...typography.label, color: colors.text },
  dateChipTextActive: { color: '#fff' },
  dateDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'transparent' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18 },
  group: { marginBottom: spacing.sm, gap: spacing.xs },
  groupHeader: { gap: spacing.sm, marginBottom: spacing.xs },
  groupTitleGroup: { gap: 1 },
  groupName: { ...typography.heading, color: colors.text },
  groupMeta: { ...typography.caption, color: colors.textMuted },
  groupActions: { flexDirection: 'row', gap: spacing.sm },
  groupAction: {
    paddingVertical: 7,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  groupActionText: { ...typography.caption, color: colors.textMuted },
  setRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.xs },
  setRowSkipped: { opacity: 0.55 },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...elevation.raised,
  },
  dockSecondary: { flex: 1 },
  dockPrimary: { flex: 2 },
});
