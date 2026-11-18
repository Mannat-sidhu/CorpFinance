// Mixed review: questions from every chapter so far, shuffled and unlabelled. Marked at the end, with a reveal
// of which ideas each question combined, so the "where do I apply this?" skill gets feedback too.
import { useMemo, useState } from 'react';
import { ACTS, CONCEPTS, METHODS, PROBLEMS, chapterOf, ideasOf } from '../content';
import { MIXED_QUESTIONS, buildMixed } from '../content/mixed';
import { STEPS } from '../engine/grading';
import { newSeed } from '../engine/rng';
import { openSlips, type NewSlip } from '../engine/slips';
import { Bubble } from './Chat';
import { RoundRunner, type RoundResult } from './Rounds';
import { Stars, starsFor } from './Stars';
import { useGame } from './store';
import { Tex } from './Tex';

const STEP_NAME: Record<string, string> = { timeline: 'Timeline', formula: 'Method', inputs: 'Inputs', answer: 'Answer', decision: 'Recommendation' };

interface Done {
  problem: string;
  title: string;
  ideas: string[];
  chapter: number;
  method?: string;
  score: number;
  max: number;
  left?: boolean;
  steps?: { step: string; score: number; max: number }[];
  slips: NewSlip[];
  working: string[];
}

const numeral = (n: number) => ACTS[n - 1]?.numeral ?? String(n);

