import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Chip } from './components';
import { radius, space, useTheme } from './theme';
import type { AttributeValue, FieldDef } from '../domain/types';

interface Props {
  field: FieldDef;
  value: AttributeValue | undefined;
  onChange(value: AttributeValue | undefined): void;
}

/** Renders one attribute of a category as the right kind of control. */
export function FieldInput({ field, value, onChange }: Props) {
  const theme = useTheme();

  const inputStyle = {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 15,
  };

  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
        <Text style={{ color: theme.text, fontSize: 14, fontWeight: '600' }}>{field.label}</Text>
        {field.unit ? (
          <Text style={{ color: theme.muted, fontSize: 12 }}>in {field.unit}</Text>
        ) : null}
        {field.required ? (
          <Text style={{ color: theme.tone.bad.fg, fontSize: 12 }}>Pflicht</Text>
        ) : null}
      </View>

      {field.type === 'boolean' ? (
        <Switch value={value === true} onValueChange={onChange} />
      ) : field.type === 'select' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {(field.options ?? []).map((option) => (
            <Chip
              key={option}
              label={option}
              active={value === option}
              onPress={() => onChange(value === option ? undefined : option)}
            />
          ))}
        </View>
      ) : field.type === 'multiselect' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {(field.options ?? []).map((option) => {
            const selected = Array.isArray(value) ? (value as string[]) : [];
            const active = selected.includes(option);
            return (
              <Chip
                key={option}
                label={option}
                active={active}
                onPress={() =>
                  onChange(
                    active ? selected.filter((entry) => entry !== option) : [...selected, option],
                  )
                }
              />
            );
          })}
        </View>
      ) : (
        <TextInput
          style={inputStyle}
          placeholder={field.help ?? ''}
          placeholderTextColor={theme.muted}
          keyboardType={field.type === 'number' ? 'decimal-pad' : 'default'}
          defaultValue={formatForInput(value)}
          onChangeText={(text) => onChange(parseInput(field, text))}
        />
      )}

      {field.help && field.type !== 'text' && field.type !== 'number' ? (
        <Text style={{ color: theme.muted, fontSize: 12 }}>{field.help}</Text>
      ) : null}
    </View>
  );
}

function formatForInput(value: AttributeValue | undefined): string {
  if (value === undefined) return '';
  if (Array.isArray(value)) return value.join(', ');
  return String(value);
}

function parseInput(field: FieldDef, text: string): AttributeValue | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;

  if (field.type === 'number') {
    const parsed = Number(trimmed.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : undefined;
  }
  if (field.type === 'numberlist') {
    const parsed = trimmed
      .split(/[,;\s]+/)
      .map((entry) => Number(entry.replace(',', '.')))
      .filter(Number.isFinite);
    return parsed.length ? parsed : undefined;
  }
  return trimmed;
}
