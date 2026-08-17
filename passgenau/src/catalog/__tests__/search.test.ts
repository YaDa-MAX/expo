import { catalog } from '..';
import { matchesQuery, normalizeForSearch } from '../search';
import type { Gear } from '../../domain/types';

function find(id: string): Gear {
  const item = catalog.find((entry) => entry.id === id);
  if (!item) throw new Error(`Kein Katalogeintrag mit der id ${id}`);
  return item;
}

describe('normalizeForSearch', () => {
  it('folds case, accents and the letters manufacturers spell exotically', () => {
    expect(normalizeForSearch('α7 IV')).toBe('a7 iv');
    expect(normalizeForSearch('Nikkor Ø82')).toBe('nikkor 82');
    expect(normalizeForSearch('Größe')).toBe('grosse');
  });

  it('treats en dashes and punctuation as separators', () => {
    expect(normalizeForSearch('24–70 mm F2.8')).toBe('24 70 mm f2 8');
  });
});

describe('matchesQuery', () => {
  const a7iv = find('sony-a7iv');
  const gm2 = find('sony-fe-24-70-gm2');

  it('matches an empty query', () => {
    expect(matchesQuery(a7iv, '   ')).toBe(true);
  });

  it('finds the α7 IV when the user types a plain "a7"', () => {
    expect(matchesQuery(a7iv, 'a7 iv')).toBe(true);
    expect(matchesQuery(a7iv, 'sony a7')).toBe(true);
  });

  it('matches tokens in any order and across brand and name', () => {
    expect(matchesQuery(gm2, 'gm sony')).toBe(true);
    expect(matchesQuery(gm2, '24-70')).toBe(true);
  });

  it('matches the category label too', () => {
    expect(matchesQuery(a7iv, 'kameragehäuse')).toBe(true);
  });

  it('rejects a query whose tokens are not all present', () => {
    expect(matchesQuery(a7iv, 'sony a7 canon')).toBe(false);
    expect(matchesQuery(gm2, 'nikon')).toBe(false);
  });
});
