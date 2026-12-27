import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ancCutoffFreqHz,
  ancPerformanceAtFreq,
  combinedAttenuationDb,
  degToRad,
  passiveAttenuationDb,
  sampleWave,
  superposeWaves,
} from '../src/lib/noiseCancelMath.ts';

describe('noiseCancelMath', () => {
  it('cancela completamente dos ondas iguales en contrafase (180°)', () => {
    const res = superposeWaves(1, 1, 180);
    assert.ok(res.resultAmp < 1e-12);
    assert.equal(res.isTotalSilence, true);
    assert.equal(Math.round(res.reductionPct), 100);
    assert.equal(res.kind, 'destructive');
    assert.equal(res.deltaDb, -60);
  });

  it('duplica la amplitud (+6,02 dB) en fase (0° y 360°)', () => {
    for (const deg of [0, 360]) {
      const res = superposeWaves(1, 1, deg);
      assert.ok(Math.abs(res.resultAmp - 2) < 1e-12);
      assert.ok(Math.abs(res.deltaDb - 20 * Math.log10(2)) < 1e-9);
      assert.equal(res.kind, 'constructive');
    }
  });

  it('mantiene amplitud 1 en 120° y da √2 en 90°', () => {
    const r120 = superposeWaves(1, 1, 120);
    assert.ok(Math.abs(r120.resultAmp - 1) < 1e-12);
    assert.ok(Math.abs(r120.deltaDb) < 1e-9);
    assert.equal(r120.kind, 'neutral');

    const r90 = superposeWaves(1, 1, 90);
    assert.ok(Math.abs(r90.resultAmp - Math.SQRT2) < 1e-12);
    assert.ok(Math.abs(r90.deltaDb - 20 * Math.log10(Math.SQRT2)) < 1e-9);
  });

  it('cumple la identidad trigonométrica punto a punto para amplitudes y fases arbitrarias', () => {
    const cases: Array<[number, number, number]> = [
      [1, 0.75, 42],
      [1, 1.2, 165],
      [0.8, 0.8, 180],
      [1.3, 0.5, 293],
    ];
    for (const [a1, a2, deg] of cases) {
      const res = superposeWaves(a1, a2, deg);
      const phi = degToRad(deg);
      for (const t of [0, 0.37, 1.23, 2.71, 4.19]) {
        const direct = sampleWave(t, a1) + sampleWave(t + phi, a2);
        const analytic = res.resultAmp * Math.sin(t + res.resultPhaseRad);
        assert.ok(Math.abs(direct - analytic) < 1e-12);
      }
    }
  });

  it('calcula correctamente la frecuencia de corte f_max = 1000 / (6·Δt) y el error de fase', () => {
    const latencyMs = 0.25;
    const fCut = ancCutoffFreqHz(latencyMs);
    assert.ok(Math.abs(fCut - 1000 / 1.5) < 1e-10);

    const atCut = ancPerformanceAtFreq(fCut, latencyMs);
    assert.ok(Math.abs(atCut.phaseErrorDeg - 60) < 1e-9);
    assert.ok(Math.abs(atCut.resultAmp - 1) < 1e-9);
    assert.ok(Math.abs(atCut.deltaDb) < 1e-9);

    const low = ancPerformanceAtFreq(100, latencyMs);
    assert.ok(low.deltaDb < -15, `expected low < -15 dB, got ${low.deltaDb}`);

    const high = ancPerformanceAtFreq(1000, latencyMs);
    assert.ok(high.deltaDb > 0, `expected high > 0 dB (boost), got ${high.deltaDb}`);
  });

  it('modela correctamente la atenuación pasiva y la combinación ANC + almohadillas', () => {
    const pLow = passiveAttenuationDb(100);
    const pHigh = passiveAttenuationDb(2000);
    assert.ok(pHigh < pLow && pLow < 0);

    const combo = combinedAttenuationDb(105, 0.25, true, true);
    assert.ok(combo.ancClampedDb < -15);
    assert.ok(combo.totalDb < combo.passiveDb);
    assert.ok(combo.totalDb < combo.ancClampedDb);

    const highNoBoost = combinedAttenuationDb(1500, 0.25, true, true);
    assert.equal(highNoBoost.ancClampedDb, 0);
    assert.equal(highNoBoost.totalDb, highNoBoost.passiveDb);
  });
});
