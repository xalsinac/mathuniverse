// =============================================================================
// Motor puro de física y matemáticas: El salto en el tren y la inercia
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const G = 9.81; // Gravedad terrestre (m/s²)
export const DEFAULT_JUMP_VY = 3.6; // Impulso vertical típico de un salto (~0,66 m de altura)
export const AIR_RHO = 1.225; // Densidad del aire al nivel del mar (kg/m³)
export const HUMAN_CD = 1.1; // Coeficiente aerodinámico de una persona erguida
export const HUMAN_AREA = 0.65; // Sección frontal aproximada (m²)
export const HUMAN_MASS = 70; // Masa de referencia (kg)
export const EARTH_EQUATOR_KMH = 1674.4; // Velocidad tangencial en el ecuador (km/h)

export type TrainScenario =
  | 'inside'
  | 'roof-air'
  | 'roof-vacuum'
  | 'brake'
  | 'accelerate';

export interface JumpSample {
  t: number;
  progress: number;
  trainX: number;
  jumperWorldX: number;
  jumperRelX: number;
  y: number;
  vxWorld: number;
  vy: number;
  speedWorld: number;
  angleDeg: number;
}

export interface JumpSimulationResult {
  scenario: TrainScenario;
  samples: JumpSample[];
  flightTime: number;
  maxHeight: number;
  trainTravelM: number;
  jumperTravelM: number;
  landingOffsetM: number;
  dragForceN: number;
  windSpeedKmh: number;
  trainAccelMs2: number;
}

export interface ParabolaCoeffs {
  a: number;
  b: number;
  rangeM: number;
  maxHeightM: number;
}

export interface EarthJumpInfo {
  latDeg: number;
  speedKmh: number;
  speedMs: number;
  flightTime: number;
  distanceCarriedM: number;
  landingOffsetM: number;
}

export function kmhToMs(kmh: number): number {
  return kmh / 3.6;
}

export function msToKmh(ms: number): number {
  return ms * 3.6;
}

export function jumpFlightTime(jumpVy: number, g = G): number {
  if (jumpVy <= 0 || g <= 0) return 0;
  return (2 * jumpVy) / g;
}

export function jumpMaxHeight(jumpVy: number, g = G): number {
  if (jumpVy <= 0 || g <= 0) return 0;
  return (jumpVy * jumpVy) / (2 * g);
}

/** Fuerza de resistencia aerodinámica F = 1/2 · ρ · C_d · A · v² (en Newtons). */
export function aerodynamicDragForceN(speedKmh: number): number {
  const v = kmhToMs(Math.abs(speedKmh));
  return 0.5 * AIR_RHO * HUMAN_CD * HUMAN_AREA * v * v;
}

/** Coeficientes de la parábola y(x) = b·x - a·x² vista desde el andén. */
export function parabolaCoefficients(
  vTrainMs: number,
  jumpVy: number,
  g = G,
): ParabolaCoeffs {
  const maxHeightM = jumpMaxHeight(jumpVy, g);
  if (vTrainMs <= 0.001 || jumpVy <= 0 || g <= 0) {
    return { a: 0, b: 0, rangeM: 0, maxHeightM };
  }
  const tFlight = jumpFlightTime(jumpVy, g);
  return {
    a: g / (2 * vTrainMs * vTrainMs),
    b: jumpVy / vTrainMs,
    rangeM: vTrainMs * tFlight,
    maxHeightM,
  };
}

/**
 * Simula un salto vertical desde un tren que avanza inicialmente a `speedKmh`.
 * - `inside`: aire encerrado en el vagón (viento relativo 0), velocidad constante.
 * - `roof-vacuum`: encima del tren pero sin aire (Luna / vacío): cae en el mismo sitio.
 * - `roof-air`: encima del tren con aire real (F_aire ∝ v²): el viento frena al saltador.
 * - `brake`: dentro del vagón, pero el tren frena al saltar (el saltador cae delante).
 * - `accelerate`: dentro del vagón, pero el tren acelera al saltar (el saltador cae detrás).
 */
