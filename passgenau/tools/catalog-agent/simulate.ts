import type Anthropic from '@anthropic-ai/sdk';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { buildDomainBrief, renderBriefForModel } from './brief';
import { defaultPaths, runPipeline, type PipelinePaths } from './pipeline';
import { curatedCatalog } from '../../src/catalog';

/**
 * Ein Trockenlauf des Tagesagenten ohne API-Schlüssel und ohne einen Token.
 *
 *   npm run catalog:simulate            # schreibt in ein temporäres Verzeichnis
 *   npm run catalog:simulate -- --apply # schreibt in die echten generierten Dateien
 *
 * Simuliert wird ausschließlich das Modell. Alles danach — Spezifikation,
 * Werkzeuge, Validierung, Zusammenführen, Schreiben — ist derselbe Code, den der
 * Workflow ausführt: das Skript ruft `runPipeline` genauso auf wie das CLI.
 *
 * Das gescriptete Modell macht absichtlich die Fehler, die ein echtes Modell
 * macht: es erfindet einen Auswahlwert, hängt ein Feld an, das keine Regel
 * liest, vergisst eine Pflichtangabe, schlägt eine vergebene id vor und liefert
 * einen zu dünnen Artikel. Was der Lauf zeigt, ist deshalb nicht „das Modell
 * kann es", sondern „die Leitplanken greifen".
 *
 * Die Daten sind erfunden. Die Marke heißt „Simulat", damit ein Eintrag aus
 * diesem Lauf nirgends mit einem echten Produkt verwechselt werden kann.
 */

const DOMAIN = 'camera' as const;
const TODAY = new Date().toISOString().slice(0, 10);
const MAX = 3;

/** Runde 2: der erste Wurf nach der Recherche — drei von vier Einträgen sind kaputt. */
const ERSTER_WURF = [
  {
    id: 'simulat-s1',
    domain: 'camera',
    category: 'camera-body',
    brand: 'Simulat',
    name: 'S1',
    tier: 62,
    priceEur: 1899,
    releaseYear: 2026,
    availability: 'neu',
    sourceUrl: 'https://example.invalid/simulat-s1',
    attributes: {
      mount: 'Sony E',
      sensor: 'Vollformat',
      cardSlots: ['SD UHS-II', 'CFexpress Type A'],
      shoe: 'Sony Multi-Interface',
      battery: 'NP-FZ100',
      weightG: 640,
    },
  },
  {
    // Erfundener Auswahlwert plus ein Feld, das keine Regel liest.
    id: 'simulat-24-70',
    domain: 'camera',
    category: 'lens',
    brand: 'Simulat',
    name: '24–70 mm f/2.8',
    tier: 70,
    priceEur: 1099,
    availability: 'neu',
    sourceUrl: 'https://example.invalid/simulat-24-70',
    attributes: {
      mount: 'Simulat SX',
      imageCircle: 'Vollformat',
      filterThreadMm: 82,
      focalLength: '24–70 mm',
      aperture: 'f/2.8',
      stabilisierung: true,
    },
  },
  {
    // Pflichtangabe cardType fehlt.
    id: 'simulat-cfx-256',
    domain: 'camera',
    category: 'memory-card',
    brand: 'Simulat',
    name: 'CFX 256 GB',
    tier: 55,
    priceEur: 189,
    availability: 'neu',
    sourceUrl: 'https://example.invalid/simulat-cfx',
    attributes: { capacityGb: 256, speedMBs: 800 },
  },
  {
    // Eine id, die der kuratierte Katalog schon führt.
    id: 'sony-a7iv',
    domain: 'camera',
    category: 'camera-body',
    brand: 'Sony',
    name: 'α7 IV',
    tier: 80,
    priceEur: 2200,
    availability: 'neu',
    sourceUrl: 'https://example.invalid/a7iv',
    attributes: { mount: 'Sony E', sensor: 'Vollformat' },
  },
];

/** Runde 3: dieselben Geräte, nachdem das Werkzeug die Gründe genannt hat. */
const KORREKTUR = [
  {
    ...ERSTER_WURF[1],
    attributes: {
      mount: 'Sony E',
      imageCircle: 'Vollformat',
      filterThreadMm: 82,
      focalLength: '24–70 mm',
      aperture: 'f/2.8',
      weightG: 720,
    },
  },
  {
    ...ERSTER_WURF[2],
    attributes: { cardType: 'CFexpress Type A', capacityGb: 256, speedMBs: 800 },
  },
];

const DUENNER_ARTIKEL = {
  id: `kamera-${TODAY}-simulat`,
  title: 'Neues von Simulat',
  teaser: 'Drei neue Einträge im Katalog.',
  body: ['Simulat hat drei Produkte vorgestellt.'],
  entryIds: ['simulat-s1'],
};

