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

/* ===== 월급 실수령액 추정 (미국 연방세 + FICA, 2026년 기준) =====
   출처: IRS Rev. Proc. 2025-32(표준공제·세율 구간), SSA 2026 사회보장세 상한 $184,500,
         IRS 추가 메디케어(연 급여 $200,000 초과분 0.9%, 고용주 부담 없음).
   주의: 세대주(hoh) 32% 구간 상단 256,200 은 인접한 공표값(24% 상단 201,750, 35% 시작 256,201)에서 도출한 값. */
export const TAX_YEAR = 2026;
const FED = {
  // [구간 상단, 세율] — 마지막은 상단 없음(Infinity)
  single: { std: 16100, brackets: [[12400, .10], [50400, .12], [105700, .22], [201775, .24], [256225, .32], [640600, .35], [Infinity, .37]] },
  mfj: { std: 32200, brackets: [[24800, .10], [100800, .12], [211400, .22], [403550, .24], [512450, .32], [768700, .35], [Infinity, .37]] },
  hoh: { std: 24150, brackets: [[17700, .10], [67450, .12], [105700, .22], [201750, .24], [256200, .32], [640600, .35], [Infinity, .37]] },
};
export const FILING = { single: 'Single or married filing separately', mfj: 'Married filing jointly', hoh: 'Head of household' };
export const PAY_PERIODS = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
const SS_RATE = 0.062, SS_BASE = 184500, MEDICARE_RATE = 0.0145, ADD_MEDICARE_RATE = 0.009, ADD_MEDICARE_FROM = 200000;

export function federalIncomeTax(taxable, status) {
  const t = FED[status]; if (!t || !(taxable >= 0)) return NaN;
  let tax = 0, lower = 0;
  for (const [top, rate] of t.brackets) {
    if (taxable > lower) tax += (Math.min(taxable, top) - lower) * rate;
    lower = top; if (taxable <= top) break;
  }
  return tax;
}

/**
 * amount: 세전 급여, basis: 'paycheck' | 'year', frequency: weekly|biweekly|semimonthly|monthly,
 * retirement·health: 월급 한 번당 세전 공제 금액(401(k)=연방 소득세만 줄임, 건강보험(Section 125)=소득세·FICA 모두 줄임),
 * statePct: 주·지방 소득세 추정 세율(%) — 세전 공제 후 급여에 적용
 */
export function paycheck({ amount, basis = 'paycheck', frequency = 'biweekly', status = 'single', retirement = 0, health = 0, statePct = 0 }) {
  amount = num(amount); retirement = num(retirement); health = num(health); statePct = num(statePct);
  const n = PAY_PERIODS[frequency];
  if (!n || !FED[status] || !(amount >= 0) || !(retirement >= 0) || !(health >= 0) || !(statePct >= 0 && statePct <= 25)) return null;
  const gross = basis === 'year' ? amount : amount * n;
  const k401 = retirement * n, hlth = health * n;
  if (k401 + hlth > gross) return null;
  const ficaWages = gross - hlth;
  const fedTaxable = Math.max(0, gross - hlth - k401 - FED[status].std);
  const fed = federalIncomeTax(fedTaxable, status);
  const ss = SS_RATE * Math.min(ficaWages, SS_BASE);
  const medicare = MEDICARE_RATE * ficaWages + ADD_MEDICARE_RATE * Math.max(0, ficaWages - ADD_MEDICARE_FROM);
  const state = (gross - hlth - k401) * statePct / 100;
  const net = gross - fed - ss - medicare - state - k401 - hlth;
  const per = (x) => cents(x / n);
  return {
    periods: n, taxYear: TAX_YEAR,
    year: { gross: cents(gross), federal: cents(fed), socialSecurity: cents(ss), medicare: cents(medicare), state: cents(state), retirement: cents(k401), health: cents(hlth), net: cents(net) },
    perPaycheck: { gross: per(gross), federal: per(fed), socialSecurity: per(ss), medicare: per(medicare), state: per(state), retirement: per(k401), health: per(hlth), net: per(net) },
    taxRate: gross > 0 ? cents((fed + ss + medicare + state) / gross * 100) : 0,
    fedTaxable: cents(fedTaxable),
  };
}

/* ───────── 시니어: 사회보장연금 · 메디케어 · RMD ───────── */

/** 사회보장연금 정상 수급 연령(FRA)을 개월로. 1943~2010년생만 (그 이전은 표가 달라 지원하지 않음). SSA 법정 표. */
export function fullRetirementMonths(birthYear) {
  const y = Math.floor(num(birthYear));
  if (!(y >= 1943 && y <= 2010)) return null;
  if (y <= 1954) return 66 * 12;
  if (y >= 1960) return 67 * 12;
  return 66 * 12 + (y - 1954) * 2; // 1955 +2개월 … 1959 +10개월
}

/** 수급 시작 나이(개월)에 따른 지급 비율. 62세 미만·70세 초과는 null.
 *  일찍 받으면 첫 36개월은 월 5/9%, 그 이후는 월 5/12% 감액. 늦추면 월 2/3%(연 8%) 가산, 70세까지. */
export function claimingFactor(fraMonths, claimMonths) {
  if (!(claimMonths >= 62 * 12 && claimMonths <= 70 * 12) || !(fraMonths > 0)) return null;
  const diff = claimMonths - fraMonths;
  if (diff >= 0) return 1 + diff * (2 / 3) / 100;
  const early = -diff;
  return 1 - (Math.min(early, 36) * (5 / 9) + Math.max(early - 36, 0) * (5 / 12)) / 100;
}

