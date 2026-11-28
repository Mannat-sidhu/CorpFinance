import type { Guide } from './types';

export const GUIDE_4: Record<string, Guide> = {
  payback: {
    question: 'How quickly do we get our money back?',
    story: [
      'Spend €100 and receive €40 a year. After two years you have €80 back. You need €20 of the third year’s €40, which is half a year. Payback is 2.5 years.',
      'It is easy to explain, which is why people like it. But it treats a euro in year 3 like a euro today, and it ignores everything after you have been repaid.',
      'So a project that repays quickly and then stops can beat, on payback, one that makes a fortune later. Use NPV to decide.',
    ],
    spot: ['“How many years to recover the investment?” Keep a running total of cash.'],
    check: { q: 'Cost €100, then €40 a year. Payback?', a: '2.5 years, assuming cash arrives evenly during the year.' },
  },
  arr: {
    question: 'What return do the accounts appear to show?',
    story: [
      'Accountants record profit, which spreads costs over years through depreciation. The accounting rate of return divides average profit by the average value of the investment in the books.',
      'An asset bought for €100 and written down to zero has an average book value of about half its cost, depending on how you average.',
      'Its weaknesses: profit is not cash, timing is ignored, and the figure depends on accounting choices.',
    ],
    spot: ['The question talks about profit and book value rather than cash flows.'],
    check: { q: 'Average profit €10, average book investment €50.', a: '10 ÷ 50 = 20%.' },
  },
  irr: {
    question: 'What rate of return does the project itself earn?',
    story: [
      'Compute NPV at a low rate: probably positive. Raise the rate: future cash is worth less, so NPV falls. At some rate it hits zero. That rate is the internal rate of return.',
      'It is the break-even cost of capital. If your money costs less than the IRR, the project creates value; if it costs more, it destroys value.',
      'You met this already: a bond’s yield to maturity is the IRR of buying the bond.',
      'There is usually no direct formula. Try rates and narrow down.',
    ],
    symbols: [['IRR', 'the discount rate that makes NPV zero'], ['C_{0}', 'initial cash flow, negative']],
    spot: ['“What return does it earn?” or “at what rate would we be indifferent?”'],
    check: { q: 'Pay €100, get €110 in a year. IRR? Accept if the cost of capital is 8%?', a: '10%. Yes, it beats 8%.' },
  },
  'irr-pitfalls': {
    question: 'When does the IRR rule give a wrong or confusing answer?',
    story: [
      'Borrowing-type cash flows (money in first, out later) flip the rule: then a low IRR is good, because it is the cost of that money.',
      'If the signs change more than once, say you pay, receive, then pay to clean up, there can be two IRRs, or none.',
      'IRR is a percentage, so it ignores size: 50% on €10 is worth less than 20% on €10,000. It also assumes one discount rate for all years.',
      'NPV has none of these problems. When in doubt, compute it.',
    ],
    spot: ['Count the sign changes in the cash flows. More than one: be suspicious.'],
    check: { q: 'Flows −, +, −. How many IRRs could there be?', a: 'Up to two, because the sign changes twice.' },
  },
  'incremental-irr': {
    question: 'You can only take one project. How can IRR still help choose?',
    story: [
      'Small project: pay €100, get €150 (50%). Big project: pay €1,000, get €1,300 (30%). The small one has the higher IRR, but at a 10% cost of capital the big one creates far more value.',
      'Ask a better question: is the extra money worth spending? The big one costs €900 more and returns €1,150 more. That extra step earns 27.8%, which beats 10%. So take the big one.',
      'This is the incremental IRR: subtract one project’s cash flows from the other, year by year, and find the IRR of the difference.',
    ],
    spot: ['“Mutually exclusive” projects of different size or timing.'],
    check: { q: 'In the example, which project has the higher NPV at 10%?', a: 'The big one: about €182 against €36.' },
  },
  'incremental-cf': {
    question: 'Which amounts belong in a project’s cash flows?',
    story: [
      'Imagine two worlds: one where the company does the project, one where it does not. Only differences between them belong.',
      'Money already spent is the same in both worlds, so leave it out (a sunk cost). A room you could have rented out earns rent in one world and not the other, so the lost rent goes in (an opportunity cost).',
      'If the new line steals sales from an old one, the lost sales go in. Head office costs that do not change stay out.',
      'Count cash, after tax, when it moves. Leave out interest on loans here: financing is already reflected in the discount rate.',
    ],
    spot: ['Lists mixing past studies, spare space, allocated overheads and lost sales. Ask each: would it change if we said no?'],
    check: { q: '€20,000 market research was paid last month. Include it?', a: 'No. It is spent either way.' },
  },
  'depreciation-tax': {
    question: 'Depreciation is not cash, so why does it matter?',
    story: [
      'You buy a machine for €400 today. The cash leaves today. The accounts, though, charge it as an expense of €100 a year for four years. That charge is depreciation.',
      'No cash moves when it is charged. But tax is calculated on profit, and the charge lowers profit, so you pay less tax. At 25%, €100 of depreciation saves €25 of real cash. That saving is the depreciation tax shield.',
      'So: use depreciation to work out the tax, then do not subtract it as a cash payment.',
    ],
    symbols: [['t', 'tax rate'], ['R', 'revenue'], ['C', 'cash costs'], ['D', 'depreciation'], ['OCF', 'operating cash flow']],
    why: ['OCF = (R − C) × (1 − t) + t × D. The first part is after-tax trading cash; the second is the tax saved.'],
    spot: ['“Straight-line depreciation”, “capital allowances”, “tax rate”.'],
    check: { q: 'Depreciation €100, tax 25%. Cash saved?', a: '€25 a year.' },
  },
  'working-capital': {
    question: 'Why can a growing business run short of cash?',
    story: [
      'Before you sell a coat you must buy cloth and sew it. After you sell it, the shop may pay you weeks later. Meanwhile your cash is locked in stock and unpaid bills. Suppliers giving you time to pay offsets some of this.',
      'Net working capital = stock + money owed to you − money you owe suppliers.',
      'Only changes move cash. If the locked amount rises from €20 to €30, €10 more cash is tied up: a cash outflow. When the project ends, stock is sold and bills are collected, so the cash comes back: an inflow.',
    ],
    spot: ['Inventory, receivables, payables, or “working capital equals x% of sales”.'],
    check: { q: 'Working capital goes from €20 to €30. Effect on cash flow?', a: '−€10.' },
  },
  salvage: {
    question: 'What do we keep when we sell the old equipment?',
    story: [
      'Book value is cost minus the depreciation charged so far. If you sell for more than that, the accounts show a gain, and the gain is taxed.',
      'Sell for €50 something with book value €30: gain €20, tax at 25% is €5, you keep €45.',
      'Sell below book value and you have a loss, which usually saves tax, so you keep more than the sale price.',
    ],
    symbols: [['S', 'sale price'], ['BV', 'book value'], ['t', 'tax rate']],
    why: ['Tax applies only to the gain S − BV, not to the whole price.'],
    spot: ['“The equipment can be sold for €x at the end”. Find its book value first.'],
    check: { q: 'Fully depreciated asset sold for €40, tax 25%.', a: 'Book value 0, so tax €10 and you keep €30.' },
  },
  'profitability-index': {
    question: 'Money is limited. Which good projects get it?',
    story: [
      'Normally you accept every positive NPV project. But with a fixed budget you may not afford them all. Now each euro spent should work as hard as possible.',
      'The profitability index is NPV earned per euro invested. Rank from highest, and fund down the list until the money runs out.',
      'If projects cannot be split, check combinations: sometimes two mid-ranked ones fill the budget better than the top one alone. The goal is the largest total NPV.',
    ],
    symbols: [['PI', 'NPV ÷ initial investment']],
    spot: ['“Budget of €x”, “capital is rationed”.'],
    check: { q: 'Invest €100 for NPV €30, or €200 for NPV €50. Which has the higher index?', a: 'The first: 0.30 against 0.25.' },
  },
};
