// =============================================================================
// MOTOR MATEMÁTICO — ADA LOVELACE Y LA MÁQUINA ANALÍTICA (MATH STORIES)
// =============================================================================

export interface Fraction {
  num: number;
  den: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function makeFrac(num: number, den = 1): Fraction {
  if (den === 0) throw new Error('Denominador cero en fracción');
  if (num === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (num * sign) / g, den: (den * sign) / g };
}

export function addFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function subFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function mulFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.num, a.den * b.den);
}

export function divFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den, a.den * b.num);
}

export function formatFrac(f: Fraction): string {
  if (f.num === 0) return '0';
  const sign = f.num < 0 ? '−' : '';
  const absN = Math.abs(f.num);
  return f.den === 1 ? `${sign}${absN}` : `${sign}${absN}/${f.den}`;
}

function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return Math.round(res);
}

/**
 * Calcula exactamente el m-ésimo número de Bernoulli mediante la recurrencia clásica:
 * Σ_{k=0}^{m} C(m+1, k) · B_k = 0  (convención moderna: B₁ = −1/2, B₂ = 1/6, B₄ = −1/30…).
 */
export function bernoulliExact(m: number): Fraction {
  const n = Math.max(0, Math.round(m));
  if (n === 0) return makeFrac(1, 1);

  const B: Fraction[] = [makeFrac(1, 1)];
  for (let j = 1; j <= n; j++) {
    let sum = makeFrac(0, 1);
    for (let k = 0; k < j; k++) {
      sum = addFrac(sum, mulFrac(makeFrac(binomial(j + 1, k), 1), B[k]));
    }
    B.push(mulFrac(makeFrac(-1, j + 1), sum));
  }
  return B[n];
}

export type AdaProgramId = 'triangulares' | 'bernoulli' | 'musica';

export interface AdaStep {
  step: number;
  cardLabel: string;
  holes: number[];
  millOp: string;
  v1: string;
  v2: string;
  v3: string;
  output: string;
  note: string;
  freqHz?: number;
  noteName?: string;
}

