import { cameraDomain } from './camera';
import { pcDomain } from './pc';
import { styleDomain } from './style';
import { toolsDomain } from './tools';
import type { CategoryDef, DomainDef, DomainId, Gear, Rule } from './types';

export * from './types';
export { cameraDomain, pcDomain, styleDomain, toolsDomain };

export const domains: DomainDef[] = [cameraDomain, pcDomain, styleDomain, toolsDomain];

/** Every rule of every Themenwelt. `assessPair` ignores the ones out of domain. */
export const allRules: Rule[] = domains.flatMap((domain) => domain.rules);

export function getDomain(id: DomainId): DomainDef | undefined {
  return domains.find((domain) => domain.id === id);
}

export function getCategory(domainId: DomainId, categoryId: string): CategoryDef | undefined {
  return getDomain(domainId)?.categories.find((category) => category.id === categoryId);
}

/** Human-readable category name, falling back to the raw id for custom data. */
export function categoryLabel(item: Pick<Gear, 'domain' | 'category'>): string {
  return getCategory(item.domain, item.category)?.label ?? item.category;
}

export function categoryIcon(item: Pick<Gear, 'domain' | 'category'>): string {
  return getCategory(item.domain, item.category)?.icon ?? getDomain(item.domain)?.icon ?? '📦';
}
