import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_JUMP_VY,
  G,
  aerodynamicDragForceN,
  earthJumpDemo,
  jumpFlightTime,
  jumpMaxHeight,
  kmhToMs,
  parabolaCoefficients,
  simulateJumpTrajectory,
} from '../src/lib/trainJumpMath.ts';

describe('trainJumpMath', () => {
  it('mantiene desfase exactamente 0 dentro del vagón y en el techo en vacío', () => {
    for (const scenario of ['inside', 'roof-vacuum'] as const) {
      const res = simulateJumpTrajectory({ speedKmh: 180, scenario });
      assert.equal(res.landingOffsetM, 0);
      assert.ok(Math.abs(res.jumperTravelM - res.trainTravelM) < 1e-9);
      assert.ok(res.trainTravelM > 30);
      assert.equal(res.dragForceN, 0);
      assert.equal(res.windSpeedKmh, 0);
    }
  });

  it('el viento real en el techo frena al saltador y crece con v²', () => {
    const res120 = simulateJumpTrajectory({ speedKmh: 120, scenario: 'roof-air' });
    const res240 = simulateJumpTrajectory({ speedKmh: 240, scenario: 'roof-air' });

    assert.ok(
      res120.landingOffsetM < -0.5,
      `A 120 km/h en el techo debería caer atrás (>0.5 m): ${res120.landingOffsetM}`,
    );
    assert.ok(
      res240.landingOffsetM < res120.landingOffsetM * 3,
      `A 240 km/h el retraso debe ser mucho mayor que a 120 km/h`,
    );

    const f120 = aerodynamicDragForceN(120);
    const f240 = aerodynamicDragForceN(240);
    assert.ok(Math.abs(f240 / f120 - 4) < 1e-6, 'La fuerza aerodinámica debe cuadrar con v²');
  });

  it('al frenar el tren caes por delante y al acelerar caes por detrás según ±1/2·a·t²', () => {
    const T = jumpFlightTime(DEFAULT_JUMP_VY, G);
    const brakeRes = simulateJumpTrajectory({
      speedKmh: 140,
      scenario: 'brake',
      brakeAccel: 3.5,
    });
    const accelRes = simulateJumpTrajectory({
      speedKmh: 140,
      scenario: 'accelerate',
      accelValue: 2.5,
    });

    const expectedBrake = 0.5 * 3.5 * T * T;
    const expectedAccel = -0.5 * 2.5 * T * T;

    assert.ok(
      Math.abs(brakeRes.landingOffsetM - expectedBrake) < 0.02,
      `Frenado esperado ${expectedBrake}, real ${brakeRes.landingOffsetM}`,
    );
    assert.ok(
      Math.abs(accelRes.landingOffsetM - expectedAccel) < 0.02,
      `Aceleración esperada ${expectedAccel}, real ${accelRes.landingOffsetM}`,
    );
  });

  it('los coeficientes de la parábola cumplen y(R/2) = H y y(R) = 0', () => {
    const vTrain = kmhToMs(108); // 30 m/s exactos
    const c = parabolaCoefficients(vTrain, DEFAULT_JUMP_VY, G);
    const hExpected = jumpMaxHeight(DEFAULT_JUMP_VY, G);
    const yMid = c.b * (c.rangeM / 2) - c.a * Math.pow(c.rangeM / 2, 2);
    const yEnd = c.b * c.rangeM - c.a * Math.pow(c.rangeM, 2);

    assert.ok(Math.abs(yMid - hExpected) < 1e-9);
    assert.ok(Math.abs(yEnd) < 1e-9);
    assert.equal(c.rangeM, vTrain * jumpFlightTime(DEFAULT_JUMP_VY, G));

    const stationary = parabolaCoefficients(0, DEFAULT_JUMP_VY, G);
    assert.equal(stationary.rangeM, 0);
    assert.equal(stationary.a, 0);
  });

  it('calcula correctamente la velocidad superficial terrestre en ecuador, Madrid y polos', () => {
    const eq = earthJumpDemo(0);
    const madrid = earthJumpDemo(40.4);
    const pole = earthJumpDemo(90);

    assert.ok(Math.abs(eq.speedKmh - 1674.4) < 0.1);
    assert.ok(eq.distanceCarriedM > 330);
    assert.ok(madrid.speedKmh > 1260 && madrid.speedKmh < 1290);
    assert.ok(madrid.distanceCarriedM > 250);
    assert.equal(pole.speedKmh, 0);
    assert.equal(pole.distanceCarriedM, 0);
    assert.equal(madrid.landingOffsetM, 0);
  });
});
