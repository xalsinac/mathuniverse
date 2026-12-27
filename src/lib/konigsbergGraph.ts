// =============================================================================
// Motor puro de grafos: Los 7 puentes de Königsberg (Leonhard Euler, 1736)
// Sin DOM, sin enums de TypeScript (compatible con node --test en Node 22).
// =============================================================================

export type ZoneId = 'N' | 'I' | 'S' | 'E';

export type KonigsbergMode = 'classic-1736' | 'bridge-8' | 'kaliningrad-1945';

export interface BridgeEdge {
  id: string;
  name: string;
  a: ZoneId;
  b: ZoneId;
}

export interface ZoneMeta {
  id: ZoneId;
  label: string;
  short: string;
}

export interface EulerAnalysis {
  degrees: Record<ZoneId, number>;
  oddZones: ZoneId[];
  verdict: 'circuit' | 'trail' | 'impossible';
  totalBridges: number;
}

export const ZONES: Record<ZoneId, ZoneMeta> = {
  N: { id: 'N', label: 'Orilla Norte', short: 'Norte' },
  I: { id: 'I', label: 'Isla Kneiphof', short: 'Isla' },
  S: { id: 'S', label: 'Orilla Sur', short: 'Sur' },
  E: { id: 'E', label: 'Península Este', short: 'Este' },
};

const CLASSIC_BRIDGES: BridgeEdge[] = [
  { id: 'b1', name: 'Krämerbrücke (N–I)', a: 'N', b: 'I' },
  { id: 'b2', name: 'Schmiedebrücke (N–I)', a: 'N', b: 'I' },
  { id: 'b3', name: 'Grüne Brücke (S–I)', a: 'S', b: 'I' },
  { id: 'b4', name: 'Köttelbrücke (S–I)', a: 'S', b: 'I' },
  { id: 'b5', name: 'Honigbrücke (I–E)', a: 'I', b: 'E' },
  { id: 'b6', name: 'Holzbrücke (N–E)', a: 'N', b: 'E' },
  { id: 'b7', name: 'Hohe Brücke (S–E)', a: 'S', b: 'E' },
];

const EXTRA_BRIDGE_8: BridgeEdge = {
  id: 'b8',
  name: 'Puente Nuevo (N–S)',
  a: 'N',
  b: 'S',
};

/** Devuelve el conjunto exacto de puentes para cada escenario histórico. */
export function getBridgesForMode(mode: KonigsbergMode): BridgeEdge[] {
  if (mode === 'bridge-8') {
    return [...CLASSIC_BRIDGES, EXTRA_BRIDGE_8];
  }
  if (mode === 'kaliningrad-1945') {
    // Tras los bombardeos de 1944/1945 desaparecieron dos puentes hacia la isla (uno norte y uno sur)
    return CLASSIC_BRIDGES.filter((b) => b.id !== 'b2' && b.id !== 'b4');
  }
  return [...CLASSIC_BRIDGES];
}

/** Calcula los grados de las 4 zonas, los vértices impares y el veredicto de Euler. */
export function analyzeEulerGraph(mode: KonigsbergMode): EulerAnalysis {
  const bridges = getBridgesForMode(mode);
  const degrees: Record<ZoneId, number> = { N: 0, I: 0, S: 0, E: 0 };

  for (const edge of bridges) {
    degrees[edge.a] += 1;
    degrees[edge.b] += 1;
  }

  const oddZones = (['N', 'I', 'S', 'E'] as ZoneId[]).filter((z) => degrees[z] % 2 !== 0);
  const verdict: EulerAnalysis['verdict'] =
    oddZones.length === 0 ? 'circuit' : oddZones.length === 2 ? 'trail' : 'impossible';

  return {
    degrees,
    oddZones,
    verdict,
    totalBridges: bridges.length,
  };
}

/** Devuelve el destino al cruzar un puente desde `fromZone`, o null si no conecta. */
export function crossBridge(edge: BridgeEdge, fromZone: ZoneId): ZoneId | null {
  if (edge.a === fromZone) return edge.b;
  if (edge.b === fromZone) return edge.a;
  return null;
}

/** Puentes todavía sin cruzar accesibles desde `currentZone`. */
export function availableBridgesFrom(
  mode: KonigsbergMode,
  currentZone: ZoneId,
  usedIds: Set<string>,
): BridgeEdge[] {
  return getBridgesForMode(mode).filter(
    (edge) => !usedIds.has(edge.id) && (edge.a === currentZone || edge.b === currentZone),
  );
}
