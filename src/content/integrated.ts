// Questions that need ideas from more than one chapter, and don't say which. They appear only in mixed
// reviews and mock papers: working out which ideas apply is part of the test.
import * as fin from '../engine/finance';
import { eur, pct } from '../engine/format';
import { pickInt, pickOne, pickRate } from '../engine/rng';
import type { CalcProblem, Problem } from '../engine/types';
import { make, oneYear, word, yesNo } from './act-5-problems';
import { defineCalc, onePlus, range, rd, roundTo, w0, w2 } from './helpers';

const none = 'No hints on a paper.';
const hints = { timeline: none, formula: none, inputs: none, answer: none, decision: none };

const inflows = (flows: number[]) => flows.map((c, t) => `${eur(c)} at the end of year ${t + 1}`).join(', ');
const ruler = (n: number) => ({
  unit: 'year' as const,
  show: n + 1,
  streams: [
    { id: 'out', label: 'Cost today', periods: [0], direction: 'out' as const },
    { id: 'in', label: 'Cash coming in', periods: range(1, n), direction: 'in' as const },
  ],
  explain: `Cost at year 0, cash in at years 1 to ${n}.`,
});

// ---------------------------------------------------------------- a project at its own risk-adjusted rate (IV + V)

export const capmProjectNpv: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'capm-project-npv',
  title: 'A project at its own rate',
  host: 'narrator',
  concept: 'capm',
  uses: ['npv', 'beta'],
  integrated: true,
  base: { cost: 120000, flows: [50000, 60000, 70000], beta: 1.4, rf: 3, rm: 9, loan: 6 },
  vary: (rng) => {
    const rf = pickRate(rng, 2, 5, 0.5);
    const rm = rf + pickRate(rng, 4, 8, 0.5);
    const beta = pickRate(rng, 0.6, 1.8, 0.1);
    const r = fin.capm(rf, beta, rm) / 100;
    const cost = pickInt(rng, 80, 220, 10) * 1000;
    const w = [0.8, 1, 1.2];
    const pvw = w.reduce((s, x, t) => s + x / Math.pow(1 + r, t + 1), 0);
    const x = (cost * pickOne(rng, [0.85, 0.93, 1.07, 1.15])) / pvw;
    return { cost, flows: w.map((k) => roundTo(x * k, 1000)), beta, rf, rm, loan: pickRate(rng, 4, 8, 0.5) };
  },
  build: ({ cost, flows, beta, rf, rm, loan }) => {
    const r = fin.capm(rf, beta, rm);
    const npv = fin.npv(r / 100, [-cost, ...flows]);
    const go = npv > 0;
    return make({
      prompt: [
        `A new line of knitwear would cost ${eur(cost)} today and bring in ${inflows(flows)}.`,
        `Its risk is about the same as that of a listed fashion company whose shares have a beta of ${beta}. Treasury bills pay ${pct(rf)} and the market is expected to return ${pct(rm)}. The house’s bank charges ${pct(loan)} on its loans.`,
      ],
      ask: 'What is the NPV of the line? Should the house go ahead?',
      timeline: ruler(flows.length),
      formula: { options: ['npv-sum', 'capm', 'irr', 'payback'], correct: 'npv-sum', explain: 'It’s an NPV. The discount rate for a risky project is the return investors require for its level of market risk (CAPM), not the loan rate.' },
      inputs: [
        { key: 'r', symbol: 'r', label: 'Discount rate for this project', unit: 'pct', expected: r, explain: `CAPM: ${pct(rf)} + ${beta} × (${pct(rm)} − ${pct(rf)}) = ${pct(r, 2)}. The ${pct(loan)} loan rate is the cost of one way of paying, not the project’s risk.` },
        { key: 'C0', symbol: 'C_{0}', label: 'Cost today', unit: 'eur', expected: -cost, explain: 'Cash out.', signless: true },
        ...flows.map((c, i) => ({ key: `C${i + 1}`, symbol: `C_{${i + 1}}`, label: `Cash in, year ${i + 1}`, unit: 'eur' as const, expected: c, explain: `${eur(c)}.` })),
      ],
      solve: (v) => fin.npv(v.r / 100, [-Math.abs(v.C0), ...flows.map((_, i) => v[`C${i + 1}`])]),
      answer: { label: 'NPV', unit: 'eur', explain: `Discounting at ${pct(r, 2)} gives an NPV of ${eur(npv, 2)}.` },
      decision: {
        question: 'Go ahead with the line?',
        options: yesNo('Go ahead', 'Don’t'),
        correct: go ? 'yes' : 'no',
        why: [
          { id: 'pos', label: 'The NPV at the rate for its risk is positive' },
          { id: 'neg', label: 'The NPV at the rate for its risk is negative' },
          { id: 'loan', label: `It earns more than the ${pct(loan)} the bank charges` },
          { id: 'total', label: 'The cash coming in adds up to more than the cost' },
        ],
        correctWhy: go ? 'pos' : 'neg',
        explain: `NPV at ${pct(r, 2)}: ${eur(npv, 2)}.`,
      },
      working: [`r = ${rf} + ${beta}(${rm} - ${rf}) = ${w2(r)}\\%`, `NPV = -${w0(cost)} + ${flows.map((c, t) => `\\frac{${w0(c)}}{${onePlus(r)}^{${t + 1}}}`).join(' + ')} = €${w2(npv)}`],
      hints,
      news: 'Integrated question.',
      cfoLine: `NPV ${eur(npv, 2)} at ${pct(r, 2)}.`,
    });
  },
});

