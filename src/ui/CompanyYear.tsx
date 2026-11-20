// A year at Atelier Noor: one company file, five questions that each use what the last one found, then a
// "what else moves?" sort. The panel beside the questions fills in as figures are worked out.
import { useMemo, useState } from 'react';
import { PROBLEMS } from '../content';
import { SHOCKS, companyFor, moved, type Company, type Figure, type FigureId } from '../engine/company';
import { newSeed } from '../engine/rng';
import { RoundRunner, type RoundResult } from './Rounds';
import { useGame } from './store';

const fmtFigure = (f: Figure) =>
  f.unit === 'pct' ? `${f.value.toFixed(2)}%` : f.unit === 'years' ? `${f.value.toFixed(2)} years` : `€${f.value.toLocaleString('en-GB', { maximumFractionDigits: f.unit === 'eur2' ? 2 : 0 })}`;

interface Step {
  title: string;
  problem: string;
  params: (c: Company) => unknown;
  /** Figures this question works out. */
  makes: FigureId[];
  say: (c: Company) => string;
}

const STEPS: Step[] = [
  {
    title: 'The bank',
    problem: 'loan-payment',
    makes: ['kd', 'payment'],
    params: (c) => ({ P: c.inputs.loan, r: c.figures.kd.value, T: c.inputs.loanYears, error: 0, ctx: 'flagship' }),
    say: (c) =>
      `The expansion needs funding. The bank will lend €${c.inputs.loan.toLocaleString('en-GB')} at ${c.figures.kd.value.toFixed(1)}%: the risk-free rate (${c.inputs.rf}%) plus its spread. That rate will matter again.`,
  },
  {
    title: 'The bond',
    problem: 'house-bond',
    makes: ['bond'],
    params: (c) => ({ face: 1000, coupon: c.inputs.coupon, years: 10, y: c.figures.kd.value }),
    say: (c) => `The atelier’s old bond pays a ${c.inputs.coupon}% coupon. Borrowing now costs ${c.figures.kd.value.toFixed(1)}%, the rate you just met. Where does the bond sell?`,
  },
  {
    title: 'What shareholders want',
    problem: 'required-return',
    makes: ['ke'],
    params: (c) => ({ rf: c.inputs.rf, rm: c.inputs.rf + c.inputs.premium, beta: c.inputs.beta, expected: Math.round(c.figures.irr.value * 10) / 10 }),
    say: (c) => `Shareholders can have the same ${c.inputs.rf}% risk-free rate elsewhere. The expansion promises ${c.figures.irr.value.toFixed(1)}%. What do the atelier’s shareholders require?`,
  },
  {
    title: 'The share',
    problem: 'gordon-d0',
    makes: ['price', 'equity'],
    params: (c) => ({ D: c.inputs.D1, g: c.inputs.g, r: c.figures.ke.value, basis: 'next', market: Math.round(c.figures.price.value * 1.08), name: 'Atelier Noor' }),
    say: (c) => `Use the return you just found as the share’s required return. Next year’s dividend is €${c.inputs.D1.toFixed(2)}, growing ${c.inputs.g}% a year.`,
  },
  {
    title: 'The expansion',
    problem: 'project-npv',
    makes: ['wacc', 'npv', 'irr', 'payback'],
    params: (c) => ({ name: 'The expansion', flows: [-c.inputs.cost, ...c.inputs.flows], r: c.hurdle, who: 'theo' }),
    say: (c) =>
      `Debt is €${c.inputs.loan.toLocaleString('en-GB')} and equity is worth €${Math.round(c.figures.equity.value).toLocaleString('en-GB')}. Weighted, with tax on the interest, the cost of capital comes to ${c.hurdle}%. Is the expansion worth doing?`,
  },
];

export function CompanyPanel({ company, known, fresh }: { company: Company; known: Set<FigureId>; fresh?: Set<FigureId> }) {
  const all = Object.values(company.figures);
  return (
    <aside className="company-panel" aria-label="Atelier Noor’s file">
      <details open={typeof window === 'undefined' || window.innerWidth > 860}>
        <summary className="eyebrow">
          Atelier Noor’s file · {all.filter((f) => known.has(f.id)).length} of {all.length} worked out
        </summary>
        <ul>
          {all.map((f) => {
            const shown = known.has(f.id);
            return (
              <li key={f.id} className={`${shown ? 'known' : 'unknown'}${fresh?.has(f.id) ? ' fresh' : ''}`} style={{ ['--ch' as string]: `var(--c${f.chapter})` }}>
                <div className="cf-row">
                  <span className="cf-dot" />
                  <span className="cf-label">{f.label}</span>
                  <span className="cf-value num-tab">{shown ? fmtFigure(f) : '…'}</span>
                </div>
                {shown && f.from.length > 0 && <div className="cf-link">↳ from {f.from.map((k) => company.figures[k].label.toLowerCase()).join(' and ')}</div>}
              </li>
            );
          })}
        </ul>
      </details>
    </aside>
  );
}

