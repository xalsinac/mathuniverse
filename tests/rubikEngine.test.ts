import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAlgorithm,
  applyMove,
  createSolvedCube,
  generateScramble,
  invertAlgorithm,
  isCubeSolved,
  parseAlgorithm,
  parseMove,
} from '../src/lib/rubikEngine.ts';

test('Cada movimiento básico repetido 4 veces devuelve 2x2 y 3x3 a resuelto', () => {
  const faces = ['R', 'L', 'U', 'D', 'F', 'B'];
  for (const size of [2, 3] as const) {
    for (const f of faces) {
      const cube = createSolvedCube(size);
      assert.equal(isCubeSolved(cube), true);
      const mv = parseMove(f)!;
      applyMove(cube, mv);
      assert.equal(isCubeSolved(cube), false, `${size}x${size} ${f} no debe seguir resuelto tras 1 giro`);
      applyMove(cube, mv);
      applyMove(cube, mv);
      applyMove(cube, mv);
      assert.equal(isCubeSolved(cube), true, `${size}x${size} ${f}^4 debe volver a resuelto`);
    }
  }
});

test('Sexy Move (R U R\' U\') tiene orden exactamente 6', () => {
  const cube = createSolvedCube(3);
  for (let i = 1; i <= 5; i++) {
    applyAlgorithm(cube, "R U R' U'");
    assert.equal(isCubeSolved(cube), false, `No debe estar resuelto tras ${i} repeticiones`);
  }
  applyAlgorithm(cube, "R U R' U'");
  assert.equal(isCubeSolved(cube), true, 'Debe volver a resuelto en la 6.ª repetición');
});

test('Algoritmo seguido de su inverso devuelve siempre el cubo resuelto', () => {
  const algs = [
    "R U R' U R U2 R'",
    "R' F R' B2 R F' R' B2 R2",
    "U R U' R' U' F' U F",
    "U' L' U L U F U' F'",
    "F R U R' U' F'",
    "U R U' L' U R' U' L",
    "R' D' R D",
  ];
  for (const size of [2, 3] as const) {
    for (const alg of algs) {
      const cube = createSolvedCube(size);
      applyAlgorithm(cube, alg);
      applyAlgorithm(cube, invertAlgorithm(alg));
      assert.equal(isCubeSolved(cube), true, `Fallo al invertir "${alg}" en ${size}x${size}`);
    }
  }
});

test('Orden del ciclo R U es 105 en 3x3', () => {
  const cube = createSolvedCube(3);
  for (let i = 1; i < 105; i++) {
    applyAlgorithm(cube, 'R U');
    assert.equal(isCubeSolved(cube), false, `No debe resolverse en ciclo ${i}`);
  }
  applyAlgorithm(cube, 'R U');
  assert.equal(isCubeSolved(cube), true);
});

test('generateScramble genera mezclas válidas sin repeticiones consecutivas', () => {
  for (const size of [2, 3] as const) {
    const scr = generateScramble(size);
    const moves = parseAlgorithm(scr);
    assert.equal(moves.length, size === 2 ? 9 : 20);
    for (let i = 1; i < moves.length; i++) {
      assert.notEqual(moves[i].base, moves[i - 1].base, 'No deben repetirse caras consecutivas');
    }
  }
});

test('Algoritmos CFOP: inversión exacta y órdenes conocidos (T-Perm, Ua-Perm, Y-Perm)', () => {
  const cfopAlgs = [
    "R U2 R' U' R U' R'", // Anti-Sune
    "R U R' U' R' F R F'", // T OLL
    "R U R' U' R' F R2 U' R' U' R U R' F'", // T-Perm
    "R U' R U R U R U' R' U' R2", // Ua-Perm
    "R2 U R U R' U' R' U' R' U R'", // Ub-Perm
    "F R U' R' U' R U R' F' R U R' U' R' F R F'", // Y-Perm
    "U' R U' R' U R U R'", // F2L separar
  ];
  for (const alg of cfopAlgs) {
    const cube = createSolvedCube(3);
    applyAlgorithm(cube, alg);
    applyAlgorithm(cube, invertAlgorithm(alg));
    assert.equal(isCubeSolved(cube), true, `Fallo al invertir CFOP "${alg}"`);
  }

  // Órdenes de grupo exactos
  const orders: [string, number][] = [
    ["R U R' U' R' F R2 U' R' U' R U R' F'", 2], // T-Perm
    ["R U' R U R U R U' R' U' R2", 3], // Ua-Perm
    ["F R U' R' U' R U R' F' R U R' U' R' F R F'", 2], // Y-Perm
  ];
  for (const [alg, ord] of orders) {
    const cube = createSolvedCube(3);
    for (let i = 1; i < ord; i++) {
      applyAlgorithm(cube, alg);
      assert.equal(isCubeSolved(cube), false);
    }
    applyAlgorithm(cube, alg);
    assert.equal(isCubeSolved(cube), true, `Se esperaba orden ${ord} para "${alg}"`);
  }
});