// ---------------------------------------------------------------- two projects, two risks (IV + V)

export const riskAdjustedChoice: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'risk-adjusted-choice',
  title: 'Two projects, two risks',
  host: 'narrator',
  concept: 'capm',
  uses: ['npv', 'beta'],
  integrated: true,
  base: { cost: 100000, a: { beta: 0.8, c: 45000 }, b: { beta: 1.6, c: 62000 }, rf: 3, rm: 9 },
  vary: (rng) => {
    const rf = pickRate(rng, 2, 5, 0.5);
    const rm = rf + pickRate(rng, 4, 8, 0.5);
    const a = pickRate(rng, 0.5, 1.0, 0.1);
    const b = pickRate(rng, 1.2, 1.9, 0.1);
    const cost = pickInt(rng, 80, 200, 10) * 1000;
    const af = (beta: number) => fin.annuityFactor(fin.capm(rf, beta, rm) / 100, 3);
    return {
      cost,
      a: { beta: a, c: roundTo((cost * pickOne(rng, [1.05, 1.1, 1.18])) / af(a), 500) },
      b: { beta: b, c: roundTo((cost * pickOne(rng, [0.92, 1.12, 1.25, 1.35])) / af(b), 500) },
      rf,
      rm,
    };
  },
  build: ({ cost, a, b, rf, rm }) => {
    const rA = fin.capm(rf, a.beta, rm);
    const rB = fin.capm(rf, b.beta, rm);
    const nA = fin.annuity(a.c, rA / 100, 3) - cost;
    const nB = fin.annuity(b.c, rB / 100, 3) - cost;
    const pick = nA <= 0 && nB <= 0 ? 'none' : nA >= nB ? 'a' : 'b';
    return make({
      prompt: [
        `The house can fund one of two projects. Each costs ${eur(cost)} and pays a level amount at the end of each of years 1 to 3: Project A ${eur(a.c)}, Project B ${eur(b.c)}.`,
        `Project A is as risky as a firm with a beta of ${a.beta}; Project B as a firm with a beta of ${b.beta}. Treasury bills pay ${pct(rf)} and the market is expected to return ${pct(rm)}. Project B’s cash flows are the larger.`,
      ],
      ask: 'By how much does Project A’s NPV exceed Project B’s (negative if it doesn’t)? Which project, if either, should be funded?',
      timeline: ruler(3),
      formula: { options: ['npv-sum', 'capm', 'annuity', 'pi'], correct: 'npv-sum', accept: ['annuity'], explain: 'Each project is valued at its own required return: CAPM for the rate, then the NPV of the cash flows.' },
      inputs: [
        { key: 'rA', symbol: 'r_{A}', label: 'Discount rate for A', unit: 'pct', expected: rA, explain: `${pct(rf)} + ${a.beta} × (${pct(rm)} − ${pct(rf)}) = ${pct(rA, 2)}.` },
        { key: 'rB', symbol: 'r_{B}', label: 'Discount rate for B', unit: 'pct', expected: rB, explain: `${pct(rf)} + ${b.beta} × (${pct(rm)} − ${pct(rf)}) = ${pct(rB, 2)}.` },
        { key: 'nA', symbol: 'NPV_{A}', label: 'NPV of A', unit: 'eur', expected: nA, explain: `${eur(a.c)} a year for 3 years at ${pct(rA, 2)}, less ${eur(cost)}.` },
        { key: 'nB', symbol: 'NPV_{B}', label: 'NPV of B', unit: 'eur', expected: nB, explain: `${eur(b.c)} a year for 3 years at ${pct(rB, 2)}, less ${eur(cost)}.` },
      ],
      solve: (v) => v.nA - v.nB,
      answer: { label: 'NPV of A minus NPV of B', unit: 'eur', explain: `${eur(nA, 2)} − (${eur(nB, 2)}) = ${eur(nA - nB, 2)}.` },
      decision: {
        question: 'Which project should be funded?',
        options: [
          { id: 'a', label: 'Project A' },
          { id: 'b', label: 'Project B' },
          { id: 'none', label: 'Neither' },
        ],
        correct: pick,
        why: [
          { id: 'higher', label: 'It has the higher NPV when each is discounted at its own required return' },
          { id: 'none', label: 'Both NPVs are negative at their own required returns' },
          { id: 'bigger', label: 'It has the larger cash flows' },
          { id: 'safer', label: 'It has the lower beta' },
        ],
        correctWhy: pick === 'none' ? 'none' : 'higher',
        explain: `NPV of A ${eur(nA, 2)}; NPV of B ${eur(nB, 2)}. A riskier project must clear a higher bar.`,
      },
      working: [`r_{A} = ${w2(rA)}\\%,\\quad r_{B} = ${w2(rB)}\\%`, `NPV_{A} = ${w2(nA)},\\quad NPV_{B} = ${w2(nB)}`],
      hints,
      news: 'Integrated question.',
      cfoLine: `NPV A ${eur(nA, 2)}, B ${eur(nB, 2)}.`,
    });
  },
});

