import { effectiveSets, muscleLoadOfLogs, rateWeeklyVolume, summarizeMuscleGrowth } from '../muscles';
import type { Exercise, WorkoutLog } from '../types';

const pushup: Exercise = {
  id: 'pushup',
  sport: 'general',
  name: 'Liegestütz',
  summary: 'test',
  metric: 'reps',
  equipment: [],
  muscles: [
    { muscle: 'chest', share: 0.6 },
    { muscle: 'triceps', share: 0.4 },
  ],
  met: 8,
  hypertrophyStimulus: 1,
  animation: 'pushup',
  cues: [],
};

const shadow: Exercise = {
  ...pushup,
  id: 'shadow',
  metric: 'time',
  hypertrophyStimulus: 0.2,
  muscles: [{ muscle: 'side_delts', share: 1 }],
  animation: 'shadowbox',
};

const catalog = new Map([
  [pushup.id, pushup],
  [shadow.id, shadow],
]);
const getExercise = (id: string) => catalog.get(id);

function logWith(sets: WorkoutLog['sets'], date = '2026-08-01'): WorkoutLog {
  return {
    id: `l-${date}`,
    date,
    sportId: 'boxing',
    programId: 'p',
    milestoneLevel: 1,
    planDayId: 'd',
    title: 'T',
    sets,
    durationSeconds: 600,
    activeSeconds: 400,
    source: 'live',
  };
}

describe('effectiveSets', () => {
  it('counts a normal rep set as one hard set', () => {
    expect(effectiveSets({ exerciseId: 'pushup', reps: 12 }, pushup)).toBe(1);
  });

  it('scales down very short rep sets', () => {
    expect(effectiveSets({ exerciseId: 'pushup', reps: 2 }, pushup)).toBeCloseTo(0.4, 5);
  });

  it('weights the set by the hypertrophy stimulus of the exercise', () => {
    // 60s under tension = one hard set, but skill work only carries 20% stimulus
    expect(effectiveSets({ exerciseId: 'shadow', seconds: 60 }, shadow)).toBeCloseTo(0.2, 5);
  });

  it('converts time under tension into set equivalents', () => {
    expect(effectiveSets({ exerciseId: 'pushup', seconds: 90 }, pushup)).toBeCloseTo(1.5, 5);
  });

  it('is zero for skipped sets', () => {
    expect(effectiveSets({ exerciseId: 'pushup', reps: 12, skipped: true }, pushup)).toBe(0);
  });
});

describe('muscleLoadOfLogs', () => {
  it('distributes set volume over the involved muscles', () => {
    const load = muscleLoadOfLogs(
      [logWith([{ exerciseId: 'pushup', reps: 12 }, { exerciseId: 'pushup', reps: 12 }])],
      getExercise
    );
    expect(load.chest).toBeCloseTo(1.2, 5);
    expect(load.triceps).toBeCloseTo(0.8, 5);
  });

  it('accumulates across workouts', () => {
    const load = muscleLoadOfLogs(
      [logWith([{ exerciseId: 'pushup', reps: 12 }]), logWith([{ exerciseId: 'pushup', reps: 12 }], '2026-08-02')],
      getExercise
    );
    expect(load.chest).toBeCloseTo(1.2, 5);
  });
});

describe('rateWeeklyVolume', () => {
  it('classifies weekly hard sets per muscle', () => {
    expect(rateWeeklyVolume(0).level).toBe('untrained');
    expect(rateWeeklyVolume(3).level).toBe('low');
    expect(rateWeeklyVolume(8).level).toBe('maintenance');
    expect(rateWeeklyVolume(14).level).toBe('growth');
    expect(rateWeeklyVolume(26).level).toBe('overreaching');
  });

  it('reports a 0-100 score that peaks in the growth range', () => {
    expect(rateWeeklyVolume(14).score).toBeGreaterThan(rateWeeklyVolume(4).score);
    expect(rateWeeklyVolume(14).score).toBeLessThanOrEqual(100);
  });
});

describe('summarizeMuscleGrowth', () => {
  it('names the muscles that are below the growth threshold', () => {
    const summary = summarizeMuscleGrowth(
      [logWith([{ exerciseId: 'pushup', reps: 12 }])],
      getExercise,
      '2026-08-01'
    );
    expect(summary.neglected).toContain('lats');
    expect(summary.trained.map((entry) => entry.muscle)).toContain('chest');
  });

  it('only looks at the last seven days', () => {
    const summary = summarizeMuscleGrowth(
      [logWith([{ exerciseId: 'pushup', reps: 12 }], '2026-07-01')],
      getExercise,
      '2026-08-01'
    );
    expect(summary.totalHardSets).toBe(0);
  });
});
