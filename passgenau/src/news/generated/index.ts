import rawArticles from './articles.json';
import { validateArticleBatch } from '../validate';
import type { NewsArticle } from '../types';

/**
 * Artikel, die der tägliche Katalog-Agent geschrieben hat. Wie bei den
 * Einträgen gilt: maschinengeschrieben heißt nicht vertrauenswürdig — was beim
 * Laden nicht validiert, wird verworfen statt angezeigt.
 */
export const generatedArticles: unknown = rawArticles;

export function loadGeneratedArticles(raw: unknown, knownIds: Set<string>): NewsArticle[] {
  return validateArticleBatch(raw, { knownIds }).accepted;
}
