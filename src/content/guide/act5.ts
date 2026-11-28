import type { Guide } from './types';

export const GUIDE_5: Record<string, Guide> = {
  returns: {
    question: 'How well did an investment do?',
    story: [
      'You pay €50 for a share. A year later it pays €1 and is worth €54. You are €5 better off on €50, a 10% return.',
      'It has two sources: the price rise (€4, the capital gain, 8%) and the cash paid (€1, the dividend yield, 2%).',
      'Always divide by what you started with. For purchasing power, convert to a real return by dividing by (1 + inflation).',
    ],
    symbols: [['P_{0}', 'price at the start'], ['P_{1}', 'price at the end'], ['D', 'dividend received']],
    why: ['Return = money gained ÷ money put in.'],
    spot: ['A start price, an end price and perhaps a dividend.'],
    check: { q: 'Buy at €50, sell at €45, dividend €1. Return?', a: '(45 − 50 + 1) ÷ 50 = −8%.' },
  },
  'risk-premium': {
    question: 'Why would anyone hold something that might lose money?',
    story: [
      'Short government bills are about as safe as it gets, and pay little. Shares swing widely. Nobody would accept the swings for the same reward.',
      'So risky investments must offer more on average. The extra over the safe rate is the risk premium.',
      '“On average” is the key. In a single bad year the premium can be negative. It is the expectation, and the long-run record, that is positive.',
    ],
    symbols: [['R_{risky}', 'return on the risky investment'], ['R_{f}', 'risk-free return, usually on treasury bills']],
    spot: ['“Excess return”, “premium over bills”.'],
    check: { q: 'Shares 11%, bills 3%. Premium?', a: '8 percentage points.' },
  },
  'spread-risk': {
    question: 'How do you put a number on risk?',
    story: [
      'Two shares both average 4%. One returns 5% then 3%. The other returns 30% then −22%. Same average, very different experience. Risk here means how far returns stray from their average.',
      'Step 1: find the average (expected return). With probabilities, multiply each return by its chance and add. With past data, add and divide by the number of years.',
      'Step 2: find each gap: return minus average. Step 3: square each gap, so misses above and below do not cancel and big misses count more. Step 4: average the squares, using probabilities or 1/n. That is the variance.',
      'Step 5: take the square root. The result is the standard deviation, in the same units as the returns, so it is easier to read.',
    ],
    symbols: [['E[R]', 'expected return'], ['P(R_{i})', 'probability of outcome i'], ['\\bar{R}', 'average of past returns'], ['n', 'number of past observations'], ['\\sigma^{2}', 'variance'], ['\\sigma', 'standard deviation']],
    why: ['The plain gaps always add to zero, so they cannot measure spread. Squaring fixes that.'],
    spot: ['Probabilities given: use the weighted version. A list of past years: use the 1/n version.'],
    check: { q: 'Past returns 10% and −2%. Mean, variance, standard deviation?', a: 'Mean 4. Gaps +6 and −6. Variance (36 + 36) ÷ 2 = 36. Standard deviation 6%.' },
  },
  covariance: {
    question: 'Do two investments move together?',
    story: [
      'An umbrella seller and a sunglasses seller have good years at opposite times. Two umbrella sellers have good years together. This matters when you hold both.',
      'For each year, take each share’s gap from its own average and multiply the two gaps. Both above or both below gives a positive product; one above and one below gives a negative one. The average product is the covariance.',
      'Covariance has awkward units. Divide it by both standard deviations to get the correlation, always between −1 and +1. +1: perfectly in step. 0: no linear link. −1: perfectly opposite.',
    ],
    symbols: [['R_{A}, R_{B}', 'returns on the two shares'], ['\\rho_{AB}', 'correlation'], ['\\sigma_{A}, \\sigma_{B}', 'their standard deviations']],
    why: ['Multiplying gaps rewards agreement in direction and penalises disagreement.'],
    spot: ['Two return series side by side, or a correlation given for a portfolio.'],
    check: { q: 'A returns 10 then −2; B returns 7 then 1. Covariance and correlation?', a: 'Gaps (6, 3) and (−6, −3). Covariance 18. Standard deviations 6 and 3, so correlation 1.' },
  },
  'portfolio-risk': {
    question: 'What happens to risk when you mix two investments?',
    story: [
      'The portfolio’s expected return is a simple weighted average. Half in a 6% share and half in a 10% share gives 8%.',
      'Risk is different. When one share is down while the other is up, the swings partly cancel, so the mix wobbles less than the average of the two.',
      'The variance formula has three parts: the first share’s own risk, the second’s own risk, and a cross term for how they move together. The cross term appears twice (A with B and B with A), hence the 2.',
      'Lower correlation means a smaller cross term and less risk. Only at correlation +1 is the risk a plain weighted average. Take the square root at the end for the standard deviation.',
    ],
    symbols: [['w_{1}, w_{2}', 'fractions of your money in each, adding to 1'], ['\\sigma_{1}, \\sigma_{2}', 'standard deviations'], ['\\rho_{12}', 'correlation between them']],
    why: ['It is the expansion of a squared sum, like (a + b)² = a² + b² + 2ab, with correlation scaling the last part.'],
    spot: ['Two assets, weights, standard deviations and a correlation or covariance. With covariance given, the cross term is 2 w₁ w₂ × covariance.'],
    check: { q: 'Half and half, each with standard deviation 10%, correlation 0.', a: 'Variance 25 + 25 = 50, standard deviation 7.07%: less risky than either alone.' },
  },
  diversification: {
    question: 'Can you get rid of risk by holding many shares?',
    story: [
      'A single label can be hit by its own bad luck: a fire, a failed collection. Hold many unrelated firms and one firm’s bad luck is offset by another’s good luck. This specific risk shrinks towards nothing.',
      'Some events hit nearly everyone: recessions, interest rates, energy prices. Holding more shares does not help. This is market (systematic) risk.',
      'Adding shares cuts risk quickly at first, then less and less, levelling off at market risk. Because specific risk can be removed for free, the market pays no premium for bearing it.',
    ],
    spot: ['Decide whether an event affects one firm (specific) or the whole economy (market).'],
    check: { q: 'A chief designer resigns; the central bank raises rates. Which is market risk?', a: 'The rate rise. The resignation is specific to one firm.' },
  },
  beta: {
    question: 'How much market risk does one share carry?',
    story: [
      'Since specific risk can be diversified away, what matters is how strongly a share reacts to the whole market.',
      'Beta measures that. Beta 1.5: when the market moves 10%, the share tends to move 15% the same way. Beta 0.5: about 5%. Beta 0: no link, on average. A negative beta moves against the market.',
      'To compute it, divide the share’s covariance with the market by the market’s variance. Dividing rescales so the market’s own beta is exactly 1.',
      'A portfolio’s beta is the weighted average of its shares’ betas.',
    ],
    symbols: [['R_{i}', 'return on share i'], ['R_{m}', 'return on the market'], ['\\beta_{i}', 'sensitivity of share i to the market']],
    why: ['It is the slope of the line you would fit with market returns across and share returns up.'],
    spot: ['“Sensitivity to the market”, or covariance with the market and market variance given.'],
    check: { q: 'Covariance with the market 0.03, market variance 0.02.', a: 'Beta = 1.5.' },
  },
  capm: {
    question: 'What return should investors require on a share?',
    story: [
      'Chapters I to IV used a rate r as if it were handed to you. Here is where it can come from.',
      'Start with the safe rate: payment for waiting. Add payment for risk: the market’s premium over the safe rate, scaled by the share’s beta.',
      'With a safe rate of 3%, a market premium of 6% and beta 0.8: 3 + 0.8 × 6 = 7.8%. That is the discount rate for cash flows of that risk.',
      'If a share is expected to earn more than this, it is a bargain; less, and it is dear.',
    ],
    symbols: [['E[R_{i}]', 'required return on share i'], ['R_{f}', 'risk-free rate'], ['R_{m} - R_{f}', 'market risk premium'], ['\\beta_{i}', 'beta']],
    why: ['Beta 0 earns the safe rate; beta 1 earns the market return. Everything else lies on the straight line through those two points.'],
    spot: ['Beta, a risk-free rate and a market return or premium. Check which you were given: if “premium”, do not subtract the safe rate again.'],
    check: { q: 'Safe rate 3%, market return 9%, beta 2.', a: '3 + 2 × (9 − 3) = 15%.' },
  },
  'capital-allocation': {
    question: 'How much should go into the market, and how much stay safe?',
    story: [
      'Split money between a safe asset and the market portfolio. The safe asset does not move, so all the risk comes from the market share.',
      'Put 60% in a market with standard deviation 20% and your risk is 12%. Your expected return is the safe rate plus 60% of the premium.',
      'So choose the weight from your target: target risk ÷ market risk, or (target return − safe rate) ÷ premium.',
      'A weight above 100% means borrowing at the safe rate to invest more.',
    ],
    symbols: [['w_{m}', 'fraction in the market'], ['\\sigma_{target}', 'the risk you want'], ['\\sigma_{m}', 'market standard deviation'], ['R_{target}', 'the return you want']],
    why: ['Both risk and extra return rise in a straight line with the market weight.'],
    spot: ['“An investor wants a standard deviation of x% (or a return of y%) using the market and treasury bills.”'],
    check: { q: 'Target risk 12%, market risk 20%.', a: '60% in the market, 40% safe.' },
  },
  'market-efficiency': {
    question: 'Can you reliably beat the market?',
    story: [
      'If a share were obviously cheap, people would rush to buy it and the price would rise until it was not. Competition pushes information into prices quickly.',
      'An efficient market is one where prices already reflect the available information. There are three strengths: weak (past prices are in the price), semi-strong (all public information is), strong (even private information is).',
      'It does not mean prices never change or are never wrong. New information arrives unpredictably, so price changes are hard to predict.',
    ],
    spot: ['Match the information used to the form: price charts (weak), published reports and news (semi-strong), inside knowledge (strong).'],
    check: { q: 'Someone profits regularly from studying published accounts. Which form is contradicted?', a: 'Semi-strong, and therefore strong too. Weak form is not contradicted by this.' },
  },
};
