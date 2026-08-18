import { assessPair } from '../../engine/assess';
import { STYLE_WORLDS, styleDomain, styleWorldNeighbours } from '../style';
import type { Gear } from '../types';

const rules = styleDomain.rules;

function make(category: string, attributes: Gear['attributes'], id = category): Gear {
  return { id, domain: 'style', category, brand: 'Test', name: id, attributes };
}

function check(a: Gear, b: Gear) {
  return assessPair(a, b, rules, { inventory: [] });
}

describe('Bandanstoß', () => {
  const springBarWatch = make('watch', {
    strapSystem: 'Federsteg',
    lugWidthMm: 20,
    caseDiameterMm: 40,
    caseColor: 'Silber',
    formality: 3,
  });

  it('accepts a strap with the same lug width', () => {
    const strap = make('watch-strap', {
      strapSystem: 'Federsteg',
      lugWidthMm: 20,
      material: 'Leder',
      quickRelease: true,
      formality: 4,
    });
    expect(check(springBarWatch, strap).verdict).toBe('compatible');
  });

  it('rejects a strap with the wrong lug width and names the right one', () => {
    const strap = make('watch-strap', {
      strapSystem: 'Federsteg',
      lugWidthMm: 22,
      material: 'Leder',
      quickRelease: true,
      formality: 4,
    });
    const result = check(springBarWatch, strap);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].hint).toContain('20');
  });

  it('mentions the spring bar tool for straps without quick release', () => {
    const strap = make('watch-strap', {
      strapSystem: 'Federsteg',
      lugWidthMm: 20,
      material: 'Metall',
      quickRelease: false,
      formality: 3,
    });
    const finding = check(springBarWatch, strap).findings[0];
    expect(finding.verdict).toBe('compatible');
    expect(finding.hint).toContain('Federstegwerkzeug');
  });

  it('rejects any third-party strap on a proprietary system', () => {
    const integrated = make(
      'watch',
      {
        strapSystem: 'integriert',
        lugWidthMm: 0,
        caseDiameterMm: 40,
        caseColor: 'Silber',
        formality: 4,
      },
      'prx',
    );
    const strap = make('watch-strap', {
      strapSystem: 'Federsteg',
      lugWidthMm: 20,
      material: 'Leder',
      quickRelease: true,
      formality: 4,
    });
    expect(check(integrated, strap).verdict).toBe('incompatible');
  });

  it('accepts a strap made for the same proprietary system', () => {
    const smartwatch = make(
      'watch',
      {
        strapSystem: 'Apple Watch 42/44/45/46 mm',
        lugWidthMm: 0,
        caseDiameterMm: 46,
        caseColor: 'Schwarz',
        formality: 2,
      },
      'apple',
    );
    const band = make(
      'watch-strap',
      {
        strapSystem: 'Apple Watch 42/44/45/46 mm',
        lugWidthMm: 0,
        material: 'Textil',
        quickRelease: true,
        formality: 2,
      },
      'sport-loop',
    );
    expect(check(smartwatch, band).verdict).toBe('compatible');
  });
});

describe('Stil-Niveau', () => {
  const suitTrousers = make(
    'clothing-bottom',
    { formality: 5, color: 'Grau', season: 'Ganzjährig' },
    'suit-trousers',
  );
  const oxfordShoe = make(
    'shoes',
    { formality: 5, leatherColor: 'Schwarz', season: 'Ganzjährig' },
    'oxford',
  );
  const sneaker = make(
    'shoes',
    { formality: 2, leatherColor: 'Weiß', season: 'Ganzjährig' },
    'sneaker',
  );
  const chino = make(
    'clothing-bottom',
    { formality: 3, color: 'Beige', season: 'Ganzjährig' },
    'chino',
  );

  it('is happy when both pieces sit at the same level', () => {
    expect(check(suitTrousers, oxfordShoe).verdict).toBe('compatible');
  });

  it('flags a one-step gap as still fine', () => {
    const chelsea = make(
      'shoes',
      { formality: 4, leatherColor: 'Braun', season: 'Ganzjährig' },
      'chelsea',
    );
    expect(check(chino, chelsea).verdict).toBe('compatible');
  });

  it('flags a two-step gap as a compromise', () => {
    expect(check(chino, oxfordShoe).verdict).toBe('partial');
  });

  it('leaves a one-step gap like chinos and sneakers alone', () => {
    expect(check(chino, sneaker).verdict).toBe('compatible');
  });

  it('calls a three-step gap a style break', () => {
    const result = check(suitTrousers, sneaker);
    expect(result.verdict).toBe('incompatible');
    expect(result.findings[0].kind).toBe('style');
  });

  it('also rates a watch against the outfit', () => {
    const gShock = make(
      'watch',
      {
        strapSystem: 'integriert',
        lugWidthMm: 0,
        caseDiameterMm: 43,
        caseColor: 'Schwarz',
        formality: 1,
      },
      'g-shock',
    );
    expect(check(gShock, suitTrousers).verdict).toBe('incompatible');
  });
});

