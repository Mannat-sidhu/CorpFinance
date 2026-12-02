import { describe, expect, it } from 'vitest';
import { CONCEPTS, PROBLEMS, pruneRemoved } from '../src/content';
import { freshSave } from '../src/engine/save';

describe('a save from before ideas were removed', () => {
  const old = {
    ...freshSave(),
    slips: [
      { concept: 'agency', problem: 'agency-classify', title: 'x', step: 'item', what: '', fix: '', at: 1, n: 1, fixed: false },
      { concept: 'npv', problem: 'laser-cutter', title: 'y', step: 'answer', what: '', fix: '', at: 2, n: 1, fixed: false },
    ],
    mastery: { agency: { stage: 'common' }, npv: { stage: 'practising' } },
    resume: { sessionId: 'a4s4', part: 99, score: 0, max: 0, startValue: 0, weak: ['profitability-index', 'npv'] },
  } as never;
  const clean = pruneRemoved(old);
  it('keeps only slips and mastery for ideas and questions that still exist', () => {
    expect(clean.slips.map((s) => s.concept)).toEqual(['npv']);
    expect(Object.keys(clean.mastery)).toEqual(['npv']);
  });
  it('keeps a saved place inside its episode', () => {
    expect(clean.resume!.part).toBeLessThan(40);
    expect(clean.resume!.weak).toEqual(['npv']);
  });
  it('the removed ideas are gone', () => {
    for (const id of ['agency', 'profitability-index', 'capital-allocation', 'market-efficiency', 'credit-risk', 'stock-basics']) expect(CONCEPTS[id]).toBeUndefined();
    for (const id of ['capital-rationing', 'pi-pair', 'mix-risk-free']) expect(PROBLEMS[id]).toBeUndefined();
  });
});
