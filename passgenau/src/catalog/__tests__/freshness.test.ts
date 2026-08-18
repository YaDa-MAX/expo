import { FRESH_DAYS, isRecent, recentEntries } from '../freshness';
import type { Gear } from '../../domain/types';

function gear(id: string, addedOn?: string, domain: Gear['domain'] = 'camera'): Gear {
  return {
    id,
    domain,
    category: 'camera-body',
    brand: 'Marke',
    name: id,
    tier: 50,
    priceEur: 100,
    ...(addedOn ? { addedOn } : {}),
    attributes: {},
  };
}

const now = new Date('2026-08-18T12:00:00Z');

describe('isRecent', () => {
  it('is true for something added today', () => {
    expect(isRecent(gear('a', '2026-08-18'), now)).toBe(true);
  });

  it('is true right up to the last day of the window', () => {
    const lastDay = new Date(now.getTime() - (FRESH_DAYS - 1) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    expect(isRecent(gear('a', lastDay), now)).toBe(true);
  });

  it('is false once the window has passed', () => {
    const tooOld = new Date(now.getTime() - (FRESH_DAYS + 1) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    expect(isRecent(gear('a', tooOld), now)).toBe(false);
  });

  it('treats gear without a date as part of the baseline, not as new', () => {
    expect(isRecent(gear('a'), now)).toBe(false);
  });

  it('ignores a date it cannot read', () => {
    expect(isRecent(gear('a', 'irgendwann'), now)).toBe(false);
  });

  it('does not call a future date new — that is a data error, not a novelty', () => {
    expect(isRecent(gear('a', '2027-01-01'), now)).toBe(false);
  });
});

describe('recentEntries', () => {
  const catalog = [
    gear('alt'),
    gear('mittel', '2026-08-10'),
    gear('neu', '2026-08-18'),
    gear('sehr-alt', '2020-01-01'),
    gear('werkzeug', '2026-08-17', 'tools'),
  ];

  it('keeps only what is inside the window', () => {
    expect(recentEntries(catalog, now).map((entry) => entry.id)).toEqual([
      'neu',
      'werkzeug',
      'mittel',
    ]);
  });

  it('sorts newest first', () => {
    const dates = recentEntries(catalog, now).map((entry) => entry.addedOn);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('can be narrowed to one Themenwelt', () => {
    expect(recentEntries(catalog, now, 'tools').map((entry) => entry.id)).toEqual(['werkzeug']);
  });

  it('returns nothing when the catalog has no dated entries', () => {
    expect(recentEntries([gear('alt')], now)).toEqual([]);
  });
});
