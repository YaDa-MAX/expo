/**
 * The API the published demo page talks to.
 *
 * It bundles the real engine, the real rules and the real catalog — the page
 * is not a mock-up of the app's logic, it runs it. Everything crossing this
 * boundary is plain serialisable data so the page stays simple HTML and JS.
 */

import { catalog, catalogByDomain, curatedCatalog } from '../src/catalog';
import { FRESH_DAYS, isRecent, recentEntries } from '../src/catalog/freshness';
import { matchesQuery } from '../src/catalog/search';
import { allRules, categoryLabel, domains as domainDefs } from '../src/domain';
import type { DomainId, Gear, InventoryItem } from '../src/domain/types';
import { assessInventory } from '../src/engine/assess';
import { suggest, type SuggestionKind } from '../src/engine/suggest';
import { articles as allArticles, entriesOf } from '../src/news';

export interface DomainInfo {
  id: DomainId;
  label: string;
  icon: string;
  tagline: string;
  entries: number;
  rules: number;
}

export interface GearInfo {
  id: string;
  brand: string;
  name: string;
  category: string;
  categoryLabel: string;
  priceEur?: number;
  availability?: string;
  origin?: string;
  addedOn?: string;
  isNew: boolean;
}

export interface ArticleInfo {
  id: string;
  domain: DomainId;
  domainLabel: string;
  domainIcon: string;
  date: string;
  title: string;
  teaser: string;
  body: string[];
  origin: string;
  entries: GearInfo[];
}

export interface FindingInfo {
  aspect: string;
  kind: string;
  verdict: string;
  message: string;
  hint?: string;
}

export interface PairInfo {
  a: GearInfo;
  b: GearInfo;
  verdict: string;
  findings: FindingInfo[];
}

export interface SuggestionInfo {
  item: GearInfo;
  kind: SuggestionKind;
  verdict: string;
  headline: string;
  reasons: FindingInfo[];
}

function toInfo(gear: Gear): GearInfo {
  return {
    id: gear.id,
    brand: gear.brand,
    name: gear.name,
    category: gear.category,
    categoryLabel: categoryLabel(gear),
    ...(gear.priceEur === undefined ? {} : { priceEur: gear.priceEur }),
    ...(gear.availability === undefined ? {} : { availability: gear.availability }),
    ...(gear.origin === undefined ? {} : { origin: gear.origin }),
    ...(gear.addedOn === undefined ? {} : { addedOn: gear.addedOn }),
    isNew: isRecent(gear),
  };
}

function own(id: string): InventoryItem | undefined {
  const item = catalog.find((gear) => gear.id === id);
  return item ? { ...item, catalogId: item.id, addedAt: 0 } : undefined;
}

export const domains: DomainInfo[] = domainDefs.map((domain) => ({
  id: domain.id,
  label: domain.label,
  icon: domain.icon,
  tagline: domain.tagline,
  entries: catalogByDomain(domain.id).length,
  rules: domain.rules.length,
}));

export const stats = {
  entries: catalog.length,
  curated: curatedCatalog.length,
  agent: catalog.filter((gear) => gear.origin === 'agent').length,
  rules: allRules.length,
  domains: domainDefs.length,
  fresh: recentEntries(catalog).length,
  articles: allArticles.length,
  freshDays: FRESH_DAYS,
};

/** Die Rubrik „Neuheiten": Artikel mit den Einträgen, um die es geht. */
export const news: ArticleInfo[] = allArticles.map((article) => {
  const domain = domainDefs.find((entry) => entry.id === article.domain);
  return {
    id: article.id,
    domain: article.domain,
    domainLabel: domain?.label ?? article.domain,
    domainIcon: domain?.icon ?? '',
    date: article.date,
    title: article.title,
    teaser: article.teaser,
    body: article.body,
    origin: article.origin,
    entries: entriesOf(article).map(toInfo),
  };
});

/** Catalog of one Themenwelt, optionally narrowed by the search box. */
export function search(domain: DomainId, query: string, limit = 40): GearInfo[] {
  return catalogByDomain(domain)
    .filter((gear) => matchesQuery(gear, query))
    .slice(0, limit)
    .map(toInfo);
}

export function assess(ids: string[]): {
  pairs: PairInfo[];
  statusById: Record<string, string>;
  conflicts: number;
  warnings: number;
} {
  const inventory = ids.map(own).filter((item): item is InventoryItem => item !== undefined);
  const result = assessInventory(inventory, allRules);

  return {
    pairs: result.pairs.map((pair) => ({
      a: toInfo(pair.a),
      b: toInfo(pair.b),
      verdict: pair.verdict,
      findings: pair.findings.map((finding) => ({
        aspect: finding.aspect,
        kind: finding.kind,
        verdict: finding.verdict,
        message: finding.message,
        ...(finding.hint === undefined ? {} : { hint: finding.hint }),
      })),
    })),
    statusById: result.statusById,
    conflicts: result.conflictCount,
    warnings: result.warningCount,
  };
}

export function recommend(ids: string[], domain: DomainId, limit = 6): SuggestionInfo[] {
  const inventory = ids.map(own).filter((item): item is InventoryItem => item !== undefined);

  return suggest({ inventory, catalog, rules: allRules, domain, limit }).map((entry) => ({
    item: toInfo(entry.item),
    kind: entry.kind,
    verdict: entry.verdict,
    headline: entry.headline,
    reasons: entry.relatedPairs.flatMap((pair) =>
      pair.findings.map((finding) => ({
        aspect: finding.aspect,
        kind: finding.kind,
        verdict: finding.verdict,
        message: finding.message,
        ...(finding.hint === undefined ? {} : { hint: finding.hint }),
      })),
    ),
  }));
}

/** A setup that shows the engine doing something interesting straight away. */
export const presets: Record<DomainId, string[]> = {
  camera: ['sony-a7iv', 'canon-rf-24-105-f4l', 'sony-e-16-55-g', 'sandisk-extreme-pro-sd-uhs-ii'],
  pc: [
    'amd-ryzen-7-9800x3d',
    'asus-tuf-z790-plus-wifi',
    'gskill-trident-z5-neo-32',
    'noctua-nh-d15-g2',
  ],
  style: [
    'hamilton-khaki-field-mechanical',
    'barton-leather-qr-22',
    'oxford-black-leather',
    'running-sneaker-grey',
  ],
  tools: ['bosch-gsr-18v-55', 'makita-bl1850b', 'bosch-sds-plus-5x-set', 'bosch-procore-18v-8'],
};
