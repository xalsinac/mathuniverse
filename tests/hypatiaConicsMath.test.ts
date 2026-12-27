import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONE_K,
  CONIC_APPLICATIONS,
  CONIC_PRESETS,
  classifyConic,
  sampleConicSlice,
} from '../src/lib/hypatiaConicsMath.ts';

test('classifyConic distingue correctamente los 4 regímenes y sus excentricidades', () => {
  const c = classifyConic(0);
  assert.equal(c.kind, 'circle');
  assert.equal(c.eccentricity, 0);

  const e = classifyConic(36);
  assert.equal(e.kind, 'ellipse');
  assert.ok(e.eccentricity > 0 && e.eccentricity < 1, `e=${e.eccentricity}`);

  const p = classifyConic(60);
  assert.equal(p.kind, 'parabola');
  assert.equal(p.eccentricity, 1);

  const h = classifyConic(78);
  assert.equal(h.kind, 'hyperbola');
  assert.ok(h.eccentricity > 1, `e=${h.eccentricity}`);
});

test('sampleConicSlice produce las ramas esperadas y cada punto yace sobre el cono exacto', () => {
  const k2 = CONE_K * CONE_K;

  for (const tilt of [0, 36, 60, 78]) {
    const res = sampleConicSlice(tilt, 48);
    if (tilt === 0 || tilt === 36) {
      assert.equal(res.branches.length, 1);
      const pts = res.branches[0];
      assert.ok(pts.length >= 20);
      const first = pts[0];
      const last = pts[pts.length - 1];
      assert.ok(Math.hypot(first.u - last.u, first.v - last.v) < 1e-6, 'lazo no cerrado');
    } else if (tilt === 60) {
      assert.equal(res.branches.length, 1);
      assert.ok(res.branches[0].length >= 20);
    } else {
      assert.equal(res.branches.length, 2, 'la hipérbola debe tener 2 ramas');
      assert.ok(res.branches[0].every((p) => p.z < 0), 'rama 0 debe estar en el cono inferior');
      assert.ok(res.branches[1].every((p) => p.z > 0), 'rama 1 debe estar en el cono superior');
    }

    for (const branch of res.branches) {
      for (const p of branch) {
        const residual = Math.abs(p.x * p.x + p.y * p.y - k2 * p.z * p.z);
        assert.ok(residual < 1e-6, `residual=${residual} en tilt=${tilt}`);
      }
    }
  }
});

test('presets y aplicaciones contienen 4 elementos cada uno', () => {
  assert.equal(CONIC_PRESETS.length, 4);
  assert.equal(CONIC_APPLICATIONS.length, 4);
});
