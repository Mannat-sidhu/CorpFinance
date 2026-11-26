// The question bank: assigned problems and a mixed bag. Type or pick an answer; a miss opens the working.
import { useState } from 'react';
import { ACTS } from '../content';
import { HOMEWORK } from '../content/homework';
import { MIXED_BAG } from '../content/mixed-bag';
import { manyOk, numOk, parseAnswer, type Drill, type DrillPart } from '../engine/drills';
import { useGame } from './store';
import { Tex } from './Tex';

export type LibraryTab = 'homework' | 'mixed';

const LEVELS = ['', 'Warm-up', 'Solid', 'Exam standard', 'Brutal'];
const unitLabel = { eur: '€ / $', pct: '%', num: '', years: 'years' } as const;
const show = (p: Extract<DrillPart, { kind: 'num' }>) => {
  const dp = Math.abs(p.answer) >= 1000 ? 2 : Math.abs(p.answer) >= 1 ? 2 : 4;
  const n = p.answer.toLocaleString('en-GB', { maximumFractionDigits: dp });
  return p.unit === 'pct' ? `${n}%` : p.unit === 'years' ? `${n} years` : n;
};

function Working({ work, why }: { work?: string[]; why: string }) {
  return (
    <>
      {work && work.length > 0 && (
        <div className="working">
          {work.map((w) => (
            <div className="line" key={w}>
              <Tex>{w}</Tex>
            </div>
          ))}
        </div>
      )}
      <p className="drill-why">{why}</p>
    </>
  );
}

