import type Anthropic from '@anthropic-ai/sdk';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { runPipeline } from '../pipeline';

/**
 * Covers the whole daily run end to end — agent, merge, and the two files that
 * ship to the app — with a stubbed client and a throwaway directory. This is
 * the path the workflow takes; the simulation drives exactly the same function.
 */

interface Step {
  call?: unknown;
  article?: unknown;
}

function stubClient(steps: Step[]) {
  return {
    beta: {
      messages: {
        toolRunner(params: {
          tools: { name?: string; run?: (input: unknown) => Promise<string> }[];
        }) {
          const propose = params.tools.find(
            (tool) => tool.name === 'katalog_eintraege_vorschlagen',
          );
          const write = params.tools.find((tool) => tool.name === 'neuheiten_artikel_schreiben');
          return {
            async *[Symbol.asyncIterator]() {
              for (const step of steps) {
                if (step.call !== undefined && propose?.run) await propose.run(step.call);
                if (step.article !== undefined && write?.run) await write.run(step.article);
                yield { stop_reason: 'tool_use', content: [] };
              }
            },
            pushMessages() {},
            async done() {
              return {
                stop_reason: 'end_turn',
                content: [{ type: 'text', text: 'Fertig.' }],
                usage: { input_tokens: 10, output_tokens: 20 },
              };
            },
          };
        },
      },
    },
  } as unknown as Anthropic;
}

const gear = {
  id: 'pruefmuster-eins',
  domain: 'camera',
  category: 'camera-body',
  brand: 'Prüfmuster',
  name: 'Eins',
  tier: 55,
  priceEur: 999,
  availability: 'neu',
  sourceUrl: 'https://example.com/eins',
  attributes: { mount: 'Sony E', sensor: 'Vollformat' },
};

const article = {
  id: 'kamera-2026-08-19-pruefmuster',
  title: 'Ein Gehäuse an einem Bajonett, das viele schon haben',
  teaser: 'Was der Neuzugang für vorhandene Objektive bedeutet.',
  body: [
    'Das Gehäuse sitzt auf Sony E, dem im Katalog am breitesten vertretenen Bajonett. Wer dort schon Objektive besitzt, kann sie ohne Adapter weiternutzen — der Wechsel kostet nur das Gehäuse.',
    'Der Kartenschacht nimmt SD UHS-II auf und damit nicht das schnellere CFexpress. Für lange Serien ist das die Stelle, an der es im Alltag zuerst klemmt.',
  ],
  entryIds: ['pruefmuster-eins'],
};

function makePaths() {
  const dir = mkdtempSync(join(tmpdir(), 'passgenau-pipeline-'));
  return {
    dir,
    paths: { entries: join(dir, 'entries.json'), articles: join(dir, 'articles.json') },
  };
}

describe('runPipeline', () => {
  let dir: string;
  let paths: { entries: string; articles: string };

  beforeEach(() => {
    ({ dir, paths } = makePaths());
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const options = {
    domain: 'camera' as const,
    max: 6,
    today: '2026-08-19',
    log: () => {},
  };

  it('writes the accepted entries and the article to their files', async () => {
    const result = await runPipeline({
      ...options,
      paths,
      client: stubClient([{ call: { eintraege: [gear] } }, { article }]),
    });

    expect(result.addedEntries.map((entry) => entry.id)).toEqual(['pruefmuster-eins']);
    expect(result.addedArticle?.id).toBe('kamera-2026-08-19-pruefmuster');
    expect(result.written).toBe(true);

    const written = JSON.parse(readFileSync(paths.entries, 'utf8'));
    expect(written).toHaveLength(1);
    expect(written[0].origin).toBe('agent');
    expect(written[0].addedOn).toBe('2026-08-19');
    expect(JSON.parse(readFileSync(paths.articles, 'utf8'))[0].domain).toBe('camera');
  });

  it('writes nothing on a dry run', async () => {
    const result = await runPipeline({
      ...options,
      paths,
      dryRun: true,
      client: stubClient([{ call: { eintraege: [gear] } }, { article }]),
    });

    expect(result.addedEntries).toHaveLength(1);
    expect(result.written).toBe(false);
    expect(existsSync(paths.entries)).toBe(false);
  });

  it('never rewrites an entry a previous run already published', async () => {
    writeFileSync(
      paths.entries,
      JSON.stringify([{ ...gear, origin: 'agent', addedOn: '2026-08-01', priceEur: 1499 }]),
      'utf8',
    );

    const result = await runPipeline({
      ...options,
      paths,
      client: stubClient([{ call: { eintraege: [{ ...gear, priceEur: 799 }] } }]),
    });

    // Die id ist im Katalog dieses Laufs schon vergeben, also lehnt das Werkzeug
    // sie ab, statt sie stillschweigend bis zum Zusammenführen mitzuschleppen —
    // so kann das Modell im selben Lauf einen anderen Eintrag nachreichen.
    expect(result.addedEntries).toHaveLength(0);
    expect(result.run.rejected[0].errors.join()).toContain('bereits');
    expect(result.written).toBe(false);
    expect(JSON.parse(readFileSync(paths.entries, 'utf8'))[0].priceEur).toBe(1499);
  });

  it('writes no article when nothing was accepted', async () => {
    writeFileSync(paths.entries, JSON.stringify([{ ...gear, origin: 'agent' }]), 'utf8');

    const result = await runPipeline({
      ...options,
      paths,
      client: stubClient([{ call: { eintraege: [gear] } }, { article }]),
    });

    expect(result.addedArticle).toBeUndefined();
    expect(existsSync(paths.articles)).toBe(false);
  });

  it('survives a generated file that is not readable at all', async () => {
    writeFileSync(paths.entries, 'kein JSON', 'utf8');

    const result = await runPipeline({
      ...options,
      paths,
      client: stubClient([{ call: { eintraege: [gear] } }]),
    });

    expect(result.addedEntries).toHaveLength(1);
    expect(JSON.parse(readFileSync(paths.entries, 'utf8'))).toHaveLength(1);
  });
});
