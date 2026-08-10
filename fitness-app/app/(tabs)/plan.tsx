import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ALL_EXERCISES, SPORTS, getExercise } from '@/content';
import { formatMinutes } from '@/domain/dates';
import { buildTimeline, timelineDuration } from '@/domain/session';
import type { Milestone } from '@/domain/types';
import { useActivePlan, useAllPrograms, useProgressionStatus } from '@/store/selectors';
import { useAppStore } from '@/store/useAppStore';
import { MilestoneStep, type MilestoneState } from '@/ui/components/MilestonePath';
import { Button, Card, Chip, ProgressBar, SectionTitle } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

export default function PlanScreen() {
  const plan = useActivePlan();
  const programs = useAllPrograms();
  const status = useProgressionStatus();
  const settings = useAppStore((state) => state.settings);
  const selectProgram = useAppStore((state) => state.selectProgram);
  const setLevel = useAppStore((state) => state.setLevel);
  const removeCustomProgram = useAppStore((state) => state.removeCustomProgram);
  const customPrograms = useAppStore((state) => state.customPrograms);
  const [expanded, setExpanded] = useState<number | null>(plan?.level ?? 1);

  if (!plan) return null;

  const ready =
    status !== null &&
    status.verdict.qualifyingSessions >= plan.milestone.advance.qualifyingSessions;

  const confirmLevel = (milestone: Milestone) => {
    if (milestone.level === plan.level) return;
    Alert.alert(
      `Meilenstein ${milestone.level} übernehmen?`,
      `„${milestone.name}“ wird ab sofort trainiert. Die automatische Anpassung läuft von dort weiter.`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Wechseln', onPress: () => setLevel(plan.program.id, milestone.level) },
      ]
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Sportart</SectionTitle>
      <View style={styles.chips}>
        {SPORTS.map((sport) => {
          const program = sport.programs[0];
          return (
            <Chip
              key={sport.id}
              label={`${sport.icon} ${sport.name}`}
              accent={sport.accent}
              selected={plan.program.sportId === sport.id}
              onPress={() => program && selectProgram(program.id)}
            />
          );
        })}
      </View>

      {customPrograms.length > 0 ? (
        <>
          <SectionTitle>Eigene Pläne</SectionTitle>
          <View style={styles.chips}>
            {customPrograms.map((program) => (
              <Chip
                key={program.id}
                label={program.name}
                selected={plan.program.id === program.id}
                onPress={() => selectProgram(program.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      <SectionTitle>Programm</SectionTitle>
      <Card>
        <Text style={styles.programName}>{plan.program.name}</Text>
        <Text style={styles.programDescription}>{plan.program.description}</Text>
        {programs.length > 1 ? (
          <Text style={styles.hint}>
            {programs.length} Programme verfügbar · aktiv: Meilenstein {plan.level} von {plan.maxLevel}
          </Text>
        ) : null}
        {status ? (
          <>
            <View style={styles.progressHead}>
              <Text style={styles.progressLabel}>Weg zum nächsten Meilenstein</Text>
              <Text
                style={[
                  styles.progressCount,
                  { color: ready ? colors.success : colors.textMuted },
                ]}>
                {status.verdict.qualifyingSessions}/{plan.milestone.advance.qualifyingSessions}
              </Text>
            </View>
            <ProgressBar
              value={status.verdict.qualifyingSessions / Math.max(1, plan.milestone.advance.qualifyingSessions)}
              accent={ready ? colors.success : plan.accent}
            />
            <Text style={styles.hint}>{status.verdict.reason}</Text>
          </>
        ) : null}
        {plan.program.id.startsWith('custom-') ? (
          <Button
            title="Eigenen Plan löschen"
            variant="danger"
            onPress={() =>
              Alert.alert('Plan löschen?', 'Der eigene Plan wird entfernt. Deine Trainings bleiben erhalten.', [
                { text: 'Abbrechen', style: 'cancel' },
                { text: 'Löschen', style: 'destructive', onPress: () => removeCustomProgram(plan.program.id) },
              ])
            }
          />
        ) : null}
      </Card>

      <SectionTitle>Meilensteine</SectionTitle>
      {plan.program.milestones.map((milestone, position) => {
        const isCurrent = milestone.level === plan.level;
        const isOpen = expanded === milestone.level;
        const state: MilestoneState = isCurrent ? 'current' : milestone.level < plan.level ? 'done' : 'upcoming';
        return (
          <MilestoneStep
            key={milestone.level}
            level={milestone.level}
            state={state}
            accent={plan.accent}
            first={position === 0}
            last={position === plan.program.milestones.length - 1}>
            <Card style={[styles.milestone, isCurrent && { borderColor: plan.accent }]}>
              <Pressable
                onPress={() => setExpanded(isOpen ? null : milestone.level)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                accessibilityLabel={`Meilenstein ${milestone.level}, ${milestone.name}, ${
                  state === 'done' ? 'abgeschlossen' : state === 'current' ? 'aktuell' : 'noch nicht erreicht'
                }`}>
                <View style={styles.milestoneHeader}>
                  <View style={styles.milestoneTitleGroup}>
                    <Text style={[styles.milestoneLevel, isCurrent && { color: plan.accent }]}>
                      {state === 'done' ? 'Abgeschlossen' : state === 'current' ? 'Aktuell' : 'Kommt noch'}
                    </Text>
                    <Text style={[styles.milestoneName, state === 'upcoming' && { color: colors.textMuted }]}>
                      {milestone.name}
                    </Text>
                  </View>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textMuted} />
                </View>
                <Text style={styles.milestoneDescription}>{milestone.description}</Text>
              </Pressable>

              {isOpen ? (
                <View style={styles.days}>
                  <Text style={styles.rule}>
                    Aufstieg: {milestone.advance.qualifyingSessions} Einheiten auf Vorgabe innerhalb von{' '}
                    {milestone.advance.withinDays} Tagen.
                  </Text>
                  {milestone.days.map((day) => {
                    const duration = day.restDay
                      ? 0
                      : timelineDuration(buildTimeline(day, settings, ALL_EXERCISES));
                    return (
                      <View key={day.id} style={styles.day}>
                        <View style={styles.dayHeader}>
                          <Text style={styles.dayTitle}>{day.title}</Text>
                          <Text style={styles.dayMeta}>{day.restDay ? 'Ruhetag' : formatMinutes(duration)}</Text>
                        </View>
                        {day.entries.map((planEntry, index) => {
                          const exercise = getExercise(planEntry.exerciseId);
                          const first = planEntry.sets[0];
                          return (
                            <Pressable
                              key={`${planEntry.exerciseId}-${index}`}
                              style={styles.entryRow}
                              accessibilityRole="button"
                              accessibilityLabel={`Übung ${exercise?.name ?? planEntry.exerciseId} ansehen`}
                              onPress={() => router.push(`/exercise/${planEntry.exerciseId}`)}>
                              <Text style={styles.entryName} numberOfLines={1}>
                                {exercise?.name ?? planEntry.exerciseId}
                              </Text>
                              <Text style={styles.entryTarget}>
                                {planEntry.sets.length}×{' '}
                                {first.targetSeconds
                                  ? `${first.targetSeconds}s`
                                  : first.targetReps
                                    ? `${first.targetReps}`
                                    : `${first.targetDistanceM}m`}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    );
                  })}
                  {!isCurrent ? (
                    <Button
                      title="Auf diesen Meilenstein wechseln"
                      variant="secondary"
                      onPress={() => confirmLevel(milestone)}
                    />
                  ) : null}
                </View>
              ) : null}
            </Card>
          </MilestoneStep>
        );
      })}

      <SectionTitle>Eigener Plan</SectionTitle>
      <Card>
        <Text style={styles.programDescription}>
          Stelle dir aus allen Übungen einen eigenen Plan zusammen — mit Sätzen, Wiederholungen und Pausen. Er läuft
          im Timer genauso wie die mitgelieferten Programme.
        </Text>
        <Button title="Plan erstellen" onPress={() => router.push('/builder')} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  programName: { ...typography.heading, color: colors.text },
  programDescription: { ...typography.body, color: colors.textMuted, lineHeight: 21 },
  hint: { ...typography.caption, color: colors.textFaint },
  progressHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: spacing.xs },
  progressLabel: { ...typography.caption, color: colors.textMuted },
  progressCount: { ...typography.label },
  milestone: { marginBottom: 0 },
  milestoneHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  milestoneTitleGroup: { flex: 1 },
  milestoneLevel: { ...typography.caption, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  milestoneName: { ...typography.heading, color: colors.text },
  milestoneDescription: { ...typography.body, color: colors.textMuted, marginTop: 4 },
  days: { gap: spacing.md, marginTop: spacing.md },
  rule: { ...typography.caption, color: colors.prepare },
  day: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs },
  dayTitle: { ...typography.label, color: colors.text },
  dayMeta: { ...typography.caption, color: colors.textMuted },
  entryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, gap: spacing.md },
  entryName: { ...typography.caption, color: colors.textMuted, flex: 1 },
  entryTarget: { ...typography.caption, color: colors.textFaint },
});
