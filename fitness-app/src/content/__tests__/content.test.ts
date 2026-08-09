import { resolveExercise } from '@/domain/equipment';
import { ALL_EXERCISES, BUILT_IN_PROGRAMS, SPORTS, getExercise } from '..';

describe('exercise catalog', () => {
  it('has unique ids', () => {
    const ids = ALL_EXERCISES.map((exercise) => exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('distributes muscle shares that add up to one', () => {
    for (const exercise of ALL_EXERCISES) {
      const total = exercise.muscles.reduce((sum, load) => sum + load.share, 0);
      expect({ id: exercise.id, total: Math.round(total * 100) / 100 }).toEqual({ id: exercise.id, total: 1 });
    }
  });

  it('only references substitutes that exist', () => {
    for (const exercise of ALL_EXERCISES) {
      for (const substitute of exercise.substitutes ?? []) {
        expect({ id: exercise.id, substitute, exists: Boolean(getExercise(substitute)) }).toEqual({
          id: exercise.id,
          substitute,
          exists: true,
        });
      }
    }
  });

  it('gives every gear exercise a way to be trained without it', () => {
    for (const exercise of ALL_EXERCISES.filter((entry) => entry.equipment.length > 0)) {
      const resolution = resolveExercise(exercise.id, [], ALL_EXERCISES);
      expect({ id: exercise.id, unavailable: resolution.unavailable ?? false }).toEqual({
        id: exercise.id,
        unavailable: false,
      });
    }
  });
});

describe('built-in programs', () => {
  it('only plans exercises that exist', () => {
    for (const program of BUILT_IN_PROGRAMS) {
      for (const milestone of program.milestones) {
        for (const day of milestone.days) {
          for (const entry of day.entries) {
            expect({ program: program.id, exercise: entry.exerciseId, exists: Boolean(getExercise(entry.exerciseId)) }).toEqual(
              { program: program.id, exercise: entry.exerciseId, exists: true }
            );
          }
        }
      }
    }
  });

  it('is fully trainable without any equipment', () => {
    for (const program of BUILT_IN_PROGRAMS) {
      for (const milestone of program.milestones) {
        for (const day of milestone.days) {
          for (const entry of day.entries) {
            const resolution = resolveExercise(entry.exerciseId, [], ALL_EXERCISES);
            expect({ day: day.id, exercise: entry.exerciseId, ok: !resolution.unavailable }).toEqual({
              day: day.id,
              exercise: entry.exerciseId,
              ok: true,
            });
          }
        }
      }
    }
  });

  it('numbers milestones consecutively starting at one', () => {
    for (const program of BUILT_IN_PROGRAMS) {
      const levels = program.milestones.map((milestone) => milestone.level);
      expect(levels).toEqual(levels.map((_, index) => index + 1));
    }
  });

  it('plans at least one training day per milestone', () => {
    for (const program of BUILT_IN_PROGRAMS) {
      for (const milestone of program.milestones) {
        expect(milestone.days.filter((day) => !day.restDay).length).toBeGreaterThan(0);
      }
    }
  });

  it('requires more qualifying sessions the higher the milestone', () => {
    for (const program of BUILT_IN_PROGRAMS) {
      const required = program.milestones.map((milestone) => milestone.advance.qualifyingSessions);
      for (let index = 1; index < required.length; index += 1) {
        expect(required[index]).toBeGreaterThanOrEqual(required[index - 1]);
      }
    }
  });
});

describe('sport registry', () => {
  it('ships a program for every available sport', () => {
    for (const sport of SPORTS.filter((entry) => entry.available)) {
      expect(sport.programs.length).toBeGreaterThan(0);
    }
  });
});
