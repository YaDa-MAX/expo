import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { ALL_EXERCISES, getExercise } from '@/content';
import { EQUIPMENT_LABELS, resolveExercise } from '@/domain/equipment';
import { MUSCLE_LABELS } from '@/domain/muscles';
import { useAppStore } from '@/store/useAppStore';
import { MovementVisual } from '@/ui/components/MovementVisual';
import { Card, EmptyState, SectionTitle } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const equipment = useAppStore((state) => state.settings.equipment);
  const exercise = getExercise(String(id));

  if (!exercise) {
    return <EmptyState title="Übung nicht gefunden" hint="Der Katalog kennt diese Übung nicht (mehr)." />;
  }

  const resolution = resolveExercise(exercise.id, equipment, ALL_EXERCISES);
  const trainable = !resolution.substituted && !resolution.unavailable;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{exercise.name}</Text>
      <Text style={styles.summary}>{exercise.summary}</Text>

      <View style={styles.visual}>
        <MovementVisual animation={exercise.animation} size={220} />
      </View>

      <SectionTitle>Ausführung</SectionTitle>
      <Card>
        {exercise.cues.map((cue) => (
          <Text key={cue} style={styles.cue}>
            • {cue}
          </Text>
        ))}
      </Card>

      <SectionTitle>Muskulatur</SectionTitle>
      <Card>
        {exercise.muscles.map((load) => (
          <View key={load.muscle} style={styles.muscleRow}>
            <Text style={styles.muscleName}>{MUSCLE_LABELS[load.muscle]}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${load.share * 100}%` }]} />
            </View>
            <Text style={styles.muscleValue}>{Math.round(load.share * 100)} %</Text>
          </View>
        ))}
      </Card>

      <SectionTitle>Belastung</SectionTitle>
      <Card>
        <Row label="Messgröße" value={metricLabel(exercise.metric)} />
        <Row label="Intensität (MET)" value={`${exercise.met}`} />
        <Row label="Muskelaufbau-Reiz" value={`${Math.round(exercise.hypertrophyStimulus * 100)} %`} />
        <Row
          label="Ausrüstung"
          value={
            exercise.equipment.length === 0
              ? 'keine — überall trainierbar'
              : exercise.equipment.map((item) => EQUIPMENT_LABELS[item]).join(', ')
          }
        />
      </Card>

      {!trainable ? (
        <Card style={styles.substitution}>
          <Text style={styles.substitutionTitle}>Mit deiner Ausrüstung</Text>
          <Text style={styles.substitutionText}>{resolution.reason}</Text>
        </Card>
      ) : null}
    </ScrollView>
  );
}

function metricLabel(metric: string): string {
  if (metric === 'time') return 'Zeit';
  if (metric === 'distance') return 'Distanz';
  return 'Wiederholungen';
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  name: { ...typography.title, color: colors.text },
  summary: { ...typography.body, color: colors.textMuted },
  visual: { alignItems: 'center', marginVertical: spacing.md },
  cue: { ...typography.body, color: colors.textMuted, lineHeight: 22 },
  muscleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 3 },
  muscleName: { ...typography.caption, color: colors.text, width: 128 },
  track: { flex: 1, height: 6, borderRadius: radius.pill, backgroundColor: colors.surfaceHigh },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.accent },
  muscleValue: { ...typography.caption, color: colors.textMuted, width: 40, textAlign: 'right' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 4 },
  rowLabel: { ...typography.body, color: colors.textMuted },
  rowValue: { ...typography.body, color: colors.text, flex: 1, textAlign: 'right' },
  substitution: { borderColor: colors.prepare },
  substitutionTitle: { ...typography.label, color: colors.prepare },
  substitutionText: { ...typography.body, color: colors.textMuted },
});
