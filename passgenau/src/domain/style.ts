import { bool, num, str } from './attributes';
import type { CategoryDef, DomainDef, Rule } from './types';

const STRAP_SYSTEMS = [
  'Federsteg',
  'integriert',
  'Apple Watch 38/40/41 mm',
  'Apple Watch 42/44/45/46 mm',
  'Garmin QuickFit 22 mm',
  'Garmin QuickFit 26 mm',
];

const STRAP_MATERIALS = ['Leder', 'Metall', 'Kautschuk', 'Textil', 'NATO', 'Milanaise'];
const LEATHER_COLORS = ['Schwarz', 'Braun', 'Hellbraun', 'Burgund', 'Weiß', 'Grau', 'Sonstige'];
const SEASONS = ['Ganzjährig', 'Sommer', 'Winter', 'Übergang'];
const CASE_COLORS = ['Silber', 'Gold', 'Roségold', 'Schwarz', 'Zweifarbig'];
const SIZE_SYSTEMS = ['EU', 'UK', 'US', 'International'];

/** 1 = sehr leger … 5 = festlich. Everything in this Themenwelt hangs off this scale. */
const FORMALITY_LABELS = ['', 'sehr leger', 'leger', 'smart casual', 'business', 'festlich'];

const FORMALITY_FIELD = {
  key: 'formality',
  label: 'Stilniveau (1–5)',
  type: 'number' as const,
  required: true,
  help: '1 = sehr leger, 3 = smart casual, 5 = festlich',
};

function formalityLabel(level: number): string {
  return FORMALITY_LABELS[Math.round(level)] ?? `Stufe ${level}`;
}

const strapFitRule: Rule = {
  id: 'style.strap-fit',
  domain: 'style',
  aspect: 'Bandanstoß',
  kind: 'fit',
  between: ['watch', 'watch-strap'],
  check(watch, strap) {
    const watchSystem = str(watch, 'strapSystem');
    const strapSystem = str(strap, 'strapSystem');
    if (!watchSystem || !strapSystem) return null;

    if (watchSystem !== strapSystem) {
      return {
        verdict: 'incompatible',
        message: `Die Uhr hat einen Anschluss vom Typ „${watchSystem}“, das Band ist für „${strapSystem}“ gemacht.`,
        hint:
          watchSystem === 'integriert'
            ? 'Bei integriertem Bandanschluss passt nur das Originalband des Herstellers.'
            : `Suche nach Bändern für „${watchSystem}“.`,
      };
    }

    if (watchSystem !== 'Federsteg') {
      return { verdict: 'compatible', message: `Das Band ist genau für „${watchSystem}“ gebaut.` };
    }

    const lugWidth = num(watch, 'lugWidthMm');
    const strapWidth = num(strap, 'lugWidthMm');
    if (lugWidth === undefined || strapWidth === undefined) {
      return { verdict: 'compatible', message: 'Beide nutzen normale Federstege — die Bandbreite fehlt noch.' };
    }

    if (lugWidth !== strapWidth) {
      return {
        verdict: 'incompatible',
        message: `Das Band ist ${strapWidth} mm breit, der Bandanstoß der Uhr misst ${lugWidth} mm.`,
        hint: `Du brauchst ein Band mit ${lugWidth} mm. Ein Millimeter Unterschied ist bereits sichtbar.`,
      };
    }

    return bool(strap, 'quickRelease')
      ? { verdict: 'compatible', message: `${lugWidth} mm mit Schnellwechsel-Federstegen — Wechsel ohne Werkzeug.` }
      : {
          verdict: 'compatible',
          message: `${lugWidth} mm passt auf den Bandanstoß.`,
          hint: 'Ohne Schnellwechsel brauchst du ein Federstegwerkzeug — gibt es für wenige Euro.',
        };
  },
};

/** Categories that carry a formality level and therefore get compared with each other. */
const FORMALITY_CATEGORIES = ['clothing-top', 'clothing-bottom', 'clothing-outer', 'shoes', 'belt', 'watch'];

function formalityRule(first: string, second: string): Rule {
  return {
    id: `style.formality.${first}-${second}`,
    domain: 'style',
    aspect: 'Stilniveau',
    kind: 'style',
    between: [first, second],
    check(a, b) {
      const levelA = num(a, 'formality');
      const levelB = num(b, 'formality');
      if (levelA === undefined || levelB === undefined) return null;

      const gap = Math.abs(levelA - levelB);
      if (gap <= 1) {
        return {
          verdict: 'compatible',
          message: `Beide liegen bei „${formalityLabel(levelA)}“ und „${formalityLabel(levelB)}“ — das trägt sich zusammen.`,
        };
      }
      if (gap === 2) {
        return {
          verdict: 'partial',
          message: `„${formalityLabel(levelA)}“ und „${formalityLabel(levelB)}“ liegen zwei Stufen auseinander.`,
          hint: 'Funktioniert, wenn ein drittes Teil dazwischen vermittelt — etwa ein Sakko über dem T-Shirt.',
        };
      }
      return {
        verdict: 'incompatible',
        message: `„${formalityLabel(levelA)}“ und „${formalityLabel(levelB)}“ trennen ${gap} Stufen — das liest sich als Stilbruch.`,
        hint: 'Ersetze eines der beiden Teile durch etwas dazwischen.',
      };
    },
  };
}

const formalityRules: Rule[] = FORMALITY_CATEGORIES.flatMap((first, index) =>
  FORMALITY_CATEGORIES.slice(index + 1).map((second) => formalityRule(first, second))
);

