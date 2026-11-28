import type { Guide } from './types';

export const GUIDE_3: Record<string, Guide> = {
  'stock-basics': {
    question: 'What do you own when you own a share?',
    story: [
      'Split a company into 1,000 equal pieces. Own 10 and you own 1% of it: 1% of what is left after everyone else has been paid, and 1% of the votes.',
      'You can gain two ways: the company pays you cash (a dividend), or someone pays you more for your share than you did (a capital gain). Neither is promised, which makes shares riskier than bonds.',
      'The worst case is losing what you paid. The company’s debts cannot be collected from you: limited liability.',
      'Money reaches the company only when it sells new shares (primary market). Investors trading among themselves (secondary market) sets the price but sends the company nothing.',
    ],
    spot: ['Compare with debt: debt is promised and paid first; equity is whatever remains.'],
    check: { q: 'You buy a share from another investor. Who receives your money?', a: 'The seller. The company receives nothing.' },
  },
  ddm: {
    question: 'What is a share worth?',
    story: [
      'Same rule as everything else: the present value of the cash it will give you.',
      'Hold it one year and you get a dividend and then sell. So today’s value is both of those, discounted one year.',
      'But what will the buyer pay next year? The value of next year’s dividend plus what they can sell for. Keep substituting and the sale price disappears into the distance. What is left is every future dividend, discounted.',
      'So even a buyer who only cares about the price is relying on dividends: later buyers pay for them.',
    ],
    symbols: [['P_{0}', 'price today'], ['D_{1}', 'dividend at the end of year 1'], ['P_{1}', 'price at the end of year 1'], ['r', 'return investors require']],
    why: ['It is present value applied to dividends. Rearranged, it says r = (D₁ + P₁ − P₀) ÷ P₀: dividend yield plus capital gain.'],
    spot: ['A dividend and a future price are given, and you want today’s price or the expected return.'],
    check: { q: 'Dividend €2 and price €50 expected in one year, r = 10%. Price today?', a: '52 ÷ 1.1 = €47.27.' },
  },
  gordon: {
    question: 'What if dividends grow steadily for ever?',
    story: [
      'Forecasting every dividend one by one is impossible. A simple assumption helps: they grow at the same rate each year.',
      'Then the dividends are a growing perpetuity, which you met in Chapter I. The price is next year’s dividend ÷ (r − g).',
      'Rearrange it and you learn what investors expect to earn: r = D₁ ÷ P₀ + g. The first part is the dividend yield, the second the growth in value.',
      'The model suits steady, mature firms. It fails if growth is as high as r, or if growth is about to change.',
    ],
    symbols: [['D_{1}', 'next year’s dividend, D₀ × (1 + g)'], ['r', 'required return'], ['g', 'constant dividend growth']],
    why: ['It is the growing perpetuity with dividends as the payments.'],
    spot: ['“Dividends are expected to grow at x% indefinitely”. “Just paid” means you were given D₀.'],
    check: { q: 'Just paid €2, growth 4%, r = 9%.', a: 'D₁ = 2.08. Price = 2.08 ÷ 0.05 = €41.60.' },
  },
  'payout-plowback': {
    question: 'Where does dividend growth come from?',
    story: [
      'A company earns profit. Each euro is either paid out as a dividend or kept to invest. The fraction paid is the payout ratio; the fraction kept is the plowback (or retention) ratio. They add to 1.',
      'Kept money buys more real assets, and they earn too. The return earned on owners’ money in the business is the return on equity, ROE.',
      'Keep 75% of profit and earn 12% on it: next year’s profit is higher by 0.75 × 12% = 9%. So the business can grow 9% without raising new money.',
    ],
    symbols: [['ROE', 'earnings ÷ owners’ book equity'], ['b', 'plowback ratio'], ['DPS', 'dividend per share'], ['EPS', 'earnings per share']],
    why: ['Growth = how much you reinvest × how well the reinvestment earns.'],
    spot: ['ROE and a payout or plowback ratio are given, and you need g for the dividend model.'],
    check: { q: 'ROE 12%, payout 25%. Growth?', a: 'Plowback 75%, so g = 0.75 × 12% = 9%.' },
  },
  pvgo: {
    question: 'How much of a share price is paying for future opportunities?',
    story: [
      'Imagine the firm stops growing: it pays out all earnings, the same every year. That is a level perpetuity worth EPS ÷ r.',
      'If the market pays more than that, the extra is for projects the firm has not yet made. That extra is the present value of growth opportunities.',
      'Growth only helps if new projects earn more than r. Earning exactly r adds size but no value; earning less than r destroys value even as profits rise.',
    ],
    symbols: [['P_{0}', 'share price'], ['EPS_{1} / r', 'value if there were no growth'], ['PVGO', 'value of growth']],
    why: ['Price = no-growth value + growth value. So PVGO = price − EPS₁ ÷ r.'],
    spot: ['“What fraction of the price reflects growth?”'],
    check: { q: 'Price €60, next year’s EPS €4, r = 10%.', a: 'No-growth value €40, so PVGO = €20, a third of the price.' },
  },
  'multi-stage': {
    question: 'What if a company grows fast now and slowly later?',
    story: [
      'A young label might grow quickly for a few years, then settle. One growth rate cannot describe both.',
      'So cut the timeline where growth changes. Value the early dividends (one by one, or as a growing annuity). Then, standing at the cut, value everything afterwards with a perpetuity formula. That lump is the horizon value.',
      'The horizon value sits at the cut-off year, so discount it back to today like any single payment. Add the two parts.',
      'Watch the index: a perpetuity whose first payment is in year N + 1 gives a value at year N.',
    ],
    symbols: [['N', 'last year of the first stage'], ['D_{N}', 'dividend in year N'], ['D_{N} / r', 'horizon value at year N when dividends stay flat afterwards']],
    why: ['It is two earlier tools joined: early payments, plus a later perpetuity moved back to today. If later dividends still grow at g₂, the horizon value is D_{N+1} ÷ (r − g₂).'],
    spot: ['“Grows at x% for N years, then y% for ever”.'],
    check: { q: 'Dividends grow fast to year 3, then steadily. Where does D₄ ÷ (r − g) sit on the timeline?', a: 'At year 3, so divide it by (1 + r)³.' },
  },
};
