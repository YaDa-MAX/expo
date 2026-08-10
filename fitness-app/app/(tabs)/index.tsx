import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getExercise } from '@/content';
import { formatDate, formatMinutes, todayIso, weekdayName } from '@/domain/dates';
import { MUSCLE_LABELS } from '@/domain/muscles';
import { useActivePlan, useProgressionStatus, useStreak, useTodayTimeline, useWeekStats } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { MovementVisual } from '@/ui/components/MovementVisual';
import { Button, Card, EmptyState, ProgressBar, SectionTitle, StatTile } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

export default function TodayScreen() {
  const insets = useSafeAreaInsets();
  const plan = useActivePlan();
  const { steps, seconds, setCount } = useTodayTimeline();
  const streak = useStreak();
  const week = useWeekStats();
  const status = useProgressionStatus();
  const settings = useAppStore((state) => state.settings);
  const restDays = useAppStore((state) => state.restDays);
  const markRestDay = useAppStore((state) => state.markRestDay);
  const skipToNextDay = useAppStore((state) => state.skipToNextDay);
  const celebration = useAppStore((state) => state.pendingCelebration);
  const clearCelebration = useAppStore((state) => state.clearCelebration);

  const today = todayIso();

  if (!plan) {
    return <EmptyState title="Kein Plan aktiv" hint="Wähle im Tab „Plan“ eine Sportart aus." />;
  }

  const isRestDay = Boolean(plan.day.restDay);
  const restConfirmed = restDays.includes(today);
  const firstStep = steps[0];
  const substitutions = steps.filter((step) => step.kind === 'prepare' && step.substituted);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.date}>
            {weekdayName(today)}, {formatDate(today)}
          </Text>
          <Text style={styles.greeting}>{settings.name ? `Servus, ${settings.name}` : 'Bereit für heute?'}</Text>
        </View>
        <View style={styles.streak}>
          <Ionicons name="flame" size={18} color={streak.current > 0 ? colors.accent : colors.textFaint} />
          <Text style={[styles.streakValue, streak.current === 0 && { color: colors.textFaint }]}>
            {streak.current}
          </Text>
        </View>
      </View>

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
              <MovementVisual animation={firstStep.animation} size={150} color={plan.accent} showCaption={false} />
              <View style={styles.previewMeta}>
                <Text style={styles.previewLabel}>Startet mit</Text>
                <Text style={styles.previewName}>{firstStep.exerciseName}</Text>
                <Text style={styles.previewHint}>
                  {formatMinutes(seconds)} · {setCount} Sätze
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.exerciseList}>
            {plan.day.entries.map((planEntry, index) => {
              const exercise = getExercise(planEntry.exerciseId);
              const first = planEntry.sets[0];
              const target = first.targetSeconds
                ? `${planEntry.sets.length}× ${first.targetSeconds}s`
                : first.targetReps
                  ? `${planEntry.sets.length}× ${first.targetReps} Wdh.`
                  : `${planEntry.sets.length}× ${first.targetDistanceM} m`;
              return (
                <Pressable
                  key={`${planEntry.exerciseId}-${index}`}
                  style={styles.exerciseRow}
                  accessibilityRole="button"
                  accessibilityLabel={`Übung ${exercise?.name ?? planEntry.exerciseId} ansehen`}
                  onPress={() => router.push(`/exercise/${planEntry.exerciseId}`)}>
                  <Text style={styles.exerciseName} numberOfLines={1}>
                    {exercise?.name ?? planEntry.exerciseId}
                  </Text>
                  <Text style={styles.exerciseTarget}>{target}</Text>
                </Pressable>
              );
            })}
          </View>

          <Button title="Training starten" onPress={() => router.push('/session/run')} />
          <Button title="Einheit überspringen" variant="ghost" onPress={() => skipToNextDay()} />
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
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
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
  exerciseList: { gap: 1, marginVertical: spacing.sm },
  exerciseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  exerciseName: { ...typography.body, color: colors.text, flex: 1 },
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
});
