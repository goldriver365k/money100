import test from 'node:test';
import assert from 'node:assert/strict';
import { kwsp, cukai, overtime, sst, pinjaman } from '../../site/my/my-calc.js';

test('KWSP: gaji RM5,000 → caruman 11% + 13% = RM1,200; gaji RM6,000 → majikan 12%', () => {
  const a = kwsp({ wage: 5000, age: 40, targetAge: 60, dividendPct: 0 });
  assert.equal(a.monthlyIn, 1200); assert.equal(a.total, 288000); assert.equal(a.months, 240);
  assert.equal(kwsp({ wage: 6000, age: 40, targetAge: 60, dividendPct: 0 }).monthlyIn, 1380);
});
test('KWSP: dividen 5.5% memberi pertumbuhan; input tidak sah → null', () => {
  const r = kwsp({ wage: 5000, age: 40, targetAge: 60, balance: 100000, dividendPct: 5.5 });
  assert.ok(r.total > r.contributed && r.growth > 0);
  assert.equal(kwsp({ wage: 5000, age: 61, targetAge: 60, dividendPct: 5 }), null);
  assert.equal(kwsp({ wage: 5000, age: 30, targetAge: 58, dividendPct: 5 }), null);
});
test('cukai: RM60,000 → RM2,600; RM120,000 → RM14,400; RM5,000 → 0', () => {
  assert.equal(cukai({ income: 60000 }).tax, 2600);
  assert.equal(cukai({ income: 120000 }).tax, 14400);
  assert.equal(cukai({ income: 5000 }).tax, 0);
  assert.equal(cukai({ income: -1 }), null);
});
test('lebih masa: 2600÷26÷8 = 12.5; 10×1.5 + 8×2 + 8×3', () => {
  const r = overtime({ monthly: 2600, normal: 10, rest: 8, holiday: 8 });
  assert.equal(r.hourly, 12.5); assert.equal(r.total, 687.5);
});
test('SST 8%: 1000 → 1080; asingkan 1080 → 1000; kadar tidak sah', () => {
  assert.equal(sst({ amount: 1000, ratePct: 8 }).gross, 1080);
  assert.equal(sst({ amount: 1080, ratePct: 8, mode: 'sub' }).net, 1000);
  assert.equal(sst({ amount: 100, ratePct: 6 }), null);
});
test('pinjaman: RM450,000, 4.2%, 30 tahun → RM2,200.58', () => {
  assert.equal(pinjaman({ price: 500000, down: 50000, aprPct: 4.2, years: 30 }).monthly, 2200.58);
  assert.equal(pinjaman({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
