// =============================================================================
// Motor matemático y musical puro: Temperamento igual, logaritmos, cents,
// proporciones pitagóricas, Coma Pitagórica, acordes y escalas del mundo.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const A4_HZ = 440;
export const C4_HZ = A4_HZ * 2 ** (-9 / 12); // ≈ 261.6256 Hz
export const SEMITONE_RATIO = 2 ** (1 / 12); // ≈ 1.059463

export const NOTE_NAMES_ES = [
  'Do',
  'Do#',
  'Re',
  'Re#',
  'Mi',
  'Fa',
  'Fa#',
  'Sol',
  'Sol#',
  'La',
  'La#',
  'Si',
] as const;

export interface IntervalPreset {
  id: string;
  name: string;
  ratioLabel: string;
  num: number;
  den: number;
  semitones: number;
  feeling: string;
  color: string;
  description: string;
}

export interface ChordPreset {
  id: string;
  name: string;
  shortLabel: string;
  emoji: string;
  ratioLabel: string;
  semitones: number[];
  feeling: string;
  color: string;
  description: string;
}

export interface WorldScale {
  id: string;
  name: string;
  region: string;
  emoji: string;
  semitones: number[];
  color: string;
  description: string;
  melodyPattern: number[];
}

export interface FifthStep {
  step: number;
  semitoneApprox: number;
  noteName: string;
  ratio: number;
  cents: number;
}

// =============================================================================
// 1. TEMPERAMENTO IGUAL, LOGARITMOS Y GUITARRA
// =============================================================================

/** Frecuencia en Hz de una nota situada a `semitonesFromC4` semitonos de Do4. */
export function equalTempFreq(semitonesFromC4: number, baseHz = C4_HZ): number {
  return baseHz * 2 ** (semitonesFromC4 / 12);
}

/** Número de semitonos respecto a `baseHz` usando logaritmo en base 2. */
export function semitonesFromFreq(freqHz: number, baseHz = C4_HZ): number {
  return 12 * Math.log2(freqHz / baseHz);
}

/** Diferencia perceptual en cents (1 octava = 1200 cents, 1 semitono = 100). */
export function centsBetween(freqA: number, freqB: number): number {
  return 1200 * Math.log2(freqB / freqA);
}

/**
 * Posición del traste n como fracción desde la cejilla (0) hasta el puente (1):
 * d(n) = 1 - 2^(-n/12). En el traste 12 devuelve exactamente 0.5.
 */
export function fretPositionFraction(fretNumber: number): number {
  if (fretNumber <= 0) return 0;
  return 1 - 2 ** (-fretNumber / 12);
}

/** Nombre de nota en español para un índice de semitono desde Do. */
export function noteNameFromSemitone(semitone: number): string {
  const idx = ((Math.round(semitone) % 12) + 12) % 12;
  return NOTE_NAMES_ES[idx];
}

// =============================================================================
// 2. QUINTAS PITAGÓRICAS, COMA PITAGÓRICA Y ONDAS
// =============================================================================

/** Cociente exacto de la Coma Pitagórica: (3/2)^12 / 2^7 = 531441 / 524288. */
export function pythagoreanCommaRatio(): number {
  return (3 / 2) ** 12 / 2 ** 7;
}

/** Coma Pitagórica en cents (≈ 23.46 cents, casi un cuarto de semitono). */
export function pythagoreanCommaCents(): number {
  return centsBetween(1, pythagoreanCommaRatio());
}

/**
 * Genera una cadena de `steps` notas apilando saltos de quinta justa (×3/2)
 * y plegando cada resultado a la octava base [1, 2).
 * Con `steps = 5` produce exactamente la pentatónica mayor [0, 2, 4, 7, 9].
 */
export function pythagoreanFifthsChain(steps: number): FifthStep[] {
  const count = Math.max(1, Math.min(13, Math.floor(steps)));
  const out: FifthStep[] = [];
  let ratio = 1;

  for (let i = 0; i < count; i++) {
    if (i > 0) {
      ratio *= 3 / 2;
      while (ratio >= 2) ratio /= 2;
    }
    const cents = centsBetween(1, ratio);
    const semitoneApprox = ((Math.round(cents / 100) % 12) + 12) % 12;
    out.push({
      step: i,
      semitoneApprox,
      noteName: NOTE_NAMES_ES[semitoneApprox],
      ratio,
      cents,
    });
  }
  return out;
}

