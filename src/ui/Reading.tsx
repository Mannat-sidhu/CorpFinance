// Extra reading: short notes to enjoy. No marks.
import { READING } from '../content/reading';
import { useGame } from './store';
import { Tex } from './Tex';

export function Reading() {
  const { go } = useGame();
  return (
    <div className="play-main narrow">
      <header className="session-head">
        <div className="eyebrow">Just for interest</div>
        <h1>The reading room</h1>
        <p className="muted">Ideas beyond the five chapters, in plain words. Nothing here is tested or marked.</p>
      </header>
      {READING.map((n, i) => (
        <details key={n.id} className="note" style={{ ['--ch' as string]: `var(--c${(i % 5) + 1})` }}>
          <summary>
            <span className="note-title">{n.title}</span>
            <span className="muted">{n.hook}</span>
          </summary>
          {n.sections.map((s) => (
            <section key={s.heading}>
              <h3>{s.heading}</h3>
              {s.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {s.formula && (
                <div className="working">
                  <div className="line">
                    <Tex>{s.formula}</Tex>
                  </div>
                </div>
              )}
            </section>
          ))}
        </details>
      ))}
      <button type="button" className="btn ghost" onClick={() => go({ name: 'map' })}>
        ← Back to the map
      </button>
    </div>
  );
}
