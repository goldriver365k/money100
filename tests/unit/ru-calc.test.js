import test from 'node:test';
import assert from 'node:assert/strict';
import { pensionAge, ndfl, nds, overtime, ipoteka } from '../../site/ru/ru-calc.js';

test('пенсионный возраст: м. 1964 → 65 лет, 2029; ж. 1967 → 59 лет, 2026; ж. 1960 → переходный график', () => {
  const a = pensionAge({ sex: 'm', year: 1964 }); assert.equal(a.age, 65); assert.equal(a.retYear, 2029);
  const b = pensionAge({ sex: 'f', year: 1967 }); assert.equal(b.age, 59); assert.equal(b.retYear, 2026);
  assert.equal(pensionAge({ sex: 'f', year: 1960 }).exact, false);
  assert.equal(pensionAge({ sex: 'x', year: 1960 }), null);
});
test('НДФЛ: 3,6 млн ₽ → 2,4 млн×13% + 1,2 млн×15% = 492 000', () => {
  const r = ndfl({ monthly: 300000 }); assert.equal(r.tax, 492000); assert.equal(r.net, 3108000); assert.equal(r.average, 13.67);
  assert.equal(ndfl({ monthly: 100000 }).tax, 156000);
  assert.equal(ndfl({ monthly: 0 }), null);
});
test('НДС 22%: 1000 → 1220; выделение 1220 → 1000; недопустимая ставка', () => {
  assert.equal(nds({ amount: 1000, ratePct: 22 }).gross, 1220);
  assert.equal(nds({ amount: 1220, ratePct: 22, mode: 'sub' }).net, 1000);
  assert.equal(nds({ amount: 100, ratePct: 20 }), null);
});
test('сверхурочные: 80 000/160 = 500; 2×1,5 + 3×2 → 4500', () => {
  const r = overtime({ monthly: 80000, monthHours: 160, hours: 5 }); assert.equal(r.hourly, 500); assert.equal(r.total, 4500);
  assert.equal(overtime({ monthly: 80000, monthHours: 160, hours: 1 }).total, 750);
});
test('ипотека: 6 млн, 12%, 20 лет → 66 065,17', () => {
  assert.equal(ipoteka({ price: 8000000, down: 2000000, aprPct: 12, years: 20 }).monthly, 66065.17);
  assert.equal(ipoteka({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
