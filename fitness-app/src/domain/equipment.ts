import { MUSCLE_LABELS } from './muscles';
import type { EquipmentId, Exercise, MuscleId } from './types';

export const EQUIPMENT_LABELS: Record<EquipmentId, string> = {
  heavy_bag: 'Sandsack',
  gloves: 'Boxhandschuhe',
  jump_rope: 'Springseil',
  speed_bag: 'Punchingball',
  pull_up_bar: 'Klimmzugstange',
  dumbbells: 'Kurzhanteln',
  kettlebell: 'Kettlebell',
  resistance_band: 'Widerstandsband',
  bench: 'Bank',
  medicine_ball: 'Medizinball',
  mat: 'Matte',
  rowing_erg: 'Ruderergometer',
  treadmill: 'Laufband',
  track: 'Laufbahn',
};

export const ALL_EQUIPMENT = Object.keys(EQUIPMENT_LABELS) as EquipmentId[];

/** The muscle an exercise loads the most — the anchor for a substitution. */
export function primaryMuscle(exercise: Exercise): MuscleId {
  return exercise.muscles.reduce((best, load) => (load.share > best.share ? load : best)).muscle;
}

export interface Resolution {
  exercise?: Exercise;
  substituted: boolean;
  /** Equipment the athlete is missing for the originally planned exercise. */
  missing: EquipmentId[];
  /** Set when neither the exercise nor a fitting alternative can be trained. */
  unavailable?: boolean;
  reason?: string;
}

/**
 * Picks the exercise the athlete can actually do right now.
 *
 * Order: the planned exercise → its declared alternatives → any equipment-free
 * exercise in the catalog that loads the same primary muscle. That last rule is
 * what keeps a plan trainable without any gear: the movement changes, the
 * targeted muscle group does not.
 */
export function resolveExercise(
  exerciseId: string,
  available: EquipmentId[],
  catalog: Exercise[]
): Resolution {
  const exercise = catalog.find((entry) => entry.id === exerciseId);
  if (!exercise) {
    return {
      exercise: undefined,
      substituted: false,
      missing: [],
      unavailable: true,
      reason: `Übung "${exerciseId}" ist im Katalog nicht vorhanden.`,
    };
  }

  const owned = new Set(available);
  const missing = exercise.equipment.filter((item) => !owned.has(item));
  if (missing.length === 0) {
    return { exercise, substituted: false, missing: [] };
  }

  const isTrainable = (candidate: Exercise) => candidate.equipment.every((item) => owned.has(item));
  const missingLabels = missing.map((item) => EQUIPMENT_LABELS[item]).join(', ');

  for (const substituteId of exercise.substitutes ?? []) {
    const candidate = catalog.find((entry) => entry.id === substituteId);
    if (candidate && isTrainable(candidate)) {
      return {
        exercise: candidate,
        substituted: true,
        missing,
        reason: `${missingLabels} nicht vorhanden — Ersatz: ${candidate.name}.`,
      };
    }
  }

  const target = primaryMuscle(exercise);
  const fallback = catalog
    .filter((candidate) => candidate.id !== exercise.id && isTrainable(candidate))
    .filter((candidate) => primaryMuscle(candidate) === target)
    .sort((a, b) => muscleOverlap(b, exercise) - muscleOverlap(a, exercise))[0];

  if (fallback) {
    return {
      exercise: fallback,
      substituted: true,
      missing,
      reason: `${missingLabels} nicht vorhanden — ${fallback.name} trainiert dieselbe Hauptmuskulatur (${MUSCLE_LABELS[target]}).`,
    };
  }

  return {
    exercise,
    substituted: false,
    missing,
    unavailable: true,
    reason: `${missingLabels} nicht vorhanden und kein gleichwertiger Ersatz im Katalog.`,
  };
}

/** Shared muscle load between two exercises, 0..1. */
function muscleOverlap(a: Exercise, b: Exercise): number {
  return a.muscles.reduce((sum, load) => {
    const match = b.muscles.find((other) => other.muscle === load.muscle);
    return sum + (match ? Math.min(load.share, match.share) : 0);
  }, 0);
}