function Part({ part, label, onMarked }: { part: DrillPart; label: string; onMarked: (ok: boolean) => void }) {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [bad, setBad] = useState(false);
  const mark = (ok: boolean) => {
    setResult(ok);
    onMarked(ok);
  };
  const done = result !== null;
  return (
    <section className={`drill-part${done ? (result ? ' right' : ' wrong') : ''}`}>
      <p className="drill-ask">
        <strong>{label}</strong> {part.ask}
      </p>
      {part.kind === 'num' && (
        <form
          className="drill-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (done) return;
            const given = parseAnswer(text);
            if (given === null) return setBad(true);
            setBad(false);
            mark(numOk(part, given));
          }}
        >
          <input className="text-input" inputMode="text" autoComplete="off" aria-label={part.ask} placeholder={unitLabel[part.unit] || 'number'} value={text} disabled={done} onChange={(e) => setText(e.target.value)} />
          {!done && (
            <>
              <button type="submit" className="btn">
                Check
              </button>
              <button type="button" className="link" onClick={() => mark(false)}>
                Show me
              </button>
            </>
          )}
          {bad && !done && <span className="muted">Type just a number.</span>}
        </form>
      )}
      {part.kind === 'pick' && (
        <div className="drill-options">
          {part.options.map((o, i) => (
            <button
              type="button"
              key={o}
              disabled={done}
              className={`drill-opt${chosen.includes(i) ? ' on' : ''}${done && i === part.answer ? ' key' : ''}`}
              onClick={() => {
                setChosen([i]);
                mark(i === part.answer);
              }}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {part.kind === 'many' && (
        <div className="drill-options">
          {part.options.map((o, i) => (
            <button
              type="button"
              key={o}
              disabled={done}
              aria-pressed={chosen.includes(i)}
              className={`drill-opt${chosen.includes(i) ? ' on' : ''}${done && part.answers.includes(i) ? ' key' : ''}`}
              onClick={() => setChosen((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))}
            >
              {o}
            </button>
          ))}
          {!done && (
            <button type="button" className="btn" disabled={!chosen.length} onClick={() => mark(manyOk(part.answers, chosen))}>
              Check
            </button>
          )}
        </div>
      )}
      {part.kind === 'say' && (
        <>
          <textarea className="text-input drill-say" rows={3} placeholder="Write your answer, then compare." value={text} disabled={revealed} onChange={(e) => setText(e.target.value)} />
          {!revealed ? (
            <button type="button" className="btn" onClick={() => setRevealed(true)}>
              Compare
            </button>
          ) : (
            <>
              <p className="drill-why">A full answer says:</p>
              <ul>
                {part.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              {!done && (
                <div className="drill-row">
                  <button type="button" className="btn" onClick={() => mark(true)}>
                    I had that
                  </button>
                  <button type="button" className="btn ghost" onClick={() => mark(false)}>
                    I missed some
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
      {done && part.kind !== 'say' && (
        <div role="status">
          {result ? (
            <details>
              <summary className="drill-verdict">Correct. See the working</summary>
              <Working work={part.work} why={part.why} />
            </details>
          ) : (
            <>
              <p className="drill-verdict">
                {part.kind === 'num' ? `Answer: ${show(part)}` : part.kind === 'pick' ? `Answer: ${part.options[part.answer]}` : `Answer: ${part.answers.map((i) => part.options[i]).join(', ')}`}
              </p>
              <Working work={part.work} why={part.why} />
            </>
          )}
        </div>
      )}
    </section>
  );
}

function Question({ drill, onBack, onNext }: { drill: Drill; onBack: () => void; onNext?: () => void }) {
  const { setSave } = useGame();
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [attempt, setAttempt] = useState(0);
  const total = drill.parts.length;
  const right = Object.values(marks).filter(Boolean).length;
  const complete = Object.keys(marks).length === total;
  const marked = (i: number, ok: boolean) => {
    const all = { ...marks, [i]: ok };
    setMarks(all);
    if (Object.keys(all).length === total) {
      const score = Object.values(all).filter(Boolean).length;
      setSave((s) => ((s.drills[drill.id]?.right ?? -1) >= score ? s : { ...s, drills: { ...s.drills, [drill.id]: { right: score, total, at: Date.now() } } }));
    }
  };
  return (
    <div className="play-main narrow" style={{ ['--ch' as string]: `var(--c${drill.act})` }}>
      <header className="session-head">
        <div className="eyebrow">
          {drill.level ? `${LEVELS[drill.level]} · Chapter ${ACTS[drill.act - 1].numeral}` : drill.ref}
        </div>
        <h1>{drill.title}</h1>
      </header>
      <p className="drill-stem">{drill.stem}</p>
      {drill.table && (
        <div className="drill-table">
          <table>
            <tbody>
              {drill.table.map((row, r) => (
                <tr key={r}>
                  {row.map((c, k) => (r === 0 || k === 0 ? <th key={k}>{c}</th> : <td key={k}>{c}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {drill.parts.map((p, i) => (
        <Part key={`${attempt}-${i}`} part={p} label={total > 1 ? `${i + 1}.` : ''} onMarked={(ok) => marked(i, ok)} />
      ))}
      {complete && (
        <p className="drill-score" role="status">
          {right} of {total} right
        </p>
      )}
      <div className="scene-controls">
        <button type="button" className="btn ghost" onClick={onBack}>
          ← All questions
        </button>
        <span className="row">
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              setMarks({});
              setAttempt((a) => a + 1);
              window.scrollTo({ top: 0 });
            }}
          >
            Start again
          </button>
          {onNext && (
            <button type="button" className="btn" onClick={onNext}>
              Next question →
            </button>
          )}
        </span>
      </div>
    </div>
  );
}

export function Library({ tab: startTab = 'homework', act }: { tab?: LibraryTab; act?: number }) {
  const { save } = useGame();
  const [tab, setTab] = useState<LibraryTab>(startTab);
  const [open, setOpen] = useState<string | null>(null);
  const list = tab === 'homework' ? HOMEWORK : MIXED_BAG;
  const to = (id: string | null) => {
    setOpen(id);
    window.scrollTo({ top: 0 });
  };
  const at = list.findIndex((d) => d.id === open);
  if (at >= 0) return <Question key={list[at].id} drill={list[at]} onBack={() => to(null)} onNext={at + 1 < list.length ? () => to(list[at + 1].id) : undefined} />;
  const groups =
    tab === 'homework'
      ? ACTS.filter((a) => !act || a.number === act).map((a) => ({ key: a.number, name: `Chapter ${a.numeral}: ${a.title}`, colour: a.number, items: HOMEWORK.filter((d) => d.act === a.number) }))
      : [1, 2, 3, 4].map((l) => ({ key: l, name: `Level ${l}: ${LEVELS[l]}`, colour: [3, 2, 4, 5][l - 1], items: MIXED_BAG.filter((d) => d.level === l) }));
  const solved = list.filter((d) => save.drills[d.id]?.right === d.parts.length).length;
  return (
    <div className="play-main narrow">
      <header className="session-head">
        <div className="eyebrow">Practice</div>
        <h1>The question bank</h1>
        <p className="muted">Work it on paper, then type just the answer. Get it wrong and the formula, numbers and reason appear. Percentages as numbers (8.5 for 8.5%).</p>
      </header>
      <div className="drill-tabs" role="tablist">
        {(['homework', 'mixed'] as const).map((t) => (
          <button type="button" role="tab" aria-selected={tab === t} key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'homework' ? 'Problem sets' : 'Mixed bag'}
          </button>
        ))}
      </div>
      <p className="muted">
        {solved} of {list.length} fully right.
      </p>
      {groups.map((g) => (
        <section key={g.key} className="drill-group" style={{ ['--ch' as string]: `var(--c${g.colour})` }}>
          <h2>{g.name}</h2>
          <ul>
            {g.items.map((d) => {
              const rec = save.drills[d.id];
              return (
                <li key={d.id}>
                  <button type="button" onClick={() => to(d.id)}>
                    <span>
                      {tab === 'homework' && <span className="drill-ref">{d.ref.split('· ')[1]}</span>}
                      {d.title}
                    </span>
                    <span className={`drill-state${rec?.right === d.parts.length ? ' full' : ''}`}>{rec ? `${rec.right}/${rec.total}` : `${d.parts.length} part${d.parts.length > 1 ? 's' : ''}`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
