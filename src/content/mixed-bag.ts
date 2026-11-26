// Original practice questions in four levels, from a warm-up to harder than the real thing. Chapters I–V only.
import { num, pick, say, type Drill } from '../engine/drills';
import * as f from '../engine/finance';

const n2 = (x: number) => x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n0 = (x: number) => Math.round(x).toLocaleString('en-GB');

const q = (level: 1 | 2 | 3 | 4, act: number, id: string, title: string, stem: string, parts: Drill['parts'], table?: string[][]): Drill => ({ id: `mb-${id}`, level, act, ref: `Level ${level}`, title, stem, parts, table });

// ---- worked values used more than once
const saveFv = f.annuity(6000, 0.07, 25) * 1.07 ** 25;
const car = f.loanPayment(30000, 0.009, 48);
const defA = f.annuity(8000, 0.09, 10) / 1.09 ** 4;
const mort = f.loanPayment(300000, 0.045 / 12, 300);
const bal5 = f.annuity(mort, 0.045 / 12, 240);
const newPay = f.loanPayment(bal5, 0.06 / 12, 240);
const bond2 = 6 / 1.03 + 106 / 1.04 ** 2;
const ytm2 = f.solveRate((r) => f.bondPrice(6, r, 2, 100), bond2, 0.001, 0.2);
const buy = f.bondPrice(40, 0.05, 15, 1000);
const sell = f.bondPrice(40, 0.065, 13, 1000);
const hpr = (sell + 40 * (1.05) + 40 - buy) / buy;
const stage = (() => {
  const d = [2 * 1.25, 2 * 1.25 ** 2, 2 * 1.25 ** 3];
  const d4 = d[2] * 1.05;
  const p3 = d4 / (0.12 - 0.05);
  return { d, d4, p3, p0: f.npv(0.12, [0, d[0], d[1], d[2] + p3]) };
})();
const eac = { a: f.loanPayment(f.annuity(12000, 0.1, 3) + 50000, 0.1, 3), b: f.loanPayment(f.annuity(9000, 0.1, 5) + 75000, 0.1, 5) };
const infl = (() => {
  const nominal = [-1000, 400 * 1.04, 450 * 1.04 ** 2, 500 * 1.04 ** 3];
  return { nominal, npv: f.npv(0.1, nominal) };
})();
const proj = (() => {
  const capex = 900;
  const dep = 300;
  const sales = [800, 1000, 700];
  const wc = [0.15 * 800, 0.15 * 1000, 0.15 * 700, 0];
  const flows = [-capex - wc[0], ...[0, 1, 2].map((t) => (sales[t] * 0.4 - dep) * 0.75 + dep - (wc[t + 1] - wc[t]) + (t === 2 ? 100 * 0.75 : 0))];
  return { flows, npv: f.npv(0.11, flows) };
})();
const two = { w: (0.3 ** 2 - -0.2 * 0.2 * 0.3) / (0.2 ** 2 + 0.3 ** 2 - 2 * -0.2 * 0.2 * 0.3) };
const mvSd = f.portfolioSd(two.w, 20, 30, -0.2);
const probs = [0.25, 0.5, 0.25];
const rx = [-12, 10, 28];
const rm = [-8, 9, 20];
const betaX = f.covarianceFromProbs(probs, rx, rm) / f.varianceFromProbs(probs, rm);

