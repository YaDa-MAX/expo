import { TEXT_COLORS, colors, contrastRatio } from '@/ui/theme';

describe('palette contrast', () => {
  it('keeps every text colour at or above WCAG AA on the app background', () => {
    for (const name of TEXT_COLORS) {
      const ratio = contrastRatio(colors[name], colors.background);
      expect({ name, aa: ratio >= 4.5, ratio: Math.round(ratio * 100) / 100 }).toEqual({
        name,
        aa: true,
        ratio: Math.round(ratio * 100) / 100,
      });
    }
  });

  it('keeps the neutral text tones readable on raised surfaces too', () => {
    // Cards and chips sit on `surface` / `surfaceHigh`, so the greys have to
    // clear AA there as well. The signal colours only ever carry short labels
    // on the app background.
    for (const name of ['text', 'textMuted', 'textFaint'] as const) {
      for (const background of ['surface', 'surfaceHigh'] as const) {
        expect({ name, background, aa: contrastRatio(colors[name], colors[background]) >= 4.5 }).toEqual({
          name,
          background,
          aa: true,
        });
      }
    }
  });

  it('keeps the three text tones apart so hierarchy stays visible', () => {
    const text = contrastRatio(colors.text, colors.background);
    const muted = contrastRatio(colors.textMuted, colors.background);
    const faint = contrastRatio(colors.textFaint, colors.background);
    expect(text).toBeGreaterThan(muted);
    expect(muted).toBeGreaterThan(faint);
  });

  it('computes known reference ratios correctly', () => {
    expect(Math.round(contrastRatio('#FFFFFF', '#000000'))).toBe(21);
    expect(Math.round(contrastRatio('#000000', '#000000'))).toBe(1);
  });
});
