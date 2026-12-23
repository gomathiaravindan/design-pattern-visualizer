import { describe, expect, it } from 'vitest';
import { allPatterns, patterns } from './index';
import { CANVAS, NODE } from '../components/geometry';
import { parseHash } from '../router';

describe('catalog', () => {
  it('lists all 23 Gang of Four patterns with unique ids', () => {
    expect(allPatterns).toHaveLength(23);
    expect(new Set(allPatterns.map((p) => p.id)).size).toBe(23);
  });

  it('has a full lesson for every pattern', () => {
    expect(patterns).toHaveLength(23);
    expect(allPatterns.every((p) => p.ready)).toBe(true);
  });

  it('marks every written pattern as ready', () => {
    for (const p of patterns) {
      expect(allPatterns.find((e) => e.id === p.id)?.ready, p.id).toBe(true);
    }
  });
});

describe.each(patterns.map((p) => [p.id, p] as const))('%s lesson data', (_id, pattern) => {
  const nodeIds = new Set(pattern.nodes.map((n) => n.id));
  const edgeIds = new Set(pattern.edges.map((e) => e.id));

  it('has unique node and edge ids', () => {
    expect(nodeIds.size).toBe(pattern.nodes.length);
    expect(edgeIds.size).toBe(pattern.edges.length);
  });

  it('keeps every node inside the canvas', () => {
    for (const n of pattern.nodes) {
      expect(n.x - NODE.width / 2, n.id).toBeGreaterThanOrEqual(0);
      expect(n.x + NODE.width / 2, n.id).toBeLessThanOrEqual(CANVAS.width);
      expect(n.y - NODE.height / 2, n.id).toBeGreaterThanOrEqual(0);
      expect(n.y + NODE.height / 2, n.id).toBeLessThanOrEqual(CANVAS.height);
    }
  });

  it('only connects nodes that exist', () => {
    for (const e of pattern.edges) {
      expect(nodeIds.has(e.from), `${e.id}.from`).toBe(true);
      expect(nodeIds.has(e.to), `${e.id}.to`).toBe(true);
    }
  });

  it('has between 4 and 12 steps', () => {
    expect(pattern.steps.length).toBeGreaterThanOrEqual(4);
    expect(pattern.steps.length).toBeLessThanOrEqual(12);
  });

  pattern.steps.forEach((step, i) => {
    const where = `step ${i + 1} "${step.title}"`;

    it(`${where} points only at things that exist and are shown`, () => {
      const shownNodes = new Set(step.nodes);
      const shownEdges = new Set(step.edges);
      for (const id of step.nodes) expect(nodeIds.has(id), `${where} node ${id}`).toBe(true);
      for (const id of step.edges) {
        expect(edgeIds.has(id), `${where} edge ${id}`).toBe(true);
        const e = pattern.edges.find((x) => x.id === id)!;
        expect(shownNodes.has(e.from) && shownNodes.has(e.to), `${where} edge ${id} needs both ends shown`).toBe(true);
      }
      for (const id of [...(step.highlight ?? []), ...(step.dim ?? []), ...Object.keys(step.notes ?? {})]) {
        expect(shownNodes.has(id), `${where} refers to hidden node ${id}`).toBe(true);
      }
      for (const id of (step.flow ?? []).flat()) {
        expect(shownEdges.has(id), `${where} flow edge ${id} must be shown`).toBe(true);
      }
    });

    it(`${where} highlights real code lines`, () => {
      const lines = (step.altCode?.code ?? pattern.code).split('\n').length;
      for (const [a, b] of step.code ?? []) {
        expect(a, where).toBeGreaterThanOrEqual(1);
        expect(b, where).toBeGreaterThanOrEqual(a);
        expect(b, where).toBeLessThanOrEqual(lines);
      }
    });
  });

  it('has the study notes filled in', () => {
    for (const key of ['youWillLearn', 'keyPoints', 'useWhen', 'avoidWhen', 'mistakes', 'realWorld', 'interview'] as const) {
      expect(pattern[key].length, key).toBeGreaterThan(0);
    }
  });

  it('links related patterns that are in the catalog', () => {
    for (const r of pattern.related ?? []) {
      expect(allPatterns.some((p) => p.id === r.id), r.id).toBe(true);
    }
  });
});

describe('router', () => {
  it('reads pattern and step from the hash', () => {
    expect(parseHash('#/observer/3')).toEqual({ page: 'pattern', id: 'observer', step: 3 });
    expect(parseHash('#/observer')).toEqual({ page: 'pattern', id: 'observer', step: 1 });
    expect(parseHash('#/observer/abc')).toEqual({ page: 'pattern', id: 'observer', step: 1 });
    expect(parseHash('')).toEqual({ page: 'home' });
    expect(parseHash('#/')).toEqual({ page: 'home' });
    expect(parseHash('#/premium')).toEqual({ page: 'premium' });
  });
});
