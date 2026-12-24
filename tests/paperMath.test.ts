import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SQRT2,
  isoAExactMm,
  sheetWeightGrams,
  aspectRatio,
  foldSheet,
  twoUpFit,
} from '../src/lib/paperMath.ts';

test('isoAExactMm cumple área 1 m² en A0 y 1/16 m² en A4 con proporción √2', () => {
  const a0 = isoAExactMm(0);
  assert.ok(Math.abs(a0.areaM2 - 1) < 1e-12);
  assert.ok(Math.abs(aspectRatio(a0.widthMm, a0.heightMm) - SQRT2) < 1e-9);

  const a4 = isoAExactMm(4);
  assert.ok(Math.abs(a4.areaM2 - 1 / 16) < 1e-12);
  assert.ok(Math.abs(a4.widthMm - 210) < 0.5);
  assert.ok(Math.abs(a4.heightMm - 297) < 0.5);
});

test('sheetWeightGrams da exactamente 5 g por folio A4 de 80 g/m² y 2,5 kg el paquete de 500', () => {
  assert.equal(sheetWeightGrams(4, 80, 1), 5);
  assert.equal(sheetWeightGrams(4, 80, 500), 2500);
});

test('Doblar un rectángulo √2 hasta 6 veces conserva exactamente la misma forma', () => {
  for (let folds = 1; folds <= 6; folds++) {
    const f = foldSheet(1, SQRT2, folds);
    assert.ok(Math.abs(f.ratio - SQRT2) < 1e-9, `Doblez ${folds}: ratio=${f.ratio}`);
    assert.ok(f.ratioDiffPct < 1e-9, `Doblez ${folds}: diff=${f.ratioDiffPct}%`);
  }
});

test('Doblar US Letter 1 vez cambia su proporción más de un 19 %', () => {
  const orig = aspectRatio(215.9, 279.4);
  const folded = foldSheet(215.9, 279.4, 1);
  assert.ok(orig > 1.29 && orig < 1.30);
  assert.ok(folded.ratio > 1.54 && folded.ratio < 1.55);
  assert.ok(folded.ratioDiffPct > 19, `Cambio esperado > 19 %, obtuvo ${folded.ratioDiffPct}`);
});

test('twoUpFit aprovecha el 100 % con √2, desperdicia ~16,3 % en US Letter y 50 % en cuadrado', () => {
  const a4 = twoUpFit(1, SQRT2);
  assert.ok(Math.abs(a4.scale - Math.SQRT1_2) < 1e-9);
  assert.ok(a4.wastePct < 1e-9);

  const letter = twoUpFit(215.9, 279.4);
  assert.ok(letter.wastePct > 16 && letter.wastePct < 17, `Letter waste=${letter.wastePct}`);

  const sq = twoUpFit(200, 200);
  assert.ok(Math.abs(sq.wastePct - 50) < 1e-9);
});
