import { daysBetween } from './dates';
import type { ExerciseLookup } from './energy';
import type { Exercise, IsoDate, LoggedSet, MuscleId, MuscleRegion, WorkoutLog } from './types';

export const ALL_MUSCLES: MuscleId[] = [
  'neck',
  'chest',
  'front_delts',
  'side_delts',
  'rear_delts',
  'biceps',
  'triceps',
  'forearms',
  'lats',
  'traps',
  'upper_back',
  'lower_back',
  'abs',
  'obliques',
  'glutes',
  'quads',
  'hamstrings',
  'adductors',
  'calves',
  'hip_flexors',
];

export const MUSCLE_LABELS: Record<MuscleId, string> = {
  neck: 'Nacken',
  chest: 'Brust',
  front_delts: 'Vordere Schulter',
  side_delts: 'Seitliche Schulter',
  rear_delts: 'Hintere Schulter',
  biceps: 'Bizeps',
  triceps: 'Trizeps',
  forearms: 'Unterarme',
  lats: 'Latissimus',
  traps: 'Trapez',
  upper_back: 'Oberer Rücken',
  lower_back: 'Unterer Rücken',
  abs: 'Bauch',
  obliques: 'Seitliche Bauchmuskeln',
  glutes: 'Gesäß',
  quads: 'Quadrizeps',
  hamstrings: 'Beinbeuger',
  adductors: 'Adduktoren',
  calves: 'Waden',
  hip_flexors: 'Hüftbeuger',
};

export const MUSCLE_REGIONS: Record<MuscleId, MuscleRegion> = {
  neck: 'shoulders',
  chest: 'chest',
  front_delts: 'shoulders',
  side_delts: 'shoulders',
  rear_delts: 'shoulders',
  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',
  lats: 'back',
  traps: 'back',
  upper_back: 'back',
  lower_back: 'back',
  abs: 'core',
  obliques: 'core',
  glutes: 'legs',
  quads: 'legs',
  hamstrings: 'legs',
  adductors: 'legs',
  calves: 'legs',
  hip_flexors: 'core',
};

export const REGION_LABELS: Record<MuscleRegion, string> = {
  arms: 'Arme',
  shoulders: 'Schultern',
  chest: 'Brust',
  back: 'Rücken',
  core: 'Rumpf',
  legs: 'Beine',
};

/** Seconds under tension that equal one hard set. */
const SECONDS_PER_HARD_SET = 60;
/** Below this rep count a set only counts partially. */
const MIN_PRODUCTIVE_REPS = 5;
/** Weekly hard sets per muscle that we treat as the sweet spot for growth. */
export const OPTIMAL_WEEKLY_SETS = 16;

/**
 * How much growth stimulus one logged set delivers, expressed in "hard sets".
 * Skill work (shadowboxing, technique drills) has a low stimulus factor, so ten
 * minutes of it never look like a hypertrophy session.
 */
export function effectiveSets(set: LoggedSet, exercise: Exercise): number {
  if (set.skipped) return 0;
  let volume = 0;
  if (set.reps) {
    volume = Math.min(1, set.reps / MIN_PRODUCTIVE_REPS);
  } else if (set.seconds) {
    volume = Math.min(3, set.seconds / SECONDS_PER_HARD_SET);
  }
  return volume * exercise.hypertrophyStimulus;
}

export type MuscleLoadMap = Record<MuscleId, number>;

export function emptyMuscleLoad(): MuscleLoadMap {
  return ALL_MUSCLES.reduce((map, muscle) => {
    map[muscle] = 0;
    return map;
  }, {} as MuscleLoadMap);
}

/** Hard sets per muscle across the given workouts. */
export function muscleLoadOfLogs(logs: WorkoutLog[], getExercise: ExerciseLookup): MuscleLoadMap {
  const load = emptyMuscleLoad();
  for (const log of logs) {
    for (const set of log.sets) {
      const exercise = getExercise(set.exerciseId);
      if (!exercise) continue;
      const sets = effectiveSets(set, exercise);
      for (const { muscle, share } of exercise.muscles) {
        load[muscle] += sets * share;
      }
    }
  }
  return load;
}

