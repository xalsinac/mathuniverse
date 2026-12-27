// =============================================================================
// MOTOR MATEMÁTICO — ÉVARISTE GALOIS Y LA TEORÍA DE GRUPOS (MATH STORIES)
// =============================================================================

export const CUBIC_ROOTS: [number, number, number] = [1, 2, 4];

export interface S3Move {
  id: 'rotate' | 'flip23' | 'swap12';
  label: string;
  shortSymbol: string;
  perm: [number, number, number];
  desc: string;
}

export const S3_MOVES: S3Move[] = [
  {
    id: 'rotate',
    label: '↻ Rotar +120°',
    shortSymbol: 'R',
    perm: [1, 2, 0],
    desc: 'Gira las tres raíces un paso en círculo.',
  },
  {
    id: 'flip23',
    label: '⇄ Espejo (2↔3)',
    shortSymbol: 'F',
    perm: [0, 2, 1],
    desc: 'Intercambia los vértices derecho e inferior.',
  },
  {
    id: 'swap12',
    label: '⇄ Cruzar (1↔2)',
    shortSymbol: 'S',
    perm: [1, 0, 2],
    desc: 'Intercambia el vértice superior y el izquierdo.',
  },
];

export const ALL_S3_PERMS: Array<[number, number, number]> = [
  [0, 1, 2],
  [1, 2, 0],
  [2, 0, 1],
  [0, 2, 1],
  [1, 0, 2],
  [2, 1, 0],
];

export function permKey(p: number[]): string {
  return p.join(',');
}

/**
 * Aplica la permutación `move` sobre el estado actual de 3 posiciones.
 */
export function composePerm(current: number[], move: number[]): [number, number, number] {
  return [current[move[0]], current[move[1]], current[move[2]]];
}

/**
 * Calcula los tres invariantes de Vieta para el polinomio mónico (x−r₀)(x−r₁)(x−r₂).
 */
export function vietaInvariants(roots: number[]): {
  sum: number;
  pairSum: number;
  prod: number;
} {
  const [r0, r1, r2] = roots;
  return {
    sum: r0 + r1 + r2,
    pairSum: r0 * r1 + r0 * r2 + r1 * r2,
    prod: r0 * r1 * r2,
  };
}

export interface DegreeLadderItem {
  degree: number;
  tabLabel: string;
  groupName: string;
  order: number;
  chain: string[];
  quotients: number[];
  solvable: boolean;
  historic: string;
  radicals: string;
  exampleGood: string;
  exampleNote: string;
  summary: string;
}

export const DEGREE_LADDER: DegreeLadderItem[] = [
  {
    degree: 2,
    tabLabel: 'Grado 2 · S₂',
    groupName: 'S₂',
    order: 2,
    chain: ['S₂ (2)', '{e} (1)'],
    quotients: [2],
    solvable: true,
    historic: 'Babilonia · fórmula cuadrática clásica',
    radicals: 'Raíz cuadrada (√)',
    exampleGood: 'x² − 5x + 6 = 0',
    exampleNote: 'El único salto es ÷2: una sola raíz cuadrada (±√Δ) basta para separar las dos raíces.',
    summary:
      'Solo hay 2 formas de barajar las 2 raíces. Como ese grupo de orden 2 es minúsculo y conmutativo, la célebre fórmula cuadrática funciona siempre.',
  },
  {
    degree: 3,
    tabLabel: 'Grado 3 · S₃',
    groupName: 'S₃',
    order: 6,
    chain: ['S₃ (6)', 'A₃ (3)', '{e} (1)'],
    quotients: [2, 3],
    solvable: true,
    historic: 'Tartaglia y Cardano · 1545',
    radicals: 'Raíz cuadrada y cúbica (√, ∛)',
    exampleGood: 'x³ − 7x² + 14x − 8 = 0',
    exampleNote: 'Se desmonta en dos piezas primas: primero ÷2 (√) y después ÷3 (∛).',
    summary:
      'Aunque S₃ ya no es conmutativo, sí contiene dentro un núcleo limpio (A₃, las 3 rotaciones). Extraer una raíz cuadrada y luego una cúbica rompe el candado.',
  },
  {
    degree: 4,
    tabLabel: 'Grado 4 · S₄',
    groupName: 'S₄',
    order: 24,
    chain: ['S₄ (24)', 'A₄ (12)', 'V₄ (4)', 'C₂ (2)', '{e} (1)'],
    quotients: [2, 3, 2, 2],
    solvable: true,
    historic: 'Ludovico Ferrari · 1545',
    radicals: 'Combinaciones de √ y ∛',
    exampleGood: 'x⁴ − 10x² + 9 = 0',
    exampleNote: 'Las 24 simetrías se desmontan en cuatro pasos primos (÷2, ÷3, ÷2, ÷2).',
    summary:
      'Con 24 permutaciones la fórmula se vuelve enorme —ocupa media página—, pero sigue siendo resoluble porque el grupo S₄ se deja pelar como una cebolla.',
  },
  {
    degree: 5,
    tabLabel: 'Grado 5 · S₅ ★',
    groupName: 'S₅',
    order: 120,
    chain: ['S₅ (120)', 'A₅ (60) · BLOQUE INDIVISIBLE'],
    quotients: [2, 60],
    solvable: false,
    historic: 'Ruffini (1799), Abel (1824) y Galois (1832)',
    radicals: 'Ninguna fórmula general con radicales',
    exampleGood: 'x⁵ − 32 = 0 (sí) vs. x⁵ − x − 1 = 0 (no)',
    exampleNote: 'Tras el primer ÷2 aparece A₅ (60 rotaciones del icosaedro): un grupo simple no abeliano que no se deja partir.',
    summary:
      '¡Aquí se rompe la máquina! Algunas ecuaciones concretas de grado 5 (como x⁵ − 32 = 0) sí tienen solución sencilla, pero no existe ninguna fórmula general con sumas, restas, productos, cocientes y raíces capaz de resolverlas todas, incluido x⁵ − x − 1 = 0.',
  },
];
