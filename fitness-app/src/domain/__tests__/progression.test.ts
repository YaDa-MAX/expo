import { computeCompliance, evaluateProgression } from '../progression';
import type { AdvanceRule, WorkoutLog } from '../types';

const rule: AdvanceRule = {
  qualifyingSessions: 3,
  withinDays: 14,
  minCompliance: 1,
  regressAfterFailures: 3,
};

function log(date: string, compliance: 'hit' | 'miss' | 'over'): WorkoutLog {
  const reps = compliance === 'hit' ? 10 : compliance === 'over' ? 13 : 5;
  return {
    id: `log-${date}`,
    date,
    sportId: 'boxing',
    programId: 'boxing-foundation',
    milestoneLevel: 1,
    planDayId: 'day-1',
    title: 'Test',
    sets: [
      { exerciseId: 'pushup', reps, targetReps: 10 },
      { exerciseId: 'pushup', reps, targetReps: 10 },
    ],
    durationSeconds: 1200,
    activeSeconds: 600,
    source: 'live',
  };
}

describe('computeCompliance', () => {
  it('is 1 when every target is met exactly', () => {
    expect(computeCompliance(log('2026-08-01', 'hit'))).toBe(1);
  });

  it('rises above 1 when targets are exceeded', () => {
    expect(computeCompliance(log('2026-08-01', 'over'))).toBeCloseTo(1.3, 5);
  });

  it('counts skipped sets as zero', () => {
    const partial = log('2026-08-01', 'hit');
    partial.sets[1] = { ...partial.sets[1], skipped: true };
    expect(computeCompliance(partial)).toBe(0.5);
  });

  it('caps a single heroic set so it cannot mask a failed one', () => {
    const mixed = log('2026-08-01', 'hit');
    mixed.sets[0] = { exerciseId: 'pushup', reps: 100, targetReps: 10 };
    expect(computeCompliance(mixed)).toBeLessThanOrEqual(1.25);
  });

  it('rates time and distance sets against their own targets', () => {
    const timed: WorkoutLog = {
      ...log('2026-08-01', 'hit'),
      sets: [
        { exerciseId: 'plank', seconds: 60, targetSeconds: 45 },
        { exerciseId: 'run', distanceM: 800, targetDistanceM: 1000 },
      ],
    };
    // (60/45 + 800/1000) / 2
    expect(computeCompliance(timed)).toBeCloseTo((60 / 45 + 0.8) / 2, 5);
  });

  it('treats a set without any target as fulfilled', () => {
    const freeform: WorkoutLog = {
      ...log('2026-08-01', 'hit'),
      sets: [{ exerciseId: 'shadowbox', seconds: 180 }],
    };
    expect(computeCompliance(freeform)).toBe(1);
  });
});

describe('evaluateProgression', () => {
  it('advances after enough qualifying sessions inside the window', () => {
    const verdict = evaluateProgression({
      history: [log('2026-08-02', 'hit'), log('2026-08-04', 'over'), log('2026-08-06', 'hit')],
      rule,
      level: 1,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.action).toBe('advance');
    expect(verdict.qualifyingSessions).toBe(3);
  });

  it('holds while qualifying sessions are still missing', () => {
    const verdict = evaluateProgression({
      history: [log('2026-08-02', 'hit'), log('2026-08-04', 'miss')],
      rule,
      level: 1,
      maxLevel: 4,
      today: '2026-08-05',
    });
    expect(verdict.action).toBe('hold');
    expect(verdict.qualifyingSessions).toBe(1);
    expect(verdict.sessionsUntilNextLevel).toBe(2);
  });

  it('ignores sessions that fell out of the time window', () => {
    const verdict = evaluateProgression({
      history: [log('2026-07-01', 'hit'), log('2026-08-04', 'hit'), log('2026-08-06', 'hit')],
      rule,
      level: 1,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.action).toBe('hold');
    expect(verdict.qualifyingSessions).toBe(2);
  });

  it('only counts sessions of the current level', () => {
    const older = { ...log('2026-08-03', 'hit'), milestoneLevel: 0 };
    const verdict = evaluateProgression({
      history: [older, log('2026-08-04', 'hit'), log('2026-08-06', 'hit')],
      rule,
      level: 1,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.qualifyingSessions).toBe(2);
  });

  it('regresses after consecutive clear failures', () => {
    const failed = ['2026-08-02', '2026-08-04', '2026-08-06'].map((date) => ({
      ...log(date, 'miss' as const),
      milestoneLevel: 2,
    }));
    const verdict = evaluateProgression({
      history: failed,
      rule,
      level: 2,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.action).toBe('regress');
  });

  it('never regresses below the first level', () => {
    const verdict = evaluateProgression({
      history: [log('2026-08-02', 'miss'), log('2026-08-04', 'miss'), log('2026-08-06', 'miss')],
      rule,
      level: 1,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.action).toBe('hold');
  });

  it('holds at the highest milestone instead of advancing past it', () => {
    const verdict = evaluateProgression({
      history: [log('2026-08-02', 'over'), log('2026-08-04', 'over'), log('2026-08-06', 'over')],
      rule,
      level: 4,
      maxLevel: 4,
      today: '2026-08-07',
    });
    expect(verdict.action).toBe('hold');
    expect(verdict.reason).toMatch(/höchste/i);
  });
});
