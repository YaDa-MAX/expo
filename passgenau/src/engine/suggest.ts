import { assessCandidate, assessInventory } from './assess';
import type { DomainId, Gear, InventoryItem, PairAssessment, Rule, Verdict } from '../domain/types';

/**
 * `extension` adds a category the user does not own yet, `upgrade` replaces
 * something owned with a clearly stronger part, `alternative` is a sibling at
 * roughly the same level.
 */
export type SuggestionKind = 'extension' | 'upgrade' | 'alternative';

export interface Suggestion {
  item: Gear;
  kind: SuggestionKind;
  verdict: Verdict;
  /** Owned items this candidate was actually checked against. */
  relatedPairs: PairAssessment[];
  /** `Gear.id` of the owned item an upgrade or alternative refers to. */
  relatedOwnedId?: string;
  score: number;
  headline: string;
}

export interface SuggestOptions {
  inventory: InventoryItem[];
  catalog: Gear[];
  rules: Rule[];
  /** Restrict the result to a single Themenwelt. */
  domain?: DomainId;
  limit?: number;
}

/**
 * How far a candidate's tier has to exceed the owned one before we call it an
 * upgrade rather than an alternative. Anything that far *below* the owned tier
 * is dropped — nobody needs to be sold a downgrade.
 */
export const UPGRADE_TIER_GAP = 8;

const DEFAULT_TIER = 50;
const KIND_BONUS: Record<SuggestionKind, number> = { upgrade: 8, extension: 4, alternative: 0 };

function tierOf(item: Gear): number {
  return item.tier ?? DEFAULT_TIER;
}

function headlineFor(
  kind: SuggestionKind,
  related: Gear | undefined,
  relatedFits: boolean,
  pairs: PairAssessment[],
) {
  // Selling an "upgrade" over a part that does not even work in the setup would
  // be misleading — that is a replacement.
  if (related && !relatedFits) return `Ersatz für ${related.name}`;
  if (kind === 'upgrade') return `Upgrade für ${related?.name ?? 'dein Setup'}`;
  if (kind === 'alternative') return `Alternative zu ${related?.name ?? 'deinem Setup'}`;
  if (pairs.length === 1) return `Ergänzung zu ${pairs[0].b.name}`;
  return `Passt zu ${pairs.length} Teilen deines Setups`;
}

/**
 * Picks the gear from the market that is worth buying for the setup the user
 * already owns: extensions, upgrades and alternatives, never a conflict.
 */
export function suggest({
  inventory,
  catalog,
  rules,
  domain,
  limit,
}: SuggestOptions): Suggestion[] {
  if (inventory.length === 0) return [];

  const ownedCatalogIds = new Set(inventory.map((item) => item.catalogId).filter(Boolean));
  const ownedDomains = new Set(inventory.map((item) => item.domain));
  // Gear that already conflicts with the setup is a poor yardstick for an
  // upgrade — measure against what the user can actually use.
  const ownedStatus = assessInventory(inventory, rules).statusById;
  const suggestions: Suggestion[] = [];

  for (const candidate of catalog) {
    if (domain && candidate.domain !== domain) continue;
    if (!ownedDomains.has(candidate.domain)) continue;
    if (ownedCatalogIds.has(candidate.id)) continue;

    const domainInventory = inventory.filter((item) => item.domain === candidate.domain);
    const assessment = assessCandidate(candidate, domainInventory, rules);
    if (assessment.verdict === 'incompatible') continue;

    const sameCategory = domainInventory.filter((item) => item.category === candidate.category);
    let kind: SuggestionKind;
    let related: InventoryItem | undefined;

    if (sameCategory.length === 0) {
      // Only suggest a new category when some rule actually ties it to the setup.
      if (assessment.relatedPairs.length === 0) continue;
      kind = 'extension';
    } else {
      const usable = sameCategory.filter((item) => ownedStatus[item.id] !== 'incompatible');
      related = (usable.length > 0 ? usable : sameCategory).reduce((best, item) =>
        tierOf(item) > tierOf(best) ? item : best,
      );
      const delta = tierOf(candidate) - tierOf(related);
      if (delta >= UPGRADE_TIER_GAP) kind = 'upgrade';
      else if (delta > -UPGRADE_TIER_GAP) kind = 'alternative';
      else continue;
    }

    const verdict: Verdict = assessment.verdict === 'unrelated' ? 'compatible' : assessment.verdict;

    suggestions.push({
      item: candidate,
      kind,
      verdict,
      relatedPairs: assessment.relatedPairs,
      relatedOwnedId: related?.id,
      score:
        (verdict === 'compatible' ? 100 : 55) +
        assessment.relatedPairs.length * 6 +
        tierOf(candidate) / 5 +
        KIND_BONUS[kind],
      headline: headlineFor(
        kind,
        related,
        related ? ownedStatus[related.id] !== 'incompatible' : true,
        assessment.relatedPairs,
      ),
    });
  }

  suggestions.sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id));
  return limit ? suggestions.slice(0, limit) : suggestions;
}
