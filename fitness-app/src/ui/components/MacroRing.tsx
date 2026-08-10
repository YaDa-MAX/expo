import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors, radius, spacing, typography } from '@/ui/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface MacroSlice {
  label: string;
  grams: number;
  kcal: number;
  color: string;
}

/**
 * The daily energy split as one ring instead of three unrelated bars: the eye
 * gets the proportion, the list next to it gets the grams.
 */
export function MacroRing({
  slices,
  total,
  caption,
  size = 132,
}: {
  slices: MacroSlice[];
  /** Daily calorie target — the number in the middle. */
  total: number;
  caption?: string;
  size?: number;
}) {
  const stroke = size * 0.13;
  const ringRadius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * ringRadius;
  const sum = slices.reduce((value, slice) => value + slice.kcal, 0) || 1;

  // Offsets are cumulative, so the slices sit next to each other on one ring.
  let cursor = 0;
  const arcs = slices.map((slice) => {
    const share = slice.kcal / sum;
    const arc = { slice, share, offset: cursor };
    cursor += share;
    return arc;
  });

  return (
    <View style={styles.wrapper}>
      <View
        style={{ width: size, height: size }}
        accessible
        accessibilityLabel={`Tagesziel ${total} Kalorien. ${slices
          .map((slice) => `${slice.label} ${slice.grams} Gramm`)
          .join(', ')}.`}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={ringRadius}
            stroke={colors.surfaceHigh}
            strokeWidth={stroke}
            fill="none"
          />
          {arcs.map((arc) => (
            <Arc
              key={arc.slice.label}
              size={size}
              radius={ringRadius}
              stroke={stroke}
              circumference={circumference}
              share={arc.share}
              offset={arc.offset}
              color={arc.slice.color}
            />
          ))}
        </Svg>
        <View style={styles.centre} pointerEvents="none">
          <Text style={styles.value} maxFontSizeMultiplier={1.3}>
            {total}
          </Text>
          <Text style={styles.unit}>kcal/Tag</Text>
        </View>
      </View>

      <View style={styles.legend}>
        {slices.map((slice) => (
          <View key={slice.label} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: slice.color }]} />
            <Text style={styles.rowLabel} numberOfLines={1}>
              {slice.label}
            </Text>
            <Text style={styles.rowValue}>{slice.grams} g</Text>
          </View>
        ))}
        {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      </View>
    </View>
  );
}

function Arc({
  size,
  radius: ringRadius,
  stroke,
  circumference,
  share,
  offset,
  color,
}: {
  size: number;
  radius: number;
  stroke: number;
  circumference: number;
  share: number;
  offset: number;
  color: string;
}) {
  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(0);

  useEffect(() => {
    grow.value = withTiming(share, { duration: reduceMotion ? 0 : 600 });
  }, [grow, share, reduceMotion]);

  // A 2 % gap keeps neighbouring slices readable without a separate divider.
  const props = useAnimatedProps(() => ({
    strokeDasharray: `${Math.max(0, circumference * grow.value - circumference * 0.012)} ${circumference}`,
  }));

  return (
    <AnimatedCircle
      animatedProps={props}
      cx={size / 2}
      cy={size / 2}
      r={ringRadius}
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="butt"
      fill="none"
      strokeDashoffset={-circumference * offset}
      transform={`rotate(-90 ${size / 2} ${size / 2})`}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  centre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  value: { ...typography.number, color: colors.text },
  unit: { ...typography.caption, color: colors.textMuted },
  legend: { flex: 1, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 9, height: 9, borderRadius: radius.pill },
  rowLabel: { ...typography.caption, color: colors.textMuted, flex: 1 },
  rowValue: { ...typography.label, color: colors.text },
  caption: { ...typography.caption, color: colors.textFaint, marginTop: 2 },
});
