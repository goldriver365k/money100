import test from 'node:test';
import assert from 'node:assert/strict';
import { regularAgeMonths, pension, wageConvert, vat, loan, savings } from '../../site/de/de-calc.js';

test('Regelaltersgrenze', () => {
  assert.equal(regularAgeMonths(1946), 780); assert.equal(regularAgeMonths(1953), 65 * 12 + 7);
  assert.equal(regularAgeMonths(1959), 66 * 12 + 2); assert.equal(regularAgeMonths(1960), 66 * 12 + 4);
  assert.equal(regularAgeMonths(1963), 66 * 12 + 10); assert.equal(regularAgeMonths(1964), 804);
});
test('Rente: 40 EP × 42,52 = 1.700,80; mit 63 und Jg. 1960 −12 %; 70 und Jg. 1964 +18 %', () => {
  assert.equal(pension({ points: 40, birthYear: 1964 }).monthly, 1700.8);
  assert.equal(pension({ points: 40, birthYear: 1960, startAge: 63 }).monthly, Math.round(1700.8 * 0.88 * 100) / 100);
  assert.equal(pension({ points: 40, birthYear: 1964, startAge: 70 }).monthly, Math.round(1700.8 * 1.18 * 100) / 100);
  assert.equal(pension({ points: 40, birthYear: 1964, startAge: 62 }), null);
  assert.equal(pension({ points: 0, birthYear: 1964 }), null);
});
test('Stundenlohn: Mindestlohn 13,90 × 173,33 = 2.409,33; Unterschreitung; Minijob-Stunden', () => {
  const r = wageConvert({ mode: 'hourly', amount: 13.9 }); assert.equal(r.monthly, 2409.33); assert.equal(r.belowMin, false); assert.equal(r.miniJobHours, 43.4);
  assert.equal(wageConvert({ mode: 'hourly', amount: 12 }).belowMin, true);
  assert.equal(wageConvert({ mode: 'monthly', amount: 2080 }).hourly, 12);
});
test('Mehrwertsteuer', () => {
  assert.deepEqual(vat({ amount: 100 }), { net: 100, tax: 19, gross: 119 });
  assert.equal(vat({ amount: 107, ratePct: 7, mode: 'sub' }).net, 100);
  assert.equal(vat({ amount: 100, ratePct: 16 }), null);
});
test('Kredit & Sparplan', () => {
  const r = loan({ price: 300000, down: 60000, aprPct: 3.5, years: 25 }); assert.equal(r.amount, 240000); assert.equal(r.months, 300); assert.equal(r.monthly, 1201.5);
  assert.equal(loan({ price: 1200, aprPct: 0, years: 1 }).monthly, 100);
  assert.equal(savings({ initial: 1000, aprPct: 0, years: 2 }).future, 1000);
  assert.equal(savings({ aprPct: 3, years: 5 }), null);
});
