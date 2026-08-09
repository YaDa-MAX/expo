/**
 * Core domain model of Iron Coach.
 *
 * Everything here is plain data so the training engine stays testable and the
 * app can add new sports (rowing, running/sprint, …) without touching the UI.
 */

/** A sport is a top-level discipline. New sports only need a catalog + program. */
export type SportId = 'boxing' | 'rowing' | 'running' | 'general';

/** Muscles we can recognise, score and paint on the body map. */
export type MuscleId =
  | 'neck'
  | 'chest'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'lats'
  | 'traps'
  | 'upper_back'
  | 'lower_back'
  | 'abs'
  | 'obliques'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'adductors'
  | 'calves'
  | 'hip_flexors';

/** Coarse regions used for headline stats ("heute: Rumpf & Schultern"). */
export type MuscleRegion = 'arms' | 'shoulders' | 'chest' | 'back' | 'core' | 'legs';

export type EquipmentId =
  | 'heavy_bag'
  | 'gloves'
  | 'jump_rope'
  | 'speed_bag'
  | 'pull_up_bar'
  | 'dumbbells'
  | 'kettlebell'
  | 'resistance_band'
  | 'bench'
  | 'medicine_ball'
  | 'mat'
  | 'rowing_erg'
  | 'treadmill'
  | 'track';

/** How a set is measured — drives the timer mode and the input field. */
export type MetricType = 'reps' | 'time' | 'distance';

/** Weighted contribution of an exercise to a muscle. `share` is 0..1. */
export interface MuscleLoad {
  muscle: MuscleId;
  share: number;
}

/**
 * Key of a stick-figure animation in `src/ui/animations.ts`. The runner plays it
 * before and during every set so the athlete always sees the movement.
 */
export type MovementAnimationId =
  | 'jab'
  | 'cross'
  | 'hook'
  | 'uppercut'
  | 'slip'
  | 'shadowbox'
  | 'jump_rope'
  | 'burpee'
  | 'pushup'
  | 'squat'
  | 'lunge'
  | 'plank'
  | 'hollow'
  | 'situp'
  | 'row_hinge'
  | 'inverted_row'
  | 'superman'
  | 'erg_row'
  | 'run'
  | 'sprint'
  | 'high_knees'
  | 'mountain_climber'
  | 'stretch'
  | 'generic';

export interface Exercise {
  id: string;
  sport: SportId;
  name: string;
  /** One-line "what am I doing" shown large in the runner. */
  summary: string;
  metric: MetricType;
  /** Equipment that must be available. Empty array = works anywhere. */
  equipment: EquipmentId[];
  muscles: MuscleLoad[];
  /** Metabolic equivalent of task, used for the kcal estimate. */
  met: number;
  /**
   * How strongly one hard set drives hypertrophy (0 = pure skill/conditioning,
   * 1 = classic muscle-building set).
   */
  hypertrophyStimulus: number;
  animation: MovementAnimationId;
  cues: string[];
  /**
   * Fallback exercises when the equipment is missing, best match first. The
   * substitute keeps the primary muscle of the original.
   */
  substitutes?: string[];
}

export interface PlannedSet {
  targetReps?: number;
  targetSeconds?: number;
  targetDistanceM?: number;
  /** Rest after this set, in seconds. Overridable per athlete in settings. */
  restSeconds: number;
}

export interface PlanEntry {
  exerciseId: string;
  sets: PlannedSet[];
  note?: string;
}

export interface PlanDay {
  id: string;
  title: string;
  focus: string;
  entries: PlanEntry[];
  /** `true` for scheduled recovery days — they keep the streak alive. */
  restDay?: boolean;
}

/**
 * When to skip ahead to the next milestone: the athlete has to hit
 * `minCompliance` on `qualifyingSessions` sessions inside `withinDays`.
 */
export interface AdvanceRule {
  qualifyingSessions: number;
  withinDays: number;
  minCompliance: number;
  /** Drop back a level after this many clearly failed sessions in a row. */
  regressAfterFailures: number;
}

export interface Milestone {
  level: number;
  name: string;
  description: string;
  days: PlanDay[];
  advance: AdvanceRule;
}

export interface Program {
  id: string;
  sportId: SportId;
  name: string;
  description: string;
  milestones: Milestone[];
}

export interface LoggedSet {
  exerciseId: string;
  reps?: number;
  seconds?: number;
  distanceM?: number;
  targetReps?: number;
  targetSeconds?: number;
  targetDistanceM?: number;
  skipped?: boolean;
}

/** `YYYY-MM-DD` in the athlete's local time. */
export type IsoDate = string;

export interface WorkoutLog {
  id: string;
  date: IsoDate;
  sportId: SportId;
  programId: string;
  milestoneLevel: number;
  planDayId: string;
  title: string;
  sets: LoggedSet[];
  /** Wall-clock duration including rests. */
  durationSeconds: number;
  activeSeconds: number;
  bodyweightKg?: number;
  rpe?: number;
  source: 'live' | 'manual';
  notes?: string;
}

export type Goal = 'fatloss' | 'maintain' | 'muscle' | 'performance';

export interface AthleteSettings {
  name: string;
  bodyweightKg: number;
  heightCm: number;
  age: number;
  goal: Goal;
  /** Equipment the athlete owns. Empty by default — everything works without. */
  equipment: EquipmentId[];
  /** Global rest override; `null` keeps the plan's own rest values. */
  restSecondsOverride: number | null;
  prepareSeconds: number;
  /** Auto-advance rep sets after this rest instead of waiting for a tap. */
  autoAdvance: boolean;
  soundCues: boolean;
  voiceCues: boolean;
  haptics: boolean;
  healthExport: boolean;
}