/** Superposición normalizada de varias ondas senoidales para el osciloscopio. */
export function superposeWave(tSec: number, freqsHz: number[]): number {
  if (freqsHz.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < freqsHz.length; i++) {
    sum += Math.sin(2 * Math.PI * freqsHz[i] * tSec);
  }
  return sum / freqsHz.length;
}

// =============================================================================
// 3. CATÁLOGOS: INTERVALOS, ACORDES, PROGRESIÓN POP Y ESCALAS DEL MUNDO
// =============================================================================

export const INTERVAL_PRESETS: IntervalPreset[] = [
  {
    id: 'octave',
    name: 'Octava',
    ratioLabel: '2 : 1',
    num: 2,
    den: 1,
    semitones: 12,
    feeling: 'Fusión total',
    color: '#a3e635',
    description: 'Es la misma nota al doble de velocidad: por cada onda grave caben exactamente 2 agudas.',
  },
  {
    id: 'fifth',
    name: 'Quinta justa',
    ratioLabel: '3 : 2',
    num: 3,
    den: 2,
    semitones: 7,
    feeling: 'Épica y abierta',
    color: '#38bdf8',
    description: 'La relación más universal del planeta tras la octava: la base del rock, la música medieval y las escalas.',
  },
  {
    id: 'fourth',
    name: 'Cuarta justa',
    ratioLabel: '4 : 3',
    num: 4,
    den: 3,
    semitones: 5,
    feeling: 'Firme y clara',
    color: '#22c55e',
    description: 'El espejo de la quinta: si subes una quinta y luego una cuarta, completas una octava exacta.',
  },
  {
    id: 'major3',
    name: '3.ª Mayor',
    ratioLabel: '5 : 4',
    num: 5,
    den: 4,
    semitones: 4,
    feeling: 'Alegre y luminosa',
    color: '#f59e0b',
    description: 'El ingrediente secreto que hace que un acorde suene feliz o brillante.',
  },
  {
    id: 'minor3',
    name: '3.ª Menor',
    ratioLabel: '6 : 5',
    num: 6,
    den: 5,
    semitones: 3,
    feeling: 'Melancólica',
    color: '#c084fc',
    description: 'Apenas un semitono más baja que la 3.ª mayor, pero cambia por completo la emoción.',
  },
  {
    id: 'minor2',
    name: '2.ª Menor',
    ratioLabel: '16 : 15',
    num: 16,
    den: 15,
    semitones: 1,
    feeling: 'Tensión máxima',
    color: '#fb7185',
    description: 'Las dos ondas chocan casi pegadas creando pulsaciones (batimientos): puro sonido de película de tiburón.',
  },
  {
    id: 'tritone',
    name: 'Tritono',
    ratioLabel: '45 : 32',
    num: 45,
    den: 32,
    semitones: 6,
    feeling: 'Inquietante',
    color: '#f43f5e',
    description: 'Justo a mitad de la octava (√2): suena tan inestable que en la Edad Media lo llamaban el «diablo en la música».',
  },
];

export const CHORD_PRESETS: ChordPreset[] = [
  {
    id: 'c-major',
    name: 'Do Mayor (C)',
    shortLabel: 'Do Mayor',
    emoji: '☀️',
    ratioLabel: '4 : 5 : 6',
    semitones: [0, 4, 7],
    feeling: 'Alegre y estable',
    color: '#a3e635',
    description: 'Las tres frecuencias vibran en la proporción entera más limpia de todas: 4 : 5 : 6.',
  },
  {
    id: 'c-minor',
    name: 'Do Menor (Cm)',
    shortLabel: 'Do Menor',
    emoji: '🌧️',
    ratioLabel: '10 : 12 : 15',
    semitones: [0, 3, 7],
    feeling: 'Triste o cinematográfico',
    color: '#c084fc',
    description: 'Basta bajar la nota central un solo semitono (de Mi a Re#) para pasar de 4:5:6 a 10:12:15.',
  },
  {
    id: 'c-power',
    name: 'Power Chord (C5)',
    shortLabel: 'Power Chord',
    emoji: '⚡',
    ratioLabel: '2 : 3 : 4',
    semitones: [0, 7, 12],
    feeling: 'Potente y rockero',
    color: '#38bdf8',
    description: 'Quita la 3.ª y deja solo raíz, quinta y octava: con distorsión de guitarra suena brutal y nunca ensucia.',
  },
  {
    id: 'c-dim',
    name: 'Do Disminuido (Cdim)',
    shortLabel: 'Disminuido',
    emoji: '🎬',
    ratioLabel: '20 : 24 : 29',
    semitones: [0, 3, 6],
    feeling: 'Suspense y misterio',
    color: '#fb7185',
    description: 'Dos terceras menores encajadas incluyen un tritono: el truco favorito de las bandas sonoras de suspense.',
  },
  {
    id: 'c-maj7',
    name: 'Do Mayor 7 (Cmaj7)',
    shortLabel: 'Jazz Cmaj7',
    emoji: '🎷',
    ratioLabel: '8 : 10 : 12 : 15',
    semitones: [0, 4, 7, 11],
    feeling: 'Soñador y lo-fi',
    color: '#f59e0b',
    description: 'Añade la séptima mayor (Si) al acorde de Do mayor: abre una armonía cálida típica del jazz y el lo-fi.',
  },
];

