import type Anthropic from '@anthropic-ai/sdk';

import { runCatalogAgent } from '../agent';
import { curatedCatalog } from '../../../src/catalog';

/**
 * Drives the agent against a stubbed client, so the loop, the stamping and the
 * validation feedback are covered without spending a token.
 */

interface Step {
  /** Arguments the model "passes" to the proposal tool on this round. */
  call?: unknown;
  /** Arguments passed to the article tool on this round. */
  article?: unknown;
  stopReason?: string;
}

function stubClient(steps: Step[], toolResults: string[]) {
  const pushed: unknown[] = [];

  const client = {
    beta: {
      messages: {
        toolRunner(params: {
          tools: { name?: string; run?: (input: unknown) => Promise<string> }[];
        }) {
          const propose = params.tools.find(
            (entry) => entry.name === 'katalog_eintraege_vorschlagen',
          );
          const write = params.tools.find((entry) => entry.name === 'neuheiten_artikel_schreiben');
          return {
            async *[Symbol.asyncIterator]() {
              for (const step of steps) {
                if (step.call !== undefined && propose?.run) {
                  toolResults.push(await propose.run(step.call));
                }
                if (step.article !== undefined && write?.run) {
                  toolResults.push(await write.run(step.article));
                }
                yield { stop_reason: step.stopReason ?? 'tool_use', content: [] };
              }
            },
            pushMessages(message: unknown) {
              pushed.push(message);
            },
            async done() {
              return {
                stop_reason: 'end_turn',
                content: [{ type: 'text', text: 'Zwei Einträge ergänzt.' }],
                usage: { input_tokens: 100, output_tokens: 200 },
              };
            },
          };
        },
      },
    },
  };

  return { client: client as unknown as Anthropic, pushed };
}

const good = {
  id: 'testmarke-neu',
  domain: 'camera',
  category: 'camera-body',
  brand: 'Testmarke',
  name: 'Neu',
  tier: 60,
  priceEur: 1200,
  availability: 'neu',
  sourceUrl: 'https://example.com/neu',
  attributes: { mount: 'Sony E', sensor: 'Vollformat' },
};

function run(steps: Step[], maxEntries = 6) {
  const toolResults: string[] = [];
  const { client, pushed } = stubClient(steps, toolResults);
  return runCatalogAgent({
    domain: 'camera',
    catalog: curatedCatalog,
    maxEntries,
    today: '2026-08-18',
    client,
  }).then((result) => ({ result, toolResults, pushed }));
}

describe('runCatalogAgent', () => {
  it('accepts a well-formed proposal and stamps it as agent output', async () => {
    const { result } = await run([{ call: { eintraege: [good] } }]);
    expect(result.accepted).toHaveLength(1);
    expect(result.accepted[0].origin).toBe('agent');
    expect(result.accepted[0].addedOn).toBe('2026-08-18');
    expect(result.accepted[0].id).toBe('testmarke-neu');
  });

  it('hands validation errors straight back to the model', async () => {
    const broken = { ...good, id: 'kaputt', attributes: { mount: 'Gibt es nicht' } };
    const { result, toolResults } = await run([{ call: { eintraege: [broken] } }]);

    expect(result.accepted).toHaveLength(0);
    const feedback = JSON.parse(toolResults[0]);
    expect(feedback.abgelehnt[0].id).toBe('kaputt');
    expect(feedback.abgelehnt[0].fehler.join()).toContain('mount');
  });

  it('lets the model fix a rejected entry in a second round', async () => {
    const broken = { ...good, attributes: { mount: 'Gibt es nicht' } };
    const { result } = await run([
      { call: { eintraege: [broken] } },
      { call: { eintraege: [good] } },
    ]);
    expect(result.accepted.map((gear) => gear.id)).toEqual(['testmarke-neu']);
  });

  it('refuses an id the catalog already uses', async () => {
    const { result } = await run([{ call: { eintraege: [{ ...good, id: 'sony-a7iv' }] } }]);
    expect(result.accepted).toHaveLength(0);
    expect(result.rejected[0].errors.join()).toContain('bereits');
  });

  it('stops taking entries once the daily limit is reached', async () => {
    const batch = [good, { ...good, id: 'testmarke-zwei' }, { ...good, id: 'testmarke-drei' }];
    const { result, toolResults } = await run([{ call: { eintraege: batch } }], 2);

    expect(result.accepted).toHaveLength(2);
    expect(JSON.parse(toolResults[0]).nichtUebernommen).toContain('Tageslimit');
  });

  it('resumes a turn the web search paused instead of ending silently', async () => {
    const { pushed, result } = await run([
      { stopReason: 'pause_turn' },
      { call: { eintraege: [good] } },
    ]);
    expect(pushed).toHaveLength(1);
    expect(result.rounds).toBe(2);
  });

  it('reports what the run cost and how it ended', async () => {
    const { result } = await run([{ call: { eintraege: [good] } }]);
    expect(result.inputTokens).toBe(100);
    expect(result.outputTokens).toBe(200);
    expect(result.stopReason).toBe('end_turn');
    expect(result.closingText).toContain('Einträge');
  });
});

