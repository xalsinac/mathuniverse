// =============================================================================
// MOTOR DE ARITMÉTICA RACIONAL EXACTA Y CRIPTOGRAFÍA CON MATRICES (HILL 3×3)
// =============================================================================

export interface Rational {
  num: number;
  den: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export function rat(num: number, den = 1): Rational {
  if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
    throw new Error('Fracción inválida o división por cero');
  }
  let n = Math.trunc(num);
  let d = Math.trunc(den);
  if (n === 0) return { num: 0, den: 1 };
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { num: n / g, den: d / g };
}

export function addRat(a: Rational, b: Rational): Rational {
  return rat(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function subRat(a: Rational, b: Rational): Rational {
  return rat(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function mulRat(a: Rational, b: Rational): Rational {
  return rat(a.num * b.num, a.den * b.den);
}

export function divRat(a: Rational, b: Rational): Rational {
  if (b.num === 0) throw new Error('División por cero en aritmética racional');
  return rat(a.num * b.den, a.den * b.num);
}

export function negRat(a: Rational): Rational {
  return rat(-a.num, a.den);
}

export function isZeroRat(a: Rational): boolean {
  return a.num === 0;
}

export function isIntRat(a: Rational): boolean {
  return a.den === 1;
}

export function eqRat(a: Rational, b: Rational): boolean {
  return a.num === b.num && a.den === b.den;
}

export function formatRat(a: Rational): string {
  if (a.den === 1) return String(a.num);
  return `${a.num}/${a.den}`;
}

export function modPositive(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function modInverse(a: number, m: number): number | null {
  const aMod = modPositive(Math.trunc(a), m);
  if (gcd(aMod, m) !== 1) return null;
  // Algoritmo extendido de Euclides
  let t = 0;
  let newT = 1;
  let r = m;
  let newR = aMod;
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  return modPositive(t, m);
}

// =============================================================================
// ALFABETO Y CODIFICACIÓN TEXTO <-> MATRIZ 3×k
// =============================================================================

const BASE_ALPHABET = [
  ' ', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

const ENIE_ALPHABET = [
  ' ', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'Ñ', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

export function getAlphabet(includeEnie = false): string[] {
  return includeEnie ? ENIE_ALPHABET : BASE_ALPHABET;
}

export function normalizeText(text: string, includeEnie = false): string {
  const upper = text.toUpperCase();
  let out = '';
  for (const ch of upper) {
    if (ch === 'Ñ') {
      out += includeEnie ? 'Ñ' : 'N';
      continue;
    }
    const stripped = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (stripped === ' ' || (stripped >= 'A' && stripped <= 'Z')) {
      out += stripped;
    } else if (stripped === '\n' || stripped === '\t') {
      out += ' ';
    }
  }
  return out;
}

export function charToCode(ch: string, includeEnie = false): number {
  const alpha = getAlphabet(includeEnie);
  const idx = alpha.indexOf(ch);
  return idx >= 0 ? idx : 0;
}

export function codeToChar(code: number, includeEnie = false): string {
  const alpha = getAlphabet(includeEnie);
  const idx = modPositive(Math.round(code), alpha.length);
  return alpha[idx] ?? ' ';
}

export function encodeTextToMatrix(text: string, includeEnie = false): {
  normalized: string;
  codes: number[];
  matrix: Rational[][];
} {
  const normalized = normalizeText(text, includeEnie);
  const codes = Array.from(normalized).map((ch) => charToCode(ch, includeEnie));
  while (codes.length === 0 || codes.length % 3 !== 0) {
    codes.push(0);
  }
  const cols = codes.length / 3;
  const matrix: Rational[][] = [[], [], []];
  for (let c = 0; c < cols; c++) {
    matrix[0].push(rat(codes[c * 3]));
    matrix[1].push(rat(codes[c * 3 + 1]));
    matrix[2].push(rat(codes[c * 3 + 2]));
  }
  return { normalized, codes, matrix };
}

export function decodeMatrixToText(
  matrix: Rational[][],
  includeEnie = false,
  trimTrailingSpaces = true,
): string | null {
  if (matrix.length !== 3 || matrix[0].length === 0) return '';
  const cols = matrix[0].length;
  const alphaLen = getAlphabet(includeEnie).length;
  let result = '';
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 3; r++) {
      const val = matrix[r][c];
      if (!isIntRat(val)) return null;
      const code = val.num;
      if (code < 0 || code >= alphaLen) {
        result += '?';
      } else {
        result += codeToChar(code, includeEnie);
      }
    }
  }
  return trimTrailingSpaces ? result.replace(/\s+$/, '') : result;
}

export function encodeNumbersToMatrix(numbers: number[]): Rational[][] {
  const arr = [...numbers];
  while (arr.length === 0 || arr.length % 3 !== 0) {
    arr.push(0);
  }
  const cols = arr.length / 3;
  const matrix: Rational[][] = [[], [], []];
  for (let c = 0; c < cols; c++) {
    matrix[0].push(rat(arr[c * 3]));
    matrix[1].push(rat(arr[c * 3 + 1]));
    matrix[2].push(rat(arr[c * 3 + 2]));
  }
  return matrix;
}

export function matrixToFlatNumbers(matrix: Rational[][]): number[] | null {
  if (matrix.length !== 3) return null;
  const cols = matrix[0]?.length ?? 0;
  const out: number[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 3; r++) {
      if (!isIntRat(matrix[r][c])) return null;
      out.push(matrix[r][c].num);
    }
  }
  return out;
}

// =============================================================================
// ÁLGEBRA MATRICIAL EXACTA 3×3 Y PRODUCTO
// =============================================================================

export type Matrix3x3 = [[Rational, Rational, Rational], [Rational, Rational, Rational], [Rational, Rational, Rational]];

export function toMatrix3x3(nums: number[][]): Matrix3x3 {
  return [
    [rat(nums[0][0]), rat(nums[0][1]), rat(nums[0][2])],
    [rat(nums[1][0]), rat(nums[1][1]), rat(nums[1][2])],
    [rat(nums[2][0]), rat(nums[2][1]), rat(nums[2][2])],
  ];
}

export interface SarrusBreakdown {
  posTerms: [Rational, Rational, Rational];
  negTerms: [Rational, Rational, Rational];
  posSum: Rational;
  negSum: Rational;
  det: Rational;
}

export function sarrusBreakdown(A: Matrix3x3): SarrusBreakdown {
  const p1 = mulRat(mulRat(A[0][0], A[1][1]), A[2][2]);
  const p2 = mulRat(mulRat(A[0][1], A[1][2]), A[2][0]);
  const p3 = mulRat(mulRat(A[0][2], A[1][0]), A[2][1]);

  const n1 = mulRat(mulRat(A[0][2], A[1][1]), A[2][0]);
  const n2 = mulRat(mulRat(A[0][0], A[1][2]), A[2][1]);
  const n3 = mulRat(mulRat(A[0][1], A[1][0]), A[2][2]);

  const posSum = addRat(addRat(p1, p2), p3);
  const negSum = addRat(addRat(n1, n2), n3);
  const det = subRat(posSum, negSum);

  return {
    posTerms: [p1, p2, p3],
    negTerms: [n1, n2, n3],
    posSum,
    negSum,
    det,
  };
}

export function det3x3(A: Matrix3x3): Rational {
  return sarrusBreakdown(A).det;
}

export function cofactor3x3(A: Matrix3x3, row: number, col: number): Rational {
  const rows = [0, 1, 2].filter((r) => r !== row);
  const cols = [0, 1, 2].filter((c) => c !== col);
  const minor = subRat(
    mulRat(A[rows[0]][cols[0]], A[rows[1]][cols[1]]),
    mulRat(A[rows[0]][cols[1]], A[rows[1]][cols[0]]),
  );
  return (row + col) % 2 === 0 ? minor : negRat(minor);
}

export function adjugate3x3(A: Matrix3x3): Matrix3x3 {
  return [
    [cofactor3x3(A, 0, 0), cofactor3x3(A, 1, 0), cofactor3x3(A, 2, 0)],
    [cofactor3x3(A, 0, 1), cofactor3x3(A, 1, 1), cofactor3x3(A, 2, 1)],
    [cofactor3x3(A, 0, 2), cofactor3x3(A, 1, 2), cofactor3x3(A, 2, 2)],
  ];
}

export function inverse3x3(A: Matrix3x3): Matrix3x3 | null {
  const d = det3x3(A);
  if (isZeroRat(d)) return null;
  const adj = adjugate3x3(A);
  return [
    [divRat(adj[0][0], d), divRat(adj[0][1], d), divRat(adj[0][2], d)],
    [divRat(adj[1][0], d), divRat(adj[1][1], d), divRat(adj[1][2], d)],
    [divRat(adj[2][0], d), divRat(adj[2][1], d), divRat(adj[2][2], d)],
  ];
}

export function inverse3x3Mod(A: Matrix3x3, mod: number): Matrix3x3 | null {
  const d = det3x3(A);
  if (!isIntRat(d)) return null;
  const dInv = modInverse(d.num, mod);
  if (dInv === null) return null;
  const adj = adjugate3x3(A);
  return [
    [
      rat(modPositive(adj[0][0].num * dInv, mod)),
      rat(modPositive(adj[0][1].num * dInv, mod)),
      rat(modPositive(adj[0][2].num * dInv, mod)),
    ],
    [
      rat(modPositive(adj[1][0].num * dInv, mod)),
      rat(modPositive(adj[1][1].num * dInv, mod)),
      rat(modPositive(adj[1][2].num * dInv, mod)),
    ],
    [
      rat(modPositive(adj[2][0].num * dInv, mod)),
      rat(modPositive(adj[2][1].num * dInv, mod)),
      rat(modPositive(adj[2][2].num * dInv, mod)),
    ],
  ];
}

export function mulMatrices(A: Rational[][], B: Rational[][]): Rational[][] {
  const rowsA = A.length;
  const colsA = A[0]?.length ?? 0;
  const colsB = B[0]?.length ?? 0;
  const res: Rational[][] = Array.from({ length: rowsA }, () => []);
  for (let r = 0; r < rowsA; r++) {
    for (let c = 0; c < colsB; c++) {
      let sum = rat(0);
      for (let k = 0; k < colsA; k++) {
        sum = addRat(sum, mulRat(A[r][k], B[k][c]));
      }
      res[r].push(sum);
    }
  }
  return res;
}

export function applyModMatrix(M: Rational[][], mod: number): Rational[][] {
  return M.map((row) => row.map((v) => rat(modPositive(v.num, mod))));
}

export interface DotProductStep {
  terms: Array<{ a: Rational; b: Rational; prod: Rational }>;
  sum: Rational;
  modResult?: Rational;
}

export function dotProductBreakdown(
  A: Rational[][],
  B: Rational[][],
  row: number,
  col: number,
  mod?: number,
): DotProductStep {
  const terms: Array<{ a: Rational; b: Rational; prod: Rational }> = [];
  let sum = rat(0);
  for (let k = 0; k < A[0].length; k++) {
    const a = A[row][k];
    const b = B[k][col];
    const prod = mulRat(a, b);
    terms.push({ a, b, prod });
    sum = addRat(sum, prod);
  }
  if (mod !== undefined && isIntRat(sum)) {
    return { terms, sum, modResult: rat(modPositive(sum.num, mod)) };
  }
  return { terms, sum };
}

// =============================================================================
// GENERADOR DE MATRICES UNIMODULARES (A = L · U, det = ±1)
// =============================================================================

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateUnimodular3x3(allowNegativeDet = true): number[][] {
  const l10 = randInt(-2, 2);
  const l20 = randInt(-2, 2);
  const l21 = randInt(-2, 2);
  const u01 = randInt(-2, 2);
  const u02 = randInt(-2, 2);
  const u12 = randInt(-2, 2);

  // Evitar la identidad trivial si todos son 0
  const L = [
    [1, 0, 0],
    [l10 === 0 && u01 === 0 ? 1 : l10, 1, 0],
    [l20, l21, 1],
  ];
  const U = [
    [1, u01, u02],
    [0, 1, u12 === 0 && l21 === 0 ? 1 : u12],
    [0, 0, 1],
  ];

  const A = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      let s = 0;
      for (let k = 0; k < 3; k++) s += L[r][k] * U[k][c];
      A[r][c] = s;
    }
  }

  if (allowNegativeDet && Math.random() < 0.45) {
    // Intercambiar dos filas invierte el signo del determinante (det = -1)
    [A[1], A[2]] = [A[2], A[1]];
  }
  return A;
}

// =============================================================================
// DEMOSTRACIÓN VISUAL DE COLISIÓN CUANDO det(A) = 0
// =============================================================================

export interface SingularCollision {
  kernelVector: [number, number, number];
  block1: [number, number, number];
  block2: [number, number, number];
  word1: string;
  word2: string;
  cipherVector: [number, number, number];
}

function crossInt(u: number[], v: number[]): [number, number, number] {
  return [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
}

function findIntegerKernelVector(A: number[][]): [number, number, number] {
  const candidates: [number, number, number][] = [
    crossInt(A[0], A[1]),
    crossInt(A[0], A[2]),
    crossInt(A[1], A[2]),
  ];

  for (const cand of candidates) {
    if (cand[0] !== 0 || cand[1] !== 0 || cand[2] !== 0) {
      const g = gcd(gcd(cand[0], cand[1]), cand[2]);
      return [cand[0] / g, cand[1] / g, cand[2] / g];
    }
  }

  // Si todas las filas son proporcionales (rango 1) o nulas (rango 0)
  for (let r = 0; r < 3; r++) {
    const [a, b, c] = A[r];
    if (a !== 0 || b !== 0 || c !== 0) {
      if (a !== 0 || b !== 0) {
        const g = gcd(b, a);
        return [-b / g, a / g, 0];
      }
      return [1, 0, 0];
    }
  }
  return [1, 0, 0];
}

export function findSingularCollision(
  nums: number[][],
  includeEnie = false,
): SingularCollision | null {
  const A = toMatrix3x3(nums);
  if (!isZeroRat(det3x3(A))) return null;

  const alphaLen = getAlphabet(includeEnie).length; // 27 o 28
  const v = findIntegerKernelVector(nums);

  // Construimos dos bloques válidos m1 y m2 en [0, alphaLen - 1]^3 con m2 = m1 + v (o escalado si v cabe)
  const maxAbs = Math.max(Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2]));
  if (maxAbs < alphaLen) {
    const b1: [number, number, number] = [0, 0, 0];
    const b2: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      // Elegimos un punto inicial que deje ambos bloques con letras reales cuando sea posible
      if (v[i] >= 0) {
        const start = v[i] + 1 < alphaLen ? 1 : 0;
        b1[i] = start;
        b2[i] = start + v[i];
      } else {
        const start = -v[i] + 1 < alphaLen ? -v[i] + 1 : -v[i];
        b1[i] = start;
        b2[i] = start + v[i];
      }
    }
    const c1: [number, number, number] = [
      nums[0][0] * b1[0] + nums[0][1] * b1[1] + nums[0][2] * b1[2],
      nums[1][0] * b1[0] + nums[1][1] * b1[1] + nums[1][2] * b1[2],
      nums[2][0] * b1[0] + nums[2][1] * b1[1] + nums[2][2] * b1[2],
    ];
    return {
      kernelVector: v,
      block1: b1,
      block2: b2,
      word1: b1.map((c) => codeToChar(c, includeEnie)).join(''),
      word2: b2.map((c) => codeToChar(c, includeEnie)).join(''),
      cipherVector: c1,
    };
  }

  // Caso raro: vector núcleo muy grande -> usamos congruencia módulo alphaLen si aplica o bloques directos
  const b1: [number, number, number] = [1, 1, 1];
  const b2: [number, number, number] = [1 + v[0], 1 + v[1], 1 + v[2]];
  const c1: [number, number, number] = [
    nums[0][0] * b1[0] + nums[0][1] * b1[1] + nums[0][2] * b1[2],
    nums[1][0] * b1[0] + nums[1][1] * b1[1] + nums[1][2] * b1[2],
    nums[2][0] * b1[0] + nums[2][1] * b1[1] + nums[2][2] * b1[2],
  ];
  return {
    kernelVector: v,
    block1: b1,
    block2: b2,
    word1: b1.map((c) => codeToChar(c, includeEnie)).join(''),
    word2: b2.map((c) => codeToChar(c, includeEnie)).join(''),
    cipherVector: c1,
  };
}

