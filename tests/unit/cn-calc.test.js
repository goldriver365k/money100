import test from 'node:test';
import assert from 'node:assert/strict';
import { retirementAge, minContribution, pension, incomeTax, overtime, mortgage } from '../../site/cn/cn-calc.js';

test('退休年龄：男 1965-01 → 60岁1个月，2025年2月', () => {
  const r = retirementAge({ category: 'man', year: 1965, month: 1 });
  assert.equal(r.delay, 1); assert.equal(r.ageYears, 60); assert.equal(r.ageMonths, 1);
  assert.equal(r.retYear, 2025); assert.equal(r.retMonth, 2);
});
test('退休年龄：上限 男63、女干部58、女工人55；更早出生不延迟', () => {
  assert.equal(retirementAge({ category: 'man', year: 1990, month: 1 }).ageYears, 63);
  assert.equal(retirementAge({ category: 'woman55', year: 1990, month: 1 }).ageYears, 58);
  assert.equal(retirementAge({ category: 'woman50', year: 1990, month: 1 }).ageYears, 55);
  assert.equal(retirementAge({ category: 'man', year: 1960, month: 6 }).delay, 0);
});
test('退休年龄：女工人每2个月延迟1个月；女干部每4个月', () => {
  assert.equal(retirementAge({ category: 'woman50', year: 1975, month: 3 }).delay, 2);
  assert.equal(retirementAge({ category: 'woman55', year: 1970, month: 5 }).delay, 2);
});
test('退休年龄：无效输入返回 null', () => {
  assert.equal(retirementAge({ category: 'man', year: 1970, month: 13 }), null);
  assert.equal(retirementAge({ category: 'x', year: 1970, month: 1 }), null);
});
test('最低缴费年限：2029年前15年，2030年起每年+0.5，上限20', () => {
  assert.equal(minContribution(2029), 15); assert.equal(minContribution(2030), 15.5);
  assert.equal(minContribution(2039), 20); assert.equal(minContribution(2050), 20);
});
test('养老金：(10000+8000)/2×30×1% = 2700；个人账户 100000/139', () => {
  const r = pension({ avgWage: 10000, indexed: 8000, years: 30, account: 100000, months: 139 });
  assert.equal(r.base, 2700); assert.equal(r.account, 719.42); assert.equal(r.total, 3419.42);
  assert.equal(pension({ avgWage: 10000, indexed: 8000, years: 10 }).eligible, false);
});
test('个税：月薪20000、五险一金3000、专项2000 → 应纳税所得额120000，税9480', () => {
  const r = incomeTax({ monthly: 20000, insurance: 3000, extra: 2000 });
  assert.equal(r.taxable, 120000); assert.equal(r.rate, 0.1); assert.equal(r.tax, 9480);
  assert.equal(incomeTax({ monthly: 4000 }).tax, 0);
});
test('加班费：8700÷21.75÷8=50；10×1.5+8×2+8×3 → 2750', () => {
  const r = overtime({ monthly: 8700, weekday: 10, rest: 8, holiday: 8 });
  assert.equal(r.hourly, 50); assert.equal(r.total, 2750);
});
test('房贷：210万、3.5%、30年 等额本息 9429.94；等额本金首月11958.33', () => {
  assert.equal(mortgage({ price: 3000000, down: 900000, aprPct: 3.5, years: 30 }).monthly, 9429.94);
  const p = mortgage({ price: 3000000, down: 900000, aprPct: 3.5, years: 30, method: 'principal' });
  assert.equal(p.first, 11958.33);
  assert.equal(mortgage({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
