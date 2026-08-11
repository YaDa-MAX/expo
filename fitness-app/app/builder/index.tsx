import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ALL_EXERCISES, SPORTS, exercisesForSport, getExercise } from '@/content';
import { formatMinutes } from '@/domain/dates';
import { MUSCLE_LABELS, MUSCLE_REGIONS, REGION_LABELS } from '@/domain/muscles';
import { buildTimeline, timelineDuration } from '@/domain/session';
import type { MuscleRegion, PlanDay, PlanEntry, PlannedSet, Program, SportId } from '@/domain/types';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, EmptyState, SectionTitle, Stepper } from '@/ui/components/primitives';
import { colors, elevation, radius, spacing, typography } from '@/ui/theme';

/** Sensible starting values so a new entry is immediately trainable. */
function defaultSet(exerciseId: string): PlannedSet {
  const exercise = getExercise(exerciseId);
  if (exercise?.metric === 'time') return { targetSeconds: 60, restSeconds: 45 };
  if (exercise?.metric === 'distance') return { targetDistanceM: 1000, restSeconds: 120 };
  return { targetReps: 10, restSeconds: 60 };
}

const STAGES = ['Plan', 'Übungen', 'Speichern'] as const;

export default function BuilderScreen() {
  const insets = useSafeAreaInsets();
  const settings = useAppStore((state) => state.settings);
  const addCustomProgram = useAppStore((state) => state.addCustomProgram);
  const [name, setName] = useState('Mein Plan');
  const [sportId, setSportId] = useState<SportId>('boxing');
  const [days, setDays] = useState<PlanDay[]>([]);
  const [dayTitle, setDayTitle] = useState('Einheit 1');
  const [entries, setEntries] = useState<PlanEntry[]>([]);
  const [picking, setPicking] = useState(false);
  const [region, setRegion] = useState<MuscleRegion | null>(null);

  const pool = useMemo(() => exercisesForSport(sportId), [sportId]);
  const filtered = useMemo(
    () => (region ? pool.filter((exercise) => MUSCLE_REGIONS[exercise.muscles[0].muscle] === region) : pool),
    [pool, region]
  );
  const regions = useMemo(() => {
    const seen = new Set<MuscleRegion>();
    for (const exercise of pool) seen.add(MUSCLE_REGIONS[exercise.muscles[0].muscle]);
    return Array.from(seen);
  }, [pool]);

  /** Length of the unit currently being assembled, from the real timeline builder. */
  const draftMinutes = useMemo(() => {
    if (entries.length === 0) return 0;
    const day: PlanDay = { id: 'draft', title: dayTitle, focus: '', entries };
    return timelineDuration(buildTimeline(day, settings, ALL_EXERCISES));
  }, [entries, dayTitle, settings]);

  const stage = days.length + entries.length === 0 ? 1 : entries.length > 0 ? 2 : 3;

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
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
          <SectionTitle>Übung wählen</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            <Chip label="Alle" selected={region === null} onPress={() => setRegion(null)} />
            {regions.map((entry) => (
              <Chip
                key={entry}
                label={REGION_LABELS[entry]}
                selected={region === entry}
                onPress={() => setRegion(region === entry ? null : entry)}
              />
            ))}
          </ScrollView>

          <Text style={styles.hint}>
            {filtered.length} Übungen{region ? ` für ${REGION_LABELS[region]}` : ''}
          </Text>

          {filtered.map((exercise) => (
            <Pressable
              key={exercise.id}
              onPress={() => addExercise(exercise.id)}
              accessibilityRole="button"
              accessibilityLabel={`${exercise.name} zum Plan hinzufügen`}
              style={({ pressed }) => (pressed ? styles.pressed : null)}>
              <Card style={styles.pickCard}>
                <View style={styles.pickHeader}>
                  <View style={styles.pickTitleGroup}>
                    <Text style={styles.pickName} numberOfLines={1}>
                      {exercise.name}
                    </Text>
                    <Text style={styles.pickMeta} numberOfLines={1}>
                      {exercise.muscles
                        .slice(0, 3)
                        .map((load) => MUSCLE_LABELS[load.muscle])
                        .join(' · ')}
                    </Text>
                  </View>
                  <Ionicons name="add-circle" size={24} color={colors.accent} />
                </View>
                <View style={styles.badgeRow}>
                  <View style={[styles.badge, exercise.equipment.length === 0 && styles.badgeGood]}>
                    <Text style={[styles.badgeText, exercise.equipment.length === 0 && { color: colors.success }]}>
                      {exercise.equipment.length === 0 ? 'ohne Gerät' : 'braucht Ausrüstung'}
                    </Text>
                  </View>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {exercise.metric === 'time' ? 'Zeit' : exercise.metric === 'distance' ? 'Distanz' : 'Wiederholungen'}
                    </Text>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))}
        </ScrollView>

        <View style={[styles.dock, { paddingBottom: insets.bottom + spacing.sm }]}>
          <Button title="Fertig" onPress={() => setPicking(false)} style={styles.dockFull} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 108 + insets.bottom }]}>
        <StageBar stage={stage} />

        <SectionTitle>Plan</SectionTitle>
        <Card>
          <Text style={styles.fieldLabel}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            accessibilityLabel="Name des Plans"
            placeholderTextColor={colors.textFaint}
          />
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
                <View style={styles.doneDayRow}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <View style={styles.doneDayText}>
                    <Text style={styles.doneDayTitle}>{day.title}</Text>
                    <Text style={styles.pickMeta}>
                      {day.entries.length} {day.entries.length === 1 ? 'Übung' : 'Übungen'} ·{' '}
                      {day.entries.reduce((sum, entry) => sum + entry.sets.length, 0)} Sätze
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${day.title} wieder entfernen`}
                    hitSlop={10}
                    onPress={() => setDays((previous) => previous.filter((entry) => entry.id !== day.id))}>
                    <Ionicons name="close" size={20} color={colors.textFaint} />
                  </Pressable>
                </View>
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
            accessibilityLabel="Titel der Einheit"
            placeholderTextColor={colors.textFaint}
          />
          {entries.length > 0 ? (
            <Text style={styles.draftMeta}>
              {entries.length} {entries.length === 1 ? 'Übung' : 'Übungen'} ·{' '}
              {entries.reduce((sum, entry) => sum + entry.sets.length, 0)} Sätze · etwa {formatMinutes(draftMinutes)}
            </Text>
          ) : null}
        </Card>

        {entries.length === 0 ? (
          <Card style={styles.emptyCard}>
            <EmptyState
              title="Noch keine Übung in dieser Einheit"
              hint="Wähle Übungen aus dem Katalog — Sätze, Vorgabe und Pause stellst du danach je Übung ein."
            />
            <Button title="Übung hinzufügen" onPress={() => setPicking(true)} />
          </Card>
        ) : null}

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
                <View style={styles.entryTitleGroup}>
                  <Text style={styles.entryName} numberOfLines={1}>
                    {exercise?.name ?? entry.exerciseId}
                  </Text>
                  <Text style={styles.entrySummary}>
                    {entry.sets.length} × {target} · {set.restSeconds} s Pause
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${exercise?.name ?? entry.exerciseId} entfernen`}
                  hitSlop={10}
                  style={styles.removeButton}
                  onPress={() => setEntries((previous) => previous.filter((_, position) => position !== index))}>
                  <Ionicons name="close" size={20} color={colors.textFaint} />
                </Pressable>
              </View>

              <Stepper
                label="Sätze"
                value={`${entry.sets.length}`}
                atMinimum={entry.sets.length <= 1}
                onChange={(delta) => changeSetCount(index, delta)}
              />
              <Stepper label="Vorgabe" value={target} onChange={(delta) => changeTarget(index, delta)} />
              <Stepper
                label="Pause"
                value={`${set.restSeconds} s`}
                atMinimum={set.restSeconds <= 0}
                onChange={(delta) => changeRest(index, delta * 15)}
              />
            </Card>
          );
        })}

        {entries.length > 0 ? (
          <>
            <Button title="Weitere Übung hinzufügen" variant="secondary" onPress={() => setPicking(true)} />
            <Button title="Einheit abschließen und nächste anlegen" variant="secondary" onPress={finishDay} />
          </>
        ) : null}

        <Text style={styles.hint}>
          Der Plan bekommt automatisch einen Ruhetag und dieselbe Meilenstein-Logik wie die mitgelieferten Programme:
          sechs Einheiten auf Vorgabe innerhalb von 21 Tagen schlagen eine Steigerung vor.
        </Text>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: insets.bottom + spacing.sm }]}>
        <View style={styles.dockMeta}>
          <Text style={styles.dockMetaTitle} numberOfLines={1}>
            {name.trim() || 'Mein Plan'}
          </Text>
          <Text style={styles.dockMetaSub}>
            {days.length + (entries.length > 0 ? 1 : 0)} {days.length + (entries.length > 0 ? 1 : 0) === 1 ? 'Einheit' : 'Einheiten'}
            {draftMinutes > 0 ? ` · ${formatMinutes(draftMinutes)}` : ''}
          </Text>
        </View>
        <Button
          title="Plan speichern"
          onPress={savePlan}
          disabled={days.length === 0 && entries.length === 0}
          style={styles.dockPrimary}
        />
      </View>
    </View>
  );
}

