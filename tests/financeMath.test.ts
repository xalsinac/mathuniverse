import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simpleInterestAmount,
  compoundInterestAmount,
  savingsDuelSeries,
  mortgageMonthlyPayment,
  mortgageSchedule,
  doublingTimeExact,
  ruleOf72Years,
} from '../src/lib/financeMath.ts';

test('Interés simple y compuesto coinciden con valores exactos conocidos', () => {
  assert.equal(simpleInterestAmount(1000, 10, 10), 2000);
  const comp = compoundInterestAmount(1000, 10, 10);
  assert.ok(Math.abs(comp - 2593.7424601) < 1e-4, `Esperado ~2593.74, obtenido ${comp}`);
});

test('Duelo Ana vs Bruno (150 €/mes al 7 %): Ana aporta 1/3 y acaba con más dinero', () => {
  const duel = savingsDuelSeries(150, 7, 30, 60);
  assert.equal(duel.anaContributed, 18000);
  assert.equal(duel.brunoContributed, 54000);
  assert.ok(
    duel.anaFinal > duel.brunoFinal,
    `Ana (${duel.anaFinal.toFixed(0)}) debería superar a Bruno (${duel.brunoFinal.toFixed(0)})`,
  );
});

test('Hipoteca de 200.000 € al 3,5 % a 30 años y el impacto de subir +1 %', () => {
  const m = mortgageMonthlyPayment(200000, 3.5, 30);
  assert.ok(m > 897 && m < 899, `Cuota inesperada: ${m}`);

  const s35 = mortgageSchedule(200000, 3.5, 30);
  const s45 = mortgageSchedule(200000, 4.5, 30);
  assert.ok(s35.totalInterest > 123000 && s35.totalInterest < 124000);
  assert.ok(s45.totalInterest - s35.totalInterest > 40000);
});

test('Aportar +100 €/mes extra recorta al menos 4 años y ahorra más de 20.000 €', () => {
  const base = mortgageSchedule(200000, 3.5, 30, 0);
  const extra = mortgageSchedule(200000, 3.5, 30, 100);
  assert.ok(base.actualMonths - extra.actualMonths >= 48);
  assert.ok(base.totalInterest - extra.totalInterest > 20000);
});

test('Al 0 % de interés la cuota es exacta y los intereses son 0', () => {
  assert.equal(mortgageMonthlyPayment(120000, 0, 20), 500);
  const sched = mortgageSchedule(120000, 0, 20);
  assert.equal(sched.totalInterest, 0);
});

test('La Regla del 72 al 6 % da 12 años (muy cerca del logaritmo exacto 11,90)', () => {
  assert.equal(ruleOf72Years(6), 12);
  const exact = doublingTimeExact(6);
  assert.ok(Math.abs(exact - 11.8957) < 0.01);
});
