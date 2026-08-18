import type { DomainId, Origin } from '../domain/types';

/**
 * Ein Artikel ordnet Neuzugänge in ihre Themenwelt ein: was ist neu, und was
 * bedeutet das für jemanden, der schon etwas besitzt.
 *
 * Der Text liegt als Liste von Absätzen vor, nicht als ein Block mit Markup.
 * Das lässt sich ohne Parser rendern und sauber validieren — und es zwingt den
 * schreibenden Agenten dazu, seinen Text zu gliedern.
 */
export interface NewsArticle {
  id: string;
  domain: DomainId;
  /** Tag der Veröffentlichung, JJJJ-MM-TT. */
  date: string;
  title: string;
  teaser: string;
  body: string[];
  /** Die Katalogeinträge, um die es geht. */
  entryIds: string[];
  origin: Origin;
  sourceUrl?: string;
}
