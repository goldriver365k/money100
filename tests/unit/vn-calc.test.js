import test from 'node:test';
import assert from 'node:assert/strict';
import { retirementAge, wage, overtime, mortgage, savings, REGIONS } from '../../site/vn/vn-calc.js';

test('Tuổi nghỉ hưu: 2021 nam 60t3th, nữ 55t4th; 2026 nam 61t6th, nữ 57t; 2028 nam 62; 2035 nữ 60', () => {
  const t = (y) => { const r = retirementAge({ year: y }); return [r.male.totalMonths, r.female.totalMonths]; };
  assert.deepEqual(t(2021), [60 * 12 + 3, 55 * 12 + 4]);
  assert.deepEqual(t(2026), [61 * 12 + 6, 57 * 12]);
  assert.equal(t(2028)[0], 62 * 12); assert.equal(t(2035)[1], 60 * 12); assert.deepEqual(t(2040), [744, 720]);
  assert.equal(retirementAge({ year: 2020 }), null);
});
test('Lương tối thiểu vùng 2026 và quy đổi 208 giờ', () => {
  assert.equal(REGIONS[1].monthly, 5310000); assert.equal(REGIONS[4].hourly, 17800);
  const r = wage({ mode: 'monthly', amount: 8000000 }); assert.equal(r.hourly, 38462); assert.equal(r.belowMin, false);
  assert.equal(wage({ mode: 'monthly', amount: 5000000, region: 1 }).belowMin, true);
  assert.equal(wage({ mode: 'monthly', amount: 5000000, region: 4 }).belowMin, false);
  assert.equal(wage({ mode: 'hourly', amount: 25000, region: 1 }).belowMin, true);
  assert.equal(wage({ mode: 'monthly', amount: 5000000, region: 9 }), null);
});
test('Làm thêm giờ 150% / 200% / 300%', () => {
  const r = overtime({ monthly: 10400000, weekdayHours: 10, restHours: 8, holidayHours: 2 });
  assert.equal(r.hourly, 50000); assert.equal(r.weekday, 750000); assert.equal(r.rest, 800000); assert.equal(r.holiday, 300000); assert.equal(r.total, 1850000);
  assert.equal(overtime({ monthly: 10400000 }), null);
});
test('Vay mua nhà, tiết kiệm', () => {
  const r = mortgage({ price: 3000000000, down: 900000000, aprPct: 8.5, years: 20 }); assert.equal(r.amount, 2100000000); assert.equal(r.months, 240); assert.ok(r.monthly > 18000000 && r.monthly < 18400000);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100); assert.equal(mortgage({ price: 100, down: 100, aprPct: 1, years: 1 }), null);
  assert.equal(savings({ initial: 1000, aprPct: 0, years: 2 }).future, 1000); assert.equal(savings({ aprPct: 3, years: 5 }), null);
});
