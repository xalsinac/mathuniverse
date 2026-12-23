import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeChannelSVD,
  DCT_C,
  dct2D8x8,
  decodeRLE,
  encodeGridByRows,
  encodeRLE,
  evalCosineBasis2D,
  idct2D8x8,
  JPEG_Q_LUMA,
  JPEG_ZIGZAG_ORDER,
  quantizeBlock,
  reconstructSingleLayer,
  reconstructSVD,
  reconstructZigZagBlock,
  rgbToYCbCr,
  scaleQuantTable,
  yCbCrToRgb,
} from '../src/lib/imageCompressionMath.ts';

test('RLE ida y vuelta exacta, gran ahorro en fila plana y expansión en ajedrez', () => {
  const flatRow = [2, 2, 2, 2, 2, 2, 2, 2];
  const encFlat = encodeRLE(flatRow);
  assert.deepEqual(decodeRLE(encFlat.runs), flatRow);
  assert.equal(encFlat.encodedLength, 2);
  assert.equal(encFlat.savingsPct, 75);

  const checkerRow = [0, 1, 0, 1, 0, 1, 0, 1];
  const encChecker = encodeRLE(checkerRow);
  assert.deepEqual(decodeRLE(encChecker.runs), checkerRow);
  assert.equal(encChecker.encodedLength, 16);
  assert.ok(encChecker.savingsPct < 0, 'El patrón alternado debe expandir con RLE');

  const grid = [...flatRow, ...checkerRow];
  const summary = encodeGridByRows(grid, 8, 2);
  assert.equal(summary.rows.length, 2);
  assert.equal(summary.originalTotal, 16);
  assert.equal(summary.encodedTotal, 18);
});

test('Conversión RGB <-> YCbCr ida y vuelta con error <= 1 por canal', () => {
  const samples: [number, number, number][] = [
    [0, 0, 0],
    [255, 255, 255],
    [255, 0, 0],
    [24, 180, 96],
    [13, 77, 211],
    [240, 198, 42],
  ];

  for (const [r, g, b] of samples) {
    const [y, cb, cr] = rgbToYCbCr(r, g, b);
    const [rr, gg, bb] = yCbCrToRgb(y, cb, cr);
    assert.ok(Math.abs(rr - r) <= 1, `R mismatch: ${r} -> ${rr}`);
    assert.ok(Math.abs(gg - g) <= 1, `G mismatch: ${g} -> ${gg}`);
    assert.ok(Math.abs(bb - b) <= 1, `B mismatch: ${b} -> ${bb}`);
  }
});

test('DCT 2D 8x8 y su inversa reconstruyen el bloque con error < 1e-4', () => {
  const block = new Float32Array(64);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      block[r * 8 + c] = Math.sin(r * 0.7 + c * 0.4) * 90 + (r - c) * 6;
    }
  }

  const coeffs = dct2D8x8(block);
  const restored = idct2D8x8(coeffs);
  for (let i = 0; i < 64; i++) {
    assert.ok(
      Math.abs(restored[i] - block[i]) < 1e-4,
      `DCT error en índice ${i}: ${restored[i]} vs ${block[i]}`,
    );
  }
});

test('Cuantización JPEG borra muchos más coeficientes a calidad baja que a alta', () => {
  const block = new Float32Array(64);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      block[r * 8 + c] = 50 * Math.cos(r * 0.9) + 35 * Math.sin(c * 1.1) + ((r * c) % 17) * 3;
    }
  }
  const coeffs = dct2D8x8(block);
  const hi = quantizeBlock(coeffs, scaleQuantTable(JPEG_Q_LUMA, 95));
  const lo = quantizeBlock(coeffs, scaleQuantTable(JPEG_Q_LUMA, 5));

  assert.ok(hi.nonZeroCount > lo.nonZeroCount * 2, `Esperaba hi (${hi.nonZeroCount}) >> lo (${lo.nonZeroCount})`);
  assert.ok(lo.nonZeroCount <= 12, `Esperaba pocos no-ceros en calidad 5, obtuvo ${lo.nonZeroCount}`);
});

