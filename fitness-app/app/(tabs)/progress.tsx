import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getExercise } from '@/content';
import { formatDate, formatMinutes } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { MUSCLE_LABELS, VOLUME_LEVEL_LABELS, rateWeeklyVolume } from '@/domain/muscles';
import { computeCompliance } from '@/domain/progression';
import { useActivityCalendar, useLogs, useMuscleSummary, useStreak, useWeekStats } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { BodyMap } from '@/ui/components/BodyMap';
import { Button, Card, EmptyState, SectionTitle, StatTile } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

export default function ProgressScreen() {
  const streak = useStreak();
  const week = useWeekStats();
  const muscles = useMuscleSummary();
  const calendar = useActivityCalendar();
  const logs = useLogs();
  const bodyweight = useAppStore((state) => state.settings.bodyweightKg);
  const deleteWorkout = useAppStore((state) => state.deleteWorkout);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.statRow}>
        <StatTile label="Aktuelle Serie" value={`${streak.current}`} hint="Tage" accent={colors.accent} />
        <StatTile label="Rekord" value={`${streak.longest}`} hint="Tage" />
        <StatTile label="Einheiten" value={`${logs.length}`} hint="gesamt" />
      </View>

      <SectionTitle>Letzte 5 Wochen</SectionTitle>
      <Card>
        <View style={styles.calendar}>
          {calendar.map((day) => (
            <View
              key={day.date}
              style={[
                styles.calendarCell,
                day.sessions > 0 && { backgroundColor: heat(day.intensity) },
                day.rest && day.sessions === 0 && styles.calendarRest,
              ]}
            />
          ))}
        </View>
        <View style={styles.legend}>
          <Text style={styles.legendText}>weniger</Text>
          <View style={[styles.legendCell, { backgroundColor: colors.surfaceHigh }]} />
          <View style={[styles.legendCell, { backgroundColor: heat(600) }]} />
          <View style={[styles.legendCell, { backgroundColor: heat(1500) }]} />
          <View style={[styles.legendCell, { backgroundColor: heat(3000) }]} />
          <Text style={styles.legendText}>mehr</Text>
        </View>
      </Card>

      <SectionTitle>Muskelpartien dieser Woche</SectionTitle>
      <BodyMap load={muscles.byMuscle} accent={colors.accent} />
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
          <Pressable onPress={() => router.push('/log/add')}>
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

function heat(activeSeconds: number): string {
  const intensity = Math.min(1, activeSeconds / 2400);
  const alpha = 0.25 + intensity * 0.75;
  return `rgba(229, 72, 77, ${alpha})`;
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
  calendar: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  calendarCell: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: colors.surfaceHigh,
  },
  calendarRest: { borderWidth: 1, borderColor: colors.rest },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
  legendCell: { width: 12, height: 12, borderRadius: 3 },
  legendText: { ...typography.caption, color: colors.textFaint },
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
