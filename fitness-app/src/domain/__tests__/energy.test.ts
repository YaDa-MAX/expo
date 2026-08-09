import { estimateKcal, estimateSetSeconds } from '../energy';
import type { Exercise, WorkoutLog } from '../types';

const pushup: Exercise = {
  id: 'pushup',
  sport: 'general',
  name: 'Liegestütz',
  summary: 'test',
  metric: 'reps',
  equipment: [],
  muscles: [
    { muscle: 'chest', share: 0.5 },
    { muscle: 'triceps', share: 0.3 },
    { muscle: 'abs', share: 0.2 },
  ],
  met: 8,
  hypertrophyStimulus: 0.9,
  animation: 'pushup',
  cues: [],
};

const rope: Exercise = { ...pushup, id: 'rope', metric: 'time', met: 12, animation: 'jump_rope' };

const catalog = new Map<string, Exercise>([
  [pushup.id, pushup],
  [rope.id, rope],
]);
const getExercise = (id: string) => catalog.get(id);

function makeLog(partial: Partial<WorkoutLog>): WorkoutLog {
  return {
    id: 'l1',
    date: '2026-08-01',
    sportId: 'boxing',
    programId: 'p',
    milestoneLevel: 1,
    planDayId: 'd',
    title: 'T',
    sets: [],
    durationSeconds: 0,
    activeSeconds: 0,
    source: 'live',
    ...partial,
  };
}

describe('estimateSetSeconds', () => {
  it('uses the logged time for timed sets', () => {
    expect(estimateSetSeconds({ exerciseId: 'rope', seconds: 180 }, rope)).toBe(180);
  });

  it('derives a duration from the rep count for rep sets', () => {
    expect(estimateSetSeconds({ exerciseId: 'pushup', reps: 20 }, pushup)).toBe(60);
  });

  it('is zero for skipped sets', () => {
    expect(estimateSetSeconds({ exerciseId: 'pushup', reps: 20, skipped: true }, pushup)).toBe(0);
  });
});

describe('estimateKcal', () => {
  it('applies the MET formula to the working time', () => {
    const log = makeLog({
      sets: [{ exerciseId: 'rope', seconds: 600 }],
      activeSeconds: 600,
      durationSeconds: 600,
      bodyweightKg: 80,
    });
    // 12 MET * 3.5 * 80kg / 200 = 16.8 kcal/min * 10 min
    expect(estimateKcal(log, getExercise, 80)).toBeCloseTo(168, 0);
  });

  it('adds a low-intensity estimate for the rest time', () => {
    const log = makeLog({
      sets: [{ exerciseId: 'rope', seconds: 600 }],
      activeSeconds: 600,
      durationSeconds: 1200, // 10 min rest on top
      bodyweightKg: 80,
    });
    // + 1.5 MET * 3.5 * 80 / 200 = 2.1 kcal/min * 10 min = 21
    expect(estimateKcal(log, getExercise, 80)).toBeCloseTo(189, 0);
  });

  it('falls back to the passed bodyweight when the log has none', () => {
    const log = makeLog({ sets: [{ exerciseId: 'rope', seconds: 600 }], activeSeconds: 600, durationSeconds: 600 });
    expect(estimateKcal(log, getExercise, 100)).toBeGreaterThan(estimateKcal(log, getExercise, 60));
  });

  it('ignores unknown exercises instead of throwing', () => {
    const log = makeLog({ sets: [{ exerciseId: 'nope', seconds: 600 }], activeSeconds: 600, durationSeconds: 600 });
    expect(estimateKcal(log, getExercise, 80)).toBe(0);
  });
});