describe('Stilwelten', () => {
  const world = (category: string, formality: number, styleWorld: string, id: string) =>
    make(category, { formality, styleWorld, season: 'Ganzjährig' }, id);

  it('declares its neighbours symmetrically', () => {
    for (const first of STYLE_WORLDS) {
      for (const second of styleWorldNeighbours(first)) {
        expect(STYLE_WORLDS).toContain(second);
        expect(styleWorldNeighbours(second)).toContain(first);
      }
    }
  });

  it('never lists a world as its own neighbour', () => {
    for (const entry of STYLE_WORLDS) {
      expect(styleWorldNeighbours(entry)).not.toContain(entry);
    }
  });

  it('is happy inside one world', () => {
    const shirt = world('clothing-top', 3, 'Smart Casual', 'sc-shirt');
    const chino = world('clothing-bottom', 3, 'Smart Casual', 'sc-chino');
    const finding = check(shirt, chino).findings.find((f) => f.aspect === 'Stilwelt');
    expect(finding?.verdict).toBe('compatible');
  });

  it('accepts neighbouring worlds', () => {
    const shirt = world('clothing-top', 3, 'Smart Casual', 'sc-shirt');
    const boot = world('shoes', 3, 'Workwear', 'ww-boot');
    expect(check(shirt, boot).findings.find((f) => f.aspect === 'Stilwelt')?.verdict).toBe(
      'compatible',
    );
  });

  it('flags worlds that have nothing to do with each other', () => {
    const shirt = world('clothing-top', 3, 'Business', 'bz-shirt');
    const shoe = world('shoes', 3, 'Outdoor', 'od-shoe');
    const finding = check(shirt, shoe).findings.find((f) => f.aspect === 'Stilwelt');
    expect(finding?.verdict).toBe('partial');
    expect(finding?.kind).toBe('style');
  });

  it('says nothing when a piece has no world assigned', () => {
    const shirt = world('clothing-top', 3, 'Business', 'bz-shirt');
    const plain = make('shoes', { formality: 3, season: 'Ganzjährig' }, 'plain-shoe');
    expect(check(shirt, plain).findings.some((f) => f.aspect === 'Stilwelt')).toBe(false);
  });
});

describe('Leder und Saison', () => {
  it('wants belt and shoes in the same leather tone', () => {
    const belt = make('belt', { leatherColor: 'Braun', formality: 3, widthMm: 35 });
    const blackShoe = make(
      'shoes',
      { formality: 4, leatherColor: 'Schwarz', season: 'Ganzjährig' },
      'black-shoe',
    );
    const brownShoe = make(
      'shoes',
      { formality: 4, leatherColor: 'Braun', season: 'Ganzjährig' },
      'brown-shoe',
    );
    expect(check(belt, brownShoe).verdict).toBe('compatible');
    const mismatch = check(belt, blackShoe);
    expect(mismatch.findings.find((f) => f.aspect === 'Lederton')?.verdict).toBe('partial');
  });

  it('flags a summer top worn with winter trousers', () => {
    const linen = make('clothing-top', { formality: 3, color: 'Weiß', season: 'Sommer' }, 'linen');
    const flannel = make(
      'clothing-bottom',
      { formality: 3, color: 'Grau', season: 'Winter' },
      'flannel',
    );
    const result = check(linen, flannel);
    expect(result.findings.find((f) => f.aspect === 'Saison')?.verdict).toBe('partial');
  });

  it('says nothing about season when one piece works all year', () => {
    const shirt = make(
      'clothing-top',
      { formality: 3, color: 'Weiß', season: 'Ganzjährig' },
      'shirt',
    );
    const jeans = make(
      'clothing-bottom',
      { formality: 2, color: 'Blau', season: 'Ganzjährig' },
      'jeans',
    );
    expect(check(shirt, jeans).findings.some((f) => f.aspect === 'Saison')).toBe(false);
  });
});
