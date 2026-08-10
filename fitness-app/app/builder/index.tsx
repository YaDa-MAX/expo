import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { SPORTS, exercisesForSport, getExercise } from '@/content';
import { MUSCLE_LABELS } from '@/domain/muscles';
import type { PlanDay, PlanEntry, PlannedSet, Program, SportId } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, SectionTitle } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

/** Sensible starting values so a new entry is immediately trainable. */
function defaultSet(exerciseId: string): PlannedSet {
  const exercise = getExercise(exerciseId);
  if (exercise?.metric === 'time') return { targetSeconds: 60, restSeconds: 45 };
  if (exercise?.metric === 'distance') return { targetDistanceM: 1000, restSeconds: 120 };
  return { targetReps: 10, restSeconds: 60 };
}

export default function BuilderScreen() {
  const addCustomProgram = useAppStore((state) => state.addCustomProgram);
  const [name, setName] = useState('Mein Plan');
  const [sportId, setSportId] = useState<SportId>('boxing');
  const [days, setDays] = useState<PlanDay[]>([]);
  const [dayTitle, setDayTitle] = useState('Einheit 1');
  const [entries, setEntries] = useState<PlanEntry[]>([]);
  const [picking, setPicking] = useState(false);

  const pool = useMemo(() => exercisesForSport(sportId), [sportId]);

  const addExercise = (exerciseId: string) => {
    setEntries((previous) => [...previous, { exerciseId, sets: [defaultSet(exerciseId), defaultSet(exerciseId)] }]);
    setPicking(false);
  };

  const updateEntry = (index: number, updater: (entry: PlanEntry) => PlanEntry) =>
    setEntries((previous) => previous.map((entry, position) => (position === index ? updater(entry) : entry)));

  const changeSetCount = (index: number, delta: number) =>
    updateEntry(index, (entry) => {
      const count = Math.max(1, entry.sets.length + delta);
      const template = entry.sets[0];
      return { ...entry, sets: Array.from({ length: count }, () => ({ ...template })) };
    });

  const changeTarget = (index: number, delta: number) =>
    updateEntry(index, (entry) => ({
      ...entry,
      sets: entry.sets.map((set) => ({
        ...set,
        targetReps: set.targetReps ? Math.max(1, set.targetReps + delta) : undefined,
        targetSeconds: set.targetSeconds ? Math.max(5, set.targetSeconds + delta * 5) : undefined,
        targetDistanceM: set.targetDistanceM ? Math.max(50, set.targetDistanceM + delta * 100) : undefined,
      })),
    }));

  const changeRest = (index: number, delta: number) =>
    updateEntry(index, (entry) => ({
      ...entry,
      sets: entry.sets.map((set) => ({ ...set, restSeconds: Math.max(0, set.restSeconds + delta) })),
    }));

  const finishDay = () => {
    if (entries.length === 0) return;
    const day: PlanDay = {
      id: `custom-day-${days.length + 1}-${Date.now()}`,
      title: dayTitle.trim() || `Einheit ${days.length + 1}`,
      focus: 'Eigene Zusammenstellung',
      entries,
    };
    setDays((previous) => [...previous, day]);
    setEntries([]);
    setDayTitle(`Einheit ${days.length + 2}`);
  };

  const savePlan = () => {
    const allDays = entries.length > 0
      ? [
          ...days,
          {
            id: `custom-day-${days.length + 1}-${Date.now()}`,
            title: dayTitle.trim() || `Einheit ${days.length + 1}`,
            focus: 'Eigene Zusammenstellung',
            entries,
          },
        ]
      : days;

    if (allDays.length === 0) {
      Alert.alert('Noch nichts geplant', 'Füge mindestens eine Übung hinzu, bevor du den Plan speicherst.');
      return;
    }

    const program: Program = {
      id: `custom-${Date.now()}`,
      sportId,
      name: name.trim() || 'Mein Plan',
      description: 'Selbst zusammengestellter Plan.',
      milestones: [
        {
          level: 1,
          name: 'Eigene Stufe',
          description: 'Deine Vorgaben. Erhöhe Sätze oder Wiederholungen, sobald es zu leicht wird.',
          advance: { qualifyingSessions: 6, withinDays: 21, minCompliance: 1, regressAfterFailures: 3 },
          days: [...allDays, { id: 'custom-rest', title: 'Erholung', focus: 'Regeneration', restDay: true, entries: [] }],
        },
      ],
    };

    addCustomProgram(program);
    router.back();
  };

  if (picking) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <SectionTitle
          action={
            <Pressable onPress={() => setPicking(false)} accessibilityRole="button">
              <Text style={styles.link}>Fertig</Text>
            </Pressable>
          }>
          Übung wählen
        </SectionTitle>
        {pool.map((exercise) => (
          <Pressable
            key={exercise.id}
            onPress={() => addExercise(exercise.id)}
            accessibilityRole="button"
            accessibilityLabel={`${exercise.name} zum Plan hinzufügen`}>
            <Card style={styles.pickCard}>
              <View style={styles.pickHeader}>
                <Text style={styles.pickName}>{exercise.name}</Text>
                <Ionicons name="add-circle" size={22} color={colors.accent} />
              </View>
              <Text style={styles.pickMeta}>
                {exercise.muscles
                  .slice(0, 3)
                  .map((load) => MUSCLE_LABELS[load.muscle])
                  .join(' · ')}
                {exercise.equipment.length > 0 ? ' · benötigt Ausrüstung' : ' · ohne Gerät'}
              </Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Plan</SectionTitle>
      <Card>
        <Text style={styles.fieldLabel}>Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholderTextColor={colors.textFaint} />
        <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>Sportart</Text>
        <View style={styles.chips}>
          {SPORTS.map((sport) => (
            <Chip
              key={sport.id}
              label={`${sport.icon} ${sport.name}`}
              accent={sport.accent}
              selected={sportId === sport.id}
              onPress={() => setSportId(sport.id)}
            />
          ))}
        </View>
      </Card>

      {days.length > 0 ? (
        <>
          <SectionTitle>Fertige Einheiten</SectionTitle>
          {days.map((day) => (
            <Card key={day.id} style={styles.doneDay}>
              <Text style={styles.doneDayTitle}>{day.title}</Text>
              <Text style={styles.pickMeta}>{day.entries.length} Übungen</Text>
            </Card>
          ))}
        </>
      ) : null}

      <SectionTitle>Aktuelle Einheit</SectionTitle>
      <Card>
        <Text style={styles.fieldLabel}>Titel</Text>
        <TextInput
          style={styles.input}
          value={dayTitle}
          onChangeText={setDayTitle}
          placeholderTextColor={colors.textFaint}
        />
      </Card>

      {entries.map((entry, index) => {
        const exercise = getExercise(entry.exerciseId);
        const set = entry.sets[0];
        const target = set.targetReps
          ? `${set.targetReps} Wdh.`
          : set.targetSeconds
            ? `${set.targetSeconds} s`
            : `${set.targetDistanceM} m`;
        return (
          <Card key={`${entry.exerciseId}-${index}`} style={styles.entryCard}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryName}>{exercise?.name ?? entry.exerciseId}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${exercise?.name ?? entry.exerciseId} entfernen`}
                onPress={() => setEntries((previous) => previous.filter((_, position) => position !== index))}>
                <Ionicons name="close" size={20} color={colors.textFaint} />
              </Pressable>
            </View>
            <Stepper label="Sätze" value={`${entry.sets.length}`} onChange={(delta) => changeSetCount(index, delta)} />
            <Stepper label="Vorgabe" value={target} onChange={(delta) => changeTarget(index, delta)} />
            <Stepper label="Pause" value={`${set.restSeconds} s`} onChange={(delta) => changeRest(index, delta * 15)} />
          </Card>
        );
      })}

      <Button title="Übung hinzufügen" variant="secondary" onPress={() => setPicking(true)} />
      {entries.length > 0 ? (
        <Button title="Einheit abschließen und weitere anlegen" variant="secondary" onPress={finishDay} />
      ) : null}
      <Button title="Plan speichern" onPress={savePlan} />
      <Text style={styles.hint}>
        Der Plan bekommt automatisch einen Ruhetag und dieselbe Meilenstein-Logik wie die mitgelieferten Programme:
        sechs Einheiten auf Vorgabe innerhalb von 21 Tagen schlagen eine Steigerung vor.
      </Text>
    </ScrollView>
  );
}

function Stepper({ label, value, onChange }: { label: string; value: string; onChange: (delta: number) => void }) {
  return (
    <View style={styles.stepperRow}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable
          style={styles.stepperButton}
          accessibilityRole="button"
          accessibilityLabel={`${label}: eins weniger`}
          onPress={() => onChange(-1)}>
          <Text style={styles.stepperButtonText}>−</Text>
        </Pressable>
        <Text style={styles.stepperValue}>{value}</Text>
        <Pressable
          style={styles.stepperButton}
          accessibilityRole="button"
          accessibilityLabel={`${label}: eins mehr`}
          onPress={() => onChange(1)}>
          <Text style={styles.stepperButtonText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  fieldLabel: { ...typography.label, color: colors.text, marginBottom: 4 },
  input: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.text,
    ...typography.body,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  entryCard: { gap: spacing.xs },
  entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  entryName: { ...typography.heading, color: colors.text, flex: 1 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepperLabel: { ...typography.body, color: colors.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonText: { ...typography.heading, color: colors.text },
  stepperValue: { ...typography.label, color: colors.text, minWidth: 70, textAlign: 'center' },
  pickCard: { marginBottom: spacing.sm, gap: 2 },
  pickHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickName: { ...typography.label, color: colors.text, flex: 1 },
  pickMeta: { ...typography.caption, color: colors.textFaint },
  doneDay: { marginBottom: spacing.sm },
  doneDayTitle: { ...typography.label, color: colors.text },
  link: { ...typography.label, color: colors.accent },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18, marginTop: spacing.sm },
});
