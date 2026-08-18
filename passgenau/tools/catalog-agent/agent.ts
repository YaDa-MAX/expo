import Anthropic from '@anthropic-ai/sdk';
import { betaTool } from '@anthropic-ai/sdk/helpers/beta/json-schema';

import { buildDomainBrief, renderBriefForModel } from './brief';
import { validateGearBatch, type RejectedEntry } from '../../src/catalog/validate';
import type { DomainId, Gear } from '../../src/domain/types';
import type { NewsArticle } from '../../src/news/types';
import { validateArticle } from '../../src/news/validate';

/**
 * The daily catalog agent.
 *
 * It searches the web for gear that is on the market but missing from the
 * catalog, and proposes entries through a tool. The tool does not just record
 * the proposal — it validates it and hands the errors straight back, so the
 * model can correct itself inside the same run instead of producing a batch
 * that a human has to fix later.
 *
 * The proposal schema deliberately leaves `attributes` open: which keys are
 * legal depends on the category, which `strict: true` cannot express. The
 * validator closes that gap, and the feedback loop makes it self-correcting.
 */

export const DEFAULT_MODEL = 'claude-opus-5';

export interface AgentOptions {
  domain: DomainId;
  /** Everything already in the catalog — curated plus previously generated. */
  catalog: Gear[];
  /** Upper bound on entries per run, to keep a daily diff reviewable. */
  maxEntries: number;
  /** ISO date stamped onto every accepted entry. */
  today: string;
  model?: string;
  maxIterations?: number;
  /** Article ids that already exist, so the agent cannot reuse one. */
  knownArticleIds?: Set<string>;
  client?: Anthropic;
}

export interface AgentRun {
  accepted: Gear[];
  rejected: RejectedEntry[];
  /** Die Einordnung zu den Neuzugängen — fehlt, wenn nichts angenommen wurde. */
  article?: NewsArticle;
  articleErrors: string[];
  rounds: number;
  stopReason: string | null;
  inputTokens: number;
  outputTokens: number;
  closingText: string;
}

const SYSTEM_PROMPT = `Du pflegst den Produktkatalog der App PassGenau. Die App prüft, ob Equipment
zusammenpasst — dafür zählen ausschließlich die Eigenschaften, die die jeweilige Kategorie definiert.

Deine Aufgabe: finde Geräte, die aktuell frei am Markt erhältlich sind — neu im Handel, als Auslaufmodell
oder über Reseller und den Gebrauchtmarkt — und die im Katalog noch fehlen. Trage sie über das Werkzeug ein.

Regeln, ohne Ausnahme:
- Recherchiere jedes Gerät mit der Websuche. Übernimm nur Eigenschaften, die du in einer Quelle gesehen hast.
- Kannst du eine Pflichteigenschaft nicht belegen, lass den Eintrag weg. Ein fehlender Eintrag ist harmlos,
  ein falsches Bajonett oder Akkusystem führt jemanden zu einem Fehlkauf.
- Nutze ausschließlich die Eigenschaftsnamen und die erlaubten Werte aus der Spezifikation. Erfinde keine
  zusätzlichen Felder — sie werden von keiner Regel gelesen und der Eintrag wird abgelehnt.
- id: kleingeschriebener Slug aus Marke und Modell, eindeutig, z. B. "sony-a7v".
- priceEur: grober Straßenpreis in Euro in Deutschland, nur zur Einordnung.
- tier: 0–100, wie stark das Gerät innerhalb seiner eigenen Kategorie ist. Orientiere dich an den
  bestehenden Einträgen derselben Kategorie.
- availability: "neu", "auslauf" oder "gebraucht".
- sourceUrl: die https-Adresse, aus der du die Daten hast.
- Bevorzuge Geräte, die für Kompatibilität etwas ändern: ein neues Bajonett, ein neuer Sockel, ein neues
  Akkusystem, ein anderer Bandanstoß. Eine weitere Farbvariante bringt niemandem etwas.

Wird ein Eintrag abgelehnt, nennt dir das Werkzeug den Grund. Korrigiere ihn und rufe das Werkzeug erneut
auf.

Hast du am Ende mindestens einen Eintrag im Katalog, schreibe genau einen Artikel für die Rubrik
„Neuheiten" und übergib ihn dem zweiten Werkzeug. Er wird automatisch in die Themenwelt dieses Laufs
einsortiert. Was der Artikel leisten soll:
- Ordne die Neuzugänge ein, statt sie aufzuzählen. Die Frage, die er beantwortet, lautet: was heißt das für
  jemanden, der in dieser Themenwelt schon etwas besitzt?
- Nenne konkret, was zusammenpasst und was nicht — Bajonett, Sockel, Bandbreite, Akkusystem. Genau dort
  liegt der Nutzen, und genau das steht in keinem Herstellertext.
- Schreib in ganzen Sätzen und in der Sprache der App: sachlich, ohne Werbung, ohne Superlative.
- Zwei bis drei Absätze reichen. Ein Artikel, der nichts erklärt, ist schlechter als gar keiner.

Zum Schluss fasse in zwei Sätzen zusammen, was du hinzugefügt hast und was du bewusst weggelassen hast.`;

