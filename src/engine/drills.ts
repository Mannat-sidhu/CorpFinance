// Answer-only practice: type or pick an answer; a miss opens the formula, the numbers and the reason.

export type DrillUnit = 'eur' | 'pct' | 'num' | 'years';

export type DrillPart =
  | { kind: 'num'; ask: string; answer: number; unit: DrillUnit; tol?: number; work: string[]; why: string }
  | { kind: 'pick'; ask: string; options: string[]; answer: number; work?: string[]; why: string }
  | { kind: 'many'; ask: string; options: string[]; answers: number[]; work?: string[]; why: string }
  /** Explain in words: write it, then compare with the points a full answer makes. Self-marked. */
  | { kind: 'say'; ask: string; points: string[] };

export interface Drill {
  id: string;
  /** Chapter of the game (1–5). */
  act: number;
  title: string;
  /** Shown above the question, e.g. "Chapter 4 · Q18". */
  ref: string;
  stem: string;
  table?: string[][];
  parts: DrillPart[];
  /** Mixed bag only: 1 (warm-up) to 4 (brutal). */
  level?: 1 | 2 | 3 | 4;
}

export const num = (ask: string, answer: number, unit: DrillUnit, work: string[], why: string, tol?: number): DrillPart => ({ kind: 'num', ask, answer, unit, work, why, tol });
export const pick = (ask: string, options: string[], answer: number, why: string, work?: string[]): DrillPart => ({ kind: 'pick', ask, options, answer, why, work });
export const many = (ask: string, options: string[], answers: number[], why: string, work?: string[]): DrillPart => ({ kind: 'many', ask, options, answers, why, work });
export const say = (ask: string, points: string[]): DrillPart => ({ kind: 'say', ask, points });

/** Reads "€1,023.16", "−9.8%", "(250)" and the like. Null if it isn't a number. */
export function parseAnswer(text: string): number | null {
  let s = text.trim().replace(/[−–]/g, '-').replace(/[€$£,%\s]/g, '').replace(/years?$/i, '');
  if (/^\(.*\)$/.test(s)) s = '-' + s.slice(1, -1);
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}

/** Room for sensible rounding: half a percent of the answer, with a floor suited to the unit. */
export function toleranceFor(p: Extract<DrillPart, { kind: 'num' }>) {
  if (p.tol !== undefined) return p.tol;
  const floor = p.unit === 'eur' ? 0.011 : p.unit === 'pct' ? 0.051 : 0.011;
  const share = p.unit === 'pct' ? 0.002 : 0.002;
  return Math.max(floor, Math.abs(p.answer) * share);
}

export const numOk = (p: Extract<DrillPart, { kind: 'num' }>, given: number) => Math.abs(given - p.answer) <= toleranceFor(p) + 1e-9;
export const manyOk = (answers: number[], chosen: number[]) => answers.length === chosen.length && answers.every((a) => chosen.includes(a));

/** The best result on record for a question. */
export interface DrillRecord {
  right: number;
  total: number;
  at: number;
}
