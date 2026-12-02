import { ACTS, PROBLEMS } from '../src/content';
import * as f from '../src/engine/finance';
import { expectedValues, markWorksheet } from '../src/engine/grading';
import { mulberry32 } from '../src/engine/rng';
import type { CalcProblem, MatchProblem, WorksheetProblem } from '../src/engine/types';

const answerOf = (id: string, params?: unknown) => {
  const p = PROBLEMS[id] as CalcProblem;
  const inst = p.build(params ?? (p.real ?? p.base));
  return inst.solve(expectedValues(inst.inputs));
};
const near = (a: number, e: number, dp = 2) => expect(a).toBeCloseTo(e, dp);

describe('Chapter IV against the Ch5–6 problem set and slides', () => {
  it('P1: NPVs at 10% are A −1,010.52, B +3,378, C +2,405; paybacks 3, 2, 3', () => {
    near(f.npv(0.1, [-5000, 1000, 1000, 3000, 0]), -1010.52, 1);
    near(f.npv(0.1, [-1000, 0, 1000, 2000, 3000]), 3378.1, 0);
    near(f.npv(0.1, [-5000, 1000, 1000, 3000, 5000]), 2404.55, 1);
    expect(f.paybackYears([-5000, 1000, 1000, 3000, 0])).toBe(3);
    expect(f.paybackYears([-1000, 0, 1000, 2000, 3000])).toBe(2);
  });
  it('Theo’s scarves (P1 project A × 10): NPV −10,105.18 despite a 3-year payback', () => near(answerOf('theo-scarves'), -10105.18, 1));
  it('slides ARR: 14%', () => near(answerOf('arr-spiral'), 14));
  it('slides IRR: −100, 50, 50, 50 → 23.38%', () => near(answerOf('irr-basic'), 23.38));
  it('slides multiple IRRs: 3.50% and 19.54%', () => {
    const flows = [-30, ...Array(9).fill(10), -65];
    near(f.solveRate((r) => f.npv(r, flows), 0, 0, 0.1) * 100, 3.5, 1);
    near(f.solveRate((r) => f.npv(r, flows), 0, 0.1, 0.5) * 100, 19.54, 1);
  });
  it('restoration lease: NPV at 10% ≈ €2,532', () => near(answerOf('multiple-irr'), 2532, -1));
  it('P10: incremental IRR 10%, so Alpha at 8%', () => {
    near(answerOf('incremental-irr'), 10, 3);
    const p = PROBLEMS['incremental-irr'] as CalcProblem;
    expect(p.build(p.real ?? p.base).decision.correct).toBe('big');
    expect(p.build({ ...(p.real ?? p.base), r: 12 }).decision.correct).toBe('small');
  });
  it('P12 has the same incremental flows: 10%', () =>
    near(answerOf('incremental-irr', { big: [-400000, 250000, 300000], small: [-200000, 140000, 179000], r: 9 }), 10, 3));
  it('P15 make-or-buy: NPV ≈ +€255,400 with working capital', () => near(answerOf('make-or-buy'), 255401, -1));
});

describe('P14 Better Mousetrap worksheet', () => {
  const ws = PROBLEMS['handbag-worksheet'] as WorksheetProblem;
  const inst = ws.build(ws.real ?? ws.base);
  const truth = markWorksheet(inst.rows, inst.years, {}).truth;
  it('net cash flows: −6.2, 1.385, 1.49, 2.55, 2.71, 2.265 (€m)', () => {
    [-6.2, 1.385, 1.49, 2.55, 2.71, 2.265].forEach((v, i) => near(truth.net[i], v, 6));
  });
  it('NPV at 12% ≈ +€1.047m', () => near(f.npv(0.12, truth.net), 1.047, 3));
  it('a wrong depreciation row carries forward: later rows built from it still score', () => {
    const typed: Record<string, (number | null)[]> = {};
    const wrongDep = [0, -1, -1, -1, -1, -1];
    typed.dep = wrongDep;
    const own: Record<string, number[]> = { sales: truth.sales, costs: truth.costs, dep: wrongDep };
    for (const row of inst.rows.slice(3)) {
      own[row.key] = row.calc(own);
      typed[row.key] = own[row.key];
    }
    const m = markWorksheet(inst.rows, inst.years, typed);
    expect(m.result.dep.rowOk).toBe(false);
    expect(m.result.tax.rowOk && m.result.tax.ecf).toBe(true);
    expect(m.result.net.rowOk).toBe(true);
  });
  it('200 random worksheets build cleanly', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 200; i++) {
      const w = ws.build(ws.vary(rng));
      const t = markWorksheet(w.rows, w.years, {}).truth;
      expect(t.net.every(Number.isFinite)).toBe(true);
      expect(w.decision.options.map((o) => o.id)).toContain(w.decision.correct);
      for (const o of w.decision.options) expect(w.outcomes[o.id]).toBeDefined();
    }
  });
});

describe('Boss: Projects X and Y at 12% (fresh numbers)', () => {
  const boss = ACTS[3].boss!;
  const run = (i: number) => {
    const p = PROBLEMS[boss.problems[i].problem] as CalcProblem;
    const inst = p.build(boss.problems[i].params ?? (p.real ?? p.base));
    return { inst, v: inst.solve(expectedValues(inst.inputs)) };
  };
  it('the real 2022 figures still solve: payback Y 1.76, X 2.22; NPVs 12,212.6 and 2,150.4', () => {
    near(f.paybackYears([-12600, 1200, 15000, -1600, 4500]), 1.76, 2);
    near(f.paybackYears([-21000, 5500, 9000, 30200, -580]), 2.215, 2);
    near(f.npv(0.12, [-21000, 5500, 9000, 30200, -580]), 12212.6, 0);
    near(f.npv(0.12, [-12600, 1200, 15000, -1600, 4500]), 2150.4, 0);
  });
  it('payback Y = 1.89 years', () => near(run(0).v, 1.89));
  it('NPV X ≈ 8,288.4 and NPV Y ≈ 1,275.6', () => {
    near(run(1).v, 8288.4, 0);
    near(run(2).v, 1275.6, 0);
  });
});

describe('Chapter IV year-end budget uses NPV only', () => {
  const p = PROBLEMS['budget-packages'] as MatchProblem;
  for (const k of [0.5, 1, 1.5]) {
    it(`k=${k}: NPVs match −cost + cash × annuity factor, and the pop-ups add the most value`, () => {
      const inst = p.build({ k }, { cash: 400000 } as never);
      const af = f.annuityFactor(0.1, 6);
      const costs = Object.fromEntries(inst.options.map((o) => [o.id, o.cost]));
      for (const o of inst.options) {
        const yearly = Number(o.cells.yearly.replace(/[^0-9]/g, ''));
        expect(inst.compute!.values[o.id]).toBeCloseTo(yearly * af - costs[o.id], 0);
      }
      const best = Object.entries(inst.compute!.values).sort((a, b) => b[1] - a[1])[0][0];
      expect(best).toBe('popups');
      expect(inst.labels.find((l) => l.id === 'value')!.answer).toBe('popups');
    });
  }
});
