import { domains, getCategory } from '../domain';
import {
  AVAILABILITIES,
  type Attributes,
  type DomainId,
  type FieldDef,
  type Gear,
} from '../domain/types';

/**
 * Everything a catalog entry has to satisfy before it is allowed into the app.
 *
 * This is the contract the daily catalog agent writes against: it is strict on
 * purpose, because a hallucinated attribute key would silently be ignored by
 * every rule and the entry would look fine while checking nothing.
 */

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const ORIGINS = ['kuratiert', 'agent'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type ValidationResult = { ok: true; gear: Gear } | { ok: false; errors: string[] };

export interface ValidateOptions {
  /** Ids that are already taken — the catalog, plus earlier entries of a batch. */
  knownIds?: Set<string>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkAttributeType(field: FieldDef, value: unknown, errors: string[]): void {
  const fail = (expected: string) => errors.push(`attributes.${field.key}: ${expected}`);

  switch (field.type) {
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) fail('erwartet eine Zahl');
      return;
    case 'boolean':
      if (typeof value !== 'boolean') fail('erwartet true oder false');
      return;
    case 'numberlist':
      if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'number')) {
        fail('erwartet eine Liste von Zahlen');
      }
      return;
    case 'select':
      if (typeof value !== 'string') fail('erwartet einen Text');
      else if (field.options && !field.options.includes(value)) {
        fail(`„${value}" ist nicht zulässig, erlaubt sind: ${field.options.join(', ')}`);
      }
      return;
    case 'multiselect':
      if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
        fail('erwartet eine Liste von Texten');
      } else if (field.options) {
        const unknown = value.filter((entry) => !field.options?.includes(String(entry)));
        if (unknown.length)
          fail(`unbekannt: ${unknown.join(', ')}; erlaubt sind: ${field.options.join(', ')}`);
      }
      return;
    default:
      if (typeof value !== 'string' || value.trim() === '')
        fail('erwartet einen nicht leeren Text');
  }
}