const ENTRY_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Eindeutiger Slug, z. B. "canon-eos-r6-iii"' },
    domain: { type: 'string', description: 'Die Themenwelt aus der Spezifikation' },
    category: { type: 'string', description: 'Eine category aus der Spezifikation' },
    brand: { type: 'string' },
    name: { type: 'string', description: 'Modellname ohne die Marke' },
    tier: { type: 'number', description: '0–100 innerhalb der eigenen Kategorie' },
    priceEur: { type: 'number', description: 'Grober Straßenpreis in Euro' },
    releaseYear: { type: 'integer' },
    availability: { type: 'string', enum: ['neu', 'auslauf', 'gebraucht'] },
    sourceUrl: { type: 'string', description: 'https-Beleg für die Angaben' },
    attributes: {
      type: 'object',
      description: 'Nur die Eigenschaften, die die Kategorie definiert, mit den erlaubten Werten.',
    },
  },
  required: ['id', 'domain', 'category', 'brand', 'name', 'tier', 'priceEur', 'attributes'],
} as const;

const ARTICLE_SCHEMA = {
  type: 'object',
  properties: {
    id: { type: 'string', description: 'Slug aus Themenwelt, Datum und Thema' },
    title: { type: 'string', description: 'Überschrift, 8–90 Zeichen' },
    teaser: { type: 'string', description: 'Ein Satz, der sagt, worum es geht' },
    body: {
      type: 'array',
      items: { type: 'string' },
      description: 'Zwei bis drei Absätze in ganzen Sätzen, je mindestens 80 Zeichen',
    },
    entryIds: {
      type: 'array',
      items: { type: 'string' },
      description: 'Die ids der Einträge, die du in diesem Lauf hinzugefügt hast',
    },
    sourceUrl: { type: 'string', description: 'Optionaler https-Beleg' },
  },
  required: ['id', 'title', 'teaser', 'body', 'entryIds'],
} as const;

