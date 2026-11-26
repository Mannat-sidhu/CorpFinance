// The five chapters of the course.
import type { Act } from '../engine/types';
import { ACT_1 } from './act-1';
import { ACT_2 } from './act-2';
import { ACT_3 } from './act-3';
import { ACT_4 } from './act-4';
import { ACT_5 } from './act-5';
import { EXAM_ROOMS } from './exam-rooms';

export const ACTS: Act[] = [
  ...[ACT_1, ACT_2, ACT_3, ACT_4, ACT_5].map((a) => ({ ...a, exam: EXAM_ROOMS[a.number] })),
];
