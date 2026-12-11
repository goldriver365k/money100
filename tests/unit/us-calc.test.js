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

import { paycheck, federalIncomeTax } from '../../site/us/us-calc.js';
describe('월급 실수령액 (2026 연방세 + FICA)', () => {
  test('단독, 연 $60,000(월 $5,000): 연방세 $5,020 · 사회보장 $3,720 · 메디케어 $870 → 연 실수령 $50,390', () => {
    const r = paycheck({ amount: 5000, frequency: 'monthly', status: 'single' });
    assert.deepEqual(r.year, { gross: 60000, federal: 5020, socialSecurity: 3720, medicare: 870, state: 0, retirement: 0, health: 0, net: 50390 });
    assert.equal(r.perPaycheck.net, 4199.17); assert.equal(r.fedTaxable, 43900);
  });
  test('부부합산 $150,000, 401(k) $10,000 + 건강보험 $3,000: 건강보험은 FICA도 줄이고 401(k)는 안 줄인다', () => {
    const r = paycheck({ amount: 150000, basis: 'year', frequency: 'biweekly', status: 'mfj', retirement: 10000 / 26, health: 3000 / 26 });
    assert.equal(r.fedTaxable, 104800); assert.equal(r.year.federal, 12480);
    assert.equal(r.year.socialSecurity, 9114); assert.equal(r.year.medicare, 2131.5);
    close(r.year.net, 150000 - 12480 - 9114 - 2131.5 - 13000, 0.05);
  });
  test('단독 $250,000: 사회보장 상한 $11,439 · 추가 메디케어 0.9% 포함 · 연방세 $51,304', () => {
    const r = paycheck({ amount: 250000, basis: 'year', status: 'single' });
    assert.equal(r.year.socialSecurity, 11439); assert.equal(r.year.medicare, 4075); assert.equal(r.year.federal, 51304);
  });
  test('표준공제보다 적게 벌면 연방 소득세 0, FICA 7.65% 만 낸다', () => {
    const r = paycheck({ amount: 10000, basis: 'year', status: 'single' });
    assert.equal(r.year.federal, 0); assert.equal(r.year.socialSecurity + r.year.medicare, 765);
  });
  test('주 소득세 5%는 세전 공제 후 급여에 적용', () => {
    const r = paycheck({ amount: 100000, basis: 'year', status: 'single', retirement: 1000, statePct: 5 });
    assert.equal(r.year.state, cents5((100000 - 26000) * 0.05));
  });
  test('세대주 구간: 연 $100,000 → 과세표준 $75,850, 연방세 $9,588 (10%·12%·22% 구간)', () => {
    close(federalIncomeTax(75850, 'hoh'), 9588, 1e-6);
    assert.equal(paycheck({ amount: 100000, basis: 'year', status: 'hoh' }).fedTaxable, 75850);
  });
  test('구간 경계: 단독 과세표준 $12,400 → $1,240, $12,401 → $1,240.12', () => {
    close(federalIncomeTax(12400, 'single'), 1240, 1e-9); close(federalIncomeTax(12401, 'single'), 1240.12, 1e-9);
  });
  test('잘못된 입력은 null: 공제가 급여보다 큼, 모르는 주기·신고 유형, 주 세율 범위 밖', () => {
    assert.equal(paycheck({ amount: 1000, frequency: 'monthly', retirement: 1500 }), null);
    assert.equal(paycheck({ amount: 1000, frequency: 'daily' }), null);
    assert.equal(paycheck({ amount: 1000, status: 'x' }), null);
    assert.equal(paycheck({ amount: 1000, statePct: 40 }), null);
  });
});
function cents5(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

import { fullRetirementMonths, claimingFactor, socialSecurity, medicare, rmd } from '../../site/us/us-calc.js';

describe('US 시니어 계산', () => {
  test('정상 수급 연령 표', () => {
    assert.equal(fullRetirementMonths(1950), 792);
    assert.equal(fullRetirementMonths(1955), 794);
    assert.equal(fullRetirementMonths(1959), 802);
    assert.equal(fullRetirementMonths(1960), 804);
    assert.equal(fullRetirementMonths(1942), null);
  });
  test('1960년생: 62세 70%, 67세 100%, 70세 124%', () => {
    const f = 804;
    assert.ok(Math.abs(claimingFactor(f, 62 * 12) - 0.7) < 1e-9); // 36×5/9=20% + 24×5/12=10%
    assert.equal(claimingFactor(f, 804), 1);
    assert.ok(Math.abs(claimingFactor(f, 70 * 12) - 1.24) < 1e-9);
    assert.equal(claimingFactor(f, 61 * 12), null);
  });
  test('1954년생 FRA 66: 62세 75%, 70세 132%', () => {
    assert.ok(Math.abs(claimingFactor(792, 744) - 0.75) < 1e-9); // 48개월: 20% + 12×5/12=5%
    assert.ok(Math.abs(claimingFactor(792, 840) - 1.32) < 1e-9);
  });
  test('월 2,000달러 1960년생 → 62세 1,400, 70세 2,480', () => {
    const r = socialSecurity({ birthYear: 1960, benefitAtFra: 2000 });
    assert.equal(r.fraYears, 67);
    assert.equal(r.rows[0].monthly, 1400);
    assert.equal(r.rows[8].monthly, 2480);
    assert.equal(socialSecurity({ birthYear: 1957, benefitAtFra: 1000 }).fraExtraMonths, 6);
    assert.equal(socialSecurity({ birthYear: 1960, benefitAtFra: 0 }), null);
  });
  test('메디케어 Part B: 보험료 2,434.80, 지출 1,283 → 공제 283 + 본인 20% 200', () => {
    const a = medicare({ outpatientSpend: 0 });
    assert.equal(a.total, 2434.8);
    const b = medicare({ outpatientSpend: 1283 });
    assert.equal(b.deductible, 283); assert.equal(b.coinsurance, 200); assert.equal(b.total, 2917.8);
    assert.equal(medicare({ outpatientSpend: 100 }).total, 2534.8);
    assert.equal(medicare({ outpatientSpend: -1 }), null);
  });
  test('RMD: 75세 잔액 400,000 ÷ 24.6 = 16,260.16, 73세 미만 면제, 120세 이상 2.0', () => {
    assert.equal(rmd({ age: 75, balance: 400000 }).amount, 16260.16);
    assert.equal(rmd({ age: 72, balance: 400000 }).required, false);
    assert.equal(rmd({ age: 73, balance: 265000 }).amount, 10000);
    assert.equal(rmd({ age: 125, balance: 1000 }).divisor, 2.0);
    assert.equal(rmd({ age: 80, balance: -5 }), null);
  });
});

import { overtime, federalTax, selfEmployment } from '../../site/us/us-calc.js';
describe('US 급여·세금 추가', () => {
  test('초과근무: $20 × 46시간 = 800 + 6×30 = 980', () => {
    const r = overtime({ hourly: 20, hours: 46 });
    assert.equal(r.regularPay, 800); assert.equal(r.overtimePay, 180); assert.equal(r.total, 980); assert.equal(r.overtimeRate, 30);
    assert.equal(overtime({ hourly: 20, hours: 40 }).overtimePay, 0);
    assert.equal(overtime({ hourly: 20, hours: 200 }), null);
  });
  test('연방 소득세: 단독 $60,000 → 과세표준 43,900, 세금 5,020, 한계세율 12%', () => {
    const r = federalTax({ income: 60000, status: 'single' });
    assert.equal(r.taxable, 43900); assert.equal(r.tax, 5020); assert.equal(r.marginalRate, 12); assert.equal(r.effectiveRate, 8.37);
    assert.equal(federalTax({ income: 10000, status: 'single' }).tax, 0);
    assert.equal(federalTax({ income: 10000, status: 'x' }), null);
  });
  test('자영업세: 순이익 100,000 → 소득 92,350, 사회보장 11,451.40, 메디케어 2,678.15, 합계 14,129.55', () => {
    const r = selfEmployment({ netProfit: 100000 });
    assert.equal(r.earnings, 92350); assert.equal(r.socialSecurity, 11451.4); assert.equal(r.medicare, 2678.15); assert.equal(r.total, 14129.55);
  });
  test('자영업세: 급여가 상한을 채우면 사회보장 0, 400달러 미만 면제', () => {
    const r = selfEmployment({ netProfit: 50000, wages: 200000 });
    assert.equal(r.socialSecurity, 0); assert.equal(r.medicare, cents2(50000 * 0.9235 * 0.029));
    assert.equal(selfEmployment({ netProfit: 400 }).belowMinimum, true);
    assert.equal(selfEmployment({ netProfit: -1 }), null);
  });
});
const cents2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
