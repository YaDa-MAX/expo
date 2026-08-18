import type { NewsArticle } from './types';
import { domains } from '../domain';
import type { DomainId } from '../domain/types';

/**
 * Derselbe Gedanke wie bei den Katalogeinträgen: der Agent schreibt gegen einen
 * Vertrag, und was den Vertrag nicht erfüllt, kommt nicht in die App. Bei einem
 * Text heißt das vor allem, Stichpunkte und Platzhalter auszuschließen — ein
 * Artikel, der nichts erklärt, ist schlechter als gar keiner.
 */

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ORIGINS = ['kuratiert', 'agent'];

export const ARTICLE_LIMITS = {
  title: { min: 8, max: 90 },
  teaser: { min: 20, max: 220 },
  paragraphs: { min: 1, max: 8 },
  paragraph: { min: 80, max: 900 },
  bodyTotal: { min: 200 },
  entryIds: { min: 1, max: 12 },
};

export type ArticleValidation =
  | { ok: true; article: NewsArticle }
  | { ok: false; errors: string[] };

export interface ValidateArticleOptions {
  /** Article ids that are already taken. */
  knownIds?: Set<string>;
  /** Catalog entries the article is allowed to refer to. */
  knownEntryIds?: Set<string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkText(
  value: unknown,
  field: string,
  limits: { min: number; max: number },
  errors: string[],
): void {
  if (typeof value !== 'string') {
    errors.push(`${field}: erwartet einen Text`);
    return;
  }
  const length = value.trim().length;
  if (length < limits.min)
    errors.push(`${field}: zu kurz (${length} Zeichen, mindestens ${limits.min})`);
  else if (length > limits.max)
    errors.push(`${field}: zu lang (${length} Zeichen, höchstens ${limits.max})`);
}

export function validateArticle(
  input: unknown,
  options: ValidateArticleOptions = {},
): ArticleValidation {
  const errors: string[] = [];

  if (!isRecord(input)) return { ok: false, errors: ['Der Artikel ist kein Objekt.'] };
  const record = input;

  const id = record.id;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    errors.push('id: erwartet einen Slug aus Kleinbuchstaben, Ziffern und Bindestrichen');
  } else if (options.knownIds?.has(id)) {
    errors.push(`id: „${id}" ist bereits vergeben`);
  }

  const domainIds = domains.map((domain) => domain.id);
  if (typeof record.domain !== 'string' || !domainIds.includes(record.domain as DomainId)) {
    errors.push(
      `domain: erwartet eine von ${domainIds.join(', ')} — ein Artikel gehört in eine Themenwelt`,
    );
  }

  if (typeof record.date !== 'string' || !ISO_DATE.test(record.date)) {
    errors.push('date: erwartet ein Datum im Format JJJJ-MM-TT');
  }

  checkText(record.title, 'title', ARTICLE_LIMITS.title, errors);
  checkText(record.teaser, 'teaser', ARTICLE_LIMITS.teaser, errors);

  const body = record.body;
  if (!Array.isArray(body) || body.some((paragraph) => typeof paragraph !== 'string')) {
    errors.push('body: erwartet eine Liste von Absätzen');
  } else if (
    body.length < ARTICLE_LIMITS.paragraphs.min ||
    body.length > ARTICLE_LIMITS.paragraphs.max
  ) {
    errors.push(
      `body: erwartet ${ARTICLE_LIMITS.paragraphs.min}–${ARTICLE_LIMITS.paragraphs.max} Absätze, bekommen: ${body.length}`,
    );
  } else {
    body.forEach((paragraph, index) => {
      checkText(paragraph, `body[${index}]`, ARTICLE_LIMITS.paragraph, errors);
    });
    const total = body.join(' ').trim().length;
    if (total < ARTICLE_LIMITS.bodyTotal.min) {
      errors.push(
        `body: insgesamt zu kurz (${total} Zeichen, mindestens ${ARTICLE_LIMITS.bodyTotal.min})`,
      );
    }
  }

  const entryIds = record.entryIds;
  if (!Array.isArray(entryIds) || entryIds.some((entry) => typeof entry !== 'string')) {
    errors.push('entryIds: erwartet eine Liste von Katalog-ids');
  } else if (
    entryIds.length < ARTICLE_LIMITS.entryIds.min ||
    entryIds.length > ARTICLE_LIMITS.entryIds.max
  ) {
    errors.push(
      `entryIds: erwartet ${ARTICLE_LIMITS.entryIds.min}–${ARTICLE_LIMITS.entryIds.max} Einträge, bekommen: ${entryIds.length}`,
    );
  } else {
    const malformed = entryIds.filter((entry) => !ID_PATTERN.test(String(entry)));
    if (malformed.length) errors.push(`entryIds: keine gültigen ids: ${malformed.join(', ')}`);

    if (options.knownEntryIds) {
      const unknown = entryIds.filter((entry) => !options.knownEntryIds?.has(String(entry)));
      if (unknown.length) {
        errors.push(`entryIds: nicht im Katalog dieses Laufs: ${unknown.join(', ')}`);
      }
    }
  }

  if (record.origin !== undefined && !ORIGINS.includes(String(record.origin))) {
    errors.push(`origin: erwartet ${ORIGINS.join(' oder ')}`);
  }

  if (record.sourceUrl !== undefined) {
    if (typeof record.sourceUrl !== 'string' || !record.sourceUrl.startsWith('https://')) {
      errors.push('sourceUrl: erwartet eine https-Adresse');
    }
  }

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    article: {
      id: id as string,
      domain: record.domain as DomainId,
      date: record.date as string,
      title: (record.title as string).trim(),
      teaser: (record.teaser as string).trim(),
      body: (body as string[]).map((paragraph) => paragraph.trim()),
      entryIds: entryIds as string[],
      origin: (record.origin as NewsArticle['origin']) ?? 'agent',
      ...(record.sourceUrl === undefined ? {} : { sourceUrl: record.sourceUrl as string }),
    },
  };
}

export interface RejectedArticle {
  index: number;
  id?: string;
  errors: string[];
}

export interface ArticleBatchResult {
  accepted: NewsArticle[];
  rejected: RejectedArticle[];
}

export function validateArticleBatch(
  input: unknown,
  options: ValidateArticleOptions = {},
): ArticleBatchResult {
  if (!Array.isArray(input)) {
    return {
      accepted: [],
      rejected: [{ index: 0, errors: ['Die Nutzlast ist keine Liste von Artikeln.'] }],
    };
  }

  const taken = new Set(options.knownIds ?? []);
  const accepted: NewsArticle[] = [];
  const rejected: RejectedArticle[] = [];

  input.forEach((entry, index) => {
    const result = validateArticle(entry, { ...options, knownIds: taken });
    if (result.ok) {
      accepted.push(result.article);
      taken.add(result.article.id);
    } else {
      const id = isRecord(entry) && typeof entry.id === 'string' ? entry.id : undefined;
      rejected.push({ index, ...(id ? { id } : {}), errors: result.errors });
    }
  });

  return { accepted, rejected };
}