export function getAdaProgramSteps(id: AdaProgramId): AdaStep[] {
  if (id === 'triangulares') {
    return [
      {
        step: 1,
        cardLabel: 'Tarjeta 1 · Inicio + ciclo 1',
        holes: [0, 3, 6, 10],
        millOp: '0 + 1 = 1',
        v1: '1',
        v2: '1',
        v3: '1',
        output: '1',
        note: 'El Almacén guarda el contador (V₁ = 1) y la suma acumulada (V₂ = 1).',
      },
      {
        step: 2,
        cardLabel: 'Tarjeta 2 · Bucle (n = 2)',
        holes: [1, 3, 5, 9, 11],
        millOp: '1 + 2 = 3',
        v1: '2',
        v2: '3',
        v3: '3',
        output: '3',
        note: 'La misma tarjeta de operación se reutiliza: el Molino suma el nuevo contador al total.',
      },
      {
        step: 3,
        cardLabel: 'Tarjeta 3 · Bucle (n = 3)',
        holes: [0, 2, 5, 8, 11],
        millOp: '3 + 3 = 6',
        v1: '3',
        v2: '6',
        v3: '6',
        output: '6',
        note: 'Así nacen los números triangulares (1, 3, 6, 10, 15…) con un único ciclo repetido.',
      },
      {
        step: 4,
        cardLabel: 'Tarjeta 4 · Bucle (n = 4)',
        holes: [1, 4, 6, 8, 10],
        millOp: '6 + 4 = 10',
        v1: '4',
        v2: '10',
        v3: '10',
        output: '10',
        note: 'Una sola regla iterativa evita escribir a mano un cálculo nuevo para cada caso.',
      },
      {
        step: 5,
        cardLabel: 'Tarjeta 5 · Fin de bucle (n = 5)',
        holes: [0, 3, 4, 7, 9, 11],
        millOp: '10 + 5 = 15',
        v1: '5',
        v2: '15',
        v3: '15',
        output: '15',
        note: 'Salida final: 15. Ya tienes el corazón de un bucle moderno tipo «for».',
      },
    ];
  }

  if (id === 'bernoulli') {
    const b2 = formatFrac(bernoulliExact(2));
    const b4 = formatFrac(bernoulliExact(4));
    const b6 = formatFrac(bernoulliExact(6));
    const b8 = formatFrac(bernoulliExact(8));
    return [
      {
        step: 1,
        cardLabel: 'Nota G · B₁ de Ada (B₂ hoy)',
        holes: [0, 4, 7, 11],
        millOp: '−(−1/2 + 1) / 3 = ' + b2,
        v1: 'n = 1',
        v2: 'A₀ = −1/6',
        v3: 'B₂ = ' + b2,
        output: b2,
        note: 'Primer resultado de la famosa tabla de 1843: B₁ en la notación de Ada corresponde a B₂ = 1/6 hoy.',
      },
      {
        step: 2,
        cardLabel: 'Nota G · B₃ de Ada (B₄ hoy)',
        holes: [1, 2, 6, 9, 10],
        millOp: 'Σ términos previos → ' + b4,
        v1: 'n = 2',
        v2: 'B₂ = ' + b2,
        v3: 'B₄ = ' + b4,
        output: b4,
        note: 'La máquina reutiliza B₂ guardado en el Almacén para calcular el siguiente número sin reescribir la regla.',
      },
      {
        step: 3,
        cardLabel: 'Nota G · B₅ de Ada (B₆ hoy)',
        holes: [0, 2, 4, 7, 8, 10],
        millOp: 'Bucle interno (2 pasos) → ' + b6,
        v1: 'n = 3',
        v2: 'B₄ = ' + b4,
        v3: 'B₆ = ' + b6,
        output: b6,
        note: 'Aquí entra el bucle anidado de la Nota G: el mismo juego de tarjetas se rebobina según el valor de n.',
      },
      {
        step: 4,
        cardLabel: 'Nota G · B₇ de Ada (B₈ hoy)',
        holes: [1, 3, 5, 6, 8, 11],
        millOp: 'Bucle interno (3 pasos) → ' + b8,
        v1: 'n = 4',
        v2: 'B₆ = ' + b6,
        v3: 'B₈ = ' + b8,
        output: b8,
        note: 'Salida exacta: −1/30. En la imprenta de 1843 apareció una pequeña errata en el paso 4 (V₅/V₄ invertido), ¡el primer «bug» famoso!',
      },
    ];
  }

  // Programa 3: música / símbolos (Visión de la Nota A)
  return [
    {
      step: 1,
      cardLabel: 'Nota A · Pulso 1 (Do4)',
      holes: [0, 5, 8],
      millOp: 'Regla armónica → Do4',
      v1: '261,6 Hz',
      v2: '1 : 1',
      v3: 'Do4',
      output: 'Do4',
      note: 'Si un número representa una altura musical, la misma lógica de tarjetas puede tejer melodías.',
      freqHz: 261.63,
      noteName: 'Do4',
    },
    {
      step: 2,
      cardLabel: 'Nota A · Pulso 2 (Mi4)',
      holes: [1, 4, 9],
      millOp: '× 5/4 → Mi4',
      v1: '329,6 Hz',
      v2: '5 : 4',
      v3: 'Mi4',
      output: 'Mi4',
      note: 'Una tercera mayor nace de una proporción numérica sencilla (5:4) ejecutada por el Molino.',
      freqHz: 329.63,
      noteName: 'Mi4',
    },
    {
      step: 3,
      cardLabel: 'Nota A · Pulso 3 (Sol4)',
      holes: [2, 5, 10],
      millOp: '× 3/2 → Sol4',
      v1: '392,0 Hz',
      v2: '3 : 2',
      v3: 'Sol4',
      output: 'Sol4',
      note: 'La quinta justa (3:2) completa el acorde mayor que Pitágoras ya admiraba siglos antes.',
      freqHz: 392.0,
      noteName: 'Sol4',
    },
    {
      step: 4,
      cardLabel: 'Nota A · Pulso 4 (Si4)',
      holes: [0, 3, 7, 11],
      millOp: '× 15/8 → Si4',
      v1: '493,9 Hz',
      v2: '15 : 8',
      v3: 'Si4',
      output: 'Si4',
      note: 'El patrón sigue subiendo con una regla exacta: exactamente lo que Ada llamó «ciencia poética».',
      freqHz: 493.88,
      noteName: 'Si4',
    },
    {
      step: 5,
      cardLabel: 'Nota A · Pulso 5 (Do5)',
      holes: [1, 6, 8, 10],
      millOp: '× 2/1 → Do5',
      v1: '523,3 Hz',
      v2: '2 : 1',
      v3: 'Do5',
      output: 'Do5',
      note: 'Doble frecuencia, misma nota una octava arriba: una proporción matemática convertida en música.',
      freqHz: 523.25,
      noteName: 'Do5',
    },
    {
      step: 6,
      cardLabel: 'Nota A · Pulso 6 (Sol4)',
      holes: [2, 4, 9, 11],
      millOp: 'Retorno → Sol4',
      v1: '392,0 Hz',
      v2: '3 : 2',
      v3: 'Sol4',
      output: 'Sol4',
      note: 'La máquina no «entiende» la melodía, pero transforma símbolos siguiendo reglas —la semilla de la informática moderna.',
      freqHz: 392.0,
      noteName: 'Sol4',
    },
  ];
}

