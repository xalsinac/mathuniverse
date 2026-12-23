// =============================================================================
// Motor geométrico puro: Teselaciones regulares, perímetro a igual área y cera
// Sin DOM ni enums (compatible con node --test en Node 22)
// =============================================================================

export interface WaxEntry {
  shape: 'triangle' | 'square' | 'hexagon' | 'circle';
  label: string;
  sides: number | null;
  perimeterPerCell: number;
  totalWax: number;
  extraPctVsHex: number;
  tilesPlane: boolean;
}

/**
 * Ángulo interior (en grados) de un polígono regular de `n` lados.
 */
export function interiorAngleDeg(n: number): number {
  return ((n - 2) * 180) / n;
}

/**
 * Número teórico de polígonos regulares de `n` lados que cabrían en 360°:
 * k = 360 / α(n) = 2n / (n - 2) = 2 + 4 / (n - 2).
 */
export function polygonsPerVertex(n: number): number {
  return (2 * n) / (n - 2);
}

/**
 * Un polígono regular tesela el plano él solo si y solo si (n - 2) divide a 4:
 * únicamente n = 3 (triángulo), n = 4 (cuadrado) y n = 6 (hexágono).
 */
export function tilesPlaneRegular(n: number): boolean {
  if (!Number.isInteger(n) || n < 3) return false;
  return 4 % (n - 2) === 0;
}

/**
 * Perímetro exacto de un polígono regular de `n` lados cuya área vale `area`.
 * P_n = 2 * sqrt(n * A * tan(π / n))
 */
export function regularPerimeterForArea(n: number, area: number): number {
  if (n < 3 || area <= 0) return 0;
  return 2 * Math.sqrt(n * area * Math.tan(Math.PI / n));
}

/**
 * Perímetro exacto de un círculo de área `area`: P = 2 * sqrt(π * A).
 */
export function circlePerimeterForArea(area: number): number {
  if (area <= 0) return 0;
  return 2 * Math.sqrt(Math.PI * area);
}

/**
 * Densidad máxima de empaquetamiento hexagonal de círculos idénticos:
 * η = π / (2√3) ≈ 0.90689968 (deja un 9.31 % de huecos vacíos).
 */
export function circlePackingEfficiency(): number {
  return Math.PI / (2 * Math.sqrt(3));
}

/**
 * Comparativa exacta de gasto de cera entre triángulo, cuadrado, hexágono y círculo.
 * Con `sharedWalls = true`, en un panal grande cada pared interna se comparte entre 2 celdas
 * (se divide el perímetro interior por 2, manteniendo exactamente la misma proporción).
 */
export function waxComparison(
  areaPerCell: number,
  cellCount: number,
  sharedWalls = true,
): WaxEntry[] {
  const factor = sharedWalls ? 0.5 : 1;
  const pTri = regularPerimeterForArea(3, areaPerCell);
  const pSq = regularPerimeterForArea(4, areaPerCell);
  const pHex = regularPerimeterForArea(6, areaPerCell);
  const pCir = circlePerimeterForArea(areaPerCell);

  const hexTotal = pHex * cellCount * factor;

  const makeEntry = (
    shape: WaxEntry['shape'],
    label: string,
    sides: number | null,
    perCell: number,
    tilesPlane: boolean,
    wallFactor: number,
  ): WaxEntry => {
    const totalWax = perCell * cellCount * wallFactor;
    const extraPctVsHex = hexTotal > 0 ? ((totalWax - hexTotal) / hexTotal) * 100 : 0;
    return {
      shape,
      label,
      sides,
      perimeterPerCell: perCell,
      totalWax,
      extraPctVsHex,
      tilesPlane,
    };
  };

  return [
    makeEntry('triangle', 'Triángulo', 3, pTri, true, factor),
    makeEntry('square', 'Cuadrado', 4, pSq, true, factor),
    makeEntry('hexagon', 'Hexágono', 6, pHex, true, factor),
    // Los círculos solo se tocan en puntos: no pueden compartir paredes completas
    makeEntry('circle', 'Círculo (con huecos)', null, pCir, false, 1),
  ];
}