// ---------------------------------------------------------------- a share priced with the CAPM rate (III + V)

export const capmGordon: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'capm-gordon',
  title: 'What is the share worth?',
  host: 'narrator',
  concept: 'capm',
  uses: ['gordon', 'beta'],
  integrated: true,
  base: { D1: 1.8, g: 3, beta: 1.2, rf: 3, rm: 9, price: 22 },
  vary: (rng) => {
    const rf = pickRate(rng, 2, 5, 0.5);
    const rm = rf + pickRate(rng, 4, 8, 0.5);
    const beta = pickRate(rng, 0.6, 1.5, 0.1);
    const r = fin.capm(rf, beta, rm);
    const g = Math.max(1, Math.round((r - pickOne(rng, [2.5, 3.5, 4.5])) * 2) / 2);
    const D1 = pickRate(rng, 0.5, 3, 0.1);
    return { D1, g, beta, rf, rm, price: Math.round(fin.growingPerpetuity(D1, r / 100, g / 100) * pickOne(rng, [0.86, 0.94, 1.07, 1.15]) * 10) / 10 };
  },
  build: ({ D1, g, beta, rf, rm, price }) => {
    const r = fin.capm(rf, beta, rm);
    const value = fin.growingPerpetuity(D1, r / 100, g / 100);
    return make({
      prompt: [
        `A listed fashion company is expected to pay a dividend of ${eur(D1, 2)} a share next year, and dividends are expected to grow by ${pct(g)} a year for ever. Its shares trade at ${eur(price, 2)}.`,
        `Its beta is ${beta}. Treasury bills pay ${pct(rf)} and the market is expected to return ${pct(rm)}. The company’s book value is ${eur(price * 0.7, 2)} a share.`,
      ],
      ask: 'What is a share worth? Is it cheap or dear at the market price?',
      timeline: { unit: 'year', show: 4, streams: [{ id: 'div', label: 'Dividends, growing', periods: [1, 2, 3], forever: true, direction: 'in' }], explain: 'Dividends from year 1, growing for ever.' },
      formula: { options: ['gordon', 'capm', 'ddm-one', 'perpetuity'], correct: 'gordon', explain: 'Constant growth forever: P₀ = D₁ ÷ (r − g). The required return r comes from CAPM, using the share’s beta.' },
      inputs: [
        { key: 'D', symbol: 'D_{1}', label: 'Next year’s dividend', unit: 'eur', expected: D1, explain: `${eur(D1, 2)}.` },
        { key: 'r', symbol: 'r', label: 'Required return on the share', unit: 'pct', expected: r, explain: `CAPM: ${pct(rf)} + ${beta} × (${pct(rm)} − ${pct(rf)}) = ${pct(r, 2)}.` },
        { key: 'g', symbol: 'g', label: 'Dividend growth', unit: 'pct', expected: g, explain: `${pct(g)}.` },
      ],
      solve: (v) => v.D / ((v.r - v.g) / 100),
      answer: { label: 'Value per share', unit: 'eur', explain: `${eur(D1, 2)} ÷ (${rd(r)} − ${rd(g)}) = ${eur(value, 2)}.` },
      decision: {
        question: `Cheap or dear at ${eur(price, 2)}?`,
        options: [
          { id: 'yes', label: 'Cheap: worth more than the price' },
          { id: 'no', label: 'Dear: worth less than the price' },
        ],
        correct: value > price ? 'yes' : 'no',
        why: [
          { id: 'above', label: 'Its value is above the market price' },
          { id: 'below', label: 'Its value is below the market price' },
          { id: 'book', label: 'It trades above book value' },
        ],
        correctWhy: value > price ? 'above' : 'below',
        explain: `Worth ${eur(value, 2)} against ${eur(price, 2)}.`,
      },
      working: [`r = ${rf} + ${beta}(${rm} - ${rf}) = ${w2(r)}\\%`, `P_{0} = \\frac{${w2(D1)}}{${rd(r)} - ${rd(g)}} = €${w2(value)}`],
      hints,
      news: 'Integrated question.',
      cfoLine: `Worth ${eur(value, 2)} at r = ${pct(r, 2)}.`,
    });
  },
});

