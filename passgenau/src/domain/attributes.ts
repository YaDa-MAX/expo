import type { Gear } from './types';

/** Typed readers for the loosely typed attribute bag, so rules stay readable. */

export function str(gear: Gear, key: string): string | undefined {
  const value = gear.attributes[key];
  return typeof value === 'string' ? value : undefined;
}

export function num(gear: Gear, key: string): number | undefined {
  const value = gear.attributes[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function bool(gear: Gear, key: string): boolean {
  return gear.attributes[key] === true;
}

export function strList(gear: Gear, key: string): string[] {
  const value = gear.attributes[key];
  return Array.isArray(value) ? value.map(String) : [];
}

/**
 * True when the attribute is a list — including an empty one. Lets a rule tell
 * "this case supports no radiators" apart from "nobody filled that in".
 */
export function hasList(gear: Gear, key: string): boolean {
  return Array.isArray(gear.attributes[key]);
}

export function numList(gear: Gear, key: string): number[] {
  const value = gear.attributes[key];
  return Array.isArray(value) ? value.map(Number).filter(Number.isFinite) : [];
}

/** German number formatting — "1,5" rather than "1.5". */
export function de(value: number, maximumFractionDigits = 1): string {
  return value.toLocaleString('de-DE', { maximumFractionDigits });
}

/** "82 mm" / "8 kg" — skips the unit when there is none. */
export function withUnit(value: number, unit?: string): string {
  return unit ? `${de(value)} ${unit}` : de(value);
}

/** Renders any attribute value for display. */
export function formatValue(value: Gear['attributes'][string]): string {
  if (value === undefined) return '–';
  if (typeof value === 'boolean') return value ? 'ja' : 'nein';
  if (Array.isArray(value)) return value.length ? value.join(', ') : '–';
  if (typeof value === 'number') return de(value, 2);
  return value;
}
