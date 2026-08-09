import type { Exercise, Program, SportId } from '@/domain/types';
import { BOXING_EXERCISES } from './exercises/boxing';
import { GENERAL_EXERCISES } from './exercises/general';
import { ROWING_EXERCISES } from './exercises/rowing';
import { RUNNING_EXERCISES } from './exercises/running';
import { BOXING_PROGRAM } from './programs/boxing';
import { ROWING_PROGRAM } from './programs/rowing';
import { RUNNING_PROGRAM } from './programs/running';

export interface SportDefinition {
  id: SportId;
  name: string;
  tagline: string;
  /** Shown as the sport's badge across the app. */
  icon: string;
  accent: string;
  exercises: Exercise[];
  programs: Program[];
  /** Sports that are planned but not built out yet stay visible and disabled. */
  available: boolean;
}

/**
 * The sport registry. Adding a discipline means adding one entry here plus its
 * exercise catalog and program — no UI change required.
 */
export const SPORTS: SportDefinition[] = [
  {
    id: 'boxing',
    name: 'Boxen',
    tagline: 'Technik, Runden, Schlagkraft',
    icon: '🥊',
    accent: '#E5484D',
    exercises: BOXING_EXERCISES,
    programs: [BOXING_PROGRAM],
    available: true,
  },
  {
    id: 'rowing',
    name: 'Rudern',
    tagline: 'Zugkraft und Ausdauer, mit oder ohne Ergometer',
    icon: '🚣',
    accent: '#3E9DD8',
    exercises: ROWING_EXERCISES,
    programs: [ROWING_PROGRAM],
    available: true,
  },
  {
    id: 'running',
    name: 'Laufen & Sprint',
    tagline: 'Grundlage, Tempo, Maximalgeschwindigkeit',
    icon: '🏃',
    accent: '#46A758',
    exercises: RUNNING_EXERCISES,
    programs: [RUNNING_PROGRAM],
    available: true,
  },
];

export const ALL_EXERCISES: Exercise[] = [
  ...GENERAL_EXERCISES,
  ...BOXING_EXERCISES,
  ...ROWING_EXERCISES,
  ...RUNNING_EXERCISES,
];

const EXERCISE_INDEX = new Map(ALL_EXERCISES.map((exercise) => [exercise.id, exercise]));

export function getExercise(id: string): Exercise | undefined {
  return EXERCISE_INDEX.get(id);
}

export const BUILT_IN_PROGRAMS: Program[] = SPORTS.flatMap((sport) => sport.programs);

export function getSport(id: SportId): SportDefinition | undefined {
  return SPORTS.find((sport) => sport.id === id);
}

export function getProgram(id: string, customPrograms: Program[] = []): Program | undefined {
  return [...BUILT_IN_PROGRAMS, ...customPrograms].find((program) => program.id === id);
}

/** Exercises an athlete can pick from when building an own plan. */
export function exercisesForSport(sportId: SportId): Exercise[] {
  return ALL_EXERCISES.filter((exercise) => exercise.sport === sportId || exercise.sport === 'general');
}
