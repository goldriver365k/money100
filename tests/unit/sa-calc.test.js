import test from 'node:test';
import assert from 'node:assert/strict';
import { endOfService, zakat, overtime, vat, mortgage } from '../../site/sa/sa-calc.js';

test('نهاية الخدمة: 10,000 × (0.5×5 + 3) = 55,000 بعد 8 سنوات', () => {
  assert.equal(endOfService({ wage: 10000, years: 8 }).amount, 55000);
  assert.equal(endOfService({ wage: 10000, years: 3, months: 6 }).full, 17500);
});
test('نهاية الخدمة: تخفيض الاستقالة (قبل سنتين صفر، ثلث، ثلثان، كاملة)', () => {
  assert.equal(endOfService({ wage: 10000, years: 1, resign: true }).amount, 0);
  assert.equal(endOfService({ wage: 10000, years: 3, resign: true }).amount, 5000);
  assert.equal(endOfService({ wage: 10000, years: 8, resign: true }).amount, 36666.67);
  assert.equal(endOfService({ wage: 10000, years: 10, resign: true }).amount, 75000);
  assert.equal(endOfService({ wage: 0, years: 3 }), null);
});
test('الزكاة: 200,000 مع نصاب 20,000 → 5,000؛ أقل من النصاب → لا زكاة', () => {
  assert.equal(zakat({ wealth: 200000, nisab: 20000 }).zakat, 5000);
  assert.equal(zakat({ wealth: 10000, nisab: 20000 }).due, false);
  assert.equal(zakat({ wealth: 1, nisab: 0 }), null);
});
test('العمل الإضافي: 6000 ÷ 30 ÷ 8 = 25؛ 10 ساعات × 37.5 = 375', () => {
  const r = overtime({ monthly: 6000, hours: 10 }); assert.equal(r.hourly, 25); assert.equal(r.rate, 37.5); assert.equal(r.total, 375);
});
test('القيمة المضافة 15%: 1000 → 1150؛ استخراج 1150 → 1000؛ نسبة غير صحيحة', () => {
  assert.equal(vat({ amount: 1000, ratePct: 15 }).gross, 1150);
  assert.equal(vat({ amount: 1150, ratePct: 15, mode: 'sub' }).net, 1000);
  assert.equal(vat({ amount: 100, ratePct: 5 }), null);
});
test('التمويل العقاري: 800,000 × 5% × 25 سنة → 4,676.72', () => {
  assert.equal(mortgage({ price: 1000000, down: 200000, aprPct: 5, years: 25 }).monthly, 4676.72);
  assert.equal(mortgage({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
