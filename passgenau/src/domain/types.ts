/**
 * Core data model shared by every Themenwelt (domain).
 *
 * The app knows nothing about cameras, PCs, watches or drills. It only knows
 * about `Gear` — a thing with a category and a bag of attributes — and `Rule`s
 * that compare two pieces of gear. Every domain plugs into that contract, so
 * adding a new Themenwelt never means touching the engine or the UI.
 */

export type DomainId = 'camera' | 'pc' | 'style' | 'tools';

/** Result of comparing two pieces of gear on one aspect. */
export type Verdict = 'compatible' | 'partial' | 'incompatible';

/**
 * `fit` rules describe hard facts — a mount either matches or it does not.
 * `style` rules describe taste, so the UI can phrase them as a suggestion
 * instead of a defect.
 */
export type RuleKind = 'fit' | 'style';

export type AttributeValue = string | number | boolean | string[] | number[];

export type Attributes = Record<string, AttributeValue | undefined>;

/**
 * Where a catalog entry can still be bought.
 * `neu` — regularly stocked, `auslauf` — end of line but still on shelves and
 * at resellers, `gebraucht` — only second hand.
 */
export type Availability = 'neu' | 'auslauf' | 'gebraucht';

export const AVAILABILITIES: Availability[] = ['neu', 'auslauf', 'gebraucht'];

/** Who put an entry into the catalog: a person, or the daily catalog agent. */
export type Origin = 'kuratiert' | 'agent';

/** A piece of equipment — either from the built-in catalog or entered by hand. */
export interface Gear {
  id: string;
  domain: DomainId;
  category: string;
  brand: string;
  name: string;
  attributes: Attributes;
  /** Rough street price in EUR. Only used to order suggestions and as a hint. */
  priceEur?: number;
  releaseYear?: number;
  /** Rough capability score (0–100) inside its own category; ranks upgrades. */
  tier?: number;
  availability?: Availability;
  origin?: Origin;
  /** ISO date the entry was added — only set for agent entries. */
  addedOn?: string;
  /** Where the agent read the specifications, so a claim can be checked. */
  sourceUrl?: string;
  notes?: string;
}

/** A piece of gear the user owns, as persisted on the device. */
export interface InventoryItem extends Gear {
  /** `id` of the catalog entry this was created from, or `null` for custom gear. */
  catalogId: string | null;
  addedAt: number;
}

export interface RuleContext {
  /** Everything the user owns, so a rule can look for an adapter or a charger. */
  inventory: Gear[];
}

/** What a rule returns when it applies to a pair. */
export interface RuleOutcome {
  verdict: Verdict;
  /** What is (not) the case, and why — in the user's language. */
  message: string;
  /** What to do about it. */
  hint?: string;
}

export interface Rule {
  id: string;
  domain: DomainId;
  /** Short label for the aspect being checked, e.g. "Bajonett" or "Sockel". */
  aspect: string;
  kind: RuleKind;
  /**
   * The two categories this rule links. The engine orients each pair so that
   * `check` always receives the `between[0]` item first.
   */
  between: [string, string];
  check(a: Gear, b: Gear, context: RuleContext): RuleOutcome | null;
}

export interface Finding extends RuleOutcome {
  ruleId: string;
  aspect: string;
  kind: RuleKind;
}

export interface PairAssessment {
  a: Gear;
  b: Gear;
  /** `unrelated` means no rule links these two categories at all. */
  verdict: Verdict | 'unrelated';
  findings: Finding[];
}

/** Description of one editable attribute, used to build the "add gear" form. */
export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'numberlist' | 'select' | 'multiselect' | 'boolean';
  options?: string[];
  unit?: string;
  required?: boolean;
  help?: string;
}

export interface CategoryDef {
  id: string;
  label: string;
  /** Emoji used as a lightweight, dependency-free icon. */
  icon: string;
  fields: FieldDef[];
}

export interface DomainDef {
  id: DomainId;
  label: string;
  tagline: string;
  icon: string;
  categories: CategoryDef[];
  rules: Rule[];
}
