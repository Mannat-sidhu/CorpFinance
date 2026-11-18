// Multi-idea questions and the mixed review.
import { ACTS, CONCEPTS, PROBLEMS, chapterOf, ideasOf, problemsFor } from '../src/content';
import { INTEGRATED_PROBLEMS } from '../src/content/integrated';
import { MIXED_QUESTIONS, buildMixed, mixedPool } from '../src/content/mixed';
import { BLUEPRINT, buildPaper } from '../src/content/paper';
import { expectedValues } from '../src/engine/grading';
import { mulberry32 } from '../src/engine/rng';
import type { CalcProblem } from '../src/engine/types';

const answerOf = (id: string) => {
  const p = PROBLEMS[id] as CalcProblem;
  const inst = p.build(p.base);
  return inst.solve(expectedValues(inst.inputs));
};
const near = (a: number, b: number, dp = 2) => expect(a).toBeCloseTo(b, dp);

describe('multi-idea questions: numbers match an independent calculation', () => {
  it('a project at its CAPM rate: 11.4% gives an NPV of 23,865.59', () => near(answerOf('capm-project-npv'), 23865.59, 1));
  it('two projects at their own rates: A 16,389 v. B 47,392', () => near(answerOf('risk-adjusted-choice'), -31002.37, 1));
  it('a share at the CAPM rate: 1.8 ÷ (10.2% − 3%) = 25.00', () => near(answerOf('capm-gordon'), 25, 2));
  it('growing cash, ranked by PI: 0.0716', () => near(answerOf('growing-pi'), 0.0716, 3));
  it('a dividend that starts late: 15.44', () => near(answerOf('delayed-dividend'), 15.44, 2));
  it('a real return from CAPM: 8.54%', () => near(answerOf('real-capm'), 8.5437, 3));
});

describe('multi-idea questions really span chapters', () => {
  for (const p of INTEGRATED_PROBLEMS as CalcProblem[]) {
    it(`${p.id}: marked integrated, needs ideas from two or more chapters, and the problem set never calls it a single topic`, () => {
      expect(p.integrated).toBe(true);
      expect(new Set(ideasOf(p).map((c) => CONCEPTS[c].act)).size).toBeGreaterThanOrEqual(2);
    });
    it(`${p.id}: stays out of single-topic practice`, () => {
      for (const c of ideasOf(p)) expect(problemsFor(c).map((x) => x.id)).not.toContain(p.id);
    });
    it(`${p.id}: both calls come up across variations`, () => {
      const rng = mulberry32(17);
      const calls = new Set<string>();
      for (let i = 0; i < 300; i++) calls.add(p.build(p.vary(rng)).decision.correct);
      expect(calls.size).toBeGreaterThanOrEqual(2);
    });
    it(`${p.id}: the prompt doesn't name the method`, () => {
      const text = p.build(p.base).prompt.map((b) => (typeof b === 'string' ? b : b.text)).join(' ');
      expect(text).not.toMatch(/\bCAPM\b|capital asset|Gordon|NPV|profitability index/);
    });
  }
});

describe('the mixed review', () => {
  it('only draws what the chapters so far can answer', () => {
    for (const up of [2, 3, 4, 5]) for (const p of mixedPool(up)) expect(chapterOf(p), p.id).toBeLessThanOrEqual(up);
    expect(mixedPool(2).some((p) => p.kind === 'calc' && p.integrated)).toBe(false);
    expect(mixedPool(5).some((p) => p.kind === 'calc' && p.integrated)).toBe(true);
  });
  it('is the same for the same seed, and different for different ones', () => {
    expect(JSON.stringify(buildMixed(4, 5))).toBe(JSON.stringify(buildMixed(4, 5)));
    expect(new Set([1, 2, 3, 4, 5].map((s) => JSON.stringify(buildMixed(s, 5)))).size).toBeGreaterThan(3);
  });
  it('has eight distinct questions, spread across topics', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = buildMixed(seed, 5);
      expect(q).toHaveLength(MIXED_QUESTIONS);
      expect(new Set(q.map((x) => x.problem)).size).toBe(MIXED_QUESTIONS);
      const byIdea: Record<string, number> = {};
      for (const x of q) byIdea[PROBLEMS[x.problem].concept] = (byIdea[PROBLEMS[x.problem].concept] ?? 0) + 1;
      expect(Math.max(...Object.values(byIdea))).toBeLessThanOrEqual(2);
    }
  });
  it('mixes chapters, and always includes multi-idea questions once they exist', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = buildMixed(seed, 5).map((x) => PROBLEMS[x.problem]);
      expect(new Set(q.map(chapterOf)).size, `seed ${seed}`).toBeGreaterThanOrEqual(3);
      expect(q.filter((p) => p.kind === 'calc' && p.integrated).length).toBeGreaterThanOrEqual(2);
    }
  });
  it('every question in 100 reviews builds into a finite, answerable question', () => {
    for (let seed = 1; seed <= 100; seed++)
      for (const x of buildMixed(seed, 5)) {
        const p = PROBLEMS[x.problem];
        if (p.kind !== 'calc') continue;
        const inst = p.build(x.params ?? p.base);
        expect(Number.isFinite(inst.solve(expectedValues(inst.inputs))), `${x.problem} seed ${seed}`).toBe(true);
      }
  });
  it('ideas still open in the notebook come up more often', () => {
    const count = (weak: Set<string>) => {
      let n = 0;
      for (let seed = 1; seed <= 200; seed++) n += buildMixed(seed, 4, weak).filter((x) => ideasOf(PROBLEMS[x.problem]).includes('bond-price')).length;
      return n;
    };
    expect(count(new Set(['bond-price']))).toBeGreaterThan(count(new Set()));
  });
  it('a review up to Chapter II has no later-chapter ideas', () => {
    for (const x of buildMixed(9, 2)) expect(chapterOf(PROBLEMS[x.problem])).toBeLessThanOrEqual(2);
  });
});

describe('the mock paper without topic labels', () => {
  it('always has the combined question, whichever other topics are drawn', () => {
    expect(BLUEPRINT.filter((q) => q.always)).toHaveLength(1);
    for (let seed = 1; seed <= 60; seed++) expect(buildPaper(seed).some((q) => q.title === 'Combined topics')).toBe(true);
  });
  it('every chapter still has an exam room and a boss', () => {
    for (const a of ACTS.filter((x) => !x.draft)) {
      expect(a.boss).toBeDefined();
      expect(a.exam).toBeDefined();
    }
  });
});
