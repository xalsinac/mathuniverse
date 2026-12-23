import test from 'node:test';
import assert from 'node:assert/strict';
import {
  circlePackingEfficiency,
  circlePerimeterForArea,
  interiorAngleDeg,
  polygonsPerVertex,
  regularPerimeterForArea,
  tilesPlaneRegular,
  waxComparison,
} from '../src/lib/honeycombGeometry.ts';

test('Solo n = 3, 4 y 6 teselan el plano de forma regular', () => {
  const valid: number[] = [];
  for (let n = 3; n <= 20; n++) {
    if (tilesPlaneRegular(n)) valid.push(n);
  }
  assert.deepEqual(valid, [3, 4, 6]);
  assert.equal(polygonsPerVertex(3), 6);
  assert.equal(polygonsPerVertex(4), 4);
  assert.equal(polygonsPerVertex(6), 3);
});

test('Ángulos interiores exactos para polígonos frecuentes', () => {
  assert.equal(interiorAngleDeg(3), 60);
  assert.equal(interiorAngleDeg(4), 90);
  assert.equal(interiorAngleDeg(5), 108);
  assert.equal(interiorAngleDeg(6), 120);
  assert.equal(interiorAngleDeg(8), 135);
});

test('Perímetro a área unitaria coincide con valores conocidos y converge al círculo', () => {
  const p3 = regularPerimeterForArea(3, 1);
  const p4 = regularPerimeterForArea(4, 1);
  const p6 = regularPerimeterForArea(6, 1);
  const p100 = regularPerimeterForArea(100, 1);
  const pCir = circlePerimeterForArea(1);

  assert.ok(Math.abs(p3 - 4.559014) < 1e-4, `p3 = ${p3}`);
  assert.ok(Math.abs(p4 - 4.0) < 1e-6, `p4 = ${p4}`);
  assert.ok(Math.abs(p6 - 3.722419) < 1e-4, `p6 = ${p6}`);
  assert.ok(Math.abs(pCir - 3.544908) < 1e-4, `pCir = ${pCir}`);
  assert.ok(p100 > pCir && p100 - pCir < 0.002);
});

test('Eficiencia de empaquetamiento de círculos es π / (2√3) ≈ 90.69 %', () => {
  const eff = circlePackingEfficiency();
  assert.ok(Math.abs(eff - 0.90689968) < 1e-6);
  const gapPct = (1 - eff) * 100;
  assert.ok(gapPct > 9.3 && gapPct < 9.32);
});

test('El hexágono minimiza el gasto de cera entre las teselaciones válidas', () => {
  for (const shared of [true, false]) {
    const cmp = waxComparison(25, 100, shared);
    const tri = cmp.find((x) => x.shape === 'triangle')!;
    const sq = cmp.find((x) => x.shape === 'square')!;
    const hex = cmp.find((x) => x.shape === 'hexagon')!;

    assert.equal(hex.extraPctVsHex, 0);
    assert.ok(Math.abs(tri.extraPctVsHex - 22.47) < 0.2, `tri extra = ${tri.extraPctVsHex}`);
    assert.ok(Math.abs(sq.extraPctVsHex - 7.46) < 0.2, `sq extra = ${sq.extraPctVsHex}`);
  }
});
