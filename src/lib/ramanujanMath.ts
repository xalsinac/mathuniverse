// =============================================================================
// MOTOR MATEMÁTICO — RAMANUJAN Y EL TAXI 1729 (MATH STORIES)
// =============================================================================

export const PI_REF_STR = '3.141592653589793';

/**
 * Encuentra todas las parejas de enteros positivos (a, b) con a ≤ b tales que
 * a³ + b³ = target.
 */
export function findTwoCubeDecompositions(target: number): Array<[number, number]> {
  const n = Math.round(target);
  if (!Number.isFinite(n) || n < 2) return [];

  const limit = Math.floor(Math.cbrt(n)) + 1;
  const pairs: Array<[number, number]> = [];

  for (let a = 1; a <= limit; a++) {
    const a3 = a * a * a;
    const rem = n - a3;
    if (rem < a3) break;
    const b = Math.round(Math.cbrt(rem));
    if (b >= a && b * b * b === rem) {
      pairs.push([a, b]);
    }
  }
  return pairs;
}

/**
 * Comprueba exhaustivamente que 1729 es el menor entero positivo que puede
 * expresarse como suma de dos cubos positivos de dos maneras distintas.
 */
export function verify1729IsSmallestTaxicab(): {
  smallest: number;
  decompositions: Array<[number, number]>;
} {
  for (let n = 2; n <= 1729; n++) {
    const dec = findTwoCubeDecompositions(n);
    if (dec.length >= 2) {
      return { smallest: n, decompositions: dec };
    }
  }
  throw new Error('No se encontró ningún número Taxicab hasta 1729');
}

export interface TaxiPreset {
  value: number;
  label: string;
  tag: string;
  note: string;
}

export const TAXI_PRESETS: TaxiPreset[] = [
  {
    value: 1729,
    label: '1729 · Ta(2)',
    tag: 'Taxi de Hardy (1919)',
    note: 'El menor entero positivo que es suma de dos cubos positivos de dos formas distintas.',
  },
  {
    value: 4104,
    label: '4104',
    tag: 'Segundo número de la familia',
    note: 'Igual que 1729, se parte en dos parejas exactas: 2³ + 16³ y 9³ + 15³.',
  },
  {
    value: 13832,
    label: '13 832',
    tag: 'Tercer clásico',
    note: 'Fíjate en que es exactamente 8 × 1729 (= 2³ × 1729), así que hereda dos formas: 2³+24³ y 18³+20³.',
  },
  {
    value: 87539319,
    label: '87 539 319 · Ta(3)',
    tag: '¡Tres formas distintas!',
    note: 'El menor entero positivo que se puede escribir como suma de dos cubos positivos de tres maneras distintas.',
  },
];

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function countMatchedPiDecimals(value: number): number {
  const refDec = PI_REF_STR.split('.')[1] ?? '';
  const valStr = value.toFixed(15);
  const [intPart, decPart = ''] = valStr.split('.');
  if (intPart !== '3') return 0;
  let matched = 0;
  for (let i = 0; i < Math.min(refDec.length, decPart.length); i++) {
    if (refDec[i] === decPart[i]) {
      matched++;
    } else {
      break;
    }
  }
  return matched;
}

/**
 * Evalúa la célebre serie de Ramanujan de 1914:
 * 1/π = (2√2 / 9801) · Σ_{k=0}^{terms-1} ((4k)! · (1103 + 26390k)) / ((k!)^4 · 396^{4k})
 */
export function ramanujanPiPartial(terms: number): {
  value: number;
  matchedDecimals: number;
} {
  const N = Math.max(1, Math.min(2, Math.round(terms)));
  let sum = 0;
  for (let k = 0; k < N; k++) {
    const num = factorial(4 * k) * (1103 + 26390 * k);
    const den = Math.pow(factorial(k), 4) * Math.pow(396, 4 * k);
    sum += num / den;
  }
  const invPi = ((2 * Math.SQRT2) / 9801) * sum;
  const value = 1 / invPi;
  return {
    value,
    matchedDecimals: countMatchedPiDecimals(value),
  };
}

export interface PiSpeedBenchmark {
  id: string;
  buttonLabel: string;
  author: string;
  effort: string;
  valueStr: string;
  matchedDecimals: number;
  note: string;
}

function leibniz100(): number {
  let s = 0;
  for (let k = 0; k < 100; k++) {
    s += (k % 2 === 0 ? 1 : -1) / (2 * k + 1);
  }
  return 4 * s;
}

export const PI_SPEED_BENCHMARKS: PiSpeedBenchmark[] = (() => {
  const lei = leibniz100();
  const arq = 96 * Math.sin(Math.PI / 96);
  const r1 = ramanujanPiPartial(1);
  const r2 = ramanujanPiPartial(2);

  return [
    {
      id: 'leibniz100',
      buttonLabel: 'Leibniz · 100 términos',
      author: 'Madhava-Leibniz (1674)',
      effort: '100 sumas y restas',
      valueStr: lei.toFixed(15).replace('.', ','),
      matchedDecimals: countMatchedPiDecimals(lei),
      note: 'Tras cien términos seguidos, apenas acierta el primer decimal: la convergencia es desesperadamente lenta.',
    },
    {
      id: 'arquimedes96',
      buttonLabel: 'Arquímedes · 96 lados',
      author: 'Arquímedes (~250 a.C.)',
      effort: '4 doblajes de polígonos',
      valueStr: arq.toFixed(15).replace('.', ','),
      matchedDecimals: countMatchedPiDecimals(arq),
      note: 'Una obra maestra geométrica de la Antigüedad: asegura el 3,14 con solo regla, compás y raíces.',
    },
    {
      id: 'rama1',
      buttonLabel: 'Ramanujan · 1 término',
      author: 'Srinivasa Ramanujan (1914)',
      effort: 'Solo k = 0 (una fracción)',
      valueStr: r1.value.toFixed(15).replace('.', ','),
      matchedDecimals: r1.matchedDecimals,
      note: '¡Una sola suma (k = 0) ya clava 6 decimales exactos de π de golpe! Ni dos siglos de cálculos antiguos hacían eso tan rápido.',
    },
    {
      id: 'rama2',
      buttonLabel: 'Ramanujan · 2 términos',
      author: 'Srinivasa Ramanujan (1914)',
      effort: 'Solo k = 0 y k = 1',
      valueStr: r2.value.toFixed(15).replace('.', ','),
      matchedDecimals: r2.matchedDecimals,
      note: 'Con solo dos términos agota la precisión entera de una calculadora científica (¡más de 14 cifras clavadas!). Cada término extra suma unos 8 decimales.',
    },
  ];
})();
