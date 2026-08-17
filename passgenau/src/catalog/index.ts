import { cameraCatalog } from './camera';
import { pcCatalog } from './pc';
import { styleCatalog } from './style';
import { toolsCatalog } from './tools';
import type { DomainId, Gear } from '../domain/types';

/**
 * The built-in market: gear the user can compare their setup against without
 * an account, a network connection or a price-tracking service.
 */
export const catalog: Gear[] = [...cameraCatalog, ...pcCatalog, ...styleCatalog, ...toolsCatalog];

const byId = new Map(catalog.map((item) => [item.id, item]));

export function findCatalogItem(id: string): Gear | undefined {
  return byId.get(id);
}

export function catalogByDomain(domain: DomainId): Gear[] {
  return catalog.filter((item) => item.domain === domain);
}

/** Distinct brands in one domain, alphabetically — used for the market filter. */
export function brandsInDomain(domain: DomainId): string[] {
  return [...new Set(catalogByDomain(domain).map((item) => item.brand))].sort((a, b) => a.localeCompare(b, 'de'));
}
