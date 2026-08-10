import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/ui/theme';

export type MilestoneState = 'done' | 'current' | 'upcoming';

/**
 * Vertical rail with one node per milestone. Four equal cards say "here are four
 * things"; a path says "you are here, that is behind you, that is ahead".
 */
export function MilestoneStep({
  level,
  state,
  accent,
  first,
  last,
  children,
}: {
  level: number;
  state: MilestoneState;
  accent: string;
  first: boolean;
  last: boolean;
  children: ReactNode;
}) {
  const railAbove = first ? 'transparent' : state === 'upcoming' ? colors.border : accent;
  const railBelow = last ? 'transparent' : state === 'done' ? accent : colors.border;

  return (
    <View style={styles.row}>
      <View style={styles.rail} importantForAccessibility="no-hide-descendants">
        <View style={[styles.railSegment, { height: 22, backgroundColor: railAbove }]} />
        <View
          style={[
            styles.node,
            state === 'done' && { backgroundColor: accent, borderColor: accent },
            state === 'current' && { borderColor: accent, borderWidth: 3 },
          ]}>
          {state === 'done' ? (
            <Ionicons name="checkmark" size={15} color="#fff" />
          ) : (
            <Text style={[styles.nodeLabel, state === 'current' && { color: accent }]}>{level}</Text>
          )}
        </View>
        <View style={[styles.railSegment, styles.railFlex, { backgroundColor: railBelow }]} />
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}

const NODE = 30;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  rail: { width: NODE, alignItems: 'center' },
  railSegment: { width: 2, borderRadius: 1 },
  railFlex: { flex: 1, minHeight: spacing.sm },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeLabel: { ...typography.label, color: colors.textMuted },
  body: { flex: 1, paddingBottom: spacing.sm },
});
