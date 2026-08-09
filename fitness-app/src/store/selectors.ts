import { useMemo } from 'react';

import { ALL_EXERCISES, BUILT_IN_PROGRAMS, getExercise, getProgram, getSport } from '@/content';
import { addDays, daysBetween, todayIso } from '@/domain/dates';
import { estimateKcal } from '@/domain/energy';
import { summarizeMuscleGrowth } from '@/domain/muscles';
import { computeCompliance, evaluateProgression } from '@/domain/progression';
import { buildTimeline, timelineDuration, workSteps } from '@/domain/session';
import { computeStreak } from '@/domain/streak';
import type { Milestone, PlanDay, Program, WorkoutLog } from '@/domain/types';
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

export { programProgress };
