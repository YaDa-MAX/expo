import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Rect } from 'react-native-svg';

import type { MuscleLoadMap } from '@/domain/muscles';
import type { MuscleId } from '@/domain/types';
import { colors, radius, spacing, typography } from '@/ui/theme';

type Shape =
  | { kind: 'rect'; x: number; y: number; width: number; height: number; rx?: number }
  | { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number };

/** Muscle plates of the front view, viewBox 0 0 100 200. */
const FRONT: Partial<Record<MuscleId, Shape[]>> = {
  neck: [{ kind: 'rect', x: 44, y: 26, width: 12, height: 8, rx: 3 }],
  front_delts: [
    { kind: 'ellipse', cx: 33, cy: 42, rx: 7, ry: 8 },
    { kind: 'ellipse', cx: 67, cy: 42, rx: 7, ry: 8 },
  ],
  side_delts: [
    { kind: 'ellipse', cx: 27, cy: 44, rx: 5, ry: 7 },
    { kind: 'ellipse', cx: 73, cy: 44, rx: 5, ry: 7 },
  ],
  chest: [
    { kind: 'rect', x: 38, y: 36, width: 11, height: 16, rx: 5 },
    { kind: 'rect', x: 51, y: 36, width: 11, height: 16, rx: 5 },
  ],
  biceps: [
    { kind: 'rect', x: 24, y: 52, width: 8, height: 18, rx: 4 },
    { kind: 'rect', x: 68, y: 52, width: 8, height: 18, rx: 4 },
  ],
  forearms: [
    { kind: 'rect', x: 21, y: 72, width: 8, height: 20, rx: 4 },
    { kind: 'rect', x: 71, y: 72, width: 8, height: 20, rx: 4 },
  ],
  abs: [{ kind: 'rect', x: 43, y: 55, width: 14, height: 26, rx: 4 }],
  obliques: [
    { kind: 'rect', x: 37, y: 57, width: 5, height: 22, rx: 2 },
    { kind: 'rect', x: 58, y: 57, width: 5, height: 22, rx: 2 },
  ],
  hip_flexors: [
    { kind: 'rect', x: 40, y: 83, width: 8, height: 9, rx: 3 },
    { kind: 'rect', x: 52, y: 83, width: 8, height: 9, rx: 3 },
  ],
  quads: [
    { kind: 'rect', x: 38, y: 94, width: 11, height: 34, rx: 5 },
    { kind: 'rect', x: 51, y: 94, width: 11, height: 34, rx: 5 },
  ],
  adductors: [
    { kind: 'rect', x: 46, y: 94, width: 4, height: 24, rx: 2 },
    { kind: 'rect', x: 50, y: 94, width: 4, height: 24, rx: 2 },
  ],
  calves: [
    { kind: 'rect', x: 39, y: 134, width: 10, height: 28, rx: 5 },
    { kind: 'rect', x: 51, y: 134, width: 10, height: 28, rx: 5 },
  ],
};

/** Muscle plates of the back view. */
const BACK: Partial<Record<MuscleId, Shape[]>> = {
  neck: [{ kind: 'rect', x: 44, y: 26, width: 12, height: 8, rx: 3 }],
  traps: [{ kind: 'rect', x: 38, y: 32, width: 24, height: 14, rx: 6 }],
  rear_delts: [
    { kind: 'ellipse', cx: 31, cy: 44, rx: 7, ry: 8 },
    { kind: 'ellipse', cx: 69, cy: 44, rx: 7, ry: 8 },
  ],
  upper_back: [{ kind: 'rect', x: 42, y: 46, width: 16, height: 12, rx: 4 }],
  lats: [
    { kind: 'rect', x: 33, y: 48, width: 10, height: 22, rx: 5 },
    { kind: 'rect', x: 57, y: 48, width: 10, height: 22, rx: 5 },
  ],
  triceps: [
    { kind: 'rect', x: 24, y: 52, width: 8, height: 18, rx: 4 },
    { kind: 'rect', x: 68, y: 52, width: 8, height: 18, rx: 4 },
  ],
  forearms: [
    { kind: 'rect', x: 21, y: 72, width: 8, height: 20, rx: 4 },
    { kind: 'rect', x: 71, y: 72, width: 8, height: 20, rx: 4 },
  ],
  lower_back: [{ kind: 'rect', x: 42, y: 60, width: 16, height: 20, rx: 4 }],
  glutes: [
    { kind: 'rect', x: 38, y: 82, width: 12, height: 14, rx: 6 },
    { kind: 'rect', x: 50, y: 82, width: 12, height: 14, rx: 6 },
  ],
  hamstrings: [
    { kind: 'rect', x: 38, y: 98, width: 11, height: 30, rx: 5 },
    { kind: 'rect', x: 51, y: 98, width: 11, height: 30, rx: 5 },
  ],
  calves: [
    { kind: 'rect', x: 39, y: 132, width: 10, height: 30, rx: 5 },
    { kind: 'rect', x: 51, y: 132, width: 10, height: 30, rx: 5 },
  ],
};

const hex = (value: string) => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
];

/** Cold (untrained) to hot (high volume). */
function heatColor(intensity: number, accent: string): string {
  const clamped = Math.max(0, Math.min(1, intensity));
  const [r1, g1, b1] = hex(colors.surfaceHigh);
  const [r2, g2, b2] = hex(accent);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * clamped);
  return `rgb(${mix(r1, r2)}, ${mix(g1, g2)}, ${mix(b1, b2)})`;
}

interface Props {
  load: MuscleLoadMap;
  /** Hard sets that count as "fully loaded" — everything above is capped. */
  scale?: number;
  accent?: string;
  height?: number;
}

/**
 * Front and back muscle map. Each muscle is painted by how much volume it got,
 * which makes gaps in the week visible at a glance.
 */
export function BodyMap({ load, scale = 12, accent = colors.accent, height = 220 }: Props) {
  const renderSide = (plates: Partial<Record<MuscleId, Shape[]>>, label: string) => (
    <View style={styles.side}>
      <Svg viewBox="0 0 100 175" width="100%" height={height}>
        <Circle cx={50} cy={16} r={11} fill={colors.surfaceHigh} />
        <Rect x={34} y={34} width={32} height={50} rx={12} fill={colors.surface} />
        <Rect x={38} y={80} width={24} height={16} rx={6} fill={colors.surface} />
        <Rect x={37} y={92} width={12} height={72} rx={6} fill={colors.surface} />
        <Rect x={51} y={92} width={12} height={72} rx={6} fill={colors.surface} />
        <Rect x={22} y={40} width={10} height={54} rx={5} fill={colors.surface} />
        <Rect x={68} y={40} width={10} height={54} rx={5} fill={colors.surface} />
        {Object.entries(plates).flatMap(([muscle, shapes]) =>
          (shapes ?? []).map((shape, index) => {
            const fill = heatColor((load[muscle as MuscleId] ?? 0) / scale, accent);
            const key = `${muscle}-${index}`;
            return shape.kind === 'rect' ? (
              <Rect
                key={key}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                rx={shape.rx ?? 3}
                fill={fill}
              />
            ) : (
              <Ellipse key={key} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} fill={fill} />
            );
          })
        )}
      </Svg>
      <Text style={styles.sideLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {renderSide(FRONT, 'Vorderseite')}
      {renderSide(BACK, 'Rückseite')}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  side: {
    flex: 1,
    alignItems: 'center',
  },
  sideLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
