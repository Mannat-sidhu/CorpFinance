// Every working line must render cleanly: no leftover commands or braces on screen.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HOMEWORK } from '../src/content/homework';
import { MIXED_BAG } from '../src/content/mixed-bag';
import { READING } from '../src/content/reading';
import { Tex } from '../src/ui/Tex';

const text = (tex: string) => renderToStaticMarkup(createElement(Tex, null as never, tex)).replace(/<[^>]*>/g, ' ');
const KNOWN = ['frac', 'text', 'left', 'right', 'sqrt', 'bar', 'sigma', 'rho', 'beta', 'Delta', 'mu', 'pm', 'times', 'approx', 'quad', 'to', 'sum'];

it('renders every formula', () => {
  const lines = [...HOMEWORK, ...MIXED_BAG].flatMap((d) => d.parts.flatMap((p) => ('work' in p ? (p.work ?? []) : []))).concat(READING.flatMap((n) => n.sections.flatMap((s) => (s.formula ? [s.formula] : []))));
  const bad = lines.filter((l) => {
    const out = text(l);
    return /[\\{}]/.test(out) || [...l.matchAll(/\\([a-zA-Z]+)/g)].some((m) => !['text'].includes(m[1]) && new RegExp(`(^|[^a-zA-Z])${m[1]}([^a-zA-Z]|$)`).test(out) && !['to'].includes(m[1]));
  });
  expect(bad, KNOWN.join()).toEqual([]);
});
