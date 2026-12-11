import test from 'node:test';
import assert from 'node:assert/strict';
import { retirementAge, overtime, vat, mortgage, savings } from '../../site/id/id-calc.js';

test('Usia pensiun JP: 56 (2015–2018), 57 (2019), 58 (2022), 59 (2025–2027), 60 (2028), maks 65', () => {
  const a = (y) => retirementAge({ year: y }).age;
  assert.deepEqual([2015, 2018, 2019, 2022, 2025, 2026, 2028, 2043, 2060].map(a), [56, 56, 57, 58, 59, 59, 60, 65, 65]);
  assert.equal(retirementAge({ year: 2026 }).nextYear, 2028); assert.equal(retirementAge({ year: 2050 }).nextYear, null);
  assert.equal(retirementAge({ year: 2010 }), null);
});
test('Lembur: 1/173; jam pertama 1,5×, berikutnya 2×', () => {
  const r = overtime({ monthly: 5190000, hoursPerDay: 3, days: 10 }); assert.equal(r.hourly, 30000); assert.equal(r.perDay, 165000); assert.equal(r.total, 1650000);
  assert.equal(overtime({ monthly: 5190000, hoursPerDay: 1, days: 1 }).perDay, 45000);
  assert.equal(overtime({ monthly: 5190000, hoursPerDay: 5, days: 1 }), null);
});
test('PPN 11 % / 12 %', () => {
  assert.deepEqual(vat({ amount: 1000000 }), { net: 1000000, tax: 110000, gross: 1110000 });
  assert.equal(vat({ amount: 1120000, ratePct: 12, mode: 'sub' }).net, 1000000); assert.equal(vat({ amount: 100, ratePct: 10 }), null);
});
test('KPR dan tabungan', () => {
  const r = mortgage({ price: 800000000, down: 160000000, aprPct: 9.5, years: 20 }); assert.equal(r.amount, 640000000); assert.equal(r.months, 240); assert.ok(r.monthly > 5900000 && r.monthly < 6100000);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100); assert.equal(mortgage({ price: 100, down: 100, aprPct: 1, years: 1 }), null);
  assert.equal(savings({ initial: 1000, aprPct: 0, years: 2 }).future, 1000); assert.equal(savings({ aprPct: 3, years: 5 }), null);
});
