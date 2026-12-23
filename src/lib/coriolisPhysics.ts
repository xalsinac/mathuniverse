// =============================================================================
// Motor físico puro: Efecto Coriolis, rotación terrestre y número de Rossby
// Sin DOM, sin enums (compatible con node --test en Node 22)
// =============================================================================

export const EARTH_OMEGA = 7.2921159e-5; // rad/s (rotación sideral de la Tierra)
export const EARTH_RADIUS_KM = 6371; // radio medio terrestre en km

const DEG_TO_RAD = Math.PI / 180;

/**
 * Velocidad lineal superficial debida a la rotación terrestre en km/h:
 * v(φ) = ω · R · cos(φ)
 */
export function earthLinearSpeedKmh(latDeg: number): number {
  const phi = latDeg * DEG_TO_RAD;
  const speedKmPerSec = EARTH_OMEGA * EARTH_RADIUS_KM * Math.cos(phi);
  return Math.max(0, speedKmPerSec * 3600);
}

/**
 * Parámetro de Coriolis f = 2ω sin(φ) en rad/s.
 * Positivo en el hemisferio Norte, 0 en el ecuador y negativo en el Sur.
 */
export function coriolisParameter(latDeg: number): number {
  return 2 * EARTH_OMEGA * Math.sin(latDeg * DEG_TO_RAD);
}

/**
 * Aceleración horizontal de Coriolis (m/s²) para un objeto/viento
 * moviéndose a `speedMs` (m/s) en la latitud `latDeg` (°).
 */
export function coriolisHorizontalAccel(speedMs: number, latDeg: number): number {
  return coriolisParameter(latDeg) * speedMs;
}

/**
 * Número de Rossby adimensional Ro = v / (|f| · L).
 * Si Ro ≪ 1–2, el efecto Coriolis domina la dinámica (huracanes, océanos).
 * Si Ro ≫ 1, Coriolis es despreciable (lavabos, balones, coches).
 */
export function rossbyNumber(
  speedMs: number,
  lengthMeters: number,
  latDeg: number,
): number {
  const absF = Math.abs(coriolisParameter(latDeg));
  if (absF < 1e-12 || lengthMeters <= 0) return Infinity;
  return Math.abs(speedMs) / (absF * lengthMeters);
}

/**
 * Convierte coordenadas del marco inercial (fuera del tiovivo)
 * al marco giratorio (pegado al tiovivo, rotado un ángulo `thetaRad`).
 */
export function inertialToRotating(
  x: number,
  y: number,
  thetaRad: number,
): [number, number] {
  const c = Math.cos(thetaRad);
  const s = Math.sin(thetaRad);
  return [x * c + y * s, -x * s + y * c];
}

/**
 * Convierte coordenadas del marco giratorio al marco inercial.
 */
export function rotatingToInertial(
  x: number,
  y: number,
  thetaRad: number,
): [number, number] {
  const c = Math.cos(thetaRad);
  const s = Math.sin(thetaRad);
  return [x * c - y * s, x * s + y * c];
}
