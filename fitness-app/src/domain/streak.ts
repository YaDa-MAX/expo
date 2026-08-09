import { addDays, daysBetween } from './dates';
import type { IsoDate } from './types';

export interface StreakInfo {
  current: number;
  longest: number;
  trainedToday: boolean;
  lastTrainingDate: IsoDate | null;
}

/**
 * A streak counts training days. Planned rest days bridge a gap without adding
 * to the count — recovery is part of the plan, not a failure. The current day
 * is a grace day: the streak only breaks once it is over.
 */
export function computeStreak(trainingDates: IsoDate[], restDates: IsoDate[], today: IsoDate): StreakInfo {
  const trained = new Set(trainingDates);
  const rest = new Set(restDates);

  if (trained.size === 0) {
    return { current: 0, longest: 0, trainedToday: false, lastTrainingDate: null };
  }

  const trainedToday = trained.has(today);
  let cursor = trainedToday || rest.has(today) ? today : addDays(today, -1);
  let current = 0;
  // Walk backwards until a day was neither trained nor a planned rest day.
  for (;;) {
    if (trained.has(cursor)) {
      current += 1;
    } else if (!rest.has(cursor)) {
      break;
    }
    cursor = addDays(cursor, -1);
  }

  const sorted = [...trained].sort();
  let longest = 0;
  let run = 0;
  let previous: IsoDate | null = null;
  for (const date of sorted) {
    if (previous && bridged(previous, date, rest)) {
      run += 1;
    } else {
      run = 1;
    }
    longest = Math.max(longest, run);
    previous = date;
  }

  return {
    current,
    longest: Math.max(longest, current),
    trainedToday,
    lastTrainingDate: sorted[sorted.length - 1] ?? null,
  };
}

/** True when every day between two training days was a planned rest day. */
function bridged(previous: IsoDate, next: IsoDate, rest: Set<IsoDate>): boolean {
  const gap = daysBetween(previous, next);
  if (gap <= 1) return true;
  for (let offset = 1; offset < gap; offset += 1) {
    if (!rest.has(addDays(previous, offset))) return false;
  }
  return true;
}
