import { Platform, type TextStyle } from 'react-native';

/** Dark, high-contrast palette — the app is used in gyms and outdoors. */
export const colors = {
  background: '#0B0D10',
  surface: '#14181D',
  surfaceHigh: '#1D232A',
  border: '#272E36',
  text: '#F2F5F8',
  textMuted: '#98A2AE',
  /**
   * The quietest text tone that still clears WCAG AA (4.5:1) on `background`.
   * `src/ui/__tests__/contrast.test.ts` fails if any text colour drops below it.
   */
  textFaint: '#828D98',
  accent: '#E5484D',
  accentSoft: '#3A1C1F',
  work: '#E5484D',
  rest: '#3E9DD8',
  prepare: '#F2A93B',
  success: '#46A758',
  warning: '#F2A93B',
};

/**
 * Text colours that must stay readable on `colors.background`. Anything used
 * for decoration only (borders, tracks, dividers) is deliberately not listed.
 */
export const TEXT_COLORS = ['text', 'textMuted', 'textFaint', 'accent', 'rest', 'prepare', 'success', 'warning'] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

/** Card depth. On a near-black background a lifted border does most of the work. */
export const elevation = {
  card: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.45,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
    },
    android: { elevation: 4 },
    default: {
      shadowColor: '#000',
      shadowOpacity: 0.45,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
    },
  }),
  raised: Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOpacity: 0.55,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
    },
    android: { elevation: 10 },
    default: {
      shadowColor: '#000',
      shadowOpacity: 0.55,
      shadowRadius: 22,
      shadowOffset: { width: 0, height: 10 },
    },
  }),
};

/**
 * Inter, loaded in `app/_layout.tsx` (SIL Open Font License, see
 * `assets/fonts/OFL.txt`). React Native maps `fontWeight` onto separate font
 * files only on iOS, so every weight is addressed by family name instead.
 */
export const fonts = {
  regular: 'Inter',
  semibold: 'InterSemiBold',
  bold: 'InterBold',
  extrabold: 'InterExtraBold',
};

/** Tabular figures: timers and counters must not jitter while they count. */
const tabular = { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] };

export const typography = {
  display: { fontFamily: fonts.extrabold, fontSize: 44, letterSpacing: -1.2, ...tabular },
  title: { fontFamily: fonts.bold, fontSize: 24, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.bold, fontSize: 18, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 13, letterSpacing: 0.1 },
  caption: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.1 },
  /** Numbers that carry meaning on their own: stat tiles, rep counters. */
  number: { fontFamily: fonts.extrabold, fontSize: 22, letterSpacing: -0.6, ...tabular },
  /** The session clock. Readable at arm's length, digits of equal width. */
  timer: { fontFamily: fonts.extrabold, fontSize: 58, letterSpacing: -2, ...tabular },
} satisfies Record<string, TextStyle>;

export const stepColors = {
  prepare: colors.prepare,
  work: colors.work,
  rest: colors.rest,
};

/** Human-readable phase names, used for labels and screen reader output. */
export const stepLabels = {
  prepare: 'Vorbereitung',
  work: 'Arbeit',
  rest: 'Pause',
};

// ------------------------------------------------------------------ contrast

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.1 contrast ratio between two hex colours, 1:1 … 21:1. */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
