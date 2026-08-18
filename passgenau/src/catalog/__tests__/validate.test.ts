import { catalog } from '..';
import { validateGearBatch, validateGearRecord } from '../validate';

const valid = {
  id: 'testmarke-testbody',
  domain: 'camera',
  category: 'camera-body',
  brand: 'Testmarke',
  name: 'Testbody',
  tier: 55,
  priceEur: 900,
  releaseYear: 2025,
  availability: 'neu',
  origin: 'agent',
  addedOn: '2026-08-17',
  sourceUrl: 'https://example.com/testbody',
  attributes: { mount: 'Sony E', sensor: 'APS-C', cardSlots: ['SD UHS-II'], weightG: 500 },
};

function errorsFor(patch: Record<string, unknown>) {
  const result = validateGearRecord({ ...valid, ...patch });
  return result.ok ? [] : result.errors;
}

describe('validateGearRecord', () => {
  it('accepts a well-formed entry and hands back typed gear', () => {
    const result = validateGearRecord(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.gear.id).toBe('testmarke-testbody');
      expect(result.gear.attributes.mount).toBe('Sony E');
    }
  });

  it('rejects anything that is not an object', () => {
    expect(validateGearRecord('nope').ok).toBe(false);
    expect(validateGearRecord(null).ok).toBe(false);
    expect(validateGearRecord([valid]).ok).toBe(false);
  });

  it('insists on a slug-shaped id', () => {
    expect(errorsFor({ id: '' }).join()).toContain('id');
    expect(errorsFor({ id: 'Sony A7 IV' }).join()).toContain('id');
    expect(errorsFor({ id: 'sony-a7iv' })).toEqual([]);
  });

  it('rejects an unknown Themenwelt', () => {
    expect(errorsFor({ domain: 'drohnen' }).join()).toContain('domain');
  });

  it('rejects a category the Themenwelt does not declare', () => {
    expect(errorsFor({ category: 'gimbal' }).join()).toContain('category');
  });

  it('requires brand and name', () => {
    expect(errorsFor({ brand: '' }).join()).toContain('brand');
    expect(errorsFor({ name: 42 }).join()).toContain('name');
  });

  it('keeps tier and price in range', () => {
    expect(errorsFor({ tier: 120 }).join()).toContain('tier');
    expect(errorsFor({ tier: -1 }).join()).toContain('tier');
    expect(errorsFor({ priceEur: 0 }).join()).toContain('priceEur');
  });

  it('checks availability, origin, release year and source url', () => {
    expect(errorsFor({ availability: 'bald' }).join()).toContain('availability');
    expect(errorsFor({ origin: 'irgendwer' }).join()).toContain('origin');
    expect(errorsFor({ releaseYear: 1650 }).join()).toContain('releaseYear');
    expect(errorsFor({ sourceUrl: 'http://example.com' }).join()).toContain('sourceUrl');
  });

  it('requires every attribute the category marks as required', () => {
    expect(errorsFor({ attributes: { sensor: 'APS-C' } }).join()).toContain('mount');
  });

  it('rejects a select value the category does not offer', () => {
    expect(errorsFor({ attributes: { mount: 'Sony Z', sensor: 'APS-C' } }).join()).toContain(
      'mount',
    );
  });

  it('rejects an attribute key no rule ever reads', () => {
    const errors = errorsFor({ attributes: { mount: 'Sony E', sensor: 'APS-C', megapixel: 61 } });
    expect(errors.join()).toContain('megapixel');
  });

  it('checks the type of each attribute', () => {
    expect(
      errorsFor({ attributes: { mount: 'Sony E', sensor: 'APS-C', weightG: 'schwer' } }).join(),
    ).toContain('weightG');
    expect(
      errorsFor({
        attributes: { mount: 'Sony E', sensor: 'APS-C', cardSlots: 'SD UHS-II' },
      }).join(),
    ).toContain('cardSlots');
    expect(
      errorsFor({
        attributes: { mount: 'Sony E', sensor: 'APS-C', cardSlots: ['SD UHS-9'] },
      }).join(),
    ).toContain('cardSlots');
  });

  it('rejects an id that is already taken', () => {
    const result = validateGearRecord(valid, { knownIds: new Set(['testmarke-testbody']) });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.join()).toContain('bereits');
  });

  it('collects every problem at once so one round of fixes is enough', () => {
    const result = validateGearRecord({ ...valid, tier: 500, brand: '', category: 'gimbal' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe('validateGearBatch', () => {
  it('separates the entries it can use from the ones it cannot', () => {
    const result = validateGearBatch([valid, { ...valid, id: 'kaputt', domain: 'raumschiffe' }]);
    expect(result.accepted.map((gear) => gear.id)).toEqual(['testmarke-testbody']);
    expect(result.rejected).toHaveLength(1);
    expect(result.rejected[0].index).toBe(1);
  });

  it('treats ids used earlier in the same batch as taken', () => {
    const result = validateGearBatch([valid, { ...valid, name: 'Zwilling' }]);
    expect(result.accepted).toHaveLength(1);
    expect(result.rejected[0].errors.join()).toContain('bereits');
  });

  it('honours ids that already exist in the catalog', () => {
    const result = validateGearBatch([{ ...valid, id: 'sony-a7iv' }], {
      knownIds: new Set(catalog.map((gear) => gear.id)),
    });
    expect(result.accepted).toHaveLength(0);
  });

  it('rejects a payload that is not a list', () => {
    expect(validateGearBatch({ entries: [] }).rejected).toHaveLength(1);
  });
});

describe('the curated catalog itself', () => {
  it('passes the same validation the agent has to pass', () => {
    const result = validateGearBatch(catalog);
    expect(
      result.rejected.map((entry) => `${entry.id ?? entry.index}: ${entry.errors.join('; ')}`),
    ).toEqual([]);
  });
});
