// =============================================================================
// MOTOR MATEMÁTICO — HIPATIA Y LAS CURVAS DEL CONO (MATH STORIES)
// =============================================================================

export const CONE_WALL_DEG = 60;
export const SLICE_Z0 = -0.58;
export const CONE_MAX_Z = 1.25;

// Pendiente del radio respecto a la altura z: semiángulo en el vértice = 90° - 60° = 30°
export const CONE_K = Math.tan(((90 - CONE_WALL_DEG) * Math.PI) / 180);

export type ConicKind = 'circle' | 'ellipse' | 'parabola' | 'hyperbola';

export interface ConicClassification {
  kind: ConicKind;
  labelEs: string;
  eccentricity: number;
  tiltDeg: number;
  badgeColor: string;
  shortDesc: string;
  realWorld: string;
}

export interface ConicPoint {
  u: number;
  v: number;
  x: number;
  y: number;
  z: number;
}

export interface ConicSliceResult {
  kind: ConicKind;
  tiltDegUsed: number;
  branches: ConicPoint[][];
}

/**
 * Clasifica la sección cónica obtenida al inclinar el plano de corte `tiltDeg`
 * grados respecto a la horizontal sobre un cono de pared a `CONE_WALL_DEG` (60°).
 */
export function classifyConic(tiltDeg: number): ConicClassification {
  const clamped = Math.max(0, Math.min(90, tiltDeg));
  const rawE =
    Math.sin((clamped * Math.PI) / 180) /
    Math.sin((CONE_WALL_DEG * Math.PI) / 180);

  if (clamped <= 0.5) {
    return {
      kind: 'circle',
      labelEs: 'Circunferencia',
      eccentricity: rawE < 1e-9 ? 0 : 0,
      tiltDeg: clamped,
      badgeColor: '#0284c7',
      shortDesc: 'El cuchillo corta totalmente plano (0°): todos los puntos equidistan del centro.',
      realWorld: 'Ruedas, iris, anillos y cortes transversales de un cilindro o cono.',
    };
  }

  if (clamped < CONE_WALL_DEG - 0.5) {
    return {
      kind: 'ellipse',
      labelEs: 'Elipse',
      eccentricity: rawE,
      tiltDeg: clamped,
      badgeColor: '#d97706',
      shortDesc: 'El plano inclina menos que la pared del cono (60°): la curva sigue cerrada y se estira.',
      realWorld: 'Órbitas de los planetas alrededor del Sol (primera ley de Kepler).',
    };
  }

  if (clamped <= CONE_WALL_DEG + 0.5) {
    return {
      kind: 'parabola',
      labelEs: 'Parábola',
      eccentricity: 1,
      tiltDeg: clamped,
      badgeColor: '#be123c',
      shortDesc: 'Justo paralelo a la pared del cono (60°): el lazo se abre hacia el infinito.',
      realWorld: 'Antenas parabólicas, faros de coche y trayectoria de un tiro libre.',
    };
  }

  return {
    kind: 'hyperbola',
    labelEs: 'Hipérbola',
    eccentricity: rawE,
    tiltDeg: clamped,
    badgeColor: '#7c3aed',
    shortDesc: 'Más empinado que la pared del cono (> 60°): el plano atraviesa los dos conos opuestos.',
    realWorld: 'Cometas interestelares que visitan el Sol una sola vez y escapan.',
  };
}

function toPoint(u: number, v: number, cosT: number, sinT: number): ConicPoint {
  return {
    u,
    v,
    x: u * cosT,
    y: v,
    z: SLICE_Z0 + u * sinT,
  };
}

/**
 * Muestrea exactamente la intersección del cono doble x² + y² = k²·z² con el plano
 * (x, y, z) = (u·cos θ, v, z₀ + u·sin θ).
 */
