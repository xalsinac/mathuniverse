import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHIMEDES_DOUBLINGS,
  ARCHIMEDES_LOWER,
  ARCHIMEDES_UPPER,
  PI_MILESTONES,
  PI_SCALE_EXAMPLES,
  polygonPiBounds,
} from '../src/lib/piRaceMath.ts';

test('hexágono regular (n = 6) da exactamente lower = 3 y upper = 2√3', () => {
  const b = polygonPiBounds(6);
  assert.equal(b.n, 6);
  assert.ok(Math.abs(b.lower - 3) < 1e-12, `lower=${b.lower}`);
  assert.ok(Math.abs(b.upper - 2 * Math.sqrt(3)) < 1e-12, `upper=${b.upper}`);
  assert.ok(b.lower < Math.PI && Math.PI < b.upper);
});

test('al doblar los lados, lower < π < upper siempre y el hueco (gap) disminuye estrictamente', () => {
  let prevGap = Infinity;
  for (const n of ARCHIMEDES_DOUBLINGS) {
    const b = polygonPiBounds(n);
    assert.ok(b.lower < Math.PI, `lower no es menor que π en n=${n}`);
    assert.ok(Math.PI < b.upper, `upper no es mayor que π en n=${n}`);
    assert.ok(b.gap < prevGap, `gap no disminuyó en n=${n}: ${b.gap} >= ${prevGap}`);
    prevGap = b.gap;
  }
});

test('en n = 96, Arquímedes cumple 223/71 < lower < π < upper < 22/7 y fija al menos 2 decimales', () => {
  const b = polygonPiBounds(96);
  assert.ok(ARCHIMEDES_LOWER < b.lower, `223/71=${ARCHIMEDES_LOWER} vs lower=${b.lower}`);
  assert.ok(b.lower < Math.PI);
  assert.ok(Math.PI < b.upper);
  assert.ok(b.upper < ARCHIMEDES_UPPER, `upper=${b.upper} vs 22/7=${ARCHIMEDES_UPPER}`);
  assert.ok(b.lockedDigits >= 2, `lockedDigits=${b.lockedDigits}`);
});

test('los hitos históricos tienen cifras estrictamente crecientes y los ejemplos de escala son 4', () => {
  assert.equal(PI_MILESTONES.length, 7);
  for (let i = 1; i < PI_MILESTONES.length; i++) {
    assert.ok(
      PI_MILESTONES[i].digits > PI_MILESTONES[i - 1].digits,
      `Hito ${PI_MILESTONES[i].id} no supera al anterior`,
    );
  }
  assert.equal(PI_SCALE_EXAMPLES.length, 4);
});