// ---------------------------------------------------------------- growing cash flows, ranked by PI (I + IV)

export const growingPi: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'growing-pi',
  title: 'Growing cash, rationed budget',
  host: 'narrator',
  concept: 'profitability-index',
  uses: ['growing-annuity', 'npv'],
  integrated: true,
  base: { cost: 400000, C1: 90000, g: 4, T: 6, r: 10, rival: 0.1 },
  vary: (rng) => {
    const C1 = pickInt(rng, 40, 140, 10) * 1000;
    const g = pickRate(rng, 2, 6, 0.5);
    const T = pickInt(rng, 4, 8);
    const r = pickRate(rng, 7, 13, 1);
    const pv = fin.growingAnnuity(C1, r / 100, g / 100, T);
    const cost = roundTo(pv * pickOne(rng, [0.8, 0.9, 1.0]), 5000);
    const pi = (pv - cost) / cost;
    return { cost, C1, g, T, r, rival: Math.round((pi + pickOne(rng, [-0.06, 0.05, 0.08])) * 100) / 100 };
  },
  build: ({ cost, C1, g, T, r, rival }) => {
    const pv = fin.growingAnnuity(C1, r / 100, g / 100, T);
    const npv = pv - cost;
    const pi = npv / cost;
    return make({
      prompt: [
        `A workshop expansion costs ${eur(cost)} now. It will bring in ${eur(C1)} at the end of the first year, and each year’s cash will be ${pct(g)} more than the year before, for ${word(T)} years in all. The cost of capital is ${pct(r)}.`,
        `The budget allows only one project this year. The rival project is expected to add ${eur(rival, 2)} of value for every euro of its cost. The expansion would also raise the premises’ insurance bill by 3%.`,
      ],
      ask: 'How much value does the expansion add per euro of its cost? Should it be ranked above the rival project?',
      timeline: ruler(T),
      formula: { options: ['pi', 'growing-annuity', 'npv-sum', 'irr'], correct: 'pi', explain: 'PI = NPV ÷ cost. The NPV needs the present value of a growing annuity: C₁ ÷ (r − g) × (1 − ((1 + g) ÷ (1 + r))^T).' },
      inputs: [
        { key: 'pv', symbol: 'PV', label: 'Present value of the cash flows', unit: 'eur', expected: pv, explain: `Growing annuity: ${eur(C1)} growing at ${pct(g)} for ${T} years at ${pct(r)} = ${eur(pv, 2)}.` },
        { key: 'cost', symbol: 'I', label: 'Cost', unit: 'eur', expected: cost, explain: 'The investment today.' },
      ],
      solve: (v) => (v.pv - v.cost) / v.cost,
      answer: { label: 'Value added per euro of cost', unit: 'number', explain: `NPV ${eur(npv, 2)} ÷ ${eur(cost)} = ${w2(pi)}.`, tolerance: 0.01 },
      decision: {
        question: `Rank it above the rival (${eur(rival, 2)} per euro)?`,
        options: yesNo('Yes', 'No'),
        correct: pi > rival ? 'yes' : 'no',
        why: [
          { id: 'higher', label: 'With one budget, the project with the higher PI gives more NPV per euro' },
          { id: 'lower', label: 'Its PI is lower, so it gives less NPV per euro' },
          { id: 'npv', label: 'Its NPV is positive' },
        ],
        correctWhy: pi > rival ? 'higher' : 'lower',
        explain: `PI ${w2(pi)} against ${rival}.`,
      },
      working: [`PV = \\frac{${w0(C1)}}{${rd(r)} - ${rd(g)}}\\left(1 - \\frac{${onePlus(g)}^{${T}}}{${onePlus(r)}^{${T}}}\\right) = ${w2(pv)}`, `PI = \\frac{${w2(pv)} - ${w0(cost)}}{${w0(cost)}} = ${w2(pi)}`],
      hints,
      news: 'Integrated question.',
      cfoLine: `PI ${w2(pi)}.`,
    });
  },
});

