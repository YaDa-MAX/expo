import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import type { MovementAnimationId } from '@/domain/types';
import { getAnimation, type Point, type Pose } from '@/ui/animations';
import { colors, radius, spacing, typography } from '@/ui/theme';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPoint = (a: Point, b: Point, t: number): Point => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    head: lerpPoint(a.head, b.head, t),
    shoulder: lerpPoint(a.shoulder, b.shoulder, t),
    hip: lerpPoint(a.hip, b.hip, t),
    elbowL: lerpPoint(a.elbowL, b.elbowL, t),
    handL: lerpPoint(a.handL, b.handL, t),
    elbowR: lerpPoint(a.elbowR, b.elbowR, t),
    handR: lerpPoint(a.handR, b.handR, t),
    kneeL: lerpPoint(a.kneeL, b.kneeL, t),
    footL: lerpPoint(a.footL, b.footL, t),
    kneeR: lerpPoint(a.kneeR, b.kneeR, t),
    footR: lerpPoint(a.footR, b.footR, t),
  };
}

/** Smoothstep so the figure eases in and out instead of ticking mechanically. */
const ease = (t: number) => t * t * (3 - 2 * t);

interface Props {
  animation: MovementAnimationId;
  size?: number;
  color?: string;
  paused?: boolean;
  showCaption?: boolean;
}

/**
 * Animated stick figure of the current movement.
 *
 * The runner shows this before and during every set, so the athlete always sees
 * which movement is due without reading a description.
 */
export function MovementVisual({ animation, size = 200, color = colors.accent, paused, showCaption = true }: Props) {
  const spec = getAnimation(animation);
  const [pose, setPose] = useState<Pose>(spec.frames[0]);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    setPose(spec.frames[0]);
    if (paused || spec.frames.length < 2) return;

    const start = Date.now();
    const cycle = spec.frames.length * spec.frameMs;
    let lastRender = 0;

    const tick = () => {
      const elapsed = Date.now() - start;
      // ~30 fps is plenty for a twelve-element figure and keeps the CPU cool.
      if (elapsed - lastRender >= 33) {
        lastRender = elapsed;
        const position = (elapsed % cycle) / spec.frameMs;
        const index = Math.floor(position);
        const from = spec.frames[index % spec.frames.length];
        const to = spec.frames[(index + 1) % spec.frames.length];
        setPose(lerpPose(from, to, ease(position - index)));
      }
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [animation, paused, spec]);

  const limb = (from: Point, via: Point, to: Point) =>
    `M ${from[0]} ${from[1]} L ${via[0]} ${via[1]} L ${to[0]} ${to[1]}`;

  return (
    <View style={[styles.wrapper, { width: size }]}>
      <View style={[styles.stage, { height: size }]}>
        <Svg viewBox="0 0 100 122" width="100%" height="100%">
          <Line x1="2" y1="118" x2="98" y2="118" stroke={colors.border} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={pose.head[0]} cy={pose.head[1]} r={9} stroke={color} strokeWidth={3.5} fill="none" />
          <Line
            x1={pose.shoulder[0]}
            y1={pose.shoulder[1]}
            x2={pose.hip[0]}
            y2={pose.hip[1]}
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Path d={limb(pose.shoulder, pose.elbowR, pose.handR)} stroke={color} strokeOpacity={0.5} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={limb(pose.hip, pose.kneeR, pose.footR)} stroke={color} strokeOpacity={0.5} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={limb(pose.shoulder, pose.elbowL, pose.handL)} stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Path d={limb(pose.hip, pose.kneeL, pose.footL)} stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </View>
      {showCaption ? <Text style={styles.caption}>{spec.caption}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  stage: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  caption: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
});