test('SVD ordena valores singulares y reconstruye rango 1 y rango completo exactamente', () => {
  // Matriz exacta de rango 1 (6 x 8)
  const u0 = [1, 2, -1, 3, 0.5, -2];
  const v0 = [2, -1, 0.5, 4, -3, 1, 2.5, -0.5];
  const r1 = new Float32Array(6 * 8);
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 8; c++) {
      r1[r * 8 + c] = u0[r] * v0[c];
    }
  }
  const svd1 = computeChannelSVD(r1, 6, 8, 6);
  const rec1 = reconstructSVD(svd1, 1);
  for (let i = 0; i < r1.length; i++) {
    assert.ok(Math.abs(rec1[i] - r1[i]) < 1e-3, `Error rango-1 en ${i}: ${rec1[i]} vs ${r1[i]}`);
  }
  const layer0 = reconstructSingleLayer(svd1, 0);
  for (let i = 0; i < r1.length; i++) {
    assert.ok(Math.abs(layer0[i] - rec1[i]) < 1e-4);
  }

  // Matriz determinista no trivial (10 x 12)
  const mat = new Float32Array(10 * 12);
  let seed = 42;
  for (let i = 0; i < mat.length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    mat[i] = (seed / 0xffffffff) * 200 - 100;
  }
  const svdFull = computeChannelSVD(mat, 10, 12, 10);
  for (let i = 1; i < svdFull.sigmas.length; i++) {
    assert.ok(svdFull.sigmas[i - 1] >= svdFull.sigmas[i] - 1e-5, 'Los valores singulares deben ir decreciendo');
  }
  const recFull = reconstructSVD(svdFull, 10);
  let maxErr = 0;
  for (let i = 0; i < mat.length; i++) {
    maxErr = Math.max(maxErr, Math.abs(recFull[i] - mat[i]));
  }
  assert.ok(maxErr < 1e-3, `Error máximo demasiado alto en reconstrucción SVD completa: ${maxErr}`);
});

test('Zig-zag, evalCosineBasis2D y reconstructZigZagBlock cumplen las propiedades DCT', () => {
  // Zig-zag es permutación exacta de 0..63
  assert.equal(JPEG_ZIGZAG_ORDER.length, 64);
  assert.equal(JPEG_ZIGZAG_ORDER[0], 0);
  assert.equal(JPEG_ZIGZAG_ORDER[63], 63);
  const seen = new Set(JPEG_ZIGZAG_ORDER);
  assert.equal(seen.size, 64);

  // evalCosineBasis2D coincide con DCT_C[u,x] * DCT_C[v,y]
  for (const [u, v] of [[0, 0], [1, 0], [0, 3], [2, 5], [7, 7]]) {
    for (let x = 0; x < 8; x += 2) {
      for (let y = 0; y < 8; y += 3) {
        const continuous = evalCosineBasis2D(u, v, x, y);
        const discrete = DCT_C[u * 8 + x] * DCT_C[v * 8 + y];
        assert.ok(
          Math.abs(continuous - discrete) < 1e-6,
          `Mismatch (${u},${v}) @ (${x},${y}): ${continuous} vs ${discrete}`,
        );
      }
    }
  }

  // reconstructZigZagBlock con count=64 es exacto; con count=1 es la media constante
  const block = new Float32Array(64);
  let sum = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const val = Math.cos(r * 0.6) * 40 + (c - 3.5) * 12;
      block[r * 8 + c] = val;
      sum += val;
    }
  }
  const mean = sum / 64;
  const coeffs = dct2D8x8(block);

  const full = reconstructZigZagBlock(coeffs, 64);
  const direct = idct2D8x8(coeffs);
  for (let i = 0; i < 64; i++) {
    assert.ok(Math.abs(full[i] - direct[i]) < 1e-4);
  }

  const dcOnly = reconstructZigZagBlock(coeffs, 1);
  for (let i = 0; i < 64; i++) {
    assert.ok(Math.abs(dcOnly[i] - mean) < 1e-4, `Esperaba media ${mean}, obtuvo ${dcOnly[i]}`);
  }
});
