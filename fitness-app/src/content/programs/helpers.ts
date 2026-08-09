import type { PlanEntry, PlannedSet } from '@/domain/types';

/** `count` timed sets of `seconds` with `rest` seconds in between. */
export function timeSets(count: number, seconds: number, rest: number): PlannedSet[] {
  return Array.from({ length: count }, () => ({ targetSeconds: seconds, restSeconds: rest }));
}

export function repSets(count: number, reps: number, rest: number): PlannedSet[] {
  return Array.from({ length: count }, () => ({ targetReps: reps, restSeconds: rest }));
}

export function distanceSets(count: number, meters: number, rest: number): PlannedSet[] {
  return Array.from({ length: count }, () => ({ targetDistanceM: meters, restSeconds: rest }));
}

export function entry(exerciseId: string, sets: PlannedSet[], note?: string): PlanEntry {
  return { exerciseId, sets, note };
}
