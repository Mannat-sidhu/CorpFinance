// "From zero" theory: one entry per idea, written for someone meeting it for the first time.
export interface Guide {
  /** The everyday question this idea answers. */
  question: string;
  /** Built up slowly, one step per paragraph. */
  story: string[];
  /** Each symbol in the formula, in words. */
  symbols?: [tex: string, meaning: string][];
  /** Why the formula has the shape it does. */
  why?: string[];
  /** How a question usually signals this idea. */
  spot: string[];
  /** Try it before opening the answer. */
  check: { q: string; a: string };
}
