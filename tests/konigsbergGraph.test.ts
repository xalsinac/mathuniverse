import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeEulerGraph,
  availableBridgesFrom,
  crossBridge,
  getBridgesForMode,
  type KonigsbergMode,
  type ZoneId,
} from '../src/lib/konigsbergGraph.ts';

function verifyTrail(mode: KonigsbergMode, start: ZoneId, edgeIds: string[]): ZoneId {
  const bridges = new Map(getBridgesForMode(mode).map((b) => [b.id, b]));
  assert.equal(edgeIds.length, bridges.size, `El camino debe usar exactamente todos los puentes en ${mode}`);
  const used = new Set<string>();
  let cur = start;

  for (const id of edgeIds) {
    assert.ok(!used.has(id), `Puente repetido: ${id}`);
    const edge = bridges.get(id);
    assert.ok(edge, `Puente inexistente: ${id}`);
    const next = crossBridge(edge, cur);
    assert.ok(next, `No se puede cruzar ${id} desde ${cur}`);
    used.add(id);
    cur = next;
  }

  return cur;
}

describe('konigsbergGraph', () => {
  it('clasico 1736: 7 puentes, 4 vértices impares y veredicto imposible', () => {
    const a = analyzeEulerGraph('classic-1736');
    assert.equal(a.totalBridges, 7);
    assert.deepEqual(a.degrees, { N: 3, I: 5, S: 3, E: 3 });
    assert.equal(a.oddZones.length, 4);
    assert.equal(a.verdict, 'impossible');
  });

  it('con un 8.º puente N-S: 2 vértices impares (I, E) y paseo completo válido', () => {
    const a = analyzeEulerGraph('bridge-8');
    assert.equal(a.totalBridges, 8);
    assert.deepEqual(a.degrees, { N: 4, I: 5, S: 4, E: 3 });
    assert.deepEqual(a.oddZones, ['I', 'E']);
    assert.equal(a.verdict, 'trail');

    // I -> N (b1) -> S (b8) -> I (b3) -> S (b4) -> E (b7) -> N (b6) -> I (b2) -> E (b5)
    const end = verifyTrail('bridge-8', 'I', ['b1', 'b8', 'b3', 'b4', 'b7', 'b6', 'b2', 'b5']);
    assert.equal(end, 'E');
  });

  it('Kaliningrado actual (5 puentes): 2 vértices impares (I, E) y paseo válido', () => {
    const a = analyzeEulerGraph('kaliningrad-1945');
    assert.equal(a.totalBridges, 5);
    assert.deepEqual(a.degrees, { N: 2, I: 3, S: 2, E: 3 });
    assert.deepEqual(a.oddZones, ['I', 'E']);
    assert.equal(a.verdict, 'trail');

    // I -> N (b1) -> E (b6) -> S (b7) -> I (b3) -> E (b5)
    const end = verifyTrail('kaliningrad-1945', 'I', ['b1', 'b6', 'b7', 'b3', 'b5']);
    assert.equal(end, 'E');
    assert.equal(availableBridgesFrom('kaliningrad-1945', end, new Set(['b1', 'b6', 'b7', 'b3', 'b5'])).length, 0);
  });
});
