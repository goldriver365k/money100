/* حسابات للمملكة العربية السعودية (دوال نقية). المصادر: نظام العمل (المادتان 84 و85)، هيئة الزكاة والضريبة والجمارك (ضريبة القيمة المضافة 15%). */
export const RULES = { vat: [0, 15], otPremium: 1.5, monthDays: 30, dayHours: 8, zakatRate: 2.5 };
const r2 = (x) => Math.round(x * 100) / 100;

/* مكافأة نهاية الخدمة: نصف شهر عن كل سنة من أول خمس سنوات، وشهر عن كل سنة بعدها؛ في حالة الاستقالة تُخفَّض حسب مدة الخدمة */
export function endOfService({ wage, years, months = 0, resign = false }) {
  const w = Number(wage), y = Number(years), mo = Number(months);
  if (![w, y, mo].every(Number.isFinite) || w <= 0 || !Number.isInteger(y) || y < 0 || !Number.isInteger(mo) || mo < 0 || mo > 11 || y > 60) return null;
  const t = y + mo / 12;
  const full = w * (0.5 * Math.min(t, 5) + Math.max(0, t - 5));
  let share = 1;
  if (resign) share = t < 2 ? 0 : t < 5 ? 1 / 3 : t < 10 ? 2 / 3 : 1;
  return { full: r2(full), share, amount: r2(full * share) };
}

export function zakat({ wealth, nisab }) {
  const a = Number(wealth), n = Number(nisab);
  if (![a, n].every(Number.isFinite) || a < 0 || n <= 0) return null;
  if (a < n) return { due: false, zakat: 0 };
  return { due: true, zakat: r2(a * RULES.zakatRate / 100) };
}

/* العمل الإضافي: أجر الساعة = الأجر الشهري ÷ 30 ÷ 8؛ الساعة الإضافية = أجر الساعة × 1.5 */
export function overtime({ monthly, hours }) {
  const m = Number(monthly), h = Number(hours);
  if (![m, h].every(Number.isFinite) || m <= 0 || h < 0) return null;
  const hourly = m / RULES.monthDays / RULES.dayHours;
  return { hourly: r2(hourly), rate: r2(hourly * RULES.otPremium), total: r2(hourly * RULES.otPremium * h) };
}

export function vat({ amount, ratePct = 15, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.vat.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

/* تمويل عقاري بنسبة ربح سنوية ثابتة (تقريبي) */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 30 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalProfit: r2(m * n - amount) };
}
