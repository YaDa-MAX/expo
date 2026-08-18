import type {
  Finding,
  Gear,
  InventoryItem,
  PairAssessment,
  Rule,
  RuleContext,
  Verdict,
} from '../domain/types';

export type ItemStatus = Verdict | 'unrelated';

const SEVERITY: Record<ItemStatus, number> = {
  unrelated: 0,
  compatible: 1,
  partial: 2,
  incompatible: 3,
};

/** The most severe of the given verdicts, or `unrelated` when there is none. */
export function worstVerdict(verdicts: ItemStatus[]): ItemStatus {
  return verdicts.reduce<ItemStatus>(
    (worst, current) => (SEVERITY[current] > SEVERITY[worst] ? current : worst),
    'unrelated',
  );
}

/**
 * Runs every rule that links the categories of `a` and `b`.
 *
 * Rules declare their pair as `between: [categoryA, categoryB]` and are always
 * called with the `between[0]` item first, so a rule never has to figure out
 * which of its two arguments is the body and which is the lens.
 */
export function assessPair(a: Gear, b: Gear, rules: Rule[], context: RuleContext): PairAssessment {
  const findings: Finding[] = [];

  if (a.domain === b.domain) {
    for (const rule of rules) {
      if (rule.domain !== a.domain) continue;

      const [first, second] = rule.between;
      let outcome = null;
      if (a.category === first && b.category === second) {
        outcome = rule.check(a, b, context);
      } else if (a.category === second && b.category === first) {
        outcome = rule.check(b, a, context);
      }

      if (outcome) {
        findings.push({ ...outcome, ruleId: rule.id, aspect: rule.aspect, kind: rule.kind });
      }
    }
  }

  return { a, b, verdict: worstVerdict(findings.map((f) => f.verdict)), findings };
}

export interface InventoryAssessment {
  /** Every pair that at least one rule had something to say about. */
  pairs: PairAssessment[];
  /** Worst verdict each item is involved in, keyed by `Gear.id`. */
  statusById: Record<string, ItemStatus>;
  conflictCount: number;
  warningCount: number;
}

/** Compares everything the user owns with everything else they own. */
export function assessInventory(inventory: InventoryItem[], rules: Rule[]): InventoryAssessment {
  const context: RuleContext = { inventory };
  const pairs: PairAssessment[] = [];
  const statusById: Record<string, ItemStatus> = {};

  for (const item of inventory) {
    statusById[item.id] = 'unrelated';
  }

  for (let i = 0; i < inventory.length; i++) {
    for (let j = i + 1; j < inventory.length; j++) {
      const a = inventory[i];
      const b = inventory[j];
      const assessment = assessPair(a, b, rules, context);
      if (assessment.verdict === 'unrelated') continue;

      pairs.push(assessment);
      statusById[a.id] = worstVerdict([statusById[a.id], assessment.verdict]);
      statusById[b.id] = worstVerdict([statusById[b.id], assessment.verdict]);
    }
  }

  return {
    pairs,
    statusById,
    conflictCount: pairs.filter((p) => p.verdict === 'incompatible').length,
    warningCount: pairs.filter((p) => p.verdict === 'partial').length,
  };
}

export interface CandidateAssessment {
  candidate: Gear;
  /** Only the owned items that some rule actually connects the candidate to. */
  relatedPairs: PairAssessment[];
  verdict: ItemStatus;
}

/** Compares a piece of gear from the market against the user's whole inventory. */
export function assessCandidate(
  candidate: Gear,
  inventory: InventoryItem[],
  rules: Rule[],
): CandidateAssessment {
  const context: RuleContext = { inventory: [...inventory, candidate] };
  const relatedPairs = inventory
    .map((owned) => assessPair(candidate, owned, rules, context))
    .filter((pair) => pair.verdict !== 'unrelated');

  return {
    candidate,
    relatedPairs,
    verdict: worstVerdict(relatedPairs.map((pair) => pair.verdict)),
  };
}
