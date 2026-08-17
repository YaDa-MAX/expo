import { useColorScheme } from 'react-native';

import type { Verdict } from '../domain/types';

export type Tone = 'ok' | 'warn' | 'bad' | 'neutral' | 'accent';

export interface Theme {
  dark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  tone: Record<Tone, { fg: string; bg: string }>;
}

const light: Theme = {
  dark: false,
  bg: '#F4F4F7',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEFF4',
  text: '#14141A',
  muted: '#6A6A78',
  border: '#E1E1E9',
  accent: '#2F5CFF',
  tone: {
    ok: { fg: '#0F6B3D', bg: '#E3F5EA' },
    warn: { fg: '#8A5A00', bg: '#FDF0D9' },
    bad: { fg: '#A32118', bg: '#FCE6E4' },
    neutral: { fg: '#5A5A68', bg: '#ECECF2' },
    accent: { fg: '#1F3FBF', bg: '#E5EAFF' },
  },
};

const dark: Theme = {
  dark: true,
  bg: '#0D0D12',
  surface: '#17171F',
  surfaceAlt: '#1F1F29',
  text: '#F2F2F6',
  muted: '#9A9AA8',
  border: '#2A2A36',
  accent: '#7C9BFF',
  tone: {
    ok: { fg: '#5FD79A', bg: '#12301F' },
    warn: { fg: '#F4C069', bg: '#31240C' },
    bad: { fg: '#FF8F81', bg: '#361714' },
    neutral: { fg: '#A2A2B2', bg: '#23232E' },
    accent: { fg: '#9DB4FF', bg: '#1A2140' },
  },
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

export type Status = Verdict | 'unrelated';

export const VERDICT_LABEL: Record<Status, string> = {
  compatible: 'Passt',
  partial: 'Mit Einschränkung',
  incompatible: 'Passt nicht',
  unrelated: 'Kein Bezug',
};

export const VERDICT_TONE: Record<Status, Tone> = {
  compatible: 'ok',
  partial: 'warn',
  incompatible: 'bad',
  unrelated: 'neutral',
};

export const VERDICT_ICON: Record<Status, string> = {
  compatible: '✓',
  partial: '!',
  incompatible: '✕',
  unrelated: '–',
};
