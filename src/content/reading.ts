// Extra reading: plain-language theory on topics beyond the five chapters. Nothing here is tested or marked.

export interface Note {
  id: string;
  title: string;
  hook: string;
  sections: { heading: string; text: string[]; formula?: string }[];
}

export const READING: Note[] = [
  {
    id: 'structure',
    title: 'Debt or equity?',
    hook: 'Does the way a house pays for itself change what it is worth?',
    sections: [
      { heading: 'The starting point', text: ['A business owns things that earn cash. Debt and equity are two ways of slicing that cash between the people who funded it.', 'Modigliani and Miller showed that in a world with no taxes, no bankruptcy costs and no information gaps, the slicing doesn’t change the size of the pie. Borrowing more can’t make the atelier worth more.'] },
      { heading: 'Why shareholders still feel it', text: ['Lenders are paid first, so borrowing makes what is left for shareholders swing more. They ask for a higher return to bear that.'], formula: 'r_{E} = r_{A} + \\frac{D}{E}(r_{A} - r_{D})' },
      { heading: 'What breaks the neat result', text: ['Interest is usually deductible, so debt saves tax. That favours borrowing.', 'But heavy borrowing brings the costs of financial distress: legal fees, nervous suppliers, good projects turned down, staff leaving.', 'The trade-off view: borrow until the next euro of tax saved is cancelled by the extra expected cost of distress. The pecking-order view: firms use their own cash first, then debt, and issue shares last, because a share issue can signal that managers think the price is high.'] },
    ],
  },
  {
    id: 'wacc',
    title: 'The cost of capital',
    hook: 'The one rate a typical project has to beat.',
    sections: [
      { heading: 'A weighted average', text: ['A firm funded by both lenders and owners has to satisfy both. Weight each one’s required return by its share of market value. Interest saves tax, so the debt side is taken after tax.'], formula: 'WACC = \\frac{D}{V} r_{D}(1 - T) + \\frac{E}{V} r_{E}' },
      { heading: 'Where the pieces come from', text: ['The cost of debt is today’s borrowing rate, not the coupon on old bonds.', 'The cost of equity often comes from the capital asset pricing model you used in Chapter V.', 'Weights use market values, because that is what investors have at stake now.'] },
      { heading: 'The classic mistake', text: ['The company rate fits projects as risky as the company. A fashion house launching a volatile streetwear line should judge it at a rate that reflects that line’s risk. Using one rate for everything accepts risky projects too easily and turns safe ones away.'] },
    ],
  },
  {
    id: 'valuation',
    title: 'Financing and valuation',
    hook: 'Putting a price on a whole business.',
    sections: [
      { heading: 'Free cash flow', text: ['Value the cash the business can pay out to all its funders after tax and after investing for the future. Forecast it for some years, then put a horizon value on everything after.'], formula: 'PV = \\frac{FCF_{1}}{1+r} + \\frac{FCF_{2}}{(1+r)^{2}} + \\frac{FCF_{H} + PV_{H}}{(1+r)^{H}}' },
      { heading: 'Two routes', text: ['Discount free cash flow at the weighted average cost of capital: the tax saving from debt sits inside the rate.', 'Or value the business as if it had no debt, then add the value of financing effects, such as tax saved, separately. This is called adjusted present value and helps when debt changes a lot over time.'] },
      { heading: 'A caution', text: ['The horizon value is often most of the answer. Check that its growth rate is believable: no firm outgrows the economy for ever.'] },
    ],
  },
  {
    id: 'payout',
    title: 'Paying the owners',
    hook: 'Dividends, buybacks and what they tell the market.',
    sections: [
      { heading: 'Two ways to hand back cash', text: ['A dividend pays every shareholder per share. A buyback uses the cash to repurchase shares from those who want to sell.'] },
      { heading: 'In a perfect market', text: ['If investment plans are fixed, payout policy doesn’t change value. A bigger dividend lowers the share price by the same amount, or must be funded by selling new shares. Investors can make their own “dividend” by selling a few shares.'] },
      { heading: 'In the real one', text: ['Managers smooth dividends and hate cutting them, so a rise signals confidence and a cut alarms people.', 'Tax can treat dividends and capital gains differently, which makes some investors prefer one.', 'Paying out spare cash also stops managers wasting it on projects that don’t earn their cost of capital.'] },
    ],
  },
  {
    id: 'mergers',
    title: 'When one house buys another',
    hook: 'A deal is worth doing only if the two are worth more together.',
    sections: [
      { heading: 'The test', text: ['The gain is the value of the combined firm minus the two separate values. The cost is what the buyer pays above the target’s stand-alone value. The deal helps the buyer only if the gain exceeds the cost.'], formula: 'NPV = Gain - Cost,\\quad Gain = PV_{AB} - (PV_{A} + PV_{B})' },
      { heading: 'Better and weaker reasons', text: ['Plausible: economies of scale, owning a supplier or a shop network, combining strengths neither could build alone, replacing poor management.', 'Doubtful: diversifying for its own sake (shareholders can do that cheaply themselves) or lifting earnings per share by accounting arithmetic.'] },
      { heading: 'Who tends to win', text: ['The target’s shareholders usually collect a premium. Bidders often overpay, especially in a contest.', 'Paying in shares shares the risk with the sellers; paying in cash leaves it all with the buyer. Targets may defend themselves, and competition authorities can block a deal.'] },
    ],
  },
];
