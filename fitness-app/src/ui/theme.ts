import { Platform } from 'react-native';

/** Dark, high-contrast palette — the app is used in gyms and outdoors. */
export const colors = {
  background: '#0B0D10',
  surface: '#14181D',
  surfaceHigh: '#1D232A',
  border: '#272E36',
  text: '#F2F5F8',
  textMuted: '#98A2AE',
  textFaint: '#5B6672',
  accent: '#E5484D',
  accentSoft: '#3A1C1F',
  work: '#E5484D',
  rest: '#3E9DD8',
  prepare: '#F2A93B',
  success: '#46A758',
  warning: '#F2A93B',
};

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
  pill: 999,
};

export const typography = {
  display: { fontSize: 44, fontWeight: '800' as const, letterSpacing: -1 },
  title: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.4 },
  heading: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  mono: {
    fontSize: 56,
    fontWeight: '800' as const,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
    ...Platform.select({ ios: { fontFamily: 'Menlo' }, android: { fontFamily: 'monospace' }, default: {} }),
  },
};

export const stepColors = {
  prepare: colors.prepare,
  work: colors.work,
  rest: colors.rest,
};
