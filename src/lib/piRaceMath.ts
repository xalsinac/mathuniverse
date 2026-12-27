// =============================================================================
// MOTOR MATEMÁTICO — LA CARRERA POR π (MATH STORIES)
// =============================================================================

export const ARCHIMEDES_DOUBLINGS: number[] = [6, 12, 24, 48, 96, 192, 384];

export const PI_DIGITS_STR = '3.14159265358979323846';

export const ARCHIMEDES_LOWER = 223 / 71;
export const ARCHIMEDES_UPPER = 22 / 7;

export interface PolygonPiBounds {
  n: number;
  lower: number;
  upper: number;
  gap: number;
  mid: number;
  lockedDigits: number;
}

/**
 * Calcula las cotas de Arquímedes para π mediante polígonos regulares de n lados
 * inscrito y circunscrito en una circunferencia de radio r = 1 (diámetro 2).
 */
export function polygonPiBounds(n: number): PolygonPiBounds {
  if (!Number.isFinite(n) || n < 3) {
    throw new Error(`Un polígono necesita al menos 3 lados (recibido: ${n})`);
  }
  const sides = Math.round(n);
  const halfAngle = Math.PI / sides;
  const lower = sides * Math.sin(halfAngle);
  const upper = sides * Math.tan(halfAngle);
  const gap = upper - lower;
  const mid = (lower + upper) / 2;

  const lowDec = lower.toFixed(12).split('.')[1] ?? '';
  const upDec = upper.toFixed(12).split('.')[1] ?? '';
  const intMatch = Math.floor(lower) === Math.floor(upper);

  let lockedDigits = 0;
  if (intMatch) {
    for (let i = 0; i < Math.min(lowDec.length, upDec.length); i++) {
      if (lowDec[i] === upDec[i]) {
        lockedDigits++;
      } else {
        break;
      }
    }
  }

  return { n: sides, lower, upper, gap, mid, lockedDigits };
}

export interface PiMilestone {
  id: string;
  era: string;
  yearLabel: string;
  author: string;
  place: string;
  method: string;
  approximation: string;
  digits: number;
  digitsLabel: string;
  note: string;
}

export const PI_MILESTONES: PiMilestone[] = [
  {
    id: 'babilonia',
    era: 'Empírica',
    yearLabel: '~1900 a.C.',
    author: 'Babilonia',
    place: 'Mesopotamia',
    method: 'Cuerdas y tablillas de arcilla',
    approximation: '25/8 = 3,125',
    digits: 1,
    digitsLabel: '1 decimal',
    note: 'Ya mejoraba el clásico «tres» tomando un octavo más para obras y graneros.',
  },
  {
    id: 'arquimedes',
    era: 'Geometría pura',
    yearLabel: '~250 a.C.',
    author: 'Arquímedes',
    place: 'Siracusa',
    method: 'Polígonos de 96 lados',
    approximation: '223/71 < π < 22/7',
    digits: 2,
    digitsLabel: '2 decimales',
    note: 'Primera demostración rigurosa que encerró π por debajo y por arriba a la vez.',
  },
  {
    id: 'zu-chongzhi',
    era: 'Geometría pura',
    yearLabel: '~480 d.C.',
    author: 'Zu Chongzhi',
    place: 'Nankín',
    method: 'Polígono de 24 576 lados',
    approximation: '355/113 ≈ 3,1415929',
    digits: 6,
    digitsLabel: '6 decimales',
    note: 'Un récord prodigioso con varillas de bambú que nadie batió en casi mil años.',
  },
  {
    id: 'van-ceulen',
    era: 'Geometría pura',
    yearLabel: '1596',
    author: 'Ludolph van Ceulen',
    place: 'Leiden',
    method: 'Polígono de 2⁶² lados',
    approximation: '3,14159265358979…',
    digits: 35,
    digitsLabel: '35 decimales',
    note: 'Dedicó décadas a doblar lados a mano; pidió grabar las 35 cifras en su lápida.',
  },
  {
    id: 'machin',
    era: 'Series infinitas',
    yearLabel: '1706',
    author: 'John Machin',
    place: 'Londres',
    method: 'Fórmula de arcotangentes',
    approximation: 'π/4 = 4·arctan(1/5) − arctan(1/239)',
    digits: 100,
    digitsLabel: '100 decimales',
    note: 'Primer ser humano en cruzar la barrera de los cien decimales con papel y pluma.',
  },
  {
    id: 'eniac',
    era: 'Era digital',
    yearLabel: '1949',
    author: 'ENIAC (Reitwiesner y col.)',
    place: 'Aberdeen',
    method: 'Fórmula de Machin en 70 horas',
    approximation: '2 037 cifras exactas',
    digits: 2037,
    digitsLabel: '2 037 decimales',
    note: 'En un fin de semana borró siglos de récords humanos hechos a mano.',
  },
  {
    id: 'superordenadores',
    era: 'Era digital',
    yearLabel: '2024',
    author: 'Superordenadores (algoritmo Chudnovsky)',
    place: 'Nube distribuida',
    method: 'Series inspiradas en Ramanujan',
    approximation: '202 billones de cifras',
    digits: 202_000_000_000_000,
    digitsLabel: '202 billones',
    note: 'Hoy calcular billones de dígitos sirve sobre todo para estresar memoria y discos.',
  },
];

