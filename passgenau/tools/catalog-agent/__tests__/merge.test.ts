import { mergeGenerated, mergeNews } from '../merge';
import type { Gear } from '../../../src/domain/types';
import type { NewsArticle } from '../../../src/news/types';

function gear(id: string, domain: Gear['domain'] = 'camera'): Gear {
  return {
    id,
    domain,
    category: 'camera-body',
    brand: 'Marke',
    name: id,
    tier: 50,
    priceEur: 100,
    origin: 'agent',
    attributes: { mount: 'Sony E', sensor: 'APS-C' },
  };
}

describe('mergeGenerated', () => {
  it('adds entries that are new', () => {
    const result = mergeGenerated([gear('alt')], [gear('neu')], new Set(['alt']));
    expect(result.added.map((entry) => entry.id)).toEqual(['neu']);
    expect(result.entries).toHaveLength(2);
  });

  it('skips an entry whose id already exists', () => {
    const result = mergeGenerated([gear('alt')], [gear('alt')], new Set(['alt']));
    expect(result.added).toHaveLength(0);
    expect(result.skipped).toEqual(['alt']);
    expect(result.entries).toHaveLength(1);
  });

  it('skips an entry that collides with the curated catalog', () => {
    const result = mergeGenerated([], [gear('sony-a7iv')], new Set(['sony-a7iv']));
    expect(result.added).toHaveLength(0);
    expect(result.skipped).toEqual(['sony-a7iv']);
  });

  it('never rewrites an entry that is already in the file', () => {
    const existing = { ...gear('alt'), name: 'Originalname' };
    const result = mergeGenerated(
      [existing],
      [{ ...gear('alt'), name: 'Neuer Name' }],
      new Set(['alt']),
    );
    expect(result.entries[0].name).toBe('Originalname');
  });

  it('sorts by Themenwelt and id so the diff stays readable', () => {
    const result = mergeGenerated(
      [],
      [gear('zebra'), gear('anton'), gear('bosch', 'tools')],
      new Set(),
    );
    expect(result.entries.map((entry) => entry.id)).toEqual(['anton', 'zebra', 'bosch']);
  });

  it('is idempotent — merging the same batch twice changes nothing', () => {
    const first = mergeGenerated([], [gear('neu')], new Set());
    const second = mergeGenerated(first.entries, [gear('neu')], new Set());
    expect(second.entries).toEqual(first.entries);
    expect(second.added).toHaveLength(0);
  });
});

function article(id: string, date: string): NewsArticle {
  return {
    id,
    domain: 'camera',
    date,
    title: `Artikel ${id}`,
    teaser: 'Ein Satz.',
    body: ['Ein Absatz.'],
    entryIds: ['neu'],
    origin: 'agent',
  };
}

describe('mergeNews', () => {
  it('nimmt einen neuen Artikel auf', () => {
    const result = mergeNews(
      [article('alt', '2026-08-01')],
      article('neu', '2026-08-18'),
      new Set(),
    );
    expect(result.added?.id).toBe('neu');
    expect(result.articles).toHaveLength(2);
  });

  it('lässt einen bestehenden Artikel unangetastet', () => {
    const existing = { ...article('alt', '2026-08-01'), title: 'Originaltitel' };
    const result = mergeNews(
      [existing],
      { ...article('alt', '2026-08-01'), title: 'Neuer Titel' },
      new Set(),
    );
    expect(result.added).toBeUndefined();
    expect(result.articles[0].title).toBe('Originaltitel');
  });

  it('achtet auf ids, die anderswo schon vergeben sind', () => {
    const result = mergeNews(
      [],
      article('handgeschrieben', '2026-08-18'),
      new Set(['handgeschrieben']),
    );
    expect(result.added).toBeUndefined();
    expect(result.articles).toHaveLength(0);
  });

  it('sortiert neueste zuerst', () => {
    const result = mergeNews(
      [article('b', '2026-08-01'), article('c', '2026-08-20')],
      article('a', '2026-08-10'),
      new Set(),
    );
    expect(result.articles.map((entry) => entry.id)).toEqual(['c', 'a', 'b']);
  });

  it('kommt ohne Artikel klar', () => {
    const result = mergeNews([article('alt', '2026-08-01')], undefined, new Set());
    expect(result.added).toBeUndefined();
    expect(result.articles).toHaveLength(1);
  });
});