export async function runCatalogAgent(options: AgentOptions): Promise<AgentRun> {
  const client = options.client ?? new Anthropic();
  const brief = buildDomainBrief(options.domain, options.catalog);
  const knownIds = new Set(options.catalog.map((gear) => gear.id));

  const accepted: Gear[] = [];
  const rejected: RejectedEntry[] = [];
  let article: NewsArticle | undefined;
  let articleErrors: string[] = [];

  const proposeTool = betaTool({
    name: 'katalog_eintraege_vorschlagen',
    description:
      'Trägt recherchierte Geräte in den Katalog ein. Antwortet mit den angenommenen ids und, für ' +
      'abgelehnte Einträge, mit dem konkreten Grund. Abgelehnte Einträge kannst du korrigiert erneut senden.',
    inputSchema: {
      type: 'object',
      properties: {
        eintraege: {
          type: 'array',
          items: ENTRY_SCHEMA,
          description: 'Die vorgeschlagenen Geräte',
        },
      },
      required: ['eintraege'],
    },
    run: async (input: { eintraege?: unknown }) => {
      const stamped = Array.isArray(input.eintraege)
        ? input.eintraege.map((entry) =>
            entry && typeof entry === 'object'
              ? { ...(entry as Record<string, unknown>), origin: 'agent', addedOn: options.today }
              : entry,
          )
        : input.eintraege;

      const result = validateGearBatch(stamped, { knownIds });
      const room = Math.max(0, options.maxEntries - accepted.length);
      const taken = result.accepted.slice(0, room);
      const overflow = result.accepted.slice(room);

      for (const gear of taken) {
        accepted.push(gear);
        knownIds.add(gear.id);
      }
      rejected.push(...result.rejected);

      return JSON.stringify({
        angenommen: taken.map((gear) => gear.id),
        abgelehnt: result.rejected.map((entry) => ({ id: entry.id, fehler: entry.errors })),
        ...(overflow.length
          ? { nichtUebernommen: `Tageslimit von ${options.maxEntries} Einträgen erreicht.` }
          : {}),
        offen: Math.max(0, options.maxEntries - accepted.length),
      });
    },
  });

  const articleTool = betaTool({
    name: 'neuheiten_artikel_schreiben',
    description:
      'Nimmt genau einen Artikel entgegen, der die heutigen Neuzugänge in ihre Themenwelt einordnet. ' +
      'Themenwelt, Datum und Herkunft werden automatisch gesetzt. Antwortet mit Fehlern, falls der Text ' +
      'die Anforderungen nicht erfüllt — dann kannst du ihn überarbeitet erneut schicken.',
    inputSchema: ARTICLE_SCHEMA,
    run: async (input: Record<string, unknown>) => {
      if (accepted.length === 0) {
        return JSON.stringify({
          abgelehnt:
            'Es wurde noch kein Eintrag angenommen — ohne Neuzugänge gibt es nichts einzuordnen.',
        });
      }

      // Themenwelt, Datum und Herkunft bestimmt der Lauf, nicht das Modell:
      // ein Artikel darf nicht in der falschen Welt landen oder rückdatiert werden.
      const candidate = {
        ...input,
        domain: options.domain,
        date: options.today,
        origin: 'agent' as const,
      };

      const result = validateArticle(candidate, {
        knownIds: options.knownArticleIds ?? new Set(),
        knownEntryIds: new Set(accepted.map((gear) => gear.id)),
      });

      if (!result.ok) {
        articleErrors = result.errors;
        return JSON.stringify({ abgelehnt: result.errors });
      }

      article = result.article;
      articleErrors = [];
      return JSON.stringify({ angenommen: article.id, hinweis: 'Der Artikel ist gespeichert.' });
    },
  });

  const params = {
    model: options.model ?? DEFAULT_MODEL,
    max_tokens: 16000,
    thinking: { type: 'adaptive' as const },
    output_config: { effort: 'high' as const },
    system: SYSTEM_PROMPT,
    tools: [
      proposeTool,
      articleTool,
      { type: 'web_search_20260209' as const, name: 'web_search' as const, max_uses: 12 },
    ],
    messages: [
      {
        role: 'user' as const,
        content: [
          `Heute ist ${options.today}.`,
          `Ergänze bis zu ${options.maxEntries} fehlende Geräte in dieser Themenwelt.`,
          '',
          renderBriefForModel(brief),
        ].join('\n'),
      },
    ],
    max_iterations: options.maxIterations ?? 12,
  };

  const runner = client.beta.messages.toolRunner(params);

  let rounds = 0;
  for await (const message of runner) {
    rounds += 1;
    // The runner only continues after a client tool returns; a server-tool
    // pause would otherwise end the loop with a silently truncated answer.
    if (message.stop_reason === 'pause_turn') {
      runner.pushMessages({ role: 'assistant', content: message.content });
    }
  }

  const finalMessage = await runner.done();
  const closingText = finalMessage.content
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
    .trim();

  return {
    accepted,
    rejected,
    ...(article ? { article } : {}),
    articleErrors,
    rounds,
    stopReason: finalMessage.stop_reason,
    inputTokens: finalMessage.usage.input_tokens,
    outputTokens: finalMessage.usage.output_tokens,
    closingText,
  };
}
