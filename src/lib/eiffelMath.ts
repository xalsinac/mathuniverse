// =============================================================================
// Motor matemático puro: Geometría exponencial y logarítmica de la Torre Eiffel,
// integración del viento y momento flector, densidad hierro/aire y dilatación.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const TOWER_HEIGHT_M = 300;
export const BASE_HALF_WIDTH_M = 62.5; // Base real 125 × 125 m
export const IRON_MASS_TONS = 7300;
export const IRON_DENSITY_KG_M3 = 7800;
export const AIR_DENSITY_KG_M3 = 1.225;
export const IRON_ALPHA_PER_C = 12e-6; // Coeficiente de dilatación del hierro pudelado

export type TowerShape = 'rect' | 'cone' | 'eiffel';

export interface ProfilePoint {
  yM: number;
  halfWidthM: number;
}

export interface PlatformInfo extends ProfilePoint {
  name: string;
}

export const EIFFEL_PLATFORMS: PlatformInfo[] = [
  { name: '1.ª planta', yM: 57.6, halfWidthM: 35.3 },
  { name: '2.ª planta', yM: 115.7, halfWidthM: 20.5 },
  { name: '3.ª planta', yM: 276.1, halfWidthM: 5.8 },
];

export const REAL_EIFFEL_PROFILE: ProfilePoint[] = [
  { yM: 0, halfWidthM: 62.5 },
  { yM: 25, halfWidthM: 48.0 },
  { yM: 57.6, halfWidthM: 35.3 },
  { yM: 90, halfWidthM: 26.2 },
  { yM: 115.7, halfWidthM: 20.5 },
  { yM: 150, halfWidthM: 14.8 },
  { yM: 190, halfWidthM: 10.5 },
  { yM: 230, halfWidthM: 7.6 },
  { yM: 276.1, halfWidthM: 5.8 },
  { yM: 300, halfWidthM: 5.0 },
];

export interface WindStats {
  cutYM: number;
  halfWidthM: number;
  windForceKN: number;
  bendingMomentMNm: number;
  leverArmM: number;
  legAxialForceKN: number;
  shearRiskIndex: number; // 0..100+ (referencia relativa de flexión)
  tipSwayCm: number;
}

export interface AirVsIronStats {
  cylinderRadiusM: number;
  cylinderVolumeM3: number;
  airMassTons: number;
  ironMassTons: number;
  ratioAirToIron: number;
}

/** Semiancho de la torre con una exponencial simple x(y) = a · e^(−k·y). */
export function singleExpHalfWidth(yM: number, a = 62.5, k = 0.0088): number {
  return a * Math.exp(-k * yM);
}

/** Derivada dx/dy = −a·k·e^(−k·y) = −k·x(y). */
export function singleExpSlope(yM: number, a = 62.5, k = 0.0088): number {
  return -a * k * Math.exp(-k * yM);
}

/** Función inversa (torre tumbada): altura como logaritmo de la semianchura. */
export function inverseLogHeight(halfWidthM: number, a = 62.5, k = 0.0088): number {
  if (halfWidthM <= 0 || a <= 0 || k <= 0) return 0;
  return -(1 / k) * Math.log(halfWidthM / a);
}

/**
 * Modelo real en dos exponenciales empalmadas (estudio de Weidman y Pinelis):
 * en los primeros 75 m las patas se abren más rápido frente a las rachas de viento.
 */
export function doubleExpHalfWidth(yM: number): number {
  const ySplit = 75;
  const k1 = 0.0102;
  const k2 = 0.0079;
  if (yM <= ySplit) {
    return BASE_HALF_WIDTH_M * Math.exp(-k1 * yM);
  }
  const xAtSplit = BASE_HALF_WIDTH_M * Math.exp(-k1 * ySplit);
  return xAtSplit * Math.exp(-k2 * (yM - ySplit));
}

/** Error cuadrático medio (m) respecto a la silueta real de la Torre Eiffel. */
export function profileRmseM(halfWidthFn: (yM: number) => number): number {
  let sumSq = 0;
  for (const pt of REAL_EIFFEL_PROFILE) {
    const diff = halfWidthFn(pt.yM) - pt.halfWidthM;
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq / REAL_EIFFEL_PROFILE.length);
}

/** Puntuación intuitiva de ajuste 0..100 % a partir del RMSE en metros. */
export function fitScorePct(rmseM: number): number {
  return Math.max(0, Math.min(100, 100 - rmseM * 4.5));
}

