// =============================================================================
// Motor matemático puro de compresión de imágenes (sin DOM)
// Incluye: RLE (sin pérdida), YCbCr, DCT 2D 8x8 + Cuantización JPEG y SVD real
// =============================================================================

export interface RLERun {
  value: number;
  count: number;
}

export interface RLEResult {
  runs: RLERun[];
  pairCount: number;
  encodedLength: number;
  originalLength: number;
  savingsPct: number;
}

export interface RLEGridSummary {
  rows: RLEResult[];
  originalTotal: number;
  encodedTotal: number;
  savingsPct: number;
}

export interface QuantizeResult {
  quantized: Int16Array;
  dequantized: Float32Array;
  nonZeroCount: number;
}

export interface ChannelSVD {
  rows: number;
  cols: number;
  sigmas: Float32Array;
  u: Float32Array[];
  v: Float32Array[];
  totalEnergy: number;
}

// -----------------------------------------------------------------------------
// 1. RLE (Run-Length Encoding · Compresión sin pérdida)
// -----------------------------------------------------------------------------

export function encodeRLE(values: number[]): RLEResult {
  const originalLength = values.length;
  if (originalLength === 0) {
    return { runs: [], pairCount: 0, encodedLength: 0, originalLength: 0, savingsPct: 0 };
  }

  const runs: RLERun[] = [];
  let current = values[0];
  let count = 1;

  for (let i = 1; i < originalLength; i++) {
    if (values[i] === current) {
      count++;
    } else {
      runs.push({ value: current, count });
      current = values[i];
      count = 1;
    }
  }
  runs.push({ value: current, count });

  const encodedLength = runs.length * 2;
  const savingsPct = Math.round((1 - encodedLength / originalLength) * 100);

  return {
    runs,
    pairCount: runs.length,
    encodedLength,
    originalLength,
    savingsPct,
  };
}

export function decodeRLE(runs: RLERun[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < runs.length; i++) {
    const { value, count } = runs[i];
    for (let k = 0; k < count; k++) out.push(value);
  }
  return out;
}

export function encodeGridByRows(grid: number[], width: number, height: number): RLEGridSummary {
  const rows: RLEResult[] = [];
  let originalTotal = 0;
  let encodedTotal = 0;

  for (let r = 0; r < height; r++) {
    const start = r * width;
    const rowValues = grid.slice(start, start + width);
    const encoded = encodeRLE(rowValues);
    rows.push(encoded);
    originalTotal += encoded.originalLength;
    encodedTotal += encoded.encodedLength;
  }

  const savingsPct = originalTotal > 0 ? Math.round((1 - encodedTotal / originalTotal) * 100) : 0;
  return { rows, originalTotal, encodedTotal, savingsPct };
}

// -----------------------------------------------------------------------------
// 2. Espacio de color YCbCr (ITU-R BT.601 centrado en [-128, 127] para DCT)
// -----------------------------------------------------------------------------

export function rgbToYCbCr(r: number, g: number, b: number): [number, number, number] {
  const y = 0.299 * r + 0.587 * g + 0.114 * b - 128;
  const cb = -0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 0.5 * r - 0.418688 * g - 0.081312 * b;
  return [y, cb, cr];
}

export function yCbCrToRgb(y: number, cb: number, cr: number): [number, number, number] {
  const yShift = y + 128;
  const r = Math.max(0, Math.min(255, Math.round(yShift + 1.402 * cr)));
  const g = Math.max(0, Math.min(255, Math.round(yShift - 0.344136 * cb - 0.714136 * cr)));
  const b = Math.max(0, Math.min(255, Math.round(yShift + 1.772 * cb)));
  return [r, g, b];
}

// -----------------------------------------------------------------------------
// 3. DCT 2D 8x8 ortonormal y cuantización estándar JPEG (IJG)
// -----------------------------------------------------------------------------

export const DCT_C = new Float32Array(64);
export const DCT_CT = new Float32Array(64);

for (let u = 0; u < 8; u++) {
  const alpha = u === 0 ? Math.sqrt(1 / 8) : Math.sqrt(2 / 8);
  for (let x = 0; x < 8; x++) {
    const val = alpha * Math.cos(((2 * x + 1) * u * Math.PI) / 16);
    DCT_C[u * 8 + x] = val;
    DCT_CT[x * 8 + u] = val;
  }
}

export function dct2D8x8(block: Float32Array): Float32Array {
  const tmp = new Float32Array(64);
  const out = new Float32Array(64);

  // tmp = C * block
  for (let r = 0; r < 8; r++) {
    const rOff = r * 8;
    for (let c = 0; c < 8; c++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        sum += DCT_C[rOff + k] * block[k * 8 + c];
      }
      tmp[rOff + c] = sum;
    }
  }

  // out = tmp * C^T
  for (let r = 0; r < 8; r++) {
    const rOff = r * 8;
    for (let c = 0; c < 8; c++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        sum += tmp[rOff + k] * DCT_CT[k * 8 + c];
      }
      out[rOff + c] = sum;
    }
  }

  return out;
}

