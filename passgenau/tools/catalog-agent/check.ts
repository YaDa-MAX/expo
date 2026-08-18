import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { curatedCatalog } from '../../src/catalog';
import { validateGearBatch } from '../../src/catalog/validate';

/**
 * Validates the agent-written catalog file on its own, so CI can fail the run
 * before anything is committed. `npm run catalog:check`
 */

const here = dirname(fileURLToPath(import.meta.url));
const GENERATED_FILE = join(here, '..', '..', 'src', 'catalog', 'generated', 'entries.json');

const raw: unknown = JSON.parse(readFileSync(GENERATED_FILE, 'utf8'));
const { accepted, rejected } = validateGearBatch(raw, {
  knownIds: new Set(curatedCatalog.map((gear) => gear.id)),
});

for (const entry of rejected) {
  console.error(`✕ ${entry.id ?? `#${entry.index}`}: ${entry.errors.join('; ')}`);
}

if (rejected.length) {
  console.error(`\n${rejected.length} von ${rejected.length + accepted.length} Einträgen sind ungültig.`);
  process.exitCode = 1;
} else {
  console.log(`✓ ${accepted.length} generierte Einträge sind gültig.`);
}
