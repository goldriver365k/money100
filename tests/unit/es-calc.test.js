import test from 'node:test';
import assert from 'node:assert/strict';
import { retirementAge, delayedPension, salary, vat, mortgage } from '../../site/es/es-calc.js';

test('Edad de jubilación 2026: 65 con ≥38a3m, si no 66a10m', () => {
  assert.deepEqual([retirementAge({ years: 38, months: 3 }).ageYears, retirementAge({ years: 38, months: 3 }).ageMonths], [65, 0]);
  const r = retirementAge({ years: 38, months: 2 }); assert.deepEqual([r.ageYears, r.ageMonths, r.monthsToFull], [66, 10, 1]);
  assert.equal(retirementAge({ years: 14 }).meetsMinimum, false); assert.equal(retirementAge({ years: 15 }).meetsMinimum, true);
  assert.equal(retirementAge({ years: 20, months: 12 }), null);
});
test('Jubilación demorada: +4 % por año, tope 3.359,60', () => {
  const r = delayedPension({ monthly: 1500, years: 2 }); assert.equal(r.monthly, 1620); assert.equal(r.extraMonthly, 120); assert.equal(r.yearly14, 22680);
  const c = delayedPension({ monthly: 3300, years: 2 }); assert.equal(c.monthly, 3359.6); assert.equal(c.capped, true);
  assert.equal(delayedPension({ monthly: 1500, years: 1.5 }), null);
});
test('Salario: 24.000 / 14 = 1.714,29; SMI 1.221 × 14 = 17.094', () => {
  assert.equal(salary({ mode: 'yearly', amount: 24000 }).monthly, 1714.29);
  assert.equal(salary({ mode: 'yearly', amount: 24000, payments: 12 }).monthly, 2000);
  assert.equal(salary({ mode: 'monthly', amount: 1221 }).yearly, 17094); assert.equal(salary({ mode: 'monthly', amount: 1221 }).belowSmi, false);
  assert.equal(salary({ mode: 'yearly', amount: 17000 }).belowSmi, true);
  assert.equal(salary({ mode: 'yearly', amount: 100, payments: 13 }), null);
});
test('IVA e hipoteca', () => {
  assert.deepEqual(vat({ amount: 100 }), { net: 100, tax: 21, gross: 121 });
  assert.equal(vat({ amount: 110, ratePct: 10, mode: 'sub' }).net, 100); assert.equal(vat({ amount: 100, ratePct: 7 }), null);
  const r = mortgage({ price: 250000, down: 50000, aprPct: 3.2, years: 25 }); assert.equal(r.amount, 200000); assert.equal(r.months, 300); assert.ok(r.monthly > 965 && r.monthly < 975);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100);
});
