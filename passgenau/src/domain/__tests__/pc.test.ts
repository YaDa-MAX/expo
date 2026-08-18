import { assessPair } from '../../engine/assess';
import { pcDomain } from '../pc';
import type { Gear } from '../types';

const rules = pcDomain.rules;

function make(category: string, attributes: Gear['attributes'], id = category): Gear {
  return { id, domain: 'pc', category, brand: 'Test', name: id, attributes };
}

function check(a: Gear, b: Gear) {
  return assessPair(a, b, rules, { inventory: [] });
}

const am5Cpu = make('cpu', {
  socket: 'AM5',
  memoryTypes: ['DDR5'],
  tdpW: 120,
  pcieGen: 5,
  igpu: true,
});
const lga1700Cpu = make(
  'cpu',
  { socket: 'LGA1700', memoryTypes: ['DDR4', 'DDR5'], tdpW: 125, pcieGen: 5, igpu: true },
  'intel-cpu',
);
const am5Board = make('motherboard', {
  socket: 'AM5',
  formFactor: 'ATX',
  memoryType: 'DDR5',
  memorySlots: 4,
  m2Slots: 3,
  sataPorts: 4,
  pcieGen: 4,
});

describe('Sockel und Speicher', () => {
  it('matches CPU and board by socket', () => {
    expect(check(am5Cpu, am5Board).verdict).toBe('compatible');
  });

  it('rejects a CPU for another socket and names both', () => {
    const result = check(lga1700Cpu, am5Board);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].message).toContain('LGA1700');
    expect(result.findings[0].message).toContain('AM5');
  });

  it('rejects DDR4 modules on a DDR5 board', () => {
    const ddr4 = make('ram', {
      memoryType: 'DDR4',
      speedMts: 3200,
      modules: 2,
      capacityGb: 32,
      heightMm: 34,
    });
    expect(check(ddr4, am5Board).verdict).toBe('incompatible');
  });

  it('accepts fast DDR5 but points at the BIOS profile', () => {
    const ddr5 = make('ram', {
      memoryType: 'DDR5',
      speedMts: 6000,
      modules: 2,
      capacityGb: 32,
      heightMm: 44,
    });
    const result = check(ddr5, am5Board);
    expect(result.verdict).toBe('compatible');
    expect(result.findings.find((f) => f.aspect === 'Speichertakt')?.hint).toMatch(/EXPO|XMP/);
  });

  it('checks the memory type against the CPU as well', () => {
    const ddr4 = make('ram', {
      memoryType: 'DDR4',
      speedMts: 3200,
      modules: 2,
      capacityGb: 32,
      heightMm: 34,
    });
    expect(check(ddr4, am5Cpu).verdict).toBe('incompatible');
    expect(check(ddr4, lga1700Cpu).verdict).toBe('compatible');
  });
});

describe('Kühler', () => {
  const bigAir = make(
    'cooler',
    {
      sockets: ['AM5', 'AM4', 'LGA1700'],
      type: 'Luft',
      heightMm: 168,
      tdpRatingW: 250,
      ramClearanceMm: 32,
    },
    'big-air',
  );
  const lowProfile = make(
    'cooler',
    { sockets: ['LGA1700'], type: 'Luft', heightMm: 37, tdpRatingW: 65, ramClearanceMm: 60 },
    'low-profile',
  );
  const aio = make(
    'cooler',
    {
      sockets: ['AM5', 'LGA1700'],
      type: 'AiO',
      radiatorMm: 360,
      tdpRatingW: 350,
      ramClearanceMm: 60,
    },
    'aio-360',
  );
  const itxCase = make(
    'case',
    {
      formFactors: ['Mini-ITX'],
      maxGpuLengthMm: 330,
      maxCoolerHeightMm: 155,
      psuFormFactors: ['SFX'],
      radiatorMm: [240, 280],
    },
    'itx-case',
  );

  it('matches the socket', () => {
    expect(check(bigAir, am5Cpu).verdict).toBe('compatible');
    expect(check(lowProfile, am5Cpu).verdict).toBe('incompatible');
  });

  it('warns when the cooler is too weak for the CPU', () => {
    const result = check(lowProfile, lga1700Cpu);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('125');
  });

  it('rejects a tower cooler that does not fit the case', () => {
    expect(check(bigAir, itxCase).verdict).toBe('incompatible');
  });

  it('rejects a radiator size the case does not support', () => {
    const result = check(aio, itxCase);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('240');
  });

  it('rejects an all-in-one in a case that takes no radiator at all', () => {
    const noRadiator = make('case', { ...itxCase.attributes, radiatorMm: [] }, 'no-radiator-case');
    const result = check(aio, noRadiator);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('keine Radiatoren');
  });

  it('warns when tall memory collides with the cooler', () => {
    const tallRam = make('ram', {
      memoryType: 'DDR5',
      speedMts: 6000,
      modules: 2,
      capacityGb: 32,
      heightMm: 44,
    });
    expect(check(tallRam, bigAir).verdict).toBe('partial');
    expect(check(tallRam, aio).verdict).toBe('compatible');
  });
});