// =============================================================================
// RETO ESPÍA: A · M = C  =>  A = C · M⁻¹
// =============================================================================

export interface SpyChallenge {
  secretKey: number[][];
  knownHeader: string; // exactamente 9 caracteres
  secretMessage: string; // cabecera + cuerpo
  knownM: Matrix3x3;
  knownMInv: Matrix3x3;
  knownC: Matrix3x3;
  fullM: Rational[][];
  fullC: Rational[][];
}

const SPY_POOL: Array<{ header: string; body: string }> = [
  { header: 'MENSAJE  ', body: 'CLAVE EN LA PIZARRA' },
  { header: 'OPERACION', body: ' GAUS COMPLETA' },
  { header: 'PROTOCOLO', body: ' EULER ACTIVO' },
  { header: 'CODIGO   ', body: 'MATRIZ INVERSA LISTA' },
  { header: 'INFORME  ', body: 'RANGO TRES CONFIRMADO' },
  { header: 'ALERTA   ', body: 'VECTORES EN RUTA' },
];

export function generateSpyChallenge(includeEnie = false): SpyChallenge {
  const secretKey = generateUnimodular3x3(true);
  const A = toMatrix3x3(secretKey);

  // Elegir una cabecera cuyo M (3×3) sea invertible
  const shuffled = [...SPY_POOL].sort(() => Math.random() - 0.5);
  for (const item of shuffled) {
    const header = item.header.slice(0, 9).padEnd(9, ' ');
    const encKnown = encodeTextToMatrix(header, includeEnie);
    const knownM: Matrix3x3 = [
      [encKnown.matrix[0][0], encKnown.matrix[0][1], encKnown.matrix[0][2]],
      [encKnown.matrix[1][0], encKnown.matrix[1][1], encKnown.matrix[1][2]],
      [encKnown.matrix[2][0], encKnown.matrix[2][1], encKnown.matrix[2][2]],
    ];
    const knownMInv = inverse3x3(knownM);
    if (knownMInv) {
      const secretMessage = `${header}${item.body}`;
      const fullM = encodeTextToMatrix(secretMessage, includeEnie).matrix;
      const fullC = mulMatrices(A, fullM);
      const knownCM = mulMatrices(A, knownM);
      const knownC: Matrix3x3 = [
        [knownCM[0][0], knownCM[0][1], knownCM[0][2]],
        [knownCM[1][0], knownCM[1][1], knownCM[1][2]],
        [knownCM[2][0], knownCM[2][1], knownCM[2][2]],
      ];
      return {
        secretKey,
        knownHeader: header,
        secretMessage,
        knownM,
        knownMInv,
        knownC,
        fullM,
        fullC,
      };
    }
  }

  throw new Error('No se pudo generar un reto espía invertible');
}
