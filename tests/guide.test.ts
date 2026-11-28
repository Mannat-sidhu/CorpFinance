// Every idea has a from-the-beginning explanation, and its maths renders cleanly.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ALL_CONCEPT_IDS, CONCEPTS, FORMULA_SHEET } from '../src/content';
import { GUIDES, PRIMER, SHEET_IDEA } from '../src/content/guide';
import { Tex } from '../src/ui/Tex';

describe('theory from zero', () => {
  it('covers every idea and nothing else', () => {
    expect(Object.keys(GUIDES).sort()).toEqual([...ALL_CONCEPT_IDS].sort());
  });

  it('links every formula on the sheet to an idea', () => {
    for (const f of FORMULA_SHEET) expect(CONCEPTS[SHEET_IDEA[f.letter]], f.letter).toBeDefined();
  });

  it('renders every formula', () => {
    const lines = [...Object.values(GUIDES).flatMap((g) => (g.symbols ?? []).map(([t]) => t)), ...PRIMER.flatMap((s) => s.tex ?? [])];
    const bad = lines.filter((l) => /[\\{}]|(?<![a-zA-Z])(frac|sum|sigma|rho|beta|bar|div)(?![a-zA-Z])/.test(renderToStaticMarkup(createElement(Tex, null as never, l)).replace(/<[^>]*>/g, ' ')));
    expect(bad).toEqual([]);
  });
});
