import { assessCandidate, assessInventory, assessPair, worstVerdict } from '../assess';
import type { Gear, Rule } from '../../domain/types';

function gear(id: string, category: string, attributes: Gear['attributes'] = {}): Gear {
  return { id, domain: 'camera', category, brand: 'ACME', name: id, attributes };
}

const mountRule: Rule = {
  id: 'test.mount',
  domain: 'camera',
  aspect: 'Bajonett',
  kind: 'fit',
  between: ['camera-body', 'lens'],
  check(body, lens) {
    return body.attributes.mount === lens.attributes.mount
      ? { verdict: 'compatible', message: 'passt' }
      : { verdict: 'incompatible', message: 'passt nicht' };
  },
};

const coverageRule: Rule = {
  id: 'test.coverage',
  domain: 'camera',
  aspect: 'Bildkreis',
  kind: 'fit',
  between: ['camera-body', 'lens'],
  check(body, lens) {
    if (body.attributes.mount !== lens.attributes.mount) return null;
    return body.attributes.sensor === lens.attributes.circle
      ? null
      : { verdict: 'partial', message: 'Crop' };
  },
};

const rules = [mountRule, coverageRule];

describe('assessPair', () => {
  const body = gear('body', 'camera-body', { mount: 'E', sensor: 'ff' });

  it('reports "unrelated" when no rule links the two categories', () => {
    const result = assessPair(body, gear('bag', 'bag'), rules, { inventory: [] });
    expect(result.verdict).toBe('unrelated');
    expect(result.findings).toHaveLength(0);
  });

  it('orients the pair so a rule always sees its first category first', () => {
    const lens = gear('lens', 'lens', { mount: 'E', circle: 'ff' });
    // Passing the lens first must give the same answer as passing the body first.
    expect(assessPair(lens, body, rules, { inventory: [] }).verdict).toBe('compatible');
    expect(assessPair(body, lens, rules, { inventory: [] }).verdict).toBe('compatible');
  });

  it('keeps the worst verdict but collects every finding', () => {
    const apsc = gear('apsc-lens', 'lens', { mount: 'E', circle: 'apsc' });
    const result = assessPair(body, apsc, rules, { inventory: [] });
    expect(result.verdict).toBe('partial');
    expect(result.findings.map((f) => f.ruleId)).toEqual(['test.mount', 'test.coverage']);
  });

  it('lets one incompatible finding outweigh a compatible one', () => {
    const foreign = gear('foreign', 'lens', { mount: 'RF', circle: 'ff' });
    expect(assessPair(body, foreign, rules, { inventory: [] }).verdict).toBe('incompatible');
  });

  it('skips rules from another domain', () => {
    const otherDomain: Gear = { ...gear('x', 'lens', { mount: 'E' }), domain: 'pc' };
    expect(assessPair(body, otherDomain, rules, { inventory: [] }).verdict).toBe('unrelated');
  });
});

describe('worstVerdict', () => {
  it('ranks incompatible over partial over compatible', () => {
    expect(worstVerdict(['compatible', 'partial'])).toBe('partial');
    expect(worstVerdict(['partial', 'incompatible', 'compatible'])).toBe('incompatible');
    expect(worstVerdict(['compatible', 'compatible'])).toBe('compatible');
  });

  it('falls back to "unrelated" for an empty list', () => {
    expect(worstVerdict([])).toBe('unrelated');
  });
});

describe('assessInventory', () => {
  const body = {
    ...gear('body', 'camera-body', { mount: 'E', sensor: 'ff' }),
    catalogId: null,
    addedAt: 0,
  };
  const good = {
    ...gear('good', 'lens', { mount: 'E', circle: 'ff' }),
    catalogId: null,
    addedAt: 0,
  };
  const bad = {
    ...gear('bad', 'lens', { mount: 'RF', circle: 'ff' }),
    catalogId: null,
    addedAt: 0,
  };

  it('returns every related pair exactly once and drops unrelated ones', () => {
    const result = assessInventory([body, good, bad], rules);
    expect(result.pairs).toHaveLength(2); // body↔good and body↔bad; good↔bad has no rule
    expect(result.pairs.every((p) => p.verdict !== 'unrelated')).toBe(true);
  });

  it('summarises the status of each item', () => {
    const result = assessInventory([body, good, bad], rules);
    expect(result.statusById[bad.id]).toBe('incompatible');
    expect(result.statusById[good.id]).toBe('compatible');
    // The body is fine with one lens and broken with the other → worst wins.
    expect(result.statusById[body.id]).toBe('incompatible');
  });

  it('marks an item nothing connects to as "unrelated"', () => {
    const lone = { ...gear('lone', 'bag'), catalogId: null, addedAt: 0 };
    const result = assessInventory([body, lone], rules);
    expect(result.statusById[lone.id]).toBe('unrelated');
  });

  it('counts conflicts', () => {
    expect(assessInventory([body, good, bad], rules).conflictCount).toBe(1);
  });
});

describe('assessCandidate', () => {
  const body = {
    ...gear('body', 'camera-body', { mount: 'E', sensor: 'ff' }),
    catalogId: null,
    addedAt: 0,
  };

  it('checks a market item against the whole inventory', () => {
    const candidate = gear('cand', 'lens', { mount: 'E', circle: 'apsc' });
    const result = assessCandidate(candidate, [body], rules);
    expect(result.verdict).toBe('partial');
    expect(result.relatedPairs).toHaveLength(1);
  });

  it('reports "unrelated" when the candidate connects to nothing owned', () => {
    const result = assessCandidate(gear('cand', 'bag'), [body], rules);
    expect(result.verdict).toBe('unrelated');
    expect(result.relatedPairs).toHaveLength(0);
  });
});
