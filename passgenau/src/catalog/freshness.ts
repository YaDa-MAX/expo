import type { DomainId, Gear } from '../domain/types';

/**
 * Wie lange ein Katalogeintrag als Neuheit gilt.
 *
 * Die Markierung hängt an `addedOn` — dem Tag, an dem ein Eintrag in den
 * Katalog kam, nicht am Erscheinungsjahr des Geräts. Der Grundbestand trägt
 * kein Datum und ist damit bewusst keine Neuheit; alles, was danach dazukommt
 * (vom Agenten oder von Hand), bekommt eins.
 */
export const FRESH_DAYS = 21;

const DAY = 86_400_000;

function daysSince(addedOn: string | undefined, now: Date): number | undefined {
  if (!addedOn) return undefined;
  const added = Date.parse(`${addedOn}T00:00:00Z`);
  if (Number.isNaN(added)) return undefined;

  // A day in the future means a wrong date, not a novelty.
  const startOfToday = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  const diff = (startOfToday - added) / DAY;
  return diff < 0 ? undefined : diff;
}

export function isRecent(gear: Gear, now: Date = new Date(), days: number = FRESH_DAYS): boolean {
  const age = daysSince(gear.addedOn, now);
  return age !== undefined && age < days;
}

/** Everything added inside the window, newest first. */
export function recentEntries(
  catalog: Gear[],
  now: Date = new Date(),
  domain?: DomainId,
  days: number = FRESH_DAYS,
): Gear[] {
  return catalog
    .filter((gear) => (!domain || gear.domain === domain) && isRecent(gear, now, days))
    .sort((a, b) => (b.addedOn ?? '').localeCompare(a.addedOn ?? '') || a.id.localeCompare(b.id));
}