describe('Gehäuse, Grafikkarte und Netzteil', () => {
  const atxCase = make('case', {
    formFactors: ['ATX', 'Micro-ATX', 'Mini-ITX'],
    maxGpuLengthMm: 355,
    maxCoolerHeightMm: 170,
    psuFormFactors: ['ATX'],
    radiatorMm: [240, 280, 360],
  });
  const bigGpu = make(
    'gpu',
    {
      lengthMm: 348,
      slots: 3.2,
      tdpW: 360,
      powerConnector: '1× 12V-2x6',
      recommendedPsuW: 850,
      pcieGen: 5,
    },
    'big-gpu',
  );
  const hugeGpu = make(
    'gpu',
    {
      lengthMm: 400,
      slots: 4,
      tdpW: 450,
      powerConnector: '1× 12V-2x6',
      recommendedPsuW: 1000,
      pcieGen: 5,
    },
    'huge-gpu',
  );

  it('accepts a board the case is rated for', () => {
    expect(check(am5Board, atxCase).verdict).toBe('compatible');
  });

  it('flags a graphics card that is a very tight fit', () => {
    const result = check(bigGpu, atxCase);
    expect(result.verdict).toBe('partial');
    expect(result.findings[0].message).toContain('7 mm');
  });

  it('rejects a graphics card that is simply too long', () => {
    expect(check(hugeGpu, atxCase).verdict).toBe('incompatible');
  });

  it('rejects an SFX power supply in an ATX-only case', () => {
    const sfx = make(
      'psu',
      { wattageW: 750, formFactor: 'SFX', connector12v2x6: 1, connectorPcie8: 3 },
      'sfx',
    );
    expect(check(sfx, atxCase).verdict).toBe('incompatible');
  });

  it('rates the wattage against the card', () => {
    const strong = make(
      'psu',
      { wattageW: 850, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 4 },
      'psu850',
    );
    const tight = make(
      'psu',
      { wattageW: 800, formFactor: 'ATX', connector12v2x6: 1, connectorPcie8: 4 },
      'psu800',
    );
    const weak = make(
      'psu',
      { wattageW: 500, formFactor: 'ATX', connector12v2x6: 0, connectorPcie8: 2 },
      'psu500',
    );
    expect(check(strong, bigGpu).verdict).toBe('compatible');
    expect(check(tight, bigGpu).verdict).toBe('partial');
    expect(check(weak, bigGpu).verdict).toBe('incompatible');
  });

  it('flags a missing 12V-2x6 connector', () => {
    const noModern = make(
      'psu',
      { wattageW: 900, formFactor: 'ATX', connector12v2x6: 0, connectorPcie8: 4 },
      'psu900',
    );
    const result = check(noModern, bigGpu);
    expect(result.findings.find((f) => f.aspect === 'Stromstecker')?.verdict).toBe('partial');
  });
});

describe('Massenspeicher', () => {
  it('accepts an NVMe drive when the board has an M.2 slot', () => {
    const nvme = make('storage', { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 });
    expect(check(nvme, am5Board).verdict).toBe('compatible');
  });

  it('accepts a faster drive on a slower slot but says it will throttle', () => {
    const gen5 = make('storage', { interface: 'M.2 NVMe', pcieGen: 5, capacityGb: 2000 }, 'gen5');
    const result = check(gen5, am5Board);
    expect(result.verdict).toBe('compatible');
    expect(result.findings[0].hint).toContain('PCIe 4');
  });

  it('rejects an M.2 drive when the board has no M.2 slot', () => {
    const oldBoard = make(
      { ...am5Board }.category,
      { ...am5Board.attributes, m2Slots: 0 },
      'old-board',
    );
    const nvme = make('storage', { interface: 'M.2 NVMe', pcieGen: 4, capacityGb: 2000 });
    expect(check(nvme, oldBoard).verdict).toBe('incompatible');
  });
});
