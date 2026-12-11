/* Pengiraan untuk Malaysia (fungsi tulen). Sumber: KWSP, LHDN, Akta Kerja 1955. */
export const RULES = {
  employee: 0.11, employerLow: 0.13, employerHigh: 0.12, employerThreshold: 5000,
  brackets: [[5000, 0], [20000, 0.01], [35000, 0.03], [50000, 0.06], [70000, 0.11], [100000, 0.19], [400000, 0.25], [600000, 0.26], [2000000, 0.28], [Infinity, 0.30]],
  sst: [5, 8, 10],
};
const r2 = (x) => Math.round(x * 100) / 100;

/* Unjuran simpanan KWSP: caruman bulanan (pekerja 11% + majikan 13%/12%), dividen tahunan dikompaun bulanan (anggaran) */
export function kwsp({ wage, age, targetAge, balance = 0, dividendPct }) {
  const w = Number(wage), a = Number(age), t = Number(targetAge), b = Number(balance), d = Number(dividendPct);
  if (![w, a, t, b, d].every(Number.isFinite) || w <= 0 || b < 0 || d < 0 || d > 20 || !Number.isInteger(a) || a < 15 || a >= t || ![55, 60].includes(t)) return null;
  const employer = w <= RULES.employerThreshold ? RULES.employerLow : RULES.employerHigh;
  const monthlyIn = w * (RULES.employee + employer);
  const n = (t - a) * 12, i = d / 100 / 12;
  const fv = i === 0 ? b + monthlyIn * n : b * Math.pow(1 + i, n) + monthlyIn * (Math.pow(1 + i, n) - 1) / i;
  const contributed = b + monthlyIn * n;
  return { monthlyIn: r2(monthlyIn), employeePart: r2(w * RULES.employee), employerPart: r2(w * employer), months: n, total: r2(fv), contributed: r2(contributed), growth: r2(fv - contributed) };
}

export function cukai({ income }) {
  const x = Number(income);
  if (!Number.isFinite(x) || x < 0 || x > 1e10) return null;
  let prev = 0, tax = 0; const parts = [];
  for (const [cap, rate] of RULES.brackets) {
    const slice = Math.max(0, Math.min(x, cap) - prev); if (slice > 0 && rate > 0) { tax += slice * rate; parts.push({ rate, slice: r2(slice) }); } prev = cap;
    if (x <= cap) break;
  }
  return { tax: r2(tax), average: x ? Math.round(tax / x * 10000) / 100 : 0, parts };
}

/* Kerja lebih masa: kadar sejam = gaji bulanan ÷ 26 ÷ 8; hari biasa 1.5×, hari rehat 2×, cuti umum 3× */
export function overtime({ monthly, normal = 0, rest = 0, holiday = 0 }) {
  const m = Number(monthly), a = Number(normal), b = Number(rest), c = Number(holiday);
  if (![m, a, b, c].every(Number.isFinite) || m <= 0 || a < 0 || b < 0 || c < 0) return null;
  const hourly = m / 26 / 8;
  const parts = { normal: hourly * 1.5 * a, rest: hourly * 2 * b, holiday: hourly * 3 * c };
  return { hourly: r2(hourly), normal: r2(parts.normal), rest: r2(parts.rest), holiday: r2(parts.holiday), total: r2(parts.normal + parts.rest + parts.holiday) };
}

export function sst({ amount, ratePct = 8, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.sst.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

export function pinjaman({ price, down = 0, aprPct, years }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 30 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