// ---------------------------------------------------------------- dividends that start late (I + III)

export const delayedDividend: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'delayed-dividend',
  title: 'No dividends yet',
  host: 'narrator',
  concept: 'gordon',
  uses: ['delayed-perpetuity'],
  integrated: true,
  base: { D: 1.2, k: 3, g: 3, r: 9, price: 14.5 },
  vary: (rng) => {
    const r = pickRate(rng, 7, 13, 0.5);
    const g = pickRate(rng, 1, r - 3, 0.5);
    const D = pickRate(rng, 0.5, 3, 0.1);
    const k = pickInt(rng, 2, 6);
    return { D, k, g, r, price: Math.round((D / ((r - g) / 100) / Math.pow(1 + r / 100, k)) * pickOne(rng, [0.85, 0.94, 1.07, 1.15]) * 10) / 10 };
  },
  build: ({ D, k, g, r, price }) => {
    const atK = fin.growingPerpetuity(D, r / 100, g / 100);
    const value = fin.pvSingle(atK, r / 100, k);
    return make({
      prompt: [
        `A young label’s shares will pay no dividend for the next ${word(k)} years while it builds its shops. At the end of year ${k + 1} it expects to pay ${eur(D, 2)} a share, and the dividend should then grow by ${pct(g)} a year for ever.`,
        `Investors require ${pct(r)} on shares like this. The shares trade at ${eur(price, 2)}, and the label made a profit of €3.1 million last year.`,
      ],
      ask: 'What is a share worth today? Is it cheap or dear at the market price?',
      timeline: { unit: 'year', show: k + 3, streams: [{ id: 'div', label: 'Dividend, growing', periods: [k + 1, k + 2, k + 3], forever: true, direction: 'in' }], explain: `Nothing for ${k} years; the first dividend is at year ${k + 1}, then it grows for ever.` },
      formula: { options: ['gordon', 'delayed-perpetuity', 'pv-single', 'two-stage'], correct: 'gordon', accept: ['delayed-perpetuity'], explain: `Value the growing dividends at year ${k} with D ÷ (r − g), one year before the first one, then discount that back ${k} years.` },
      inputs: [
        { key: 'D', symbol: 'D', label: 'First dividend', unit: 'eur', expected: D, explain: `${eur(D, 2)}, at the end of year ${k + 1}.` },
        { key: 'r', symbol: 'r', label: 'Required return', unit: 'pct', expected: r, explain: `${pct(r)}.` },
        { key: 'g', symbol: 'g', label: 'Growth', unit: 'pct', expected: g, explain: `${pct(g)}.` },
        { key: 'k', symbol: 'k', label: 'Years to discount back', unit: 'years', expected: k, explain: `The growing-perpetuity formula values the dividends at year ${k}, one year before the first.` },
      ],
      solve: (v) => fin.pvSingle(v.D / ((v.r - v.g) / 100), v.r / 100, v.k),
      answer: { label: 'Value per share today', unit: 'eur', explain: `${eur(atK, 2)} at year ${k}, discounted to ${eur(value, 2)}.` },
      decision: {
        question: `Cheap or dear at ${eur(price, 2)}?`,
        options: [
          { id: 'yes', label: 'Cheap' },
          { id: 'no', label: 'Dear' },
        ],
        correct: value > price ? 'yes' : 'no',
        why: [
          { id: 'above', label: 'Its value today is above the market price' },
          { id: 'below', label: 'Its value today is below the market price' },
          { id: 'profit', label: 'The label is profitable' },
        ],
        correctWhy: value > price ? 'above' : 'below',
        explain: `Worth ${eur(value, 2)} against ${eur(price, 2)}.`,
      },
      working: [`P_{${k}} = \\frac{${w2(D)}}{${rd(r)} - ${rd(g)}} = ${w2(atK)}`, `P_{0} = \\frac{${w2(atK)}}{${onePlus(r)}^{${k}}} = €${w2(value)}`],
      hints,
      news: 'Integrated question.',
      cfoLine: `Worth ${eur(value, 2)} today.`,
    });
  },
});

