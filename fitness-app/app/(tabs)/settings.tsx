import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ALL_EQUIPMENT, EQUIPMENT_LABELS } from '@/domain/equipment';
import { GOAL_LABELS } from '@/domain/nutrition';
import type { EquipmentId, Goal } from '@/domain/types';
import { HEALTH_STATUS_MESSAGES, healthStatus, type HealthStatus } from '@/services/health';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card, Chip, SectionTitle } from '@/ui/components/primitives';
import { colors, radius, spacing, typography } from '@/ui/theme';

const GOALS: Goal[] = ['fatloss', 'maintain', 'muscle', 'performance'];

export default function SettingsScreen() {
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const resetEverything = useAppStore((state) => state.resetEverything);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    healthStatus().then(setHealth);
  }, []);

  const toggleEquipment = (id: EquipmentId) => {
    const owned = settings.equipment.includes(id);
    updateSettings({
      equipment: owned ? settings.equipment.filter((entry) => entry !== id) : [...settings.equipment, id],
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <SectionTitle>Athlet</SectionTitle>
      <Card>
        <Field
          label="Name"
          value={settings.name}
          placeholder="Wie sollen wir dich nennen?"
          onChange={(value) => updateSettings({ name: value })}
        />
        <NumberField
          label="Körpergewicht (kg)"
          value={settings.bodyweightKg}
          onChange={(value) => updateSettings({ bodyweightKg: value })}
        />
        <NumberField
          label="Größe (cm)"
          value={settings.heightCm}
          onChange={(value) => updateSettings({ heightCm: value })}
        />
        <NumberField label="Alter" value={settings.age} onChange={(value) => updateSettings({ age: value })} />
      </Card>

      <SectionTitle>Ziel</SectionTitle>
      <View style={styles.chips}>
        {GOALS.map((goal) => (
          <Chip
            key={goal}
            label={GOAL_LABELS[goal]}
            selected={settings.goal === goal}
            onPress={() => updateSettings({ goal })}
          />
        ))}
      </View>

      <SectionTitle>Ausrüstung</SectionTitle>
      <Card>
        <Text style={styles.hint}>
          Alles läuft ohne Ausrüstung. Was du hier auswählst, baut die App automatisch ein — fehlt ein Gerät, ersetzt
          sie die Übung durch eine Variante für dieselbe Hauptmuskulatur.
        </Text>
        <View style={styles.chips}>
          {ALL_EQUIPMENT.map((id) => (
            <Chip
              key={id}
              label={EQUIPMENT_LABELS[id]}
              selected={settings.equipment.includes(id)}
              onPress={() => toggleEquipment(id)}
            />
          ))}
        </View>
        {settings.equipment.length === 0 ? (
          <Text style={styles.hintAccent}>Kein Gerät ausgewählt — der Plan läuft komplett mit Körpergewicht.</Text>
        ) : null}
      </Card>

      <SectionTitle>Training</SectionTitle>
      <Card>
        <NumberField
          label="Vorbereitungszeit vor jeder Übung (s)"
          value={settings.prepareSeconds}
          onChange={(value) => updateSettings({ prepareSeconds: Math.max(0, value) })}
        />
        <NumberField
          label="Feste Pause statt Planvorgabe (s, 0 = Plan)"
          value={settings.restSecondsOverride ?? 0}
          onChange={(value) => updateSettings({ restSecondsOverride: value > 0 ? value : null })}
        />
        <Toggle
          label="Autopilot"
          hint="Sätze und Pausen laufen automatisch durch. Wiederholungen werden mit der Vorgabe vorbelegt und lassen sich in der Pause korrigieren."
          value={settings.autoAdvance}
          onChange={(value) => updateSettings({ autoAdvance: value })}
        />
        <Toggle
          label="Sprachansagen"
          hint="Sagt die nächste Übung an, damit das Handy in der Tasche bleiben kann."
          value={settings.voiceCues}
          onChange={(value) => updateSettings({ voiceCues: value })}
        />
        <Toggle
          label="Vibration"
          hint="Pulse in den letzten drei Sekunden und beim Wechsel."
          value={settings.haptics}
          onChange={(value) => updateSettings({ haptics: value })}
        />
      </Card>

      <SectionTitle>Apple Health</SectionTitle>
      <Card>
        <Toggle
          label="Trainings exportieren"
          hint="Schreibt abgeschlossene Einheiten als Workout mit Kalorien nach Apple Health."
          value={settings.healthExport}
          onChange={(value) => updateSettings({ healthExport: value })}
        />
        {health ? <Text style={styles.hint}>{HEALTH_STATUS_MESSAGES[health]}</Text> : null}
      </Card>

      <SectionTitle>Daten</SectionTitle>
      <Card>
        <Text style={styles.hint}>
          Alle Daten liegen ausschließlich auf diesem Gerät. Es gibt kein Konto und keine Übertragung an einen Server.
        </Text>
        <Button
          title="Alle Daten zurücksetzen"
          variant="danger"
          onPress={() =>
            Alert.alert('Wirklich zurücksetzen?', 'Trainings, Fortschritt und eigene Pläne werden gelöscht.', [
              { text: 'Abbrechen', style: 'cancel' },
              { text: 'Zurücksetzen', style: 'destructive', onPress: resetEverything },
            ])
          }
        />
      </Card>
    </ScrollView>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        onChangeText={onChange}
      />
    </View>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [text, setText] = useState(`${value}`);
  useEffect(() => setText(`${value}`), [value]);
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={text}
        keyboardType="number-pad"
        placeholderTextColor={colors.textFaint}
        onChangeText={setText}
        onEndEditing={() => {
          const parsed = Number.parseInt(text.replace(/[^0-9]/g, ''), 10);
          onChange(Number.isFinite(parsed) ? parsed : value);
        }}
      />
    </View>
  );
}

function Toggle({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggle}>
      <View style={styles.toggleText}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.surfaceHigh, true: colors.accent }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  field: { gap: 4, marginBottom: spacing.sm },
  fieldLabel: { ...typography.label, color: colors.text },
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
  toggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  toggleText: { flex: 1, gap: 2 },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 18 },
  hintAccent: { ...typography.caption, color: colors.prepare, marginTop: spacing.sm },
});
