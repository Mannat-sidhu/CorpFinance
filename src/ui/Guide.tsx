// The theory, from zero: the shared explanation block and the Learn screen.
import { ACTS, CONCEPTS, PRACTISABLE } from '../content';
import { GUIDES, PRIMER } from '../content/guide';
import { stageOf } from '../engine/mastery';
import type { ConceptId } from '../engine/types';
import { LessonCard } from './Overlays';
import { useGame } from './store';
import { Tex } from './Tex';

export function GuideBody({ id }: { id: ConceptId }) {
  const g = GUIDES[id];
  if (!g) return null;
  return (
    <div className="guide">
      <p className="guide-question">{g.question}</p>
      {g.story.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {g.symbols && (
        <>
          <h4>The letters</h4>
          <dl className="guide-symbols">
            {g.symbols.map(([tex, meaning]) => (
              <div key={tex}>
                <dt>
                  <Tex>{tex}</Tex>
                </dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {g.why && (
        <>
          <h4>Why it works</h4>
          {g.why.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </>
      )}
      <h4>How to spot it in a question</h4>
      {g.spot.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <details className="guide-check" key={id}>
        <summary>
          <strong>Check yourself:</strong> {g.check.q}
        </summary>
        <p>{g.check.a}</p>
      </details>
    </div>
  );
}

export function Learn({ concept }: { concept?: ConceptId }) {
  const { go, save } = useGame();
  const order = ACTS.flatMap((a) => a.concepts);

  if (concept && CONCEPTS[concept]) {
    const c = CONCEPTS[concept];
    const i = order.indexOf(concept);
    const act = ACTS.find((a) => a.number === c.act)!;
    const open = (id?: ConceptId) => go({ name: 'learn', concept: id });
    return (
      <div className="play-main narrow learn" style={{ ['--ch' as string]: `var(--c${c.act})` }}>
        <header className="session-head">
          <div className="eyebrow">
            Chapter {act.numeral} · idea {i + 1} of {order.length}
          </div>
          <h1>{c.name}</h1>
        </header>
        <GuideBody id={concept} />
        <h2 className="learn-sub">The formula and an example</h2>
        <LessonCard concept={c} />
        <div className="row learn-nav">
          {i > 0 && (
            <button type="button" className="btn ghost" onClick={() => open(order[i - 1])}>
              ← Previous
            </button>
          )}
          {i < order.length - 1 && (
            <button type="button" className="btn" onClick={() => open(order[i + 1])}>
              Next idea →
            </button>
          )}
          {PRACTISABLE.includes(concept) && stageOf(save, concept) !== 'locked' && (
            <button type="button" className="btn ghost" onClick={() => go({ name: 'practice', concept })}>
              Practise this
            </button>
          )}
          <button type="button" className="link" onClick={() => open()}>
            All ideas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="play-main narrow learn">
      <header className="session-head">
        <div className="eyebrow">From the beginning</div>
        <h1>Learn the ideas</h1>
        <p className="muted">Every idea explained slowly, with no earlier finance needed. Read in order the first time, or jump to whatever is puzzling you.</p>
      </header>
      <details className="note" style={{ ['--ch' as string]: 'var(--c1)' }}>
        <summary>
          <span className="note-title">Start here</span>
          <span className="muted">The one big idea, percentages, powers, Σ, and how to attack a question.</span>
        </summary>
        {PRIMER.map((s) => (
          <section key={s.title}>
            <h3>{s.title}</h3>
            {s.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {s.tex && (
              <div className="working">
                {s.tex.map((t) => (
                  <div className="line" key={t}>
                    <Tex>{t}</Tex>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </details>
      {ACTS.map((a) => (
        <section className="learn-chapter" key={a.number} style={{ ['--ch' as string]: `var(--c${a.number})` }}>
          <h2>
            Chapter {a.numeral} · {a.title}
          </h2>
          <ol>
            {a.concepts.map((id) => (
              <li key={id}>
                <button type="button" onClick={() => go({ name: 'learn', concept: id })}>
                  <strong>{CONCEPTS[id].name}</strong>
                  <span className="muted">{GUIDES[id]?.question}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
