import { articles, articlesForDomain, curatedArticles, entriesOf, findArticle } from '..';
import { loadGeneratedArticles } from '../generated';
import { domains } from '../../domain';

describe('the article list', () => {
  it('is sorted newest first', () => {
    const dates = articles.map((article) => article.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('has a unique id for every article', () => {
    const ids = articles.map((article) => article.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('files every article in a Themenwelt that exists', () => {
    const known = domains.map((domain) => domain.id);
    for (const article of articles) expect(known).toContain(article.domain);
  });

  it('finds an article by id', () => {
    expect(findArticle(curatedArticles[0].id)?.title).toBe(curatedArticles[0].title);
    expect(findArticle('gibt-es-nicht')).toBeUndefined();
  });

  it('narrows to one Themenwelt', () => {
    for (const domain of domains) {
      expect(articlesForDomain(domain.id).every((article) => article.domain === domain.id)).toBe(
        true,
      );
    }
  });
});

describe('entriesOf', () => {
  it('resolves every entry a hand-written article refers to', () => {
    for (const article of curatedArticles) {
      const missing = article.entryIds.filter(
        (id) => !entriesOf(article).some((gear) => gear.id === id),
      );
      expect({ article: article.id, missing }).toEqual({ article: article.id, missing: [] });
    }
  });

  it('only refers to entries from its own Themenwelt', () => {
    for (const article of curatedArticles) {
      for (const gear of entriesOf(article)) expect(gear.domain).toBe(article.domain);
    }
  });

  it('only writes about entries that are marked as recently added', () => {
    for (const article of curatedArticles) {
      for (const gear of entriesOf(article)) expect(gear.addedOn).toBe(article.date);
    }
  });

  it('drops an entry id nothing matches instead of crashing', () => {
    const broken = { ...curatedArticles[0], entryIds: ['gibt-es-nicht'] };
    expect(entriesOf(broken)).toEqual([]);
  });
});

describe('loadGeneratedArticles', () => {
  it('drops a broken article instead of breaking the app', () => {
    expect(loadGeneratedArticles([{ id: 'kaputt' }], new Set())).toEqual([]);
  });

  it('survives a file that is not a list', () => {
    expect(loadGeneratedArticles({ nope: true }, new Set())).toEqual([]);
  });

  it('never lets a generated article overwrite a hand-written one', () => {
    const clone = { ...curatedArticles[0] };
    expect(loadGeneratedArticles([clone], new Set([clone.id]))).toEqual([]);
  });
});
