import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  HEX_STAMPING_WASTE,
  VOLUME_PRESETS,
  canAreaDerivative,
  canAreaSecondDerivative,
  canAreas,
  canHeight,
  canMassGrams,
  compareContainers,
  factoryImpact,
  optimalCan,
} from '../src/lib/sodaCanMath.ts';

describe('sodaCanMath', () => {
  it('conserva exactamente el volumen π r² h = V para 250, 330 y 500 ml', () => {
    for (const v of VOLUME_PRESETS) {
      for (const r of [2.2, 3.3, 4.5, 5.8]) {
        const h = canHeight(v, r);
        const reconstructed = Math.PI * r * r * h;
        assert.ok(Math.abs(reconstructed - v) < 1e-9, `V=${v}, r=${r}`);
      }
    }
  });

  it('cumple h* = 2r*, A\' = 0, A\'\' > 0 y reparto 1/3–2/3 en el óptimo uniforme', () => {
    for (const v of VOLUME_PRESETS) {
      const opt = optimalCan(v, 1, false);
      assert.ok(Math.abs(opt.ratioHD - 1) < 1e-10);
      assert.ok(Math.abs(opt.heightCm - opt.diameterCm) < 1e-10);
      assert.ok(Math.abs(canAreaDerivative(v, opt.radiusCm)) < 1e-9);
      assert.ok(canAreaSecondDerivative(v, opt.radiusCm) > 0);
      assert.ok(Math.abs(opt.areas.lidsSharePct - 100 / 3) < 1e-9);
      assert.ok(Math.abs(opt.areas.lateralSharePct - 200 / 3) < 1e-9);

      const smallerR = canAreas(v, opt.radiusCm - 0.4).totalAreaCm2;
      const largerR = canAreas(v, opt.radiusCm + 0.4).totalAreaCm2;
      assert.ok(smallerR > opt.areas.totalAreaCm2);
      assert.ok(largerR > opt.areas.totalAreaCm2);
    }
  });

  it('cumple h*/(2r*) = kEff y masa tapas = 1/3 con tapas más gruesas y troquelado hexagonal', () => {
    const cases: Array<[number, boolean]> = [
      [1.75, false],
      [1.75, true],
      [2.4, false],
      [2.4, true],
    ];

    for (const [k, hex] of cases) {
      const opt = optimalCan(330, k, hex);
      const expectedKEff = k * (hex ? HEX_STAMPING_WASTE : 1);
      assert.ok(Math.abs(opt.kEff - expectedKEff) < 1e-12);
      assert.ok(Math.abs(opt.ratioHD - expectedKEff) < 1e-10);
      assert.ok(Math.abs(opt.mass.lidsMassG / opt.mass.totalMassG - 1 / 3) < 1e-10);

      const leftMass = canMassGrams(330, opt.radiusCm - 0.35, k, hex).totalMassG;
      const rightMass = canMassGrams(330, opt.radiusCm + 0.35, k, hex).totalMassG;
      assert.ok(leftMass > opt.mass.totalMassG);
      assert.ok(rightMass > opt.mass.totalMassG);
    }
  });

  it('ordena correctamente las superficies de compareContainers(330)', () => {
    const items = compareContainers(330);
    assert.equal(items.length, 4);

    const sphere = items.find((i) => i.id === 'sphere')!;
    const ideal = items.find((i) => i.id === 'ideal-cylinder')!;
    const real = items.find((i) => i.id === 'real-can')!;
    const cube = items.find((i) => i.id === 'cube')!;

    assert.ok(sphere.areaCm2 < ideal.areaCm2);
    assert.ok(ideal.areaCm2 < real.areaCm2);
    assert.ok(real.areaCm2 < cube.areaCm2);

    const expectedSphereR = Math.cbrt((3 * 330) / (4 * Math.PI));
    assert.ok(Math.abs(sphere.areaCm2 - 4 * Math.PI * expectedSphereR * expectedSphereR) < 1e-9);
    const expectedCubeSide = Math.cbrt(330);
    assert.ok(Math.abs(cube.areaCm2 - 6 * expectedCubeSide * expectedCubeSide) < 1e-9);
    assert.equal(ideal.vsIdealPct, 0);
  });

  it('devuelve impacto 0 en r* y valores positivos fuera de r*', () => {
    const opt = optimalCan(330, 1, false);
    const atOpt = factoryImpact(330, opt.radiusCm, 1_000_000_000, 1, false);
    assert.ok(Math.abs(atOpt.extraMassPerCanG) < 1e-12);
    assert.ok(Math.abs(atOpt.totalTons) < 1e-9);
    assert.ok(Math.abs(atOpt.footballFields) < 1e-9);

    const wide = factoryImpact(330, opt.radiusCm + 1.0, 1_000_000_000, 1, false);
    assert.ok(wide.extraMassPerCanG > 0);
    assert.ok(wide.extraPct > 0);
    assert.ok(wide.totalTons > 100);
    assert.ok(wide.footballFields > 10);
  });
});
