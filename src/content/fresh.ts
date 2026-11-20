// The game never plays on the figures from the assigned problem sets or past papers: those are for doing by hand.
// Each scenario below mirrored one. Its starting numbers are replaced by a fixed, different draw from its own
// generator, and the originals are kept as `real` so the tests can still prove the solvers reproduce the real answers.
import { mulberry32 } from '../engine/rng';
import type { Problem } from '../engine/types';

export const FRESH_IDS = new Set([
  'house-bond', 'semi-bond', 'rate-rise', 'real-rate', 'real-return-2y',
  'one-year-price', 'level-yield', 'gordon-d0', 'sustainable-growth', 'growth-premium',
  'theo-scarves', 'incremental-irr', 'make-or-buy', 'capital-rationing', 'handbag-worksheet',
  'index-return', 'real-markets', 'risk-premium-years', 'real-stock-average',
  'mix-two-stocks', 'scrooge-portfolio', 'stock-beta', 'portfolio-beta', 'required-return', 'implied-beta',
]);

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const leaves = (v: unknown): unknown[] => (Array.isArray(v) ? v.flatMap(leaves) : v && typeof v === 'object' ? Object.values(v).flatMap(leaves) : [v]);
/** How many of the starting numbers differ between two parameter sets. */
const differing = (a: unknown, b: unknown) => {
  const x = leaves(a);
  const y = leaves(b);
  return x.filter((v, i) => typeof v === 'number' && v !== y[i]).length;
};

export function freshen<T extends Problem>(p: T): T {
  if (!FRESH_IDS.has(p.id) || (p.kind !== 'calc' && p.kind !== 'worksheet')) return p;
  const numbers = leaves(p.base).filter((v) => typeof v === 'number').length;
  let best: unknown = null;
  let bestScore = -1;
  for (let k = 0; k < 60; k++) {
    const b = (p.vary as (r: () => number) => unknown)(mulberry32(hash(p.id) + k * 7919));
    const score = differing(p.base, b);
    if (score > bestScore) [best, bestScore] = [b, score];
    if (score >= Math.ceil(numbers * 0.6)) break;
  }
  return { ...p, real: p.base, base: best } as T;
}
