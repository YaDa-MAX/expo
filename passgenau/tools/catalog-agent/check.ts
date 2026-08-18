import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { curatedCatalog } from '../../src/catalog';
import { validateGearBatch } from '../../src/catalog/validate';
import { curatedArticles } from '../../src/news/curated';
import { validateArticleBatch } from '../../src/news/validate';

/**
 * Validates the agent-written catalog file on its own, so CI can fail the run
 * before anything is committed. `npm run catalog:check`
 */

const here = dirname(fileURLToPath(import.meta.url));
const GENERATED_FILE = join(here, '..', '..', 'src', 'catalog', 'generated', 'entries.json');
const ARTICLES_FILE = join(here, '..', '..', 'src', 'news', 'generated', 'articles.json');

const raw: unknown = JSON.parse(readFileSync(GENERATED_FILE, 'utf8'));
const { accepted, rejected } = validateGearBatch(raw, {
  knownIds: new Set(curatedCatalog.map((gear) => gear.id)),
});

const rawArticles: unknown = JSON.parse(readFileSync(ARTICLES_FILE, 'utf8'));
const articles = validateArticleBatch(rawArticles, {
  knownIds: new Set(curatedArticles.map((article) => article.id)),
  knownEntryIds: new Set([...curatedCatalog, ...accepted].map((gear) => gear.id)),
});

for (const entry of rejected) {
  console.error(`✕ Eintrag ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
}
for (const entry of articles.rejected) {
  console.error(`✕ Artikel ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
}

const broken = rejected.length + articles.rejected.length;
if (broken > 0) {
  console.error(`\n${broken} generierte Datensätze sind ungültig.`);
  process.exitCode = 1;
} else {
  console.log(
    `✓ ${accepted.length} generierte Einträge und ${articles.accepted.length} Artikel sind gültig.`,
  );
}