// ---------------------------------------------------------------- a real return target (II + V)

export const realCapm: CalcProblem = defineCalc({
  kind: 'calc',
  id: 'real-capm',
  title: 'Required in real terms',
  host: 'narrator',
  concept: 'capm',
  uses: ['real-nominal', 'beta'],
  integrated: true,
  base: { rf: 4, rm: 10, beta: 1.3, infl: 3, offer: 6 },
  vary: (rng) => {
    const rf = pickRate(rng, 2, 6, 0.5);
    const rm = rf + pickRate(rng, 4, 8, 0.5);
    const beta = pickRate(rng, 0.6, 1.7, 0.1);
    const infl = pickRate(rng, 1, 7, 0.5);
    const real = fin.realRate(fin.capm(rf, beta, rm) / 100, infl / 100) * 100;
    return { rf, rm, beta, infl, offer: Math.round((real + pickOne(rng, [-1.5, -0.6, 0.6, 1.5])) * 10) / 10 };
  },
  build: ({ rf, rm, beta, infl, offer }) => {
    const nominal = fin.capm(rf, beta, rm);
    const real = fin.realRate(nominal / 100, infl / 100) * 100;
    return make({
      prompt: [
        `Treasury bills pay ${pct(rf)} and the market is expected to return ${pct(rm)}, both in nominal terms. Inflation is expected to run at ${pct(infl)} a year.`,
        `A fund whose returns move ${beta} times as much as the market’s promises investors a real return of ${pct(offer)} a year. It charges an annual fee of 0.8%.`,
      ],
      ask: 'What real return should investors require of the fund? Is the promise good enough?',
      timeline: oneYear('Money invested in the fund', 'Value after a year', 'One year.'),
      formula: { options: ['real-rate', 'capm', 'nominal-minus', 'capm-beta'], correct: 'real-rate', explain: 'First the nominal required return from CAPM, then convert it to real: (1 + nominal) ÷ (1 + inflation) − 1.' },
      inputs: [
        { key: 'n', symbol: 'r_{nominal}', label: 'Required nominal return', unit: 'pct', expected: nominal, explain: `CAPM: ${pct(rf)} + ${beta} × (${pct(rm)} − ${pct(rf)}) = ${pct(nominal, 2)}.` },
        { key: 'i', symbol: '\\pi', label: 'Inflation', unit: 'pct', expected: infl, explain: `${pct(infl)}.` },
      ],
      solve: (v) => fin.realRate(v.n / 100, v.i / 100) * 100,
      answer: { label: 'Required real return', unit: 'pct', explain: `(1 + ${rd(nominal)}) ÷ (1 + ${rd(infl)}) − 1 = ${pct(real, 2)}.`, tolerance: 0.05 },
      decision: {
        question: `Is a promised real return of ${pct(offer)} enough?`,
        options: yesNo('Yes', 'No'),
        correct: offer > real ? 'yes' : 'no',
        why: [
          { id: 'above', label: 'It is above the real return required for the risk' },
          { id: 'below', label: 'It is below the real return required for the risk' },
          { id: 'fee', label: 'The fee decides it' },
        ],
        correctWhy: offer > real ? 'above' : 'below',
        explain: `Required ${pct(real, 2)} in real terms; promised ${pct(offer)}.`,
      },
      working: [`r = ${rf} + ${beta}(${rm} - ${rf}) = ${w2(nominal)}\\%`, `r_{real} = \\frac{${onePlus(nominal)}}{${onePlus(infl)}} - 1 = ${w2(real)}\\%`],
      hints,
      news: 'Integrated question.',
      cfoLine: `Required real return ${pct(real, 2)}.`,
    });
  },
});

export const INTEGRATED_PROBLEMS: Problem[] = [capmProjectNpv, riskAdjustedChoice, capmGordon, growingPi, delayedDividend, realCapm];

