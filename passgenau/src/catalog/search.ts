import { categoryLabel } from '../domain';
import type { Gear } from '../domain/types';

/**
 * Folds a string down to plain lowercase letters and digits so that a search
 * box finds "α7 IV" when the user types "a7 iv" — nobody has a Greek alpha on
 * their keyboard, and manufacturers are fond of them.
 */
export function normalizeForSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/α/g, 'a')
    .replace(/[µμ]/g, 'u')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * True when every word of the query appears somewhere in the item's brand,
 * name or category — so word order and punctuation do not matter.
 */
export function matchesQuery(item: Gear, query: string): boolean {
  const needle = normalizeForSearch(query);
  if (!needle) return true;

  const haystack = normalizeForSearch(`${item.brand} ${item.name} ${categoryLabel(item)}`);
  return needle.split(' ').every((token) => haystack.includes(token));
}
