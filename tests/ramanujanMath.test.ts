import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PI_SPEED_BENCHMARKS,
  TAXI_PRESETS,
  findTwoCubeDecompositions,
  ramanujanPiPartial,
  verify1729IsSmallestTaxicab,
} from '../src/lib/ramanujanMath.ts';

test('findTwoCubeDecompositions identifica 1729, 4104, 13832 y 87539319', () => {
  assert.deepEqual(findTwoCubeDecompositions(1729), [
    [1, 12],
    [9, 10],
  ]);
  assert.deepEqual(findTwoCubeDecompositions(4104), [
    [2, 16],
    [9, 15],
  ]);
  assert.deepEqual(findTwoCubeDecompositions(13832), [
    [2, 24],
    [18, 20],
  ]);
  assert.deepEqual(findTwoCubeDecompositions(87539319), [
    [167, 436],
    [228, 423],
    [255, 414],
  ]);
});

test('1729 es exhaustivamente el menor número Taxicab de orden 2', () => {
  const res = verify1729IsSmallestTaxicab();
  assert.equal(res.smallest, 1729);
  assert.deepEqual(res.decompositions, [
    [1, 12],
    [9, 10],
  ]);
});

test('ramanujanPiPartial alcanza >=6 decimales con 1 término y >=14 con 2 términos', () => {
  const t1 = ramanujanPiPartial(1);
  assert.ok(t1.matchedDecimals >= 6, `t1 matched=${t1.matchedDecimals}, val=${t1.value}`);

  const t2 = ramanujanPiPartial(2);
  assert.ok(t2.matchedDecimals >= 14, `t2 matched=${t2.matchedDecimals}, val=${t2.value}`);

  assert.equal(TAXI_PRESETS.length, 4);
  assert.equal(PI_SPEED_BENCHMARKS.length, 4);
});
