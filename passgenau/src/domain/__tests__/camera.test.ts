import { assessPair } from '../../engine/assess';
import { cameraDomain } from '../camera';
import type { Gear } from '../types';

const rules = cameraDomain.rules;

function make(category: string, attributes: Gear['attributes'], id = category): Gear {
  return { id, domain: 'camera', category, brand: 'Test', name: id, attributes };
}

function check(a: Gear, b: Gear, inventory: Gear[] = []) {
  return assessPair(a, b, rules, { inventory });
}

const sonyFf = make('camera-body', {
  mount: 'Sony E',
  sensor: 'Vollformat',
  cardSlots: ['SD UHS-II'],
  shoe: 'Sony Multi-Interface',
  ttl: 'Sony',
  battery: 'NP-FZ100',
  weightG: 660,
});

const sonyApsc = make('camera-body', {
  mount: 'Sony E',
  sensor: 'APS-C',
  cardSlots: ['SD UHS-II'],
  shoe: 'Sony Multi-Interface',
  ttl: 'Sony',
  battery: 'NP-FZ100',
  weightG: 493,
});

const canonBody = make('camera-body', {
  mount: 'Canon RF',
  sensor: 'Vollformat',
  cardSlots: ['SD UHS-II'],
  shoe: 'ISO-518',
  ttl: 'Canon E-TTL II',
  battery: 'LP-E6NH',
  weightG: 670,
});

describe('Bajonett', () => {
  const sonyLens = make(
    'lens',
    { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82 },
    'sony-lens',
  );
  const efLens = make(
    'lens',
    { mount: 'Canon EF', imageCircle: 'Vollformat', filterThreadMm: 77 },
    'ef-lens',
  );

  it('accepts a lens with the same mount', () => {
    expect(check(sonyFf, sonyLens).verdict).toBe('compatible');
  });

  it('rejects a foreign mount and says which adapter is missing', () => {
    const result = check(canonBody, efLens);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('Canon EF');
  });

  it('accepts a foreign mount once the matching adapter is in the inventory', () => {
    const adapter = make(
      'lens-adapter',
      { mountFrom: 'Canon EF', mountTo: 'Canon RF', autofocus: true },
      'ef-rf',
    );
    const result = check(canonBody, efLens, [canonBody, efLens, adapter]);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('Adapter');
  });

  it('ignores an adapter that bridges other mounts', () => {
    const adapter = make(
      'lens-adapter',
      { mountFrom: 'Nikon F', mountTo: 'Nikon Z', autofocus: true },
      'ftz',
    );
    expect(check(canonBody, efLens, [canonBody, efLens, adapter]).verdict).toBe('incompatible');
  });
});

describe('Bildkreis', () => {
  const ffLens = make(
    'lens',
    { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 82 },
    'ff-lens',
  );
  const apscLens = make(
    'lens',
    { mount: 'Sony E', imageCircle: 'APS-C', filterThreadMm: 67 },
    'apsc-lens',
  );

  it('warns when the lens does not cover the sensor', () => {
    const result = check(sonyFf, apscLens);
    expect(result.verdict).toBe('partial');
    expect(result.findings.some((f) => f.aspect === 'Bildkreis')).toBe(true);
  });

  it('accepts a larger image circle but mentions the crop factor', () => {
    const result = check(sonyApsc, ffLens);
    expect(result.verdict).toBe('compatible');
    expect(result.findings.find((f) => f.aspect === 'Bildkreis')?.hint).toContain('1,5');
  });

  it('says nothing about coverage when the mounts do not fit anyway', () => {
    const rfLens = make(
      'lens',
      { mount: 'Canon RF', imageCircle: 'APS-C', filterThreadMm: 55 },
      'rf-lens',
    );
    expect(check(sonyFf, rfLens).findings.some((f) => f.aspect === 'Bildkreis')).toBe(false);
  });
});

describe('Filtergewinde', () => {
  const lens = make(
    'lens',
    { mount: 'Sony E', imageCircle: 'Vollformat', filterThreadMm: 67 },
    'lens67',
  );

  it('accepts a filter with the same thread', () => {
    expect(check(lens, make('filter', { threadMm: 67 }, 'f67')).verdict).toBe('compatible');
  });

  it('allows a larger filter via a step-up ring', () => {
    const result = check(lens, make('filter', { threadMm: 82 }, 'f82'));
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].hint).toContain('67');
  });

  it('rejects a smaller filter because it would vignette', () => {
    expect(check(lens, make('filter', { threadMm: 49 }, 'f49')).verdict).toBe('incompatible');
  });

  it('upgrades the verdict when the step-up ring is owned', () => {
    const ring = make('step-up-ring', { fromMm: 67, toMm: 82 }, 'ring');
    const filter = make('filter', { threadMm: 82 }, 'f82');
    expect(check(lens, filter, [lens, filter, ring]).verdict).toBe('compatible');
  });
});

describe('Speicherkarte', () => {
  it('accepts a card the body has a slot for', () => {
    expect(
      check(sonyFf, make('memory-card', { cardType: 'SD UHS-II', speedMBs: 300 })).verdict,
    ).toBe('compatible');
  });

  it('accepts a slower SD card but flags the speed', () => {
    const result = check(sonyFf, make('memory-card', { cardType: 'SD UHS-I', speedMBs: 170 }));
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('UHS-I');
  });

  it('rejects a card standard the body has no slot for', () => {
    const result = check(
      sonyFf,
      make('memory-card', { cardType: 'CFexpress Type B', speedMBs: 1700 }),
    );
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('SD UHS-II');
  });
});

describe('Blitzschuh', () => {
  it('accepts a system flash of the same brand', () => {
    const flash = make('flash', { shoe: 'Sony Multi-Interface', ttl: 'Sony' });
    expect(check(sonyFf, flash).verdict).toBe('compatible');
  });

  it('fits a universal flash mechanically but without TTL', () => {
    const flash = make('flash', { shoe: 'ISO-518', ttl: 'manuell' });
    const result = check(sonyFf, flash);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('manuell');
  });

  it('warns when the TTL system belongs to another brand', () => {
    const flash = make('flash', { shoe: 'ISO-518', ttl: 'Canon E-TTL II' });
    const result = check(sonyFf, flash);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('TTL');
  });
});

describe('Akku und Stativ', () => {
  it('matches the battery model', () => {
    expect(check(sonyFf, make('camera-battery', { model: 'NP-FZ100' })).verdict).toBe('compatible');
    expect(check(sonyFf, make('camera-battery', { model: 'LP-E6NH' })).verdict).toBe(
      'incompatible',
    );
  });

  it('flags a tripod with little load reserve', () => {
    const light = make('tripod', { screw: '1/4"-20', maxLoadKg: 2 }, 'light-tripod');
    const solid = make('tripod', { screw: '1/4"-20', maxLoadKg: 9 }, 'solid-tripod');
    expect(check(sonyFf, light).verdict).toBe('partial');
    expect(check(sonyFf, solid).verdict).toBe('compatible');
  });
});
