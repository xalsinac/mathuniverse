// =============================================================================
// Motor matemático y geográfico puro: Proyección de Mercator, deformaciones,
// reubicación esférica real (True Size), proyecciones equivalentes y rutas.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const EARTH_RADIUS_KM = 6371;
export const EQUATOR_KM = 2 * Math.PI * EARTH_RADIUS_KM; // ≈ 40.030 km
export const MAX_MERCATOR_LAT = 82;

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

export type LonLat = [number, number];
export type ProjectionId = 'mercator' | 'gall-peters' | 'mollweide';

export interface TrueSizeCountry {
  id: string;
  name: string;
  emoji: string;
  color: string;
  fill: string;
  centerLon: number;
  centerLat: number;
  areaKm2: number;
  fact: string;
  polygon: LonLat[];
}

export interface RoutePreset {
  id: string;
  label: string;
  fromName: string;
  toName: string;
  from: LonLat;
  to: LonLat;
  note: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function wrapLon(lonDeg: number): number {
  return ((((lonDeg + 180) % 360) + 360) % 360) - 180;
}

function shortestDeltaLon(fromLon: number, toLon: number): number {
  return ((((toLon - fromLon + 540) % 360) + 360) % 360) - 180;
}

function lonLatToVec(lonDeg: number, latDeg: number): [number, number, number] {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  const cl = Math.cos(lat);
  return [cl * Math.cos(lon), cl * Math.sin(lon), Math.sin(lat)];
}

function vecToLonLat(x: number, y: number, z: number): LonLat {
  const lat = Math.asin(clamp(z, -1, 1)) * RAD;
  const lon = Math.atan2(y, x) * RAD;
  return [wrapLon(lon), lat];
}

// =============================================================================
// 1. FÓRMULAS DE MERCATOR Y ESCALAS
// =============================================================================

/** Coordenada vertical de Mercator y(φ) = ln(tan(π/4 + φ/2)). */
export function mercatorY(latDeg: number): number {
  if (latDeg === 0) return 0;
  const lat = clamp(latDeg, -85, 85) * DEG;
  return Math.log(Math.tan(Math.PI / 4 + lat / 2));
}

/** Inversa exacta de Mercator: devuelve la latitud en grados desde y. */
export function inverseMercatorLat(y: number): number {
  return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) * RAD;
}

/** Factor de estiramiento lineal k(φ) = 1 / cos(φ). */
export function mercatorLinearScale(latDeg: number): number {
  const lat = clamp(latDeg, -85, 85) * DEG;
  return 1 / Math.cos(lat);
}

/** Factor de inflación de área k²(φ) = 1 / cos²(φ). */
export function mercatorAreaScale(latDeg: number): number {
  const k = mercatorLinearScale(latDeg);
  return k * k;
}

/** Longitud real (en km) de un paralelo completo en la latitud dada. */
export function parallelLengthKm(latDeg: number): number {
  const lat = clamp(latDeg, -90, 90) * DEG;
  return Math.max(0, EQUATOR_KM * Math.cos(lat));
}

// =============================================================================
// 2. PROYECCIONES NORMALIZADAS u ∈ [-1, 1], v ∈ [-1, 1] (v > 0 es Norte)
// =============================================================================

export function projectMercator(
  lonDeg: number,
  latDeg: number,
  maxLat = MAX_MERCATOR_LAT,
): { u: number; v: number } {
  const yMax = mercatorY(maxLat);
  const clamped = clamp(latDeg, -maxLat, maxLat);
  return {
    u: clamp(lonDeg / 180, -1, 1),
    v: mercatorY(clamped) / yMax,
  };
}

/** Proyección de Gall-Peters (cilíndrica equivalente: conserva áreas exactas). */
export function projectGallPeters(
  lonDeg: number,
  latDeg: number,
): { u: number; v: number } {
  const lat = clamp(latDeg, -90, 90) * DEG;
  return {
    u: clamp(lonDeg / 180, -1, 1),
    v: Math.sin(lat),
  };
}