export const MIXED_BAG: Drill[] = [
  // ---------------------------------------------------------------- level 1: warm-up
  q(1, 1, 'ear', 'Which rate is dearer?', 'One lender quotes 11.8% a year compounded monthly. Another quotes 12.2% compounded half-yearly.', [
    num('Effective annual rate of the monthly offer?', f.ear(0.118, 12) * 100, 'pct', ['\\left(1 + \\frac{0.118}{12}\\right)^{12} - 1'], 'Compound the periodic rate over a year.', 0.02),
    num('Effective annual rate of the half-yearly offer?', f.ear(0.122, 2) * 100, 'pct', ['\\left(1 + 0.061\\right)^{2} - 1'], 'Two periods of 6.1%.', 0.02),
    pick('Which is cheaper to borrow from?', ['Monthly 11.8%', 'Half-yearly 12.2%'], 0, 'Compare effective rates, never quoted ones.'),
  ]),
  q(1, 1, 'growperp', 'A royalty with growth', 'A royalty pays €40,000 one year from now and grows 2.5% a year for ever. The rate is 9%.', [
    num('Value today?', 40000 / 0.065, 'eur', ['\\frac{40,000}{0.09 - 0.025}'], 'Growing perpetuity.', 5),
    num('Value if the first €40,000 arrived today instead, with the same growth afterwards?', 40000 + (40000 * 1.025) / 0.065, 'eur', ['40,000 + \\frac{40,000 \\times 1.025}{0.065}'], 'Take today’s payment as it is, then value the rest as a perpetuity starting at year 1.', 5),
  ]),
  q(1, 2, 'zero', 'A zero-coupon bond', 'A zero-coupon bond repays €1,000 in 7 years and costs €665.06 today.', [
    num('Yield to maturity?', ((1000 / 665.06) ** (1 / 7) - 1) * 100, 'pct', ['\\left(\\frac{1,000}{665.06}\\right)^{1/7} - 1'], 'One cash flow, so solve with a root.', 0.02),
    pick('If yields rise, which falls by the larger percentage?', ['This zero', 'A 7-year 8% coupon bond'], 0, 'All of the zero’s value sits at year 7; the coupon bond gets some back sooner.'),
  ]),
  q(1, 3, 'implied', 'What return is priced in?', 'A share costs €48, pays €2.40 next year and dividends grow 6% a year for ever.', [
    num('Required return implied by the price?', 11, 'pct', ['r = \\frac{2.40}{48} + 6\\% = 11\\%'], 'Dividend yield plus growth.'),
    num('Price expected one year from now?', 48 * 1.06, 'eur', ['P_{1} = P_{0}(1 + g)'], 'With constant growth the price grows at g.'),
  ]),
  q(1, 5, 'capm1', 'Over or under?', 'Risk-free 3%, market 10%. Share K has a beta of 1.4 and is expected to return 12%.', [
    num('Required return?', 12.8, 'pct', ['3 + 1.4 \\times 7 = 12.8\\%'], 'CAPM.'),
    pick('At 12% expected, K is…', ['underpriced (buy)', 'overpriced (avoid)', 'fairly priced'], 1, 'It offers less than its risk requires, so its price is too high.'),
  ]),
  q(1, 4, 'pi', 'Ranking under a budget', 'Budget €100,000. Projects (cost; NPV): P (60; 21), Q (50; 20), R (50; 18), in €000. No part-projects.', [
    pick('Which package adds the most value?', ['P only', 'Q + R', 'P + Q'], 1, 'Q + R costs exactly 100 and adds 38. P has the lowest index of the three; P + Q breaks the budget.'),
    num('Profitability index of Q?', 0.4, 'num', ['\\frac{20}{50} = 0.40'], 'NPV per euro invested.'),
  ]),
  // ---------------------------------------------------------------- level 2: solid
  q(2, 1, 'retire', 'Saving, then spending', 'You save €6,000 at the end of each of the next 25 years at 7%. You then draw a level amount at the end of each of the following 20 years, ending with nothing.', [
    num('Fund at the end of year 25?', saveFv, 'eur', ['FV = \\frac{6,000}{0.07}\\left(1.07^{25} - 1\\right)'], 'Future value of an annuity.', 5),
    num('Yearly amount you can draw?', f.loanPayment(saveFv, 0.07, 20), 'eur', [`C = \\frac{${n0(saveFv)} \\times 0.07}{1 - 1.07^{-20}}`], 'The fund is the PV of a 20-year annuity.', 5),
  ]),
  q(2, 1, 'carloan', 'Monthly car loan', 'You borrow €30,000 over 48 monthly payments at 0.9% a month.', [
    num('Monthly payment?', car, 'eur', ['C = \\frac{30,000 \\times 0.009}{1 - 1.009^{-48}}'], 'Everything in months.', 0.5),
    num('Balance just after the 24th payment?', f.annuity(car, 0.009, 24), 'eur', [`PV \\text{ of the 24 payments left, each } ${n2(car)}`], 'The balance is the PV of what is still owed.', 2),
    num('Effective annual rate on this loan?', (1.009 ** 12 - 1) * 100, 'pct', ['1.009^{12} - 1'], 'Compound twelve months.', 0.02),
  ]),
  q(2, 1, 'deferred', 'Income that starts late', 'An asset pays €8,000 a year for 10 years, with the first payment at the end of year 5. The rate is 9%.', [
    num('Value today?', defA, 'eur', ['PV_{4} = \\frac{8,000}{0.09}(1 - 1.09^{-10}),\\quad PV_{0} = \\frac{PV_{4}}{1.09^{4}}'], 'The annuity formula values it one period before the first payment: year 4, not year 5.', 3),
  ]),
  q(2, 2, 'semi', 'Between two coupons', 'A bond with a face value of 1,000 pays a 7% coupon half-yearly and has 6 years left. Its yield is 5.6% compounded half-yearly.', [
    num('Price?', f.bondPrice(35, 0.028, 12, 1000), 'eur', ['PV = \\frac{35}{0.028}(1 - 1.028^{-12}) + \\frac{1,000}{1.028^{12}}'], '12 half-years at 2.8%.', 0.5),
    num('Effective annual yield?', (1.028 ** 2 - 1) * 100, 'pct', ['1.028^{2} - 1'], 'Compound the half-year rate.', 0.02),
  ]),
  q(2, 3, 'pvgo', 'How much is growth?', 'EPS next year €6, payout 40%, return on new investment 18%, required return 13%.', [
    num('Growth rate?', 10.8, 'pct', ['g = 0.6 \\times 18\\% = 10.8\\%'], 'Plowback × ROE.'),
    num('Share price?', 2.4 / (0.13 - 0.108), 'eur', ['\\frac{6 \\times 0.4}{0.13 - 0.108}'], 'Dividend, not earnings, over r − g.', 0.5),
    num('Present value of growth opportunities?', 2.4 / 0.022 - 6 / 0.13, 'eur', ['PVGO = P_{0} - \\frac{EPS}{r}'], 'Price less the no-growth value.', 0.5),
  ]),
  q(2, 4, 'irrtrap', 'Borrowing or lending?', 'Project L: −100 today, +120 in a year. Project M: +100 today, −120 in a year. The cost of capital is 10%.', [
    num('IRR of M?', 20, 'pct', ['100 = \\frac{120}{1 + IRR} \\to IRR = 20\\%'], 'Same IRR as L.'),
    num('NPV of M at 10%?', 100 - 120 / 1.1, 'num', ['100 - \\frac{120}{1.10}'], 'Negative: you are borrowing at 20%.', 0.02),
    pick('For M, accept when the IRR is…', ['above the cost of capital', 'below the cost of capital'], 1, 'Cash in first means borrowing, and you want to borrow cheaply.'),
  ]),
  q(2, 5, 'stats', 'Three states of the world', 'Probabilities and returns for share X and the market.', [
    num('Expected return of X?', f.expectedReturn(probs, rx), 'pct', ['0.25(-12) + 0.5(10) + 0.25(28)'], 'Probability-weighted average.'),
    num('Standard deviation of X?', Math.sqrt(f.varianceFromProbs(probs, rx)), 'pct', [`\\sqrt{${n2(f.varianceFromProbs(probs, rx))}}`], 'Weight each squared deviation by its probability.', 0.05),
    num('Beta of X?', betaX, 'num', [`\\beta = \\frac{cov}{var_{m}} = \\frac{${n2(f.covarianceFromProbs(probs, rx, rm))}}{${n2(f.varianceFromProbs(probs, rm))}}`], 'Covariance with the market over the market’s variance.', 0.01),
  ], [['State', 'Slump', 'Normal', 'Boom'], ['Probability', '25%', '50%', '25%'], ['X', '−12%', '10%', '28%'], ['Market', '−8%', '9%', '20%']]),
  // ---------------------------------------------------------------- level 3: exam standard and above
  q(3, 1, 'refix', 'The rate resets', 'A €300,000 mortgage over 25 years is repaid monthly at 4.5% a year (monthly rate 4.5%/12). After 5 years the rate becomes 6% a year, with the term unchanged.', [
    num('Original monthly payment?', mort, 'eur', ['C = \\frac{300,000 \\times 0.00375}{1 - 1.00375^{-300}}'], '300 months.', 0.5),
    num('Balance after 5 years?', bal5, 'eur', [`PV \\text{ of 240 payments of } ${n2(mort)} \\text{ at 0.375\\%}`], 'Value the remaining payments at the old rate.', 20),
    num('New monthly payment?', newPay, 'eur', [`C = \\frac{${n0(bal5)} \\times 0.005}{1 - 1.005^{-240}}`], 'Re-amortise the balance at the new rate.', 1),
  ]),
  q(3, 1, 'twograce', 'Growing, then stopping', 'A contract pays €50,000 in one year, grows 8% a year for six payments in all, then continues for ever from year 7 at 2% growth on the year-6 amount. The discount rate is 11%.', [
    num('The payment in year 7?', 50000 * 1.08 ** 5 * 1.02, 'eur', ['50,000 \\times 1.08^{5} \\times 1.02'], 'Five growth steps to year 6, then one at 2%.', 5),
    num('Value today?', f.growingAnnuity(50000, 0.11, 0.08, 6) + (50000 * 1.08 ** 5 * 1.02) / 0.09 / 1.11 ** 6, 'eur', ['PV = PV_{\\text{growing annuity, 6}} + \\frac{C_{7} / (0.11 - 0.02)}{1.11^{6}}'], 'The perpetuity formula gives a value at year 6; discount it six years.', 50),
  ]),
  q(3, 2, 'spot', 'Two spot rates', 'The one-year spot rate is 3% and the two-year spot rate is 4% (annual). A 2-year bond pays a 6% annual coupon on 100.', [
    num('Price of the bond?', bond2, 'num', ['\\frac{6}{1.03} + \\frac{106}{1.04^{2}}'], 'Each cash flow at its own rate.', 0.02),
    num('Its yield to maturity?', ytm2 * 100, 'pct', [`\\text{Solve } ${n2(bond2)} = \\frac{6}{1+y} + \\frac{106}{(1+y)^{2}}`], 'One rate that gives the same price: between 3% and 4%, close to 4% because most cash is at year 2.', 0.02),
  ]),
  q(3, 2, 'hpr', 'Sold early', 'You buy a 15-year 4% annual-coupon bond (face 1,000) at a yield of 5%. Two years later, just after the second coupon, you sell at a yield of 6.5%. The first coupon was reinvested for one year at 5%.', [
    num('Purchase price?', buy, 'eur', ['\\text{15 years at 5\\%}'], 'Usual bond formula.', 0.5),
    num('Sale price?', sell, 'eur', ['\\text{13 years left at 6.5\\%}'], 'Only 13 years remain.', 0.5),
    num('Total two-year return?', hpr * 100, 'pct', ['\\frac{P_{2} + 40(1.05) + 40 - P_{0}}{P_{0}}'], 'Price change plus coupons and their interest.', 0.1),
    say('The bond paid every coupon. Why can the return be negative?', ['Rates rose, so the price of the remaining cash flows fell.', 'A long maturity makes that price fall large.', 'The coupons did not make up the capital loss; holding to maturity would earn the original yield (given reinvestment at it).']),
  ]),
  q(3, 3, 'stage', 'Fast, then steady', 'A share just paid €2.00. Dividends grow 25% a year for three years, then 5% for ever. Required return 12%.', [
    num('Dividend in year 4?', stage.d4, 'eur', ['2 \\times 1.25^{3} \\times 1.05'], 'Three fast years, then one at 5%.', 0.01),
    num('Price at the end of year 3?', stage.p3, 'eur', [`\\frac{${n2(stage.d4)}}{0.12 - 0.05}`], 'Uses the year-4 dividend.', 0.1),
    num('Price today?', stage.p0, 'eur', [`\\frac{${n2(stage.d[0])}}{1.12} + \\frac{${n2(stage.d[1])}}{1.12^{2}} + \\frac{${n2(stage.d[2])} + ${n2(stage.p3)}}{1.12^{3}}`], 'Discount the three dividends and the year-3 price.', 0.1),
  ]),
  q(3, 4, 'eac', 'Two machines, different lives', 'Machine A costs €50,000, costs €12,000 a year to run and lasts 3 years. Machine B costs €75,000, costs €9,000 a year and lasts 5 years. Cost of capital 10%; either will be replaced for ever. Ignore tax.', [
    num('Equivalent annual cost of A?', eac.a, 'eur', ['EAC = \\frac{PV(\\text{costs})}{\\text{annuity factor}_{3}}'], 'Turn each machine’s PV of costs into a level yearly figure.', 2),
    num('Equivalent annual cost of B?', eac.b, 'eur', ['EAC = \\frac{PV(\\text{costs})}{\\text{annuity factor}_{5}}'], 'Same method over five years.', 2),
    pick('Buy…', ['A', 'B'], eac.a < eac.b ? 0 : 1, 'The lower equivalent annual cost. Comparing the plain PVs would be unfair: the lives differ.'),
  ]),
  q(3, 4, 'inflation', 'Real flows, nominal rate', 'A project costs €1,000 now and returns real cash flows of 400, 450 and 500 in years 1–3. Inflation is 4% and the nominal cost of capital is 10%.', [
    num('Real discount rate?', f.realRate(0.1, 0.04) * 100, 'pct', ['\\frac{1.10}{1.04} - 1'], 'Divide, don’t subtract.', 0.02),
    num('NPV?', infl.npv, 'eur', [`\\text{Nominal flows: } ${infl.nominal.map(n2).join(',\\ ')} \\text{ at 10\\%}`], 'Match real with real or nominal with nominal; both give this.', 0.5),
    num('The wrong answer you get discounting real flows at 10%?', f.npv(0.1, [-1000, 400, 450, 500]), 'eur', ['-1,000 + \\frac{400}{1.1} + \\frac{450}{1.1^{2}} + \\frac{500}{1.1^{3}}'], 'Mixing real flows with a nominal rate understates the value.', 0.5),
  ]),
  q(3, 5, 'minvar', 'The safest mix', 'Share A: standard deviation 20%. Share B: 30%. Correlation −0.2.', [
    num('Weight in A that minimises risk (%)?', two.w * 100, 'pct', ['w_{A} = \\frac{\\sigma_{B}^{2} - \\rho \\sigma_{A} \\sigma_{B}}{\\sigma_{A}^{2} + \\sigma_{B}^{2} - 2 \\rho \\sigma_{A} \\sigma_{B}}'], 'The minimum-variance weight.', 0.2),
    num('Standard deviation of that portfolio?', mvSd, 'pct', ['\\text{Two-asset formula with that weight}'], 'Lower than either share alone.', 0.1),
  ]),
  // ---------------------------------------------------------------- level 4: brutal
  q(4, 4, 'fullcash', 'The whole cash-flow table', 'Equipment costs 900 (€000), depreciated straight-line to zero over 3 years and sold at the end of year 3 for 100. Sales are 800, 1,000 and 700 in years 1–3; operating costs are 60% of sales. Working capital is 15% of the coming year’s sales, held from the start of that year and fully recovered at the end of year 3. A €200 feasibility study was paid last year. Tax 25%, cost of capital 11%.', [
    pick('What do you do with the €200 study?', ['Include it in year 0', 'Leave it out', 'Spread it over three years'], 1, 'Sunk: it is spent whatever you decide.'),
    num('Cash flow in year 0?', proj.flows[0], 'num', ['-900 - 0.15(800) = -1,020'], 'Equipment plus the first working capital.', 0.5),
    num('Cash flow in year 1?', proj.flows[1], 'num', ['(800 \\times 0.4 - 300)0.75 + 300 - (150 - 120)'], 'After-tax profit, add back depreciation, take off the rise in working capital.', 0.5),
    num('Cash flow in year 3?', proj.flows[3], 'num', ['(280 - 300)0.75 + 300 + 105 + 100(0.75)'], 'A loss saves tax; all working capital returns; the sale is taxed.', 0.5),
    num('NPV (€000)?', proj.npv, 'num', [`\\text{Flows: } ${proj.flows.map(n2).join(',\\ ')}`, `NPV = ${n2(proj.npv)}`], 'Discount at 11%.', 1),
  ]),
  q(4, 4, 'twoirr', 'Two answers to one question', 'A mine: −100 today, +230 in year 1, −132 in year 2.', [
    num('The lower IRR?', 10, 'pct', ['-100(1+r)^{2} + 230(1+r) - 132 = 0 \\to 1+r = 1.10 \\text{ or } 1.20'], 'A quadratic with two roots.'),
    num('The higher IRR?', 20, 'pct', ['1 + r = 1.20'], 'The second root.'),
    pick('At a cost of capital of 15%, the NPV is…', ['positive', 'negative', 'zero'], 0, 'Between the two IRRs the NPV is positive.', [`NPV = -100 + \\frac{230}{1.15} - \\frac{132}{1.15^{2}} = ${n2(f.npv(0.15, [-100, 230, -132]))}`]),
    pick('And at 25%?', ['positive', 'negative'], 1, 'Outside the two roots the NPV turns negative.'),
  ]),
  q(4, 3, 'retain', 'Growth that destroys value', 'EPS next year €10, required return 14%, return on reinvested earnings 11%. The firm retains 60%.', [
    num('Share price under this policy?', 4 / (0.14 - 0.066), 'eur', ['g = 0.6 \\times 11\\% = 6.6\\%,\\quad \\frac{4}{0.14 - 0.066}'], 'Dividend over r − g.', 0.2),
    num('PVGO?', 4 / 0.074 - 10 / 0.14, 'eur', ['P_{0} - \\frac{10}{0.14}'], 'Negative: each retained euro earns less than investors require.', 0.2),
    pick('The best payout policy here is…', ['retain more, to grow faster', 'pay everything out', 'no difference'], 1, 'Growth only adds value when ROE exceeds r.'),
  ]),
  q(4, 2, 'liab', 'Fisher, forwards and a trap', 'A 3-year bond pays 8% annually on 1,000. Nominal yield 7%. Expected inflation: 2%, 5%, 8% in years 1–3.', [
    num('Price?', f.bondPrice(80, 0.07, 3, 1000), 'eur', ['\\text{3 years at 7\\%}'], 'Nominal flows at the nominal yield.', 0.2),
    num('Real value (in today’s money) of the final payment of 1,080?', 1080 / (1.02 * 1.05 * 1.08), 'eur', ['\\frac{1,080}{1.02 \\times 1.05 \\times 1.08}'], 'Inflation compounds year by year.', 0.5),
    num('Average yearly real return if held to maturity with coupons reinvested at 7%?', (1.07 / (1.02 * 1.05 * 1.08) ** (1 / 3) - 1) * 100, 'pct', ['\\frac{1.07}{(1.02 \\times 1.05 \\times 1.08)^{1/3}} - 1'], 'Use the geometric average of inflation.', 0.03),
  ]),
  q(4, 5, 'lever', 'Borrow to beat the market', 'Risk-free 4%. Market: expected 11%, standard deviation 18%. You have €100,000 and want an expected return of 15%.', [
    num('Weight in the market portfolio (%)?', (11 / 7) * 100, 'pct', ['4 + w \\times 7 = 15 \\to w = 1.5714'], 'Return rises in a straight line with the weight.', 0.2),
    num('How much do you borrow?', (11 / 7 - 1) * 100000, 'eur', ['(1.5714 - 1) \\times 100,000'], 'Anything above 100% is borrowed.', 50),
    num('Standard deviation of your position?', (11 / 7) * 18, 'pct', ['1.5714 \\times 18\\%'], 'The risk-free part adds no risk.', 0.05),
    num('Beta of your position?', 11 / 7, 'num', ['\\beta_{p} = w \\times 1'], 'The market has beta 1 and bills 0.', 0.01),
    pick('Share Z has an expected return of 15% and a standard deviation of 35% with beta 1.5714. Compared with your position it is…', ['equally good on its own', 'worse on its own: same return, much more total risk', 'better: more risk means more reward'], 1, 'Only beta risk is rewarded; the rest of Z’s volatility could be diversified away.'),
  ]),
  q(4, 5, 'three', 'Three assets', 'Equal weights in three shares. Each has a standard deviation of 30%. Every pair has a correlation of 0.25.', [
    num('Portfolio standard deviation?', Math.sqrt(3 * (1 / 9) * 900 + 6 * (1 / 9) * 0.25 * 900), 'pct', ['\\sigma_{p}^{2} = 3(\\frac{1}{9})(900) + 6(\\frac{1}{9})(0.25)(900) = 450'], 'Three variance terms and six covariance terms.', 0.05),
    num('Limit of the standard deviation as the number of such shares grows without end?', 15, 'pct', ['\\sigma \\to \\sqrt{\\rho \\times 900} = \\sqrt{225} = 15\\%'], 'Own risk vanishes; the shared covariance remains. That is market risk.'),
  ]),
  q(4, 1, 'equate', 'The rate that makes you indifferent', 'Take €100,000 today, or €13,000 a year for ten years (first in one year).', [
    num('At what yearly rate are you indifferent?', f.solveRate((r) => f.annuity(13000, r, 10), 100000, 0.001, 0.3) * 100, 'pct', ['100,000 = \\frac{13,000}{r}(1 - (1+r)^{-10})', '\\text{Trial and error between 5\\% and 6\\%}'], 'There is no algebraic solution: try rates until both sides agree.', 0.05),
    pick('If you can earn 8%, take…', ['the lump sum', 'the payments'], 0, 'At 8% the payments are worth less than €100,000.', [`PV = ${n0(f.annuity(13000, 0.08, 10))}`]),
  ]),
];

