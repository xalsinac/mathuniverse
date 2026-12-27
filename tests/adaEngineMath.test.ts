import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADA_DICTIONARY,
  bernoulliExact,
  formatFrac,
  getAdaProgramSteps,
} from '../src/lib/adaEngineMath.ts';

test('bernoulliExact calcula exactamente B2, B4, B6, B8 y 0 en los impares', () => {
  assert.equal(formatFrac(bernoulliExact(0)), '1');
  assert.equal(formatFrac(bernoulliExact(1)), '−1/2');
  assert.equal(formatFrac(bernoulliExact(2)), '1/6');
  assert.equal(formatFrac(bernoulliExact(3)), '0');
  assert.equal(formatFrac(bernoulliExact(4)), '−1/30');
  assert.equal(formatFrac(bernoulliExact(5)), '0');
  assert.equal(formatFrac(bernoulliExact(6)), '1/42');
  assert.equal(formatFrac(bernoulliExact(7)), '0');
  assert.equal(formatFrac(bernoulliExact(8)), '−1/30');
});

test('los tres programas de Ada generan las salidas esperadas', () => {
  const tri = getAdaProgramSteps('triangulares');
  assert.equal(tri[tri.length - 1].output, '15');

  const bern = getAdaProgramSteps('bernoulli');
  assert.deepEqual(
    bern.map((s) => s.output),
    ['1/6', '−1/30', '1/42', '−1/30'],
  );

  const mus = getAdaProgramSteps('musica');
  assert.equal(mus.length, 6);
  assert.ok(mus.every((s) => typeof s.freqHz === 'number' && s.freqHz > 200));
});

test('ADA_DICTIONARY contiene 4 equivalencias entre 1843 y hoy', () => {
  assert.equal(ADA_DICTIONARY.length, 4);
});