export function sampleConicSlice(tiltDeg: number, samples = 72): ConicSliceResult {
  const cls = classifyConic(tiltDeg);
  const count = Math.max(12, Math.round(samples));

  // Para la parábola usamos exactamente CONE_WALL_DEG para garantizar la ecuación exacta del cono
  const thetaDeg = cls.kind === 'parabola' ? CONE_WALL_DEG : cls.tiltDeg;
  const rad = (thetaDeg * Math.PI) / 180;
  const cosT = Math.cos(rad);
  const sinT = Math.sin(rad);

  const k2 = CONE_K * CONE_K;
  const A = k2 * sinT * sinT - cosT * cosT;
  const B = 2 * k2 * SLICE_Z0 * sinT;
  const C = k2 * SLICE_Z0 * SLICE_Z0;

  if (cls.kind === 'circle' || cls.kind === 'ellipse') {
    const disc = Math.max(0, B * B - 4 * A * C);
    const uc = -B / (2 * A);
    const a = Math.sqrt(disc) / (2 * Math.abs(A));
    const b = Math.sqrt(Math.max(0, -disc / (4 * A)));
    const loop: ConicPoint[] = [];
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * 2 * Math.PI;
      const u = uc + a * Math.cos(t);
      const v = b * Math.sin(t);
      loop.push(toPoint(u, v, cosT, sinT));
    }
    return { kind: cls.kind, tiltDegUsed: thetaDeg, branches: [loop] };
  }

  if (cls.kind === 'parabola') {
    const uMin = (-CONE_MAX_Z - SLICE_Z0) / sinT;
    const vMax = Math.sqrt(Math.max(0, B * uMin + C));
    const branch: ConicPoint[] = [];
    for (let i = 0; i <= count; i++) {
      const v = -vMax + (2 * vMax * i) / count;
      const u = (v * v - C) / B;
      branch.push(toPoint(u, v, cosT, sinT));
    }
    return { kind: 'parabola', tiltDegUsed: thetaDeg, branches: [branch] };
  }

  // Hipérbola (dos ramas: cono inferior z < 0 y cono superior z > 0)
  const disc = Math.max(0, B * B - 4 * A * C);
  const branches: ConicPoint[][] = [];

  // Rama inferior (z < 0)
  const uLowLim = (-CONE_MAX_Z - SLICE_Z0) / sinT;
  const v2Low = A * uLowLim * uLowLim + B * uLowLim + C;
  if (v2Low >= 0) {
    const vMaxLow = Math.sqrt(v2Low);
    const lower: ConicPoint[] = [];
    for (let i = 0; i <= count; i++) {
      const v = -vMaxLow + (2 * vMaxLow * i) / count;
      const u = (-B - Math.sqrt(disc + 4 * A * v * v)) / (2 * A);
      lower.push(toPoint(u, v, cosT, sinT));
    }
    branches.push(lower);
  }

  // Rama superior (z > 0)
  const uHighLim = (CONE_MAX_Z - SLICE_Z0) / sinT;
  const v2High = A * uHighLim * uHighLim + B * uHighLim + C;
  if (v2High >= 0) {
    const vMaxHigh = Math.sqrt(v2High);
    const upper: ConicPoint[] = [];
    for (let i = 0; i <= count; i++) {
      const v = -vMaxHigh + (2 * vMaxHigh * i) / count;
      const u = (-B + Math.sqrt(disc + 4 * A * v * v)) / (2 * A);
      upper.push(toPoint(u, v, cosT, sinT));
    }
    branches.push(upper);
  }

  return { kind: 'hyperbola', tiltDegUsed: thetaDeg, branches };
}

export interface ConicPreset {
  id: ConicKind;
  tiltDeg: number;
  label: string;
}

export const CONIC_PRESETS: ConicPreset[] = [
  { id: 'circle', tiltDeg: 0, label: 'Circunferencia · 0°' },
  { id: 'ellipse', tiltDeg: 36, label: 'Elipse · 36°' },
  { id: 'parabola', tiltDeg: 60, label: 'Parábola · 60° ★' },
  { id: 'hyperbola', tiltDeg: 78, label: 'Hipérbola · 78°' },
];

export interface ConicApplication {
  id: string;
  tabLabel: string;
  kicker: string;
  title: string;
  era: string;
  description: string;
  highlight: string;
}

export const CONIC_APPLICATIONS: ConicApplication[] = [
  {
    id: 'orbitas',
    tabLabel: 'Órbitas · Elipse',
    kicker: 'Astronomía · 1609',
    title: 'Los planetas viajan en elipses',
    era: 'Johannes Kepler',
    description:
      'Durante siglos se supuso que las órbitas eran círculos perfectos. Al comparar datos de Marte, Kepler comprendió que eran elipses con el Sol en uno de los focos: exactamente la misma curva que Hipatia estudió en Alejandría.',
    highlight: '0 < e < 1 · Trayectoria cerrada que se repite',
  },
  {
    id: 'antenas',
    tabLabel: 'Antenas · Parábola',
    kicker: 'Óptica y telecomunicaciones',
    title: 'Concentrar todo en un solo punto',
    era: 'Propiedad focal',
    description:
      'Cualquier rayo de luz o señal de radio que llega paralelo al eje de una parábola rebota hacia su foco exacto. Por eso las antenas parabólicas captan señales débiles del espacio y los faros proyectan haces paralelos.',
    highlight: 'e = 1 · Un único foco reflector perfecto',
  },
  {
    id: 'cometas',
    tabLabel: 'Cometas · Hipérbola',
    kicker: 'Mecánica celeste',
    title: 'Visitantes que nunca vuelven',
    era: 'Vuelos de escape',
    description:
      'Cuando un objeto interestelar (como ʻOumuamua) o una sonda rápida supera la velocidad de escape solar, su trayectoria se abre en una hipérbola: gira una sola vez alrededor de la estrella y se pierde en el espacio.',
    highlight: 'e > 1 · Curva abierta de un solo paso',
  },
  {
    id: 'astrolabio',
    tabLabel: 'Astrolabio · Hipatia',
    kicker: 'Alejandría · c. 400 d.C.',
    title: 'El ordenador analógico del cielo',
    era: 'Proyección estereográfica',
    description:
      'En sus cartas, Sinesio de Cirene pidió a Hipatia ayuda para construir un astrolabio plano: un disco de bronce que proyecta los círculos de la esfera celeste sobre un plano para medir la altura de las estrellas y la hora.',
    highlight: 'Instrumento real documentado en el epistolario de Sinesio',
  },
];
