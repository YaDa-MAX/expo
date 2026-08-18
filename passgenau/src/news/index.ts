import { curatedArticles } from './curated';
import { generatedArticles, loadGeneratedArticles } from './generated';
import type { NewsArticle } from './types';
import { catalog } from '../catalog';
import type { DomainId, Gear } from '../domain/types';

export * from './types';
export { curatedArticles };

/** Alle Artikel, neueste zuerst. Handgeschriebene haben Vorrang bei gleicher id. */
export const articles: NewsArticle[] = [
  ...curatedArticles,
  ...loadGeneratedArticles(
    generatedArticles,
    new Set(curatedArticles.map((article) => article.id)),
  ),
].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));

export function articlesForDomain(domain: DomainId): NewsArticle[] {
  return articles.filter((article) => article.domain === domain);
}

export function findArticle(id: string): NewsArticle | undefined {
  return articles.find((article) => article.id === id);
}

/** Die Katalogeinträge, um die es in einem Artikel geht — Unbekanntes fällt weg. */
export function entriesOf(article: NewsArticle): Gear[] {
  return article.entryIds
    .map((id) => catalog.find((gear) => gear.id === id))
    .filter((gear): gear is Gear => gear !== undefined);
}
