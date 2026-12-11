import test from 'node:test';
import assert from 'node:assert/strict';
import { basicPension, overtime, wageConvert, mortgage, consumptionTax } from '../../site/jp/jp-calc.js';

test('老齢基礎年金: 満額 月70,608, 60歳 −24% = 53,662, 75歳 +84%', () => {
  assert.equal(basicPension({ months: 480 }).monthly, 70608);
  assert.equal(basicPension({ months: 480, startAge: 60 }).monthly, 53662);
  assert.ok(Math.abs(basicPension({ months: 480, startAge: 75 }).factor - 1.84) < 1e-9);
  assert.equal(basicPension({ months: 240 }).year, Math.round(847300 / 2));
  assert.equal(basicPension({ months: 481 }), null);
  assert.equal(basicPension({ months: 480, startAge: 59 }), null);
});
test('残業代: 月給32万/160h=2,000, 70時間 = 60×1.25 + 10×1.5', () => {
  const r = overtime({ monthly: 320000, hours: 70 });
  assert.equal(r.hourly, 2000); assert.equal(r.pay, 2000 * (75 + 15)); assert.equal(r.high, 10);
  assert.equal(overtime({ monthly: 320000, hours: 0 }), null);
});
test('月給↔時給', () => {
  assert.equal(wageConvert({ mode: 'monthly', amount: 160000 }).hourly, 1000);
  assert.equal(wageConvert({ mode: 'hourly', amount: 1200 }).monthly, 192000);
  assert.equal(wageConvert({ mode: 'monthly', amount: 160000 }).belowAvgMin, true);
});
test('住宅ローン: 3,500万, 1.5%, 35年', () => {
  const r = mortgage({ price: 40000000, down: 5000000, aprPct: 1.5, years: 35 });
  assert.equal(r.months, 420); assert.ok(r.monthly > 107000 && r.monthly < 108500);
  assert.equal(mortgage({ price: 1200000, aprPct: 0, years: 10 }).monthly, 10000);
  assert.equal(mortgage({ price: 100, down: 100, aprPct: 1, years: 5 }), null);
});
test('消費税', () => {
  assert.deepEqual(consumptionTax({ amount: 1000, ratePct: 10 }), { net: 1000, tax: 100, gross: 1100 });
  assert.equal(consumptionTax({ amount: 108, ratePct: 8, mode: 'sub' }).net, 100);
  assert.equal(consumptionTax({ amount: 100, ratePct: 5 }), null);
});