export interface AdaDictItem {
  id: string;
  tabLabel: string;
  thenTitle: string;
  nowTitle: string;
  summary: string;
  analogy: string;
}

export const ADA_DICTIONARY: AdaDictItem[] = [
  {
    id: 'almacen',
    tabLabel: 'Almacén → RAM',
    thenTitle: 'The Store (columnas de ruedas)',
    nowTitle: 'Memoria RAM / Registros',
    summary:
      'Babbage separó el lugar donde se guardan los números del lugar donde se calculan. Cada columna vertical de engranajes conservaba una variable como V₁, V₂ o V₃.',
    analogy: 'Exactamente la misma idea que las variables en Python o JavaScript.',
  },
  {
    id: 'molino',
    tabLabel: 'Molino → CPU',
    thenTitle: 'The Mill (engranajes aritméticos)',
    nowTitle: 'Procesador (CPU / ALU)',
    summary:
      'Tomaba dos valores del Almacén, los sumaba, restaba, multiplicaba o dividía y devolvía el resultado a otra columna. Ada comprendió que separar datos y operaciones cambiaba todo.',
    analogy: 'El «molino» mecánico de vapor se convirtió un siglo después en miles de millones de transistores.',
  },
  {
    id: 'tarjetas',
    tabLabel: 'Tarjetas → Código',
    thenTitle: 'Tarjetas perforadas de Jacquard',
    nowTitle: 'Programas y bucles',
    summary:
      'Inspirados en los telares automáticos de Joseph Marie Jacquard, los agujeros indicaban qué operación ejecutar. Ada escribió en la Nota G cómo rebobinar una secuencia entera: el bucle.',
    analogy: '«La Máquina Analítica teje patrones algebraicos tal como el telar de Jacquard teje flores y hojas.»',
  },
  {
    id: 'simbolos',
    tabLabel: 'Nota A → Símbolos',
    thenTitle: 'Más allá de hacer cuentas',
    nowTitle: 'Música, texto, gráficos e IA',
    summary:
      'Mientras otros solo veían una calculadora gigante de tablas navales, Ada advirtió que si la música o el lenguaje pueden codificarse en símbolos y reglas, la máquina podría manipularlos.',
    analogy: 'Tu móvil reproduce canciones, edita fotos y traduce idiomas por esa misma idea.',
  },
];
