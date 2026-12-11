import test from 'node:test';
import assert from 'node:assert/strict';
import { elderlyAllowance, ssPension, overtime, vat, mortgage } from '../../site/th/th-calc.js';

test('เบี้ยยังชีพขั้นบันได 600/700/800/1000', () => {
  const m = (a) => elderlyAllowance({ age: a }).monthly;
  assert.deepEqual([59, 60, 69, 70, 79, 80, 89, 90, 100].map(m), [0, 600, 600, 700, 700, 800, 800, 1000, 1000]);
  assert.equal(elderlyAllowance({ age: 59 }).eligible, false); assert.equal(elderlyAllowance({ age: 72 }).yearly, 8400);
  assert.equal(elderlyAllowance({ age: 60.5 }), null);
});
test('บำนาญชราภาพ: 20 ปี × 17,500 = 27.5% = 4,812.50; ต่ำกว่า 180 เดือนไม่มีสิทธิ; เพดาน 17,500', () => {
  const r = ssPension({ avgWage: 17500, months: 240 }); assert.equal(r.rate, 0.275); assert.equal(r.monthly, 4812.5);
  assert.equal(ssPension({ avgWage: 17500, months: 179 }).eligible, false); assert.equal(ssPension({ avgWage: 17500, months: 179 }).monthsShort, 1);
  const c = ssPension({ avgWage: 30000, months: 180 }); assert.equal(c.monthly, 3500); assert.equal(c.capped, true);
  assert.equal(ssPension({ avgWage: 10000, months: 191 }).rate, 0.2); assert.ok(Math.abs(ssPension({ avgWage: 10000, months: 192 }).rate - 0.215) < 1e-9);
});
test('ค่าล่วงเวลา 1.5 เท่า, VAT 7%, สินเชื่อ', () => {
  const o = overtime({ monthly: 24000, hours: 10 }); assert.equal(o.hourly, 100); assert.equal(o.total, 1500);
  assert.deepEqual(vat({ amount: 100 }), { net: 100, tax: 7, gross: 107 }); assert.equal(vat({ amount: 107, mode: 'sub' }).net, 100);
  const r = mortgage({ price: 3000000, down: 300000, aprPct: 5.5, years: 30 }); assert.equal(r.amount, 2700000); assert.equal(r.months, 360); assert.ok(r.monthly > 15300 && r.monthly < 15400);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100); assert.equal(mortgage({ price: 100, down: 100, aprPct: 1, years: 1 }), null);
});
