import { useMemo } from 'react';

import { catalog } from '../catalog';
import { allRules } from '../domain';
import type { DomainId, Gear } from '../domain/types';
import {
  assessCandidate,
  assessInventory,
  type CandidateAssessment,
  type InventoryAssessment,
} from '../engine/assess';
import { suggest, type Suggestion } from '../engine/suggest';
import { useInventory } from '../store/inventory';

/** Compatibility of everything the user owns with everything else they own. */
export function useInventoryAssessment(): InventoryAssessment {
  const { items } = useInventory();
  return useMemo(() => assessInventory(items, allRules), [items]);
}

/** What the market has to offer for the setup, ranked. */
export function useSuggestions(domain?: DomainId, limit?: number): Suggestion[] {
  const { items } = useInventory();
  return useMemo(
    () => suggest({ inventory: items, catalog, rules: allRules, domain, limit }),
    [items, domain, limit],
  );
}

/** How one market item would fit into the setup. */
export function useCandidateAssessment(
  candidate: Gear | undefined,
): CandidateAssessment | undefined {
  const { items } = useInventory();
  return useMemo(() => {
    if (!candidate) return undefined;
    return assessCandidate(
      candidate,
      items.filter((item) => item.domain === candidate.domain),
      allRules,
    );
  }, [candidate, items]);
}