/** Semiancho x(y) para las tres geometrías comparadas en el túnel de viento. */
export function towerShapeHalfWidth(shape: TowerShape, yM: number): number {
  const y = Math.max(0, Math.min(TOWER_HEIGHT_M, yM));
  if (shape === 'rect') return 34.0;
  if (shape === 'cone') return BASE_HALF_WIDTH_M * (1 - 0.92 * (y / TOWER_HEIGHT_M));
  return doubleExpHalfWidth(y);
}

/**
 * Integra el empuje del viento y el momento flector por encima de `cutYM`
 * usando la regla del trapecio (120 tramos), perfil de viento creciente con
 * la altura y factor de permeabilidad de celosía (0,25).
 */
export function windStatsAtHeight(
  shape: TowerShape,
  cutYM: number,
  windKmh: number,
): WindStats {
  const y0 = Math.max(0, Math.min(TOWER_HEIGHT_M, cutYM));
  const halfWidthM = towerShapeHalfWidth(shape, y0);
  const vMs = Math.max(0, windKmh) / 3.6;
  const q = 0.5 * AIR_DENSITY_KG_M3 * vMs * vMs;
  const dragFactor = 0.25;

  const steps = 120;
  let windForceN = 0;
  let bendingMomentNm = 0;

  if (y0 < TOWER_HEIGHT_M) {
    const ds = (TOWER_HEIGHT_M - y0) / steps;
    for (let i = 0; i <= steps; i++) {
      const s = y0 + i * ds;
      const weight = i === 0 || i === steps ? 0.5 : 1;
      const profileMul = 1 + 0.35 * (s / TOWER_HEIGHT_M);
      const df = q * dragFactor * profileMul * (2 * towerShapeHalfWidth(shape, s));
      windForceN += weight * df * ds;
      bendingMomentNm += weight * df * (s - y0) * ds;
    }
  }

  const windForceKN = windForceN / 1000;
  const bendingMomentMNm = bendingMomentNm / 1e6;
  const leverArmM = windForceN > 0 ? bendingMomentNm / windForceN : 0;
  // Reparto simplificado en el par de patas a sotavento (brazo = 2·x)
  const legAxialForceKN = halfWidthM > 0 ? bendingMomentNm / (2 * halfWidthM) / 1000 : 0;

  const shapeFlex = shape === 'eiffel' ? 1.0 : shape === 'cone' ? 1.65 : 2.8;
  // Balanceo de la cima (calibrado para ~6,5 cm en la Eiffel real a 150 km/h)
  const tipSwayCm = (bendingMomentMNm / 56) * shapeFlex;
  const shearRiskIndex =
    shape === 'eiffel'
      ? Math.min(34, (bendingMomentMNm / 360) * 18)
      : shape === 'cone'
        ? Math.min(76, (bendingMomentMNm / 360) * 42)
        : Math.min(100, (bendingMomentMNm / 360) * 58);

  return {
    cutYM: y0,
    halfWidthM,
    windForceKN,
    bendingMomentMNm,
    leverArmM,
    legAxialForceKN,
    shearRiskIndex,
    tipSwayCm,
  };
}

/** Grosor (cm) si fundiéramos las 7.300 t de hierro sobre la base de 125 × 125 m. */
export function ironSlabThicknessCm(): number {
  const ironVolM3 = (IRON_MASS_TONS * 1000) / IRON_DENSITY_KG_M3;
  const baseAreaM2 = (2 * BASE_HALF_WIDTH_M) * (2 * BASE_HALF_WIDTH_M);
  return (ironVolM3 / baseAreaM2) * 100;
}

/** Compara la masa de aire contenida en el cilindro circunscrito frente al hierro. */
export function airVsIronStats(): AirVsIronStats {
  const cylinderRadiusM = BASE_HALF_WIDTH_M * Math.SQRT2;
  const cylinderVolumeM3 = Math.PI * cylinderRadiusM * cylinderRadiusM * TOWER_HEIGHT_M;
  const airMassTons = (cylinderVolumeM3 * AIR_DENSITY_KG_M3) / 1000;
  return {
    cylinderRadiusM,
    cylinderVolumeM3,
    airMassTons,
    ironMassTons: IRON_MASS_TONS,
    ratioAirToIron: airMassTons / IRON_MASS_TONS,
  };
}

/** Dilatación térmica vertical (cm) de la torre de 300 m entre dos temperaturas. */
export function thermalExpansionCm(tempC: number, refTempC = 0): number {
  return TOWER_HEIGHT_M * 100 * IRON_ALPHA_PER_C * (tempC - refTempC);
}