export function MixedReview({ upTo }: { upTo: number }) {
  const { save, setSave, go, back, recordWork } = useGame();
  const [seed, setSeed] = useState(newSeed);
  // Built once per attempt: slips fixed mid-review mustn't reshuffle the questions still to come.
  const questions = useMemo(() => buildMixed(seed, upTo, new Set(openSlips(save.slips).map((s) => s.concept))), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(-1);
  const [done, setDone] = useState<Done[]>([]);
  const finished = i >= questions.length;
  const last = save.reviews.filter((r) => r.upTo === upTo).slice(-1)[0];

  const add = (d: Done) => {
    const all = [...done, d];
    setDone(all);
    setI(i + 1);
    window.scrollTo({ top: 0 });
    if (all.length === questions.length) {
      const score = all.reduce((s, x) => s + x.score, 0);
      const max = all.reduce((s, x) => s + x.max, 0);
      setSave((s) => ({ ...s, reviews: [...s.reviews, { at: Date.now(), upTo, score, max }].slice(-30) }));
    }
  };

  // ---------------------------------------------------------------- briefing
  if (i < 0)
    return (
      <div className="play-main narrow">
        <header className="session-head">
          <div className="eyebrow">Mixed review</div>
          <h1>
            Chapters I–{numeral(upTo)}, all together
          </h1>
        </header>
        <section className="panel">
          <p style={{ marginTop: 0 }}>
            {MIXED_QUESTIONS} questions from every chapter so far, in a shuffled order and with no topic labels. Some need one idea; some need two or three at once. Working out which is part of the job.
          </p>
          <ul className="paper-rules">
            <li>No tips and no coaching. Nothing is marked until the last question is in.</li>
            <li>When it’s marked, each question tells you which ideas it combined and which method it needed.</li>
            <li>Fresh numbers every time. Weak spots from your notebook come up more often.</li>
            <li>It doesn’t gate anything: it’s practice for the thing the exam really tests.</li>
          </ul>
          {last && (
            <p className="muted">
              Last time: {last.score} / {last.max}.
            </p>
          )}
          <div className="scene-controls">
            <button type="button" className="btn ghost" onClick={back}>
              ← Back
            </button>
            <span />
            <button type="button" className="btn" autoFocus onClick={() => setI(0)}>
              Start
            </button>
          </div>
        </section>
      </div>
    );

  // ---------------------------------------------------------------- report
  if (finished) {
    const score = done.reduce((s, x) => s + x.score, 0);
    const max = done.reduce((s, x) => s + x.max, 0);
    const byChapter = [...new Set(done.map((d) => d.chapter))].sort().map((c) => {
      const rows = done.filter((d) => d.chapter === c);
      return { c, score: rows.reduce((s, x) => s + x.score, 0), max: rows.reduce((s, x) => s + x.max, 0) };
    });
    // Combined = needs ideas from at least two different chapters. Reusing an idea from the same chapter isn't mixing.
    const spans = (d: Done) => new Set(d.ideas.map((c) => CONCEPTS[c].act)).size;
    const multi = done.filter((d) => spans(d) > 1);
    const attempted = done.filter((d) => !d.left);
    const blanks = done.length - attempted.length;
    const multiScore = multi.reduce((s, x) => s + x.score, 0);
    const multiMax = multi.reduce((s, x) => s + x.max, 0);
    const lostMethod = attempted.filter((d) => d.steps?.some((s) => s.step === 'formula' && s.score < s.max)).length;
    const calcs = attempted.filter((d) => d.steps).length;
    return (
      <div className="play-main narrow">
        <header className="session-head">
          <div className="eyebrow">Mixed review · marked</div>
          <h1>
            Chapters I–{numeral(upTo)}
          </h1>
        </header>
        <section className="finale">
          <div className="finale-stars">
            <Stars n={starsFor(score, max)} />
          </div>
          <div className="big-number">
            {score} <span className="muted" style={{ fontSize: 24 }}>/ {max}</span>
          </div>

          <h3 className="eyebrow" style={{ marginTop: 22 }}>
            By chapter
          </h3>
          <table className="marks-table">
            <tbody>
              {byChapter.map((b) => (
                <tr key={b.c}>
                  <td>
                    Chapter {numeral(b.c)}: {ACTS[b.c - 1].title}
                  </td>
                  <td className="num-tab" style={{ textAlign: 'right' }}>
                    {b.score} / {b.max}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Bubble
            beat={{
              who: 'margaux',
              mood: calcs && lostMethod === 0 ? 'happy' : 'neutral',
              text: !calcs
                ? 'Nothing attempted this time. Read what each one was below, then have another go: the method is the part to spot.'
                : lostMethod === 0
                  ? 'You picked the right method every time you tried one. That’s the hard bit when nothing’s labelled.'
                  : `You picked the wrong method on ${lostMethod} of ${calcs}. That’s the skill this review is for: before you calculate, ask what shape the cash flows have and which idea that points to.`,
            }}
          />
          {multi.length > 0 && (
            <p className="muted" style={{ fontSize: 14 }}>
              Questions that combined ideas: {multiScore} / {multiMax}
              {multiMax && multiScore / multiMax < 0.7 ? '. Those are the ones to practise: each had a step that belonged to a different chapter.' : '.'}
            </p>
          )}

          <h3 className="eyebrow" style={{ marginTop: 26 }}>
            What each question was
          </h3>
          {done.map((d, k) => (
            <details key={k} className="paper-part">
              <summary>
                {k + 1}. {d.ideas.map((c) => CONCEPTS[c].name).slice(0, 2).join(' + ')}
                {d.left && <span className="tagline">left blank</span>}
                <span className="num-tab muted">
                  {d.score} / {d.max}
                </span>
              </summary>
              <p className="muted" style={{ fontSize: 14, marginTop: 0 }}>
                {d.title} · Chapter{spans(d) > 1 ? 's' : ''} {[...new Set(d.ideas.map((c) => numeral(CONCEPTS[c].act)))].join(' and ')}.
                {d.method ? ` The method was: ${d.method}.` : ''}
              </p>
              {spans(d) > 1 && (
                <p style={{ fontSize: 14 }}>
                  It combined ideas from different chapters: {d.ideas.map((c) => `${CONCEPTS[c].name} (${numeral(CONCEPTS[c].act)})`).join('; ')}.
                </p>
              )}
              {d.steps && (
                <table className="marks-table">
                  <tbody>
                    {d.steps.map((s) => (
                      <tr key={s.step}>
                        <td>{STEP_NAME[s.step]}</td>
                        <td className="num-tab" style={{ textAlign: 'right' }}>
                          {s.score} / {s.max}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {d.slips.length > 0 && (
                <ul className="slip-list">
                  {d.slips.map((s, n) => (
                    <li key={n}>
                      <div>{s.what}</div>
                      <div className="slip-fix">{s.fix}</div>
                    </li>
                  ))}
                </ul>
              )}
              {d.working.length > 0 && (
                <div className="working">
                  {d.working.map((w, n) => (
                    <div className="line" key={n}>
                      <Tex>{w}</Tex>
                    </div>
                  ))}
                </div>
              )}
            </details>
          ))}
          <p className="muted" style={{ fontSize: 13 }}>
            {blanks ? `${blanks} left blank. ` : ''}Every slip is in your notebook, with a drill.
          </p>
          <div className="scene-controls">
            <button type="button" className="btn ghost" onClick={() => go({ name: 'map' })}>
              Back to the map
            </button>
            <span className="row">
              <button type="button" className="btn ghost" onClick={() => go({ name: 'notebook' })}>
                Open my notebook
              </button>
              <button
                type="button"
                className="btn"
                autoFocus
                onClick={() => {
                  setSeed(newSeed());
                  setDone([]);
                  setI(-1);
                  window.scrollTo({ top: 0 });
                }}
              >
                Another review
              </button>
            </span>
          </div>
        </section>
      </div>
    );
  }

  // ---------------------------------------------------------------- sitting
  const q = questions[i];
  const problem = PROBLEMS[q.problem];
  const complete = (r: RoundResult) => {
    for (const [c, clean] of Object.entries(r.clean)) recordWork(c, clean, false);
    add({
      problem: problem.id,
      title: problem.title,
      ideas: ideasOf(problem),
      chapter: chapterOf(problem),
      method: r.calc ? METHODS[r.calc.instance.formula.correct]?.name : undefined,
      score: r.score,
      max: r.max,
      steps: r.calc ? STEPS.map((k) => ({ step: k, score: r.calc!.results[k]?.score ?? 0, max: r.calc!.results[k]?.max ?? 0 })) : undefined,
      slips: r.slips ?? [],
      working: r.calc?.instance.working ?? [],
    });
  };
  return (
    <div className="play-main narrow">
      <header className="session-head">
        <div className="eyebrow">Mixed review · Chapters I–{numeral(upTo)}</div>
        <h1>Question {i + 1}</h1>
        <div className="progress-dots" aria-hidden>
          {questions.map((_, k) => (
            <span key={k} className={k < i ? 'done' : k === i ? 'here' : ''} />
          ))}
        </div>
      </header>
      <RoundRunner
        key={i}
        problem={problem}
        params={q.params}
        mode="unguided"
        exam
        methodsAct={upTo}
        seed={seed + i}
        intro={<div className="pop-quiz">Question {i + 1} of {questions.length}</div>}
        onDone={complete}
      />
      <div className="paper-foot">
        <button
          type="button"
          className="link"
          onClick={() =>
            add({ problem: problem.id, title: problem.title, ideas: ideasOf(problem), chapter: chapterOf(problem), method: problem.kind === 'calc' ? METHODS[problem.build(q.params ?? problem.base).formula.correct]?.name : undefined, score: 0, max: problem.kind === 'brief' ? problem.cards.filter((c) => c.kind === 'key').length : 10, left: true, slips: [], working: [] })
          }
        >
          Leave this one blank and move on
        </button>
      </div>
    </div>
  );
}
