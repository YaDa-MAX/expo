import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getExercise } from '@/content';
import { formatDate, formatMinutes, todayIso, weekdayName } from '@/domain/dates';
import { MUSCLE_LABELS } from '@/domain/muscles';
import {
  useActivePlan,
  useProgressionStatus,
  useStreak,
  useTodayTimeline,
  useWeekRhythm,
  useWeekStats,
} from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { MovementVisual } from '@/ui/components/MovementVisual';
import { SessionTimeline } from '@/ui/components/SessionTimeline';
import { WeekStrip } from '@/ui/components/WeekStrip';
import { Button, Card, EmptyState, ProgressBar, SectionTitle, StatTile } from '@/ui/components/primitives';
import { colors, elevation, radius, spacing, typography } from '@/ui/theme';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const plan = useActivePlan();
  const { steps, seconds, setCount } = useTodayTimeline();
  const streak = useStreak();
  const week = useWeekStats();
  const rhythm = useWeekRhythm();
  const status = useProgressionStatus();
  const settings = useAppStore((state) => state.settings);
  const restDays = useAppStore((state) => state.restDays);
  const markRestDay = useAppStore((state) => state.markRestDay);
  const skipToNextDay = useAppStore((state) => state.skipToNextDay);
  const celebration = useAppStore((state) => state.pendingCelebration);
  const clearCelebration = useAppStore((state) => state.clearCelebration);

  const today = todayIso();

  if (!plan) {
    return (
      <View style={[styles.screen, styles.blank]}>
        <EmptyState
          title="Noch kein Plan aktiv"
          hint="Wähle eine Sportart — Boxen, Rudern oder Laufen. Jedes Programm führt dich über vier Meilensteine, ganz ohne Ausrüstung."
        />
        <Button title="Sportart wählen" onPress={() => router.push('/plan')} />
      </View>
    );
  }

  const isRestDay = Boolean(plan.day.restDay);
  const restConfirmed = restDays.includes(today);
  const firstStep = steps[0];
  const substitutions = steps.filter((step) => step.kind === 'prepare' && step.substituted);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: (isRestDay ? spacing.xxl : 108) + insets.bottom },
        ]}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.date}>
              {weekdayName(today)}, {formatDate(today)}
            </Text>
            <Text style={styles.greeting} numberOfLines={1}>
              {settings.name ? `Servus, ${settings.name}` : 'Bereit für heute?'}
            </Text>
          </View>
          <View
            style={styles.streak}
            accessible
            accessibilityLabel={
              streak.current > 0 ? `Serie: ${streak.current} Tage` : 'Noch keine laufende Serie'
            }>
            <Ionicons name="flame" size={18} color={streak.current > 0 ? colors.accent : colors.textFaint} />
            <Text style={[styles.streakValue, streak.current === 0 && { color: colors.textFaint }]}>
              {streak.current}
            </Text>
          </View>
        </View>

        <Card style={styles.weekCard}>
          <WeekStrip days={rhythm} accent={plan.accent} />
        </Card>

        {celebration ? (
          <Pressable onPress={clearCelebration} accessibilityRole="button" accessibilityLabel="Hinweis schließen">
            <Card style={[styles.celebration, celebration.action === 'regress' && { borderColor: colors.warning }]}>
              <Text style={styles.celebrationTitle}>
                {celebration.action === 'advance'
                  ? `🏅 Meilenstein ${celebration.level} freigeschaltet`
                  : `Eine Stufe zurück auf Meilenstein ${celebration.level}`}
              </Text>
              <Text style={styles.celebrationText}>{celebration.reason}</Text>
              <Text style={styles.celebrationHint}>Tippen zum Ausblenden</Text>
            </Card>
          </Pressable>
        ) : null}

        {isRestDay ? (
          <Card>
            <Text style={styles.cardKicker}>
              {plan.sportIcon} {plan.sportName} · Meilenstein {plan.level}
            </Text>
            <Text style={styles.cardTitle}>Ruhetag</Text>
            <Text style={styles.cardBody}>
              Regeneration ist Teil des Plans — hier wächst die Substanz. Halte dich locker: gehen, dehnen, schlafen.
            </Text>
            {restConfirmed ? (
              <View style={styles.restDone}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                <Text style={styles.restDoneText}>Ruhetag eingetragen — deine Serie läuft weiter.</Text>
              </View>
            ) : (
              <Button title="Ruhetag abhaken" onPress={() => markRestDay(today)} />
            )}
            <Button
              title="Trotzdem trainieren — nächste Einheit laden"
              variant="secondary"
              onPress={() => skipToNextDay()}
            />
          </Card>
        ) : (
          <Card>
            <Text style={styles.cardKicker}>
              {plan.sportIcon} {plan.sportName} · Meilenstein {plan.level} von {plan.maxLevel} · {plan.milestone.name}
            </Text>
            <Text style={styles.cardTitle}>{plan.day.title}</Text>
            <Text style={styles.cardBody}>{plan.day.focus}</Text>

            {firstStep ? (
              <View style={styles.preview}>
                <MovementVisual animation={firstStep.animation} size={132} color={plan.accent} showCaption={false} />
                <View style={styles.previewMeta}>
                  <Text style={styles.previewLabel}>Startet mit</Text>
                  <Text style={styles.previewName}>{firstStep.exerciseName}</Text>
                  <Text style={styles.previewHint}>
                    {formatMinutes(seconds)} · {setCount} Sätze
                  </Text>
                </View>
              </View>
            ) : null}

            <SessionTimeline steps={steps} accent={plan.accent} />

            <View style={styles.exerciseList}>
              {plan.day.entries.map((planEntry, index) => {
                const exercise = getExercise(planEntry.exerciseId);
                const first = planEntry.sets[0];
                const target = first.targetSeconds
                  ? `${planEntry.sets.length}× ${first.targetSeconds}s`
                  : first.targetReps
                    ? `${planEntry.sets.length}× ${first.targetReps} Wdh.`
                    : `${planEntry.sets.length}× ${first.targetDistanceM} m`;
                const muscles = (exercise?.muscles ?? [])
                  .slice(0, 2)
                  .map((load) => MUSCLE_LABELS[load.muscle])
                  .join(' · ');
                return (
                  <Pressable
                    key={`${planEntry.exerciseId}-${index}`}
                    style={({ pressed }) => [styles.exerciseRow, pressed && styles.exerciseRowPressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`${exercise?.name ?? planEntry.exerciseId}, ${target}. Übung ansehen`}
                    onPress={() => router.push(`/exercise/${planEntry.exerciseId}`)}>
                    <View style={styles.exerciseText}>
                      <Text style={styles.exerciseName} numberOfLines={1}>
                        {exercise?.name ?? planEntry.exerciseId}
                      </Text>
                      {muscles ? (
                        <Text style={styles.exerciseMuscles} numberOfLines={1}>
                          {muscles}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={styles.exerciseTarget}>{target}</Text>
                    <Ionicons name="chevron-forward" size={15} color={colors.textFaint} />
                  </Pressable>
                );
              })}
            </View>
          </Card>
        )}

        {substitutions.length > 0 ? (
          <Card style={styles.substitution}>
            <Text style={styles.substitutionTitle}>Ohne Gerät angepasst</Text>
            {substitutions.map((step) => (
              <Text key={step.id} style={styles.substitutionText}>
                • {step.substitutionNote}
              </Text>
            ))}
          </Card>
        ) : null}

        {status ? (
          <Card>
            <Text style={styles.cardKicker}>Nächster Meilenstein</Text>
            <Text style={styles.cardBody}>{status.verdict.reason}</Text>
            <ProgressBar
              value={
                plan.milestone.advance.qualifyingSessions === 0
                  ? 1
                  : status.verdict.qualifyingSessions / plan.milestone.advance.qualifyingSessions
              }
              accent={plan.accent}
            />
            <Text style={styles.progressHint}>
              {status.verdict.qualifyingSessions} von {plan.milestone.advance.qualifyingSessions} Einheiten auf Vorgabe
              (Zeitfenster {plan.milestone.advance.withinDays} Tage)
            </Text>
          </Card>
        ) : null}

        <SectionTitle>Diese Woche</SectionTitle>
        <View style={styles.statRow}>
          <StatTile label="Einheiten" value={`${week.sessions}`} />
          <StatTile label="Kalorien" value={`${week.kcal}`} hint="geschätzt" accent={colors.prepare} />
          <StatTile label="Muskelaufbau" value={`${week.muscleScore}`} hint="von 100" accent={colors.success} />
        </View>

        {week.sessions === 0 ? (
          <Text style={styles.footnote}>
            Noch keine Einheit diese Woche. Vergangene Trainings kannst du jederzeit nachtragen.
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Button title="Training nachtragen" variant="secondary" onPress={() => router.push('/log/add')} />
        </View>

        <Text style={styles.footnote}>
          Heute im Fokus:{' '}
          {plan.day.entries
            .flatMap((planEntry) => getExercise(planEntry.exerciseId)?.muscles.slice(0, 1) ?? [])
            .map((load) => MUSCLE_LABELS[load.muscle])
            .filter((value, index, array) => array.indexOf(value) === index)
            .slice(0, 4)
            .join(' · ')}
        </Text>
      </ScrollView>

      {/* The one action of the day stays reachable — never below seven list rows. */}
      {isRestDay ? null : (
        <View style={[styles.dock, { paddingBottom: insets.bottom + spacing.sm }]}>
          <Button
            title="Training starten"
            onPress={() => router.push('/session/run')}
            accessibilityHint={`${plan.day.title}, ${formatMinutes(seconds)}`}
            style={styles.dockPrimary}
          />
          <Pressable
            onPress={() => skipToNextDay()}
            accessibilityRole="button"
            accessibilityLabel="Einheit überspringen und die nächste laden"
            style={styles.dockSkip}>
            <Ionicons name="play-skip-forward" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  blank: { justifyContent: 'center', padding: spacing.lg, gap: spacing.lg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  headerText: { flex: 1 },
  date: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  greeting: { ...typography.title, color: colors.text, marginTop: 2 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  streakValue: { ...typography.heading, color: colors.accent },
  weekCard: { paddingVertical: spacing.md },
  celebration: { borderColor: colors.success, backgroundColor: '#12241A' },
  celebrationTitle: { ...typography.heading, color: colors.text },
  celebrationText: { ...typography.body, color: colors.textMuted },
  celebrationHint: { ...typography.caption, color: colors.textFaint },
  cardKicker: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8 },
  cardTitle: { ...typography.title, color: colors.text },
  cardBody: { ...typography.body, color: colors.textMuted },
  preview: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginVertical: spacing.sm },
  previewMeta: { flex: 1, gap: 2 },
  previewLabel: { ...typography.caption, color: colors.textFaint, textTransform: 'uppercase' },
  previewName: { ...typography.heading, color: colors.text },
  previewHint: { ...typography.body, color: colors.textMuted },
  exerciseList: { marginTop: spacing.sm },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  exerciseRowPressed: { opacity: 0.55 },
  exerciseText: { flex: 1, gap: 1 },
  exerciseName: { ...typography.body, color: colors.text },
  exerciseMuscles: { ...typography.caption, color: colors.textFaint },
  exerciseTarget: { ...typography.label, color: colors.textMuted },
  substitution: { borderColor: colors.prepare },
  substitutionTitle: { ...typography.label, color: colors.prepare },
  substitutionText: { ...typography.caption, color: colors.textMuted, lineHeight: 18 },
  progressHint: { ...typography.caption, color: colors.textFaint },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  restDone: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  restDoneText: { ...typography.body, color: colors.success, flex: 1 },
  footnote: { ...typography.caption, color: colors.textFaint, lineHeight: 18 },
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
  dockPrimary: { flex: 1 },
  dockSkip: {
    width: 56,
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
