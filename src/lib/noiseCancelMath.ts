// =============================================================================
// Motor matemático puro: Cancelación activa de ruido (ANC), superposición de
// ondas senoidales, fasores, error de fase por retardo DSP y atenuación pasiva.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const SPEED_OF_SOUND_MPS = 343; // Aire a 20 °C

export type SceneId = 'plane' | 'train' | 'ac' | 'voice';
export type InterferenceKind = 'destructive' | 'partial' | 'neutral' | 'constructive';

export interface SoundScene {
  id: SceneId;
  name: string;
  emoji: string;
  freqHz: number;
  harmonics: number[];
  shortDesc: string;
  color: string;
}

export const SOUND_SCENES: SoundScene[] = [
  {
    id: 'plane',
    name: 'Avión',
    emoji: '✈️',
    freqHz: 105,
    harmonics: [1, 0.38, 0.16],
    shortDesc: 'Zumbido grave constante de turbinas.',
    color: '#38bdf8',
  },
  {
    id: 'train',
    name: 'Metro',
    emoji: '🚆',
    freqHz: 145,
    harmonics: [1, 0.45, 0.22],
    shortDesc: 'Ronroneo metálico de vías y túnel.',
    color: '#fbbf24',
  },
  {
    id: 'ac',
    name: 'Aire',
    emoji: '❄️',
    freqHz: 80,
    harmonics: [1, 0.3, 0.1],
    shortDesc: 'Zumbido muy grave de ventilador.',
    color: '#a3e635',
  },
  {
    id: 'voice',
    name: 'Voz',
    emoji: '🗣️',
    freqHz: 950,
    harmonics: [1, 0.28, 0.12],
    shortDesc: 'Frecuencias rápidas que cambian sin parar.',
    color: '#fb7185',
  },
];

export interface SuperpositionResult {
  resultAmp: number;
  resultPhaseRad: number;
  ratio: number;
  reductionPct: number;
  deltaDb: number;
  isTotalSilence: boolean;
  kind: InterferenceKind;
}

export interface AncPerformanceResult extends SuperpositionResult {
  freqHz: number;
  latencyMs: number;
  phaseErrorDeg: number;
  wavelengthM: number;
}

export interface CombinedAttenuationResult {
  ancRawDb: number;
  ancClampedDb: number;
  passiveDb: number;
  totalDb: number;
}

/** Convierte grados sexagesimales a radianes. */
export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Muestra una onda senoidal en la fase dada (en radianes). */
export function sampleWave(phase: number, amp = 1): number {
  return amp * Math.sin(phase);
}

/**
 * Superposición analítica exacta de:
 *   y₁(t) = amp1 · sin(ωt)
 *   y₂(t) = amp2 · sin(ωt + φ)
 * con φ en grados.
 */
export function superposeWaves(amp1: number, amp2: number, phaseDeg: number): SuperpositionResult {
  const phi = degToRad(phaseDeg);
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const resultAmp = Math.sqrt(Math.max(0, amp1 * amp1 + amp2 * amp2 + 2 * amp1 * amp2 * cosPhi));
  const resultPhaseRad = Math.atan2(amp2 * sinPhi, amp1 + amp2 * cosPhi);
  const ratio = amp1 > 0 ? resultAmp / amp1 : 0;
  const isTotalSilence = ratio < 1e-4;
  const reductionPct = (1 - ratio) * 100;
  const deltaDb = isTotalSilence ? -60 : 20 * Math.log10(ratio);

  let kind: InterferenceKind;
  if (ratio <= 0.08) kind = 'destructive';
  else if (ratio < 0.95) kind = 'partial';
  else if (ratio <= 1.05) kind = 'neutral';
  else kind = 'constructive';

  return {
    resultAmp,
    resultPhaseRad,
    ratio,
    reductionPct,
    deltaDb,
    isTotalSilence,
    kind,
  };
}

/** Error de fase (en grados) introducido por un retardo DSP de `latencyMs` ms a `freqHz`. */
export function latencyPhaseErrorDeg(freqHz: number, latencyMs: number): number {
  return 360 * freqHz * (latencyMs / 1000);
}

/**
 * Frecuencia límite (Hz) a partir de la cual el error de fase supera los 60°
 * y la cancelación activa sin filtro pasa-bajos empezaría a amplificar el ruido.
 */
export function ancCutoffFreqHz(latencyMs: number): number {
  if (latencyMs <= 0) return Infinity;
  return 1000 / (6 * latencyMs);
}

/** Rendimiento exacto de la cancelación activa (sin filtro) a una frecuencia y retardo dados. */
export function ancPerformanceAtFreq(
  freqHz: number,
  latencyMs: number,
  ancGain = 1,
): AncPerformanceResult {
  const phaseErrorDeg = latencyPhaseErrorDeg(freqHz, latencyMs);
  const base = superposeWaves(1, ancGain, 180 + phaseErrorDeg);
  return {
    ...base,
    freqHz,
    latencyMs,
    phaseErrorDeg,
    wavelengthM: freqHz > 0 ? SPEED_OF_SOUND_MPS / freqHz : Infinity,
  };
}

/**
 * Modelo realista de atenuación pasiva (espuma/almohadillas) en dB (<= 0).
 * Casi nulo en graves profundos (< 120 Hz) y muy eficaz en medios/agudos.
 */
export function passiveAttenuationDb(freqHz: number): number {
  if (freqHz <= 0) return 0;
  return -(24 * Math.pow(freqHz / (freqHz + 650), 1.7));
}

/**
 * Combina el efecto de la ANC real (con filtro pasa-bajos que evita amplificar agudos)
 * y el aislamiento pasivo de las almohadillas.
 */
export function combinedAttenuationDb(
  freqHz: number,
  latencyMs: number,
  useAnc: boolean,
  usePassive: boolean,
): CombinedAttenuationResult {
  const ancRawDb = ancPerformanceAtFreq(freqHz, latencyMs, 1).deltaDb;
  const ancClampedDb = Math.min(0, Math.max(-28, ancRawDb));
  const passiveDb = passiveAttenuationDb(freqHz);
  const totalDb = (useAnc ? ancClampedDb : 0) + (usePassive ? passiveDb : 0);

  return {
    ancRawDb,
    ancClampedDb,
    passiveDb,
    totalDb,
  };
}
