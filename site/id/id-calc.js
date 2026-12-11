/* Versi bahasa Indonesia: modul perhitungan (2026, rupiah). Fungsi murni, terpisah dari tampilan. */
export const RULES = { overtimeDivisor: 173, vatEffective: 11, vatLuxury: 12 };
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** Usia pensiun Jaminan Pensiun (BPJS Ketenagakerjaan): 56 tahun (2015), naik 1 tahun tiap 3 tahun (57 th. 2019, 58 th. 2022, 59 th. 2025, 60 th. 2028 ...) sampai 65 tahun. */
export function retirementAge({ year }) {
  const y = num(year);
  if (!Number.isInteger(y) || y < 2015 || y > 2070) return null;
  const age = Math.min(65, 56 + Math.floor(Math.max(y - 2016, 0) / 3));
  return { age, nextYear: age >= 65 ? null : 2016 + (age - 56 + 1) * 3 };
}

/** Upah lembur hari kerja (PP 35/2021): upah per jam = upah sebulan ÷ 173. Jam lembur pertama 1,5×, jam berikutnya 2×. Maks. 4 jam per hari. */
export function overtime({ monthly, hoursPerDay, days }) {
  const m = num(monthly), h = num(hoursPerDay), d = num(days);
  if (![m, h, d].every(Number.isFinite) || m <= 0 || h <= 0 || h > 4 || d <= 0 || d > 31) return null;
  const rate = m / RULES.overtimeDivisor;
  const first = Math.min(h, 1), rest = Math.max(h - 1, 0);
  const perDay = rate * (first * 1.5 + rest * 2);
  return { hourly: Math.round(rate), perDay: Math.round(perDay), total: Math.round(perDay * d) };
}

/** PPN: tarif efektif 11 % (barang/jasa umum), 12 % (barang mewah). */
export function vat({ amount, ratePct = 11, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![11, 12].includes(r)) return null;
  const c = (x) => Math.round(x);
  if (mode === 'add') { const tax = c(a * r / 100); return { net: a, tax, gross: a + tax }; }
  const net = c(a / (1 + r / 100)); return { net, tax: a - net, gross: a };
}

/** KPR: cicilan tetap bulanan (anuitas). */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 50 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}

/** Tabungan dengan bunga majemuk bulanan. */
export function savings({ initial = 0, monthly = 0, aprPct, years }) {
  const s = num(initial), m = num(monthly), r = num(aprPct), y = num(years);
  if (![s, m, r, y].every(Number.isFinite) || s < 0 || m < 0 || (s === 0 && m === 0) || r < 0 || r > 50 || y <= 0 || y > 80) return null;
  const n = Math.round(y * 12), i = r / 100 / 12, g = Math.pow(1 + i, n);
  const future = s * g + (i === 0 ? m * n : m * (g - 1) / i), put = s + m * n;
  return { future: Math.round(future), contributed: Math.round(put), interest: Math.round(future - put) };
}