export function simulateJumpTrajectory(opts: {
  speedKmh: number;
  jumpVy?: number;
  scenario: TrainScenario;
  brakeAccel?: number;
  accelValue?: number;
  steps?: number;
}): JumpSimulationResult {
  const {
    speedKmh,
    jumpVy = DEFAULT_JUMP_VY,
    scenario,
    brakeAccel = 3.5,
    accelValue = 2.5,
    steps = 120,
  } = opts;

  const v0 = kmhToMs(Math.max(0, speedKmh));
  const flightTime = jumpFlightTime(jumpVy, G);
  const maxHeight = jumpMaxHeight(jumpVy, G);

  const trainAccelMs2 =
    scenario === 'brake'
      ? -Math.abs(brakeAccel)
      : scenario === 'accelerate'
        ? Math.abs(accelValue)
        : 0;

  const dragK = (0.5 * AIR_RHO * HUMAN_CD * HUMAN_AREA) / HUMAN_MASS;
  const hasAirDrag = scenario === 'roof-air';
  const windSpeedKmh = hasAirDrag ? Math.max(0, speedKmh) : 0;
  const dragForceN = hasAirDrag ? aerodynamicDragForceN(speedKmh) : 0;

  // Integración con paso fino (1 ms) para capturar bien el frenado cuadrático
  const dt = 0.001;
  const totalSubSteps = Math.max(1, Math.round(flightTime / dt));
  const recordEvery = Math.max(1, Math.floor(totalSubSteps / steps));

  let trainX = 0;
  let trainV = v0;
  let jumperX = 0;
  let jumperV = v0;

  const samples: JumpSample[] = [];

  const pushSample = (t: number) => {
    const progress = flightTime > 0 ? Math.min(1, t / flightTime) : 1;
    const y = Math.max(0, jumpVy * t - 0.5 * G * t * t);
    const vy = jumpVy - G * t;
    const vxWorld = jumperV;
    const speedWorld = Math.hypot(vxWorld, vy);
    const angleDeg = (Math.atan2(vy, Math.max(vxWorld, 1e-6)) * 180) / Math.PI;
    samples.push({
      t,
      progress,
      trainX,
      jumperWorldX: jumperX,
      jumperRelX: jumperX - trainX,
      y,
      vxWorld,
      vy,
      speedWorld,
      angleDeg,
    });
  };

  pushSample(0);

  for (let i = 1; i <= totalSubSteps; i += 1) {
    const t = Math.min(flightTime, i * dt);
    const stepDt = i === totalSubSteps ? flightTime - (i - 1) * dt : dt;

    // Tren: MRU salvo cuando frena o acelera en pleno salto (sin dar marcha atrás)
    if (trainAccelMs2 !== 0) {
      const nextTrainV = Math.max(0, trainV + trainAccelMs2 * stepDt);
      trainX += 0.5 * (trainV + nextTrainV) * stepDt;
      trainV = nextTrainV;
    } else {
      trainX += v0 * stepDt;
    }

    // Saltador: conserva su v0 horizontal salvo que haya viento exterior en el techo
    if (hasAirDrag && jumperV > 0) {
      // RK2 (punto medio) para a_x = -dragK · v · |v|
      const a1 = -dragK * jumperV * Math.abs(jumperV);
      const vMid = Math.max(0, jumperV + 0.5 * a1 * stepDt);
      const a2 = -dragK * vMid * Math.abs(vMid);
      const nextV = Math.max(0, jumperV + a2 * stepDt);
      jumperX += 0.5 * (jumperV + nextV) * stepDt;
      jumperV = nextV;
    } else {
      jumperX += v0 * stepDt;
    }

    if (i % recordEvery === 0 || i === totalSubSteps) {
      pushSample(t);
    }
  }

  // En escenarios de velocidad constante sin rozamiento, forzamos exactitud numérica 0
  if (scenario === 'inside' || scenario === 'roof-vacuum') {
    for (const s of samples) {
      s.jumperWorldX = s.trainX;
      s.jumperRelX = 0;
      s.vxWorld = v0;
    }
  }

  const last = samples[samples.length - 1];
  return {
    scenario,
    samples,
    flightTime,
    maxHeight,
    trainTravelM: last.trainX,
    jumperTravelM: last.jumperWorldX,
    landingOffsetM: last.jumperRelX,
    dragForceN,
    windSpeedKmh,
    trainAccelMs2,
  };
}

/** Velocidad tangencial de la superficie terrestre según la latitud (km/h). */
export function earthSurfaceSpeedKmh(latDeg: number): number {
  const clamped = Math.max(-90, Math.min(90, latDeg));
  if (Math.abs(clamped) >= 90) return 0;
  const rad = (clamped * Math.PI) / 180;
  const c = Math.cos(rad);
  return EARTH_EQUATOR_KMH * (c < 1e-12 ? 0 : c);
}

/** Resumen de un salto vertical realizado en una latitud terrestre dada. */
export function earthJumpDemo(latDeg: number, jumpVy = DEFAULT_JUMP_VY): EarthJumpInfo {
  const speedKmh = earthSurfaceSpeedKmh(latDeg);
  const speedMs = kmhToMs(speedKmh);
  const flightTime = jumpFlightTime(jumpVy, G);
  return {
    latDeg,
    speedKmh,
    speedMs,
    flightTime,
    distanceCarriedM: speedMs * flightTime,
    landingOffsetM: 0,
  };
}
