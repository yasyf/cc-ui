import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'bun:test';
import { project, toMarkdown, validate } from '../src/arch-map.js';
import type { ArchDoc } from '../src/arch-map.js';
import { validate as validateMap } from '../src/system-map.js';
import { leadHits, segHit } from '../src/lib/route-geom.js';
import shop from './fixtures/arch-shop.json';

const doc = shop as ArchDoc;
const focuses = (d: ArchDoc): (string | null)[] => {
  const out: (string | null)[] = [null];
  const walk = (list: ArchDoc['nodes']) => list.forEach((n) => {
    if ((n.nodes || []).length) out.push(n.id);
    walk(n.nodes || []);
  });
  walk(d.nodes);
  return out;
};

describe('validate', () => {
  test('accepts the shop fixture', () => {
    expect(validate(doc)).toEqual([]);
  });

  test('rejects an id used twice across levels', () => {
    const bad = structuredClone(doc);
    bad.nodes[1]!.nodes![0]!.id = 'api';
    expect(validate(bad)).toContain('id "api" is used by a node and a node; ids are unique across the doc');
  });

  test('requires a medium on a nested store', () => {
    const bad = structuredClone(doc);
    delete bad.nodes[3]!.nodes![0]!.medium;
    expect(validate(bad).some((p) => p.startsWith('node "orders-table": a store node needs "medium"'))).toBe(true);
  });

  test('names an edge end that is not a node', () => {
    const bad = structuredClone(doc);
    bad.edges!.push({ from: 'http', to: 'nowhere' });
    expect(validate(bad)).toContain(`edge ${bad.edges!.length} "to" names "nowhere", which is not a node`);
  });

  test('refuses a note on an edge the doc does not draw', () => {
    const bad = structuredClone(doc);
    bad.notes!.push({ edge: { from: 'shopper', to: 'index' }, text: 'never drawn' });
    expect(validate(bad)).toContain(`note ${bad.notes!.length}: no edge joins "shopper" and "index"`);
  });
});

describe('project', () => {
  test('every level projects to a valid system map', () => {
    for (const f of focuses(doc)) expect([f, validateMap(project(doc, f), { derived: true })]).toEqual([f, []]);
  });

  test('the top level shows top nodes as blocks and their children as parts', () => {
    const map = project(doc, null);
    expect(map.blocks.map((b) => b.id)).toEqual(['shopper', 'web', 'api', 'db', 'relay', 'search', 'payments']);
    expect(map.blocks.find((b) => b.id === 'api')!.parts!.map((p) => p.id)).toEqual(['http', 'orders', 'outbox-writer']);
  });

  test('deep edges roll up to the visible part', () => {
    const map = project(doc, null);
    expect(map.links).toContainEqual({ from: 'orders', to: 'payments', label: 'charge the card', style: 'sync' });
    expect(map.links!.some((l) => l.from === 'validate' || l.to === 'price')).toBe(false);
  });

  test('zooming in turns outside ends into outside blocks', () => {
    const map = project(doc, 'api');
    expect(map.title).toBe('Orders API: Checks, charges, then records');
    expect(map.blocks.map((b) => [b.id, b.kind])).toEqual([
      ['http', 'service'],
      ['orders', 'service'],
      ['outbox-writer', 'service'],
      ['web', 'external'],
      ['payments', 'external'],
      ['db', 'external'],
    ]);
    expect(map.blocks.find((b) => b.id === 'orders')!.parts!.map((p) => p.id)).toEqual(['validate', 'price', 'reserve']);
    expect(map.links).toContainEqual({ from: 'web', to: 'http', label: 'GET /cart', style: 'sync' });
  });

  test('a level drops what happens entirely outside it', () => {
    const map = project(doc, 'relay');
    expect(map.stories!.map((s) => s.id)).toEqual(['search-catches-up']);
    expect(map.path).toBeUndefined();
  });

  test('a run of steps inside one box becomes one step on the box, and waitsFor follows its step', () => {
    const map = project(doc, null);
    expect(map.path!.steps.map((s) => [s.from, s.to, s.say, s.waitsFor ?? null])).toEqual([
      ['shopper', 'checkout-ui', 'tap Buy', null],
      ['checkout-ui', 'http', 'POST /orders', null],
      ['api', 'api', 'check the cart (and 1 more)', null],
      ['orders', 'payments', 'charge the card', null],
      ['orders', 'orders-table', 'write the order', null],
      ['http', 'checkout-ui', '201 Created', 5],
    ]);
  });

  test('zoomed in, the same run shows step by step', () => {
    expect(project(doc, 'api').path!.steps.map((s) => [s.from, s.to])).toEqual([
      ['web', 'http'],
      ['http', 'validate'],
      ['validate', 'price'],
      ['reserve', 'payments'],
      ['reserve', 'db'],
      ['http', 'web'],
    ]);
  });

  test('notes show only where their node or edge is drawn', () => {
    expect(project(doc, null).notes).toEqual([
      { on: 'outbox', text: 'events kept for 7 days' },
      { link: { from: 'publisher', to: 'indexer' }, text: 'about 2 s behind' },
    ]);
    expect(project(doc, 'api').notes).toEqual([{ on: 'reserve', text: 'stock held for 15 minutes' }]);
  });

  test('only the groups a level draws come along', () => {
    expect(project(doc, 'search').groups).toBeUndefined();
    expect(project(doc, null).groups!.map((g) => g.id)).toEqual(['phone', 'cloud']);
  });
});