export function idct2D8x8(coeffs: Float32Array): Float32Array {
  const tmp = new Float32Array(64);
  const out = new Float32Array(64);

  // tmp = C^T * coeffs
  for (let r = 0; r < 8; r++) {
    const rOff = r * 8;
    for (let c = 0; c < 8; c++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        sum += DCT_CT[rOff + k] * coeffs[k * 8 + c];
      }
      tmp[rOff + c] = sum;
    }
  }

  // out = tmp * C
  for (let r = 0; r < 8; r++) {
    const rOff = r * 8;
    for (let c = 0; c < 8; c++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) {
        sum += tmp[rOff + k] * DCT_C[k * 8 + c];
      }
      out[rOff + c] = sum;
    }
  }

  return out;
}

// Tablas estándar de cuantización JPEG (Anexo K, ISO/IEC 10918-1)
export const JPEG_Q_LUMA = new Float32Array([
  16, 11, 10, 16, 24, 40, 51, 61,
  12, 12, 14, 19, 26, 58, 60, 55,
  14, 13, 16, 24, 40, 57, 69, 56,
  14, 17, 22, 29, 51, 87, 80, 62,
  18, 22, 37, 56, 68, 109, 103, 77,
  24, 35, 55, 64, 81, 104, 113, 92,
  49, 64, 78, 87, 103, 121, 120, 101,
  72, 92, 95, 98, 112, 100, 103, 99,
]);

export const JPEG_Q_CHROMA = new Float32Array([
  17, 18, 24, 47, 99, 99, 99, 99,
  18, 21, 26, 66, 99, 99, 99, 99,
  24, 26, 56, 99, 99, 99, 99, 99,
  47, 66, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
]);

export function scaleQuantTable(base: Float32Array, quality: number): Float32Array {
  const q = Math.max(1, Math.min(100, Math.round(quality)));
  const scale = q < 50 ? 5000 / q : 200 - q * 2;
  const out = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    const val = Math.floor((base[i] * scale + 50) / 100);
    out[i] = Math.max(1, Math.min(255, val));
  }
  return out;
}

export function quantizeBlock(coeffs: Float32Array, qTable: Float32Array): QuantizeResult {
  const quantized = new Int16Array(64);
  const dequantized = new Float32Array(64);
  let nonZeroCount = 0;

  for (let i = 0; i < 64; i++) {
    const q = Math.round(coeffs[i] / qTable[i]);
    quantized[i] = q;
    dequantized[i] = q * qTable[i];
    if (q !== 0) nonZeroCount++;
  }

  return { quantized, dequantized, nonZeroCount };
}

// Orden estándar JPEG en zig-zag (índices fila*8 + col, de bajas a altas frecuencias)
export const JPEG_ZIGZAG_ORDER: readonly number[] = [
   0,  1,  8, 16,  9,  2,  3, 10,
  17, 24, 32, 25, 18, 11,  4,  5,
  12, 19, 26, 33, 40, 48, 41, 34,
  27, 20, 13,  6,  7, 14, 21, 28,
  35, 42, 49, 56, 57, 50, 43, 36,
  29, 22, 15, 23, 30, 37, 44, 51,
  58, 59, 52, 45, 38, 31, 39, 46,
  53, 60, 61, 54, 47, 55, 62, 63,
];

/**
 * Evalúa la función base coseno 2D continua de la DCT-II en (x, y) ∈ [0, 7]².
 * En coordenadas enteras coincide exactamente con DCT_C[u*8 + x] * DCT_C[v*8 + y].
 */
export function evalCosineBasis2D(u: number, v: number, x: number, y: number): number {
  const au = u === 0 ? Math.sqrt(1 / 8) : Math.sqrt(2 / 8);
  const av = v === 0 ? Math.sqrt(1 / 8) : Math.sqrt(2 / 8);
  return (
    au *
    av *
    Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
    Math.cos(((2 * y + 1) * v * Math.PI) / 16)
  );
}

/**
 * Reconstruye un bloque 8×8 conservando solo los primeros `count` coeficientes
 * DCT en orden zig-zag (el resto pasan a ser 0).
 */
export function reconstructZigZagBlock(coeffs: Float32Array, count: number): Float32Array {
  const k = Math.max(1, Math.min(64, Math.round(count)));
  const masked = new Float32Array(64);
  for (let i = 0; i < k; i++) {
    const idx = JPEG_ZIGZAG_ORDER[i];
    masked[idx] = coeffs[idx];
  }
  return idct2D8x8(masked);
}

// -----------------------------------------------------------------------------
// 4. SVD truncada real por Jacobi cíclico sobre G = M * M^T
// -----------------------------------------------------------------------------

