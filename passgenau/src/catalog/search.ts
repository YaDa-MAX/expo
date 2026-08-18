import { categoryLabel } from '../domain';
import type { Gear } from '../domain/types';

/**
 * Folds a string down to plain lowercase letters and digits so that a search
 * box finds "α7 IV" when the user types "a7 iv" — nobody has a Greek alpha on
 * their keyboard, and manufacturers are fond of them.
 */
export function normalizeForSearch(value: string): string {
  // Die Muster stehen bewusst als Escape-Sequenzen. Kombinierende Akzente sind
  // im Quelltext unsichtbar, und wird ein Bundle einmal falsch dekodiert, ist
  // aus dem Bereich ein ungültiger Regex geworden statt nur ein wirkungsloses
  // Muster — die Seite lädt dann gar nicht mehr.
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // kombinierende Akzente
    .replace(/\u00df/g, 'ss') // scharfes s
    .replace(/\u03b1/g, 'a') // griechisches Alpha
    .replace(/[\u00b5\u03bc]/g, 'u') // Mikro-Zeichen und griechisches My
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
