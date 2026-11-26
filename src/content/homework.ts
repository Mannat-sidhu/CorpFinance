// The assigned problems, restated, with the course's own figures. Answers are worked out here from the same
// finance functions the rest of the game uses, and the tests pin them to the published solutions.
import { many, num, pick, say, type Drill } from '../engine/drills';
import * as f from '../engine/finance';

const n2 = (x: number) => x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n0 = (x: number) => Math.round(x).toLocaleString('en-GB');
const real = (n: number, i: number) => f.realRate(n / 100, i / 100) * 100;

const stockYears = ['1929', '1930', '1931', '1932', '1933'];
const infl = [-0.2, -6, -9.5, -10.3, 0.5];
const mkt = [-14.5, -28.3, -43.9, -9.9, 57.3];
const bills = [4.8, 2.4, 1.1, 1.0, 0.3];
const reals = mkt.map((m, i) => real(m, infl[i]));
const premiums = mkt.map((m, i) => m - bills[i]);

const cheese = [15, -3, 5, 7, -4, 3, -2, -8];
const fruit = [7, 1, 4, 13, 2, 5, -3, -2];
const halfHalf = cheese.map((c, i) => (c + fruit[i]) / 2);

const mouse = (() => {
  const sales = [0, 2, 2.4, 4, 4, 2.4];
  const wc = [0, 1, 2, 3, 4, 5].map((t) => 0.1 * (sales[t + 1] ?? 0));
  const dep = 6 / 5;
  const flows = [0, 1, 2, 3, 4, 5].map((t) => {
    const profit = t === 0 ? 0 : sales[t] * 0.75 - dep;
    const ocf = t === 0 ? 0 : profit * 0.75 + dep;
    const change = wc[t] - (t ? wc[t - 1] : 0);
    return ocf - change - (t === 0 ? 6 : 0) + (t === 5 ? 0.5 * 0.75 : 0);
  });
  return { sales, wc, flows, npv: f.npv(0.12, flows) };
})();

const lids = (() => {
  const saving = 200000 * 0.5 * (1 - 0.21);
  const shield = 150000 * 0.21;
  const flows = [-150000 - 30000 + shield, ...Array(9).fill(saving), saving + 30000];
  return { saving, shield, npv: f.npv(0.15, flows) };
})();

