import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { stepSeconds, type TimelineStep } from '@/domain/session';
import type { AthleteSettings, LoggedSet } from '@/domain/types';
import { coach } from '@/services/coach';

export interface StepResult {
  reps?: number;
  seconds?: number;
  distanceM?: number;
  skipped?: boolean;
}

interface Options {
  steps: TimelineStep[];
  settings: AthleteSettings;
}

export interface RunnerState {
  step: TimelineStep | null;
  nextStep: TimelineStep | null;
  index: number;
  total: number;
  /** Planned length of the current step; `null` while a rep set waits for a tap. */
  plannedSeconds: number | null;
  /** Seconds left on the current step; `null` while a rep set waits for a tap. */
  remaining: number | null;
  /** Seconds spent on the current step so far. */
  spent: number;
  running: boolean;
  finished: boolean;
  elapsedSeconds: number;
  activeSeconds: number;
  results: Record<string, StepResult>;
  lastWorkStep: TimelineStep | null;
  toggleRun: () => void;
  completeStep: () => void;
  skipStep: () => void;
  previousStep: () => void;
  addTime: (seconds: number) => void;
  adjustReps: (stepId: string, delta: number) => void;
  setResult: (stepId: string, result: StepResult) => void;
  collectSets: () => LoggedSet[];
}

/**
 * Drives a session: counts every step down, records what was done and moves on
 * by itself. Timed steps auto-advance; rep sets do too when the athlete enabled
 * the autopilot, with the target pre-filled so it can be corrected during the
 * following rest.
 */
export function useSessionRunner({ steps, settings }: Options): RunnerState {
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const [spent, setSpent] = useState(0);
  const [elapsedSeconds, setElapsed] = useState(0);
  const [activeSeconds, setActive] = useState(0);
  const [results, setResults] = useState<Record<string, StepResult>>({});

  const step = steps[index] ?? null;
  const nextStep = steps[index + 1] ?? null;
  const lastCue = useRef<number | null>(null);

  /** Planned length of the current step, or `null` for a manual rep set. */
  const plannedSeconds = useMemo(() => {
    if (!step) return null;
    if (step.seconds) return step.seconds;
    if (step.kind === 'work' && (step.targetReps || step.targetDistanceM)) {
      return settings.autoAdvance ? stepSeconds(step) : null;
    }
    return null;
  }, [step, settings.autoAdvance]);

  const remaining = plannedSeconds === null ? null : Math.max(0, plannedSeconds - spent);

  const recordCurrent = useCallback(
    (stepToRecord: TimelineStep, seconds: number, skipped = false) => {
      if (stepToRecord.kind !== 'work') return;
      setResults((previous) => {
        if (previous[stepToRecord.id] && !skipped) return previous;
        return {
          ...previous,
          [stepToRecord.id]: {
            reps: stepToRecord.targetReps,
            distanceM: stepToRecord.targetDistanceM,
            seconds: Math.round(seconds) || stepToRecord.seconds,
            skipped,
          },
        };
      });
    },
    []
  );

  const goTo = useCallback(
    (nextIndex: number) => {
      setSpent(0);
      lastCue.current = null;
      if (nextIndex >= steps.length) {
        setFinished(true);
        setRunning(false);
        coach.finish(settings);
        return;
      }
      setIndex(Math.max(0, nextIndex));
    },
    [steps.length, settings]
  );

  const completeStep = useCallback(() => {
    if (!step) return;
    recordCurrent(step, spent);
    goTo(index + 1);
  }, [step, spent, index, goTo, recordCurrent]);

  const skipStep = useCallback(() => {
    if (!step) return;
    recordCurrent(step, spent, true);
    goTo(index + 1);
  }, [step, spent, index, goTo, recordCurrent]);

  const previousStep = useCallback(() => goTo(index - 1), [goTo, index]);

  // The one-second heartbeat of the session.
  useEffect(() => {
    if (!running || finished) return;
    const timer = setInterval(() => {
      setSpent((value) => value + 1);
      setElapsed((value) => value + 1);
      if (step?.kind === 'work') setActive((value) => value + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running, finished, step?.kind]);

  // Countdown cues and automatic hand-over to the next step.
  useEffect(() => {
    if (!step || !running || remaining === null) return;
    if (remaining <= 3 && remaining > 0 && lastCue.current !== remaining) {
      lastCue.current = remaining;
      coach.tick(settings);
    }
    if (remaining === 0) {
      coach.transition(settings);
      completeStep();
    }
  }, [remaining, step, running, settings, completeStep]);

  // Announce every new step so the phone can stay in a pocket.
  useEffect(() => {
    if (!step || finished) return;
    const spoken =
      step.kind === 'rest'
        ? `Pause. Danach ${nextStep?.exerciseName ?? 'Ende'}`
        : step.kind === 'prepare'
          ? `Gleich ${step.exerciseName}`
          : step.targetReps
            ? `${step.exerciseName}, ${step.targetReps} Wiederholungen`
            : step.exerciseName;
    coach.speak(spoken, settings);
  }, [step?.id, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleRun = useCallback(() => {
    setRunning((value) => {
      if (value) coach.stopSpeaking();
      return !value;
    });
  }, []);

  const addTime = useCallback((seconds: number) => setSpent((value) => Math.max(0, value - seconds)), []);

  const adjustReps = useCallback((stepId: string, delta: number) => {
    setResults((previous) => {
      const current = previous[stepId] ?? {};
      const reps = Math.max(0, (current.reps ?? 0) + delta);
      return { ...previous, [stepId]: { ...current, reps, skipped: false } };
    });
  }, []);

  const setResult = useCallback((stepId: string, result: StepResult) => {
    setResults((previous) => ({ ...previous, [stepId]: { ...previous[stepId], ...result } }));
  }, []);

  const lastWorkStep = useMemo(() => {
    for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
      if (steps[cursor].kind === 'work') return steps[cursor];
    }
    return null;
  }, [steps, index]);

  const collectSets = useCallback((): LoggedSet[] => {
    return steps
      .filter((entry) => entry.kind === 'work')
      .map((entry) => {
        const result = results[entry.id];
        return {
          exerciseId: entry.exerciseId,
          reps: result?.reps,
          seconds: result?.seconds,
          distanceM: result?.distanceM,
          targetReps: entry.targetReps,
          targetSeconds: entry.seconds,
          targetDistanceM: entry.targetDistanceM,
          skipped: result ? result.skipped : true,
        };
      });
  }, [steps, results]);

  return {
    step,
    nextStep,
    index,
    total: steps.length,
    plannedSeconds,
    remaining,
    spent,
    running,
    finished,
    elapsedSeconds,
    activeSeconds,
    results,
    lastWorkStep,
    toggleRun,
    completeStep,
    skipStep,
    previousStep,
    addTime,
    adjustReps,
    setResult,
    collectSets,
  };
}
