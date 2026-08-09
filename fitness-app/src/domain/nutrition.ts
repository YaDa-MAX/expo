import type { AthleteSettings, Goal } from './types';

export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
}

export interface NutritionTargets {
  bmr: number;
  maintenance: number;
  kcal: number;
  macros: Macros;
  headline: string;
}

export interface Recipe {
  id: string;
  name: string;
  goals: Goal[];
  kcal: number;
  macros: Macros;
  minutes: number;
  /** When it fits best — used for the simple day plan. */
  slot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: string[];
  steps: string[];
  note?: string;
}

/** Mifflin-St Jeor, the standard estimate for resting energy expenditure. */
export function basalMetabolicRate(settings: Pick<AthleteSettings, 'bodyweightKg' | 'heightCm' | 'age'>): number {
  return Math.round(10 * settings.bodyweightKg + 6.25 * settings.heightCm - 5 * settings.age + 5);
}

const GOAL_FACTORS: Record<Goal, { kcal: number; proteinPerKg: number; fatPerKg: number; headline: string }> = {
  fatloss: {
    kcal: -0.18,
    proteinPerKg: 2.2,
    fatPerKg: 0.8,
    headline: 'Defizit mit hohem Eiweiß — Muskulatur halten, Fett verlieren.',
  },
  maintain: { kcal: 0, proteinPerKg: 1.8, fatPerKg: 1, headline: 'Erhalt: Leistung stabil, Gewicht konstant.' },
  muscle: { kcal: 0.12, proteinPerKg: 2, fatPerKg: 1, headline: 'Leichter Überschuss für sauberen Muskelaufbau.' },
  performance: {
    kcal: 0.05,
    proteinPerKg: 1.8,
    fatPerKg: 1,
    headline: 'Kohlenhydratbetont — volle Speicher für harte Einheiten.',
  },
};

/**
 * Daily energy and macro targets.
 *
 * `trainingKcal` is the average daily burn from logged sessions, so the target
 * follows the actual training load instead of a fixed activity guess.
 */
export function dailyTargets(settings: AthleteSettings, trainingKcal: number): NutritionTargets {
  const bmr = basalMetabolicRate(settings);
  // 1.35 covers everyday movement outside of training.
  const maintenance = Math.round(bmr * 1.35 + trainingKcal);
  const factor = GOAL_FACTORS[settings.goal];
  const kcal = Math.round(maintenance * (1 + factor.kcal));

  const protein = Math.round(settings.bodyweightKg * factor.proteinPerKg);
  const fat = Math.round(settings.bodyweightKg * factor.fatPerKg);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));

  return { bmr, maintenance, kcal, macros: { protein, carbs, fat }, headline: factor.headline };
}

export const GOAL_LABELS: Record<Goal, string> = {
  fatloss: 'Fett verlieren',
  maintain: 'Gewicht halten',
  muscle: 'Muskeln aufbauen',
  performance: 'Leistung steigern',
};

/** Recipes that serve the goal, cheapest preparation first. */
export function recipesForGoal(recipes: Recipe[], goal: Goal): Recipe[] {
  return recipes.filter((recipe) => recipe.goals.includes(goal)).sort((a, b) => a.minutes - b.minutes);
}

/** One suggestion per meal slot, sized so the day roughly hits the target. */
export function suggestDay(recipes: Recipe[], targets: NutritionTargets, goal: Goal): Recipe[] {
  const pool = recipesForGoal(recipes, goal);
  const slots: Recipe['slot'][] = ['breakfast', 'lunch', 'dinner', 'snack'];
  const picked: Recipe[] = [];
  let remaining = targets.kcal;

  for (const slot of slots) {
    const candidates = pool.filter((recipe) => recipe.slot === slot);
    if (candidates.length === 0) continue;
    const share = slot === 'snack' ? remaining : remaining / (slots.length - picked.length);
    const best = candidates.reduce((closest, recipe) =>
      Math.abs(recipe.kcal - share) < Math.abs(closest.kcal - share) ? recipe : closest
    );
    picked.push(best);
    remaining -= best.kcal;
  }

  return picked;
}