export const POP_PROGRESSION: { label: string; symbol: string; semitones: number[]; ratioLabel: string }[] = [
  { label: 'Do Mayor', symbol: 'C', semitones: [0, 4, 7], ratioLabel: 'I · 4:5:6' },
  { label: 'Sol Mayor', symbol: 'G', semitones: [-5, -1, 2], ratioLabel: 'V · tensión' },
  { label: 'La Menor', symbol: 'Am', semitones: [-3, 0, 4], ratioLabel: 'vi · emoción' },
  { label: 'Fa Mayor', symbol: 'F', semitones: [-7, -3, 0], ratioLabel: 'IV · impulso' },
];

export const WORLD_SCALES: WorldScale[] = [
  {
    id: 'pentatonic',
    name: 'Pentatónica Mayor',
    region: 'China · África · Andes · Escocia · Rock',
    emoji: '🌍',
    semitones: [0, 2, 4, 7, 9],
    color: '#a3e635',
    description: 'Las primeras 5 notas que nacen al apilar quintas (×3/2). Elimina los semitonos tensos: ¡cualquier combinación suena bien!',
    melodyPattern: [0, 2, 3, 4, 3, 2, 1, 0],
  },
  {
    id: 'major',
    name: 'Escala Mayor',
    region: 'Europa · Pop · Clásica',
    emoji: '🎼',
    semitones: [0, 2, 4, 5, 7, 9, 11],
    color: '#38bdf8',
    description: 'Las 7 teclas blancas desde Do: se obtiene con 7 saltos de quinta consecutivos. La base de casi todo el pop actual.',
    melodyPattern: [0, 1, 2, 4, 5, 4, 2, 0],
  },
  {
    id: 'minor',
    name: 'Menor Natural',
    region: 'Europa · Bandas sonoras',
    emoji: '🎻',
    semitones: [0, 2, 3, 5, 7, 8, 10],
    color: '#c084fc',
    description: 'Usa las mismas distancias que la escala mayor pero empezando en el 6.º grado (La): ideal para épica y nostalgia.',
    melodyPattern: [0, 2, 3, 4, 3, 2, 6, 0],
  },
  {
    id: 'blues',
    name: 'Escala de Blues',
    region: 'EE. UU. · Delta del Misisipi · Jazz',
    emoji: '🎷',
    semitones: [0, 3, 5, 6, 7, 10],
    color: '#f59e0b',
    description: 'Una pentatónica menor a la que se le cuela la famosa «blue note» (el tritono): esa fricción da el carácter del blues.',
    melodyPattern: [0, 1, 2, 3, 4, 2, 1, 0],
  },
  {
    id: 'hirajoshi',
    name: 'Hirajōshi',
    region: 'Japón tradicional (koto)',
    emoji: '⛩️',
    semitones: [0, 2, 3, 7, 8],
    color: '#fb7185',
    description: 'Escala de 5 notas japonesa llena de saltos grandes y semitonos delicados: evoca al instante un jardín zen.',
    melodyPattern: [0, 2, 3, 4, 3, 2, 1, 0],
  },
  {
    id: 'phrygian-dom',
    name: 'Frigia Dominante',
    region: 'Flamenco · Andalucía · Oriente Medio',
    emoji: '💃',
    semitones: [0, 1, 4, 5, 7, 8, 10],
    color: '#f97316',
    description: 'El salto de 3 semitonos entre la 2.ª y la 3.ª nota crea el aire flamenco y mediterráneo reconocible al primer segundo.',
    melodyPattern: [0, 1, 2, 3, 4, 3, 2, 1],
  },
];
