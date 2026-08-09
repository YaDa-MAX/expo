import { basalMetabolicRate, dailyTargets, recipesForGoal, suggestDay } from '../nutrition';
import type { Recipe } from '../nutrition';
import type { AthleteSettings } from '../types';

const settings: AthleteSettings = {
  name: 'Test',
  bodyweightKg: 80,
  heightCm: 180,
  age: 30,
  goal: 'maintain',
  equipment: [],
  restSecondsOverride: null,
  prepareSeconds: 10,
  autoAdvance: true,
  soundCues: true,
  voiceCues: true,
  haptics: true,
  healthExport: false,
};

describe('dailyTargets', () => {
  it('uses Mifflin-St Jeor for the basal rate', () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(basalMetabolicRate(settings)).toBe(1780);
  });

  it('adds the training burn on top of maintenance', () => {
    const resting = dailyTargets(settings, 0);
    const training = dailyTargets(settings, 500);
    expect(training.maintenance - resting.maintenance).toBe(500);
  });

  it('cuts calories for fat loss and adds them for muscle gain', () => {
    const base = dailyTargets(settings, 400).kcal;
    expect(dailyTargets({ ...settings, goal: 'fatloss' }, 400).kcal).toBeLessThan(base);
    expect(dailyTargets({ ...settings, goal: 'muscle' }, 400).kcal).toBeGreaterThan(base);
  });

  it('raises protein when cutting', () => {
    const cut = dailyTargets({ ...settings, goal: 'fatloss' }, 400);
    const gain = dailyTargets({ ...settings, goal: 'muscle' }, 400);
    expect(cut.macros.protein).toBeGreaterThan(gain.macros.protein);
  });

  it('spends the remaining calories on carbs', () => {
    const targets = dailyTargets(settings, 400);
    const fromMacros =
      targets.macros.protein * 4 + targets.macros.carbs * 4 + targets.macros.fat * 9;
    expect(Math.abs(fromMacros - targets.kcal)).toBeLessThan(5);
  });

  it('never returns negative carbs for a very light athlete', () => {
    const light = { ...settings, bodyweightKg: 45, heightCm: 150, age: 60, goal: 'fatloss' as const };
    expect(dailyTargets(light, 0).macros.carbs).toBeGreaterThanOrEqual(0);
  });
});

const recipe = (id: string, slot: Recipe['slot'], kcal: number, minutes: number): Recipe => ({
  id,
  name: id,
  goals: ['muscle'],
  kcal,
  macros: { protein: 30, carbs: 40, fat: 10 },
  minutes,
  slot,
  ingredients: [],
  steps: [],
});

describe('recipe selection', () => {
  const recipes: Recipe[] = [
    recipe('b1', 'breakfast', 500, 10),
    recipe('b2', 'breakfast', 900, 5),
    recipe('l1', 'lunch', 700, 25),
    recipe('d1', 'dinner', 650, 30),
    recipe('s1', 'snack', 250, 2),
    { ...recipe('cut', 'lunch', 400, 15), goals: ['fatloss'] },
  ];

  it('filters by goal and sorts by preparation time', () => {
    const forMuscle = recipesForGoal(recipes, 'muscle');
    expect(forMuscle.map((entry) => entry.id)).toEqual(['s1', 'b2', 'b1', 'l1', 'd1']);
    expect(recipesForGoal(recipes, 'fatloss').map((entry) => entry.id)).toEqual(['cut']);
  });

  it('suggests one recipe per slot for the day', () => {
    const targets = dailyTargets({ ...settings, goal: 'muscle' }, 400);
    const day = suggestDay(recipes, targets, 'muscle');
    expect(day.map((entry) => entry.slot)).toEqual(['breakfast', 'lunch', 'dinner', 'snack']);
  });

  it('skips slots it has no recipe for', () => {
    const targets = dailyTargets({ ...settings, goal: 'fatloss' }, 400);
    expect(suggestDay(recipes, targets, 'fatloss').map((entry) => entry.id)).toEqual(['cut']);
  });
});
