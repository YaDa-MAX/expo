import { validateArticle, validateArticleBatch } from '../validate';
import { curatedArticles } from '../curated';

const valid = {
  id: 'kamera-2026-08-neue-bajonette',
  domain: 'camera',
  date: '2026-08-18',
  title: 'Zwei neue Gehäuse, ein bekanntes Bajonett',
  teaser: 'Was die Neuzugänge für bestehende Objektivsammlungen bedeuten.',
  body: [
    'Beide Gehäuse setzen auf ein Bajonett, das im Katalog schon vertreten ist. Wer bereits Objektive dieser Reihe besitzt, kann sie ohne Adapter weiterverwenden — der Wechsel kostet also nur das Gehäuse.',
    'Interessant wird es beim Kartenslot: das größere Modell nimmt zusätzlich zu SD auch das schnellere Format auf, das kleinere nicht. Für Serienbilder ist das der Unterschied, der im Alltag zählt.',
  ],
  entryIds: ['sony-a7iv'],
  origin: 'agent',
  sourceUrl: 'https://example.com/quelle',
};

function errorsFor(patch: Record<string, unknown>) {
  const result = validateArticle({ ...valid, ...patch });
  return result.ok ? [] : result.errors;
}

describe('validateArticle', () => {
  it('accepts a well-formed article', () => {
    const result = validateArticle(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.article.body).toHaveLength(2);
  });

  it('rejects anything that is not an object', () => {
    expect(validateArticle([valid]).ok).toBe(false);
    expect(validateArticle(null).ok).toBe(false);
  });

  it('insists on a slug-shaped id and a real date', () => {
    expect(errorsFor({ id: 'Kamera News!' }).join()).toContain('id');
    expect(errorsFor({ date: '18.08.2026' }).join()).toContain('date');
  });

  it('rejects an unknown Themenwelt, because the article has to be filed somewhere', () => {
    expect(errorsFor({ domain: 'drohnen' }).join()).toContain('domain');
  });

  it('wants a headline that is neither a stub nor a paragraph', () => {
    expect(errorsFor({ title: 'Neu' }).join()).toContain('title');
    expect(errorsFor({ title: 'x'.repeat(120) }).join()).toContain('title');
  });

  it('wants a teaser that actually says something', () => {
    expect(errorsFor({ teaser: 'Neues.' }).join()).toContain('teaser');
  });

  it('wants a body of real paragraphs', () => {
    expect(errorsFor({ body: 'ein String' }).join()).toContain('body');
    expect(errorsFor({ body: [] }).join()).toContain('body');
    expect(errorsFor({ body: ['zu kurz'] }).join()).toContain('body');
    expect(errorsFor({ body: Array(9).fill(valid.body[0]) }).join()).toContain('body');
  });

  it('requires the article to name the entries it is about', () => {
    expect(errorsFor({ entryIds: [] }).join()).toContain('entryIds');
    expect(errorsFor({ entryIds: ['Nicht Slug'] }).join()).toContain('entryIds');
  });

  it('only accepts entries it was told about', () => {
    const result = validateArticle(valid, { knownEntryIds: new Set(['etwas-anderes']) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join()).toContain('sony-a7iv');
  });

  it('rejects an id that is already taken', () => {
    const result = validateArticle(valid, { knownIds: new Set([valid.id]) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join()).toContain('bereits');
  });

  it('checks origin and source url', () => {
    expect(errorsFor({ origin: 'jemand' }).join()).toContain('origin');
    expect(errorsFor({ sourceUrl: 'http://unsicher.example' }).join()).toContain('sourceUrl');
  });

  it('collects every problem at once', () => {
    const result = validateArticle({ ...valid, title: 'Neu', teaser: 'x', domain: 'drohnen' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe('validateArticleBatch', () => {
  it('separates what it can use from what it cannot', () => {
    const result = validateArticleBatch([valid, { ...valid, id: 'kaputt', body: [] }]);
    expect(result.accepted.map((article) => article.id)).toEqual([valid.id]);
    expect(result.rejected).toHaveLength(1);
  });

  it('treats ids used earlier in the same batch as taken', () => {
    const result = validateArticleBatch([
      valid,
      { ...valid, title: 'Ein anderer Titel für denselben Tag' },
    ]);
    expect(result.accepted).toHaveLength(1);
  });

  it('rejects a payload that is not a list', () => {
    expect(validateArticleBatch({}).rejected).toHaveLength(1);
  });
});

describe('the hand-written articles', () => {
  it('pass the same validation the agent has to pass', () => {
    const result = validateArticleBatch(curatedArticles);
    expect(
      result.rejected.map((entry) => `${entry.id ?? entry.index}: ${entry.errors.join('; ')}`),
    ).toEqual([]);
  });
});
