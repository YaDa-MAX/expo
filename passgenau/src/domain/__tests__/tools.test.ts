import { assessPair } from '../../engine/assess';
import { toolsDomain } from '../tools';
import type { Gear } from '../types';

const rules = toolsDomain.rules;

function make(category: string, attributes: Gear['attributes'], id = category): Gear {
  return { id, domain: 'tools', category, brand: 'Test', name: id, attributes };
}

function check(a: Gear, b: Gear, inventory: Gear[] = []) {
  return assessPair(a, b, rules, { inventory });
}

const drill = make('power-tool', {
  batterySystem: 'Bosch Professional 18V',
  voltageV: 18,
  accessoryMount: 'Schnellspannfutter',
});
const hammer = make(
  'power-tool',
  { batterySystem: 'Bosch Professional 18V', voltageV: 18, accessoryMount: 'SDS-plus' },
  'hammer',
);
const impactDriver = make(
  'power-tool',
  { batterySystem: 'Makita LXT 18V', voltageV: 18, accessoryMount: '1/4" Innensechskant' },
  'impact',
);

describe('Akkusystem', () => {
  it('accepts a battery from the same system', () => {
    const battery = make('tool-battery', {
      batterySystem: 'Bosch Professional 18V',
      voltageV: 18,
      capacityAh: 8,
    });
    expect(check(drill, battery).verdict).toBe('compatible');
  });

  it('rejects a battery from a different system and names both', () => {
    const battery = make(
      'tool-battery',
      { batterySystem: 'Makita LXT 18V', voltageV: 18, capacityAh: 5 },
      'makita-bat',
    );
    const result = check(drill, battery);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].message).toContain('Makita LXT 18V');
    expect(result.findings[0].message).toContain('Bosch Professional 18V');
  });

  it('does not mix up the two 18 V lines of one brand', () => {
    const homeBattery = make(
      'tool-battery',
      { batterySystem: 'Bosch Home & Garden 18V', voltageV: 18, capacityAh: 2.5 },
      'pba',
    );
    expect(check(drill, homeBattery).verdict).toBe('incompatible');
  });

  it('rejects the wrong voltage inside one system', () => {
    const battery = make(
      'tool-battery',
      { batterySystem: 'Bosch Professional 18V', voltageV: 12, capacityAh: 3 },
      'gba12',
    );
    expect(check(drill, battery).verdict).toBe('incompatible');
  });

  it('matches charger and battery', () => {
    const charger = make('charger', { batterySystem: 'Bosch Professional 18V', voltageV: 18 });
    const good = make('tool-battery', {
      batterySystem: 'Bosch Professional 18V',
      voltageV: 18,
      capacityAh: 4,
    });
    const bad = make(
      'tool-battery',
      { batterySystem: 'DeWalt XR 18V', voltageV: 18, capacityAh: 5 },
      'dewalt-bat',
    );
    expect(check(charger, good).verdict).toBe('compatible');
    expect(check(charger, bad).verdict).toBe('incompatible');
  });
});

describe('Werkzeugaufnahme', () => {
  const sdsBit = make('drill-bit', { shank: 'SDS-plus' }, 'sds-bit');
  const roundBit = make('drill-bit', { shank: 'Rundschaft' }, 'round-bit');
  const hexBit = make('drill-bit', { shank: '1/4" Sechskant' }, 'hex-bit');

  it('puts SDS-plus bits into an SDS-plus hammer', () => {
    expect(check(hammer, sdsBit).verdict).toBe('compatible');
  });

  it('keeps SDS-plus bits out of a keyless chuck', () => {
    expect(check(drill, sdsBit).verdict).toBe('incompatible');
  });

  it('suggests a chuck adapter for round shanks in a hammer', () => {
    const result = check(hammer, roundBit);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('SDS-plus');
  });

  it('accepts both round and hex shanks in a keyless chuck', () => {
    expect(check(drill, roundBit).verdict).toBe('compatible');
    expect(check(drill, hexBit).verdict).toBe('compatible');
  });

  it('accepts only hex shanks in an impact driver', () => {
    expect(check(impactDriver, hexBit).verdict).toBe('compatible');
    expect(check(impactDriver, roundBit).verdict).toBe('incompatible');
  });
});

