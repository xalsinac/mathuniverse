// =============================================================================
// MOTOR 3D DE CUBO DE RUBIK (2×2 y 3×3) — SIN DEPENDENCIAS EXTERNAS
// =============================================================================

export type FaceColor = 'W' | 'Y' | 'G' | 'B' | 'R' | 'O' | 'X';
export type Axis = 'x' | 'y' | 'z';
export type Vec3 = [number, number, number];
export type MoveBase = 'R' | 'L' | 'U' | 'D' | 'F' | 'B' | 'x' | 'y' | 'z';

export interface CubeMove {
  token: string;
  base: MoveBase;
  axis: Axis;
  layer: -1 | 0 | 1; // 0 = rotación completa del cubo
  turns: 1 | -1 | 2; // multiplicador respecto a baseAngle
  angleRad: number; // ángulo exacto en radianes (regla de la mano derecha)
}

export interface Sticker {
  dir: Vec3;
  color: FaceColor;
}

export interface Cubie {
  id: string;
  home: Vec3;
  pos: Vec3; // Coordenadas enteras: 3×3 en {-2,0,2}, 2×2 en {-1,1}
  stickers: Sticker[];
}

export interface CubeState {
  size: 2 | 3;
  yellowTop: boolean;
  cubies: Cubie[];
}

export interface CubeCamera {
  yaw: number; // radianes alrededor de Y
  pitch: number; // radianes alrededor de X
}

export const FACE_HEX: Record<FaceColor, string> = {
  W: '#f8fafc', // Blanco
  Y: '#facc15', // Amarillo
  G: '#22c55e', // Verde
  B: '#3b82f6', // Azul
  R: '#ef4444', // Rojo
  O: '#f97316', // Naranja
  X: '#475569', // Atenuado (enfoque pedagógico)
};

export const FACE_NAMES_ES: Record<Exclude<FaceColor, 'X'>, string> = {
  W: 'Blanco',
  Y: 'Amarillo',
  G: 'Verde',
  B: 'Azul',
  R: 'Rojo',
  O: 'Naranja',
};

const MOVE_DEFS: Record<MoveBase, { axis: Axis; layer: -1 | 0 | 1; baseAngle: number }> = {
  R: { axis: 'x', layer: 1, baseAngle: -Math.PI / 2 },
  L: { axis: 'x', layer: -1, baseAngle: Math.PI / 2 },
  U: { axis: 'y', layer: 1, baseAngle: -Math.PI / 2 },
  D: { axis: 'y', layer: -1, baseAngle: Math.PI / 2 },
  F: { axis: 'z', layer: 1, baseAngle: -Math.PI / 2 },
  B: { axis: 'z', layer: -1, baseAngle: Math.PI / 2 },
  x: { axis: 'x', layer: 0, baseAngle: -Math.PI / 2 },
  y: { axis: 'y', layer: 0, baseAngle: -Math.PI / 2 },
  z: { axis: 'z', layer: 0, baseAngle: -Math.PI / 2 },
};

export function rotateVec3(v: Vec3, axis: Axis, angleRad: number): Vec3 {
  const [x, y, z] = v;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  if (axis === 'x') return [x, y * c - z * s, y * s + z * c];
  if (axis === 'y') return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
}

function roundVec3(v: Vec3): Vec3 {
  const rx = Math.round(v[0]);
  const ry = Math.round(v[1]);
  const rz = Math.round(v[2]);
  return [rx === 0 ? 0 : rx, ry === 0 ? 0 : ry, rz === 0 ? 0 : rz];
}