/** 정상 수급 연령 기준 월 연금액(PIA)을 넣으면 62~70세 각 나이에 받을 월 금액을 돌려준다. 달러 미만 버림(SSA 방식). */
export function socialSecurity({ birthYear, benefitAtFra }) {
  const fra = fullRetirementMonths(birthYear); benefitAtFra = num(benefitAtFra);
  if (fra === null || !(benefitAtFra > 0)) return null;
  const rows = [];
  for (let age = 62; age <= 70; age++) {
    const f = claimingFactor(fra, age * 12);
    rows.push({ age, factor: f, monthly: Math.floor(benefitAtFra * f + 1e-9) });
  }
  return { fraYears: Math.floor(fra / 12), fraExtraMonths: fra % 12, rows };
}

export const MEDICARE_2026 = { partBPremium: 202.9, partBDeductible: 283, partADeductible: 1736, coinsurance: 0.2 };

/** 메디케어 Part B 연간 본인 부담 추정(표준 보험료). 소득 연동 추가 보험료(IRMAA)는 포함하지 않는다. */
export function medicare({ outpatientSpend = 0 }) {
  const s = num(outpatientSpend);
  if (!(s >= 0)) return null;
  const m = MEDICARE_2026;
  const premiums = cents(m.partBPremium * 12);
  const deductible = cents(Math.min(s, m.partBDeductible));
  const coins = cents(Math.max(s - m.partBDeductible, 0) * m.coinsurance);
  return { monthly: m.partBPremium, premiums, deductible, coinsurance: coins, total: cents(premiums + deductible + coins) };
}

/** IRS Publication 590-B 부록 B 표 III (Uniform Lifetime, 2022년부터). 73세~120세 이상. */
export const UNIFORM_LIFETIME = {
  73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0,
  86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8,
  100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4, 112: 3.3,
  113: 3.1, 114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3, 120: 2.0,
};

/** 필수 최소 인출액(RMD). age 는 올해 도달하는 나이, balance 는 전년 12월 31일 잔액. 73세 미만이면 { required:false }. */
export function rmd({ age, balance }) {
  age = Math.floor(num(age)); balance = num(balance);
  if (!(age >= 1 && age <= 125) || !(balance >= 0)) return null;
  if (age < 73) return { required: false };
  const divisor = UNIFORM_LIFETIME[Math.min(age, 120)];
  return { required: true, divisor, amount: cents(balance / divisor), monthly: cents(balance / divisor / 12) };
}

/* ───────── 급여·세금 추가: 초과근무, 연방 소득세, 자영업세 ───────── */

/** 주 40시간 초과분을 1.5배로 계산(연방 공정근로기준법 FLSA). 주(州) 규칙(예: 캘리포니아 일 8시간 초과)은 반영하지 않는다. */
export function overtime({ hourly, hours, multiplier = 1.5, threshold = 40 }) {
  hourly = num(hourly); hours = num(hours);
  if (!(hourly >= 0) || !(hours >= 0 && hours <= 168)) return null;
  const regularHours = Math.min(hours, threshold), overtimeHours = Math.max(hours - threshold, 0);
  const regularPay = cents(hourly * regularHours), overtimePay = cents(hourly * multiplier * overtimeHours);
  return { regularHours, overtimeHours, overtimeRate: cents(hourly * multiplier), regularPay, overtimePay, total: cents(regularPay + overtimePay) };
}

/** 연 소득(공제 전)에서 표준공제를 뺀 뒤 연방 소득세. 세액공제·기타 공제·다른 세금은 포함하지 않는다. */
export function federalTax({ income, status = 'single' }) {
  income = num(income);
  const t = FED[status]; if (!t || !(income >= 0)) return null;
  const taxable = Math.max(0, income - t.std);
  const tax = federalIncomeTax(taxable, status);
  const marginal = (t.brackets.find(([top]) => taxable <= top) ?? t.brackets[t.brackets.length - 1])[1];
  return { standardDeduction: t.std, taxable: cents(taxable), tax: cents(tax), effectiveRate: income > 0 ? Math.round(tax / income * 10000) / 100 : 0, marginalRate: Math.round(marginal * 100), afterTax: cents(income - tax) };
}

/** 자영업세(Schedule SE): 순이익의 92.35%에 사회보장 12.4%(상한 $184,500, 급여가 있으면 그만큼 상한이 줄어듦) + 메디케어 2.9%. 추가 메디케어세 0.9%는 포함하지 않는다. */
export function selfEmployment({ netProfit, wages = 0 }) {
  netProfit = num(netProfit); wages = num(wages);
  if (!(netProfit >= 0) || !(wages >= 0)) return null;
  const earnings = cents(netProfit * 0.9235);
  if (earnings < 400) return { earnings, socialSecurity: 0, medicare: 0, total: 0, deduction: 0, belowMinimum: true };
  const room = Math.max(0, SS_BASE - wages);
  const ss = cents(0.124 * Math.min(earnings, room)), med = cents(0.029 * earnings);
  const total = cents(ss + med);
  return { earnings, socialSecurity: ss, medicare: med, total, deduction: cents(total / 2), belowMinimum: false };
}
