// =============================================================================
// Motor matemático puro: Serie ISO 216 (A0–A8), proporción √2, doblado,
// ajuste 2-en-1 de fotocopiadora, peso por g/m² y papeles del mundo.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const SQRT2 = Math.SQRT2;

export interface IsoSize {
  n: number;
  label: string;
  widthMm: number;
  heightMm: number;
  example: string;
  color: string;
}

export interface WorldPaper {
  id: string;
  name: string;
  region: string;
  emoji: string;
  widthMm: number;
  heightMm: number;
  color: string;
  usesSqrt2: boolean;
  pros: string;
  cons: string;
}

export const ISO_A_SIZES: IsoSize[] = [
  { n: 0, label: 'A0', widthMm: 841, heightMm: 1189, example: 'Plano técnico gigante (1 m²)', color: '#84cc16' },
  { n: 1, label: 'A1', widthMm: 594, heightMm: 841, example: 'Cartel de exposición', color: '#22c55e' },
  { n: 2, label: 'A2', widthMm: 420, heightMm: 594, example: 'Póster de pared', color: '#14b8a6' },
  { n: 3, label: 'A3', widthMm: 297, heightMm: 420, example: 'Lámina de dibujo', color: '#38bdf8' },
  { n: 4, label: 'A4', widthMm: 210, heightMm: 297, example: 'Folio escolar y oficina', color: '#a3e635' },
  { n: 5, label: 'A5', widthMm: 148, heightMm: 210, example: 'Cuaderno pequeño / libro', color: '#f59e0b' },
  { n: 6, label: 'A6', widthMm: 105, heightMm: 148, example: 'Postal o agenda de bolsillo', color: '#fb7185' },
  { n: 7, label: 'A7', widthMm: 74, heightMm: 105, example: 'Ficha de estudio', color: '#c084fc' },
  { n: 8, label: 'A8', widthMm: 52, heightMm: 74, example: 'Tarjeta pequeña', color: '#f97316' },
];

/**
 * Dimensiones exactas teóricas del tamaño A_n en milímetros (área = 1 / 2^n m²).
 */
export function isoAExactMm(n: number): {
  widthMm: number;
  heightMm: number;
  areaM2: number;
} {
  const widthMm = 1000 / 2 ** ((2 * n + 1) / 4);
  const heightMm = 1000 / 2 ** ((2 * n - 1) / 4);
  const areaM2 = 1 / 2 ** n;
  return { widthMm, heightMm, areaM2 };
}

/**
 * Peso exacto en gramos de `count` hojas de tamaño A_n con gramaje `gsm` (g/m²).
 * Ejemplo: 1 hoja A4 de 80 g/m² = 80 / 16 = 5 gramos exactos.
 */
export function sheetWeightGrams(sizeN: number, gsm = 80, count = 1): number {
  return (gsm / 2 ** sizeN) * count;
}

/** Relación de aspecto lado largo / lado corto (siempre ≥ 1). */
export function aspectRatio(width: number, height: number): number {
  const a = Math.max(width, height);
  const b = Math.min(width, height);
  return b > 0 ? a / b : 1;
}

/**
 * Dobla una hoja por la mitad (dividiendo siempre el lado más largo entre 2)
 * `folds` veces seguidas y calcula la variación de forma respecto a la original.
 */
export function foldSheet(
  width: number,
  height: number,
  folds: number,
): { width: number; height: number; ratio: number; ratioDiffPct: number } {
  let w = width;
  let h = height;
  const origRatio = aspectRatio(w, h);
  const steps = Math.max(0, Math.floor(folds));

  for (let i = 0; i < steps; i++) {
    if (w >= h) w /= 2;
    else h /= 2;
  }

  const ratio = aspectRatio(w, h);
  const ratioDiffPct = (Math.abs(ratio - origRatio) / origRatio) * 100;
  return { width: w, height: h, ratio, ratioDiffPct };
}

/**
 * Calcula qué ocurre al reducir 2 hojas del mismo formato para meterlas juntas
 * (lado a lado) dentro de 1 hoja apaisada del mismo formato.
 */
