import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rat,
  addRat,
  subRat,
  mulRat,
  divRat,
  formatRat,
  isIntRat,
  toMatrix3x3,
  det3x3,
  inverse3x3,
  inverse3x3Mod,
  mulMatrices,
  applyModMatrix,
  encodeTextToMatrix,
  decodeMatrixToText,
  generateUnimodular3x3,
  findSingularCollision,
  generateSpyChallenge,
} from '../src/lib/hillCrypto.ts';

test('Aritmética racional exacta: simplificación y operaciones sin decimales', () => {
  const a = rat(4, -6);
  assert.deepEqual(a, { num: -2, den: 3 });

  const sum = addRat(rat(1, 3), rat(1, 6));
  assert.deepEqual(sum, { num: 1, den: 2 });

  const diff = subRat(rat(5, 4), rat(1, 4));
  assert.deepEqual(diff, { num: 1, den: 1 });

  const prod = mulRat(rat(3, 7), rat(14, 9));
  assert.deepEqual(prod, { num: 2, den: 3 });

  const quot = divRat(rat(2, 5), rat(4, 15));
  assert.deepEqual(quot, { num: 3, den: 2 });
  assert.equal(formatRat(quot), '3/2');
});

test('Generador unimodular 3x3: det(A) = ±1 e inversa entera exacta', () => {
  for (let i = 0; i < 25; i++) {
    const nums = generateUnimodular3x3(true);
    const A = toMatrix3x3(nums);
    const det = det3x3(A);
    assert.ok(det.den === 1 && (det.num === 1 || det.num === -1), `det inesperado: ${formatRat(det)}`);

    const inv = inverse3x3(A);
    assert.ok(inv !== null);
    for (const row of inv) {
      for (const cell of row) {
        assert.ok(isIntRat(cell), `La inversa debería ser entera, obtenido ${formatRat(cell)}`);
      }
    }

    const prod = mulMatrices(A, inv);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        assert.deepEqual(prod[r][c], rat(r === c ? 1 : 0));
      }
    }
  }
});

test('Cifrado y descifrado ida y vuelta (estándar, con Ñ y modo Hill clásico mod 27)', () => {
  const key = toMatrix3x3([
    [1, 1, 1],
    [1, 2, 2],
    [2, 3, 4],
  ]);
  const inv = inverse3x3(key);
  assert.ok(inv !== null);

  // Estándar (sin Ñ, normalizando tildes)
  const { matrix: M } = encodeTextToMatrix('Matemáticas', false);
  const C = mulMatrices(key, M);
  const MRec = mulMatrices(inv, C);
  assert.equal(decodeMatrixToText(MRec, false), 'MATEMATICAS');

  // Con Ñ (28 símbolos)
  const { matrix: MNie } = encodeTextToMatrix('NIÑO ESPAÑA', true);
  const CNie = mulMatrices(key, MNie);
  const MRecNie = mulMatrices(inv, CNie);
  assert.equal(decodeMatrixToText(MRecNie, true), 'NIÑO ESPAÑA');

  // Modo Hill clásico módulo 27
  const invMod = inverse3x3Mod(key, 27);
  assert.ok(invMod !== null);
  const CMod = applyModMatrix(mulMatrices(key, M), 27);
  const MRecMod = applyModMatrix(mulMatrices(invMod, CMod), 27);
  assert.equal(decodeMatrixToText(MRecMod, false), 'MATEMATICAS');
});

test('Detección de matriz singular det(A) = 0 y colisión en el núcleo', () => {
  const singular = [
    [1, 2, 3],
    [2, 4, 6],
    [1, 1, 1],
  ];
  const A = toMatrix3x3(singular);
  assert.equal(det3x3(A).num, 0);
  assert.equal(inverse3x3(A), null);

  const collision = findSingularCollision(singular, false);
  assert.ok(collision !== null);
  assert.notDeepEqual(collision.block1, collision.block2);

  const m1 = [[rat(collision.block1[0])], [rat(collision.block1[1])], [rat(collision.block1[2])]];
  const m2 = [[rat(collision.block2[0])], [rat(collision.block2[1])], [rat(collision.block2[2])]];
  const c1 = mulMatrices(A, m1);
  const c2 = mulMatrices(A, m2);
  assert.deepEqual(c1, c2);
});

test('Reto Espía: det(M) != 0, A = C · M⁻¹ y recuperación del mensaje completo', () => {
  for (let i = 0; i < 10; i++) {
    const challenge = generateSpyChallenge(false);
    const detM = det3x3(challenge.knownM);
    assert.notEqual(detM.num, 0);

    const deducedA = mulMatrices(challenge.knownC, challenge.knownMInv);
    const expectedA = toMatrix3x3(challenge.secretKey);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        assert.deepEqual(deducedA[r][c], expectedA[r][c]);
      }
    }

    const invA = inverse3x3(expectedA);
    assert.ok(invA !== null);
    const decrypted = decodeMatrixToText(mulMatrices(invA, challenge.fullC), false);
    assert.equal(decrypted, challenge.secretMessage.trimEnd());
  }
});