describe('toMarkdown', () => {
  test('lists every node with its depth, edge and step', () => {
    const md = toMarkdown(doc);
    expect(md).toContain('# Bookshop');
    expect(md).toContain('    - **Reserver** (service): Holds stock and charges');
    expect(md).toContain('- Publisher to Indexer: order event (hands off without waiting)');
    expect(md).toContain('7. 201 Created (HTTP handler to Checkout), waits for step 6');
    expect(md).toContain('- Publisher to Indexer: about 2 s behind');
  });
});

describe('leader intersection geometry', () => {
  test('detects diagonal leader crossing another route elbow and on-segment endpoints while excluding intended anchor', () => {
    const diag = [[0, 0], [10, 10]] as const;
    expect(leadHits(diag, [[10, 5], [5, 5], [5, 10]])).toBe(true);
    expect(leadHits(diag, [[10, 5], [5, 5]])).toBe(true);
    expect(leadHits(diag, [[5, 5], [5, 10]])).toBe(true);
    expect(leadHits(diag, [[-4, 0], [4, 0]])).toBe(true);
    expect(leadHits(diag, [[2, 2], [7, 7]])).toBe(true);
    expect(segHit([0, 0], [10, 10], [10, 5], [5, 5])).toBe(true);

    expect(leadHits(diag, [[0, 10], [20, 10]])).toBe(false);
    expect(leadHits(diag, [[10, 0], [10, 20]])).toBe(false);
    expect(leadHits(diag, [[5, 10], [10, 10], [10, 5]])).toBe(false);
    expect(leadHits(diag, [[10, 10], [15, 15]])).toBe(false);
    expect(leadHits([[10, 9.6], [10, 10]], [[0, 10], [20, 10]])).toBe(false);
    expect(leadHits([[9.6, 10], [10, 10]], [[10, 0], [10, 20]])).toBe(false);
    expect(leadHits([[9.6, 9.8], [10, 10]], [[0, 10], [20, 10]])).toBe(false);
    expect(leadHits([[10, 9.6], [10, 10]], [[0, 9.7], [20, 9.7]])).toBe(true);
    expect(leadHits([[10, 9.6], [10, 10]], [[10.5, 0], [10.5, 20]])).toBe(true);
    expect(leadHits([[10, 10], [10, 10]], [[0, 10], [20, 10]])).toBe(false);
  });

  test('distinguishes EPS hits from near misses in segment and leader checks', () => {
    expect(segHit([5, 10], [5, 5e-7], [0, 0], [10, 0])).toBe(true);
    expect(segHit([5, 10], [5, 2e-6], [0, 0], [10, 0])).toBe(false);
    expect(segHit([10 + 5e-7, 0], [15, 0], [0, 0], [10, 0])).toBe(true);
    expect(segHit([10 + 2e-6, 0], [15, 0], [0, 0], [10, 0])).toBe(false);

    expect(leadHits([[0, 0], [10, 10]], [[5 + 5e-7, 5], [10, 5]])).toBe(true);
    expect(leadHits([[0, 0], [10, 10]], [[5 + 2e-6, 5], [10, 5]])).toBe(false);
    expect(leadHits([[5, 0], [5, 10]], [[0, 9.5 + 5e-7], [10, 9.5 + 5e-7]])).toBe(true);
    expect(leadHits([[5, 0], [5, 10]], [[0, 9.5 + 2e-6], [10, 9.5 + 2e-6]])).toBe(false);
    expect(leadHits([[5, 5], [5 + 5e-7, 5]], [[5, 0], [5, 10]])).toBe(false);
    expect(leadHits([[5, 5], [5 + 2e-6, 5]], [[5, 0], [5, 10]])).toBe(true);
  });

  test('excludes clean own-route anchors while still flagging self-crossings, collinear runs and unrelated routes', () => {
    const own = [[0, 0], [0, 10], [20, 10]] as const;
    const ownRev = [[20, 10], [0, 10], [0, 0]] as const;
    const other = [[0, 6], [20, 6]] as const;

    expect(leadHits([[10, 0], [10, 10]], [[0, 10], [20, 10]])).toBe(false);
    expect(leadHits([[0, 10], [10, 10]], [[10, 0], [10, 20]])).toBe(false);
    expect(leadHits([[10, 0], [10, 10]], [[0, 9.6], [20, 9.6]])).toBe(false);
    expect(leadHits([[10, 0], [10, 10]], [[0, 9.4], [20, 9.4]])).toBe(true);

    expect(leadHits([[10, 2], [10, 10]], own)).toBe(false);
    expect(leadHits([[10, 2], [10, 10]], ownRev)).toBe(false);
    expect(leadHits([[10, 2], [10, 10]], other)).toBe(true);

    expect(leadHits([[4, 10], [10, 10]], own)).toBe(true);
    expect(leadHits([[4, 10], [10, 10]], ownRev)).toBe(true);
    expect(leadHits([[4, 10], [10, 10]], other)).toBe(false);
    expect(leadHits([[-4, 5], [10, 10]], own)).toBe(true);
    expect(leadHits([[-4, 5], [10, 10]], ownRev)).toBe(true);
  });

  test('handles shared vertices at segment ends, grazing bends and leader endpoints', () => {
    expect(segHit([0, 0], [10, 0], [0, 0], [0, 10])).toBe(true);
    expect(segHit([0, 0], [10, 10], [20, 0], [10, 10])).toBe(true);
    expect(segHit([0, 0], [5, 5], [5, 5], [10, 0])).toBe(true);
    expect(segHit([0, 0], [5, 0], [5, 0], [10, 0])).toBe(true);

    expect(leadHits([[0, 0], [10, 10]], [[0, 0], [0, 10]])).toBe(true);
    expect(leadHits([[0, 0], [10, 10]], [[-10, 0], [0, 0], [0, -10]])).toBe(true);
    expect(leadHits([[0, 5], [10, 5]], [[3, 0], [5, 5], [7, 0]])).toBe(true);
    expect(leadHits([[0, 5], [10, 5]], [[3, 0], [5, 5 - 2e-6], [7, 0]])).toBe(false);
    expect(leadHits([[0, 0], [10, 10]], [[10, 10], [20, 10], [20, 0]])).toBe(false);
    expect(leadHits([[0, 0], [10, 10]], [[5, 5], [10, 10], [20, 10]])).toBe(true);
    expect(leadHits([[0, 0], [10, 10]], [[5, 5]])).toBe(false);
    expect(leadHits([[0, 0], [10, 10]], [])).toBe(false);
  });

  test('exhausts near-parallel fallbacks and blocked candidate leaders when no clear position exists', () => {
    expect(segHit([10, 0], [10, 10], [11.9, 2], [11.9, 8])).toBe(true);
    expect(segHit([10, 0], [10, 10], [12, 2], [12, 8])).toBe(false);
    expect(segHit([10, 0], [10, 5], [11, 5], [11, 10])).toBe(false);
    expect(segHit([10, 0], [11, 10], [11.5, 0], [11.5, 10])).toBe(false);
    expect(segHit([10, 0], [10.5, 2], [11, 0], [11, 2])).toBe(false);

    expect(segHit([0, 10], [10, 10], [2, 11.9], [8, 11.9])).toBe(true);
    expect(segHit([0, 10], [10, 10], [2, 12], [8, 12])).toBe(false);
    expect(segHit([0, 10], [5, 10], [5, 11], [10, 11])).toBe(false);
    expect(segHit([0, 10], [10, 11], [0, 11.5], [10, 11.5])).toBe(false);
    expect(segHit([0, 0], [10, 10], [0.5, 0], [10.5, 10])).toBe(false);

    const own = [[0, 0], [20, 0]] as const;
    const ring = [
      [[-10, -5], [30, -5]],
      [[-10, 5], [30, 5]],
      [[-10, -5], [-10, 5]],
      [[30, -5], [30, 5]],
    ] as const;
    const outside = [
      [[10, -12], [10, 0]],
      [[10, 12], [10, 0]],
      [[-18, 0], [0, 0]],
      [[38, 0], [20, 0]],
      [[35, -10], [15, 0]],
      [[-15, 10], [5, 0]],
    ] as const;
    expect(outside.every((cand) => ring.some((r) => leadHits(cand, r)))).toBe(true);

    const inner = [[10, -3], [10, 0]] as const;
    expect(leadHits(inner, own)).toBe(false);
    expect(ring.some((r) => leadHits(inner, r))).toBe(false);
    const blocked = [...ring, [[-10, -1.5], [30, -1.5]]] as const;
    expect(blocked.some((r) => leadHits(inner, r))).toBe(true);
  });
});

