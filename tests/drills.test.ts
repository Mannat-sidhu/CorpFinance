import { HOMEWORK } from '../src/content/homework';
import { MIXED_BAG } from '../src/content/mixed-bag';
import { numOk, parseAnswer, toleranceFor, type Drill } from '../src/engine/drills';

const nums = (d: Drill) => d.parts.flatMap((p) => (p.kind === 'num' ? [p] : []));
const check = (list: Drill[], id: string, expected: number[]) => {
  const parts = nums(list.find((d) => d.id === id)!);
  expected.forEach((e, i) => expect(numOk(parts[i], e), `${id} part ${i}: ${parts[i].answer} v ${e}`).toBe(true));
};

describe('homework answers match known and hand-checked values', () => {
  const cases: Record<string, number[]> = {
    'hw-2-2': [0.8993, 2.15], 'hw-2-8': [10, 5, 5, 200000], 'hw-2-12': [7835.26, 55474.56, 7936.66], 'hw-2-22': [8938], 'hw-2-32': [233659, 185070.59],
    'hw-2-36': [17436.91, 68.82, 5.66, 35.8], 'hw-3-1': [865.8], 'hw-3-3': [92.64], 'hw-3-5': [1023.16, 515.76, 673.96], 'hw-3-6': [4.76], 'hw-3-7': [16.64, 7.85],
    'hw-4-1': [106.48], 'hw-4-2': [12.5], 'hw-4-3': [333.33, 145.83], 'hw-4-18': [100, 83.33, 104.51], 'hw-4-19': [20.55, 6.57, 20.55], 'hw-4-ab': [50, 66.67, 7.5, 3.33, 13.33, 8.57],
    'hw-5-10': [10], 'hw-5-12': [10, 81.86, 79.1], 'hw-6-15': [79000, 31500, 255401], 'hw-7-1': [25.63, 19.63, 16.32], 'hw-7-2': [8.33, 9.8],
    'hw-7-19': [196, 14, 148, 12.17, 100, 10], 'hw-7-24': [17, 18.08, 14.88, 10.76], 'hw-8-1': [0.5, 2, 0.8, 0, -1], 'hw-8-9': [8, 16, 10.4, 0.9],
  };
  for (const [id, e] of Object.entries(cases)) it(id, () => check(HOMEWORK, id, e));
});

describe('mixed bag answers match an independent calculation', () => {
  const cases: Record<string, number[]> = {
    ear: [12.4596, 12.5721], growperp: [615384.62, 670769.23], zero: [6], implied: [11, 50.88], capm1: [12.8], pi: [0.4], retire: [379494.23, 35821.57],
    carloan: [772.46, 16606.57, 11.351], deferred: [36371.44], semi: [1070.52, 5.678], pvgo: [10.8, 109.09, 62.94], irrtrap: [20, -9.09], stats: [9, 14.177, 1.4115],
    refix: [1667.5, 263573.71, 1888.32], twograce: [74935.73, 697805.89], spot: [103.83, 3.971], hpr: [896.2, 785.01, -3.258], stage: [4.1016, 58.59, 49.21],
    eac: [32105.74, 28784.81], inflation: [5.769, 202.99, 111.19], minvar: [66.23, 14.98], fullcash: [-1020, 285, 465, -82.36], twoirr: [10, 20], retain: [54.05, -17.37],
    liab: [1026.24, 933.71, 1.9325], lever: [157.14, 57142.86, 28.29, 1.5714], three: [21.213, 15], equate: [5.079],
  };
  for (const [id, e] of Object.entries(cases)) it(id, () => check(MIXED_BAG, `mb-${id}`, e));
  it('covers every question and rises through four levels', () => {
    for (const d of MIXED_BAG) if (nums(d).length) expect(Object.keys(cases)).toContain(d.id.slice(3));
    expect([...new Set(MIXED_BAG.map((d) => d.level))]).toEqual([1, 2, 3, 4]);
  });
});

describe('every question is answerable', () => {
  const all = [...HOMEWORK, ...MIXED_BAG];
  it('ids are unique, answers finite, tolerances tight enough to mean something, choices in range', () => {
    expect(new Set(all.map((d) => d.id)).size).toBe(all.length);
    for (const d of all)
      for (const p of d.parts) {
        if (p.kind === 'num') {
          expect(Number.isFinite(p.answer), d.id).toBe(true);
          expect(toleranceFor(p), `${d.id} ${p.ask}`).toBeLessThanOrEqual(Math.max(0.2, Math.abs(p.answer) * 0.05));
          expect(numOk(p, Number(p.answer.toFixed(2))), `${d.id} ${p.ask}`).toBe(true);
        }
        if (p.kind === 'pick') expect(p.options[p.answer], d.id).toBeDefined();
        if (p.kind === 'many') for (const a of p.answers) expect(p.options[a], d.id).toBeDefined();
      }
  });
  it('never names the textbook or the lectures', () => expect(JSON.stringify(all)).not.toMatch(/BMA|Brealey|lecture|exam script/i));
  it('reads typed answers', () => {
    expect(parseAnswer('€1,023.16')).toBe(1023.16);
    expect(parseAnswer('−9.8%')).toBe(-9.8);
    expect(parseAnswer('(250)')).toBe(-250);
    expect(parseAnswer('ten')).toBeNull();
  });
});

describe('longer homework answers, checked separately', () => {
  it('mousetrap, monthly returns, 1929–33 and the will', () => {
    check(HOMEWORK, 'hw-6-14', [-6.2, 1.385, 2.55, 2.265, 1.047]);
    check(HOMEWORK, 'hw-7-11', [47.48, 6.89, 23.23, 4.82, 30.06, 5.48]);
    check(HOMEWORK, 'hw-7-4', [-14.33, -23.72, -38.01, 0.45, 56.52, -3.82, -19.3, -30.7, -45, -10.9, 57, -9.78]);
    check(HOMEWORK, 'hw-7-18', [14.61]);
  });
});