export type VolumeLevel = 'untrained' | 'low' | 'maintenance' | 'growth' | 'overreaching';

export interface VolumeRating {
  level: VolumeLevel;
  score: number;
  advice: string;
}

/** Classifies weekly hard sets for one muscle. */
export function rateWeeklyVolume(weeklySets: number): VolumeRating {
  const score = weeklySets <= OPTIMAL_WEEKLY_SETS
    ? Math.round((weeklySets / OPTIMAL_WEEKLY_SETS) * 100)
    : Math.max(60, Math.round(100 - (weeklySets - OPTIMAL_WEEKLY_SETS) * 3));

  if (weeklySets <= 0) return { level: 'untrained', score: 0, advice: 'Diese Woche noch nicht belastet.' };
  if (weeklySets < 6) return { level: 'low', score, advice: 'Reizschwelle noch nicht erreicht — mehr Sätze einplanen.' };
  if (weeklySets < 12) return { level: 'maintenance', score, advice: 'Erhält die Substanz, baut aber kaum auf.' };
  if (weeklySets < 22) return { level: 'growth', score, advice: 'Im Aufbaubereich. Genau so weiter.' };
  return { level: 'overreaching', score, advice: 'Sehr hohes Volumen — Regeneration im Auge behalten.' };
}

export const VOLUME_LEVEL_LABELS: Record<VolumeLevel, string> = {
  untrained: 'unbelastet',
  low: 'zu wenig',
  maintenance: 'Erhalt',
  growth: 'Aufbau',
  overreaching: 'sehr hoch',
};

export interface MuscleGrowthEntry {
  muscle: MuscleId;
  sets: number;
  rating: VolumeRating;
}

export interface MuscleGrowthSummary {
  /** Hard sets per muscle over the trailing seven days. */
  byMuscle: MuscleLoadMap;
  trained: MuscleGrowthEntry[];
  /** Muscles that stayed below the growth threshold this week. */
  neglected: MuscleId[];
  totalHardSets: number;
  /** 0–100 rating of the week's muscle-building stimulus. */
  score: number;
}

const WEEK_WINDOW_DAYS = 6;

/** Muscle-building assessment of the trailing week. */
export function summarizeMuscleGrowth(
  logs: WorkoutLog[],
  getExercise: ExerciseLookup,
  today: IsoDate
): MuscleGrowthSummary {
  const recent = logs.filter((log) => {
    const age = daysBetween(log.date, today);
    return age >= 0 && age <= WEEK_WINDOW_DAYS;
  });

  const byMuscle = muscleLoadOfLogs(recent, getExercise);
  const entries = ALL_MUSCLES.map((muscle) => ({
    muscle,
    sets: byMuscle[muscle],
    rating: rateWeeklyVolume(byMuscle[muscle]),
  }));

  const trained = entries.filter((entry) => entry.sets > 0).sort((a, b) => b.sets - a.sets);
  const neglected = entries
    .filter((entry) => entry.rating.level === 'untrained' || entry.rating.level === 'low')
    .sort((a, b) => a.sets - b.sets)
    .map((entry) => entry.muscle);
  const totalHardSets = Math.round(entries.reduce((sum, entry) => sum + entry.sets, 0) * 10) / 10;
  const score = Math.round(entries.reduce((sum, entry) => sum + entry.rating.score, 0) / entries.length);

  return { byMuscle, trained, neglected, totalHardSets, score };
}

/** Muscles an exercise trains, strongest first — used for "was wird trainiert". */
export function rankedMuscles(exercise: Exercise): MuscleLoad[] {
  return [...exercise.muscles].sort((a, b) => b.share - a.share);
}

type MuscleLoad = Exercise['muscles'][number];
