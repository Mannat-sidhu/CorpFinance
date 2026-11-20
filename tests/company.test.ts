import { PROBLEMS } from '../src/content';
import { companyFor, derive, makeInputs, moved, SHOCKS } from '../src/engine/company';
import * as fin from '../src/engine/finance';
import { expectedValues } from '../src/engine/grading';
import type { CalcProblem } from '../src/engine/types';

const seeds = Array.from({ length: 300 }, (_, k) => 1000 + k * 7919);
const answer = (id: string, params: unknown) => {
  const inst = (PROBLEMS[id] as CalcProblem).build(params);
  return inst.solve(expectedValues(inst.inputs));
};

describe('the company file reconciles across 300 random versions', () => {
  it('every version is sensible', () => {
    for (const s of seeds) {
      const c = companyFor(s);
      const { inputs: i, figures: f } = c;
      expect(f.ke.value - i.g, `seed ${s}`).toBeGreaterThanOrEqual(3);
      expect(f.price.value).toBeGreaterThan(0);
      expect(f.wacc.value).toBeGreaterThanOrEqual(f.kd.value * 0.75 - 0.05);
      expect(f.wacc.value).toBeLessThanOrEqual(f.ke.value + 0.05);
      expect(fin.npv(f.irr.value / 100, [-i.cost, ...i.flows]), `seed ${s}`).toBeCloseTo(0, 0);
      expect(f.payback.value).toBeLessThan(5);
      expect(f.npv.value).toBeGreaterThan(0);
    }
  });
  it('share price, equity and cost of equity agree with each other', () => {
    for (const s of seeds) {
      const { inputs: i, figures: f } = companyFor(s);
      expect(f.price.value * ((f.ke.value - i.g) / 100)).toBeCloseTo(i.D1, 6);
      expect(f.equity.value).toBeCloseTo(f.price.value * i.shares, 4);
      expect(f.ke.value).toBeCloseTo(i.rf + i.beta * i.premium, 6);
    }
  });
  it('a bond whose coupon equals the market rate sells at par', () => {
    for (const s of seeds) {
      const i = { ...makeInputs(s) };
      i.coupon = i.rf + i.spread;
      expect(derive(i).figures.bond.value).toBeCloseTo(1000, 4);
    }
  });
});

describe('every chapter’s own question agrees with the file', () => {
  it('loan payment, bond price, share price, required return and project NPV', () => {
    for (const s of seeds.slice(0, 100)) {
      const c = companyFor(s);
      const { inputs: i, figures: f } = c;
      expect(answer('loan-payment', { P: i.loan, r: f.kd.value, T: i.loanYears, error: 0, ctx: 'flagship' })).toBeCloseTo(f.payment.value, 2);
      expect(answer('house-bond', { face: 1000, coupon: i.coupon, years: 10, y: f.kd.value })).toBeCloseTo(f.bond.value, 2);
      expect(answer('required-return', { rf: i.rf, rm: i.rf + i.premium, beta: i.beta, expected: 10 })).toBeCloseTo(f.ke.value, 6);
      expect(answer('gordon-d0', { D: i.D1, g: i.g, r: f.ke.value, basis: 'next', market: 20, name: 'Atelier Noor' })).toBeCloseTo(f.price.value, 6);
      expect(answer('project-npv', { name: 'The expansion', flows: [-i.cost, ...i.flows], r: c.hurdle, who: 'theo' })).toBeCloseTo(f.npv.value, 4);
    }
  });
});

describe('what else moves', () => {
  const ids = (s: string, seed: number) => moved(makeInputs(seed), SHOCKS.find((x) => x.id === s)!).sort();
  it('higher rates move every discounted figure, but not the expansion’s own IRR or payback', () => {
    for (const s of seeds.slice(0, 60)) {
      const m = ids('rf', s);
      for (const k of ['kd', 'payment', 'bond', 'ke', 'price', 'equity', 'npv']) expect(m, `${k} ${s}`).toContain(k);
      expect(m).not.toContain('irr');
      expect(m).not.toContain('payback');
    }
  });
  it('a wider bank spread leaves the equity side alone', () => {
    for (const s of seeds.slice(0, 60)) {
      const m = ids('spread', s);
      expect(m).toEqual(expect.arrayContaining(['kd', 'payment', 'bond']));
      expect(m).not.toContain('ke');
      expect(m).not.toContain('price');
    }
  });
  it('a higher beta moves the share price and cost of capital, not the loan', () => {
    for (const s of seeds.slice(0, 60)) {
      const m = ids('beta', s);
      expect(m).toEqual(expect.arrayContaining(['ke', 'price']));
      expect(m).not.toContain('payment');
      expect(m).not.toContain('bond');
    }
  });
  it('weaker cash flows move the project’s figures and nothing about financing', () => {
    for (const s of seeds.slice(0, 60)) {
      const m = ids('flows', s);
      expect(m).toEqual(expect.arrayContaining(['npv', 'irr', 'payback']));
      for (const k of ['kd', 'ke', 'price', 'bond']) expect(m).not.toContain(k);
    }
  });
});
