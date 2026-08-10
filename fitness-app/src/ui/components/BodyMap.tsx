import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { MUSCLE_LABELS, OPTIMAL_WEEKLY_SETS, VOLUME_LEVEL_LABELS, rateWeeklyVolume, type MuscleLoadMap } from '@/domain/muscles';
import type { MuscleId } from '@/domain/types';
import type { MuscleContribution } from '@/store/selectors';
import { colors, elevation, radius, spacing, typography } from '@/ui/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Side = 'front' | 'back';

/**
 * The silhouette sits a step above the card so the body reads as a body, and
 * the muscle plates start below it so an untrained group looks like a gap.
 */
const BODY_FILL = '#252D36';
const MUSCLE_FILL = '#1C232B';

/**
 * Hand-drawn anatomy in a 100×220 box, symmetric around x = 50. Only the left
 * half is described; `mirror` paints the same path flipped, so a muscle stays a
 * single tappable unit.
 */
const BODY = {
  torso:
    'M42 32 C33 33 26 37 22 45 C19 51 19 58 22 65 C25 76 28 86 32 96 ' +
    'C31 104 30 110 30 118 C33 124 41 127 50 127 C59 127 67 124 70 118 ' +
    'C70 110 69 104 68 96 C72 86 75 76 78 65 C81 58 81 51 78 45 C74 37 67 33 58 32 Z',
  neck: 'M43 28 L57 28 L58 36 L42 36 Z',
  arm:
    'M22 44 C16 49 14 57 16 66 C17 75 18 84 19 91 C17 99 15 110 13 120 ' +
    'C12 127 14 134 18 135 C22 136 24 131 24 125 C25 115 26 104 27 95 ' +
    'C28 86 29 73 31 63 C32 54 29 47 25 44 Z',
  leg:
    'M31 120 C30 132 31 146 33 158 C34 167 35 172 36 178 C35 189 35 199 36 208 ' +
    'C36 213 40 215 43 213 C46 211 46 207 45 200 C45 189 46 183 46 176 ' +
    'C47 165 48 156 48 146 C48 135 49 128 49 120 Z',
};

const FRONT: Partial<Record<MuscleId, string>> = {
  traps: 'M43 33 C36 35 29 38 24 44 C31 45 37 46 43 47 C45 43 45 37 44 34 Z',
  neck: 'M44 30 C44 33 44 35 45 37 L50 37 L50 30 Z',
  side_delts: 'M22 44 C16 49 14 56 16 63 C18 63 20 61 21 58 C19 52 19 47 23 45 Z',
  front_delts: 'M24 44 C20 48 19 55 21 61 C26 60 30 57 32 52 C31 48 28 45 24 44 Z',
  chest: 'M46 46 C38 46 32 49 30 54 C29 60 32 66 36 70 C40 72 45 71 47 68 L47 47 Z',
  biceps: 'M18 65 C16 72 16 80 18 87 C21 89 24 87 25 84 C25 76 24 70 23 65 Z',
  forearms: 'M17 91 C15 99 14 110 13 120 C14 125 18 126 21 123 C22 112 23 101 24 93 Z',
  abs: 'M42 73 C42 85 42 97 44 107 L50 107 L50 73 Z',
  obliques: 'M33 74 C32 84 33 94 36 102 L41 105 C40 95 40 85 41 74 Z',
  hip_flexors: 'M41 108 C41 114 43 119 46 122 L50 122 L50 108 Z',
  quads: 'M33 122 C32 134 34 148 37 160 C40 164 44 163 46 159 C47 146 48 133 48 122 Z',
  adductors: 'M44 122 C43 132 43 142 45 150 L49 150 L49 122 Z',
  calves: 'M37 179 C35 187 35 197 37 205 C40 207 43 206 44 203 C45 195 45 186 44 179 Z',
};

const BACK: Partial<Record<MuscleId, string>> = {
  neck: 'M44 30 C44 33 44 35 45 37 L50 37 L50 30 Z',
  traps: 'M44 33 C37 35 29 39 24 45 C32 48 39 52 44 58 L50 58 L50 33 Z',
  rear_delts: 'M24 44 C19 48 18 55 20 62 C25 61 30 57 32 52 C31 48 28 45 24 44 Z',
  upper_back: 'M42 59 C41 65 41 70 43 76 L50 76 L50 59 Z',
  lats: 'M43 58 C36 60 30 66 29 74 C29 82 33 90 40 96 L46 92 C44 82 43 70 43 58 Z',
  triceps: 'M18 65 C16 72 16 80 18 87 C21 89 24 87 25 84 C25 76 24 70 23 65 Z',
  forearms: 'M17 91 C15 99 14 110 13 120 C14 125 18 126 21 123 C22 112 23 101 24 93 Z',
  lower_back: 'M42 92 C41 100 42 108 44 114 L50 114 L50 92 Z',
  glutes: 'M33 106 C30 112 30 122 34 128 C39 131 46 129 48 124 L48 108 Z',
  hamstrings: 'M34 130 C33 142 35 154 38 164 C41 167 45 166 47 162 C48 150 48 138 48 130 Z',
  calves: 'M37 179 C35 187 35 197 37 205 C40 207 43 206 44 203 C45 195 45 186 44 179 Z',
};

