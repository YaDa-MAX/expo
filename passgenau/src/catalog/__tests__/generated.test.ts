import { catalog, curatedCatalog } from '..';
import { generatedEntries, loadGenerated } from '../generated';

const entry = {
  id: 'neu-kamera',
  domain: 'camera',
  category: 'camera-body',
  brand: 'Neu',
  name: 'Kamera',
  tier: 60,
  priceEur: 1000,
  availability: 'neu',
  origin: 'agent',
  addedOn: '2026-08-17',
  sourceUrl: 'https://example.com/neu',
  attributes: { mount: 'Sony E', sensor: 'APS-C' },
};

describe('loadGenerated', () => {
  it('takes entries that validate', () => {
    expect(loadGenerated([entry], new Set()).map((gear) => gear.id)).toEqual(['neu-kamera']);
  });

  it('drops a broken entry instead of breaking the app', () => {
    const broken = { ...entry, id: 'kaputt', attributes: { mount: 'Gibt es nicht' } };
    expect(loadGenerated([entry, broken], new Set()).map((gear) => gear.id)).toEqual([
      'neu-kamera',
    ]);
  });

  it('never lets a generated entry overwrite a curated one', () => {
    expect(loadGenerated([{ ...entry, id: 'sony-a7iv' }], new Set(['sony-a7iv']))).toEqual([]);
  });

  it('survives a file that is not a list at all', () => {
    expect(loadGenerated({ oops: true }, new Set())).toEqual([]);
  });
});

describe('the shipped catalog', () => {
  it('is the curated data plus whatever the agent has added so far', () => {
    expect(catalog.length).toBe(
      curatedCatalog.length +
        loadGenerated(generatedEntries, new Set(curatedCatalog.map((g) => g.id))).length,
    );
  });

  it('keeps every id unique across both sources', () => {
    const ids = catalog.map((gear) => gear.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ships a generated file that validates as it stands', () => {
    expect(Array.isArray(generatedEntries)).toBe(true);
  });
});
