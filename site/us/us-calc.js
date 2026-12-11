/**
 * 미국 생활 계산기 — 계산 함수 모음 (화면과 분리, 단위 테스트 대상).
 * 모든 금액은 달러. 세금표가 필요한 계산(월급 실수령 등)은 확인된 자료 없이 넣지 않는다.
 */
const cents = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : NaN);

/** 팁과 더치페이. 청구액(세금 전/후는 사용자가 정한 금액 그대로), 팁 %, 인원 */
export function tip({ bill, tipPct, people = 1 }) {
  bill = num(bill); tipPct = num(tipPct); people = Math.floor(num(people));
  if (!(bill >= 0) || !(tipPct >= 0) || !(people >= 1)) return null;
  const tipAmt = cents(bill * tipPct / 100);
  const total = cents(bill + tipAmt);
  return { tip: tipAmt, total, perPerson: cents(total / people), tipPerPerson: cents(tipAmt / people) };
}

/** 판매세·할인. 할인을 먼저 적용한 금액에 세금을 붙인다(미국 매장 일반 방식). */
export function salesTax({ price, taxPct, discountPct = 0 }) {
  price = num(price); taxPct = num(taxPct); discountPct = num(discountPct);
  if (!(price >= 0) || !(taxPct >= 0) || !(discountPct >= 0 && discountPct <= 100)) return null;
  const discount = cents(price * discountPct / 100);
  const subtotal = cents(price - discount);
  const tax = cents(subtotal * taxPct / 100);
  return { discount, subtotal, tax, total: cents(subtotal + tax) };
}

/** 원리금 균등 월 상환액(대출·자동차 할부·모기지). apr 은 연이율 %, years 는 기간(년) */
export function loan({ principal, aprPct, years }) {
  principal = num(principal); aprPct = num(aprPct); years = num(years);
  if (!(principal > 0) || !(aprPct >= 0) || !(years > 0)) return null;
  const n = Math.round(years * 12);
  if (n < 1) return null;
  const r = aprPct / 1200;
  const monthly = r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  return { monthly: cents(monthly), totalPaid: cents(monthly * n), totalInterest: cents(monthly * n - principal), months: n };
}

/** 주택 구입: 집값·계약금(다운페이먼트)·금리·기간 + 재산세(연 %)·주택보험(연 $) → 월 부담액 */
export function mortgage({ homePrice, downPayment = 0, aprPct, years, propertyTaxPct = 0, insuranceYear = 0 }) {
  homePrice = num(homePrice); downPayment = num(downPayment); propertyTaxPct = num(propertyTaxPct); insuranceYear = num(insuranceYear);
  if (!(homePrice > 0) || !(downPayment >= 0) || downPayment >= homePrice || !(propertyTaxPct >= 0) || !(insuranceYear >= 0)) return null;
  const l = loan({ principal: homePrice - downPayment, aprPct, years });
  if (!l) return null;
  const taxMonthly = cents(homePrice * propertyTaxPct / 100 / 12);
  const insMonthly = cents(insuranceYear / 12);
  return {
    loanAmount: cents(homePrice - downPayment), downPct: cents(downPayment / homePrice * 100),
    principalInterest: l.monthly, propertyTax: taxMonthly, insurance: insMonthly,
    monthlyTotal: cents(l.monthly + taxMonthly + insMonthly), totalInterest: l.totalInterest,
  };
}

/** 시급 ↔ 연봉(세전). 주당 근무시간·연간 근무 주수를 바꿀 수 있다. */
export function payFromHourly({ hourly, hoursPerWeek = 40, weeksPerYear = 52 }) {
  hourly = num(hourly); hoursPerWeek = num(hoursPerWeek); weeksPerYear = num(weeksPerYear);
  if (!(hourly >= 0) || !(hoursPerWeek > 0 && hoursPerWeek <= 168) || !(weeksPerYear > 0 && weeksPerYear <= 53)) return null;
  const yearly = hourly * hoursPerWeek * weeksPerYear;
  return { hourly: cents(hourly), weekly: cents(hourly * hoursPerWeek), biweekly: cents(hourly * hoursPerWeek * 2), monthly: cents(yearly / 12), yearly: cents(yearly) };
}
export function payFromYearly({ yearly, hoursPerWeek = 40, weeksPerYear = 52 }) {
  yearly = num(yearly); hoursPerWeek = num(hoursPerWeek); weeksPerYear = num(weeksPerYear);
  if (!(yearly >= 0) || !(hoursPerWeek > 0 && hoursPerWeek <= 168) || !(weeksPerYear > 0 && weeksPerYear <= 53)) return null;
  return payFromHourly({ hourly: yearly / (hoursPerWeek * weeksPerYear), hoursPerWeek, weeksPerYear });
}

/** 단위 변환 */
export const UNITS = {
  length: { label: 'Length', units: { mi: ['miles', 1609.344], km: ['kilometers', 1000], ft: ['feet', 0.3048], m: ['meters', 1], in: ['inches', 0.0254], cm: ['centimeters', 0.01], yd: ['yards', 0.9144] }, defaults: ['mi', 'km'] },
  weight: { label: 'Weight', units: { lb: ['pounds', 0.45359237], kg: ['kilograms', 1], oz: ['ounces', 0.028349523125], g: ['grams', 0.001] }, defaults: ['lb', 'kg'] },
  volume: { label: 'Volume', units: { gal: ['gallons (U.S.)', 3.785411784], L: ['liters', 1], qt: ['quarts (U.S.)', 0.946352946], cup: ['cups (U.S.)', 0.2365882365], floz: ['fluid ounces (U.S.)', 0.0295735295625], mL: ['milliliters', 0.001] }, defaults: ['gal', 'L'] },
  temperature: { label: 'Temperature', units: { F: ['°F', 0], C: ['°C', 0] }, defaults: ['F', 'C'] },
};
export function convert({ category, value, from, to }) {
  value = num(value);
  const cat = UNITS[category];
  if (!cat || !Number.isFinite(value) || !(from in cat.units) || !(to in cat.units)) return null;
  if (category === 'temperature') {
    const c = from === 'F' ? (value - 32) * 5 / 9 : value;
    return to === 'F' ? c * 9 / 5 + 32 : c;
  }
  return value * cat.units[from][1] / cat.units[to][1];
}

/** 저축 불리기: 처음 금액 + 매달 넣는 돈, 연이율(APY가 아닌 명목 연이율, 월복리), 기간 */
export function savings({ initial = 0, monthly = 0, aprPct, years }) {
  initial = num(initial); monthly = num(monthly); aprPct = num(aprPct); years = num(years);
  if (!(initial >= 0) || !(monthly >= 0) || !(aprPct >= 0) || !(years > 0) || !(initial > 0 || monthly > 0)) return null;
  const n = Math.round(years * 12), r = aprPct / 1200;
  const growth = Math.pow(1 + r, n);
  const fv = r === 0 ? initial + monthly * n : initial * growth + monthly * (growth - 1) / r;
  const contributed = initial + monthly * n;
  return { future: cents(fv), contributed: cents(contributed), interest: cents(fv - contributed) };
}