/** Muscles that exist only once and must not be mirrored. */
const SINGLE: MuscleId[] = ['abs', 'lower_back', 'upper_back', 'traps', 'neck'];

const MIRROR = 'translate(100, 0) scale(-1, 1)';

interface Props {
  load: MuscleLoadMap;
  /** Weekly hard sets that count as fully loaded; everything above is capped. */
  scale?: number;
  accent?: string;
  contributions?: Partial<Record<MuscleId, MuscleContribution[]>>;
  height?: number;
}

/**
 * Front and back muscle map. Each muscle is painted by how much volume it got
 * this week, which makes gaps visible at a glance — and tapping one explains
 * where that volume came from.
 */
export function BodyMap({
  load,
  scale = OPTIMAL_WEEKLY_SETS,
  accent = colors.accent,
  contributions,
  height = 324,
}: Props) {
  const [side, setSide] = useState<Side>('front');
  const [selected, setSelected] = useState<MuscleId | null>(null);
  const reduceMotion = useReducedMotion();

  const turn = useSharedValue(0);
  useEffect(() => {
    turn.value = withTiming(side === 'front' ? 0 : 1, { duration: reduceMotion ? 0 : 380 });
  }, [side, turn, reduceMotion]);

  const frontStyle = useAnimatedStyle(() => ({
    opacity: 1 - turn.value,
    transform: [{ scaleX: 1 - turn.value * 0.12 }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: turn.value,
    transform: [{ scaleX: 0.88 + turn.value * 0.12 }],
  }));

  const plates = side === 'front' ? FRONT : BACK;
  const detail = selected
    ? { muscle: selected, sets: load[selected] ?? 0, rating: rateWeeklyVolume(load[selected] ?? 0) }
    : null;

  const renderSide = (source: Partial<Record<MuscleId, string>>) => (
    <Svg viewBox="0 0 100 220" width="100%" height={height}>
      <Ellipse cx={50} cy={18} rx={11} ry={13} fill={BODY_FILL} />
      <Path d={BODY.neck} fill={BODY_FILL} />
      <Path d={BODY.torso} fill={BODY_FILL} />
      <Path d={BODY.arm} fill={BODY_FILL} />
      <Path d={BODY.arm} transform={MIRROR} fill={BODY_FILL} />
      <Path d={BODY.leg} fill={BODY_FILL} />
      <Path d={BODY.leg} transform={MIRROR} fill={BODY_FILL} />

      {Object.entries(source).map(([muscle, d]) => (
        <Muscle
          key={muscle}
          d={d as string}
          intensity={Math.max(0, Math.min(1, (load[muscle as MuscleId] ?? 0) / scale))}
          accent={accent}
          mirrored={!SINGLE.includes(muscle as MuscleId)}
          selected={selected === muscle}
          onPress={() => setSelected((current) => (current === muscle ? null : (muscle as MuscleId)))}
        />
      ))}
    </Svg>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.toggle}>
        {(['front', 'back'] as const).map((option) => (
          <Pressable
            key={option}
            onPress={() => setSide(option)}
            accessibilityRole="button"
            accessibilityState={{ selected: side === option }}
            style={[styles.toggleButton, side === option && styles.toggleButtonActive]}>
            <Text style={[styles.toggleText, side === option && styles.toggleTextActive]}>
              {option === 'front' ? 'Vorderseite' : 'Rückseite'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View
        style={[styles.stage, { height }]}
        accessible
        accessibilityLabel={`Körperkarte ${side === 'front' ? 'Vorderseite' : 'Rückseite'}. ${describeLoad(load, scale)}`}>
        <Animated.View style={[styles.layer, frontStyle]} pointerEvents={side === 'front' ? 'auto' : 'none'}>
          {renderSide(FRONT)}
        </Animated.View>
        <Animated.View style={[styles.layer, backStyle]} pointerEvents={side === 'back' ? 'auto' : 'none'}>
          {renderSide(BACK)}
        </Animated.View>
      </View>

      <Legend accent={accent} scale={scale} />

      {detail ? (
        <View style={styles.detail}>
          <View style={styles.detailHead}>
            <Text style={styles.detailTitle}>{MUSCLE_LABELS[detail.muscle]}</Text>
            <Text style={[styles.detailValue, { color: accent }]}>
              {detail.sets.toFixed(1)} harte Sätze
            </Text>
          </View>
          <Text style={styles.detailRating}>
            {VOLUME_LEVEL_LABELS[detail.rating.level]} · {detail.rating.advice}
          </Text>
          {(contributions?.[detail.muscle] ?? []).slice(0, 4).map((entry) => (
            <View key={entry.exerciseId} style={styles.detailRow}>
              <Text style={styles.detailRowName} numberOfLines={1}>
                {entry.name}
              </Text>
              <Text style={styles.detailRowValue}>{entry.sets.toFixed(1)}</Text>
            </View>
          ))}
          {(contributions?.[detail.muscle] ?? []).length === 0 ? (
            <Text style={styles.detailRowName}>Diese Woche keine Übung für diesen Muskel.</Text>
          ) : null}
        </View>
      ) : (
        <Text style={styles.hint}>
          {Object.keys(plates).length} Muskelgruppen — antippen zeigt Volumen und Übungen der Woche.
        </Text>
      )}
    </View>
  );
}

/** Spoken summary of the map — the paths themselves are not screen-reader material. */
function describeLoad(load: MuscleLoadMap, scale: number): string {
  const ranked = (Object.entries(load) as [MuscleId, number][])
    .filter(([, sets]) => sets > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  if (ranked.length === 0) return 'Diese Woche noch kein Volumen erfasst.';
  const top = ranked.map(([muscle, sets]) => `${MUSCLE_LABELS[muscle]} ${sets.toFixed(1)}`).join(', ');
  return `Am meisten belastet: ${top} von ${scale} Sätzen pro Woche.`;
}

/** One muscle group: a dark base plate with the heat colour fading in over it. */
function Muscle({
  d,
  intensity,
  accent,
  mirrored,
  selected,
  onPress,
}: {
  d: string;
  intensity: number;
  accent: string;
  mirrored: boolean;
  selected: boolean;
  onPress: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const heat = useSharedValue(intensity);

  useEffect(() => {
    // Volume changes glide in — a jump would read as a rendering glitch.
    heat.value = withTiming(intensity, { duration: reduceMotion ? 0 : 650 });
  }, [heat, intensity, reduceMotion]);

  const props = useAnimatedProps(() => ({ fillOpacity: heat.value }));

  const stroke = selected ? colors.text : 'none';

  return (
    <G onPress={onPress}>
      <Path d={d} fill={MUSCLE_FILL} stroke={stroke} strokeWidth={selected ? 1.4 : 0} />
      <AnimatedPath d={d} fill={accent} animatedProps={props} />
      {mirrored ? (
        <>
          <Path d={d} transform={MIRROR} fill={MUSCLE_FILL} stroke={stroke} strokeWidth={selected ? 1.4 : 0} />
          <AnimatedPath d={d} transform={MIRROR} fill={accent} animatedProps={props} />
        </>
      ) : null}
    </G>
  );
}

/** The scale is no longer a magic number — it is drawn and named. */
function Legend({ accent, scale }: { accent: string; scale: number }) {
  const steps = [0, 0.25, 0.5, 0.75, 1];
  return (
    <View style={styles.legend}>
      <Text style={styles.legendText}>0</Text>
      <View style={styles.legendBar}>
        {steps.map((step) => (
          <View key={step} style={[styles.legendCell, { backgroundColor: accent, opacity: Math.max(0.08, step) }]} />
        ))}
      </View>
      <Text style={styles.legendText}>{scale}+ Sätze/Woche</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    ...elevation.card,
  },
  toggle: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.pill,
    padding: 3,
    gap: 3,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  toggleButtonActive: { backgroundColor: colors.background },
  toggleText: { ...typography.label, color: colors.textMuted },
  toggleTextActive: { color: colors.text },
  stage: { width: '100%' },
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendBar: { flex: 1, flexDirection: 'row', gap: 2 },
  legendCell: { flex: 1, height: 8, borderRadius: 2 },
  legendText: { ...typography.caption, color: colors.textMuted },
  hint: { ...typography.caption, color: colors.textFaint, lineHeight: 17 },
  detail: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  detailHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.sm },
  detailTitle: { ...typography.heading, color: colors.text, flexShrink: 1 },
  detailValue: { ...typography.label },
  detailRating: { ...typography.caption, color: colors.textMuted, lineHeight: 17, marginBottom: 2 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  detailRowName: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  detailRowValue: { ...typography.caption, color: colors.text },
});