export function validateGearRecord(
  input: unknown,
  options: ValidateOptions = {},
): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(input)) {
    return { ok: false, errors: ['Der Eintrag ist kein Objekt.'] };
  }

  const record = input;
  const id = record.id;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    errors.push('id: erwartet einen Slug aus Kleinbuchstaben, Ziffern und Bindestrichen');
  } else if (options.knownIds?.has(id)) {
    errors.push(`id: „${id}" ist bereits vergeben`);
  }

  const domainIds = domains.map((domain) => domain.id);
  const domain = record.domain;
  if (typeof domain !== 'string' || !domainIds.includes(domain as DomainId)) {
    errors.push(`domain: erwartet eine von ${domainIds.join(', ')}`);
  }

  const categoryDef =
    typeof domain === 'string' && typeof record.category === 'string'
      ? getCategory(domain as DomainId, record.category)
      : undefined;
  if (!categoryDef) {
    const known =
      typeof domain === 'string'
        ? (domains.find((entry) => entry.id === domain)?.categories.map((entry) => entry.id) ?? [])
        : [];
    errors.push(
      `category: „${String(record.category)}" gibt es in dieser Themenwelt nicht${
        known.length ? `, bekannt sind: ${known.join(', ')}` : ''
      }`,
    );
  }

  for (const key of ['brand', 'name'] as const) {
    const value = record[key];
    if (typeof value !== 'string' || value.trim() === '')
      errors.push(`${key}: erwartet einen nicht leeren Text`);
  }

  const tier = record.tier;
  if (typeof tier !== 'number' || !Number.isFinite(tier) || tier < 0 || tier > 100) {
    errors.push('tier: erwartet eine Zahl zwischen 0 und 100');
  }

  const priceEur = record.priceEur;
  if (typeof priceEur !== 'number' || !Number.isFinite(priceEur) || priceEur <= 0) {
    errors.push('priceEur: erwartet einen Preis größer als 0');
  }

  if (record.releaseYear !== undefined) {
    const year = record.releaseYear;
    const limit = new Date().getFullYear() + 2;
    if (typeof year !== 'number' || !Number.isInteger(year) || year < 1900 || year > limit) {
      errors.push(`releaseYear: erwartet ein Jahr zwischen 1900 und ${limit}`);
    }
  }

  if (record.availability !== undefined && !AVAILABILITIES.includes(record.availability as never)) {
    errors.push(`availability: erwartet eine von ${AVAILABILITIES.join(', ')}`);
  }

  if (record.origin !== undefined && !ORIGINS.includes(String(record.origin))) {
    errors.push(`origin: erwartet ${ORIGINS.join(' oder ')}`);
  }

  if (
    record.addedOn !== undefined &&
    (typeof record.addedOn !== 'string' || !ISO_DATE.test(record.addedOn))
  ) {
    errors.push('addedOn: erwartet ein Datum im Format JJJJ-MM-TT');
  }

  if (record.sourceUrl !== undefined) {
    const url = record.sourceUrl;
    if (typeof url !== 'string' || !url.startsWith('https://')) {
      errors.push('sourceUrl: erwartet eine https-Adresse als Beleg');
    }
  }

  if (record.notes !== undefined && typeof record.notes !== 'string') {
    errors.push('notes: erwartet einen Text');
  }

  const attributes = record.attributes;
  if (!isRecord(attributes)) {
    errors.push('attributes: erwartet ein Objekt mit den Eigenschaften der Kategorie');
  } else if (categoryDef) {
    const fieldByKey = new Map(categoryDef.fields.map((field) => [field.key, field]));

    for (const field of categoryDef.fields) {
      if (field.required && attributes[field.key] === undefined) {
        errors.push(`attributes.${field.key}: ist Pflicht für ${categoryDef.label}`);
      }
    }

    for (const [key, value] of Object.entries(attributes)) {
      const field = fieldByKey.get(key);
      if (!field) {
        errors.push(
          `attributes.${key}: unbekannte Eigenschaft; ${categoryDef.label} kennt nur ${[...fieldByKey.keys()].join(', ')}`,
        );
        continue;
      }
      if (value === undefined) continue;
      checkAttributeType(field, value, errors);
    }
  }

  if (errors.length) return { ok: false, errors };

  const gear: Gear = {
    id: id as string,
    domain: domain as DomainId,
    category: record.category as string,
    brand: record.brand as string,
    name: record.name as string,
    tier: tier as number,
    priceEur: priceEur as number,
    attributes: attributes as Attributes,
    ...(record.releaseYear === undefined ? {} : { releaseYear: record.releaseYear as number }),
    ...(record.availability === undefined
      ? {}
      : { availability: record.availability as Gear['availability'] }),
    ...(record.origin === undefined ? {} : { origin: record.origin as Gear['origin'] }),
    ...(record.addedOn === undefined ? {} : { addedOn: record.addedOn as string }),
    ...(record.sourceUrl === undefined ? {} : { sourceUrl: record.sourceUrl as string }),
    ...(record.notes === undefined ? {} : { notes: record.notes as string }),
  };

  return { ok: true, gear };
}

export interface RejectedEntry {
  index: number;
  id?: string;
  errors: string[];
}

export interface BatchResult {
  accepted: Gear[];
  rejected: RejectedEntry[];
}

/** Validates a whole payload, keeping what works and reporting what does not. */
export function validateGearBatch(input: unknown, options: ValidateOptions = {}): BatchResult {
  if (!Array.isArray(input)) {
    return {
      accepted: [],
      rejected: [{ index: 0, errors: ['Die Nutzlast ist keine Liste von Einträgen.'] }],
    };
  }

  const taken = new Set(options.knownIds ?? []);
  const accepted: Gear[] = [];
  const rejected: RejectedEntry[] = [];

  input.forEach((entry, index) => {
    const result = validateGearRecord(entry, { knownIds: taken });
    if (result.ok) {
      accepted.push(result.gear);
      taken.add(result.gear.id);
    } else {
      const id = isRecord(entry) && typeof entry.id === 'string' ? entry.id : undefined;
      rejected.push({ index, ...(id ? { id } : {}), errors: result.errors });
    }
  });

  return { accepted, rejected };
}
