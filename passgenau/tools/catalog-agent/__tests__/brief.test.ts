import { buildDomainBrief, renderBriefForModel } from '../brief';
import { catalog } from '../../../src/catalog';
import { getDomain } from '../../../src/domain';

describe('buildDomainBrief', () => {
  const brief = buildDomainBrief('camera', catalog);

  it('describes every category the Themenwelt declares', () => {
    const declared = getDomain('camera')!.categories.map((entry) => entry.id);
    expect(brief.categories.map((entry) => entry.category).sort()).toEqual([...declared].sort());
  });

  it('passes the allowed values of a select through verbatim', () => {
    const body = brief.categories.find((entry) => entry.category === 'camera-body')!;
    const mount = body.fields.find((field) => field.key === 'mount')!;
    expect(mount.options).toContain('Sony E');
    expect(mount.required).toBe(true);
  });

  it('lists the ids already taken in this Themenwelt and no others', () => {
    expect(brief.existingIds).toContain('sony-a7iv');
    expect(brief.existingIds).not.toContain('amd-ryzen-7-9800x3d');
  });

  it('carries one real entry as a shape example', () => {
    expect(brief.example?.domain).toBe('camera');
    expect(brief.example?.attributes).toBeDefined();
  });

  it('counts what the Themenwelt already holds per category', () => {
    const body = brief.categories.find((entry) => entry.category === 'camera-body')!;
    expect(body.existingCount).toBeGreaterThan(0);
  });
});

describe('renderBriefForModel', () => {
  const text = renderBriefForModel(buildDomainBrief('tools', catalog));

  it('names the Themenwelt and its categories', () => {
    expect(text).toContain('Werkzeug');
    expect(text).toContain('tool-battery');
  });

  it('spells out the allowed values so the model cannot invent any', () => {
    expect(text).toContain('Bosch Professional 18V');
  });

  it('marks required fields', () => {
    expect(text).toMatch(/batterySystem.*Pflicht/);
  });

  it('stays small enough to sit in a prompt', () => {
    expect(text.length).toBeLessThan(30000);
  });
});
