import type { Guide } from './types';
import { GUIDE_1 } from './act1';
import { GUIDE_2 } from './act2';
import { GUIDE_3 } from './act3';
import { GUIDE_4 } from './act4';
import { GUIDE_5 } from './act5';

export type { Guide } from './types';
export { PRIMER } from './primer';

export const GUIDES: Record<string, Guide> = { ...GUIDE_1, ...GUIDE_2, ...GUIDE_3, ...GUIDE_4, ...GUIDE_5 };

/** Which idea explains each formula-sheet letter. */
export const SHEET_IDEA: Record<string, string> = {
  a: 'perpetuity',
  b: 'growing-perpetuity',
  c: 'annuity',
  d: 'growing-annuity',
  e: 'apr-ear',
  f: 'bond-price',
  g: 'real-nominal',
  h: 'spread-risk',
  i: 'spread-risk',
  j: 'spread-risk',
  k: 'portfolio-risk',
};