export interface PiScaleExample {
  id: string;
  buttonLabel: string;
  decimals: number;
  piSample: string;
  target: string;
  diameterLabel: string;
  errorLabel: string;
  summary: string;
  verdict: string;
  barPct: number;
}

export const PI_SCALE_EXAMPLES: PiScaleExample[] = [
  {
    id: '2dec',
    buttonLabel: '2 dec. · 3,14',
    decimals: 2,
    piSample: '3,14',
    target: 'Campo de fútbol (100 m)',
    diameterLabel: 'Círculo de 100 m de diámetro',
    errorLabel: 'Error ≈ 16 cm',
    summary: 'Para un estadio entero o una pizza familiar, 3,14 sobra de lejos: el contorno apenas se desvía el ancho de una mano.',
    verdict: 'Perfecto para la vida cotidiana',
    barPct: 24,
  },
  {
    id: '6dec',
    buttonLabel: '6 dec. · 355/113',
    decimals: 6,
    piSample: '3,141593',
    target: 'La Tierra entera (12 742 km)',
    diameterLabel: 'Ecuador terrestre ≈ 40 075 km',
    errorLabel: 'Error ≈ 3,4 m',
    summary: 'Con la fracción de Zu Chongzhi podrías rodear todo el planeta y fallar apenas lo que mide un coche aparcado.',
    verdict: 'Precisión astronómica antigua',
    barPct: 48,
  },
  {
    id: '15dec',
    buttonLabel: '15 dec. · NASA',
    decimals: 15,
    piSample: '3,141592653589793',
    target: 'Sonda Voyager 1 (24 500 millones de km)',
    diameterLabel: 'Órbita interestelar ≈ 154 000 millones de km',
    errorLabel: 'Error ≈ 3,8 cm (¡menos que un dedo!)',
    summary: 'La propia NASA usa solo 15 decimales de π para navegar sondas fuera del Sistema Solar: fallar menos que un dedo a 24 000 millones de kilómetros.',
    verdict: 'Estándar real de ingeniería espacial',
    barPct: 74,
  },
  {
    id: '39dec',
    buttonLabel: '39 dec. · Universo',
    decimals: 39,
    piSample: '3,141592653589793238462643383279502884197',
    target: 'Universo observable (~93 000 millones de años luz)',
    diameterLabel: 'La mayor circunferencia imaginable',
    errorLabel: 'Error ≤ 1 átomo de hidrógeno',
    summary: 'Con apenas 39 decimales calcularías el perímetro del universo observable entero con un error más pequeño que un único átomo de hidrógeno.',
    verdict: 'Más allá de la física conocible',
    barPct: 100,
  },
];