/** Where you are in the three moves this screen asks for. */
function StageBar({ stage }: { stage: number }) {
  return (
    <View style={styles.stageBar} accessible accessibilityLabel={`Schritt ${stage} von 3: ${STAGES[stage - 1]}`}>
      {STAGES.map((label, index) => {
        const position = index + 1;
        const done = position < stage;
        const current = position === stage;
        return (
          <View key={label} style={styles.stage}>
            <View style={styles.stageHead}>
              <View
                style={[
                  styles.stageDot,
                  done && { backgroundColor: colors.success, borderColor: colors.success },
                  current && { borderColor: colors.accent, borderWidth: 2.5 },
                ]}>
                {done ? <Ionicons name="checkmark" size={11} color="#fff" /> : null}
              </View>
              {position < STAGES.length ? (
                <View style={[styles.stageLine, done && { backgroundColor: colors.success }]} />
              ) : null}
            </View>
            <Text style={[styles.stageLabel, current && { color: colors.text }]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  pressed: { opacity: 0.6 },
  stageBar: { flexDirection: 'row', marginBottom: spacing.xs },
  stage: { flex: 1, gap: 5 },
  stageHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stageDot: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageLine: { flex: 1, height: 2, borderRadius: 1, backgroundColor: colors.border },
  stageLabel: { ...typography.caption, color: colors.textFaint },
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
  draftMeta: { ...typography.caption, color: colors.textMuted, marginTop: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterRow: { gap: spacing.sm, paddingVertical: spacing.xs },
  emptyCard: { gap: spacing.sm },
  entryCard: { gap: spacing.xs, marginBottom: spacing.sm },
  entryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  entryTitleGroup: { flex: 1, gap: 1 },
  entryName: { ...typography.heading, color: colors.text },
  entrySummary: { ...typography.caption, color: colors.textMuted },
  removeButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  pickCard: { marginBottom: spacing.sm, gap: spacing.sm },
  pickHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  pickTitleGroup: { flex: 1, gap: 1 },
  pickName: { ...typography.label, fontSize: 15, color: colors.text },
  pickMeta: { ...typography.caption, color: colors.textFaint },
  badgeRow: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  badge: {
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeGood: { borderColor: colors.success },
  badgeText: { ...typography.caption, fontSize: 11, color: colors.textMuted },
  doneDay: { marginBottom: spacing.sm },
  doneDayRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  doneDayText: { flex: 1, gap: 1 },
  doneDayTitle: { ...typography.label, color: colors.text },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18, marginTop: spacing.sm },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...elevation.raised,
  },
  dockMeta: { flex: 1, gap: 1 },
  dockMetaTitle: { ...typography.label, color: colors.text },
  dockMetaSub: { ...typography.caption, color: colors.textMuted },
  dockPrimary: { minWidth: 150 },
  dockFull: { flex: 1 },
});
