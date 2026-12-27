// =============================================================================
// Motor matemático puro: Optimización de una lata cilíndrica (derivadas),
// grosor real de tapas vs. pared, desperdicio de troquelado hexagonal,
// comparación de envases y escala de producción industrial.
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export const ALUMINUM_DENSITY_G_CM3 = 2.7;
export const DEFAULT_WALL_THICKNESS_CM = 0.012; // 0,12 mm espesor equivalente lateral
export const HEX_STAMPING_WASTE = (2 * Math.sqrt(3)) / Math.PI; // ≈ 1,10266 (+10,27 %)
export const VOLUME_PRESETS = [250, 330, 500] as const;
export const FOOTBALL_FIELD_CM2 = 71_400_000; // 7.140 m² (105 × 68 m)

export interface CanAreas {
  heightCm: number;
  diameterCm: number;
  ratioHD: number;
  lidsAreaCm2: number;
  lateralAreaCm2: number;
  totalAreaCm2: number;
  lidsSharePct: number;
  lateralSharePct: number;
}

export interface CanMass {
  kEff: number;
  effectiveAreaCm2: number;
  lidsMassG: number;
  lateralMassG: number;
  totalMassG: number;
}

export interface OptimalCanResult {
  kEff: number;
  radiusCm: number;
  diameterCm: number;
  heightCm: number;
  ratioHD: number;
  areas: CanAreas;
  mass: CanMass;
}

export type ContainerId = 'sphere' | 'ideal-cylinder' | 'real-can' | 'cube';

export interface ContainerComparison {
  id: ContainerId;
  name: string;
  dimLabel: string;
  areaCm2: number;
  packingPct: number;
  vsIdealPct: number;
  pros: string;
  cons: string;
  color: string;
}

export interface FactoryImpactResult {
  optRadiusCm: number;
  extraMassPerCanG: number;
  extraAreaPerCanCm2: number;
  extraPct: number;
  totalTons: number;
  footballFields: number;
}

/** Altura del cilindro en cm para un volumen V (cm³ = ml) y radio r (cm). */
export function canHeight(volumeCm3: number, radiusCm: number): number {
  return volumeCm3 / (Math.PI * radiusCm * radiusCm);
}

/** Áreas geométricas de un cilindro cerrado de volumen V y radio r. */
export function canAreas(volumeCm3: number, radiusCm: number): CanAreas {
  const heightCm = canHeight(volumeCm3, radiusCm);
  const diameterCm = 2 * radiusCm;
  const ratioHD = heightCm / diameterCm;
  const lidsAreaCm2 = 2 * Math.PI * radiusCm * radiusCm;
  const lateralAreaCm2 = (2 * volumeCm3) / radiusCm;
  const totalAreaCm2 = lidsAreaCm2 + lateralAreaCm2;
  const lidsSharePct = (lidsAreaCm2 / totalAreaCm2) * 100;
  const lateralSharePct = (lateralAreaCm2 / totalAreaCm2) * 100;

  return {
    heightCm,
    diameterCm,
    ratioHD,
    lidsAreaCm2,
    lateralAreaCm2,
    totalAreaCm2,
    lidsSharePct,
    lateralSharePct,
  };
}

/** Primera derivada de la superficie total A(r) = 2πr² + 2V/r. */
export function canAreaDerivative(volumeCm3: number, radiusCm: number): number {
  return 4 * Math.PI * radiusCm - (2 * volumeCm3) / (radiusCm * radiusCm);
}

/** Segunda derivada de la superficie total A''(r) = 4π + 4V/r³ (siempre > 0 para r > 0). */
export function canAreaSecondDerivative(volumeCm3: number, radiusCm: number): number {
  return 4 * Math.PI + (4 * volumeCm3) / (radiusCm * radiusCm * radiusCm);
}

/**
 * Masa real/equivalente de aluminio (g) considerando que las tapas pueden ser
 * `lidFactor` veces más gruesas/caras que la pared y opcionalmente incluir el
 * recorte de chapa al troquelar círculos en empaquetado hexagonal (+10,27 %).
 */
export function canMassGrams(
  volumeCm3: number,
  radiusCm: number,
  lidFactor = 1,
  includeHexWaste = false,
  wallThicknessCm = DEFAULT_WALL_THICKNESS_CM,
): CanMass {
  const kEff = lidFactor * (includeHexWaste ? HEX_STAMPING_WASTE : 1);
  const lidsEffArea = 2 * kEff * Math.PI * radiusCm * radiusCm;
  const lateralArea = (2 * volumeCm3) / radiusCm;
  const effectiveAreaCm2 = lidsEffArea + lateralArea;
  const densityThickness = wallThicknessCm * ALUMINUM_DENSITY_G_CM3;

  const lidsMassG = lidsEffArea * densityThickness;
  const lateralMassG = lateralArea * densityThickness;
  const totalMassG = effectiveAreaCm2 * densityThickness;

  return {
    kEff,
    effectiveAreaCm2,
    lidsMassG,
    lateralMassG,
    totalMassG,
  };
}

/**
 * Dimensiones exactas que minimizan la masa/coste de aluminio para un volumen V
 * y factor efectivo de tapas kEff. En el mínimo siempre se cumple h* / (2r*) = kEff.
 */
