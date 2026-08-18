import { catalog, catalogByDomain, findCatalogItem } from '..';
import { domains, getCategory, getDomain } from '../../domain';
import { assessInventory } from '../../engine/assess';
import { suggest } from '../../engine/suggest';
import type { InventoryItem } from '../../domain/types';

describe('catalog data', () => {
  it('has a unique id for every entry', () => {
    const ids = catalog.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only uses categories declared by its domain', () => {
    for (const item of catalog) {
      expect(getCategory(item.domain, item.category)).toBeDefined();
    }
  });

  it('fills in every required attribute', () => {
    for (const item of catalog) {
      const category = getCategory(item.domain, item.category)!;
      for (const field of category.fields.filter((f) => f.required)) {
        expect(`${item.id}.${field.key}=${String(item.attributes[field.key])}`).not.toContain(
          '=undefined',
        );
      }
    }
  });

  it('only uses values the pickers offer', () => {
    for (const item of catalog) {
      const category = getCategory(item.domain, item.category)!;
      for (const field of category.fields) {
        const value = item.attributes[field.key];
        if (field.type !== 'select' || !field.options || value === undefined) continue;
        expect({ id: item.id, key: field.key, value }).toEqual({
          id: item.id,
          key: field.key,
          value: field.options.find((option) => option === value),
        });
      }
    }
  });

  it('keeps tier and price in a sane range', () => {
    for (const item of catalog) {
      expect(item.tier).toBeGreaterThanOrEqual(0);
      expect(item.tier).toBeLessThanOrEqual(100);
      expect(item.priceEur).toBeGreaterThan(0);
    }
  });

  it('covers every Themenwelt with enough gear to compare', () => {
    for (const domain of domains) {
      const items = catalogByDomain(domain.id);
      expect(items.length).toBeGreaterThanOrEqual(15);
      expect(new Set(items.map((i) => i.category)).size).toBeGreaterThanOrEqual(4);
    }
  });

  it('finds an entry by id', () => {
    expect(findCatalogItem(catalog[0].id)).toEqual(catalog[0]);
    expect(findCatalogItem('does-not-exist')).toBeUndefined();
  });
});

describe('end to end per Themenwelt', () => {
  function own(id: string): InventoryItem {
    const item = findCatalogItem(id)!;
    return { ...item, id: `owned-${id}`, catalogId: item.id, addedAt: 0 };
  }

  it.each(domains.map((d) => [d.label, d.id] as const))(
    'suggests something buyable for a %s starter setup',
    (_label, domainId) => {
      const domain = getDomain(domainId)!;
      const seed = catalogByDomain(domainId)[0];
      const results = suggest({
        inventory: [own(seed.id)],
        catalog,
        rules: domain.rules,
        domain: domainId,
      });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((s) => s.item.domain === domainId)).toBe(true);
      expect(results.every((s) => s.verdict !== 'incompatible')).toBe(true);
    },
  );

  it('reports no conflict for a hand-picked matching camera kit', () => {
    const kit = [
      'sony-a7iv',
      'sony-fe-24-70-gm2',
      'sandisk-extreme-pro-sd-uhs-ii',
      'sony-np-fz100',
    ].map(own);
    const result = assessInventory(kit, getDomain('camera')!.rules);
    expect(result.conflictCount).toBe(0);
  });

  it('spots the conflict in a mismatched PC build', () => {
    const build = ['amd-ryzen-7-9800x3d', 'asus-tuf-z790-plus-wifi'].map(own);
    const result = assessInventory(build, getDomain('pc')!.rules);
    expect(result.conflictCount).toBe(1);
    expect(result.pairs[0].findings[0].aspect).toBe('Sockel');
  });
});
