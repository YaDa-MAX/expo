import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { runCatalogAgent } from './agent';
import { domainForDay } from './brief';
import { mergeGenerated, mergeNews } from './merge';
import { curatedCatalog } from '../../src/catalog';
import { validateGearBatch } from '../../src/catalog/validate';
import { domains } from '../../src/domain';
import type { DomainId, Gear } from '../../src/domain/types';
import { curatedArticles } from '../../src/news/curated';
import type { NewsArticle } from '../../src/news/types';
import { validateArticleBatch } from '../../src/news/validate';

/**
 * CLI for the daily catalog run.
 *
 *   npm run catalog:update -- --dry-run
 *   npm run catalog:update -- --domain=tools --max=5
 *
 * Writes nothing unless the agent produced entries that validate. Exit code 0
 * also covers "nothing new today" — that is a normal outcome, not a failure.
 */

const here = dirname(fileURLToPath(import.meta.url));
const GENERATED_FILE = join(here, '..', '..', 'src', 'catalog', 'generated', 'entries.json');
const ARTICLES_FILE = join(here, '..', '..', 'src', 'news', 'generated', 'articles.json');

interface Args {
  domain: DomainId;
  max: number;
  dryRun: boolean;
  model?: string;
}

function parseArgs(argv: string[]): Args {
  const flags = new Map<string, string>();
  for (const arg of argv) {
    const match = /^--([^=]+)(?:=(.*))?$/.exec(arg);
    if (match) flags.set(match[1], match[2] ?? 'true');
  }

  const requested = flags.get('domain');
  if (requested && !domains.some((domain) => domain.id === requested)) {
    throw new Error(
      `Unbekannte Themenwelt „${requested}". Möglich sind: ${domains.map((domain) => domain.id).join(', ')}`,
    );
  }

  return {
    domain: (requested as DomainId | undefined) ?? domainForDay(new Date()),
    max: Number(flags.get('max') ?? 6),
    dryRun: flags.get('dry-run') === 'true',
    ...(flags.get('model') ? { model: flags.get('model') as string } : {}),
  };
}

function readGenerated(): Gear[] {
  try {
    const raw: unknown = JSON.parse(readFileSync(GENERATED_FILE, 'utf8'));
    const { accepted, rejected } = validateGearBatch(raw);
    if (rejected.length) {
      console.warn(
        `⚠︎  ${rejected.length} bestehende Einträge in entries.json sind ungültig und werden ignoriert.`,
      );
      for (const entry of rejected)
        console.warn(`   ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
    }
    return accepted;
  } catch (error) {
    console.warn(
      `⚠︎  entries.json nicht lesbar (${String(error)}) — starte mit einer leeren Liste.`,
    );
    return [];
  }
}

function readArticles(): NewsArticle[] {
  try {
    const raw: unknown = JSON.parse(readFileSync(ARTICLES_FILE, 'utf8'));
    const { accepted, rejected } = validateArticleBatch(raw);
    if (rejected.length) {
      console.warn(`⚠︎  ${rejected.length} bestehende Artikel sind ungültig und werden ignoriert.`);
    }
    return accepted;
  } catch (error) {
    console.warn(
      `⚠︎  articles.json nicht lesbar (${String(error)}) — starte mit einer leeren Liste.`,
    );
    return [];
  }
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const today = new Date().toISOString().slice(0, 10);
  const existing = readGenerated();
  const existingArticles = readArticles();
  const catalog = [...curatedCatalog, ...existing];
  const knownArticleIds = new Set(
    [...curatedArticles, ...existingArticles].map((article) => article.id),
  );

  console.log(
    `▸ Themenwelt: ${args.domain} · Limit: ${args.max} · Katalog: ${catalog.length} Einträge`,
  );

  const run = await runCatalogAgent({
    domain: args.domain,
    catalog,
    maxEntries: args.max,
    today,
    knownArticleIds,
    ...(args.model ? { model: args.model } : {}),
  });

  console.log(
    `▸ ${run.rounds} Runden · ${run.inputTokens} Eingabe-Token · ${run.outputTokens} Ausgabe-Token · Ende: ${run.stopReason}`,
  );
  if (run.closingText) console.log(`▸ Agent: ${run.closingText}`);

  for (const entry of run.rejected) {
    console.log(`✕ ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
  }
  for (const error of run.articleErrors) console.log(`✕ Artikel: ${error}`);

  const merged = mergeGenerated(
    existing,
    run.accepted,
    new Set(curatedCatalog.map((gear) => gear.id)),
  );

  for (const gear of merged.added) {
    console.log(
      `✓ ${gear.id} — ${gear.brand} ${gear.name} (${gear.category}, ${gear.availability ?? 'neu'})`,
    );
  }
  for (const id of merged.skipped) console.log(`· ${id} war bereits im Katalog`);

  const addedIds = new Set(merged.added.map((gear) => gear.id));
  // Ein Artikel ohne die Einträge, über die er schreibt, wäre ein Text ins Leere.
  const article =
    run.article && run.article.entryIds.some((id) => addedIds.has(id)) ? run.article : undefined;
  if (run.article && !article) {
    console.log('· Artikel verworfen: seine Einträge sind nicht neu in den Katalog gekommen.');
  }

  const news = mergeNews(
    existingArticles,
    article,
    new Set(curatedArticles.map((entry) => entry.id)),
  );
  if (news.added) console.log(`✓ Artikel „${news.added.title}"`);

  if (merged.added.length === 0 && !news.added) {
    console.log('▸ Nichts Neues — die generierten Dateien bleiben unverändert.');
    return;
  }

  if (args.dryRun) {
    console.log(
      `▸ Probelauf: ${merged.added.length} Einträge und ${news.added ? 1 : 0} Artikel würden geschrieben.`,
    );
    return;
  }

  if (merged.added.length > 0) {
    writeFileSync(GENERATED_FILE, `${JSON.stringify(merged.entries, null, 2)}\n`, 'utf8');
    console.log(
      `▸ ${merged.added.length} Einträge geschrieben — entries.json hat jetzt ${merged.entries.length}.`,
    );
  }
  if (news.added) {
    writeFileSync(ARTICLES_FILE, `${JSON.stringify(news.articles, null, 2)}\n`, 'utf8');
    console.log(`▸ Artikel geschrieben — articles.json hat jetzt ${news.articles.length}.`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
