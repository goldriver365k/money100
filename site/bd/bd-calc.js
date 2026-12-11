/* বাংলাদেশের জন্য হিসাব (বিশুদ্ধ ফাংশন)। সূত্র: এনবিআর (ভ্যাট ১৫%), শ্রম আইন ২০০৬ (সাধারণ বিবরণ, যাচাই করুন)। */
export const RULES = { vat: [5, 7.5, 10, 15], otDivisor: 208, gratuityDays: 30, gratuityMinYears: 5 };
const r2 = (x) => Math.round(x * 100) / 100;

/* গ্র্যাচুইটি: প্রতি পূর্ণ বছরের জন্য ৩০ দিনের মজুরি; ৬ মাসের বেশি হলে এক বছর ধরা হয় */
export function gratuity({ monthly, years, months = 0 }) {
  const m = Number(monthly), y = Number(years), mo = Number(months);
  if (![m, y, mo].every(Number.isFinite) || m <= 0 || !Number.isInteger(y) || y < 0 || !Number.isInteger(mo) || mo < 0 || mo > 11 || y > 60) return null;
  const counted = y + (mo > 6 ? 1 : 0);
  if (y < RULES.gratuityMinYears) return { eligible: false, yearsShort: RULES.gratuityMinYears - y };
  return { eligible: true, counted, amount: r2(m * counted) };
}

/* ঋণের/এফডিআর: বার্ষিক চক্রবৃদ্ধি */
export function fdr({ principal, ratePct, years, compound = true }) {
  const p = Number(principal), r = Number(ratePct), y = Number(years);
  if (![p, r, y].every(Number.isFinite) || p <= 0 || r < 0 || r > 50 || y <= 0 || y > 50) return null;
  const total = compound ? p * Math.pow(1 + r / 100, y) : p * (1 + r / 100 * y);
  return { total: r2(total), interest: r2(total - p), yearly: r2(p * r / 100) };
}

/* ওভারটাইম: ঘণ্টার মজুরি = মাসিক মজুরি ÷ ২০৮; দ্বিগুণ হার */
export function overtime({ monthly, hours }) {
  const m = Number(monthly), h = Number(hours);
  if (![m, h].every(Number.isFinite) || m <= 0 || h < 0) return null;
  const hourly = m / RULES.otDivisor;
  return { hourly: r2(hourly), total: r2(hourly * 2 * h) };
}

export function vat({ amount, ratePct = 15, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.vat.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

export function emi({ price, down = 0, aprPct, years }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 40 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
