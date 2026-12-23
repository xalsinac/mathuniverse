import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mercatorY,
  inverseMercatorLat,
  mercatorLinearScale,
  mercatorAreaScale,
  projectGallPeters,
  projectMollweide,
  relocatePointOnSphere,
  relocatePolygonOnSphere,
  haversineDistanceKm,
  rhumbLineInfo,
} from '../src/lib/mercatorMath.ts';

test('En el ecuador (0°) no hay desplazamiento ni distorsión en Mercator', () => {
  assert.equal(mercatorY(0), 0);
  assert.equal(mercatorLinearScale(0), 1);
  assert.equal(mercatorAreaScale(0), 1);
});

test('Ida y vuelta inverseMercatorLat(mercatorY(lat)) recupera la latitud exacta', () => {
  for (const lat of [-75, -30, 0, 40, 72]) {
    const recovered = inverseMercatorLat(mercatorY(lat));
    assert.ok(
      Math.abs(recovered - lat) < 1e-9,
      `Para ${lat}° recuperó ${recovered}°`,
    );
  }
});

test('Escala lineal 1/cos(φ) y de área 1/cos²(φ) coinciden en 60° y 72°', () => {
  assert.ok(Math.abs(mercatorLinearScale(60) - 2) < 1e-9);
  assert.ok(Math.abs(mercatorAreaScale(60) - 4) < 1e-9);
  assert.ok(Math.abs(mercatorAreaScale(72) - 10.472135955) < 1e-5);
});

test('Reubicación esférica mueve el centro exacto y conserva distancias entre vértices', () => {
  const [movedLon, movedLat] = relocatePointOnSphere(-42, 72, -42, 72, 20, 0);
  assert.ok(Math.abs(movedLon - 20) < 1e-9);
  assert.ok(Math.abs(movedLat - 0) < 1e-9);

  const original: [number, number][] = [
    [-44, 60],
    [-22, 81],
    [-62, 81],
  ];
  const moved = relocatePolygonOnSphere(original, -42, 72, 20, 0);

  for (let i = 0; i < original.length; i++) {
    const j = (i + 1) % original.length;
    const dOrig = haversineDistanceKm(
      original[i][0], original[i][1],
      original[j][0], original[j][1],
    );
    const dMoved = haversineDistanceKm(
      moved[i][0], moved[i][1],
      moved[j][0], moved[j][1],
    );
    assert.ok(
      Math.abs(dOrig - dMoved) < 1e-6,
      `Distancia alterada: original=${dOrig}, movida=${dMoved}`,
    );
  }
});

test('Haversine Madrid→Nueva York es realista y la loxodroma nunca es más corta', () => {
  const dGreat = haversineDistanceKm(-3.7, 40.4, -74.0, 40.7);
  assert.ok(dGreat > 5700 && dGreat < 5850, `Distancia inesperada: ${dGreat}`);

  const rhumb = rhumbLineInfo(-3.7, 40.4, -74.0, 40.7);
  assert.ok(
    rhumb.distanceKm >= dGreat - 1e-6,
    `Loxodroma (${rhumb.distanceKm}) no puede ser menor que ortodrómica (${dGreat})`,
  );
  assert.ok(rhumb.distanceKm > dGreat + 20, 'Debería ser claramente más larga en 40° N');
});

test('Gall-Peters y Mollweide mantienen coordenadas dentro de [-1, 1] y fijan (0, 0)', () => {
  const gp0 = projectGallPeters(0, 0);
  const mw0 = projectMollweide(0, 0);
  assert.equal(gp0.u, 0);
  assert.equal(gp0.v, 0);
  assert.equal(mw0.u, 0);
  assert.equal(mw0.v, 0);

  for (const lon of [-180, -90, 0, 90, 180]) {
    for (const lat of [-85, -45, 0, 45, 85]) {
      const gp = projectGallPeters(lon, lat);
      const mw = projectMollweide(lon, lat);
      assert.ok(gp.u >= -1 && gp.u <= 1 && gp.v >= -1 && gp.v <= 1);
      assert.ok(mw.u >= -1 && mw.u <= 1 && mw.v >= -1 && mw.v <= 1);
    }
  }
});
