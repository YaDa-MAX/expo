import { useMemo } from 'react';

import { ALL_EXERCISES, BUILT_IN_PROGRAMS, getExercise, getProgram, getSport } from '@/content';
import { addDays, daysBetween, startOfWeek, todayIso } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { effectiveSets, summarizeMuscleGrowth } from '@/domain/muscles';
import { computeCompliance, evaluateProgression } from '@/domain/progression';
import { buildTimeline, timelineDuration, workSteps } from '@/domain/session';
import { computeStreak } from '@/domain/streak';
import type { Milestone, MuscleId, PlanDay, Program, WorkoutLog } from '@/domain/types';
import { programProgress, useAppStore } from './useAppStore';

export function useAllPrograms(): Program[] {
  const custom = useAppStore((state) => state.customPrograms);
  return useMemo(() => [...BUILT_IN_PROGRAMS, ...custom], [custom]);
}

export interface ActivePlan {
  program: Program;
  milestone: Milestone;
  day: PlanDay;
  level: number;
  maxLevel: number;
  dayIndex: number;
  sportName: string;
  sportIcon: string;
  accent: string;
}

/** Program, milestone and the day that is due next. */
export function useActivePlan(): ActivePlan | null {
  const activeProgramId = useAppStore((state) => state.activeProgramId);
  const custom = useAppStore((state) => state.customPrograms);
  const progress = useAppStore((state) => state.progress);

  return useMemo(() => {
    const program = getProgram(activeProgramId, custom) ?? BUILT_IN_PROGRAMS[0];
    const entry = progress[program.id] ?? { level: 1, dayIndex: 0 };
    const milestone =
      program.milestones.find((item) => item.level === entry.level) ?? program.milestones[0];
    const dayIndex = milestone.days.length ? entry.dayIndex % milestone.days.length : 0;
    const day = milestone.days[dayIndex];
    const sport = getSport(program.sportId);

    if (!day) return null;

    return {
      program,
      milestone,
      day,
      level: milestone.level,
      maxLevel: program.milestones.length,
      dayIndex,
      sportName: sport?.name ?? program.sportId,
      sportIcon: sport?.icon ?? '🏋️',
      accent: sport?.accent ?? '#E5484D',
    };
  }, [activeProgramId, custom, progress]);
}

/** The runnable timeline of today's plan day, with substitutions applied. */
export function useTodayTimeline() {
  const plan = useActivePlan();
  const settings = useAppStore((state) => state.settings);

  return useMemo(() => {
    if (!plan) return { steps: [], seconds: 0, setCount: 0 };
    const steps = buildTimeline(plan.day, settings, ALL_EXERCISES);
    return { steps, seconds: timelineDuration(steps), setCount: workSteps(steps).length };
  }, [plan, settings]);
}

export function useStreak() {
  const logs = useAppStore((state) => state.logs);
  const restDays = useAppStore((state) => state.restDays);
  return useMemo(
    () => computeStreak(logs.map((log) => log.date), restDays, todayIso()),
    [logs, restDays]
  );
}

export interface WeekStats {
  sessions: number;
  kcal: number;
  activeSeconds: number;
  hardSets: number;
  muscleScore: number;
  /** kcal per day averaged over the trailing week — feeds the nutrition targets. */
  averageDailyKcal: number;
}

export function useWeekStats(): WeekStats {
  const logs = useAppStore((state) => state.logs);
  const bodyweight = useAppStore((state) => state.settings.bodyweightKg);

  return useMemo(() => {
    const today = todayIso();
    const week = logs.filter((log) => {
      const age = daysBetween(log.date, today);
      return age >= 0 && age <= 6;
    });
    const kcal = week.reduce((sum, log) => sum + estimateKcal(log, getExercise, bodyweight), 0);
    const growth = summarizeMuscleGrowth(logs, getExercise, today);

    return {
      sessions: week.length,
      kcal,
      activeSeconds: week.reduce((sum, log) => sum + log.activeSeconds, 0),
      hardSets: growth.totalHardSets,
      muscleScore: growth.score,
      averageDailyKcal: Math.round(kcal / 7),
    };
  }, [logs, bodyweight]);
}

export function useMuscleSummary() {
  const logs = useAppStore((state) => state.logs);
  return useMemo(() => summarizeMuscleGrowth(logs, getExercise, todayIso()), [logs]);
}

export interface MuscleContribution {
  exerciseId: string;
  name: string;
  sets: number;
}

/**
 * Which exercises put load on which muscle over the trailing week — the answer
 * to "why is my back red?" when a muscle is tapped on the body map.
 */