export function twoUpFit(
  width: number,
  height: number,
): { scale: number; usedAreaPct: number; wastePct: number } {
  const longSide = Math.max(width, height);
  const shortSide = Math.min(width, height);
  const scale = Math.min((longSide / 2) / shortSide, shortSide / longSide);
  const usedAreaPct = Math.min(100, 2 * scale * scale * 100);
  const wastePct = Math.max(0, 100 - usedAreaPct);
  return { scale, usedAreaPct, wastePct };
}

export const WORLD_PAPERS: WorldPaper[] = [
  {
    id: 'iso-a4',
    name: 'ISO A4',
    region: 'Europa, América Latina, Asia, Oceanía',
    emoji: '🇪🇺',
    widthMm: 210,
    heightMm: 297,
    color: '#a3e635',
    usesSqrt2: true,
    pros: 'Proporción exacta √2: doblar, ampliar (141 %) y reducir 2-en-1 (71 %) nunca pierde papel ni estira el texto. Además A0 = 1 m² exacto.',
    cons: 'No encaja en pulgadas enteras (8,27" × 11,69"), por eso a EE. UU. le costó adoptarlo históricamente.',
  },
  {
    id: 'us-letter',
    name: 'US Letter',
    region: 'EE. UU., Canadá, México',
    emoji: '🇺🇸',
    widthMm: 215.9,
    heightMm: 279.4,
    color: '#38bdf8',
    usesSqrt2: false,
    pros: 'Medidas cómodas en pulgadas exactas (8,5" × 11") y ligeramente más ancho y corto que el A4.',
    cons: 'Al doblarlo cambia de forma (+19,4 %). Al imprimir 2 páginas en 1 hoja, se desperdicia un 16,3 % en márgenes vacíos.',
  },
  {
    id: 'us-legal',
    name: 'US Legal',
    region: 'Contratos y juzgados (EE. UU.)',
    emoji: '⚖️',
    widthMm: 215.9,
    heightMm: 355.6,
    color: '#fb7185',
    usesSqrt2: false,
    pros: 'Muy alargado (8,5" × 14"), permite más texto vertical por página en contratos legales.',
    cons: 'Es un formato muy distinto al Letter: al doblarlo pierde toda semejanza y en 2-en-1 desperdicia un 26,3 % del papel.',
  },
  {
    id: 'jis-b5',
    name: 'JIS B5',
    region: 'Japón (cuadernos, libros, manga)',
    emoji: '🇯🇵',
    widthMm: 182,
    heightMm: 257,
    color: '#f59e0b',
    usesSqrt2: true,
    pros: '¡También usa √2! Japón partió de un pliego B0 de 1,5 m², logrando la misma magia al doblar y fotocopiar (apenas 0,2 % de margen).',
    cons: 'Al ser un estándar propio distinto de ISO B5, a veces no coincide con carpetas o impresoras europeas.',
  },
  {
    id: 'folio-es',
    name: 'Folio clásico',
    region: 'Antiguo estándar en España',
    emoji: '📜',
    widthMm: 215,
    heightMm: 315,
    color: '#c084fc',
    usesSqrt2: false,
    pros: 'Históricamente dio nombre a «un folio»: ligeramente más alto que el A4, muy popular antes de 1970.',
    cons: 'Su proporción (1,465) no es √2: al doblarlo se deforma poco a poco y al fotocopiar 2-en-1 deja un 6,9 % vacío.',
  },
  {
    id: 'square',
    name: 'Cuadrado',
    region: 'Origami / papiroflexia',
    emoji: '⬜',
    widthMm: 200,
    heightMm: 200,
    color: '#f97316',
    usesSqrt2: false,
    pros: 'Simetría total en 4 ejes: ideal para doblar figuras de origami y diseños cuadrados.',
    cons: 'El peor formato para libros y apuntes: al doblarlo se convierte en 2:1 (el doble de largo que de ancho) y en 2-en-1 se pierde la mitad del papel (50 %).',
  },
];
