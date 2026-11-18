// Mixed review: questions drawn from every chapter up to this one, shuffled, with no topic labels.
// Working out which idea a question needs is part of the test.
import { mulberry32, shuffle } from '../engine/rng';
import type { Problem } from '../engine/types';
import { PROBLEMS, chapterOf, ideasOf } from './index';

export const MIXED_QUESTIONS = 8;
/** At most this many questions may share a main idea, so a review spreads across topics. */
const PER_IDEA = 2;
/** Multi-idea questions are the point of a review: aim for this many when enough exist. */
const WANT_INTEGRATED = 2;
/** No chapter may supply more than this share of a review, so it really does span the course. */
const maxPerChapter = (upTo: number) => Math.ceil(MIXED_QUESTIONS / Math.min(upTo, 3));

export interface MixedQuestion {
  problem: string;
  params?: unknown;
}

const playable = (p: Problem) => (p.kind === 'calc' || p.kind === 'brief') && p.id !== 'first-bets';

/** What a review up to chapter `upTo` can draw on. */
export const mixedPool = (upTo: number): Problem[] => Object.values(PROBLEMS).filter((p) => playable(p) && chapterOf(p) <= upTo);

export function buildMixed(seed: number, upTo: number, weak: ReadonlySet<string> = new Set()): MixedQuestion[] {
  const rng = mulberry32(seed);
  const pool = mixedPool(upTo);
  const isIntegrated = (p: Problem) => p.kind === 'calc' && !!p.integrated;
  const weight = (p: Problem) => {
    let w = 1;
    if (chapterOf(p) === upTo) w += 1; // the chapter just finished matters most
    if (ideasOf(p).some((c) => weak.has(c))) w *= 2.5; // something still open in the notebook
    if (p.id.startsWith('exam-')) w *= 1.5; // paper-style questions
    if (p.kind === 'brief') w *= 0.6; // written questions are a small share
    return w;
  };

  const chosen: Problem[] = [];
  const count = (pred: (p: Problem) => boolean) => chosen.filter(pred).length;
  const ok = (p: Problem) => !chosen.includes(p) && count((c) => c.concept === p.concept) < PER_IDEA && count((c) => chapterOf(c) === chapterOf(p)) < maxPerChapter(upTo) && (p.kind !== 'brief' || count((c) => c.kind === 'brief') < 1);
  const draw = (from: Problem[]) => {
    const cands = from.filter(ok);
    if (!cands.length) return false;
    const total = cands.reduce((s, p) => s + weight(p), 0);
    let r = rng() * total;
    for (const p of cands) {
      r -= weight(p);
      if (r <= 0) {
        chosen.push(p);
        return true;
      }
    }
    chosen.push(cands[cands.length - 1]);
    return true;
  };

  const integrated = pool.filter(isIntegrated);
  for (let i = 0; i < WANT_INTEGRATED && integrated.length; i++) draw(integrated);
  while (chosen.length < MIXED_QUESTIONS && draw(pool));

  // Fresh numbers each time; the order is shuffled so chapters interleave.
  return shuffle(rng, chosen).map((p) => ({ problem: p.id, params: p.kind === 'calc' ? p.vary(rng) : undefined }));
}
