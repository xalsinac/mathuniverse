import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  airVsIronStats,
  doubleExpHalfWidth,
  inverseLogHeight,
  ironSlabThicknessCm,
  profileRmseM,
  singleExpHalfWidth,
  singleExpSlope,
  thermalExpansionCm,
  windStatsAtHeight,
} from '../src/lib/eiffelMath.ts';

describe('eiffelMath', () => {
  it('verifica que exponencial y logaritmo son funciones inversas exactas', () => {
    const a = 62.5;
    const k = 0.0088;
    for (const y of [0, 40, 115.7, 200, 290]) {
      const x = singleExpHalfWidth(y, a, k);
      const yBack = inverseLogHeight(x, a, k);
      assert.ok(Math.abs(yBack - y) < 1e-9, `y=${y}, back=${yBack}`);
    }
  });

  it('cumple la ecuación diferencial dx/dy = -k · x(y)', () => {
    const a = 62.5;
    const k = 0.0091;
    for (const y of [0, 50, 120, 240, 300]) {
      const x = singleExpHalfWidth(y, a, k);
      const slope = singleExpSlope(y, a, k);
      assert.ok(Math.abs(slope - -k * x) < 1e-12);
    }
  });

  it('la doble exponencial es continua en y = 75 m y mejora el RMSE respecto a la simple', () => {
    const left = doubleExpHalfWidth(75 - 1e-7);
    const right = doubleExpHalfWidth(75 + 1e-7);
    assert.ok(Math.abs(left - right) < 1e-4);

    const singleRmse = profileRmseM((y) => singleExpHalfWidth(y, 62.5, 0.0088));
    const doubleRmse = profileRmseM(doubleExpHalfWidth);
    assert.ok(doubleRmse < singleRmse, `double=${doubleRmse}, single=${singleRmse}`);
    assert.ok(singleRmse < 2.0, `single=${singleRmse}`);
  });

  it('ordena fuerza del viento y momento flector: eiffel < cone < rect y balanceo realista', () => {
    const eiffel = windStatsAtHeight('eiffel', 0, 120);
    const cone = windStatsAtHeight('cone', 0, 120);
    const rect = windStatsAtHeight('rect', 0, 120);

    assert.ok(eiffel.windForceKN < cone.windForceKN);
    assert.ok(cone.windForceKN < rect.windForceKN);
    assert.ok(eiffel.bendingMomentMNm < cone.bendingMomentMNm);
    assert.ok(cone.bendingMomentMNm < rect.bendingMomentMNm);

    const storm = windStatsAtHeight('eiffel', 0, 150);
    assert.ok(storm.tipSwayCm >= 4 && storm.tipSwayCm <= 10, `sway=${storm.tipSwayCm}`);
  });

  it('al subir el corte y, la fuerza y el momento flector decrecen estrictamente', () => {
    const low = windStatsAtHeight('eiffel', 0, 120);
    const mid = windStatsAtHeight('eiffel', 100, 120);
    const high = windStatsAtHeight('eiffel', 200, 120);

    assert.ok(low.windForceKN > mid.windForceKN && mid.windForceKN > high.windForceKN);
    assert.ok(low.bendingMomentMNm > mid.bendingMomentMNm && mid.bendingMomentMNm > high.bendingMomentMNm);
  });

  it('verifica las curiosidades reales: lámina de ~6 cm, aire > hierro y dilatación ~15,5 cm', () => {
    const slab = ironSlabThicknessCm();
    assert.ok(slab >= 5.8 && slab <= 6.2, `slab=${slab}`);

    const airIron = airVsIronStats();
    assert.ok(airIron.airMassTons > airIron.ironMassTons);

    const delta = thermalExpansionCm(38, -5);
    assert.ok(delta >= 15.0 && delta <= 16.0, `delta=${delta}`);
  });
});
