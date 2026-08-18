import type { Attributes, Availability, DomainId, Gear } from '../domain/types';

/**
 * Compact metadata tuple for a catalog line: `[tier, priceEur, releaseYear?,
 * availability?]`. Keeping it positional lets one product fit on one line,
 * which is what makes a catalog of this size readable at all.
 */
export type Meta = [tier: number, priceEur: number, releaseYear?: number, availability?: Availability];

/**
 * Builds a factory for one category, so a catalog file reads as a list of
 * products rather than a list of object literals.
 */
export function category(domain: DomainId, categoryId: string) {
  return (id: string, brand: string, name: string, meta: Meta, attributes: Attributes): Gear => {
    const [tier, priceEur, releaseYear, availability = 'neu'] = meta;
    return {
      id,
      domain,
      category: categoryId,
      brand,
      name,
      tier,
      priceEur,
      ...(releaseYear === undefined ? {} : { releaseYear }),
      availability,
      origin: 'kuratiert',
      attributes,
    };
  };
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  neu: 'Neu im Handel',
  auslauf: 'Auslaufmodell',
  gebraucht: 'Gebrauchtmarkt',
};

export const AVAILABILITY_HINT: Record<Availability, string> = {
  neu: 'Regulär bei Händlern lieferbar.',
  auslauf: 'Nachfolger ist da — noch als Restbestand und bei Resellern zu finden.',
  gebraucht: 'Nicht mehr neu erhältlich; gebraucht bei Fotoresellern, Kleinanzeigen oder Refurbished-Händlern.',
};
