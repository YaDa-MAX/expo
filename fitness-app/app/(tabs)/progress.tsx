import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getExercise } from '@/content';
import { formatDate, formatMinutes, weekdayName } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { MUSCLE_LABELS, VOLUME_LEVEL_LABELS, rateWeeklyVolume } from '@/domain/muscles';
import { computeCompliance } from '@/domain/progression';
import {
  useActivityCalendar,
  useLogs,
  useMuscleContributions,
  useMuscleSummary,
  useStreak,
  useWeekStats,
  useWeeklyTrend,
} from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { ActivityCalendar } from '@/ui/components/ActivityCalendar';
import { BodyMap } from '@/ui/components/BodyMap';
import { TrendChart } from '@/ui/components/TrendChart';
import { Button, Card, EmptyState, SectionTitle, StatTile } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

export default function ProgressScreen() {
  const streak = useStreak();
  const week = useWeekStats();
  const muscles = useMuscleSummary();
  const contributions = useMuscleContributions();
  const calendar = useActivityCalendar();
  const trend = useWeeklyTrend();
  const logs = useLogs();
  const bodyweight = useAppStore((state) => state.settings.bodyweightKg);
  const deleteWorkout = useAppStore((state) => state.deleteWorkout);
  const restDays = useAppStore((state) => state.restDays);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const dayLogs = selectedDay ? logs.filter((log) => log.date === selectedDay) : [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {logs.length === 0 ? (
        <Card style={styles.onboarding}>
          <Text style={styles.onboardingTitle}>Hier entsteht dein Verlauf</Text>
          <Text style={styles.onboardingText}>
            Nach der ersten Einheit füllen sich Kalender, Wochenverlauf und Körperkarte von selbst. Vergangene
            Trainings kannst du jederzeit nachtragen — die Auswertung zählt sie genauso.
          </Text>
          <Button title="Training nachtragen" onPress={() => router.push('/log/add')} />
        </Card>
      ) : null}

      <View style={styles.statRow}>
        <StatTile label="Aktuelle Serie" value={`${streak.current}`} hint="Tage" accent={colors.accent} />
        <StatTile label="Rekord" value={`${streak.longest}`} hint="Tage" />
        <StatTile label="Einheiten" value={`${logs.length}`} hint="gesamt" />
      </View>

      <SectionTitle>Letzte Wochen</SectionTitle>
      <Card>
        <ActivityCalendar
          days={calendar}
          accent={colors.accent}
          selected={selectedDay}
          onSelect={(date) => setSelectedDay((current) => (current === date ? null : date))}
        />
        {selectedDay ? (
          <View style={styles.dayDetail}>
            <Text style={styles.dayTitle}>
              {weekdayName(selectedDay)}, {formatDate(selectedDay)}
            </Text>
            {dayLogs.length > 0 ? (
              dayLogs.map((log) => (
                <View key={log.id} style={styles.dayRow}>
                  <Text style={styles.dayRowTitle} numberOfLines={1}>
                    {log.title}
                  </Text>
                  <Text style={styles.dayRowMeta}>
                    {formatMinutes(log.activeSeconds)} · {estimateKcal(log, getExercise, bodyweight)} kcal
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.dayRowMeta}>
                {restDays.includes(selectedDay)
                  ? 'Geplanter Ruhetag — zählt für die Serie.'
                  : 'Keine Einheit erfasst.'}
              </Text>
            )}
          </View>
        ) : null}
      </Card>

      <SectionTitle>Verlauf über die Wochen</SectionTitle>
      <Card>
        <TrendChart weeks={trend} accent={colors.accent} />
      </Card>

      <SectionTitle>Muskelpartien dieser Woche</SectionTitle>
      <BodyMap load={muscles.byMuscle} accent={colors.accent} contributions={contributions} />
      <Card>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>Aufbaureiz (ganzer Körper)</Text>
          <Text style={[styles.scoreValue, { color: scoreColor(muscles.score) }]}>{muscles.score}/100</Text>
        </View>
        <Text style={styles.hint}>
          {muscles.totalHardSets} harte Sätze in sieben Tagen. Für Aufbau gelten 12–20 Sätze pro Muskel und Woche als
          Zielbereich.
        </Text>
        {muscles.trained.slice(0, 6).map((entry) => {
          const rating = rateWeeklyVolume(entry.sets);
          return (
            <View key={entry.muscle} style={styles.muscleRow}>
              <Text style={styles.muscleName}>{MUSCLE_LABELS[entry.muscle]}</Text>
              <View style={styles.muscleBarTrack}>
                <View
                  style={[
                    styles.muscleBarFill,
                    { width: `${Math.min(100, (entry.sets / 20) * 100)}%`, backgroundColor: levelColor(rating.level) },
                  ]}
                />
              </View>
              <Text style={styles.muscleValue}>
                {entry.sets.toFixed(1)} · {VOLUME_LEVEL_LABELS[rating.level]}
              </Text>
            </View>
          );
        })}
        {muscles.neglected.length > 0 ? (
          <Text style={styles.warning}>
            Zu wenig Volumen: {muscles.neglected.slice(0, 5).map((muscle) => MUSCLE_LABELS[muscle]).join(', ')}
          </Text>
        ) : null}
      </Card>

      <SectionTitle>Woche in Zahlen</SectionTitle>
      <View style={styles.statRow}>
        <StatTile label="Einheiten" value={`${week.sessions}`} />
        <StatTile label="Aktive Zeit" value={formatMinutes(week.activeSeconds)} />
        <StatTile label="Kalorien" value={`${week.kcal}`} accent={colors.prepare} />
      </View>

      <SectionTitle
        action={
          <Pressable onPress={() => router.push('/log/add')} accessibilityRole="button">
            <Text style={styles.link}>Nachtragen</Text>
          </Pressable>
        }>
        Verlauf
      </SectionTitle>

      {logs.length === 0 ? (
        <EmptyState
          title="Noch keine Einheit erfasst"
          hint="Starte heute dein erstes Training — oder trage vergangene Einheiten nach."
        />
      ) : (
        logs.slice(0, 30).map((log) => {
          const compliance = computeCompliance(log);
          return (
            <Card key={log.id} style={styles.logCard}>
              <View style={styles.logHeader}>
                <View style={styles.logTitleGroup}>
                  <Text style={styles.logTitle}>{log.title}</Text>
                  <Text style={styles.logMeta}>
                    {formatDate(log.date)} · {formatMinutes(log.durationSeconds)} ·{' '}
                    {estimateKcal(log, getExercise, bodyweight)} kcal
                    {log.source === 'manual' ? ' · nachgetragen' : ''}
                  </Text>
                </View>
                <Pressable
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`Einheit ${log.title} vom ${formatDate(log.date)} löschen`}
                  onPress={() =>
                    Alert.alert('Eintrag löschen?', 'Die Einheit wird aus dem Verlauf entfernt.', [
                      { text: 'Abbrechen', style: 'cancel' },
                      { text: 'Löschen', style: 'destructive', onPress: () => deleteWorkout(log.id) },
                    ])
                  }>
                  <Ionicons name="trash-outline" size={18} color={colors.textFaint} />
                </Pressable>
              </View>
              <View style={styles.logFooter}>
                <Text style={[styles.logCompliance, { color: compliance >= 1 ? colors.success : colors.warning }]}>
                  {Math.round(compliance * 100)} % der Vorgabe
                </Text>
                <Text style={styles.logMeta}>Meilenstein {log.milestoneLevel}</Text>
              </View>
            </Card>
          );
        })
      )}

      <Button title="Training nachtragen" variant="secondary" onPress={() => router.push('/log/add')} />
    </ScrollView>
  );
}

