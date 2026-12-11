import test from 'node:test';
import assert from 'node:assert/strict';
import { kidem, fazlaMesai, gelirVergisi, kdv, konutKredisi } from '../../site/tr/tr-calc.js';

test('kıdem: 60.000 × 10,5 yıl = 630.000 brüt; damga %0,759', () => {
  const r = kidem({ monthly: 60000, years: 10, months: 6 });
  assert.equal(r.gross, 630000); assert.equal(r.stamp, 4781.7); assert.equal(r.net, 625218.3); assert.equal(r.capped, false);
});
test('kıdem: tavan 73.729,87 uygulanır; 1 yıldan az → hak yok', () => {
  const r = kidem({ monthly: 90000, years: 5 }); assert.equal(r.capped, true); assert.equal(r.base, 73729.87);
  assert.equal(kidem({ monthly: 90000, years: 0 }).eligible, false);
  assert.equal(kidem({ monthly: 0, years: 5 }), null);
});
test('fazla mesai: 45.000 ÷ 225 = 200; 10 saat × 1,5 = 3.000', () => {
  const r = fazlaMesai({ monthly: 45000, hours: 10 }); assert.equal(r.hourly, 200); assert.equal(r.total, 3000);
});
test('gelir vergisi: 600.000 → 124.500; 100.000 → 15.000', () => {
  assert.equal(gelirVergisi({ annual: 600000 }).tax, 124500);
  assert.equal(gelirVergisi({ annual: 100000 }).tax, 15000);
  assert.equal(gelirVergisi({ annual: -5 }), null);
});
test('KDV %20: 1000 → 1200; ayırma 1200 → 1000; geçersiz oran', () => {
  assert.equal(kdv({ amount: 1000, ratePct: 20 }).gross, 1200);
  assert.equal(kdv({ amount: 1200, ratePct: 20, mode: 'sub' }).net, 1000);
  assert.equal(kdv({ amount: 100, ratePct: 18 }), null);
});
test('konut kredisi: 2.400.000, aylık %2,5, 120 ay → 63.268,30', () => {
  assert.equal(konutKredisi({ price: 3000000, down: 600000, monthlyRatePct: 2.5, months: 120 }).monthly, 63268.3);
  assert.equal(konutKredisi({ price: 100, down: 100, monthlyRatePct: 2, months: 12 }), null);
});