export function computeChannelSVD(
  data: Float32Array,
  rows: number,
  cols: number,
  maxRank = 48,
): ChannelSVD {
  const useTranspose = rows > cols;
  const m = useTranspose ? cols : rows;
  const n = useTranspose ? rows : cols;

  // Copia normalizada (m <= n) para garantizar que G = A * A^T sea la más pequeña
  const A = new Float64Array(m * n);
  if (!useTranspose) {
    for (let i = 0; i < m * n; i++) A[i] = data[i];
  } else {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        A[c * n + r] = data[r * cols + c];
      }
    }
  }

  // Matriz de Gram simétrica G = A * A^T (m x m)
  const G = new Float64Array(m * m);
  let totalEnergy = 0;
  for (let i = 0; i < m; i++) {
    const iOff = i * n;
    for (let j = i; j < m; j++) {
      const jOff = j * n;
      let sum = 0;
      for (let k = 0; k < n; k++) sum += A[iOff + k] * A[jOff + k];
      G[i * m + j] = sum;
      G[j * m + i] = sum;
    }
    totalEnergy += Math.max(0, G[i * m + i]);
  }

  // Matriz de autovectores V_eig = I (columnas son autovectores de G)
  const E = new Float64Array(m * m);
  for (let i = 0; i < m; i++) E[i * m + i] = 1;

  // Jacobi cíclico (máx. 12 barridos con salida temprana)
  const maxSweeps = m <= 24 ? 18 : 8;
  const tol = 1e-10;
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0;
    for (let p = 0; p < m - 1; p++) {
      for (let q = p + 1; q < m; q++) {
        const gpq = G[p * m + q];
        const absGpq = Math.abs(gpq);
        if (absGpq > maxOff) maxOff = absGpq;
        if (absGpq < tol) continue;

        const gpp = G[p * m + p];
        const gqq = G[q * m + q];
        const tau = (gqq - gpp) / (2 * gpq);
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;

        // Actualizar G
        for (let r = 0; r < m; r++) {
          if (r === p || r === q) continue;
          const grp = G[r * m + p];
          const grq = G[r * m + q];
          const ngrp = c * grp - s * grq;
          const ngrq = s * grp + c * grq;
          G[r * m + p] = ngrp;
          G[p * m + r] = ngrp;
          G[r * m + q] = ngrq;
          G[q * m + r] = ngrq;
        }
        G[p * m + p] = gpp - t * gpq;
        G[q * m + q] = gqq + t * gpq;
        G[p * m + q] = 0;
        G[q * m + p] = 0;

        // Actualizar autovectores E
        for (let r = 0; r < m; r++) {
          const erp = E[r * m + p];
          const erq = E[r * m + q];
          E[r * m + p] = c * erp - s * erq;
          E[r * m + q] = s * erp + c * erq;
        }
      }
    }
    if (maxOff < tol) break;
  }

  // Ordenar autovalores de mayor a menor
  const indices = Array.from({ length: m }, (_, i) => i).sort(
    (a, b) => G[b * m + b] - G[a * m + a],
  );

  const kCount = Math.max(1, Math.min(maxRank, m));
  const sigmas = new Float32Array(kCount);
  const uList: Float32Array[] = [];
  const vList: Float32Array[] = [];

  for (let idx = 0; idx < kCount; idx++) {
    const eigIdx = indices[idx];
    const lam = Math.max(0, G[eigIdx * m + eigIdx]);
    const sigma = Math.sqrt(lam);
    sigmas[idx] = sigma;

    const leftVec = new Float32Array(m);
    for (let r = 0; r < m; r++) leftVec[r] = E[r * m + eigIdx];

    const rightVec = new Float32Array(n);
    if (sigma > 1e-8) {
      const invSigma = 1 / sigma;
      for (let c = 0; c < n; c++) {
        let sum = 0;
        for (let r = 0; r < m; r++) sum += A[r * n + c] * leftVec[r];
        rightVec[c] = sum * invSigma;
      }
    }

    if (!useTranspose) {
      uList.push(leftVec);
      vList.push(rightVec);
    } else {
      uList.push(rightVec);
      vList.push(leftVec);
    }
  }

  return {
    rows,
    cols,
    sigmas,
    u: uList,
    v: vList,
    totalEnergy,
  };
}

export function reconstructSVD(svd: ChannelSVD, rank: number): Float32Array {
  const { rows, cols, sigmas, u, v } = svd;
  const k = Math.max(0, Math.min(rank, sigmas.length));
  const out = new Float32Array(rows * cols);

  for (let i = 0; i < k; i++) {
    const s = sigmas[i];
    if (s <= 0) continue;
    const ui = u[i];
    const vi = v[i];
    for (let r = 0; r < rows; r++) {
      const su = s * ui[r];
      const rOff = r * cols;
      for (let c = 0; c < cols; c++) {
        out[rOff + c] += su * vi[c];
      }
    }
  }

  return out;
}

export function reconstructSingleLayer(svd: ChannelSVD, layerIndex: number): Float32Array {
  const { rows, cols, sigmas, u, v } = svd;
  const out = new Float32Array(rows * cols);
  if (layerIndex < 0 || layerIndex >= sigmas.length) return out;

  const s = sigmas[layerIndex];
  const ui = u[layerIndex];
  const vi = v[layerIndex];
  for (let r = 0; r < rows; r++) {
    const su = s * ui[r];
    const rOff = r * cols;
    for (let c = 0; c < cols; c++) {
      out[rOff + c] = su * vi[c];
    }
  }
  return out;
}
