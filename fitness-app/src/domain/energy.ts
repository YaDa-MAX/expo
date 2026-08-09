import type { Exercise, LoggedSet, WorkoutLog } from './types';

/** Rough tempo of one controlled repetition. */
export const SECONDS_PER_REP = 3;
/** Fallback pace when a distance set carries no time (≈ 10.8 km/h). */
export const METERS_PER_SECOND = 3;
/** MET value of standing/walking around between sets. */
const REST_MET = 1.5;

export type ExerciseLookup = (id: string) => Exercise | undefined;

/** Working time of a single set — logged if available, otherwise estimated. */
export function estimateSetSeconds(set: LoggedSet, exercise?: Exercise): number {
  if (set.skipped) return 0;
  if (set.seconds) return set.seconds;
  if (set.reps) return set.reps * SECONDS_PER_REP;
  if (set.distanceM) return Math.round(set.distanceM / METERS_PER_SECOND);
  if (exercise?.metric === 'time') return 0;
  return 0;
}

/**
 * Energy expenditure via the MET formula
 * `kcal/min = MET × 3.5 × kg / 200`, applied to the working time of every set
 * plus a low-intensity estimate for the rest time.
 */
export function estimateKcal(log: WorkoutLog, getExercise: ExerciseLookup, fallbackBodyweightKg: number): number {
  const kg = log.bodyweightKg ?? fallbackBodyweightKg;
  if (!kg) return 0;

  let kcal = 0;
  let countedActiveSeconds = 0;

  for (const set of log.sets) {
    const exercise = getExercise(set.exerciseId);
    if (!exercise) continue;
    const seconds = estimateSetSeconds(set, exercise);
    countedActiveSeconds += seconds;
    kcal += kcalPerMinute(exercise.met, kg) * (seconds / 60);
  }

  if (countedActiveSeconds > 0) {
    const restSeconds = Math.max(0, log.durationSeconds - log.activeSeconds);
    kcal += kcalPerMinute(REST_MET, kg) * (restSeconds / 60);
  }

  return Math.round(kcal);
}

export function kcalPerMinute(met: number, bodyweightKg: number): number {
  return (met * 3.5 * bodyweightKg) / 200;
}

/** Live estimate while a session is running, used by the workout runner. */
export function liveKcal(
  activeSecondsByExercise: Record<string, number>,
  getExercise: ExerciseLookup,
  bodyweightKg: number,
  restSeconds: number
): number {
  let kcal = kcalPerMinute(REST_MET, bodyweightKg) * (restSeconds / 60);
  for (const [id, seconds] of Object.entries(activeSecondsByExercise)) {
    const exercise = getExercise(id);
    if (!exercise) continue;
    kcal += kcalPerMinute(exercise.met, bodyweightKg) * (seconds / 60);
  }
  return Math.round(kcal);
}