/** Proyección de Mollweide (pseudocilíndrica equivalente en óvalo). */
export function projectMollweide(
  lonDeg: number,
  latDeg: number,
): { u: number; v: number } {
  const lat = clamp(latDeg, -90, 90) * DEG;
  if (Math.abs(lat) >= Math.PI / 2 - 1e-9) {
    return { u: 0, v: Math.sign(lat) };
  }
  const target = Math.PI * Math.sin(lat);
  let theta = lat;
  for (let i = 0; i < 8; i++) {
    const num = 2 * theta + Math.sin(2 * theta) - target;
    const den = 2 + 2 * Math.cos(2 * theta);
    if (Math.abs(den) < 1e-12) break;
    theta -= num / den;
  }
  return {
    u: clamp((lonDeg / 180) * Math.cos(theta), -1, 1),
    v: clamp(Math.sin(theta), -1, 1),
  };
}

export function projectPoint(
  proj: ProjectionId,
  lonDeg: number,
  latDeg: number,
): { u: number; v: number } {
  if (proj === 'gall-peters') return projectGallPeters(lonDeg, latDeg);
  if (proj === 'mollweide') return projectMollweide(lonDeg, latDeg);
  return projectMercator(lonDeg, latDeg);
}

// =============================================================================
// 3. REUBICACIÓN ESFÉRICA REAL (THE TRUE SIZE) Y CÍRCULOS DE TISSOT
// =============================================================================

/**
 * Traslada un punto (lon, lat) sobre la esfera manteniendo su tamaño y forma
 * reales cuando el centroide pasa de (fromLon, fromLat) a (toLon, toLat).
 */
export function relocatePointOnSphere(
  lonDeg: number,
  latDeg: number,
  fromLon: number,
  fromLat: number,
  toLon: number,
  toLat: number,
): LonLat {
  const [x0, y0, z0] = lonLatToVec(lonDeg - fromLon, latDeg);
  const dLat = (toLat - fromLat) * DEG;
  const cd = Math.cos(dLat);
  const sd = Math.sin(dLat);
  const x1 = x0 * cd - z0 * sd;
  const y1 = y0;
  const z1 = x0 * sd + z0 * cd;
  const [lon1, lat1] = vecToLonLat(x1, y1, z1);
  return [wrapLon(lon1 + toLon), lat1];
}

/**
 * Reubica un polígono sobre la esfera y desenvuelve las longitudes respecto a
 * `toLon` para evitar saltos horizontales al cruzar el antimeridiano.
 */
export function relocatePolygonOnSphere(
  poly: LonLat[],
  fromLon: number,
  fromLat: number,
  toLon: number,
  toLat: number,
): LonLat[] {
  return poly.map(([lon, lat]) => {
    const [rLon, rLat] = relocatePointOnSphere(lon, lat, fromLon, fromLat, toLon, toLat);
    const unwrappedLon = toLon + shortestDeltaLon(toLon, rLon);
    return [unwrappedLon, rLat];
  });
}

/**
 * Genera un círculo geodésico real sobre la esfera con radio angular dado,
 * rotado desde el Polo Norte hasta (centerLon, centerLat).
 */
export function sphericalCirclePolygon(
  centerLon: number,
  centerLat: number,
  angularRadiusDeg = 5,
  segments = 32,
): LonLat[] {
  const ringLat = 90 - angularRadiusDeg;
  const pts: LonLat[] = [];
  for (let i = 0; i <= segments; i++) {
    const az = (i / segments) * 360 - 180;
    const [lon, lat] = relocatePointOnSphere(az, ringLat, 0, 90, centerLon, centerLat);
    pts.push([lon, lat]);
  }
  return pts;
}

// =============================================================================
// 4. RUTAS ESFÉRICAS (ORTODRÓMICA) Y DE RUMBO CONSTANTE (LOXODROMA)
// =============================================================================

/** Distancia real más corta sobre la esfera terrestre (fórmula de Haversine). */
export function haversineDistanceKm(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
): number {
  const dLat = (lat2 - lat1) * DEG;
  const dLon = shortestDeltaLon(lon1, lon2) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(clamp(a, 0, 1)), Math.sqrt(clamp(1 - a, 0, 1)));
  return EARTH_RADIUS_KM * c;
}