export function useMuscleContributions(): Partial<Record<MuscleId, MuscleContribution[]>> {
  const logs = useAppStore((state) => state.logs);

  return useMemo(() => {
    const today = todayIso();
    const byMuscle: Partial<Record<MuscleId, Map<string, MuscleContribution>>> = {};

    for (const log of logs) {
      const age = daysBetween(log.date, today);
      if (age < 0 || age > 6) continue;
      for (const set of log.sets) {
        const exercise = getExercise(set.exerciseId);
        if (!exercise) continue;
        const sets = effectiveSets(set, exercise);
        if (sets <= 0) continue;
        for (const { muscle, share } of exercise.muscles) {
          const bucket = (byMuscle[muscle] ??= new Map());
          const entry = bucket.get(exercise.id) ?? { exerciseId: exercise.id, name: exercise.name, sets: 0 };
          entry.sets += sets * share;
          bucket.set(exercise.id, entry);
        }
      }
    }

    const result: Partial<Record<MuscleId, MuscleContribution[]>> = {};
    for (const [muscle, bucket] of Object.entries(byMuscle)) {
      result[muscle as MuscleId] = Array.from(bucket!.values()).sort((a, b) => b.sets - a.sets);
    }
    return result;
  }, [logs]);
}

/** How close the athlete is to the next milestone, for the plan screen. */
export function useProgressionStatus() {
  const plan = useActivePlan();
  const logs = useAppStore((state) => state.logs);

  return useMemo(() => {
    if (!plan) return null;
    const history = logs.filter((log) => log.programId === plan.program.id);
    const verdict = evaluateProgression({
      history,
      rule: plan.milestone.advance,
      level: plan.level,
      maxLevel: plan.maxLevel,
      today: todayIso(),
    });
    const recent = history
      .filter((log) => log.milestoneLevel === plan.level)
      .slice(-5)
      .map((log) => ({ date: log.date, compliance: computeCompliance(log) }));
    return { verdict, recent };
  }, [plan, logs]);
}

export function useLogs(): WorkoutLog[] {
  const logs = useAppStore((state) => state.logs);
  return useMemo(() => [...logs].sort((a, b) => b.date.localeCompare(a.date)), [logs]);
}

/** Calendar grid data for the tracking screen: last `days` days. */
export function useActivityCalendar(days = 35) {
  const logs = useAppStore((state) => state.logs);
  const restDays = useAppStore((state) => state.restDays);

  return useMemo(() => {
    const today = todayIso();
    const byDate = new Map<string, WorkoutLog[]>();
    for (const log of logs) {
      byDate.set(log.date, [...(byDate.get(log.date) ?? []), log]);
    }
    return Array.from({ length: days }, (_, index) => {
      const date = addDays(today, index - days + 1);
      const entries = byDate.get(date) ?? [];
      return {
        date,
        sessions: entries.length,
        rest: restDays.includes(date),
        intensity: entries.reduce((sum, log) => sum + log.activeSeconds, 0),
      };
    });
  }, [logs, restDays, days]);
}

export interface RhythmDay {
  date: string;
  sessions: number;
  rest: boolean;
  isToday: boolean;
  isFuture: boolean;
}

/** Monday to Sunday of the current week — the "where am I" strip on Today. */
export function useWeekRhythm(): RhythmDay[] {
  const logs = useAppStore((state) => state.logs);
  const restDays = useAppStore((state) => state.restDays);

  return useMemo(() => {
    const today = todayIso();
    const monday = startOfWeek(today);
    const sessions = new Map<string, number>();
    for (const log of logs) sessions.set(log.date, (sessions.get(log.date) ?? 0) + 1);

    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(monday, index);
      return {
        date,
        sessions: sessions.get(date) ?? 0,
        rest: restDays.includes(date),
        isToday: date === today,
        isFuture: date > today,
      };
    });
  }, [logs, restDays]);
}

export interface TrendWeek {
  /** Monday of the week. */
  start: string;
  sessions: number;
  activeSeconds: number;
  kcal: number;
}

/** Week-by-week totals for the history chart, oldest week first. */
export function useWeeklyTrend(weeks = 8): TrendWeek[] {
  const logs = useAppStore((state) => state.logs);
  const bodyweight = useAppStore((state) => state.settings.bodyweightKg);

  return useMemo(() => {
    const thisWeek = startOfWeek(todayIso());
    const buckets = Array.from({ length: weeks }, (_, index) => ({
      start: addDays(thisWeek, (index - weeks + 1) * 7),
      sessions: 0,
      activeSeconds: 0,
      kcal: 0,
    }));

    for (const log of logs) {
      const start = startOfWeek(log.date);
      const bucket = buckets.find((entry) => entry.start === start);
      if (!bucket) continue;
      bucket.sessions += 1;
      bucket.activeSeconds += log.activeSeconds;
      bucket.kcal += estimateKcal(log, getExercise, bodyweight);
    }

    return buckets;
  }, [logs, bodyweight, weeks]);
}

export { programProgress };
