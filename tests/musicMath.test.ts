import test from 'node:test';
import assert from 'node:assert/strict';
import {
  A4_HZ,
  C4_HZ,
  equalTempFreq,
  semitonesFromFreq,
  centsBetween,
  fretPositionFraction,
  pythagoreanCommaRatio,
  pythagoreanCommaCents,
  pythagoreanFifthsChain,
} from '../src/lib/musicMath.ts';

test('Temperamento igual clava Do4, La4 (440 Hz) y la octava exacta (×2)', () => {
  assert.ok(Math.abs(equalTempFreq(0) - C4_HZ) < 1e-9);
  assert.ok(Math.abs(equalTempFreq(9) - A4_HZ) < 1e-9);
  assert.ok(Math.abs(equalTempFreq(12) - 2 * C4_HZ) < 1e-9);
});

test('semitonesFromFreq invierte exactamente equalTempFreq mediante log2', () => {
  for (const n of [-12, 0, 4, 7, 12, 24]) {
    const recovered = semitonesFromFreq(equalTempFreq(n));
    assert.ok(Math.abs(recovered - n) < 1e-9, `Esperado ${n}, recibido ${recovered}`);
  }
});

test('La posición del traste 12 de la guitarra está exactamente a la mitad de la cuerda', () => {
  assert.equal(fretPositionFraction(0), 0);
  assert.ok(Math.abs(fretPositionFraction(12) - 0.5) < 1e-12);
  assert.ok(fretPositionFraction(1) > fretPositionFraction(12) - fretPositionFraction(11));
});

test('La Coma Pitagórica coincide con 531441/524288 (≈ 23,46 cents)', () => {
  assert.ok(Math.abs(pythagoreanCommaRatio() - 531441 / 524288) < 1e-12);
  const cents = pythagoreanCommaCents();
  assert.ok(cents > 23.4 && cents < 23.5, `Coma inesperada: ${cents}`);
});

test('5 quintas pitagóricas apiladas producen la pentatónica mayor [0, 2, 4, 7, 9]', () => {
  const degrees = pythagoreanFifthsChain(5)
    .map((s) => s.semitoneApprox)
    .sort((a, b) => a - b);
  assert.deepEqual(degrees, [0, 2, 4, 7, 9]);
});

test('centsBetween mide 1200 cents en una octava y ~701.955 cents en una quinta justa', () => {
  assert.ok(Math.abs(centsBetween(440, 880) - 1200) < 1e-9);
  assert.ok(Math.abs(centsBetween(440, 440 * 1.5) - 701.955) < 1e-2);
});