export function createSolvedCube(size: 2 | 3, yellowTop = true): CubeState {
  const coords = size === 3 ? [-2, 0, 2] : [-1, 1];
  const max = size === 3 ? 2 : 1;
  const cubies: Cubie[] = [];

  const colorMap: { posY: FaceColor; negY: FaceColor; posX: FaceColor; negX: FaceColor; posZ: FaceColor; negZ: FaceColor } =
    yellowTop
      ? { posY: 'Y', negY: 'W', posZ: 'G', negZ: 'B', posX: 'R', negX: 'O' }
      : { posY: 'W', negY: 'Y', posZ: 'G', negZ: 'B', posX: 'O', negX: 'R' };

  for (const x of coords) {
    for (const y of coords) {
      for (const z of coords) {
        if (size === 3 && x === 0 && y === 0 && z === 0) continue; // núcleo oculto
        const stickers: Sticker[] = [];
        if (x === max) stickers.push({ dir: [1, 0, 0], color: colorMap.posX });
        if (x === -max) stickers.push({ dir: [-1, 0, 0], color: colorMap.negX });
        if (y === max) stickers.push({ dir: [0, 1, 0], color: colorMap.posY });
        if (y === -max) stickers.push({ dir: [0, -1, 0], color: colorMap.negY });
        if (z === max) stickers.push({ dir: [0, 0, 1], color: colorMap.posZ });
        if (z === -max) stickers.push({ dir: [0, 0, -1], color: colorMap.negZ });

        cubies.push({
          id: `${x},${y},${z}`,
          home: [x, y, z],
          pos: [x, y, z],
          stickers,
        });
      }
    }
  }

  return { size, yellowTop, cubies };
}

export function cloneCube(cube: CubeState): CubeState {
  return {
    size: cube.size,
    yellowTop: cube.yellowTop,
    cubies: cube.cubies.map((c) => ({
      id: c.id,
      home: [...c.home] as Vec3,
      pos: [...c.pos] as Vec3,
      stickers: c.stickers.map((s) => ({ dir: [...s.dir] as Vec3, color: s.color })),
    })),
  };
}

export function parseMove(token: string): CubeMove | null {
  const clean = token.trim().replace(/’/g, "'");
  const m = /^([RLUDFBxyz])('|2|2')?$/.exec(clean);
  if (!m) return null;
  const base = m[1] as MoveBase;
  const mod = m[2] || '';
  const def = MOVE_DEFS[base];
  const turns: 1 | -1 | 2 = mod === "'" ? -1 : mod.startsWith('2') ? 2 : 1;
  return {
    token: `${base}${mod === "2'" ? '2' : mod}`,
    base,
    axis: def.axis,
    layer: def.layer,
    turns,
    angleRad: def.baseAngle * turns,
  };
}

export function parseAlgorithm(alg: string): CubeMove[] {
  const tokens = alg.replace(/[()[\],·]/g, ' ').split(/\s+/).filter(Boolean);
  const moves: CubeMove[] = [];
  for (const t of tokens) {
    const mv = parseMove(t);
    if (mv) moves.push(mv);
  }
  return moves;
}

export function invertAlgorithm(alg: string): string {
  const moves = parseAlgorithm(alg).reverse();
  return moves
    .map((m) => {
      if (m.turns === 2) return `${m.base}2`;
      return m.turns === 1 ? `${m.base}'` : m.base;
    })
    .join(' ');
}

export function isCubieInMoveLayer(cubie: Cubie, move: CubeMove): boolean {
  if (move.layer === 0) return true;
  const idx = move.axis === 'x' ? 0 : move.axis === 'y' ? 1 : 2;
  const coord = cubie.pos[idx];
  return move.layer > 0 ? coord > 0 : coord < 0;
}

export function applyMove(cube: CubeState, move: CubeMove): void {
  for (const c of cube.cubies) {
    if (!isCubieInMoveLayer(c, move)) continue;
    c.pos = roundVec3(rotateVec3(c.pos, move.axis, move.angleRad));
    for (const s of c.stickers) {
      s.dir = roundVec3(rotateVec3(s.dir, move.axis, move.angleRad));
    }
  }
}

export function applyAlgorithm(cube: CubeState, alg: string): void {
  for (const mv of parseAlgorithm(alg)) {
    applyMove(cube, mv);
  }
}

export function isCubeSolved(cube: CubeState): boolean {
  const faceBuckets = new Map<string, FaceColor>();
  for (const c of cube.cubies) {
    for (const s of c.stickers) {
      const key = `${s.dir[0]},${s.dir[1]},${s.dir[2]}`;
      const existing = faceBuckets.get(key);
      if (existing === undefined) {
        faceBuckets.set(key, s.color);
      } else if (existing !== s.color) {
        return false;
      }
    }
  }
  return faceBuckets.size === 6;
}