/** Ruta más corta real (círculo máximo / ortodrómica) mediante SLERP 3D. */
export function greatCircleRoute(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
  steps = 64,
): LonLat[] {
  const v1 = lonLatToVec(lon1, lat1);
  const v2 = lonLatToVec(lon2, lat2);
  const dot = clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1);
  const omega = Math.acos(dot);

  if (omega < 1e-6) {
    return [[lon1, lat1], [lon2, lat2]];
  }

  const sinOmega = Math.sin(omega);
  const pts: LonLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;
    pts.push(
      vecToLonLat(
        a * v1[0] + b * v2[0],
        a * v1[1] + b * v2[1],
        a * v1[2] + b * v2[2],
      ),
    );
  }
  return pts;
}

/** Ruta de rumbo constante (loxodroma): línea recta exacta en Mercator. */
export function rhumbLineRoute(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
  steps = 64,
): LonLat[] {
  const y1 = mercatorY(lat1);
  const y2 = mercatorY(lat2);
  const dLon = shortestDeltaLon(lon1, lon2);
  const pts: LonLat[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lon = wrapLon(lon1 + dLon * t);
    const lat = inverseMercatorLat(y1 + (y2 - y1) * t);
    pts.push([lon, lat]);
  }
  return pts;
}

/** Distancia (km) y rumbo fijo de brújula (°) de una loxodroma. */
export function rhumbLineInfo(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
): { distanceKm: number; bearingDeg: number } {
  const cLat1 = clamp(lat1, -85, 85);
  const cLat2 = clamp(lat2, -85, 85);
  const dPhi = (cLat2 - cLat1) * DEG;
  const dPsi = mercatorY(cLat2) - mercatorY(cLat1);
  const dLon = shortestDeltaLon(lon1, lon2) * DEG;

  const q = Math.abs(dPsi) > 1e-12 ? dPhi / dPsi : Math.cos(cLat1 * DEG);
  const distanceKm = Math.hypot(dPhi, q * dLon) * EARTH_RADIUS_KM;
  const bearingDeg = ((Math.atan2(dLon, dPsi) * RAD) + 360) % 360;

  return { distanceKm, bearingDeg };
}

// =============================================================================
// 5. DATOS GEOGRÁFICOS CURADOS (CONTINENTES, PAÍSES ARRASTRABLES Y RUTAS)
// =============================================================================

export const WORLD_CONTINENTS: LonLat[][] = [
  // Norteamérica + Centroamérica
  [
    [-166, 60], [-164, 66], [-152, 70], [-136, 69], [-122, 69], [-108, 67],
    [-96, 68], [-82, 62], [-78, 52], [-66, 56], [-56, 51], [-66, 44],
    [-74, 40], [-76, 35], [-81, 26], [-83, 30], [-90, 29], [-97, 26],
    [-96, 19], [-88, 21], [-86, 15], [-80, 9], [-78, 7], [-83, 9],
    [-92, 14], [-104, 19], [-110, 24], [-116, 32], [-123, 38], [-125, 49],
    [-136, 57], [-150, 60], [-160, 56],
  ],
  // Groenlandia
  [
    [-44, 60], [-52, 65], [-56, 72], [-70, 77], [-62, 81], [-42, 82],
    [-22, 81], [-18, 75], [-22, 69], [-34, 65],
  ],
  // Sudamérica
  [
    [-78, 9], [-72, 12], [-62, 10], [-52, 5], [-48, 0], [-36, -6],
    [-35, -10], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38],
    [-65, -43], [-68, -54], [-74, -52], [-73, -40], [-71, -30], [-71, -18],
    [-81, -5], [-78, 2],
  ],
  // Europa continental
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
    [10, 57], [12, 56], [5, 60], [8, 64], [18, 70], [28, 71],
    [32, 68], [42, 66], [42, 56], [40, 48], [32, 46], [28, 42],
    [24, 37], [18, 40], [15, 43], [12, 46], [6, 43], [0, 39], [-5, 36],
  ],
  // Reino Unido + Irlanda
  [[-6, 50], [-5, 55], [-2, 58], [2, 52], [-2, 50]],
  [[-10, 52], [-9, 55], [-6, 54], [-6, 52]],
  // Islandia
  [[-24, 64], [-22, 66], [-14, 66], [-15, 64]],
  // África
  [
    [-17, 15], [-16, 21], [-10, 30], [-6, 35], [2, 37], [11, 37],
    [11, 33], [20, 32], [32, 31], [35, 25], [40, 16], [43, 12],
    [51, 11], [47, 4], [41, -4], [40, -14], [35, -24], [28, -33],
    [18, -34], [14, -22], [12, -12], [9, 0], [5, 4], [-5, 5], [-12, 8],
  ],
  // Madagascar
  [[44, -25], [45, -18], [50, -12], [49, -19], [46, -25]],
  // Asia
  [
    [28, 41], [35, 37], [36, 31], [44, 13], [52, 16], [59, 22],
    [55, 26], [48, 30], [56, 27], [68, 24], [73, 16], [77, 8],
    [81, 16], [88, 22], [95, 16], [100, 12], [103, 2], [105, 10],
    [109, 14], [109, 21], [118, 24], [122, 31], [119, 39], [127, 36],
    [129, 41], [136, 45], [141, 52], [156, 52], [160, 60], [175, 65],
    [160, 70], [140, 72], [115, 74], [90, 74], [68, 70], [42, 66],
    [42, 56], [40, 48], [36, 43],
  ],
  // Japón
  [[130, 31], [135, 34], [141, 38], [145, 44], [141, 44], [136, 37], [131, 34]],
  // Sumatra / Borneo / Nueva Guinea
  [[95, 5], [101, 0], [105, -6], [102, -6], [96, 1]],
  [[109, 1], [116, 6], [119, 1], [115, -4], [110, -3]],
  [[132, -2], [142, -3], [150, -9], [142, -9], [134, -5]],
  // Australia
  [
    [114, -22], [122, -16], [130, -12], [136, -12], [142, -11],
    [146, -18], [153, -27], [151, -34], [146, -39], [139, -36],
    [130, -32], [122, -34], [115, -34], [113, -26],
  ],
  // Nueva Zelanda
  [[167, -46], [172, -41], [177, -37], [174, -35], [172, -43]],
  // Antártida (visible en Mercator hasta -82°)
  [
    [-180, -73], [-140, -74], [-100, -72], [-64, -65], [-56, -72],
    [-20, -72], [20, -70], [60, -68], [100, -67], [140, -68],
    [170, -72], [180, -73], [180, -82], [-180, -82],
  ],
];

