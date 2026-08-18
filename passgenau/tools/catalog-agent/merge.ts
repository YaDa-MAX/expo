import { domains } from '../../src/domain';
import type { Gear } from '../../src/domain/types';
import type { NewsArticle } from '../../src/news/types';

export interface MergeResult {
  entries: Gear[];
  added: Gear[];
  skipped: string[];
}

const DOMAIN_ORDER = new Map(domains.map((domain, index) => [domain.id, index]));

function compare(a: Gear, b: Gear): number {
  const byDomain = (DOMAIN_ORDER.get(a.domain) ?? 99) - (DOMAIN_ORDER.get(b.domain) ?? 99);
  return byDomain !== 0 ? byDomain : a.id.localeCompare(b.id);
}

/**
 * Folds newly proposed entries into the generated file.
 *
 * Existing entries are never rewritten — an id, once published, keeps the data
 * it was published with, so a later run cannot silently change what a user
 * already has in their inventory. The result is sorted so the daily commit is
 * a readable diff rather than a reshuffled file.
 */
export function mergeGenerated(
  existing: Gear[],
  incoming: Gear[],
  knownIds: Set<string>,
): MergeResult {
  const taken = new Set([...knownIds, ...existing.map((entry) => entry.id)]);
  const added: Gear[] = [];
  const skipped: string[] = [];

  for (const entry of incoming) {
    if (taken.has(entry.id)) {
      skipped.push(entry.id);
      continue;
    }
    taken.add(entry.id);
    added.push(entry);
  }

  return { entries: [...existing, ...added].sort(compare), added, skipped };
}

export interface NewsMergeResult {
  articles: NewsArticle[];
  added?: NewsArticle;
}

/**
 * Legt den Artikel des Tages zu den bestehenden. Wie bei den Einträgen wird
 * nichts überschrieben: ein einmal veröffentlichter Text bleibt, wie er war.
 */
export function mergeNews(
  existing: NewsArticle[],
  incoming: NewsArticle | undefined,
  knownIds: Set<string>,
): NewsMergeResult {
  const byDate = (a: NewsArticle, b: NewsArticle) =>
    b.date.localeCompare(a.date) || a.id.localeCompare(b.id);

  if (!incoming) return { articles: [...existing].sort(byDate) };

  const taken = new Set([...knownIds, ...existing.map((article) => article.id)]);
  if (taken.has(incoming.id)) return { articles: [...existing].sort(byDate) };

  return { articles: [...existing, incoming].sort(byDate), added: incoming };
}
