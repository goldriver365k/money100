import test from 'node:test';
import assert from 'node:assert/strict';
import { bonusPerMonth, retirementAge, delayedPension, salary, vat, mortgage } from '../../site/pt/pt-calc.js';

test('Idade de reforma 2026: 66 anos e 9 meses; mínimo 15 anos; adiamento até 39 meses', () => {
  const r = retirementAge({ years: 30 }); assert.deepEqual([r.ageYears, r.ageMonths, r.maxDelayMonths], [66, 9, 39]);
  assert.equal(retirementAge({ years: 14 }).meetsMinimum, false); assert.equal(retirementAge({ years: 15 }).meetsMinimum, true);
  assert.equal(retirementAge({ years: 1.5 }), null);
});
test('Bonificação por adiamento por escalão', () => {
  assert.deepEqual([14, 15, 24, 25, 34, 35, 39, 40].map(bonusPerMonth), [0, 0.0033, 0.0033, 0.005, 0.005, 0.0065, 0.0065, 0.01]);
  const r = delayedPension({ monthly: 1000, years: 35, delayMonths: 12 }); assert.equal(r.monthly, 1078); assert.equal(r.yearly14, 15092);
  assert.equal(delayedPension({ monthly: 1000, years: 10, delayMonths: 12 }).noBonus, true);
  assert.equal(delayedPension({ monthly: 1000, years: 35, delayMonths: 40 }), null);
});
test('Salário: 14 000 / 14 = 1 000; SMN 920 × 14 = 12 880', () => {
  assert.equal(salary({ mode: 'yearly', amount: 14000 }).monthly, 1000);
  assert.equal(salary({ mode: 'monthly', amount: 920 }).yearly, 12880); assert.equal(salary({ mode: 'monthly', amount: 920 }).belowSmn, false);
  assert.equal(salary({ mode: 'yearly', amount: 12000 }).belowSmn, true);
});
test('IVA e crédito', () => {
  assert.deepEqual(vat({ amount: 100 }), { net: 100, tax: 23, gross: 123 });
  assert.equal(vat({ amount: 113, ratePct: 13, mode: 'sub' }).net, 100); assert.equal(vat({ amount: 100, ratePct: 21 }), null);
  const r = mortgage({ price: 250000, down: 50000, aprPct: 3.2, years: 30 }); assert.equal(r.months, 360); assert.ok(r.monthly > 864 && r.monthly < 866);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100);
});
