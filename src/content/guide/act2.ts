import type { Guide } from './types';

export const GUIDE_2: Record<string, Guide> = {
  'bond-basics': {
    question: 'How does a company borrow from many people at once?',
    story: [
      'One bank may not want to lend the whole amount. So the company slices the loan into many small identical IOUs and sells them. Each slice is a bond.',
      'Suppose a slice says: face value €1,000, coupon 6%, five years. The holder receives €60 each year, and €1,000 at the end of year five. Those promises are printed and never change.',
      'The holder can sell the bond to someone else before the end. The price they get can be more or less than €1,000. So keep three numbers apart: face value (repaid at the end), coupon (yearly interest) and price (what it trades for now).',
    ],
    spot: ['“Par” or “face” is the final repayment. “Coupon rate” sets the yearly payment. “Yield” is what investors require today.'],
    check: { q: 'Face €500, coupon rate 4%, 3 years. List the cash flows to the holder.', a: '€20, €20, then €520.' },
  },
  'bond-price': {
    question: 'What should someone pay for a bond today?',
    story: [
      'A bond is only a set of future payments, so its price is their present value. You already have both tools.',
      'The coupons are equal payments for a fixed number of years: an annuity. The face value is one payment at the end: discount it once. Add the two.',
      'Which rate? The one investors can get today on similar bonds, called the yield. The coupon rate decides what the cash flows are. The yield decides what they are worth. Mixing these up is the most common error.',
    ],
    symbols: [['C', 'coupon in money, = coupon rate × face value'], ['F', 'face value'], ['r', 'yield investors require now'], ['T', 'years left to maturity']],
    why: ['Price = value of the coupon stream + value of the final repayment.'],
    spot: ['“What is the price?” with a coupon, a maturity and a yield.'],
    check: { q: 'Face €100, coupon 5%, 2 years, yield 4%.', a: '5 ÷ 1.04 + 105 ÷ 1.04² = €101.89.' },
  },
  'premium-discount': {
    question: 'Why does one bond sell above its face value and another below?',
    story: [
      'Your bond pays 5%. New bonds like it now pay 4%. Yours is more attractive, so buyers bid its price up until, at that higher price, it also earns only 4%. It sells at a premium.',
      'If new bonds pay 6%, nobody will pay full price for your 5%. The price drops until the buyer earns 6%. It sells at a discount.',
      'If the two rates match, the price equals face value: par. And as maturity approaches the price drifts towards face value, because soon that is all you will receive.',
    ],
    spot: ['Compare coupon rate with yield. Coupon higher: price above par. Coupon lower: price below par. Equal: par.'],
    check: { q: 'Coupon 3%, yield 5%. Above or below par?', a: 'Below. The low coupon is made up for by a cheaper price.' },
  },
  'bond-semiannual': {
    question: 'How do you price a bond that pays twice a year?',
    story: [
      'Treat half a year as your unit of time. Everything must then be counted in half-years.',
      'The yearly coupon is split into two payments. The yearly yield quoted for these bonds is halved to get the rate per half-year. The number of years is doubled to get the number of periods. The face value is not halved: it is repaid once.',
      'A good habit: before calculating, write three lines: payment per period, rate per period, number of periods.',
    ],
    symbols: [['C/2', 'each half-yearly coupon'], ['r/2', 'yield per half-year'], ['2T', 'number of half-years']],
    spot: ['“Paid semi-annually” or “twice a year”.'],
    check: { q: 'Face €100, coupon 6% paid twice a year, 2 years, yield 4%. The three lines?', a: 'Payment €3, rate 2%, 4 periods.' },
  },
  'price-yield': {
    question: 'Interest rates rose. Why did my bond lose value?',
    story: [
      'The bond’s payments are fixed. If rates rise, those fixed payments are discounted more heavily, so they are worth less today.',
      'Think of it as competition: your old bond must now compete with new ones paying more. The only thing that can adjust is its price.',
      'A long bond moves more than a short one. A payment 20 years away is discounted 20 times, so a change in the rate hits it 20 times over.',
      'This is interest rate risk: even a government bond that is certain to pay can lose value before maturity.',
    ],
    spot: ['“What happens to the price if yields change?” Yields up means price down. The longer the maturity, the larger the move.'],
    check: { q: 'Rates fall. Which gains more: a 2-year or a 20-year bond?', a: 'The 20-year bond.' },
  },
  ytm: {
    question: 'Given the price, what return does the buyer actually get?',
    story: [
      'This is bond pricing run backwards. Before, you knew the rate and found the price. Now you see the price and want the rate that produces it.',
      'The yield to maturity is the one rate at which the present value of the payments equals the price. It assumes you hold to the end and every payment arrives.',
      'With many years there is no tidy rearrangement. Try a rate, compute the price, and adjust: if your computed price is too high, your rate is too low. A financial calculator does this search for you.',
    ],
    symbols: [['P', 'market price today'], ['r', 'the yield you are solving for']],
    spot: ['“The bond trades at €x. What is its yield?” Sense check against par: below par means yield above the coupon rate.'],
    check: { q: 'One year left. Price €95, then you receive €105. Yield?', a: '105 ÷ 95 − 1 = 10.53%.' },
  },
  'credit-risk': {
    question: 'Why do some borrowers have to promise a higher return?',
    story: [
      'A government borrowing in its own currency is very likely to pay. A struggling shop chain might not. Failing to pay what was promised is default.',
      'Lenders protect themselves by paying less for the risky bond. A lower price for the same promised payments means a higher promised yield.',
      'The gap between that yield and the yield on a safe bond of the same length is the default premium, or spread. Rating agencies grade borrowers to signal the risk: BBB and above is investment grade, below is high-yield or junk.',
      'The promised yield is not the expected one. If default happens, you receive less.',
    ],
    spot: ['Words such as rating, default, spread, investment grade.'],
    check: { q: 'Two 5-year bonds yield 3% (government) and 7% (company). What is the 4% gap?', a: 'The default premium investors require for the company’s risk (and its harder resale).' },
  },
  'real-nominal': {
    question: 'My money grew. Can I actually buy more with it?',
    story: [
      'You have €100 and a coat costs €100, so you can buy one coat. After a year at 8% you have €108. If the coat now costs €103, you can buy 108 ÷ 103 = 1.0485 coats.',
      'The 8% is the nominal rate: growth in euros. The 3% is inflation: growth in prices. The 4.85% is the real rate: growth in what you can buy.',
      'You divide because both effects are multipliers. Subtracting (8 − 3 = 5) is a rough shortcut that gets worse as inflation rises.',
      'Stay consistent: discount nominal cash flows at a nominal rate, and real cash flows at a real rate.',
    ],
    symbols: [['r_{nominal}', 'growth in money'], ['inflation', 'growth in prices'], ['r_{real}', 'growth in purchasing power']],
    why: ['Money grows by (1 + nominal), prices by (1 + inflation). What you can buy is the first divided by the second.'],
    spot: ['Any mention of inflation or purchasing power.'],
    check: { q: 'Nominal 8%, inflation 3%. Real rate?', a: '1.08 ÷ 1.03 − 1 = 4.85%.' },
  },
};