export const TRUE_SIZE_COUNTRIES: TrueSizeCountry[] = [
  {
    id: 'greenland',
    name: 'Groenlandia',
    emoji: '🇬🇱',
    color: '#a3e635',
    fill: 'rgba(163, 230, 53, 0.45)',
    centerLon: -42,
    centerLat: 72,
    areaKm2: 2_166_000,
    fact: 'Parece tan grande como África, ¡pero África es 14 veces mayor!',
    polygon: [
      [-44, 60], [-52, 65], [-56, 72], [-70, 77], [-62, 81], [-42, 82],
      [-22, 81], [-18, 75], [-22, 69], [-34, 65],
    ],
  },
  {
    id: 'spain',
    name: 'España',
    emoji: '🇪🇸',
    color: '#f59e0b',
    fill: 'rgba(245, 158, 11, 0.48)',
    centerLon: -3.7,
    centerLat: 40.3,
    areaKm2: 506_000,
    fact: 'Al subir España hasta Groenlandia (72° N), su área en el mapa se multiplica por 6.',
    polygon: [
      [-9.3, 42.9], [-9.2, 41.9], [-7.5, 42.1], [-7.3, 39.5], [-7.5, 37.2],
      [-5.6, 36.0], [-2.1, 36.8], [-0.4, 38.3], [0.2, 39.5], [1.8, 41.2],
      [3.3, 42.3], [-1.8, 43.3], [-4.8, 43.4], [-8.4, 43.6],
    ],
  },
  {
    id: 'russia',
    name: 'Rusia',
    emoji: '🇷🇺',
    color: '#38bdf8',
    fill: 'rgba(56, 189, 248, 0.42)',
    centerLon: 95,
    centerLat: 62,
    areaKm2: 17_100_000,
    fact: 'Es el país más grande del mundo, pero en el ecuador solo ocupa poco más de la mitad de África.',
    polygon: [
      [29, 60], [32, 68], [44, 67], [60, 69], [72, 72], [95, 74],
      [118, 73], [142, 72], [166, 69], [176, 65], [162, 59], [156, 52],
      [141, 52], [134, 44], [128, 44], [120, 50], [106, 50], [88, 49],
      [74, 54], [60, 50], [46, 46], [38, 48], [32, 52],
    ],
  },
  {
    id: 'brazil',
    name: 'Brasil',
    emoji: '🇧🇷',
    color: '#22c55e',
    fill: 'rgba(34, 197, 94, 0.45)',
    centerLon: -52,
    centerLat: -10,
    areaKm2: 8_515_000,
    fact: 'Es 4 veces más grande que Groenlandia, aunque en Mercator parecen al revés.',
    polygon: [
      [-60, 5], [-52, 4], [-48, 0], [-36, -6], [-35, -10], [-39, -15],
      [-41, -22], [-48, -26], [-53, -33], [-57, -28], [-58, -18], [-64, -12],
      [-72, -8], [-70, 0], [-65, 2],
    ],
  },
  {
    id: 'australia',
    name: 'Australia',
    emoji: '🇦🇺',
    color: '#fb7185',
    fill: 'rgba(251, 113, 133, 0.44)',
    centerLon: 134,
    centerLat: -25,
    areaKm2: 7_690_000,
    fact: 'Súbela a Europa o Groenlandia: verás que Australia es más grande que casi toda Europa junta.',
    polygon: [
      [114, -22], [122, -16], [130, -12], [136, -12], [142, -11],
      [146, -18], [153, -27], [151, -34], [146, -39], [139, -36],
      [130, -32], [122, -34], [115, -34], [113, -26],
    ],
  },
  {
    id: 'africa',
    name: 'África',
    emoji: '🌍',
    color: '#eab308',
    fill: 'rgba(234, 179, 8, 0.44)',
    centerLon: 20,
    centerLat: 2,
    areaKm2: 30_370_000,
    fact: 'Es tan colosal (30,4 M km²) que dentro caben EE. UU., China, India y casi toda Europa.',
    polygon: [
      [-17, 15], [-16, 21], [-10, 30], [-6, 35], [2, 37], [11, 37],
      [11, 33], [20, 32], [32, 31], [35, 25], [40, 16], [43, 12],
      [51, 11], [47, 4], [41, -4], [40, -14], [35, -24], [28, -33],
      [18, -34], [14, -22], [12, -12], [9, 0], [5, 4], [-5, 5], [-12, 8],
    ],
  },
];