describe('tight label placement', () => {
  test('prefers a contained route-crossing tied placement over an overflowing crossing-free wide placement', () => {
    type Rect = { x: number; y: number; w: number; h: number };
    type Pt = [number, number];
    type Spot = { r: Rect; leader: [Pt, Pt] | null; cost: number };
    type PlacerFn = (
      hard: Rect[],
      band?: { x0: number; x1: number } | null,
      tight?: boolean,
      single?: boolean,
    ) => (size: { w: number; h: number }, pts: Pt[], soft: Pt[][], strict?: boolean) => Spot | null;

    const src = readFileSync(resolve(import.meta.dir, '..', 'src', 'system-map.js'), 'utf8')
      .replace(/^import\s+\{\s*leadHits\s*\}\s+from\s+["']\.\/lib\/route-geom\.js["'];\s*/m, '')
      .replace(/^export\s+(?=function\s+)/gm, '');
    const placer = (
      new Function('leadHits', `"use strict";\n${src}\nreturn placer;`) as unknown as (fn: typeof leadHits) => PlacerFn
    )(leadHits);

    const band = { x0: 0, x1: 100 };
    const size = { w: 40, h: 20 };
    const pts: Pt[] = [[50, 0], [50, 40]];
    const bars: Pt[][] = Array.from({ length: 17 }, (_, i): Pt[] => [[-600, -120 + i * 18], [700, -120 + i * 18]]);
    const soft: Pt[][] = [pts, ...bars];
    const hard: Rect[] = [
      { x: -700, y: -700, w: 1500, h: 571 },
      { x: 0, y: 168, w: 100, h: 600 },
    ];

    const wideOnly = placer(hard, null, true, true)(size, pts, soft, true);
    expect(wideOnly).not.toBeNull();
    expect(wideOnly!.cost).toBe(0);
    expect(wideOnly!.leader).not.toBeNull();
    expect(wideOnly!.r.x < band.x0 || wideOnly!.r.x + wideOnly!.r.w > band.x1).toBe(true);

    const tightSpot = placer(hard, band, true, true)(size, pts, soft, true);
    expect(tightSpot).not.toBeNull();
    expect(tightSpot!.leader).not.toBeNull();
    expect(tightSpot!.cost).toBeGreaterThan(0);
    expect(tightSpot!.r.x).toBeGreaterThanOrEqual(band.x0);
    expect(tightSpot!.r.x + tightSpot!.r.w).toBeLessThanOrEqual(band.x1);
  });
});
