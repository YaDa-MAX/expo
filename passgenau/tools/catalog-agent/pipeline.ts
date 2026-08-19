import type Anthropic from '@anthropic-ai/sdk';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runCatalogAgent, type AgentRun } from './agent';
import { mergeGenerated, mergeNews } from './merge';
import { curatedCatalog } from '../../src/catalog';
import { validateGearBatch } from '../../src/catalog/validate';
import type { DomainId, Gear } from '../../src/domain/types';
import { curatedArticles } from '../../src/news/curated';
import type { NewsArticle } from '../../src/news/types';
import { validateArticleBatch } from '../../src/news/validate';

/**
 * One daily run, from the agent to the two files the app ships with.
 *
 * The CLI, the workflow and the simulation all go through here, so a green
 * simulation says something about the real run rather than about a copy of it.
 * The only thing the caller may swap is the client and the two paths.
 */

export interface PipelinePaths {
  entries: string;
  articles: string;
}

/**
 * Where the run writes when the caller does not say otherwise. Resolved on
 * demand rather than at import time: the tests run this module through Jest's
 * CommonJS transform, where `import.meta.url` is not available — and they pass
 * their own paths anyway, so the lookup never happens there.
 */
export function defaultPaths(): PipelinePaths {
  const here = dirname(fileURLToPath(import.meta.url));
  return {
    entries: join(here, '..', '..', 'src', 'catalog', 'generated', 'entries.json'),
    articles: join(here, '..', '..', 'src', 'news', 'generated', 'articles.json'),
  };
}

export interface PipelineOptions {
  domain: DomainId;
  max: number;
  /** ISO date stamped onto everything this run produces. Defaults to today. */
  today?: string;
  dryRun?: boolean;
  model?: string;
  /** Swapped out by the tests and the simulation; production uses the real one. */
  client?: Anthropic;
  paths?: PipelinePaths;
  log?: (line: string) => void;
}

export interface PipelineResult {
  domain: DomainId;
  today: string;
  catalogSize: number;
  run: AgentRun;
  addedEntries: Gear[];
  skippedEntries: string[];
  addedArticle?: NewsArticle;
  /** True when the agent wrote an article but none of its entries were new. */
  discardedArticle: boolean;
  entriesTotal: number;
  articlesTotal: number;
  written: boolean;
}

function readEntries(file: string, log: (line: string) => void): Gear[] {
  try {
    const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
    const { accepted, rejected } = validateGearBatch(raw);
    if (rejected.length) {
      log(`⚠︎  ${rejected.length} bestehende Einträge sind ungültig und werden ignoriert.`);
      for (const entry of rejected)
        log(`   ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
    }
    return accepted;
  } catch (error) {
    log(`⚠︎  ${file} nicht lesbar (${String(error)}) — starte mit einer leeren Liste.`);
    return [];
  }
}

function readArticles(file: string, log: (line: string) => void): NewsArticle[] {
  try {
    const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
    const { accepted, rejected } = validateArticleBatch(raw);
    if (rejected.length) {
      log(`⚠︎  ${rejected.length} bestehende Artikel sind ungültig und werden ignoriert.`);
    }
    return accepted;
  } catch (error) {
    log(`⚠︎  ${file} nicht lesbar (${String(error)}) — starte mit einer leeren Liste.`);
    return [];
  }
}

export async function runPipeline(options: PipelineOptions): Promise<PipelineResult> {
  const paths = options.paths ?? defaultPaths();
  const log = options.log ?? ((line: string) => console.log(line));
  const today = options.today ?? new Date().toISOString().slice(0, 10);

  const existingEntries = readEntries(paths.entries, log);
  const existingArticles = readArticles(paths.articles, log);
  const catalog = [...curatedCatalog, ...existingEntries];
  const knownArticleIds = new Set(
    [...curatedArticles, ...existingArticles].map((article) => article.id),
  );

  log(
    `▸ Themenwelt: ${options.domain} · Limit: ${options.max} · Katalog: ${catalog.length} Einträge`,
  );

  const run = await runCatalogAgent({
    domain: options.domain,
    catalog,
    maxEntries: options.max,
    today,
    knownArticleIds,
    ...(options.model ? { model: options.model } : {}),
    ...(options.client ? { client: options.client } : {}),
  });

  log(
    `▸ ${run.rounds} Runden · ${run.inputTokens} Eingabe-Token · ${run.outputTokens} Ausgabe-Token · Ende: ${run.stopReason}`,
  );
  if (run.closingText) log(`▸ Agent: ${run.closingText}`);

  for (const entry of run.rejected)
    log(`✕ ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
  for (const error of run.articleErrors) log(`✕ Artikel: ${error}`);

  const merged = mergeGenerated(
    existingEntries,
    run.accepted,
    new Set(curatedCatalog.map((gear) => gear.id)),
  );

  for (const gear of merged.added) {
    log(
      `✓ ${gear.id} — ${gear.brand} ${gear.name} (${gear.category}, ${gear.availability ?? 'neu'})`,
    );
  }
  for (const id of merged.skipped) log(`· ${id} war bereits im Katalog`);

  const addedIds = new Set(merged.added.map((gear) => gear.id));
  // Ein Artikel ohne die Einträge, über die er schreibt, wäre ein Text ins Leere.
  const article =
    run.article && run.article.entryIds.some((id) => addedIds.has(id)) ? run.article : undefined;
  const discardedArticle = Boolean(run.article && !article);
  if (discardedArticle) {
    log('· Artikel verworfen: seine Einträge sind nicht neu in den Katalog gekommen.');
  }

  const news = mergeNews(existingArticles, article, new Set(curatedArticles.map((a) => a.id)));
  if (news.added) log(`✓ Artikel „${news.added.title}"`);

  const base = {
    domain: options.domain,
    today,
    catalogSize: catalog.length,
    run,
    addedEntries: merged.added,
    skippedEntries: merged.skipped,
    ...(news.added ? { addedArticle: news.added } : {}),
    discardedArticle,
    entriesTotal: merged.entries.length,
    articlesTotal: news.articles.length,
  };

  if (merged.added.length === 0 && !news.added) {
    log('▸ Nichts Neues — die generierten Dateien bleiben unverändert.');
    return { ...base, written: false };
  }

  if (options.dryRun) {
    log(
      `▸ Probelauf: ${merged.added.length} Einträge und ${news.added ? 1 : 0} Artikel würden geschrieben.`,
    );
    return { ...base, written: false };
  }

  if (merged.added.length > 0) {
    writeFileSync(paths.entries, `${JSON.stringify(merged.entries, null, 2)}\n`, 'utf8');
    log(
      `▸ ${merged.added.length} Einträge geschrieben — die Datei hat jetzt ${merged.entries.length}.`,
    );
  }
  if (news.added) {
    writeFileSync(paths.articles, `${JSON.stringify(news.articles, null, 2)}\n`, 'utf8');
    log(`▸ Artikel geschrieben — die Datei hat jetzt ${news.articles.length}.`);
  }

  return { ...base, written: true };
}
