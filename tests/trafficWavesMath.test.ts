import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RING_LENGTH_M,
  CAR_LENGTH_M,
  createRingCars,
  triggerBrakePerturbation,
  stepRingSimulation,
  computeRingMetrics,
  fundamentalFlow,
  shockwaveSpeedKmh,
} from '../src/lib/trafficWavesMath.ts';

function minGapInRing(cars: { x: number }[]): number {
  let minGap = Infinity;
  for (let i = 0; i < cars.length; i++) {
    const lead = cars[(i + 1) % cars.length];
    const dist = ((lead.x - cars[i].x) % RING_LENGTH_M + RING_LENGTH_M) % RING_LENGTH_M;
    minGap = Math.min(minGap, dist - CAR_LENGTH_M);
  }
  return minGap;
}

test('createRingCars inicializa coches equiespaciados y a velocidad uniforme', () => {
  const cars = createRingCars(22);
  assert.equal(cars.length, 22);
  assert.ok(minGapInRing(cars) > 5);
  const m = computeRingMetrics(cars);
  assert.ok(m.speedStdKmh < 1e-6);
  assert.equal(m.state, 'fluid');
});

test('En baja densidad (N = 10) el flujo absorbe el frenazo y se recupera', () => {
  const cars = createRingCars(10);
  triggerBrakePerturbation(cars, 0, 0.75);
  for (let i = 0; i < 600; i++) {
    stepRingSimulation(cars, 1 / 30, { reactionSec: 0.7 });
  }
  const m = computeRingMetrics(cars);
  assert.ok(minGapInRing(cars) >= 0.5);
  assert.ok(m.speedStdKmh < 3, `Se esperaba flujo fluido, std=${m.speedStdKmh}`);
});

test('En alta densidad (N = 22) un solo frenazo genera un atasco fantasma persistente sin colisiones', () => {
  const cars = createRingCars(22);
  const eqSpeed = computeRingMetrics(cars).avgSpeedKmh;
  triggerBrakePerturbation(cars, 0, 1.0);
  for (let i = 0; i < 1050; i++) {
    stepRingSimulation(cars, 1 / 30, { reactionSec: 0.7 });
    assert.ok(minGapInRing(cars) >= 0.5, 'Colisión detectada');
  }
  const m = computeRingMetrics(cars);
  assert.ok(m.avgSpeedKmh < eqSpeed, `La media debe bajar: eq=${eqSpeed}, ahora=${m.avgSpeedKmh}`);
  assert.ok(m.speedStdKmh > 10, `Se esperaba atasco persistente, std=${m.speedStdKmh}`);
  assert.ok(m.minSpeedKmh < 18, `Se esperaba algún coche muy lento, min=${m.minSpeedKmh}`);
});

test('1 y 2 coches pacificadores disuelven claramente un atasco ya formado en N = 22', () => {
  const carsBase = createRingCars(22);
  triggerBrakePerturbation(carsBase, 0, 1.0);
  for (let i = 0; i < 850; i++) {
    stepRingSimulation(carsBase, 1 / 30, { reactionSec: 0.7 });
  }
  const baseStd = computeRingMetrics(carsBase).speedStdKmh;

  const cars1 = carsBase.map((c) => ({ ...c }));
  for (let i = 0; i < 1200; i++) {
    stepRingSimulation(cars1, 1 / 30, { reactionSec: 0.7, pacifierCount: 1 });
  }
  const m1 = computeRingMetrics(cars1);
  assert.ok(m1.speedStdKmh < baseStd / 3, `1 pacificador debe reducir std < ${baseStd / 3}: obtuvo ${m1.speedStdKmh}`);
  assert.ok(m1.minSpeedKmh > 25, `1 pacificador debe subir min > 25: obtuvo ${m1.minSpeedKmh}`);

  const cars2 = carsBase.map((c) => ({ ...c }));
  for (let i = 0; i < 540; i++) {
    stepRingSimulation(cars2, 1 / 30, { reactionSec: 0.7, pacifierCount: 2 });
  }
  const m2 = computeRingMetrics(cars2);
  assert.ok(m2.speedStdKmh < baseStd / 3, `2 pacificadores deben reducir std < ${baseStd / 3}: obtuvo ${m2.speedStdKmh}`);
  assert.ok(m2.minSpeedKmh > 25, `2 pacificadores deben subir min > 25: obtuvo ${m2.minSpeedKmh}`);
});

test('Diagrama fundamental Q(ρ) tiene pico intermedio y onda regresiva en congestión', () => {
  const q0 = fundamentalFlow(0).flowCarsPerHour;
  const qLow = fundamentalFlow(30).flowCarsPerHour;
  const qMid = fundamentalFlow(70).flowCarsPerHour;
  const qHigh = fundamentalFlow(140).flowCarsPerHour;

  assert.equal(q0, 0);
  assert.ok(qMid > qLow, `Q(70)=${qMid} debe superar a Q(30)=${qLow}`);
  assert.ok(qMid > qHigh, `Q(70)=${qMid} debe superar a Q(140)=${qHigh}`);
  assert.ok(shockwaveSpeedKmh(90, 130) < 0, 'La onda de choque debe tener velocidad negativa');
});
