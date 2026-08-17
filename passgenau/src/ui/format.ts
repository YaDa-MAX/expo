/** "ca. 2.300 €" — the catalog prices are rough guidance, never a quote. */
export function formatPrice(priceEur: number | undefined): string | undefined {
  if (priceEur === undefined) return undefined;
  return `ca. ${priceEur.toLocaleString('de-DE', { maximumFractionDigits: 0 })} €`;
}

export function pluralize(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}