export function optimalCan(
  volumeCm3: number,
  lidFactor = 1,
  includeHexWaste = false,
  wallThicknessCm = DEFAULT_WALL_THICKNESS_CM,
): OptimalCanResult {
  const kEff = lidFactor * (includeHexWaste ? HEX_STAMPING_WASTE : 1);
  const radiusCm = Math.cbrt(volumeCm3 / (2 * Math.PI * kEff));
  const diameterCm = 2 * radiusCm;
  const heightCm = canHeight(volumeCm3, radiusCm);
  const ratioHD = heightCm / diameterCm;
  const areas = canAreas(volumeCm3, radiusCm);
  const mass = canMassGrams(volumeCm3, radiusCm, lidFactor, includeHexWaste, wallThicknessCm);

  return {
    kEff,
    radiusCm,
    diameterCm,
    heightCm,
    ratioHD,
    areas,
    mass,
  };
}

const fmt1 = (n: number): string => n.toFixed(1).replace('.', ',');

/** Compara 4 envases que almacenan exactamente el mismo volumen V (cm³). */
export function compareContainers(volumeCm3: number): ContainerComparison[] {
  const sphereR = Math.cbrt((3 * volumeCm3) / (4 * Math.PI));
  const sphereArea = 4 * Math.PI * sphereR * sphereR;

  const ideal = optimalCan(volumeCm3, 1, false);
  const idealArea = ideal.areas.totalAreaCm2;

  const realR = 3.3 * Math.cbrt(volumeCm3 / 330);
  const realAreas = canAreas(volumeCm3, realR);

  const cubeSide = Math.cbrt(volumeCm3);
  const cubeArea = 6 * cubeSide * cubeSide;

  const vsIdeal = (area: number) => ((area - idealArea) / idealArea) * 100;

  return [
    {
      id: 'sphere',
      name: 'Esfera',
      dimLabel: `Ø ${fmt1(2 * sphereR)} cm`,
      areaCm2: sphereArea,
      packingPct: 74.05,
      vsIdealPct: vsIdeal(sphereArea),
      pros: 'Mínimo absoluto de superficie en el universo: gasta un 12,7 % menos que el cilindro óptimo.',
      cons: 'Rueda por la mesa, es cara de fabricar en aluminio y en cajas deja casi un 26 % de aire muerto.',
      color: '#38bdf8',
    },
    {
      id: 'ideal-cylinder',
      name: 'Cilindro óptimo',
      dimLabel: `Ø ${fmt1(ideal.diameterCm)} × ${fmt1(ideal.heightCm)} cm`,
      areaCm2: idealArea,
      packingPct: 90.69,
      vsIdealPct: 0,
      pros: 'Gana entre todos los cilindros de espesor uniforme (h = 2r) y se apila de pie sin rodar.',
      cons: 'Un poco ancho para coger con una mano y no tiene en cuenta que la tapa real es más gruesa.',
      color: '#a3e635',
    },
    {
      id: 'real-can',
      name: 'Lata clásica',
      dimLabel: `Ø ${fmt1(realAreas.diameterCm)} × ${fmt1(realAreas.heightCm)} cm`,
      areaCm2: realAreas.totalAreaCm2,
      packingPct: 90.69,
      vsIdealPct: vsIdeal(realAreas.totalAreaCm2),
      pros: 'Cómoda en la mano y óptima cuando la tapa es ~1,75× más gruesa para resistir el gas.',
      cons: 'A espesor constante usa un 1,5 % más de chapa que el cilindro h = 2r (pero ahorra en tapas reales).',
      color: '#fb7185',
    },
    {
      id: 'cube',
      name: 'Cubo / Brik',
      dimLabel: `${fmt1(cubeSide)} × ${fmt1(cubeSide)} × ${fmt1(cubeSide)} cm`,
      areaCm2: cubeArea,
      packingPct: 100,
      vsIdealPct: vsIdeal(cubeArea),
      pros: 'Aprovechamiento perfecto del 100 % en cajas, palés y camiones: cero huecos perdidos.',
      cons: 'Gasta un 8,4 % más de material que el cilindro óptimo y sus aristas soportan mal el gas a presión.',
      color: '#fbbf24',
    },
  ];
}

/**
 * Calcula cuánto aluminio y área extra (en toneladas y campos de fútbol) supone
 * fabricar `canCount` latas con radio `radiusCm` respecto al óptimo `r*`.
 */
export function factoryImpact(
  volumeCm3: number,
  radiusCm: number,
  canCount: number,
  lidFactor = 1,
  includeHexWaste = false,
): FactoryImpactResult {
  const opt = optimalCan(volumeCm3, lidFactor, includeHexWaste);
  const current = canMassGrams(volumeCm3, radiusCm, lidFactor, includeHexWaste);
  const extraMassPerCanG = current.totalMassG - opt.mass.totalMassG;
  const extraAreaPerCanCm2 = current.effectiveAreaCm2 - opt.mass.effectiveAreaCm2;
  const extraPct = opt.mass.totalMassG > 0 ? (extraMassPerCanG / opt.mass.totalMassG) * 100 : 0;
  const totalTons = (extraMassPerCanG * canCount) / 1_000_000;
  const footballFields = (extraAreaPerCanCm2 * canCount) / FOOTBALL_FIELD_CM2;

  return {
    optRadiusCm: opt.radiusCm,
    extraMassPerCanG,
    extraAreaPerCanCm2,
    extraPct,
    totalTons,
    footballFields,
  };
}