export const HOMEWORK: Drill[] = [
  // ------------------------------------------------------------ Chapter 2
  {
    id: 'hw-2-1', act: 1, ref: 'Chapter 2 · Q1', title: 'Doubling without a calculator',
    stem: 'A savings bank pays 4% interest a year. You deposit $1,000 and leave it there.',
    parts: [pick('Will doubling your money take more or less than 25 years?', ['Less than 25 years', 'Exactly 25 years', 'More than 25 years'], 0, 'Simple interest alone adds 4% × 25 = 100%. Compound interest also pays interest on interest, so you get there sooner.', ['1.04^{25} = 2.67 > 2'])],
  },
  {
    id: 'hw-2-2', act: 1, ref: 'Chapter 2 · Q2', title: 'Discount factor and rate',
    stem: 'The present value of $139 is $125.',
    parts: [
      num('What is the discount factor?', 125 / 139, 'num', ['DF = \\frac{PV}{C} = \\frac{125}{139} = 0.8993'], 'The discount factor is what one dollar later is worth now.', 0.001),
      num('If the $139 arrives in year 5, what is the yearly interest rate?', ((139 / 125) ** 0.2 - 1) * 100, 'pct', ['r = \\left(\\frac{139}{125}\\right)^{1/5} - 1 = 2.15\\%'], 'Take the fifth root of the growth, because it compounds over five years.', 0.02),
    ],
  },
  {
    id: 'hw-2-8', act: 1, ref: 'Chapter 2 · Q8', title: 'Perpetuities and annuities',
    stem: 'The interest rate is 10%. An asset that grows in value at 10% a year roughly doubles in seven years.',
    parts: [
      num('PV of $1 a year for ever?', 10, 'eur', ['PV = \\frac{C}{r} = \\frac{1}{0.10} = 10'], 'A level perpetuity, first payment in one year.'),
      num('Approximate PV of $1 a year for ever, starting in year 8?', f.delayedPerpetuity(1, 0.1, 8), 'eur', ['PV_{7} = 10,\\quad PV_{0} = \\frac{10}{1.1^{7}} \\approx \\frac{10}{2} = 5'], 'A perpetuity starting in year 8 is worth 10 at year 7. Money doubles in seven years, so halve it.', 0.2),
      num('Approximate PV of $1 a year for each of the next seven years?', f.annuity(1, 0.1, 7), 'eur', ['PV = 10 - 5 = 5\\ (\\text{exactly } 4.87)'], 'An annuity is a perpetuity minus a delayed perpetuity.', 0.2),
      num('Land earns $10,000 next year, growing 5% a year for ever. What is it worth?', 200000, 'eur', ['PV = \\frac{C_{1}}{r - g} = \\frac{10,000}{0.10 - 0.05} = 200,000'], 'A growing perpetuity.'),
    ],
  },
  {
    id: 'hw-2-12', act: 1, ref: 'Chapter 2 · Q12', title: 'A car, and school fees',
    stem: 'Work through each money plan.',
    parts: [
      num('A car costs $10,000 in five years; the rate is 5%. How much must you set aside now?', f.pvSingle(10000, 0.05, 5), 'eur', ['PV = \\frac{10,000}{1.05^{5}} = 7,835.26'], 'Discount one future sum.'),
      num('School fees of $12,000 at the end of each of six years, at 8%. How much do you need today?', f.annuity(12000, 0.08, 6), 'eur', ['PV = \\frac{12,000}{0.08}\\left(1 - \\frac{1}{1.08^{6}}\\right) = 55,474.56'], 'An ordinary annuity.'),
      num('You invested $60,476 at 8%. After paying all the fees, how much remains at the end of year six?', f.fvSingle(60476 - f.annuity(12000, 0.08, 6), 0.08, 6), 'eur', ['60,476 - 55,474.56 = 5,001.44', '5,001.44 \\times 1.08^{6} = 7,936.66'], 'Only the surplus is left over, and it compounds for six years.', 2),
    ],
  },
  {
    id: 'hw-2-22', act: 1, ref: 'Chapter 2 · Q22', title: 'Free credit or a discount',
    stem: 'Kangaroo Autos offers free credit on a $10,000 car: $1,000 down, then $300 a month for 30 months. Turtle Motors takes $1,000 off the list price instead. The interest rate is 0.83% a month.',
    parts: [
      num('What is the present value of Kangaroo’s offer?', 1000 + f.annuity(300, 0.0083, 30), 'eur', ['PV = 1,000 + \\frac{300}{0.0083}\\left(1 - \\frac{1}{1.0083^{30}}\\right) = 8,938'], 'Down payment today plus a 30-month annuity at the monthly rate.', 3),
      pick('Which is the better deal for you?', ['Kangaroo (free credit)', 'Turtle ($1,000 off)'], 0, 'You want the cheaper present cost: about $8,938 against $9,000.'),
    ],
  },
  {
    id: 'hw-2-32', act: 1, ref: 'Chapter 2 · Q32', title: 'Spending your retirement savings',
    stem: 'You will retire in 35 years with $2 million, then live 15 more years. The interest rate is 8% and inflation is 4%.',
    parts: [
      num('What level yearly spending will the savings support?', f.loanPayment(2e6, 0.08, 15), 'eur', ['C = \\frac{2,000,000 \\times 0.08}{1 - 1.08^{-15}} = 233,659'], 'The savings are the present value of a 15-year annuity.', 5),
      num('If spending instead rises with inflation, how much is it in the first year of retirement?', 2e6 / (f.growingAnnuity(1, 0.08, 0.04, 15)), 'eur', ['2,000,000 = \\frac{C_{1}}{0.08 - 0.04}\\left(1 - \\left(\\frac{1.04}{1.08}\\right)^{15}\\right)', 'C_{1} = 185,070.59'], 'A growing annuity: solve for the first payment.', 5),
    ],
  },
  {
    id: 'hw-2-36', act: 1, ref: 'Chapter 2 · Q36', title: 'The mortgage',
    stem: 'A $200,000 mortgage over 20 years at 6%, repaid in equal amounts at the end of each year.',
    parts: [
      num('Annual payment?', f.loanPayment(2e5, 0.06, 20), 'eur', ['C = \\frac{200,000 \\times 0.06}{1 - 1.06^{-20}} = 17,436.91'], 'The loan is the PV of the payments.'),
      num('What share of the first payment is interest?', f.interestShare(2e5, 0.06, 20, 1) * 100, 'pct', ['\\frac{200,000 \\times 0.06}{17,436.91} = 68.82\\%'], 'Interest is charged on the whole balance in year one.'),
      num('What share of the last payment is interest?', f.interestShare(2e5, 0.06, 20, 20) * 100, 'pct', ['\\text{Balance} = \\frac{17,436.91}{1.06} = 16,449.91', '\\frac{16,449.91 \\times 0.06}{17,436.91} = 5.66\\%'], 'By then only one payment’s worth is outstanding.'),
      num('What fraction of the loan is repaid after 10 years?', f.fractionRepaid(2e5, 0.06, 20, 10) * 100, 'pct', ['B_{10} = PV\\ \\text{of 10 payments} = 128,337.19', '\\frac{200,000 - 128,337.19}{200,000} = 35.8\\%'], 'The balance is the present value of what is still to be paid.'),
      say('Why is it less than half?', ['Early payments are mostly interest, because the balance is large then.', 'So the principal repaid in each payment starts small and grows over time.', 'Equivalently, the remaining ten payments are discounted less than the first ten, so they are worth less than half of the loan only in the second half of the term.']),
    ],
  },
  // ------------------------------------------------------------ Chapter 3
  {
    id: 'hw-3-1', act: 2, ref: 'Chapter 3 · Q1', title: 'When yields rise',
    stem: 'A 10-year bond with a face value of $1,000 pays $60 a year. Shortly after issue, market yields rise.',
    parts: [
      pick('The coupon rate…', ['rises', 'stays the same', 'falls'], 1, 'The coupon rate (60 ÷ 1,000 = 6%) is written into the bond.'),
      pick('The price…', ['rises', 'stays the same', 'falls'], 2, 'The same cash flows discounted at a higher rate are worth less.'),
      pick('The yield to maturity…', ['rises', 'stays the same', 'falls'], 0, 'The yield is the market’s required return, so it moves with the market.'),
      num('If the yield goes from 6% to 8%, what is the new price?', f.bondPrice(60, 0.08, 10, 1000), 'eur', ['PV = \\frac{60}{0.08}\\left(1 - \\frac{1}{1.08^{10}}\\right) + \\frac{1,000}{1.08^{10}} = 865.80'], 'Coupons as an annuity plus the discounted face value.'),
    ],
  },
  {
    id: 'hw-3-2', act: 2, ref: 'Chapter 3 · Q2', title: 'Premium and discount bonds',
    stem: 'Explain why each statement is true.',
    parts: [
      say('A bond whose coupon rate is above its yield sells above face value.', ['It pays more than the market requires on bonds of this risk.', 'Buyers bid the price up until their return equals the yield.', 'Example: two years, 8% coupon, 6% yield: 8/1.06 + 108/1.06² = 103.67.']),
      say('A bond whose coupon rate is below its yield rises in price over its remaining life.', ['It sells at a discount today.', 'At maturity it is worth exactly its face value, so the price is pulled up to par.', 'Example: 4% coupon at 6%: 96.33 today, 98.11 in a year, 100 at maturity.']),
    ],
  },
  {
    id: 'hw-3-3', act: 2, ref: 'Chapter 3 · Q3', title: 'A German bund',
    stem: 'A 10-year bund has a face value of €100 and a 5% annual coupon. The interest rate is 6%.',
    parts: [num('What is its present value?', f.bondPrice(5, 0.06, 10, 100), 'eur', ['PV = \\frac{5}{0.06}\\left(1 - \\frac{1}{1.06^{10}}\\right) + \\frac{100}{1.06^{10}} = 36.80 + 55.84 = 92.64'], 'Annuity of coupons plus the discounted redemption.')],
  },
  {
    id: 'hw-3-4', act: 2, ref: 'Chapter 3 · Q4', title: 'Prices and yields',
    stem: 'Take a five-year bond with a face value of 100.',
    parts: [
      pick('If interest rates rise, bond prices…', ['rise', 'fall'], 1, 'Fixed cash flows, higher discount rate: 5% coupon goes from 100.00 to 95.79 when the yield goes from 5% to 6%.'),
      pick('If the yield is greater than the coupon, the price is…', ['greater than 100', 'less than 100'], 1, 'The bond pays less than the market asks, so it sells at a discount.'),
      pick('If the price is above 100, the yield is…', ['greater than the coupon', 'less than the coupon'], 1, 'A premium means the bond pays more than the market requires.'),
      pick('At the same yield, high-coupon bonds sell at…', ['higher prices', 'lower prices'], 0, 'More cash flows at the same discount rate are worth more: at 6%, 3% → 87.36, 8% → 108.43.'),
    ],
  },
  {
    id: 'hw-3-5', act: 2, ref: 'Chapter 3 · Q5', title: 'Half-yearly coupons',
    stem: 'A 10-year Treasury bond with a face value of $1,000 pays a 5.5% coupon, half every six months. The reported yield is 5.2% a year, compounded half-yearly.',
    parts: [
      num('What is it worth?', f.bondPrice(27.5, 0.026, 20, 1000), 'eur', ['PV = \\frac{27.50}{0.026}\\left(1 - \\frac{1}{1.026^{20}}\\right) + \\frac{1,000}{1.026^{20}} = 1,023.16'], 'Halve the coupon and the yield; double the number of periods.'),
      num('At a 15% yield, what is the 10-year bond worth?', f.bondPrice(27.5, 0.075, 20, 1000), 'eur', ['\\text{Same formula with 7.5\\% per half-year: } 515.76'], 'The same footing: 7.5% per half-year for 20 periods.', 0.5),
      num('At a 15% yield, what is a 5-year version worth?', f.bondPrice(27.5, 0.075, 10, 1000), 'eur', ['\\text{10 half-years at 7.5\\%: } 673.96'], 'Fewer periods, so less of the value is far away.', 0.5),
      pick('Which maturity is more sensitive to the yield?', ['The 5-year bond', 'The 10-year bond', 'Both equally'], 1, 'More of a long bond’s value sits far in the future, where a rate change bites harder. The two curves cross at par (yield = 5.5%).'),
    ],
  },
  {
    id: 'hw-3-6', act: 2, ref: 'Chapter 3 · Q6', title: 'Real interest rate',
    stem: 'The two-year interest rate is 10% and expected inflation is 5% a year.',
    parts: [num('Expected real interest rate?', real(10, 5), 'pct', ['1 + r_{real} = \\frac{1.10}{1.05} = 1.0476'], 'Divide, don’t subtract.', 0.02)],
  },
  {
    id: 'hw-3-7', act: 2, ref: 'Chapter 3 · Q7', title: 'Two years of inflation',
    stem: 'You buy a two-year 8% bond at face value. Inflation is 3% in year one and 5% in year two.',
    parts: [
      num('Total nominal return over two years?', (1.08 ** 2 - 1) * 100, 'pct', ['1.08^{2} - 1 = 16.64\\%'], 'Bought at par, so the yield is the coupon; it compounds.', 0.02),
      num('Total real return over two years?', (1.08 ** 2 / (1.03 * 1.05) - 1) * 100, 'pct', ['\\frac{1.08^{2}}{1.03 \\times 1.05} - 1 = 7.85\\%'], 'Inflation compounds too: 1.03 × 1.05, not 8%.', 0.02),
    ],
  },
  // ------------------------------------------------------------ Chapter 4
  {
    id: 'hw-4-1', act: 3, ref: 'Chapter 4 · Q1', title: 'One year ahead',
    stem: 'Company X will pay a $5 dividend at the end of the year, after which the share should sell at $110. The market capitalisation rate is 8%.',
    parts: [num('Current share price?', 115 / 1.08, 'eur', ['P_{0} = \\frac{5 + 110}{1.08} = 106.48'], 'Discount next year’s dividend and price together.')],
  },
  {
    id: 'hw-4-2', act: 3, ref: 'Chapter 4 · Q2', title: 'Return from a level dividend',
    stem: 'Company Y retains nothing and pays a level $5 a year. Its share price is $40.',
    parts: [num('Market capitalisation rate?', 12.5, 'pct', ['r = \\frac{DIV}{P_{0}} = \\frac{5}{40} = 12.5\\%'], 'A level perpetuity turned round.')],
  },
  {
    id: 'hw-4-3', act: 3, ref: 'Chapter 4 · Q3–4', title: 'Growth, and what it costs',
    stem: 'Company Z’s dividends grow 5% a year for ever. Next year’s is $10 and the capitalisation rate is 8%. If it paid out all its earnings instead, it could pay a level $15 a year.',
    parts: [
      num('Current share price?', 10 / 0.03, 'eur', ['P_{0} = \\frac{10}{0.08 - 0.05} = 333.33'], 'Constant growth.'),
      num('How much is the market paying per share for growth opportunities?', 10 / 0.03 - 15 / 0.08, 'eur', ['\\text{No-growth value} = \\frac{15}{0.08} = 187.50', 'PVGO = 333.33 - 187.50 = 145.83'], 'Price minus the value with no growth.'),
    ],
  },
  {
    id: 'hw-4-18', act: 3, ref: 'Chapter 4 · Q18', title: 'Three stocks',
    stem: 'Stock A pays $10 a year for ever. Stock B pays $5 next year, growing 4% for ever. Stock C pays $5 next year, grows 20% a year for five years (years 2 to 6), then stays flat.',
    parts: [
      num('At 10%: value of A?', 100, 'eur', ['\\frac{10}{0.10} = 100'], 'Level perpetuity.'),
      num('At 10%: value of B?', 5 / 0.06, 'eur', ['\\frac{5}{0.10 - 0.04} = 83.33'], 'Growing perpetuity.'),
      num('At 10%: value of C?', f.twoStage(5, 0.1, 0.2, 6), 'eur', ['D_{1..6} = 5,\\ 6,\\ 7.2,\\ 8.64,\\ 10.37,\\ 12.44', 'PV = \\sum \\frac{D_{t}}{1.1^{t}} + \\frac{12.44 / 0.10}{1.1^{6}} = 104.51'], 'Discount the six growing dividends, then the flat tail from year 6.', 0.2),
      pick('Most valuable at 10%?', ['A', 'B', 'C'], 2, 'C is worth about 104.5, ahead of 100 and 83.33.'),
      pick('Most valuable at 7%?', ['A', 'B', 'C'], 1, 'At a low rate, growth for ever counts for most.', ['A = \\frac{10}{0.07} = 142.86,\\ B = \\frac{5}{0.03} = 166.67', `C = ${n2(f.twoStage(5, 0.07, 0.2, 6))}`]),
    ],
  },
  {
    id: 'hw-4-19', act: 3, ref: 'Chapter 4 · Q19', title: 'Dividend just paid',
    stem: 'Pharmecology just paid $1.35 a share. Dividends will grow with inflation at 2.75% a year. The nominal cost of capital is 9.5%.',
    parts: [
      num('Current share price?', (1.35 * 1.0275) / (0.095 - 0.0275), 'eur', ['D_{1} = 1.35 \\times 1.0275 = 1.3871', 'P_{0} = \\frac{1.3871}{0.095 - 0.0275} = 20.55'], '“Just paid” means grow it once before using the formula.'),
      num('Redo it in real terms. What real discount rate do you use?', real(9.5, 2.75), 'pct', ['r_{real} = \\frac{1.095}{1.0275} - 1 = 6.57\\%'], 'Take inflation out of the rate.', 0.02),
      num('Price from real dividends and the real rate?', 1.35 / f.realRate(0.095, 0.0275), 'eur', ['P_{0} = \\frac{1.35}{0.06569} = 20.55'], 'Real dividends stay at $1.35, a level perpetuity. Same answer: it must be.', 0.03),
    ],
  },
  {
    id: 'hw-4-ab', act: 3, ref: 'Chapter 4 · Stocks A and B', title: 'Payout, growth and value',
    stem: 'Forecasts for next year. Investors require 15% on each share.',
    table: [['', 'Stock A', 'Stock B'], ['Return on equity', '15%', '10%'], ['Earnings per share', '$2.00', '$1.50'], ['Dividends per share', '$1.00', '$1.00']],
    parts: [
      num('Payout ratio of A?', 50, 'pct', ['\\frac{1.00}{2.00} = 50\\%'], 'Dividends ÷ earnings.'),
      num('Payout ratio of B?', 100 / 1.5, 'pct', ['\\frac{1.00}{1.50} = 66.67\\%'], 'Dividends ÷ earnings.'),
      num('Sustainable growth of A?', 7.5, 'pct', ['g = (1 - 0.50) \\times 15\\% = 7.5\\%'], 'Plowback × return on equity.'),
      num('Sustainable growth of B?', 10 / 3, 'pct', ['g = (1 - 0.6667) \\times 10\\% = 3.33\\%'], 'Plowback × return on equity.'),
      num('Value of A?', 1 / 0.075, 'eur', ['\\frac{1.00}{0.15 - 0.075} = 13.33'], 'The $1.00 is next year’s dividend.'),
      num('Value of B?', 1 / (0.15 - 1 / 30), 'eur', ['\\frac{1.00}{0.15 - 0.0333} = 8.57'], 'The $1.00 is next year’s dividend.'),
    ],
  },
  // ------------------------------------------------------------ Chapters 5 and 6
  {
    id: 'hw-5-1', act: 4, ref: 'Chapter 5 · Q1', title: 'Payback against NPV',
    stem: 'Three projects. The opportunity cost of capital is 10%.',
    table: [['Project', 'C0', 'C1', 'C2', 'C3', 'C4'], ['A', '−5,000', '1,000', '1,000', '3,000', '0'], ['B', '−1,000', '0', '1,000', '2,000', '3,000'], ['C', '−5,000', '1,000', '1,000', '3,000', '5,000']],
    parts: [
      num('Payback period of A (years)?', 3, 'years', ['-5,000 + 1,000 + 1,000 + 3,000 = 0 \\text{ at year 3}'], 'Add until the cost is recovered.'),
      num('Payback period of B?', 2, 'years', ['-1,000 + 0 + 1,000 = 0 \\text{ at year 2}'], 'Add until the cost is recovered.'),
      num('Payback period of C?', 3, 'years', ['-5,000 + 1,000 + 1,000 + 3,000 = 0 \\text{ at year 3}'], 'Add until the cost is recovered.'),
      many('With a two-year cut-off, which are accepted?', ['A', 'B', 'C'], [1], 'Only B pays back within two years.'),
      many('With a three-year cut-off?', ['A', 'B', 'C'], [0, 1, 2], 'All three pay back by year 3.'),
      many('Which have a positive NPV at 10%?', ['A', 'B', 'C'], [1, 2], 'A looks fine on payback but destroys value.', [`NPV_{A} = ${n2(f.npv(0.1, [-5000, 1000, 1000, 3000, 0]))}`, `NPV_{B} = ${n2(f.npv(0.1, [-1000, 0, 1000, 2000, 3000]))}`, `NPV_{C} = ${n2(f.npv(0.1, [-5000, 1000, 1000, 3000, 5000]))}`]),
      pick('“A single cut-off for all projects tends to accept too many short-lived ones.”', ['True', 'False'], 0, 'Payback ignores everything after the cut-off, so it favours quick, short projects over long ones that are worth more.'),
    ],
  },
  {
    id: 'hw-5-10', act: 4, ref: 'Chapter 5 · Q10', title: 'Alpha or Beta',
    stem: 'You can take Alpha or Beta, not both. The opportunity cost of capital is 8%.',
    table: [['Project', 'C0', 'C1', 'C2', 'IRR'], ['Alpha', '−400,000', '241,000', '293,000', '21%'], ['Beta', '−200,000', '131,000', '172,000', '31%']],
    parts: [
      num('IRR of the incremental project (Alpha − Beta)?', f.irr([-200000, 110000, 121000]) * 100, 'pct', ['\\text{Flows: } -200,000,\\ 110,000,\\ 121,000', '\\frac{110,000}{1.10} + \\frac{121,000}{1.10^{2}} = 200,000 \\to IRR = 10\\%'], 'Subtract the smaller project from the larger and find the IRR of what is left.', 0.05),
      pick('Which do you choose?', ['Alpha', 'Beta'], 0, 'The extra $200,000 earns 10%, more than the 8% it costs. The higher IRR of Beta misleads because it is smaller.'),
    ],
  },
  {
    id: 'hw-5-12', act: 4, ref: 'Chapter 5 · Q12', title: 'Mr Clops’ choice',
    stem: 'Figures in $000. The opportunity cost of capital is 9%. Mr Clops wants B because its IRR is higher.',
    table: [['Project', 'C0', 'C1', 'C2', 'IRR'], ['A', '−400', '250', '300', '23%'], ['B', '−200', '140', '179', '36%']],
    parts: [
      say('Explain why choosing on the higher IRR is wrong.', ['IRR is a percentage and ignores the size of the investment.', 'For mutually exclusive projects, the aim is the largest NPV (value added), not the largest rate.', 'A smaller project can earn a higher rate yet add less value.']),
      num('IRR of the incremental investment (A − B)?', f.irr([-200, 110, 121]) * 100, 'pct', ['\\text{Flows: } -200,\\ 110,\\ 121 \\to IRR = 10\\%'], '10% beats 9%, so take the bigger project, A.', 0.05),
      num('NPV of A (in $000)?', f.npv(0.09, [-400, 250, 300]), 'num', [`NPV_{A} = -400 + \\frac{250}{1.09} + \\frac{300}{1.09^{2}} = ${n2(f.npv(0.09, [-400, 250, 300]))}`], 'Discount at 9%.', 0.1),
      num('NPV of B (in $000)?', f.npv(0.09, [-200, 140, 179]), 'num', [`NPV_{B} = -200 + \\frac{140}{1.09} + \\frac{179}{1.09^{2}} = ${n2(f.npv(0.09, [-200, 140, 179]))}`], 'A has the higher NPV, agreeing with the incremental rule.', 0.1),
    ],
  },
  {
    id: 'hw-6-14', act: 4, ref: 'Chapter 6 · Q14', title: 'Better Mousetrap',
    stem: 'A new trap needs $6 million of plant, depreciated straight-line to zero over five years, then sold for $500,000. Working capital is 10% of next year’s sales, starting now. Production costs are 25% of revenue, tax is 25% and the required return 12%. Work in $ millions.',
    table: [['Year', '0', '1', '2', '3', '4', '5'], ['Sales', '0', '2.0', '2.4', '4.0', '4.0', '2.4']],
    parts: [
      num('Net cash flow in year 0 ($m)?', mouse.flows[0], 'num', ['-6 - 0.10 \\times 2.0 = -6.20'], 'Plant plus the first working capital.', 0.005),
      num('Net cash flow in year 1 ($m)?', mouse.flows[1], 'num', ['\\text{Profit} = 2.0 \\times 0.75 - 1.2 = 0.30;\\ \\text{after tax } 0.225', '0.225 + 1.2 - (0.24 - 0.20) = 1.385'], 'Add back depreciation, subtract the increase in working capital.', 0.005),
      num('Net cash flow in year 3 ($m)?', mouse.flows[3], 'num', ['\\text{Profit} = 3.0 - 1.2 = 1.8;\\ \\text{after tax } 1.35', '1.35 + 1.2 - (0.40 - 0.40) = 2.55'], 'Working capital doesn’t change between years 2 and 3.', 0.005),
      num('Net cash flow in year 5 ($m)?', mouse.flows[5], 'num', ['\\text{After-tax profit} = (1.8 - 1.2) \\times 0.75 = 0.45', '0.45 + 1.2 + 0.24 + 0.5 \\times 0.75 = 2.265'], 'Working capital comes back, and the sale is taxed because the book value is zero.', 0.005),
      num('NPV at 12% ($m)?', mouse.npv, 'num', [`\\text{Flows: } ${mouse.flows.map((x) => x.toFixed(3)).join(',\\ ')}`, `NPV = ${mouse.npv.toFixed(3)}`], 'Discount each net flow at 12%.', 0.01),
    ],
  },
  {
    id: 'hw-6-15', act: 4, ref: 'Chapter 6 · Q15', title: 'Make or buy',
    stem: 'A widget maker uses 200,000 lids a year, bought at $2 each. Making them would cost $1.50 each, plus machinery of $150,000 (lasts 10 years, written off immediately for tax) and $30,000 of extra working capital, recovered after 10 years. Tax is 21%, the cost of capital 15%. The manager says the working capital can be ignored because it comes back.',
    parts: [
      num('After-tax saving each year?', lids.saving, 'eur', ['200,000 \\times (2.00 - 1.50) \\times (1 - 0.21) = 79,000'], 'The saving is taxable.'),
      num('Tax saved by writing off the machine at once?', lids.shield, 'eur', ['150,000 \\times 21\\% = 31,500'], 'Assumes the firm has profits to set it against.'),
      num('NPV of making the lids (tax saved immediately, working capital out now and back in year 10)?', lids.npv, 'eur', ['C_{0} = -150,000 - 30,000 + 31,500 = -148,500', 'C_{1..9} = 79,000,\\ C_{10} = 109,000', `NPV = ${n0(lids.npv)}`], 'The write-off saves tax straight away; the working capital comes back at the end.', 300),
      say('Is the manager right about working capital? What assumptions did you make?', ['No: money tied up for ten years has a time cost; $30,000 back in year 10 is worth far less than $30,000 now.', 'Assume the firm pays enough tax to use the write-off immediately (if it came a year later, the NPV would be a little lower).', 'Assume volume stays at 200,000, prices and costs are as stated, and the machine has no salvage value.']),
    ],
  },
  // ------------------------------------------------------------ Chapters 7 and 8
  {
    id: 'hw-7-1', act: 5, ref: 'Chapter 7 · Q1', title: 'A year on the Syldavia index',
    stem: 'An index starts at 21,000 and ends at 25,500, with a dividend yield of 4.2%. The risk-free rate is 6% and inflation 8%.',
    parts: [
      num('Return over the year?', (4500 / 21000) * 100 + 4.2, 'pct', ['\\frac{25,500 - 21,000}{21,000} + 4.2\\% = 25.63\\%'], 'Capital gain plus dividend yield.', 0.02),
      num('Risk premium over the year?', (4500 / 21000) * 100 + 4.2 - 6, 'pct', ['25.63\\% - 6\\% = 19.63\\%'], 'Return less the risk-free rate.', 0.02),
      num('Real return?', real((4500 / 21000) * 100 + 4.2, 8), 'pct', ['\\frac{1.2563}{1.08} - 1 = 16.32\\%'], 'Divide by one plus inflation.', 0.02),
    ],
  },
  {
    id: 'hw-7-2', act: 5, ref: 'Chapter 7 · Q2', title: 'Which market really paid more?',
    stem: 'Costaguana’s market returned 95% with 80% inflation. Ruritania’s returned 12% with 2% inflation.',
    parts: [
      num('Real return in Costaguana?', real(95, 80), 'pct', ['\\frac{1.95}{1.80} - 1 = 8.33\\%'], 'Deflate the return.', 0.02),
      num('Real return in Ruritania?', real(12, 2), 'pct', ['\\frac{1.12}{1.02} - 1 = 9.80\\%'], 'Deflate the return.', 0.02),
      pick('Which was higher in real terms?', ['Costaguana', 'Ruritania'], 1, 'The headline 95% is mostly inflation.'),
    ],
  },
  {
    id: 'hw-7-4', act: 5, ref: 'Chapter 7 · Q4', title: 'Markets, 1929 to 1933',
    stem: 'Returns and inflation, per cent.',
    table: [['Year', 'Inflation', 'Stocks', 'T-bills'], ...stockYears.map((y, i) => [y, String(infl[i]), String(mkt[i]), bills[i].toFixed(1)])],
    parts: [
      ...stockYears.map((y, i) => num(`Real stock market return in ${y}?`, reals[i], 'pct', [`\\frac{${(1 + mkt[i] / 100).toFixed(3)}}{${(1 + infl[i] / 100).toFixed(3)}} - 1 = ${reals[i].toFixed(2)}\\%`], 'Negative inflation makes the divisor less than one.', 0.05)),
      num('Average real return over the five years?', f.mean(reals), 'pct', [`\\text{Average of } ${reals.map((x) => x.toFixed(2)).join(',\\ ')} = ${f.mean(reals).toFixed(2)}\\%`], 'A simple average of the yearly real returns.', 0.05),
      ...stockYears.map((y, i) => num(`Risk premium in ${y}?`, premiums[i], 'pct', [`${mkt[i]} - ${bills[i]} = ${premiums[i].toFixed(1)}\\%`], 'Stock return less the bill return.', 0.05)),
      num('Average risk premium?', f.mean(premiums), 'pct', [`\\text{Average} = ${f.mean(premiums).toFixed(2)}\\%`], 'A simple average of the yearly premiums.', 0.05),
    ],
  },
  {
    id: 'hw-7-11', act: 5, ref: 'Chapter 7 · Q11', title: 'Digital Cheese and Executive Fruit',
    stem: 'Monthly returns, per cent. Give variances in per cent squared.',
    table: [['Month', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'], ['Cheese', ...cheese.map(String)], ['Fruit', ...fruit.map(String)]],
    parts: [
      num('Variance of Digital Cheese?', f.variance(cheese), 'num', [`\\bar{r} = ${n2(f.mean(cheese))}\\%`, `\\sigma^{2} = \\frac{\\sum (r - \\bar{r})^{2}}{8} = ${n2(f.variance(cheese))}`], 'Average squared distance from the mean (divide by 8).', 0.1),
      num('Standard deviation of Digital Cheese?', f.stdDev(cheese), 'pct', [`\\sqrt{${n2(f.variance(cheese))}} = ${n2(f.stdDev(cheese))}\\%`], 'Square root of the variance.', 0.05),
      num('Variance of Executive Fruit?', f.variance(fruit), 'num', [`\\bar{r} = ${n2(f.mean(fruit))}\\%`, `\\sigma^{2} = ${n2(f.variance(fruit))}`], 'Same method.', 0.1),
      num('Standard deviation of Executive Fruit?', f.stdDev(fruit), 'pct', [`\\sqrt{${n2(f.variance(fruit))}} = ${n2(f.stdDev(fruit))}\\%`], 'Square root of the variance.', 0.05),
      pick('Which is riskier on its own?', ['Digital Cheese', 'Executive Fruit'], 0, 'Its standard deviation is larger.'),
      num('Variance of a 50/50 portfolio (rebalanced monthly)?', f.variance(halfHalf), 'num', [`\\text{Monthly returns: } ${halfHalf.join(',\\ ')}`, `\\sigma_{p}^{2} = ${n2(f.variance(halfHalf))}`], 'Work out each month’s portfolio return, then its variance.', 0.1),
      num('Standard deviation of that portfolio?', f.stdDev(halfHalf), 'pct', [`\\sqrt{${n2(f.variance(halfHalf))}} = ${n2(f.stdDev(halfHalf))}\\%`], 'Square root.', 0.05),
      pick('Is the portfolio variance more or less than half way between the two stocks’ variances?', ['More', 'Less', 'Exactly half way'], 1, 'The stocks don’t move perfectly together, so diversification removes some risk.', [`\\text{Half way} = ${n2((f.variance(cheese) + f.variance(fruit)) / 2)}`]),
    ],
  },
  {
    id: 'hw-7-18', act: 5, ref: 'Chapter 7 · Q18', title: 'Aunt Claudia’s will',
    stem: 'You inherit $50,000 of BP shares, which you must hold for a year, and $50,000 cash that must all go into one other stock below. BP’s standard deviation is 22.8%.',
    table: [['Stock', 'Correlation with BP', 'Standard deviation'], ['BHP Billiton', '0.44', '26.1%'], ['Siemens', '0.40', '22.5%'], ['Nestlé', '0.24', '13.6%'], ['Sony', '0.27', '27.6%'], ['Sanofi', '0.36', '17.5%'], ['Agricultural Bank', '0.27', '25.5%']],
    parts: [
      pick('Which stock gives the safest portfolio?', ['BHP Billiton', 'Siemens', 'Nestlé', 'Sony', 'Sanofi', 'Agricultural Bank'], 2, 'Nestlé combines the lowest standard deviation with the lowest correlation with BP.'),
      num('Standard deviation of that portfolio?', f.portfolioSd(0.5, 22.8, 13.6, 0.24), 'pct', ['\\sigma_{p}^{2} = 0.25(22.8^{2}) + 0.25(13.6^{2}) + 2(0.25)(0.24)(22.8)(13.6)', `\\sigma_{p} = ${n2(f.portfolioSd(0.5, 22.8, 13.6, 0.24))}\\%`], 'Two-asset formula with equal weights.', 0.05),
    ],
  },
  {
    id: 'hw-7-19', act: 5, ref: 'Chapter 7 · Q19', title: 'Hyacinth Macaw’s portfolio',
    stem: '60% in stock I (standard deviation 10%) and 40% in stock J (20%).',
    parts: [1, 0.5, 0].flatMap((rho) => [
      num(`Correlation ${rho}: variance (per cent squared)?`, f.portfolioVariance(0.6, 10, 20, rho), 'num', [`0.6^{2}(100) + 0.4^{2}(400) + 2(0.6)(0.4)(${rho})(10)(20) = ${n2(f.portfolioVariance(0.6, 10, 20, rho))}`], 'Two-asset variance.', 0.1),
      num(`Correlation ${rho}: standard deviation?`, f.portfolioSd(0.6, 10, 20, rho), 'pct', [`\\sqrt{${n2(f.portfolioVariance(0.6, 10, 20, rho))}} = ${n2(f.portfolioSd(0.6, 10, 20, rho))}\\%`], 'Square root.', 0.05),
    ]),
  },
  {
    id: 'hw-7-21', act: 5, ref: 'Chapter 7 · Q21', title: 'Efficient portfolios',
    stem: 'Eight risky portfolios. Five are efficient.',
    table: [['', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], ['Return %', '10', '12.5', '15', '16', '17', '18', '18', '20'], ['Std dev %', '23', '21', '25', '29', '29', '32', '35', '45']],
    parts: [many('Which three are inefficient?', ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], [0, 3, 6], 'B beats A (more return, less risk). E beats D (more return, same risk). F beats G (same return, less risk).')],
  },
  {
    id: 'hw-7-24', act: 5, ref: 'Chapter 7 · Q24', title: 'Mr Scrooge’s shares',
    stem: 'Mr Scrooge holds 60% in share A and 40% in share B. The correlation between them is 0.5.',
    table: [['', 'A', 'B'], ['Expected return', '15%', '20%'], ['Standard deviation', '20%', '22%']],
    parts: [
      num('Expected return of the portfolio?', 17, 'pct', ['0.6(15) + 0.4(20) = 17\\%'], 'Weighted average.'),
      num('Standard deviation at correlation 0.5?', f.portfolioSd(0.6, 20, 22, 0.5), 'pct', [`\\sqrt{${n2(f.portfolioVariance(0.6, 20, 22, 0.5))}} = ${n2(f.portfolioSd(0.6, 20, 22, 0.5))}\\%`], 'Two-asset formula.', 0.05),
      num('At correlation 0?', f.portfolioSd(0.6, 20, 22, 0), 'pct', [`\\sqrt{${n2(f.portfolioVariance(0.6, 20, 22, 0))}} = ${n2(f.portfolioSd(0.6, 20, 22, 0))}\\%`], 'The cross term vanishes.', 0.05),
      num('At correlation −0.5?', f.portfolioSd(0.6, 20, 22, -0.5), 'pct', [`\\sqrt{${n2(f.portfolioVariance(0.6, 20, 22, -0.5))}} = ${n2(f.portfolioSd(0.6, 20, 22, -0.5))}\\%`], 'The cross term is now negative.', 0.05),
      pick('Against holding only A, the portfolio (at 0.5) is…', ['better', 'worse', 'impossible to say'], 0, 'It has a higher expected return (17% v. 15%) and a lower standard deviation (18.08% v. 20%).'),
    ],
  },
  {
    id: 'hw-8-1', act: 5, ref: 'Chapter 8 · Q1', title: 'Betas from two states',
    stem: 'Each stock’s return when the market returns −10% or +10%.',
    table: [['Stock', 'Market −10%', 'Market +10%'], ['A', '−5', '+5'], ['B', '−20', '+20'], ['C', '−8', '+8'], ['D', '+5', '+5'], ['E', '+10', '−10']],
    parts: [0.5, 2, 0.8, 0, -1].map((b, i) => num(`Beta of ${'ABCDE'[i]}?`, b, 'num', [`\\beta = \\frac{\\Delta r_{stock}}{\\Delta r_{market}} = \\frac{${[10, 40, 16, 0, -20][i]}}{20} = ${b}`], 'Change in the stock for each point of change in the market.')),
  },
  {
    id: 'hw-8-2', act: 5, ref: 'Chapter 8 · Q2', title: 'A negative beta',
    stem: 'A stock has a beta of −0.25.',
    parts: [
      num('If the market rises an extra 5%, how does this stock’s return change?', -1.25, 'pct', ['-0.25 \\times 5\\% = -1.25\\%'], 'Beta times the market move.'),
      num('If the market falls an extra 5%?', 1.25, 'pct', ['-0.25 \\times -5\\% = +1.25\\%'], 'It moves against the market.'),
      pick('You hold a diversified $1 million portfolio and receive $20,000. Which gives the safest overall return?', ['Treasury bills (beta 0)', 'Stocks with beta 1', 'The stock with beta −0.25'], 2, 'A negative beta lowers the portfolio’s beta more than bills do, offsetting market swings.'),
      say('Explain your answer.', ['Portfolio beta is the weighted average of the betas.', 'Adding a negative-beta holding pulls the average below what adding a zero-beta asset would.', 'Its own volatility is mostly diversified away, because the holding is small.']),
    ],
  },
  {
    id: 'hw-8-3', act: 5, ref: 'Chapter 8 · Q3', title: 'Portfolio beta',
    stem: 'Equal amounts in ten stocks: five with beta 1.2 and five with beta 1.4.',
    parts: [num('Portfolio beta?', 1.3, 'num', ['0.5(1.2) + 0.5(1.4) = 1.3'], 'A weighted average. Diversification does not shrink beta.')],
  },
  {
    id: 'hw-8-9', act: 5, ref: 'Chapter 8 · Q9', title: 'CAPM',
    stem: 'The Treasury bill rate is 4% and the expected market return 12%. (Part (a) asks for a sketch of the line: expected return against beta, from 4% at beta 0 through 12% at beta 1.)',
    parts: [
      num('Market risk premium?', 8, 'pct', ['12\\% - 4\\% = 8\\%'], 'Market return less the bill rate.'),
      num('Required return at beta 1.5?', 16, 'pct', ['4 + 1.5 \\times 8 = 16\\%'], 'CAPM.'),
      num('Required return at beta 0.8?', 10.4, 'pct', ['4 + 0.8 \\times 8 = 10.4\\%'], 'CAPM.'),
      pick('An investment with beta 0.8 offers 9.8%. Is its NPV positive?', ['Yes', 'No'], 1, '9.8% is less than the 10.4% required.'),
      num('The market expects 11.2% from stock X. What is its beta?', 0.9, 'num', ['\\beta = \\frac{11.2 - 4}{8} = 0.9'], 'CAPM solved for beta.'),
    ],
  },
];
