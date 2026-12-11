/* Mga kalkulasyon para sa Pilipinas (purong function). Sanggunian: RA 9994, RA 11199 (SSS), TRAIN Law (RA 10963), Labor Code Art. 302. */
export const RULES = {
  vat: 12, seniorDiscount: 20,
  sssRate: 15, sssEmployee: 5, sssMin: 5000, sssMax: 35000,
  brackets: [[250000, 0, 0], [400000, 0.15, 0], [800000, 0.20, 22500], [2000000, 0.25, 102500], [8000000, 0.30, 402500], [Infinity, 0.35, 2202500]],
  retirementDays: 22.5, workDays: 26,
};
const r2 = (x) => Math.round(x * 100) / 100;

/* Diskuwento ng senior: alisin muna ang 12% VAT sa presyo, saka ibawas ang 20% */
export function senior({ price, vatable = true }) {
  const p = Number(price);
  if (!Number.isFinite(p) || p <= 0) return null;
  const net = vatable ? p / (1 + RULES.vat / 100) : p;
  const discount = net * RULES.seniorDiscount / 100;
  const pay = net - discount;
  return { net: r2(net), vatRemoved: r2(p - net), discount: r2(discount), pay: r2(pay), saved: r2(p - pay) };
}

export function sss({ salary }) {
  const s = Number(salary);
  if (!Number.isFinite(s) || s <= 0) return null;
  const msc = Math.min(RULES.sssMax, Math.max(RULES.sssMin, Math.round(s / 500) * 500));
  const total = msc * RULES.sssRate / 100, employee = msc * RULES.sssEmployee / 100;
  return { msc, employee: r2(employee), employer: r2(total - employee), total: r2(total) };
}

export function incomeTax({ annual }) {
  const x = Number(annual);
  if (!Number.isFinite(x) || x < 0 || x > 1e11) return null;
  const b = RULES.brackets.find(([cap]) => x <= cap);
  const prevCap = RULES.brackets[RULES.brackets.indexOf(b) - 1]?.[0] ?? 0;
  const tax = b[1] === 0 ? 0 : b[2] + (x - prevCap) * b[1];
  return { tax: r2(tax), rate: b[1], average: x ? Math.round(tax / x * 10000) / 100 : 0, monthly: r2(tax / 12) };
}

/* Retirement pay (RA 7641): 22.5 araw bawat taon ng serbisyo; daily rate = buwanang sahod ÷ 26 */
export function retirementPay({ monthly, years, months = 0, age }) {
  const m = Number(monthly), y = Number(years), mo = Number(months), a = Number(age);
  if (![m, y, mo, a].every(Number.isFinite) || m <= 0 || !Number.isInteger(y) || y < 0 || !Number.isInteger(mo) || mo < 0 || mo > 11 || y > 60 || a < 15 || a > 100) return null;
  const counted = y + (mo >= 6 ? 1 : 0);
  if (a < 60 || y < 5) return { eligible: false, ageShort: Math.max(0, 60 - a), yearsShort: Math.max(0, 5 - y) };
  const daily = m / RULES.workDays;
  return { eligible: true, daily: r2(daily), counted, pay: r2(daily * RULES.retirementDays * counted) };
}

export function homeLoan({ price, down = 0, aprPct, years }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 40 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
