import Ionicons from '@expo/vector-icons/Ionicons';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getExercise } from '@/content';
import { formatClock, formatMinutes, todayIso } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { MUSCLE_LABELS, muscleLoadOfLogs } from '@/domain/muscles';
import { computeCompliance } from '@/domain/progression';
import type { TimelineStep } from '@/domain/session';
import type { WorkoutLog } from '@/domain/types';
import { exportWorkout } from '@/services/health';
import { useActivePlan, useTodayTimeline } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { MovementVisual } from '@/ui/components/MovementVisual';
import { TimerRing } from '@/ui/components/TimerRing';
import { Button, Card, EmptyState, SetDots } from '@/ui/components/primitives';
import { colors, elevation, radius, spacing, stepColors, typography } from '@/ui/theme';
import { useSessionRunner } from '@/ui/useSessionRunner';

const KIND_LABELS = { prepare: 'Gleich geht es los', work: 'Arbeit', rest: 'Pause' } as const;

export default function RunSessionScreen() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const plan = useActivePlan();
  const { steps } = useTodayTimeline();
  const settings = useAppStore((state) => state.settings);
  const saveWorkout = useAppStore((state) => state.saveWorkout);
  const runner = useSessionRunner({ steps, settings });
  const [saving, setSaving] = useState(false);

  const draftLog = useMemo<WorkoutLog | null>(() => {
    if (!plan) return null;
    return {
      id: `${todayIso()}-${plan.day.id}-${Date.now()}`,
      date: todayIso(),
      sportId: plan.program.sportId,
      programId: plan.program.id,
      milestoneLevel: plan.level,
      planDayId: plan.day.id,
      title: plan.day.title,
      sets: runner.collectSets(),
      durationSeconds: runner.elapsedSeconds,
      activeSeconds: runner.activeSeconds,
      bodyweightKg: settings.bodyweightKg,
      source: 'live',
    };
  }, [plan, runner, settings.bodyweightKg]);

  if (!plan || steps.length === 0) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + spacing.xl }]}>
        <EmptyState
          title="Für heute ist keine Einheit geplant"
          hint="Heute ist Ruhetag — oder du lädst im Tab „Heute“ die nächste Einheit."
        />
        <Button title="Zurück" variant="secondary" onPress={() => router.back()} />
      </View>
    );
  }

  const confirmAbort = () => {
    Alert.alert('Training abbrechen?', 'Die bisher erfassten Sätze gehen verloren.', [
      { text: 'Weitertrainieren', style: 'cancel' },
      { text: 'Abbrechen', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const finishSession = async () => {
    if (!draftLog || saving) return;
    setSaving(true);
    saveWorkout(draftLog);

    if (settings.healthExport) {
      const result = await exportWorkout(draftLog, settings.bodyweightKg);
      if (!result.exported) Alert.alert('Apple Health', result.message);
    }

    // A milestone change surfaces as a banner on the Today screen.
    router.back();
  };

  if (runner.finished) {
    return (
      <SummaryView
        log={draftLog}
        onSave={finishSession}
        onBack={() => router.back()}
        insetTop={insets.top}
        saving={saving}
      />
    );
  }

  return (
    <ActiveStep
      runner={runner}
      title={plan.day.title}
      insetTop={insets.top}
      insetBottom={insets.bottom}
      onAbort={confirmAbort}
    />
  );
}

/** The running session itself — split out so the hooks below never run on the summary. */
function ActiveStep({
  runner,
  title,
  insetTop,
  insetBottom,
  onAbort,
}: {
  runner: ReturnType<typeof useSessionRunner>;
  title: string;
  insetTop: number;
  insetBottom: number;
  onAbort: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const step = runner.step!;
  const accent = stepColors[step.kind];
  const exercise = getExercise(step.exerciseId);
  const correctable = step.kind === 'rest' ? runner.lastWorkStep : null;

  // Every phase change slides the headline in instead of swapping it hard.
  const enter = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) {
      enter.value = 1;
      return;
    }
    enter.value = 0;
    enter.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) });
  }, [enter, reduceMotion, step.id]);

  const headline = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: (1 - enter.value) * 10 }],
  }));

  const sessionShare = (runner.index + 1) / runner.total;
  const track = useAnimatedStyle(() => ({ width: `${sessionShare * 100}%` }));

  const progress =
    runner.remaining === null || !runner.plannedSeconds
      ? null
      : Math.max(0, Math.min(1, 1 - runner.remaining / runner.plannedSeconds));

  const pulsing = runner.running && runner.remaining !== null && runner.remaining > 0 && runner.remaining <= 3;

  const targetLine =
    step.kind === 'work'
      ? step.targetReps
        ? `${step.targetReps} Wiederholungen`
        : step.targetDistanceM
          ? `${step.targetDistanceM} m`
          : null
      : step.kind === 'rest' && runner.nextStep
        ? `Danach: ${runner.nextStep.exerciseName}`
        : null;

  const clock = runner.remaining === null ? formatClock(runner.spent) : formatClock(runner.remaining);

  return (
    <View style={[styles.screen, { paddingTop: insetTop + spacing.sm, paddingBottom: insetBottom + spacing.md }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={onAbort}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Training abbrechen"
          style={styles.iconButton}>
          <Ionicons name="close" size={26} color={colors.textMuted} />
        </Pressable>
        <View style={styles.topMeta}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.topSub}>
            Schritt {runner.index + 1}/{runner.total} · {formatClock(runner.elapsedSeconds)}
          </Text>
        </View>
        <Pressable
          onPress={runner.toggleRun}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={runner.running ? 'Training pausieren' : 'Training fortsetzen'}
          style={styles.iconButton}>
          <Ionicons name={runner.running ? 'pause' : 'play'} size={26} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.trackWrapper} accessibilityLabel={`Fortschritt: Schritt ${runner.index + 1} von ${runner.total}`}>
        <Animated.View style={[styles.track, track, { backgroundColor: accent }]} />
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.headline, headline]}>
          <Text style={[styles.kind, { color: accent }]}>{KIND_LABELS[step.kind]}</Text>
          <Text style={styles.exerciseName} numberOfLines={2} maxFontSizeMultiplier={1.4}>
            {step.kind === 'rest' ? 'Pause' : step.exerciseName}
          </Text>
          {step.setCount > 1 && step.kind !== 'rest' ? (
            <SetDots total={step.setCount} done={step.setIndex} current={step.setIndex} accent={accent} />
          ) : null}
        </Animated.View>

        <TimerRing
          phase={step.kind}
          progress={progress}
          value={clock}
          caption={step.kind === 'work' ? 'Arbeit' : step.kind === 'rest' ? 'Pause' : 'Vorbereitung'}
          hint={targetLine ?? undefined}
          pulse={pulsing}
          pulseKey={runner.remaining ?? 0}
          accessibilityLabel={`${KIND_LABELS[step.kind]}, ${clock}${targetLine ? `, ${targetLine}` : ''}`}
        />

        <MovementVisual
          animation={step.kind === 'rest' ? (runner.nextStep?.animation ?? 'stretch') : step.animation}
          size={172}
          color={accent}
          paused={!runner.running}
        />

        {step.substituted && step.kind === 'prepare' ? (
          <Text style={styles.substitution}>{step.substitutionNote}</Text>
        ) : null}

        {step.kind !== 'rest' && exercise ? (
          <View style={styles.cues}>
            {exercise.cues.slice(0, 3).map((cue) => (
              <Text key={cue} style={styles.cue}>
                • {cue}
              </Text>
            ))}
            <Text style={styles.muscles}>
              {exercise.muscles
                .slice(0, 3)
                .map((load) => MUSCLE_LABELS[load.muscle])
                .join(' · ')}
            </Text>
          </View>
        ) : null}

        {correctable ? <Correction step={correctable} runner={runner} /> : null}
      </ScrollView>

      <View style={styles.controls}>
        <Pressable
          style={styles.controlSecondary}
          onPress={runner.previousStep}
          disabled={runner.index === 0}
          accessibilityRole="button"
          accessibilityLabel="Einen Schritt zurück"
          accessibilityState={{ disabled: runner.index === 0 }}>
          <Ionicons name="play-back" size={20} color={runner.index === 0 ? colors.textFaint : colors.text} />
        </Pressable>

        {step.kind === 'work' && runner.remaining === null ? (
          <Button
            title="Satz fertig"
            onPress={runner.completeStep}
            style={styles.controlPrimary}
            accessibilityHint="Bestätigt den Satz und startet die Pause"
          />
        ) : (
          <Button
            title={runner.running ? 'Weiter' : 'Fortsetzen'}
            variant={runner.running ? 'secondary' : 'primary'}
            onPress={runner.running ? runner.completeStep : runner.toggleRun}
            style={styles.controlPrimary}
            accessibilityHint={runner.running ? 'Springt zum nächsten Schritt' : 'Setzt das Training fort'}
          />
        )}

        {step.kind === 'rest' ? (
          <Pressable
            style={styles.controlSecondary}
            onPress={() => runner.addTime(20)}
            accessibilityRole="button"
            accessibilityLabel="Pause um 20 Sekunden verlängern">
            <Text style={styles.controlSecondaryText}>+20s</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.controlSecondary}
            onPress={runner.skipStep}
            accessibilityRole="button"
            accessibilityLabel="Schritt überspringen">
            <Ionicons name="play-forward" size={20} color={colors.text} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Correct what was actually done — shown during the rest after a set. */
function Correction({ step, runner }: { step: TimelineStep; runner: ReturnType<typeof useSessionRunner> }) {
  const result = runner.results[step.id] ?? {};
  const isDistance = Boolean(step.targetDistanceM);
  const value = isDistance ? (result.distanceM ?? step.targetDistanceM ?? 0) : (result.reps ?? step.targetReps ?? 0);

  if (!step.targetReps && !step.targetDistanceM) return null;

  const change = (delta: number) => {
    const next = Math.max(0, value + delta);
    runner.setResult(step.id, isDistance ? { distanceM: next, skipped: false } : { reps: next, skipped: false });
  };
  const stepSize = isDistance ? 50 : 1;
  const unit = isDistance ? 'Meter' : 'Wiederholungen';

  return (
    <View style={styles.correction}>
      <Text style={styles.correctionLabel}>{step.exerciseName} — tatsächlich geschafft</Text>
      <View style={styles.correctionRow}>
        <Pressable
          style={styles.correctionButton}
          onPress={() => change(-stepSize)}
          accessibilityRole="button"
          accessibilityLabel={`${stepSize} ${unit} weniger`}>
          <Ionicons name="remove" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.correctionValue} accessibilityLabel={`${value} ${unit}`}>
          {value} {isDistance ? 'm' : 'Wdh.'}
        </Text>
        <Pressable
          style={styles.correctionButton}
          onPress={() => change(stepSize)}
          accessibilityRole="button"
          accessibilityLabel={`${stepSize} ${unit} mehr`}>
          <Ionicons name="add" size={22} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

function SummaryView({
  log,
  onSave,
  onBack,
  insetTop,
  saving,
}: {
  log: WorkoutLog | null;
  onSave: () => void;
  onBack: () => void;
  insetTop: number;
  saving: boolean;
}) {
  const bodyweight = useAppStore((state) => state.settings.bodyweightKg);
  if (!log) return null;

  const kcal = estimateKcal(log, getExercise, bodyweight);
  const compliance = computeCompliance(log);
  const load = muscleLoadOfLogs([log], getExercise);
  const topMuscles = Object.entries(load)
    .filter(([, sets]) => sets > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const done = log.sets.filter((set) => !set.skipped).length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.summary, { paddingTop: insetTop + spacing.xl }]}>
      <Text style={styles.summaryTitle}>Einheit geschafft</Text>
      <Text style={styles.summarySub}>{log.title}</Text>

      <Card>
        <View style={styles.summaryGrid}>
          <SummaryStat label="Dauer" value={formatMinutes(log.durationSeconds)} />
          <SummaryStat label="Aktiv" value={formatMinutes(log.activeSeconds)} />
          <SummaryStat label="Kalorien" value={`${kcal} kcal`} />
          <SummaryStat label="Sätze" value={`${done}/${log.sets.length}`} />
        </View>
      </Card>

      <Card>
        <Text style={styles.summaryLabel}>Vorgabe erfüllt</Text>
        <Text style={[styles.summaryBig, { color: compliance >= 1 ? colors.success : colors.warning }]}>
          {Math.round(compliance * 100)} %
        </Text>
        <Text style={styles.summaryHint}>
          {compliance >= 1
            ? 'Vorgabe erreicht oder übertroffen — diese Einheit zählt für den nächsten Meilenstein.'
            : 'Unter Vorgabe. Kein Drama: entscheidend ist der Schnitt über mehrere Einheiten.'}
        </Text>
      </Card>

      <Card>
        <Text style={styles.summaryLabel}>Belastete Muskulatur</Text>
        {topMuscles.map(([muscle, sets]) => (
          <View key={muscle} style={styles.summaryRow}>
            <Text style={styles.summaryRowLabel}>{MUSCLE_LABELS[muscle as keyof typeof MUSCLE_LABELS]}</Text>
            <Text style={styles.summaryRowValue}>{sets.toFixed(1)} harte Sätze</Text>
          </View>
        ))}
      </Card>

      <Button title={saving ? 'Speichert…' : 'Speichern & beenden'} onPress={onSave} disabled={saving} />
      <Button title="Verwerfen" variant="ghost" onPress={onBack} />
    </ScrollView>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryStat}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  topMeta: { flex: 1, alignItems: 'center' },
  topTitle: { ...typography.label, color: colors.text },
  topSub: { ...typography.caption, color: colors.textMuted },
  trackWrapper: {
    height: 5,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  track: { height: '100%', borderRadius: radius.pill },
  body: { alignItems: 'center', paddingVertical: spacing.md, gap: spacing.md },
  headline: { alignItems: 'center', gap: spacing.xs },
  kind: { ...typography.caption, textTransform: 'uppercase', letterSpacing: 1.5 },
  exerciseName: { ...typography.title, color: colors.text, textAlign: 'center' },
  substitution: {
    ...typography.caption,
    color: colors.prepare,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  cues: { alignSelf: 'stretch', gap: 4 },
  cue: { ...typography.body, color: colors.textMuted },
  muscles: { ...typography.caption, color: colors.textFaint, marginTop: spacing.xs },
  correction: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    ...elevation.card,
  },
  correctionLabel: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  correctionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  correctionButton: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  correctionValue: { ...typography.title, color: colors.text },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  controlPrimary: { flex: 1 },
  controlSecondary: {
    width: 56,
    height: 50,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlSecondaryText: { ...typography.label, color: colors.text },
  summary: { paddingBottom: spacing.xxl, gap: spacing.md },
  summaryTitle: { ...typography.display, color: colors.text },
  summarySub: { ...typography.body, color: colors.textMuted, marginBottom: spacing.sm },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  summaryStat: { width: '50%', gap: 2 },
  summaryLabel: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  summaryValue: { ...typography.heading, color: colors.text },
  summaryBig: { ...typography.display, fontSize: 40 },
  summaryHint: { ...typography.body, color: colors.textMuted },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryRowLabel: { ...typography.body, color: colors.text },
  summaryRowValue: { ...typography.body, color: colors.textMuted },
});
