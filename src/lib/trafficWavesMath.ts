// =============================================================================
// Motor físico puro: Atascos fantasma en autopista circular (Bando-Sugiyama / FVDM)
// Incluye coche pacificador (Stern et al., 2018) y Diagrama Fundamental Q(ρ).
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const RING_LENGTH_M = 260;
export const CAR_LENGTH_M = 4.5;
export const V_MAX_MS = 16.5; // ≈ 59,4 km/h
export const S_CRIT_M = 6.0;
export const S_WIDTH_M = 4.2;

export interface TrafficCar {
  id: number;
  x: number;
  v: number;
  acc: number;
  braking: boolean;
  brakeTimer: number;
  isPacifier: boolean;
}

export interface RingParams {
  reactionSec: number;
  vMax?: number;
  pacifierActive?: boolean;
  pacifierCount?: number;
}

export interface RingMetrics {
  avgSpeedKmh: number;
  minSpeedKmh: number;
  speedStdKmh: number;
  brakingCount: number;
  jamCenterX: number | null;
  state: 'fluid' | 'unstable' | 'jam';
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function wrapPos(x: number, length = RING_LENGTH_M): number {
  return ((x % length) + length) % length;
}

/**
 * Función de velocidad óptima de Bando-Sugiyama (m/s) según el hueco libre `gapM`.
 */
export function optimalVelocityMs(gapM: number, vMax = V_MAX_MS): number {
  if (gapM <= 0.3) return 0;
  const raw =
    (vMax / 2) *
    (Math.tanh((gapM - S_CRIT_M) / S_WIDTH_M) + Math.tanh(S_CRIT_M / S_WIDTH_M));
  return clamp(raw, 0, vMax);
}

/**
 * Crea `count` coches equiespaciados sobre el anillo en equilibrio uniforme.
 */
export function createRingCars(count: number, vMax = V_MAX_MS): TrafficCar[] {
  const n = Math.max(2, Math.floor(count));
  const spacing = RING_LENGTH_M / n;
  const gap = Math.max(0.6, spacing - CAR_LENGTH_M);
  const vEq = optimalVelocityMs(gap, vMax);

  const cars: TrafficCar[] = [];
  for (let i = 0; i < n; i++) {
    cars.push({
      id: i,
      x: i * spacing,
      v: vEq,
      acc: 0,
      braking: false,
      brakeTimer: 0,
      isPacifier: i === 0,
    });
  }
  return cars;
}

/**
 * Provoca un pequeño frenazo en el coche `carIndex` durante `durationSec` segundos.
 */
export function triggerBrakePerturbation(
  cars: TrafficCar[],
  carIndex: number,
  durationSec = 0.75,
): void {
  if (cars.length === 0) return;
  const idx = ((carIndex % cars.length) + cars.length) % cars.length;
  cars[idx].brakeTimer = Math.max(cars[idx].brakeTimer, durationSec);
}

/**
 * Integra la simulación FVDM (Full Velocity Difference Model) con subpasos
 * fijos de ≤ 0.04 s y protección física estricta contra colisiones.
 */
export function stepRingSimulation(
  cars: TrafficCar[],
  dtSec: number,
  params: RingParams,
): void {
  const n = cars.length;
  if (n < 2 || dtSec <= 0) return;

  const vMax = params.vMax ?? V_MAX_MS;
  const reaction = clamp(params.reactionSec, 0.18, 1.4);
  const alpha = 1 / reaction;
  const lambda = 0.62;
  const pacCount = params.pacifierCount ?? (params.pacifierActive ? 1 : 0);
  const pacIdx2 = pacCount >= 2 ? Math.floor(n / 2) : -1;

  // Velocidad de equilibrio global del anillo (usada por el coche pacificador)
  const avgGap = Math.max(0.6, RING_LENGTH_M / n - CAR_LENGTH_M);
  const vRingEq = optimalVelocityMs(avgGap, vMax);

  const maxStep = 0.04;
  const steps = Math.max(1, Math.ceil(dtSec / maxStep));
  const h = dtSec / steps;

  const accels = new Array<number>(n).fill(0);

  for (let s = 0; s < steps; s++) {
    // 1. Calcular aceleraciones simultáneamente
    for (let i = 0; i < n; i++) {
      const car = cars[i];
      const lead = cars[(i + 1) % n];
      const rawDist = wrapPos(lead.x - car.x);
      const gap = rawDist - CAR_LENGTH_M;

      const isThisPacifier =
        pacCount > 0 && (i === 0 || (pacCount >= 2 && i === pacIdx2));

      let acc: number;
      if (car.brakeTimer > 0) {
        acc = car.v > 2.2 ? -4.2 : -1.0;
        car.brakeTimer = Math.max(0, car.brakeTimer - h);
      } else if (isThisPacifier) {
        // Controlador tipo FollowerStopper (Stern et al., 2018)
        const vCruise = vRingEq * 0.95;
        let vTarget = vCruise;
        if (gap < 3.0) {
          vTarget = Math.min(lead.v, vCruise * 0.3);
        } else if (gap < 12.0) {
          const blend = (gap - 3.0) / 9.0;
          vTarget = Math.min(vCruise, lead.v + blend * (vCruise - lead.v));
        }
        acc = clamp(2.2 * (vTarget - car.v) + 0.35 * (lead.v - car.v), -3.0, 1.8);
      } else {
        const vOpt = optimalVelocityMs(gap, vMax);
        acc = alpha * (vOpt - car.v) + lambda * (lead.v - car.v);
        acc = clamp(acc, -6.5, 2.2);
      }

      accels[i] = acc;
    }

    // 2. Avanzar velocidades y posiciones
    const prevX = cars.map((c) => c.x);
    for (let i = 0; i < n; i++) {
      const car = cars[i];
      car.acc = accels[i];
      const nextV = clamp(car.v + car.acc * h, 0, vMax);
      car.x = wrapPos(prevX[i] + ((car.v + nextV) * 0.5) * h);
      car.v = nextV;
    }

    // 3. Garantía física anticolisión (gap mínimo 0.6 m)
    const minSpacing = CAR_LENGTH_M + 0.6;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n; i++) {
        const car = cars[i];
        const lead = cars[(i + 1) % n];
        const dist = wrapPos(lead.x - car.x);
        if (dist < minSpacing) {
          car.x = wrapPos(lead.x - minSpacing);
          car.v = Math.min(car.v, lead.v);
          car.acc = Math.min(car.acc, -1.2);
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const car = cars[i];
      car.braking = car.acc < -0.65 || car.brakeTimer > 0;
    }
  }
}

/**
 * Calcula estadísticas en vivo y detecta la posición del atasco fantasma.
 */
export function computeRingMetrics(cars: TrafficCar[]): RingMetrics {
  const n = cars.length;
  if (n === 0) {
    return {
      avgSpeedKmh: 0,
      minSpeedKmh: 0,
      speedStdKmh: 0,
      brakingCount: 0,
      jamCenterX: null,
      state: 'fluid',
    };
  }

  let sum = 0;
  let minV = Infinity;
  let brakingCount = 0;
  let slowSin = 0;
  let slowCos = 0;
  let slowCount = 0;

  for (const car of cars) {
    const kmh = car.v * 3.6;
    sum += kmh;
    if (kmh < minV) minV = kmh;
    if (car.braking) brakingCount++;
    if (car.v < 5.5) {
      const ang = (car.x / RING_LENGTH_M) * Math.PI * 2;
      slowSin += Math.sin(ang);
      slowCos += Math.cos(ang);
      slowCount++;
    }
  }

  const avg = sum / n;
  let varSum = 0;
  for (const car of cars) {
    const d = car.v * 3.6 - avg;
    varSum += d * d;
  }
  const std = Math.sqrt(varSum / n);

  let jamCenterX: number | null = null;
  if (slowCount >= 3) {
    const ang = ((Math.atan2(slowSin, slowCos) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    jamCenterX = (ang / (Math.PI * 2)) * RING_LENGTH_M;
  }

  let state: 'fluid' | 'unstable' | 'jam' = 'fluid';
  if (std > 6.5 || minV < 14) state = 'jam';
  else if (std > 2.8 || brakingCount >= 2) state = 'unstable';

  return {
    avgSpeedKmh: avg,
    minSpeedKmh: minV === Infinity ? 0 : minV,
    speedStdKmh: std,
    brakingCount,
    jamCenterX,
    state,
  };
}

/**
 * Diagrama Fundamental: flujo Q(ρ) = ρ · v(ρ) en coches/hora para una densidad ρ (coches/km).
 */
export function fundamentalFlow(
  densityCarsPerKm: number,
  vMax = V_MAX_MS,
): { density: number; speedKmh: number; flowCarsPerHour: number; gapM: number } {
  const rho = Math.max(0, densityCarsPerKm);
  if (rho < 0.01) {
    return { density: 0, speedKmh: vMax * 3.6, flowCarsPerHour: 0, gapM: Infinity };
  }
  const spacing = 1000 / rho;
  const gapM = Math.max(0, spacing - CAR_LENGTH_M);
  const speedKmh = optimalVelocityMs(gapM, vMax) * 3.6;
  const flowCarsPerHour = rho * speedKmh;
  return { density: rho, speedKmh, flowCarsPerHour, gapM };
}

/**
 * Velocidad aproximada de propagación de la onda de choque c = ΔQ / Δρ (km/h).
 * Negativa en la rama congestionada = el atasco retrocede.
 */
export function shockwaveSpeedKmh(rho1: number, rho2: number, vMax = V_MAX_MS): number {
  const dRho = rho2 - rho1;
  if (Math.abs(dRho) < 1e-6) return 0;
  const q1 = fundamentalFlow(rho1, vMax).flowCarsPerHour;
  const q2 = fundamentalFlow(rho2, vMax).flowCarsPerHour;
  return (q2 - q1) / dRho;
}