function leatherRule(id: string, first: string, second: string, onlyLeatherStrap = false): Rule {
  return {
    id,
    domain: 'style',
    aspect: 'Lederton',
    kind: 'style',
    between: [first, second],
    check(a, b) {
      if (onlyLeatherStrap && str(a, 'material') !== 'Leder') return null;
      const colorA = str(a, 'leatherColor');
      const colorB = str(b, 'leatherColor');
      if (!colorA || !colorB || colorA === 'Sonstige' || colorB === 'Sonstige') return null;

      return colorA === colorB
        ? { verdict: 'compatible', message: `Beide in ${colorA} — der Lederton stimmt überein.` }
        : {
            verdict: 'partial',
            message: `${colorA} trifft auf ${colorB}.`,
            hint: 'Leder am Fuß, an der Hüfte und am Handgelenk im selben Ton wirkt ruhiger.',
          };
    },
  };
}

const leatherRules: Rule[] = [
  leatherRule('style.leather.belt-shoes', 'belt', 'shoes'),
  leatherRule('style.leather.strap-shoes', 'watch-strap', 'shoes', true),
  leatherRule('style.leather.strap-belt', 'watch-strap', 'belt', true),
];

function seasonRule(id: string, first: string, second: string): Rule {
  return {
    id,
    domain: 'style',
    aspect: 'Saison',
    kind: 'style',
    between: [first, second],
    check(a, b) {
      const seasonA = str(a, 'season');
      const seasonB = str(b, 'season');
      if (!seasonA || !seasonB) return null;
      if (seasonA === seasonB || seasonA === 'Ganzjährig' || seasonB === 'Ganzjährig') return null;

      const opposed =
        (seasonA === 'Sommer' && seasonB === 'Winter') || (seasonA === 'Winter' && seasonB === 'Sommer');
      if (!opposed) return null;

      return {
        verdict: 'partial',
        message: `Ein Sommer- und ein Winterteil in einem Outfit (${seasonA} und ${seasonB}).`,
        hint: 'Für den Übergang ist das eine bewusste Entscheidung — an heißen oder kalten Tagen fällt es auf.',
      };
    },
  };
}

const seasonRules: Rule[] = [
  seasonRule('style.season.top-bottom', 'clothing-top', 'clothing-bottom'),
  seasonRule('style.season.top-outer', 'clothing-top', 'clothing-outer'),
  seasonRule('style.season.bottom-shoes', 'clothing-bottom', 'shoes'),
  seasonRule('style.season.outer-shoes', 'clothing-outer', 'shoes'),
];

function clothingCategory(id: string, label: string, icon: string): CategoryDef {
  return {
    id,
    label,
    icon,
    fields: [
      FORMALITY_FIELD,
      { key: 'color', label: 'Farbe', type: 'text' },
      { key: 'season', label: 'Saison', type: 'select', options: SEASONS },
      { key: 'sizeSystem', label: 'Größensystem', type: 'select', options: SIZE_SYSTEMS },
      { key: 'size', label: 'Größe', type: 'text' },
    ],
  };
}

export const styleDomain: DomainDef = {
  id: 'style',
  label: 'Uhren & Klamotten',
  tagline: 'Bandanstoß, Stilniveau, Lederton, Saison',
  icon: '⌚',
  categories: [
    {
      id: 'watch',
      label: 'Uhr',
      icon: '⌚',
      fields: [
        { key: 'strapSystem', label: 'Bandanschluss', type: 'select', options: STRAP_SYSTEMS, required: true },
        { key: 'lugWidthMm', label: 'Bandanstoß', type: 'number', unit: 'mm', help: 'Nur bei Federstegen relevant.' },
        { key: 'caseDiameterMm', label: 'Gehäusedurchmesser', type: 'number', unit: 'mm' },
        { key: 'caseColor', label: 'Gehäusefarbe', type: 'select', options: CASE_COLORS },
        FORMALITY_FIELD,
        { key: 'waterResistance', label: 'Wasserdichte', type: 'text', help: 'z. B. 100 m' },
      ],
    },
    {
      id: 'watch-strap',
      label: 'Uhrenarmband',
      icon: '➰',
      fields: [
        { key: 'strapSystem', label: 'Bandanschluss', type: 'select', options: STRAP_SYSTEMS, required: true },
        { key: 'lugWidthMm', label: 'Bandbreite', type: 'number', unit: 'mm' },
        { key: 'material', label: 'Material', type: 'select', options: STRAP_MATERIALS },
        { key: 'leatherColor', label: 'Farbe', type: 'select', options: LEATHER_COLORS },
        { key: 'quickRelease', label: 'Schnellwechsel-Federstege', type: 'boolean' },
        FORMALITY_FIELD,
      ],
    },
    clothingCategory('clothing-top', 'Oberteil', '👕'),
    clothingCategory('clothing-bottom', 'Hose oder Rock', '👖'),
    clothingCategory('clothing-outer', 'Jacke oder Sakko', '🧥'),
    {
      id: 'shoes',
      label: 'Schuhe',
      icon: '👞',
      fields: [
        FORMALITY_FIELD,
        { key: 'leatherColor', label: 'Farbe', type: 'select', options: LEATHER_COLORS },
        { key: 'season', label: 'Saison', type: 'select', options: SEASONS },
        { key: 'sizeEu', label: 'Größe (EU)', type: 'number' },
      ],
    },
    {
      id: 'belt',
      label: 'Gürtel',
      icon: '🪢',
      fields: [
        FORMALITY_FIELD,
        { key: 'leatherColor', label: 'Farbe', type: 'select', options: LEATHER_COLORS },
        { key: 'widthMm', label: 'Breite', type: 'number', unit: 'mm' },
      ],
    },
  ],
  rules: [strapFitRule, ...formalityRules, ...leatherRules, ...seasonRules],
};