const ARTIKEL = {
  id: `kamera-${TODAY}-simulat`,
  title: 'Ein Gehäuse an Sony E — und eine Karte, die nicht in jeden Schacht passt',
  teaser:
    'Was die drei Neuzugänge für jemanden bedeuten, der schon Objektive an Sony E besitzt, und wo der Speicher zur Falle wird.',
  body: [
    'Das S1 sitzt auf Sony E, dem im Katalog am breitesten vertretenen Bajonett. Wer dort schon Objektive hat, kann sie ohne Adapter weiterverwenden — der Wechsel kostet also nur das Gehäuse und nicht die halbe Ausrüstung. Beim Blitzschuh gilt dasselbe: Sony Multi-Interface, vorhandene Aufsteckblitze bleiben nutzbar.',
    'Das 24–70 mm deckt den Vollformat-Bildkreis ab und passt damit sowohl an das neue Gehäuse als auch an vorhandene APS-C-Bodys derselben Reihe — dort dann mit dem entsprechenden Ausschnitt. Sein Filtergewinde misst 82 Millimeter, und das ist der Punkt, an dem es im Alltag klemmt: die meisten Polfilter im Katalog sitzen auf 77 Millimetern. Ein Step-up-Ring von 77 auf 82 löst das nicht, er geht in die andere Richtung.',
    'Die CFX-Karte ist CFexpress Type A. Das S1 hat einen solchen Schacht, viele ältere Gehäuse im Katalog haben nur SD UHS-II. Wer die Karte kauft, um sie zwischen zwei Kameras zu tauschen, sollte vorher nachsehen, was die zweite Kamera aufnimmt — sonst liegt sie im falschen Body und läuft dort gar nicht.',
  ],
  entryIds: ['simulat-s1', 'simulat-24-70', 'simulat-cfx-256'],
  sourceUrl: 'https://example.invalid/simulat-s1',
};

interface Runde {
  was: string;
  call?: unknown;
  article?: unknown;
  stopReason?: string;
}

const DREHBUCH: Runde[] = [
  { was: 'Websuche läuft — der Zug pausiert', stopReason: 'pause_turn' },
  { was: 'Erster Vorschlag: vier Einträge', call: { eintraege: ERSTER_WURF } },
  { was: 'Korrektur nach der Rückmeldung', call: { eintraege: KORREKTUR } },
  { was: 'Erster Artikelentwurf', article: DUENNER_ARTIKEL },
  { was: 'Überarbeiteter Artikel', article: ARTIKEL },
];

interface Mitschrift {
  /** Zeichen der Spezifikation, die im ersten Zug an das Modell geht. */
  briefChars: number;
  /** Wie oft das Artikel-Werkzeug einen Entwurf zurückgewiesen hat. */
  artikelAbgelehnt: number;
}

/**
 * Spielt das Drehbuch anstelle des Modells ab. Die Werkzeuge, die es aufruft,
 * sind die echten — das Skript baut nur die Aufrufe, nicht die Antworten.
 */
function drehbuchClient(log: (line: string) => void, mitschrift: Mitschrift) {
  return {
    beta: {
      messages: {
        toolRunner(params: {
          messages: { content: string }[];
          tools: { name?: string; run?: (input: unknown) => Promise<string> }[];
        }) {
          mitschrift.briefChars = params.messages[0].content.length;

          const propose = params.tools.find((t) => t.name === 'katalog_eintraege_vorschlagen');
          const write = params.tools.find((t) => t.name === 'neuheiten_artikel_schreiben');

          return {
            async *[Symbol.asyncIterator]() {
              for (const [index, runde] of DREHBUCH.entries()) {
                log(`\n  Runde ${index + 1} — ${runde.was}`);
                if (runde.call !== undefined && propose?.run) {
                  log(`  → katalog_eintraege_vorschlagen`);
                  log(`  ← ${await propose.run(runde.call)}`);
                }
                if (runde.article !== undefined && write?.run) {
                  log(`  → neuheiten_artikel_schreiben`);
                  const antwort = await write.run(runde.article);
                  if (antwort.includes('abgelehnt')) mitschrift.artikelAbgelehnt += 1;
                  log(`  ← ${antwort}`);
                }
                yield { stop_reason: runde.stopReason ?? 'tool_use', content: [] };
              }
            },
            pushMessages() {
              log('  ⤷ pausierten Zug fortgesetzt');
            },
            async done() {
              return {
                stop_reason: 'end_turn',
                content: [
                  {
                    type: 'text',
                    text: 'Drei Einträge ergänzt. Eine Farbvariante des S1 habe ich weggelassen, weil sie für die Kompatibilität nichts ändert.',
                  },
                ],
                usage: { input_tokens: 0, output_tokens: 0 },
              };
            },
          };
        },
      },
    },
  } as unknown as Anthropic;
}

function abschnitt(titel: string): void {
  console.log(`\n\x1b[1m${titel}\x1b[0m`);
  console.log('─'.repeat(titel.length));
}

