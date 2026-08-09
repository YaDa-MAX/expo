import { daysBetween } from './dates';
import type { AdvanceRule, IsoDate, LoggedSet, WorkoutLog } from './types';

/** One heroic set must not paper over a failed one. */
const SET_COMPLIANCE_CAP = 1.5;
/** Below this the session counts as a clear failure for the regression rule. */
const FAILURE_THRESHOLD = 0.7;

/**
 * How much of the planned work was actually done, averaged over all sets.
 * `1` means every target was hit, above `1` means the targets were exceeded.
 */
export function computeCompliance(log: WorkoutLog): number {
  if (log.sets.length === 0) return 0;
  const total = log.sets.reduce((sum, set) => sum + setCompliance(set), 0);
  return total / log.sets.length;
}

function setCompliance(set: LoggedSet): number {
  if (set.skipped) return 0;
  const ratio = targetRatio(set);
  if (ratio === null) return 1; // freeform set — being there is the target
  return Math.min(ratio, SET_COMPLIANCE_CAP);
}

function targetRatio(set: LoggedSet): number | null {
  if (set.targetReps) return (set.reps ?? 0) / set.targetReps;
  if (set.targetSeconds) return (set.seconds ?? 0) / set.targetSeconds;
  if (set.targetDistanceM) return (set.distanceM ?? 0) / set.targetDistanceM;
  return null;
}

export type ProgressionAction = 'advance' | 'hold' | 'regress';

export interface ProgressionVerdict {
  action: ProgressionAction;
  /** Sessions on the current level that hit the target inside the window. */
  qualifyingSessions: number;
  sessionsUntilNextLevel: number;
  consecutiveFailures: number;
  reason: string;
}

export interface ProgressionInput {
  history: WorkoutLog[];
  rule: AdvanceRule;
  level: number;
  maxLevel: number;
  today: IsoDate;
}

/**
 * Decides whether the athlete skips to the next milestone. The rule is
 * deliberately conservative: only sessions of the *current* level inside the
 * rule's time window count, so a good week three months ago does not promote.
 */
export function evaluateProgression({
  history,
  rule,
  level,
  maxLevel,
  today,
}: ProgressionInput): ProgressionVerdict {
  const relevant = history
    .filter((log) => log.milestoneLevel === level)
    .filter((log) => {
      const age = daysBetween(log.date, today);
      return age >= 0 && age <= rule.withinDays;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const qualifyingSessions = relevant.filter((log) => computeCompliance(log) >= rule.minCompliance).length;
  const sessionsUntilNextLevel = Math.max(0, rule.qualifyingSessions - qualifyingSessions);

  let consecutiveFailures = 0;
  for (let index = relevant.length - 1; index >= 0; index -= 1) {
    if (computeCompliance(relevant[index]) < FAILURE_THRESHOLD) consecutiveFailures += 1;
    else break;
  }

  if (level >= maxLevel) {
    return {
      action: 'hold',
      qualifyingSessions,
      sessionsUntilNextLevel: 0,
      consecutiveFailures,
      reason: 'Du bist auf der höchsten Stufe dieses Plans. Halte das Niveau oder baue einen eigenen Plan darauf auf.',
    };
  }

  if (qualifyingSessions >= rule.qualifyingSessions) {
    return {
      action: 'advance',
      qualifyingSessions,
      sessionsUntilNextLevel: 0,
      consecutiveFailures,
      reason: `${qualifyingSessions} Einheiten in ${rule.withinDays} Tagen auf oder über Vorgabe — Zeit für den nächsten Meilenstein.`,
    };
  }

  if (level > 1 && consecutiveFailures >= rule.regressAfterFailures) {
    return {
      action: 'regress',
      qualifyingSessions,
      sessionsUntilNextLevel,
      consecutiveFailures,
      reason: `${consecutiveFailures} Einheiten deutlich unter Vorgabe. Eine Stufe zurück baut die Substanz wieder auf.`,
    };
  }

  return {
    action: 'hold',
    qualifyingSessions,
    sessionsUntilNextLevel,
    consecutiveFailures,
    reason: `Noch ${sessionsUntilNextLevel} Einheit(en) auf Vorgabe bis zum nächsten Meilenstein.`,
  };
}
