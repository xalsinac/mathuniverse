import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_S3_PERMS,
  CUBIC_ROOTS,
  DEGREE_LADDER,
  S3_MOVES,
  composePerm,
  vietaInvariants,
} from '../src/lib/galoisSymmetryMath.ts';

test('los invariantes de Vieta son idénticos para las 6 permutaciones de S3', () => {
  for (const p of ALL_S3_PERMS) {
    const shuffled = p.map((idx) => CUBIC_ROOTS[idx]);
    const inv = vietaInvariants(shuffled);
    assert.equal(inv.sum, 7);
    assert.equal(inv.pairSum, 14);
    assert.equal(inv.prod, 8);
  }
});

test('S3 no es conmutativo y respeta los órdenes de sus generadores', () => {
  const rot = S3_MOVES.find((m) => m.id === 'rotate')!.perm;
  const flip = S3_MOVES.find((m) => m.id === 'flip23')!.perm;
  const id = [0, 1, 2];

  const rf = composePerm(composePerm(id, rot), flip);
  const fr = composePerm(composePerm(id, flip), rot);
  assert.notDeepEqual(rf, fr, 'rotar→espejo debe diferir de espejo→rotar');

  const rot3 = composePerm(composePerm(composePerm(id, rot), rot), rot);
  assert.deepEqual(rot3, id);

  const flip2 = composePerm(composePerm(id, flip), flip);
  assert.deepEqual(flip2, id);
});

test('DEGREE_LADDER tiene producto de cocientes igual a n! y bloquea en grado 5', () => {
  const expectedFactorials = new Map<number, number>([
    [2, 2],
    [3, 6],
    [4, 24],
    [5, 120],
  ]);

  assert.equal(DEGREE_LADDER.length, 4);
  for (const item of DEGREE_LADDER) {
    const prod = item.quotients.reduce((a, b) => a * b, 1);
    assert.equal(prod, expectedFactorials.get(item.degree));
    if (item.degree < 5) {
      assert.equal(item.solvable, true);
    } else {
      assert.equal(item.solvable, false);
      assert.ok(item.quotients.includes(60));
    }
  }
});