async function main(): Promise<void> {
  const apply = process.argv.includes('--apply');
  const paths: PipelinePaths = apply
    ? defaultPaths()
    : (() => {
        const dir = mkdtempSync(join(tmpdir(), 'passgenau-simulation-'));
        return { entries: join(dir, 'entries.json'), articles: join(dir, 'articles.json') };
      })();

  abschnitt('1 · Spezifikation, die das Modell bekommt');
  const brief = buildDomainBrief(DOMAIN, curatedCatalog);
  console.log(
    `${brief.categories.length} Kategorien · ` +
      `${brief.categories.reduce((sum, c) => sum + c.fields.length, 0)} Eigenschaften · ` +
      `${brief.categories.reduce((sum, c) => sum + c.fields.filter((f) => f.required).length, 0)} davon Pflicht · ` +
      `${brief.existingIds.length} vergebene ids`,
  );
  console.log(
    `Sie ist erzeugt, nicht gepflegt: ${renderBriefForModel(brief).length} Zeichen aus den Domänen-Definitionen.`,
  );

  abschnitt('2 · Lauf');
  const mitschrift: Mitschrift = { briefChars: 0, artikelAbgelehnt: 0 };
  const result = await runPipeline({
    domain: DOMAIN,
    max: MAX,
    today: TODAY,
    paths,
    client: drehbuchClient((line) => console.log(line), mitschrift),
    log: (line) => console.log(line),
  });

  abschnitt('3 · Was die Leitplanken abgefangen haben');
  if (result.run.rejected.length === 0) console.log('nichts — das wäre hier ein Fehler.');
  for (const entry of result.run.rejected) {
    console.log(`✕ ${entry.id ?? `#${entry.index}`}`);
    for (const error of entry.errors) console.log(`    ${error}`);
  }

  abschnitt('4 · Ergebnis');
  console.log(`Spezifikation an das Modell: ${mitschrift.briefChars} Zeichen`);
  console.log(`Angenommen:   ${result.addedEntries.map((gear) => gear.id).join(', ') || '—'}`);
  console.log(
    `Abgelehnt:    ${result.run.rejected.length} Einträge, ${mitschrift.artikelAbgelehnt} Artikelentwurf`,
  );
  console.log(`Artikel:      ${result.addedArticle ? `„${result.addedArticle.title}"` : '—'}`);
  console.log(`Geschrieben:  ${result.written ? paths.entries : 'nein'}`);

  // Der Lauf ist nur dann geglückt, wenn genau das passiert ist, was passieren
  // sollte: die drei brauchbaren Einträge drin, die drei kaputten draußen, der
  // dünne Artikel zurückgewiesen und der überarbeitete übernommen.
  const soll = [
    ['drei Einträge angenommen', result.addedEntries.length === 3],
    ['drei Vorschläge abgelehnt', result.run.rejected.length === 3],
    [
      'erfundener Auswahlwert erkannt',
      result.run.rejected.some((e) => e.errors.join().includes('Simulat SX')),
    ],
    [
      'erfundenes Feld erkannt',
      result.run.rejected.some((e) => e.errors.join().includes('stabilisierung')),
    ],
    [
      'fehlende Pflichtangabe erkannt',
      result.run.rejected.some((e) => e.errors.join().includes('cardType')),
    ],
    ['vergebene id erkannt', result.run.rejected.some((e) => e.errors.join().includes('bereits'))],
    ['dünner Artikel zurückgewiesen', mitschrift.artikelAbgelehnt === 1],
    ['alle Neuzugänge tragen origin=agent', result.addedEntries.every((g) => g.origin === 'agent')],
    [
      'alle Neuzugänge tragen das heutige Datum',
      result.addedEntries.every((g) => g.addedOn === TODAY),
    ],
    ['ein Artikel geschrieben', Boolean(result.addedArticle)],
    ['Artikel in der Themenwelt des Laufs', result.addedArticle?.domain === DOMAIN],
    ['Artikel als agent gekennzeichnet', result.addedArticle?.origin === 'agent'],
    ['beide Dateien geschrieben', result.written],
  ] as const;

  abschnitt('5 · Soll-Ist');
  let fehler = 0;
  for (const [was, ok] of soll) {
    console.log(`${ok ? '✓' : '✕'} ${was}`);
    if (!ok) fehler += 1;
  }

  if (result.written && !apply) {
    console.log(`\nGeschriebene Einträge:\n${readFileSync(paths.entries, 'utf8').slice(0, 400)}…`);
  }

  if (fehler > 0) {
    console.error(`\n${fehler} ${fehler === 1 ? 'Erwartung' : 'Erwartungen'} nicht erfüllt.`);
    process.exitCode = 1;
  } else {
    console.log(
      '\n✓ Die Kette trägt: Spezifikation → Vorschlag → Validierung → Korrektur → Artikel → Datei.',
    );
    if (apply) {
      console.log('  Die echten generierten Dateien wurden beschrieben. Zurücksetzen mit:');
      console.log(
        '  git checkout -- src/catalog/generated/entries.json src/news/generated/articles.json',
      );
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