/** Green once the week carries real growth volume, amber in between. */
function scoreColor(score: number): string {
  if (score >= 60) return colors.success;
  if (score >= 30) return colors.warning;
  return colors.textMuted;
}

function levelColor(level: string): string {
  if (level === 'growth') return colors.success;
  if (level === 'overreaching') return colors.warning;
  if (level === 'maintenance') return colors.rest;
  return colors.textFaint;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  onboarding: { borderColor: colors.accent, marginBottom: spacing.sm },
  onboardingTitle: { ...typography.heading, color: colors.text },
  onboardingText: { ...typography.body, color: colors.textMuted },
  dayDetail: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 4,
  },
  dayTitle: { ...typography.label, color: colors.text },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  dayRowTitle: { ...typography.caption, color: colors.text, flexShrink: 1 },
  dayRowMeta: { ...typography.caption, color: colors.textMuted },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreLabel: { ...typography.label, color: colors.textMuted },
  scoreValue: { ...typography.title, color: colors.success },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18 },
  muscleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  muscleName: { ...typography.caption, color: colors.text, width: 96 },
  muscleBarTrack: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceHigh },
  muscleBarFill: { height: '100%', borderRadius: radius.pill },
  muscleValue: { ...typography.caption, color: colors.textMuted, width: 92, textAlign: 'right' },
  warning: { ...typography.caption, color: colors.warning, marginTop: spacing.sm },
  link: { ...typography.label, color: colors.accent },
  logCard: { gap: spacing.xs, marginBottom: spacing.sm },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  logTitleGroup: { flex: 1 },
  logTitle: { ...typography.label, color: colors.text },
  logMeta: { ...typography.caption, color: colors.textFaint },
  logFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logCompliance: { ...typography.caption },
});
