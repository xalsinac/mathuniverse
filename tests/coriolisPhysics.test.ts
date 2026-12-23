import test from 'node:test';
import assert from 'node:assert/strict';
import {
  coriolisHorizontalAccel,
  coriolisParameter,
  earthLinearSpeedKmh,
  inertialToRotating,
  rossbyNumber,
  rotatingToInertial,
} from '../src/lib/coriolisPhysics.ts';

test('Velocidad lineal terrestre en ecuador, 60° y polos', () => {
  const vEq = earthLinearSpeedKmh(0);
  const v60 = earthLinearSpeedKmh(60);
  const vPole = earthLinearSpeedKmh(90);

  assert.ok(vEq > 1650 && vEq < 1690, `Ecuador esperado ~1670 km/h, obtuvo ${vEq}`);
  assert.ok(Math.abs(v60 - vEq * 0.5) < 1e-6, `60° debe ser exactamente la mitad del ecuador`);
  assert.ok(vPole < 1e-6, `Polos deben ser 0, obtuvo ${vPole}`);
});

test('Parámetro y aceleración de Coriolis son nulos en ecuador y opuestos entre hemisferios', () => {
  assert.equal(coriolisParameter(0), 0);
  assert.equal(coriolisHorizontalAccel(50, 0), 0);

  const fN = coriolisParameter(30);
  const fS = coriolisParameter(-30);
  assert.ok(fN > 0);
  assert.ok(Math.abs(fN + fS) < 1e-12);

  const aN = coriolisHorizontalAccel(40, 25);
  const aS = coriolisHorizontalAccel(40, -25);
  assert.ok(Math.abs(aN + aS) < 1e-12);
});

test('Número de Rossby separa correctamente un huracán de un lavabo', () => {
  const roHurricane = rossbyNumber(50, 500_000, 25); // 50 m/s, 500 km, 25° N
  const roSink = rossbyNumber(0.5, 0.4, 40); // 0.5 m/s, 40 cm, 40° N

  assert.ok(roHurricane < 2, `Esperaba Ro huracán < 2, obtuvo ${roHurricane}`);
  assert.ok(roSink > 5000, `Esperaba Ro lavabo > 5000, obtuvo ${roSink}`);
  assert.equal(rossbyNumber(10, 100, 0), Infinity);
});

test('inertialToRotating y rotatingToInertial son inversas exactas', () => {
  const samples: [number, number, number][] = [
    [1, 0, 0.4],
    [0.5, -0.8, 1.9],
    [-1.2, 0.3, -2.3],
    [2.1, 1.7, Math.PI / 3],
  ];

  for (const [x, y, th] of samples) {
    const [rx, ry] = inertialToRotating(x, y, th);
    const [ix, iy] = rotatingToInertial(rx, ry, th);
    assert.ok(Math.abs(ix - x) < 1e-9);
    assert.ok(Math.abs(iy - y) < 1e-9);
  }
});