export function CompanyYear() {
  const { go, back, recordWork } = useGame();
  const [seed, setSeed] = useState(newSeed);
  const company = useMemo(() => companyFor(seed), [seed]);
  const [i, setI] = useState(-1);
  const [scores, setScores] = useState<{ score: number; max: number }[]>([]);
  const [shock] = useState(() => SHOCKS[Math.floor(Math.random() * SHOCKS.length)]);
  const [picked, setPicked] = useState<Set<FigureId>>(new Set());
  const [checked, setChecked] = useState(false);

  const known = new Set<FigureId>(STEPS.slice(0, Math.max(0, i)).flatMap((s) => s.makes));
  const fresh = new Set<FigureId>(i > 0 ? STEPS[i - 1].makes : []);
  const finished = i >= STEPS.length;
  const everything = finished ? new Set<FigureId>(Object.keys(company.figures) as FigureId[]) : known;
  const again = () => {
    setSeed(newSeed());
    setI(-1);
    setScores([]);
    setPicked(new Set());
    setChecked(false);
    window.scrollTo({ top: 0 });
  };

  if (i < 0)
    return (
      <div className="play-main narrow">
        <header className="session-head">
          <div className="eyebrow">A year at the atelier</div>
          <h1>One company, five chapters</h1>
        </header>
        <section className="panel">
          <p style={{ marginTop: 0 }}>
            Every figure in this year comes from one file about Atelier Noor. The bank’s rate prices the bond; the market’s rate sets what shareholders require; that decides the share; and together
            they set the cost of capital the expansion has to beat.
          </p>
          <ul className="paper-rules">
            <li>Five questions, each using something the last one found. The file beside them fills in as you go.</li>
            <li>At the end: a shock hits, and you say which figures move.</li>
            <li>A new year means a fresh company: new rates, new dividend, new project.</li>
          </ul>
          <div className="scene-controls">
            <button type="button" className="btn ghost" onClick={back}>
              ← Back
            </button>
            <span />
            <button type="button" className="btn" autoFocus onClick={() => setI(0)}>
              Start the year
            </button>
          </div>
        </section>
      </div>
    );

  if (finished) {
    const truth = new Set(moved(company.inputs, shock));
    const right = (Object.keys(company.figures) as FigureId[]).filter((k) => picked.has(k) === truth.has(k)).length;
    const total = Object.keys(company.figures).length;
    const score = scores.reduce((s, x) => s + x.score, 0);
    const max = scores.reduce((s, x) => s + x.max, 0);
    return (
      <div className="play-main wide company-layout">
        <div>
          <header className="session-head">
            <div className="eyebrow">A year at the atelier</div>
            <h1>What else moves?</h1>
          </header>
          <section className="panel">
            <p style={{ marginTop: 0 }}>
              <strong>{shock.label}.</strong> Tick every figure in the file that changes. Leave the rest.
            </p>
            <div className="move-grid">
              {Object.values(company.figures).map((f) => {
                const isOn = picked.has(f.id);
                const ok = checked && isOn === truth.has(f.id);
                return (
                  <label key={f.id} className={`move-opt${isOn ? ' on' : ''}${checked ? (ok ? ' right' : ' wrong') : ''}`} style={{ ['--ch' as string]: `var(--c${f.chapter})` }}>
                    <input type="checkbox" disabled={checked} checked={isOn} onChange={() => setPicked((p) => (p.has(f.id) ? new Set([...p].filter((x) => x !== f.id)) : new Set([...p, f.id])))} />
                    <span>{f.label}</span>
                    {checked && (
                      <span className="move-why">
                        {truth.has(f.id) ? 'Moves: ' : 'Stays: '}
                        {truth.has(f.id) ? f.how : `nothing it depends on has changed`}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            {!checked ? (
              <div className="scene-controls">
                <span />
                <button type="button" className="btn" onClick={() => setChecked(true)}>
                  Check
                </button>
              </div>
            ) : (
              <>
                <div className="big-number" style={{ marginTop: 16 }}>
                  {right}{' '}
                  <span className="muted" style={{ fontSize: 22 }}>
                    / {total} sorted correctly
                  </span>
                </div>
                <p className="muted">
                  Questions this year: {score} / {max}. Anything you slipped on is in your notebook.
                </p>
                <div className="scene-controls">
                  <button type="button" className="btn ghost" onClick={() => go({ name: 'map' })}>
                    Back to the map
                  </button>
                  <button type="button" className="btn" onClick={again}>
                    Another year
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
        <CompanyPanel company={company} known={everything} />
      </div>
    );
  }

  const step = STEPS[i];
  const done = (r: RoundResult) => {
    for (const [c, clean] of Object.entries(r.clean)) recordWork(c, clean, false);
    setScores((s) => [...s, { score: r.score, max: r.max }]);
    setI(i + 1);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="play-main wide company-layout">
      <div>
        <header className="session-head">
          <div className="eyebrow">A year at the atelier · {step.title}</div>
          <h1>
            Question {i + 1} of {STEPS.length}
          </h1>
          <div className="progress-dots" aria-hidden>
            {STEPS.map((_, k) => (
              <span key={k} className={k < i ? 'done' : k === i ? 'here' : ''} />
            ))}
          </div>
        </header>
        <RoundRunner
          key={`${seed}-${i}`}
          problem={PROBLEMS[step.problem]}
          params={step.params(company)}
          mode="prompted"
          seed={seed + i}
          intro={<div className="pop-quiz">{step.say(company)}</div>}
          onDone={done}
        />
      </div>
      <CompanyPanel company={company} known={known} fresh={fresh} />
    </div>
  );
}
