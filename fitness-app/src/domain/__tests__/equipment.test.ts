import { primaryMuscle, resolveExercise } from '../equipment';
import type { Exercise } from '../types';

const bagWork: Exercise = {
  id: 'bag_combo',
  sport: 'boxing',
  name: 'Sandsack-Kombination',
  summary: 'test',
  metric: 'time',
  equipment: ['heavy_bag', 'gloves'],
  muscles: [
    { muscle: 'side_delts', share: 0.4 },
    { muscle: 'obliques', share: 0.35 },
    { muscle: 'calves', share: 0.25 },
  ],
  met: 12,
  hypertrophyStimulus: 0.3,
  animation: 'cross',
  cues: [],
  substitutes: ['shadowbox_combo'],
};

const shadowbox: Exercise = {
  ...bagWork,
  id: 'shadowbox_combo',
  name: 'Schattenboxen-Kombination',
  equipment: [],
  substitutes: undefined,
};

const ergRow: Exercise = {
  id: 'erg_row',
  sport: 'rowing',
  name: 'Ruderergometer',
  summary: 'test',
  metric: 'distance',
  equipment: ['rowing_erg'],
  muscles: [
    { muscle: 'lats', share: 0.4 },
    { muscle: 'quads', share: 0.35 },
    { muscle: 'upper_back', share: 0.25 },
  ],
  met: 10,
  hypertrophyStimulus: 0.4,
  animation: 'erg_row',
  cues: [],
};

const supermanRow: Exercise = {
  ...ergRow,
  id: 'superman_row',
  name: 'Superman-Zug',
  metric: 'reps',
  equipment: [],
  muscles: [
    { muscle: 'lats', share: 0.5 },
    { muscle: 'lower_back', share: 0.5 },
  ],
  animation: 'superman',
};

const catalog = [bagWork, shadowbox, ergRow, supermanRow];

describe('primaryMuscle', () => {
  it('returns the muscle with the highest share', () => {
    expect(primaryMuscle(bagWork)).toBe('side_delts');
  });
});

describe('resolveExercise', () => {
  it('keeps the exercise when all equipment is available', () => {
    const result = resolveExercise('bag_combo', ['heavy_bag', 'gloves'], catalog);
    expect(result.exercise?.id).toBe('bag_combo');
    expect(result.substituted).toBe(false);
  });

  it('falls back to the declared substitute when equipment is missing', () => {
    const result = resolveExercise('bag_combo', [], catalog);
    expect(result.exercise?.id).toBe('shadowbox_combo');
    expect(result.substituted).toBe(true);
    expect(result.missing).toEqual(['heavy_bag', 'gloves']);
  });

  it('finds an equipment-free exercise for the same primary muscle when no substitute is declared', () => {
    const result = resolveExercise('erg_row', [], catalog);
    expect(result.exercise?.id).toBe('superman_row');
    expect(result.substituted).toBe(true);
    expect(result.reason).toMatch(/Latissimus|lats/i);
  });

  it('does not substitute when only part of the equipment is missing but a substitute needs it too', () => {
    const onlyBag = resolveExercise('bag_combo', ['heavy_bag'], catalog);
    expect(onlyBag.exercise?.id).toBe('shadowbox_combo');
    expect(onlyBag.missing).toEqual(['gloves']);
  });

  it('reports an unknown exercise id instead of throwing', () => {
    const result = resolveExercise('does_not_exist', [], catalog);
    expect(result.exercise).toBeUndefined();
    expect(result.unavailable).toBe(true);
  });

  it('marks the entry unavailable when nothing in the catalog fits', () => {
    const orphan: Exercise = { ...ergRow, id: 'orphan', muscles: [{ muscle: 'neck', share: 1 }] };
    const result = resolveExercise('orphan', [], [orphan]);
    expect(result.unavailable).toBe(true);
  });
});
