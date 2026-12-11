import test from 'node:test';
import assert from 'node:assert/strict';
import { laborPension, nationalPension, overtime, wageConvert, mortgage } from '../../site/tw/tw-calc.js';

test('勞保老年年金: 30년 × 45,800 → B式 21,297, 提前 5년 −20%, 延後 5년 +20%', () => {
  const r = laborPension({ avgSalary: 45800, years: 30 });
  assert.equal(r.b, 21297); assert.equal(r.a, 13649); assert.equal(r.better, 'B'); assert.equal(r.monthly, 21297);
  assert.equal(laborPension({ avgSalary: 45800, years: 30, claimAge: 60 }).monthly, Math.round(21297.0 * 0.8));
  assert.equal(laborPension({ avgSalary: 45800, years: 30, claimAge: 70 }).monthly, Math.round(21297 * 1.2));
});
test('勞保: A式가 더 큰 경우(짧은 년자), 5년 초과·15년 미만 표시', () => {
  const r = laborPension({ avgSalary: 20000, years: 15 });
  assert.equal(r.better, 'A'); assert.equal(r.a, Math.round(20000 * 15 * 0.00775 + 3000));
  assert.equal(laborPension({ avgSalary: 30000, years: 10 }).tooShort, true);
  assert.equal(laborPension({ avgSalary: 30000, years: 20, claimAge: 71 }), null);
  assert.equal(laborPension({ avgSalary: 0, years: 20 }), null);
});
test('國民年金: 15년 A 6,107 / B 4,115, 20년 A 6,792 / B 5,487, 40년 B 10,974, 勞保 수급 시 B만', () => {
  let r = nationalPension({ years: 15 }); assert.deepEqual([r.a, r.b, r.monthly], [6107, 4115, 6107]);
  r = nationalPension({ years: 20 }); assert.deepEqual([r.a, r.b], [6792, 5487]);
  r = nationalPension({ years: 40 }); assert.equal(r.b, 10974); assert.equal(r.monthly, 10974);
  assert.equal(nationalPension({ years: 15, otherAnnuity: true }).monthly, 4115);
  assert.equal(nationalPension({ years: 41 }), null);
});
test('加班費: 월급 48,000 → 시급 200, 3시간 = 2×4/3 + 1×5/3 = 4.333시간분', () => {
  const r = overtime({ monthly: 48000, hoursPerDay: 3, days: 10 });
  assert.equal(r.hourlyBase, 200); assert.equal(r.perDay, 867); assert.equal(r.total, 8667);
  assert.equal(overtime({ monthly: 48000, hoursPerDay: 5, days: 1 }), null);
  assert.equal(overtime({ monthly: 48000, hoursPerDay: 2, days: 1 }).perDay, Math.round(200 * 2 * 4 / 3));
});
test('월급 ↔ 시급, 최저임금 비교', () => {
  assert.equal(wageConvert({ mode: 'monthly', amount: 30000 }).hourly, 125);
  assert.equal(wageConvert({ mode: 'hourly', amount: 200 }).monthly, 48000);
  assert.equal(wageConvert({ mode: 'monthly', amount: 29000 }).belowMin, true);
  assert.equal(wageConvert({ mode: 'hourly', amount: 196 }).belowMin, false);
});
test('房貸: 800만원, 2.2%, 30년 → 월 30,376', () => {
  const r = mortgage({ price: 10000000, down: 2000000, aprPct: 2.2, years: 30 });
  assert.equal(r.monthly, 30376); assert.equal(r.months, 360);
  assert.equal(mortgage({ price: 100, down: 100, aprPct: 2, years: 30 }), null);
  assert.equal(mortgage({ price: 1200000, aprPct: 0, years: 10 }).monthly, 10000);
});
