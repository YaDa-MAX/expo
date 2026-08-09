import { METERS_PER_SECOND, SECONDS_PER_REP } from './energy';
import { resolveExercise } from './equipment';
import type { AthleteSettings, Exercise, MovementAnimationId, PlanDay } from './types';

export type StepKind = 'prepare' | 'work' | 'rest';

/**
 * One entry of the autoplay timeline. The runner walks this list from top to
 * bottom: it counts a step down, announces the next one and moves on, so a whole
 * session plays through the phone without touching the screen.
 */
export interface TimelineStep {
  id: string;
  kind: StepKind;
  exerciseId: string;
  exerciseName: string;
  animation: MovementAnimationId;
  /** Countdown length. `undefined` on rep sets — those wait for the athlete. */
  seconds?: number;
  targetReps?: number;
  targetDistanceM?: number;
  setIndex: number;
  setCount: number;
  entryIndex: number;
  substituted?: boolean;
  substitutionNote?: string;
  cues: string[];
  /** Spoken/displayed headline, e.g. "Satz 2 von 3 · Liegestütz". */
  label: string;
}

/**
 * Turns a plan day into the runnable timeline.
 *
 * Every exercise starts with a `prepare` step that shows the movement, so the
 * athlete always sees what is coming before the clock starts. Exercises whose
 * equipment is missing are swapped for a trainable alternative here — the plan
 * itself stays untouched.
 */
export function buildTimeline(day: PlanDay, settings: AthleteSettings, catalog: Exercise[]): TimelineStep[] {
  if (day.restDay) return [];

  const steps: TimelineStep[] = [];
  const entries = day.entries
    .map((entry, entryIndex) => ({ entry, entryIndex, resolved: resolveExercise(entry.exerciseId, settings.equipment, catalog) }))
    .filter((item) => item.resolved.exercise && !item.resolved.unavailable);

  entries.forEach(({ entry, entryIndex, resolved }, position) => {
    const exercise = resolved.exercise!;
    const setCount = entry.sets.length;
    const base = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      animation: exercise.animation,
      entryIndex,
      setCount,
      substituted: resolved.substituted,
      substitutionNote: resolved.substituted ? resolved.reason : undefined,
      cues: exercise.cues,
    };

    if (settings.prepareSeconds > 0) {
      steps.push({
        ...base,
        id: `${day.id}-${entryIndex}-prepare`,
        kind: 'prepare',
        seconds: settings.prepareSeconds,
        setIndex: 0,
        label: `Gleich: ${exercise.name}`,
      });
    }

    entry.sets.forEach((set, setIndex) => {
      steps.push({
        ...base,
        id: `${day.id}-${entryIndex}-${setIndex}-work`,
        kind: 'work',
        seconds: set.targetSeconds,
        targetReps: set.targetReps,
        targetDistanceM: set.targetDistanceM,
        setIndex,
        label: setCount > 1 ? `Satz ${setIndex + 1} von ${setCount} · ${exercise.name}` : exercise.name,
      });

      const isLastStepOfSession = position === entries.length - 1 && setIndex === setCount - 1;
      if (isLastStepOfSession) return;

      const restSeconds = settings.restSecondsOverride ?? set.restSeconds;
      if (restSeconds > 0) {
        steps.push({
          ...base,
          id: `${day.id}-${entryIndex}-${setIndex}-rest`,
          kind: 'rest',
          seconds: restSeconds,
          setIndex,
          label: 'Pause',
        });
      }
    });
  });

  return steps;
}

/** Estimated wall-clock length of a timeline, rep sets included. */
export function timelineDuration(steps: TimelineStep[]): number {
  return steps.reduce((total, step) => total + stepSeconds(step), 0);
}

export function stepSeconds(step: TimelineStep): number {
  if (step.seconds) return step.seconds;
  if (step.targetReps) return step.targetReps * SECONDS_PER_REP;
  if (step.targetDistanceM) return Math.round(step.targetDistanceM / METERS_PER_SECOND);
  return 0;
}

/** Work steps only — the runner uses this for "Satz 3 von 12". */
export function workSteps(steps: TimelineStep[]): TimelineStep[] {
  return steps.filter((step) => step.kind === 'work');
}
