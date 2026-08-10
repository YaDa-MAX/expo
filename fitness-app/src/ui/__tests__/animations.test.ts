import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ALL_EXERCISES } from '@/content';
import { ANIMATIONS, cycleMs, getAnimation, samplePose } from '@/ui/animations';

/**
 * The list of movement ids lives in the domain types as a string union. Reading
 * it out of the source keeps this test honest: a new id there fails here until
 * it also has an animation.
 */
function declaredAnimationIds(): string[] {
  const source = readFileSync(join(__dirname, '../../domain/types.ts'), 'utf8');
  const union = source.match(/export type MovementAnimationId =([\s\S]*?);/);
  if (!union) throw new Error('MovementAnimationId not found in src/domain/types.ts');
  return Array.from(union[1].matchAll(/'([a-z_]+)'/g)).map((match) => match[1]);
}

describe('movement animations', () => {
  const declared = declaredAnimationIds();

  it('finds every declared movement id in the domain types', () => {
    expect(declared.length).toBeGreaterThan(20);
  });

  it('ships an animation for every declared movement id', () => {
    for (const id of declared) {
      expect({ id, animated: id in ANIMATIONS }).toEqual({ id, animated: true });
    }
  });

  it('has no animation without a declared movement id', () => {
    for (const id of Object.keys(ANIMATIONS)) {
      expect({ id, declared: declared.includes(id) }).toEqual({ id, declared: true });
    }
  });

  it('draws a real movement arc: at least six keyframes each', () => {
    for (const [id, animation] of Object.entries(ANIMATIONS)) {
      expect({ id, frames: animation.frames.length >= 6 }).toEqual({ id, frames: true });
    }
  });

  it('gives every keyframe its own positive duration', () => {
    for (const [id, animation] of Object.entries(ANIMATIONS)) {
      for (const [index, frame] of animation.frames.entries()) {
        expect({ id, index, ok: frame.ms > 0 && frame.ms <= 2000 }).toEqual({ id, index, ok: true });
      }
    }
  });

  it('varies the phase timing instead of running one constant frame rate', () => {
    // A ping-pong between two poses at a single frameMs is exactly what this
    // rebuild replaced — punches must be fast out and slower back.
    for (const id of ['jab', 'cross', 'hook', 'uppercut'] as const) {
      const durations = new Set(ANIMATIONS[id].frames.map((frame) => frame.ms));
      expect({ id, distinctDurations: durations.size > 1 }).toEqual({ id, distinctDurations: true });
    }
  });

  it('keeps every pose inside the drawing area', () => {
    for (const [id, animation] of Object.entries(ANIMATIONS)) {
      for (const [index, frame] of animation.frames.entries()) {
        const points = Object.values(frame.pose).filter(Array.isArray) as number[][];
        for (const [x, y] of points) {
          expect({ id, index, inside: x >= -4 && x <= 104 && y >= -4 && y <= 118 }).toEqual({
            id,
            index,
            inside: true,
          });
        }
      }
    }
  });

  it('animates every exercise in the catalog', () => {
    for (const exercise of ALL_EXERCISES) {
      expect({ id: exercise.id, animated: exercise.animation in ANIMATIONS }).toEqual({
        id: exercise.id,
        animated: true,
      });
    }
  });

  it('falls back to the generic movement for an unknown id', () => {
    expect(getAnimation('does_not_exist' as never)).toBe(ANIMATIONS.generic);
  });
});

describe('samplePose', () => {
  const jab = ANIMATIONS.jab;

  it('starts on the first keyframe', () => {
    expect(samplePose(jab, 0)).toEqual(jab.frames[0].pose);
  });

  it('loops seamlessly back to the start', () => {
    expect(samplePose(jab, cycleMs(jab))).toEqual(samplePose(jab, 0));
  });

  it('handles negative time without leaving the loop', () => {
    expect(samplePose(jab, -cycleMs(jab))).toEqual(samplePose(jab, 0));
  });

  it('reaches the next keyframe at the end of a frame', () => {
    const pose = samplePose(jab, jab.frames[0].ms - 0.0001);
    expect(pose.handL[0]).toBeCloseTo(jab.frames[1].pose.handL[0], 2);
  });

  it('moves the punching hand forward during the extension', () => {
    const total = cycleMs(jab);
    const samples = Array.from({ length: 40 }, (_, index) => samplePose(jab, (total * index) / 40).handL[0]);
    expect(Math.max(...samples)).toBeGreaterThan(80);
    expect(Math.min(...samples)).toBeLessThan(60);
  });

  it('never produces a value that is not a number', () => {
    for (const animation of Object.values(ANIMATIONS)) {
      const total = cycleMs(animation);
      for (let step = 0; step < 25; step += 1) {
        const pose = samplePose(animation, (total * step) / 25);
        for (const value of Object.values(pose)) {
          const numbers = Array.isArray(value) ? value : [value];
          for (const entry of numbers) expect(Number.isFinite(entry)).toBe(true);
        }
      }
    }
  });
});