export const ROUTE_PRESETS: RoutePreset[] = [
  {
    id: 'mad-nyc',
    label: 'Madrid → Nueva York',
    fromName: 'Madrid',
    toName: 'Nueva York',
    from: [-3.7, 40.4],
    to: [-74.0, 40.7],
    note: 'Aunque ambos están casi a la misma latitud (40° N), el avión sube por Canadá porque la Tierra es curva.',
  },
  {
    id: 'lon-tok',
    label: 'Londres → Tokio',
    fromName: 'Londres',
    toName: 'Tokio',
    from: [-0.1, 51.5],
    to: [139.7, 35.7],
    note: 'La ruta más corta pasa muy al norte (Escandinavia y Siberia), ahorrando más de 1.100 km respecto a la recta.',
  },
  {
    id: 'mad-lax',
    label: 'Madrid → Los Ángeles',
    fromName: 'Madrid',
    toName: 'Los Ángeles',
    from: [-3.7, 40.4],
    to: [-118.2, 34.0],
    note: 'Por eso en los vuelos a California ves Groenlandia por la ventanilla aunque no esté «de camino» en un mapa plano.',
  },
  {
    id: 'syd-scl',
    label: 'Sídney → Santiago',
    fromName: 'Sídney',
    toName: 'Santiago',
    from: [151.2, -33.9],
    to: [-70.6, -33.4],
    note: 'En el hemisferio sur pasa lo mismo al revés: la ruta corta se curva hacia la Antártida.',
  },
];

/** Hitos didácticos de latitud para la gráfica de deformación. */
export const LATITUDE_MILESTONES: { lat: number; label: string; color: string }[] = [
  { lat: 0, label: 'Ecuador', color: '#a3e635' },
  { lat: 40, label: 'España', color: '#f59e0b' },
  { lat: 55, label: 'R. Unido', color: '#38bdf8' },
  { lat: 72, label: 'Groenlandia', color: '#fb7185' },
  { lat: 78, label: 'Svalbard', color: '#c084fc' },
];
