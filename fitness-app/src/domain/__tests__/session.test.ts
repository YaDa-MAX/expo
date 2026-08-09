import { buildTimeline, timelineDuration } from '../session';
import type { AthleteSettings, Exercise, PlanDay } from '../types';

const pushup: Exercise = {
  id: 'pushup',
  sport: 'general',
  name: 'Liegestütz',
  summary: 'test',
  metric: 'reps',
  equipment: [],
  muscles: [{ muscle: 'chest', share: 1 }],
  met: 8,
  hypertrophyStimulus: 1,
  animation: 'pushup',
  cues: [],
};

const rope: Exercise = { ...pushup, id: 'rope', name: 'Seilspringen', metric: 'time', animation: 'jump_rope' };

const catalog = [pushup, rope];

const settings: AthleteSettings = {
  name: 'Test',
  bodyweightKg: 80,
  heightCm: 180,
  age: 30,
  goal: 'performance',
  equipment: [],
  restSecondsOverride: null,
  prepareSeconds: 10,
  autoAdvance: true,
  soundCues: true,
  voiceCues: true,
  haptics: true,
  healthExport: false,
};

const day: PlanDay = {
  id: 'day-1',
  title: 'Test-Einheit',
  focus: 'Test',
  entries: [
    {
      exerciseId: 'rope',
      sets: [
        { targetSeconds: 180, restSeconds: 60 },
        { targetSeconds: 180, restSeconds: 60 },
      ],
    },
    { exerciseId: 'pushup', sets: [{ targetReps: 12, restSeconds: 45 }] },
  ],
};

describe('buildTimeline', () => {
  it('shows the movement before the first set of every exercise', () => {
    const steps = buildTimeline(day, settings, catalog);
    const prepares = steps.filter((step) => step.kind === 'prepare');
    expect(prepares).toHaveLength(2);
    expect(prepares[0].exerciseId).toBe('rope');
    expect(prepares[0].seconds).toBe(10);
    expect(steps[0].kind).toBe('prepare');
  });

  it('emits work and rest steps in order', () => {
    const kinds = buildTimeline(day, settings, catalog).map((step) => step.kind);
    expect(kinds).toEqual(['prepare', 'work', 'rest', 'work', 'rest', 'prepare', 'work']);
  });

  it('never ends on a rest step', () => {
    const steps = buildTimeline(day, settings, catalog);
    expect(steps[steps.length - 1].kind).toBe('work');
  });

  it('carries the target of each set into its work step', () => {
    const steps = buildTimeline(day, settings, catalog);
    const work = steps.filter((step) => step.kind === 'work');
    expect(work[0].seconds).toBe(180);
    expect(work[2].targetReps).toBe(12);
    expect(work[2].seconds).toBeUndefined();
  });

  it('applies the athlete rest override to every rest step', () => {
    const steps = buildTimeline(day, { ...settings, restSecondsOverride: 20 }, catalog);
    steps.filter((step) => step.kind === 'rest').forEach((step) => expect(step.seconds).toBe(20));
  });

  it('substitutes exercises whose equipment is missing', () => {
    const bag: Exercise = { ...rope, id: 'bag', equipment: ['heavy_bag'], substitutes: ['rope'] };
    const steps = buildTimeline(
      { ...day, entries: [{ exerciseId: 'bag', sets: [{ targetSeconds: 60, restSeconds: 30 }] }] },
      settings,
      [...catalog, bag]
    );
    expect(steps[0].exerciseId).toBe('rope');
    expect(steps[0].substituted).toBe(true);
  });

  it('returns no steps for a rest day', () => {
    expect(buildTimeline({ ...day, restDay: true, entries: [] }, settings, catalog)).toEqual([]);
  });

  it('numbers the sets of an exercise for the runner headline', () => {
    const steps = buildTimeline(day, settings, catalog);
    const work = steps.filter((step) => step.kind === 'work');
    expect(work[0].setIndex).toBe(0);
    expect(work[1].setIndex).toBe(1);
    expect(work[1].setCount).toBe(2);
  });
});

describe('timelineDuration', () => {
  it('sums timed steps and estimates rep sets', () => {
    const steps = buildTimeline(day, settings, catalog);
    // 2x10s prepare + 2x180s work + 2x60s rest + 12 reps * 3s + 45s rest(dropped at end)
    expect(timelineDuration(steps)).toBe(10 + 180 + 60 + 180 + 60 + 10 + 36);
  });
});