const article = {
  id: 'kamera-2026-08-18-neuzugang',
  title: 'Ein Gehäuse, das an vorhandene Objektive passt',
  teaser: 'Was der Neuzugang für bestehende Sammlungen bedeutet, und wo er nicht hilft.',
  body: [
    'Das neue Gehäuse nutzt ein Bajonett, das im Katalog längst vertreten ist. Wer bereits Objektive dieser Reihe besitzt, kann sie ohne Adapter weiterverwenden — der Wechsel kostet also nur das Gehäuse selbst.',
    'Beim Kartenschacht lohnt der zweite Blick: er nimmt nur das langsamere Format auf. Für Serienbilder und hohe Videodatenraten ist das die Stelle, an der es im Alltag zuerst klemmt.',
  ],
  entryIds: ['testmarke-neu'],
  sourceUrl: 'https://example.com/neu',
};

describe('der Neuheiten-Artikel', () => {
  it('wird angenommen, wenn er sich auf angenommene Einträge bezieht', async () => {
    const { result } = await run([{ call: { eintraege: [good] } }, { article }]);
    expect(result.article?.id).toBe('kamera-2026-08-18-neuzugang');
    expect(result.article?.body).toHaveLength(2);
  });

  it('wird in die Themenwelt des Laufs einsortiert, egal was das Modell schickt', async () => {
    const { result } = await run([
      { call: { eintraege: [good] } },
      { article: { ...article, domain: 'tools', date: '1999-01-01', origin: 'kuratiert' } },
    ]);
    expect(result.article?.domain).toBe('camera');
    expect(result.article?.date).toBe('2026-08-18');
    expect(result.article?.origin).toBe('agent');
  });

  it('wird abgelehnt, solange kein Eintrag angenommen wurde', async () => {
    const { result, toolResults } = await run([{ article }]);
    expect(result.article).toBeUndefined();
    expect(toolResults[0]).toContain('kein');
  });

  it('darf sich nur auf Einträge dieses Laufs beziehen', async () => {
    const { result, toolResults } = await run([
      { call: { eintraege: [good] } },
      { article: { ...article, entryIds: ['sony-a7iv'] } },
    ]);
    expect(result.article).toBeUndefined();
    expect(toolResults[1]).toContain('sony-a7iv');
  });

  it('meldet einen zu dünnen Text zurück statt ihn zu übernehmen', async () => {
    const { result, toolResults } = await run([
      { call: { eintraege: [good] } },
      { article: { ...article, body: ['zu kurz'] } },
    ]);
    expect(result.article).toBeUndefined();
    expect(toolResults[1]).toContain('body');
  });

  it('lässt einen abgelehnten Artikel im zweiten Anlauf zu', async () => {
    const { result } = await run([
      { call: { eintraege: [good] } },
      { article: { ...article, body: ['zu kurz'] } },
      { article },
    ]);
    expect(result.article?.id).toBe('kamera-2026-08-18-neuzugang');
  });
});
