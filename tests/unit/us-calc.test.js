import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { tip, salesTax, loan, mortgage, payFromHourly, payFromYearly, convert, savings } from '../../site/us/us-calc.js';

const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

describe('팁·더치페이', () => {
  test('$84.50 청구, 20% 팁, 3명', () => {
    const r = tip({ bill: 84.5, tipPct: 20, people: 3 });
    assert.deepEqual(r, { tip: 16.9, total: 101.4, perPerson: 33.8, tipPerPerson: 5.63 });
  });
  test('0% 팁, 1명 / 잘못된 입력은 null', () => {
    assert.equal(tip({ bill: 50, tipPct: 0 }).total, 50);
    assert.equal(tip({ bill: -1, tipPct: 15, people: 2 }), null);
    assert.equal(tip({ bill: 50, tipPct: 15, people: 0 }), null);
    assert.equal(tip({ bill: NaN, tipPct: 15 }), null);
  });
});

describe('판매세·할인', () => {
  test('$100, 할인 20%, 세금 8.25% → 할인 먼저, 세금 나중', () => {
    assert.deepEqual(salesTax({ price: 100, taxPct: 8.25, discountPct: 20 }), { discount: 20, subtotal: 80, tax: 6.6, total: 86.6 });
  });
  test('할인 없음 / 범위 밖은 null', () => {
    assert.equal(salesTax({ price: 19.99, taxPct: 7 }).total, 21.39);
    assert.equal(salesTax({ price: 10, taxPct: 5, discountPct: 101 }), null);
  });
});

describe('대출·모기지', () => {
  test('$300,000, 6.5%, 30년 → 월 $1,896.20 (표준 상환표 값)', () => {
    const r = loan({ principal: 300000, aprPct: 6.5, years: 30 });
    close(r.monthly, 1896.2); assert.equal(r.months, 360); close(r.totalInterest, r.totalPaid - 300000, 0.02);
  });
  test('이자 0% 는 원금을 개월 수로 나눈다', () => {
    assert.equal(loan({ principal: 12000, aprPct: 0, years: 1 }).monthly, 1000);
  });
  test('자동차 할부 $25,000, 7%, 5년 → 월 $495.03', () => { close(loan({ principal: 25000, aprPct: 7, years: 5 }).monthly, 495.03); });
  test('모기지: 집값 $400,000, 계약금 $80,000, 재산세 1.2%, 보험 $1,800/년', () => {
    const r = mortgage({ homePrice: 400000, downPayment: 80000, aprPct: 6.5, years: 30, propertyTaxPct: 1.2, insuranceYear: 1800 });
    assert.equal(r.loanAmount, 320000); assert.equal(r.downPct, 20);
    close(r.principalInterest, 2022.62); assert.equal(r.propertyTax, 400); assert.equal(r.insurance, 150);
    close(r.monthlyTotal, r.principalInterest + 400 + 150, 0.011);
  });
  test('계약금이 집값 이상이거나 잘못된 입력은 null', () => {
    assert.equal(mortgage({ homePrice: 100000, downPayment: 100000, aprPct: 6, years: 30 }), null);
    assert.equal(loan({ principal: 0, aprPct: 6, years: 30 }), null);
  });
});

describe('시급 ↔ 연봉(세전)', () => {
  test('$25/시간, 주 40시간, 52주 → 주 $1,000, 2주 $2,000, 월 $4,333.33, 연 $52,000', () => {
    assert.deepEqual(payFromHourly({ hourly: 25 }), { hourly: 25, weekly: 1000, biweekly: 2000, monthly: 4333.33, yearly: 52000 });
  });
  test('연봉 $60,000 → 시급 $28.85', () => { assert.equal(payFromYearly({ yearly: 60000 }).hourly, 28.85); });
  test('근무 시간·주 수 범위를 벗어나면 null', () => {
    assert.equal(payFromHourly({ hourly: 20, hoursPerWeek: 0 }), null);
    assert.equal(payFromHourly({ hourly: 20, weeksPerYear: 60 }), null);
  });
});

describe('단위 변환', () => {
  test('길이·무게·부피', () => {
    close(convert({ category: 'length', value: 1, from: 'mi', to: 'km' }), 1.609344, 1e-9);
    close(convert({ category: 'weight', value: 150, from: 'lb', to: 'kg' }), 68.0389, 1e-3);
    close(convert({ category: 'volume', value: 1, from: 'gal', to: 'L' }), 3.785411784, 1e-9);
    close(convert({ category: 'volume', value: 2, from: 'cup', to: 'mL' }), 473.176473, 1e-6);
  });
  test('온도: 98.6°F = 37°C, 0°C = 32°F, -40 는 같다', () => {
    close(convert({ category: 'temperature', value: 98.6, from: 'F', to: 'C' }), 37, 1e-9);
    assert.equal(convert({ category: 'temperature', value: 0, from: 'C', to: 'F' }), 32);
    assert.equal(convert({ category: 'temperature', value: -40, from: 'F', to: 'C' }), -40);
  });
  test('모르는 단위·숫자 아님은 null', () => {
    assert.equal(convert({ category: 'length', value: 1, from: 'xx', to: 'km' }), null);
    assert.equal(convert({ category: 'length', value: NaN, from: 'mi', to: 'km' }), null);
  });
});

describe('저축 불리기', () => {
  test('$10,000 + 매달 $200, 연 4%, 10년 (월복리)', () => {
    const r = savings({ initial: 10000, monthly: 200, aprPct: 4, years: 10 });
    close(r.future, 10000 * Math.pow(1 + 0.04 / 12, 120) + 200 * (Math.pow(1 + 0.04 / 12, 120) - 1) / (0.04 / 12), 0.01);
    assert.equal(r.contributed, 34000); close(r.interest, r.future - 34000, 0.01);
  });
  test('이자 0% 는 넣은 돈 그대로 / 돈이 없으면 null', () => {
    assert.equal(savings({ initial: 1000, monthly: 100, aprPct: 0, years: 2 }).future, 3400);
    assert.equal(savings({ aprPct: 3, years: 5 }), null);
  });
});
