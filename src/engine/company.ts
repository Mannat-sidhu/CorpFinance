// The company file: one set of facts about Atelier Noor from which every chapter's numbers are worked out, so the
// loan rate, the bond, the share, the cost of equity and the expansion project all hang together. Nothing here is
// typed in per chapter: change an input and every figure that depends on it moves.
import { mulberry32, pickInt, pickRate } from './rng';
import * as fin from './finance';

/** Percentages are in percent (3.5 means 3.5%), money in euros. */
export interface CompanyInputs {
  rf: number;
  premium: number;
  beta: number;
  spread: number;
  /** Coupon the bond was issued with: fixed when issued, so it doesn't follow later rate moves. */
  coupon: number;
  tax: number;
  loan: number;
  loanYears: number;
  D1: number;
  g: number;
  shares: number;
  cost: number;
  flows: number[];
}

export type FigureId = 'kd' | 'payment' | 'bond' | 'ke' | 'price' | 'equity' | 'wacc' | 'npv' | 'irr' | 'payback';

export interface Figure {
  id: FigureId;
  /** Chapter that teaches the working. */
  chapter: number;
  label: string;
  value: number;
  unit: 'pct' | 'eur' | 'eur2' | 'years';
  /** Figures this one is worked out from. */
  from: FigureId[];
  how: string;
}

export interface Company {
  inputs: CompanyInputs;
  figures: Record<FigureId, Figure>;
  /** Market rate on the weighted debt and equity, rounded to 0.1 as the board does. */
  hurdle: number;
}

export function makeInputs(seed: number): CompanyInputs {
  const rng = mulberry32(seed);
  const rf = pickRate(rng, 2, 4.5, 0.5);
  const premium = pickRate(rng, 4, 7, 0.5);
  const beta = pickRate(rng, 0.8, 1.6, 0.1);
  const spread = pickRate(rng, 1.5, 3.5, 0.5);
  const ke = rf + beta * premium;
  const g = Math.min(pickRate(rng, 1.5, 4, 0.5), Math.floor((ke - 3) * 2) / 2);
  const cost = pickInt(rng, 60, 150, 10) * 1000;
  const yearly = pickRate(rng, 0.3, 0.42, 0.02);
  return {
    rf,
    premium,
    beta,
    spread,
    coupon: Math.round((rf + spread) * 2) / 2,
    tax: 25,
    loan: pickInt(rng, 150, 400, 50) * 1000,
    loanYears: 20,
    D1: pickInt(rng, 6, 16, 1) / 4,
    g,
    shares: pickInt(rng, 20, 60, 5) * 1000,
    cost,
    flows: [0, 1, 2, 3, 4].map((i) => Math.round((cost * yearly * (1 + 0.05 * i)) / 100) * 100),
  };
}

export function derive(i: CompanyInputs): Company {
  const kd = i.rf + i.spread;
  const rm = i.rf + i.premium;
  const ke = fin.capm(i.rf / 100, i.beta, rm / 100) * 100;
  const price = i.D1 / ((ke - i.g) / 100);
  const equity = price * i.shares;
  const wacc = (equity / (equity + i.loan)) * ke + (i.loan / (equity + i.loan)) * kd * (1 - i.tax / 100);
  const hurdle = Math.round(wacc * 10) / 10;
  const flows = [-i.cost, ...i.flows];
  const f = (x: Figure) => x;
  const figures: Record<FigureId, Figure> = {
    kd: f({ id: 'kd', chapter: 1, label: 'Cost of borrowing', value: kd, unit: 'pct', from: [], how: 'Risk-free rate plus the bank’s spread' }),
    payment: f({ id: 'payment', chapter: 1, label: 'Yearly loan payment', value: fin.loanPayment(i.loan, kd / 100, i.loanYears), unit: 'eur', from: ['kd'], how: 'Level payment on the loan at the borrowing rate' }),
    bond: f({ id: 'bond', chapter: 2, label: 'Bond price (face €1,000)', value: fin.bondPrice(i.coupon * 10, kd / 100, 10, 1000), unit: 'eur2', from: ['kd'], how: 'The fixed coupons and the face value, discounted at today’s borrowing rate' }),
    ke: f({ id: 'ke', chapter: 5, label: 'Cost of equity', value: ke, unit: 'pct', from: [], how: 'Risk-free rate plus beta times the market premium (CAPM)' }),
    price: f({ id: 'price', chapter: 3, label: 'Share price', value: price, unit: 'eur2', from: ['ke'], how: 'Next dividend over (cost of equity minus growth)' }),
    equity: f({ id: 'equity', chapter: 3, label: 'Value of the equity', value: equity, unit: 'eur', from: ['price'], how: 'Share price times shares' }),
    wacc: f({ id: 'wacc', chapter: 4, label: 'Cost of capital', value: hurdle, unit: 'pct', from: ['kd', 'ke', 'equity'], how: 'Debt and equity costs, weighted by what each is worth (after tax on the debt)' }),
    npv: f({ id: 'npv', chapter: 4, label: 'Expansion NPV', value: fin.npv(hurdle / 100, flows), unit: 'eur', from: ['wacc'], how: 'The expansion’s cash flows discounted at the cost of capital' }),
    irr: f({ id: 'irr', chapter: 4, label: 'Expansion IRR', value: fin.irr(flows) * 100, unit: 'pct', from: [], how: 'The rate that makes the expansion’s NPV zero: it depends only on its cash flows' }),
    payback: f({ id: 'payback', chapter: 4, label: 'Expansion payback', value: fin.paybackYears(flows), unit: 'years', from: [], how: 'How long the cash flows take to cover the cost' }),
  };
  return { inputs: i, figures, hurdle };
}

export const companyFor = (seed: number) => derive(makeInputs(seed));

export interface Shock {
  id: string;
  label: string;
  apply: (i: CompanyInputs) => CompanyInputs;
}

export const SHOCKS: Shock[] = [
  { id: 'rf', label: 'Interest rates rise by one point (the risk-free rate and the bank’s rate)', apply: (i) => ({ ...i, rf: i.rf + 1 }) },
  { id: 'spread', label: 'The bank widens its spread by one point', apply: (i) => ({ ...i, spread: i.spread + 1 }) },
  { id: 'beta', label: 'The atelier’s beta rises by 0.3', apply: (i) => ({ ...i, beta: i.beta + 0.3 }) },
  { id: 'growth', label: 'Expected dividend growth falls by one point', apply: (i) => ({ ...i, g: i.g - 1 }) },
  { id: 'flows', label: 'The expansion’s cash flows come in 10% lower', apply: (i) => ({ ...i, flows: i.flows.map((x) => Math.round(x * 0.9)) }) },
];

/** Which figures change when the shock hits: found by working the file out again, not by a typed list. */
export function moved(i: CompanyInputs, shock: Shock): FigureId[] {
  const a = derive(i).figures;
  const b = derive(shock.apply(i)).figures;
  return (Object.keys(a) as FigureId[]).filter((k) => Math.abs(a[k].value - b[k].value) > 1e-6 * Math.max(1, Math.abs(a[k].value)));
}
