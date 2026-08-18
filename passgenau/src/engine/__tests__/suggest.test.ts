import { suggest } from '../suggest';
import type { Gear, InventoryItem, Rule } from '../../domain/types';

function gear(
  id: string,
  category: string,
  tier: number,
  attributes: Gear['attributes'] = {},
): Gear {
  return { id, domain: 'camera', category, brand: 'ACME', name: id, tier, attributes };
}

function owned(item: Gear, catalogId: string | null = null): InventoryItem {
  return { ...item, catalogId, addedAt: 0 };
}

const mountRule: Rule = {
  id: 'test.mount',
  domain: 'camera',
  aspect: 'Bajonett',
  kind: 'fit',
  between: ['camera-body', 'lens'],
  check: (body, lens) =>
    body.attributes.mount === lens.attributes.mount
      ? { verdict: 'compatible', message: 'passt' }
      : { verdict: 'incompatible', message: 'anderes Bajonett' },
};

const cardRule: Rule = {
  id: 'test.card',
  domain: 'camera',
  aspect: 'Speicherkarte',
  kind: 'fit',
  between: ['camera-body', 'memory-card'],
  check: () => ({ verdict: 'compatible', message: 'passt' }),
};

const rules = [mountRule, cardRule];

const bodyBasic = gear('body-basic', 'camera-body', 40, { mount: 'E' });
const bodyPro = gear('body-pro', 'camera-body', 85, { mount: 'E' });
const bodyPeer = gear('body-peer', 'camera-body', 43, { mount: 'E' });
const bodyWeak = gear('body-weak', 'camera-body', 15, { mount: 'E' });
const lensE = gear('lens-e', 'lens', 60, { mount: 'E' });
const lensRf = gear('lens-rf', 'lens', 90, { mount: 'RF' });
const card = gear('card', 'memory-card', 50);
const wrench = { ...gear('wrench', 'ratchet', 50), domain: 'tools' as const };

const catalog = [bodyBasic, bodyPro, bodyPeer, bodyWeak, lensE, lensRf, card, wrench];

describe('suggest', () => {
  const inventory = [owned(bodyBasic, 'body-basic')];

  function byId(id: string) {
    return suggest({ inventory, catalog, rules }).find((s) => s.item.id === id);
  }

  it('returns nothing when the inventory is empty', () => {
    expect(suggest({ inventory: [], catalog, rules })).toEqual([]);
  });

  it('never suggests something already owned', () => {
    expect(byId('body-basic')).toBeUndefined();
  });

  it('never suggests gear that conflicts with the setup', () => {
    expect(byId('lens-rf')).toBeUndefined();
  });

  it('ignores domains the user owns nothing in', () => {
    expect(byId('wrench')).toBeUndefined();
  });

  it('calls a compatible item from an unowned category an extension', () => {
    expect(byId('lens-e')?.kind).toBe('extension');
    expect(byId('card')?.kind).toBe('extension');
  });

  it('calls a clearly stronger item in an owned category an upgrade', () => {
    const suggestion = byId('body-pro');
    expect(suggestion?.kind).toBe('upgrade');
    expect(suggestion?.relatedOwnedId).toBe(bodyBasic.id);
  });

  it('calls a similarly strong item in an owned category an alternative', () => {
    expect(byId('body-peer')?.kind).toBe('alternative');
  });

  it('does not suggest a downgrade', () => {
    expect(byId('body-weak')).toBeUndefined();
  });

  it('measures an upgrade against owned gear that actually fits the setup', () => {
    // Two lenses in the bag: the cheaper one fits the body, the pricier one does not.
    // An upgrade has to be judged against the lens that is really in use.
    const mixed = [
      owned(bodyBasic, 'body-basic'),
      owned(lensE, 'lens-e'),
      owned(lensRf, 'lens-rf'),
    ];
    const betterLens = gear('lens-e-pro', 'lens', 85, { mount: 'E' });
    const [suggestion] = suggest({ inventory: mixed, catalog: [betterLens], rules });

    expect(suggestion.kind).toBe('upgrade');
    expect(suggestion.relatedOwnedId).toBe('lens-e');
  });

  it('still refers to conflicting gear when nothing else in that category fits', () => {
    // The only lens owned does not fit the body, so it is the sole reference left.
    const onlyBroken = [owned(bodyBasic, 'body-basic'), owned(lensRf, 'lens-rf')];
    const otherLens = gear('lens-e-pro', 'lens', 85, { mount: 'E' });
    const [suggestion] = suggest({ inventory: onlyBroken, catalog: [otherLens], rules });

    expect(suggestion.relatedOwnedId).toBe('lens-rf');
  });

  it('calls it a replacement, not an upgrade, when the reference itself does not fit', () => {
    const onlyBroken = [owned(bodyBasic, 'body-basic'), owned(lensRf, 'lens-rf')];
    const otherLens = gear('lens-e-pro', 'lens', 95, { mount: 'E' });
    const [suggestion] = suggest({ inventory: onlyBroken, catalog: [otherLens], rules });

    expect(suggestion.headline).toBe('Ersatz für lens-rf');
  });

  it('carries the reasoning of every related pair', () => {
    const suggestion = byId('lens-e');
    expect(suggestion?.verdict).toBe('compatible');
    expect(suggestion?.relatedPairs[0].findings[0].aspect).toBe('Bajonett');
  });

  it('sorts by score and honours the limit', () => {
    const all = suggest({ inventory, catalog, rules });
    const scores = all.map((s) => s.score);
    expect([...scores].sort((x, y) => y - x)).toEqual(scores);
    expect(suggest({ inventory, catalog, rules, limit: 2 })).toHaveLength(2);
  });

  it('can be narrowed to a single Themenwelt', () => {
    const pcOnly = suggest({ inventory, catalog, rules, domain: 'pc' });
    expect(pcOnly).toEqual([]);
  });

  it('prefers a fully compatible item over a merely adaptable one', () => {
    // A lenient mount rule keeps the foreign lens in the list as "partial", so
    // ranking — not filtering — has to put the native lens first, even though
    // the foreign one has the higher tier.
    const lenientMount: Rule = {
      ...mountRule,
      id: 'test.lenient-mount',
      check: (body, lens) =>
        body.attributes.mount === lens.attributes.mount
          ? { verdict: 'compatible', message: 'passt' }
          : { verdict: 'partial', message: 'nur mit Adapter' },
    };
    const results = suggest({ inventory, catalog: [lensRf, lensE], rules: [lenientMount] });
    expect(results.map((s) => s.item.id)).toEqual(['lens-e', 'lens-rf']);
  });
});