export function generateScramble(size: 2 | 3, length?: number): string {
  const faces: MoveBase[] = size === 2 ? ['R', 'U', 'F'] : ['R', 'L', 'U', 'D', 'F', 'B'];
  const mods = ['', "'", '2'];
  const total = length ?? (size === 2 ? 9 : 20);
  const out: string[] = [];
  let lastFace: MoveBase | null = null;
  let lastAxis: Axis | null = null;

  for (let i = 0; i < total; i++) {
    let f = faces[Math.floor(Math.random() * faces.length)];
    let guard = 0;
    while (
      (f === lastFace || (size === 3 && MOVE_DEFS[f].axis === lastAxis && i > 1 && out[i - 2]?.[0] === f)) &&
      guard < 20
    ) {
      f = faces[Math.floor(Math.random() * faces.length)];
      guard++;
    }
    const mod = mods[Math.floor(Math.random() * mods.length)];
    out.push(`${f}${mod}`);
    lastFace = f;
    lastAxis = MOVE_DEFS[f].axis;
  }

  return out.join(' ');
}

// =============================================================================
// RENDERIZADOR 3D EN CANVAS 2D (ALGORITMO DEL PINTOR + SOMBREADO + GIRO SUAVE)
// =============================================================================

export interface RenderCubeOptions {
  camera: CubeCamera;
  dark: boolean;
  activeAnim?: { move: CubeMove; progress: number } | null;
  dimFilter?: (cubie: Cubie, sticker: Sticker) => boolean; // true => atenúa pegatina
  highlightDirs?: Axis[];
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

const LOCAL_FACE_BASES: { normal: Vec3; u: Vec3; v: Vec3 }[] = [
  { normal: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { normal: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { normal: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { normal: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { normal: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { normal: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
];

function getBasisForDir(dir: Vec3): { u: Vec3; v: Vec3 } {
  const [x, y, z] = dir;
  for (const b of LOCAL_FACE_BASES) {
    if (b.normal[0] === x && b.normal[1] === y && b.normal[2] === z) {
      return { u: b.u, v: b.v };
    }
  }
  return { u: [1, 0, 0], v: [0, 1, 0] };
}

export function drawCube3D(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cube: CubeState,
  opts: RenderCubeOptions,
): void {
  const { camera, dark, activeAnim, dimFilter } = opts;

  // Fondo limpio con halo radial sutil
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 18, W * 0.5, H * 0.5, Math.max(W, H) * 0.65);
  if (dark) {
    bg.addColorStop(0, '#102418');
    bg.addColorStop(1, '#060c0a');
  } else {
    bg.addColorStop(0, '#f4f9f5');
    bg.addColorStop(1, '#e4ece6');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Sombra suave flotante bajo el cubo
  ctx.save();
  const sh = ctx.createRadialGradient(W * 0.5, H * 0.84, 8, W * 0.5, H * 0.84, Math.min(W, H) * 0.3);
  sh.addColorStop(0, dark ? 'rgba(0,0,0,0.55)' : 'rgba(15,23,42,0.16)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.84, Math.min(W, H) * 0.3, Math.min(W, H) * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const camDist = cube.size === 3 ? 13.6 : 10.6;
  const focal = Math.min(W, H) * (cube.size === 3 ? 1.15 : 1.18);
  const cx = W * 0.5;
  const cy = H * 0.48;
  const halfBody = 0.94;
  const halfSticker = 0.8;
  const stickerLift = 0.952;

  const transformCam = (v: Vec3): Vec3 => {
    const ry = rotateVec3(v, 'y', camera.yaw);
    return rotateVec3(ry, 'x', camera.pitch);
  };

  const project = (v: Vec3): { x: number; y: number; z: number } => {
    const persp = focal / (camDist - v[2]);
    return { x: cx + v[0] * persp, y: cy - v[1] * persp, z: v[2] };
  };

  // Vector de luz direccional
  const lightDir: Vec3 = [0.42, 0.72, 0.55];
  const plasticColor = dark ? '#111827' : '#1e293b';
  const strokeColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.22)';

  type Quad = {
    pts: { x: number; y: number }[];
    depth: number;
    fill: string;
    stroke: string;
    isSticker: boolean;
  };
  const quads: Quad[] = [];

  const easedAngle = activeAnim ? activeAnim.move.angleRad * easeInOutCubic(Math.max(0, Math.min(1, activeAnim.progress))) : 0;

  for (const cubie of cube.cubies) {
    const inLayer = Boolean(activeAnim && isCubieInMoveLayer(cubie, activeAnim.move));
    const applyLayerRot = (v: Vec3): Vec3 =>
      inLayer && activeAnim ? rotateVec3(v, activeAnim.move.axis, easedAngle) : v;

    // 1) Caras de plástico oscuro del cubie
    for (const face of LOCAL_FACE_BASES) {
      const nWorld = applyLayerRot(face.normal);
      const nCam = transformCam(nWorld);
      if (nCam[2] <= -0.05) continue; // backface culling suave

      const corners: Vec3[] = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([su, sv]) => {
        const local: Vec3 = [
          cubie.pos[0] + face.normal[0] * halfBody + face.u[0] * su * halfBody + face.v[0] * sv * halfBody,
          cubie.pos[1] + face.normal[1] * halfBody + face.u[1] * su * halfBody + face.v[1] * sv * halfBody,
          cubie.pos[2] + face.normal[2] * halfBody + face.u[2] * su * halfBody + face.v[2] * sv * halfBody,
        ];
        return transformCam(applyLayerRot(local));
      });

      const proj = corners.map(project);
      const depth = (corners[0][2] + corners[1][2] + corners[2][2] + corners[3][2]) * 0.25;
      const diff = Math.max(0, nCam[0] * lightDir[0] + nCam[1] * lightDir[1] + nCam[2] * lightDir[2]);
      quads.push({
        pts: proj,
        depth,
        fill: shadeHex(plasticColor, 0.78 + diff * 0.42),
        stroke: strokeColor,
        isSticker: false,
      });
    }

    // 2) Pegatinas exteriores de colores
    for (const st of cubie.stickers) {
      const nWorld = applyLayerRot(st.dir);
      const nCam = transformCam(nWorld);
      if (nCam[2] <= 0.01) continue;

      const { u, v } = getBasisForDir(st.dir);
      const corners: Vec3[] = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([su, sv]) => {
        const local: Vec3 = [
          cubie.pos[0] + st.dir[0] * stickerLift + u[0] * su * halfSticker + v[0] * sv * halfSticker,
          cubie.pos[1] + st.dir[1] * stickerLift + u[1] * su * halfSticker + v[1] * sv * halfSticker,
          cubie.pos[2] + st.dir[2] * stickerLift + u[2] * su * halfSticker + v[2] * sv * halfSticker,
        ];
        return transformCam(applyLayerRot(local));
      });

      const proj = corners.map(project);
      const depth = (corners[0][2] + corners[1][2] + corners[2][2] + corners[3][2]) * 0.25 + 0.03;
      const isDim = Boolean(dimFilter && dimFilter(cubie, st));
      const baseHex = isDim ? (dark ? '#283445' : '#94a3b8') : FACE_HEX[st.color];
      const diff = Math.max(0, nCam[0] * lightDir[0] + nCam[1] * lightDir[1] + nCam[2] * lightDir[2]);
      quads.push({
        pts: proj,
        depth,
        fill: shadeHex(baseHex, isDim ? 0.75 + diff * 0.2 : 0.8 + diff * 0.28),
        stroke: dark ? 'rgba(0,0,0,0.48)' : 'rgba(15,23,42,0.34)',
        isSticker: true,
      });
    }
  }

  quads.sort((a, b) => a.depth - b.depth);

  for (const q of quads) {
    ctx.beginPath();
    ctx.moveTo(q.pts[0].x, q.pts[0].y);
    ctx.lineTo(q.pts[1].x, q.pts[1].y);
    ctx.lineTo(q.pts[2].x, q.pts[2].y);
    ctx.lineTo(q.pts[3].x, q.pts[3].y);
    ctx.closePath();
    ctx.fillStyle = q.fill;
    ctx.fill();
    ctx.strokeStyle = q.stroke;
    ctx.lineWidth = q.isSticker ? 1.1 : 0.8;
    ctx.stroke();
  }
}
