// The few things every later idea leans on.
export interface PrimerSection {
  title: string;
  text: string[];
  tex?: string[];
}

export const PRIMER: PrimerSection[] = [
  {
    title: 'The one idea behind everything',
    text: [
      'Almost every question in this course is the same question: what are some future payments worth today?',
      'A bond is future payments. A share is future payments. A new boutique is a payment out now and payments back later. So you learn one skill, moving money through time, and then apply it to different things.',
      'Chapter I teaches the skill. Chapter II uses it on loans to companies and governments (bonds). Chapter III uses it on ownership (shares). Chapter IV uses it to decide which projects to take. Chapter V asks where the interest rate comes from: it depends on risk.',
    ],
  },
  {
    title: 'Percentages as decimals',
    text: ['A percentage is a number out of 100. In any formula, write it as a decimal: divide by 100. So 8% is 0.08, 0.5% is 0.005 and 120% is 1.2.', 'Adding 8% to something is the same as multiplying it by 1.08. Taking 8% growth back off means dividing by 1.08, not subtracting 8%.'],
    tex: ['200 \\times 1.08 = 216', '216 \\div 1.08 = 200'],
  },
  {
    title: 'The small raised number',
    text: ['A raised number says how many times to multiply. 1.08 with a raised 3 means 1.08 × 1.08 × 1.08. On a calculator use the power key (often ^ or yˣ).', 'It appears whenever money stays invested for several periods, because each period grows the last period’s total.'],
    tex: ['1.08^{3} = 1.08 \\times 1.08 \\times 1.08 = 1.2597'],
  },
  {
    title: 'Letters you will see everywhere',
    text: ['C is a cash payment. r is the interest rate, or required return, per period. T is the number of periods. g is a growth rate. PV is present value (worth today) and FV is future value (worth later).', 'A small low number names which one: C₁ is the payment at the end of period 1, C₃ at the end of period 3. It is a label, not a calculation.'],
  },
  {
    title: 'The big Σ',
    text: ['Σ means “work out the thing after me for each case, then add the results”. The letter i is just a counter: first case, second case, up to the n-th.', 'So the sum of probability × return over three outcomes is three multiplications and two additions.'],
    tex: ['\\sum_{i=1}^{3} p_{i}R_{i} = p_{1}R_{1} + p_{2}R_{2} + p_{3}R_{3}'],
  },
  {
    title: 'How to attack any question',
    text: ['One: draw a line with year 0 (today), 1, 2, 3 and so on. Two: write each payment above its year, with a minus sign if you pay it. Three: decide on which date you want the value. Four: pick the formula that matches the pattern. Five: ask whether the answer is sensible.', 'A quick sense check: money received later is worth less today, so with a positive rate a present value is smaller than the plain total of the payments.'],
  },
];
