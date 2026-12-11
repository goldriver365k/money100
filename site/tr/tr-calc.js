/* Türkiye hesapları (saf fonksiyonlar). Kaynaklar: Hazine ve Maliye Bakanlığı (kıdem tazminatı tavanı), GİB (gelir vergisi), 4857 sayılı İş Kanunu. */
export const RULES = {
  severanceCeiling: 73729.87, // 1 Temmuz – 31 Aralık 2026
  stampRate: 0.00759,
  brackets: [[190000, 0.15], [400000, 0.20], [1000000, 0.27], [5300000, 0.35], [Infinity, 0.40]],
  kdv: [1, 10, 20],
  otMonthHours: 225,
};
const r2 = (x) => Math.round(x * 100) / 100;

/* Kıdem tazminatı: her tam yıl için 30 günlük brüt ücret (tavanla sınırlı); kıst hesabı; damga vergisi %0,759 */
export function kidem({ monthly, years, months = 0 }) {
  const m = Number(monthly), y = Number(years), mo = Number(months);
  if (![m, y, mo].every(Number.isFinite) || m <= 0 || !Number.isInteger(y) || y < 0 || !Number.isInteger(mo) || mo < 0 || mo > 11 || y > 60) return null;
  if (y < 1) return { eligible: false };
  const base = Math.min(m, RULES.severanceCeiling);
  const gross = base * (y + mo / 12), stamp = gross * RULES.stampRate;
  return { eligible: true, base: r2(base), capped: m > RULES.severanceCeiling, gross: r2(gross), stamp: r2(stamp), net: r2(gross - stamp) };
}

/* Fazla çalışma: saatlik ücret = aylık ÷ 225; %50 zamlı (1,5×) */
export function fazlaMesai({ monthly, hours }) {
  const m = Number(monthly), h = Number(hours);
  if (![m, h].every(Number.isFinite) || m <= 0 || h < 0) return null;
  const hourly = m / RULES.otMonthHours;
  return { hourly: r2(hourly), total: r2(hourly * 1.5 * h) };
}

/* Gelir vergisi (yıllık matrah üzerinden dilimli) */
export function gelirVergisi({ annual }) {
  const x = Number(annual);
  if (!Number.isFinite(x) || x < 0 || x > 1e11) return null;
  let prev = 0, tax = 0; const parts = [];
  for (const [cap, rate] of RULES.brackets) {
    const slice = Math.max(0, Math.min(x, cap) - prev); if (slice > 0) { tax += slice * rate; parts.push({ rate, slice: r2(slice) }); } prev = cap;
    if (x <= cap) break;
  }
  return { tax: r2(tax), average: x ? Math.round(tax / x * 10000) / 100 : 0, parts };
}

export function kdv({ amount, ratePct = 20, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.kdv.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

export function konutKredisi({ price, down = 0, monthlyRatePct, months }) {
  const p = Number(price), d = Number(down), r = Number(monthlyRatePct), n = Number(months);
  if (![p, d, r, n].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 10 || !Number.isInteger(n) || n <= 0 || n > 240) return null;
  const amount = p - d, i = r / 100;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
