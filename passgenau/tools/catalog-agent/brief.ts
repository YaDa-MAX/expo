import { domains, getDomain } from '../../src/domain';
import type { DomainId, FieldDef, Gear } from '../../src/domain/types';

/**
 * Turns the domain definitions into the spec the catalog agent has to write
 * against. It is generated, never hand-maintained: whenever a category gains a
 * field or an option, the agent's instructions change with it in the same
 * commit — there is no second copy of the schema to forget.
 */

export interface FieldSpec {
  key: string;
  label: string;
  type: FieldDef['type'];
  required: boolean;
  options?: string[];
  unit?: string;
  help?: string;
}

export interface CategorySpec {
  category: string;
  label: string;
  fields: FieldSpec[];
  existingCount: number;
}

export interface DomainBrief {
  domain: DomainId;
  label: string;
  tagline: string;
  categories: CategorySpec[];
  existingIds: string[];
  /** A real entry, so the model sees the exact shape it has to produce. */
  example?: Gear;
}

export function buildDomainBrief(domainId: DomainId, catalog: Gear[]): DomainBrief {
  const domain = getDomain(domainId);
  if (!domain) throw new Error(`Unbekannte Themenwelt: ${domainId}`);

  const inDomain = catalog.filter((gear) => gear.domain === domainId);

  return {
    domain: domain.id,
    label: domain.label,
    tagline: domain.tagline,
    categories: domain.categories.map((category) => ({
      category: category.id,
      label: category.label,
      existingCount: inDomain.filter((gear) => gear.category === category.id).length,
      fields: category.fields.map((field) => ({
        key: field.key,
        label: field.label,
        type: field.type,
        required: field.required === true,
        ...(field.options ? { options: field.options } : {}),
        ...(field.unit ? { unit: field.unit } : {}),
        ...(field.help ? { help: field.help } : {}),
      })),
    })),
    existingIds: inDomain.map((gear) => gear.id).sort(),
    ...(inDomain[0] ? { example: inDomain[0] } : {}),
  };
}

function renderField(field: FieldSpec): string {
  const parts = [`  - ${field.key} (${field.type}${field.unit ? `, ${field.unit}` : ''})`];
  if (field.required) parts.push('— Pflicht');
  if (field.options)
    parts.push(`— nur: ${field.options.map((option) => `"${option}"`).join(', ')}`);
  else if (field.help) parts.push(`— ${field.help}`);
  return parts.join(' ');
}

/** The brief as plain text for the prompt. */
export function renderBriefForModel(brief: DomainBrief): string {
  const lines: string[] = [
    `Themenwelt: ${brief.label} (domain = "${brief.domain}")`,
    `Worauf es hier ankommt: ${brief.tagline}`,
    '',
    'Kategorien und ihre erlaubten Eigenschaften:',
  ];

  for (const category of brief.categories) {
    lines.push(
      '',
      `* category = "${category.category}" (${category.label}, aktuell ${category.existingCount} Einträge)`,
    );
    for (const field of category.fields) lines.push(renderField(field));
  }

  if (brief.example) {
    lines.push('', 'So sieht ein bestehender Eintrag aus:', JSON.stringify(brief.example, null, 2));
  }

  lines.push(
    '',
    `Bereits vergebene ids in dieser Themenwelt (${brief.existingIds.length}) — schlage keine davon erneut vor:`,
    brief.existingIds.join(', '),
  );

  return lines.join('\n');
}

/**
 * Which Themenwelt a given day belongs to. Rotating keeps each daily run small
 * and cheap while every Themenwelt gets picked up regularly.
 */
export function domainForDay(date: Date): DomainId {
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return domains[dayNumber % domains.length].id;
}