describe('Sägeblätter', () => {
  const circularSaw = make(
    'power-tool',
    {
      batterySystem: 'Makita LXT 18V',
      voltageV: 18,
      accessoryMount: 'Kreissägeblatt',
      bladeDiameterMm: 165,
      bladeBoreMm: 20,
    },
    'circular-saw',
  );
  const jigsaw = make(
    'power-tool',
    { batterySystem: 'Bosch Professional 18V', voltageV: 18, accessoryMount: 'T-Schaft' },
    'jigsaw',
  );

  it('accepts the exact blade the saw is built for', () => {
    const blade = make(
      'saw-blade',
      { mount: 'Kreissägeblatt', diameterMm: 165, boreMm: 20 },
      'blade-165',
    );
    expect(check(circularSaw, blade).verdict).toBe('compatible');
  });

  it('rejects a blade that is larger than the guard allows', () => {
    const blade = make(
      'saw-blade',
      { mount: 'Kreissägeblatt', diameterMm: 190, boreMm: 30 },
      'blade-190',
    );
    expect(check(circularSaw, blade).verdict).toBe('incompatible');
  });

  it('accepts a smaller blade but warns about the cutting depth', () => {
    const blade = make(
      'saw-blade',
      { mount: 'Kreissägeblatt', diameterMm: 136, boreMm: 20 },
      'blade-136',
    );
    const result = check(circularSaw, blade);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('Schnitttiefe');
  });

  it('offers a reducing ring for a larger bore', () => {
    const blade = make(
      'saw-blade',
      { mount: 'Kreissägeblatt', diameterMm: 165, boreMm: 30 },
      'blade-bore30',
    );
    const result = check(circularSaw, blade);
    expect(result.verdict).toBe('partial');
    expect(result.findings.find((f) => f.aspect === 'Bohrung')?.hint).toContain('Reduzierring');
  });

  it('rejects a jigsaw blade in a circular saw', () => {
    const blade = make('saw-blade', { mount: 'T-Schaft' }, 'jig-blade');
    expect(check(circularSaw, blade).verdict).toBe('incompatible');
    expect(check(jigsaw, blade).verdict).toBe('compatible');
  });
});

describe('Winkelschleifer und Säbelsäge', () => {
  const grinder = make(
    'power-tool',
    {
      batterySystem: 'Bosch Professional 18V',
      voltageV: 18,
      accessoryMount: 'Trenn-/Schruppscheibe',
      bladeDiameterMm: 125,
      bladeBoreMm: 22.23,
    },
    'grinder',
  );
  const sabreSaw = make(
    'power-tool',
    {
      batterySystem: 'Makita LXT 18V',
      voltageV: 18,
      accessoryMount: 'Säbelsäge (Universalschaft)',
    },
    'sabre-saw',
  );

  it('accepts a disc of the right size and bore', () => {
    const disc = make(
      'saw-blade',
      { mount: 'Trenn-/Schruppscheibe', diameterMm: 125, boreMm: 22.23 },
      'disc-125',
    );
    expect(check(grinder, disc).verdict).toBe('compatible');
  });

  it('rejects a disc that is too large for the guard', () => {
    const disc = make(
      'saw-blade',
      { mount: 'Trenn-/Schruppscheibe', diameterMm: 230, boreMm: 22.23 },
      'disc-230',
    );
    expect(check(grinder, disc).verdict).toBe('incompatible');
  });

  it('checks the bore on discs too, not only on circular saw blades', () => {
    const disc = make(
      'saw-blade',
      { mount: 'Trenn-/Schruppscheibe', diameterMm: 125, boreMm: 25.4 },
      'disc-bore',
    );
    expect(check(grinder, disc).findings.find((f) => f.aspect === 'Bohrung')?.verdict).toBe(
      'partial',
    );
  });

  it('accepts a universal-shank blade in a reciprocating saw', () => {
    const blade = make('saw-blade', { mount: 'Säbelsäge (Universalschaft)' }, 'sabre-blade');
    expect(check(sabreSaw, blade).verdict).toBe('compatible');
    expect(check(grinder, blade).verdict).toBe('incompatible');
  });
});

describe('Antriebsvierkant', () => {
  const ratchetHalf = make('ratchet', { driveSize: '1/2"' }, 'ratchet-1-2');
  const socketHalf = make('socket', { driveSize: '1/2"' }, 'socket-1-2');
  const socketQuarter = make('socket', { driveSize: '1/4"' }, 'socket-1-4');
  const adapter = make('drive-adapter', { fromDrive: '1/2"', toDrive: '1/4"' }, 'adapter-1-2-1-4');

  it('accepts sockets with the same drive size', () => {
    expect(check(ratchetHalf, socketHalf).verdict).toBe('compatible');
  });

  it('only accepts a different drive size with an adapter', () => {
    expect(check(ratchetHalf, socketQuarter).verdict).toBe('partial');
    expect(check(ratchetHalf, socketQuarter, [ratchetHalf, socketQuarter, adapter]).verdict).toBe(
      'compatible',
    );
  });

  it('checks the adapter against both sides', () => {
    expect(check(adapter, ratchetHalf).verdict).toBe('compatible');
    expect(check(adapter, socketQuarter).verdict).toBe('compatible');
    expect(check(adapter, socketHalf).verdict).toBe('incompatible');
  });
});
