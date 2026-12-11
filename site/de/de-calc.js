/* Deutsche Version: Rechenmodul (Stand 2026, Euro). Reine Funktionen, getrennt von der Anzeige. */
export const RULES = {
  rentenwert: 42.52,        // aktueller Rentenwert ab 1.7.2026 (€ je Entgeltpunkt)
  earlyPerMonth: 0.003,     // Abschlag 0,3 % je Monat
  latePerMonth: 0.005,      // Zuschlag 0,5 % je Monat
  minWage: 13.9,            // gesetzlicher Mindestlohn 2026
  miniJob: 603,             // Minijob-Grenze 2026
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** Regelaltersgrenze in Monaten nach Geburtsjahr (SGB VI § 235): bis 1946: 65; 1947–1958: +1 Monat je Jahrgang; 1959–1963: +2 Monate je Jahrgang; ab 1964: 67. */
export function regularAgeMonths(birthYear) {
  const y = num(birthYear);
  if (!Number.isInteger(y) || y < 1900 || y > 2100) return null;
  if (y <= 1946) return 65 * 12;
  if (y <= 1958) return 65 * 12 + (y - 1946);
  if (y <= 1963) return 65 * 12 + 12 + (y - 1958) * 2;
  return 67 * 12;
}

/** Altersrente: Entgeltpunkte × Zugangsfaktor × aktueller Rentenwert (brutto, vor Kranken-/Pflegeversicherung und Steuer). */
export function pension({ points, birthYear, startAge = 67 }) {
  const p = num(points), a = num(startAge), reg = regularAgeMonths(birthYear);
  if (!Number.isFinite(p) || p <= 0 || p > 100 || reg === null || !Number.isInteger(a) || a < 63 || a > 70) return null;
  const diff = a * 12 - reg;
  const factor = diff < 0 ? 1 + RULES.earlyPerMonth * diff : 1 + RULES.latePerMonth * diff;
  const base = p * RULES.rentenwert;
  return { regYears: Math.floor(reg / 12), regMonths: reg % 12, factor, base: Math.round(base * 100) / 100, monthly: Math.round(base * factor * 100) / 100 };
}

/** Stundenlohn ↔ Monatsgehalt (Monat = Wochenstunden × 52 ÷ 12). */
export function wageConvert({ mode, amount, hoursPerWeek = 40 }) {
  const a = num(amount), h = num(hoursPerWeek);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(h) || h <= 0 || h > 80) return null;
  const hoursMonth = h * 52 / 12;
  const monthly = mode === 'hourly' ? a * hoursMonth : a, hourly = mode === 'hourly' ? a : a / hoursMonth;
  return { monthly: Math.round(monthly * 100) / 100, hourly: Math.round(hourly * 100) / 100, hoursMonth: Math.round(hoursMonth * 100) / 100, belowMin: hourly < RULES.minWage - 1e-9, miniJobHours: Math.round(RULES.miniJob / (mode === 'hourly' ? a : hourly) * 10) / 10 };
}

/** Mehrwertsteuer: 19 % / 7 %. */
export function vat({ amount, ratePct = 19, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![7, 19].includes(r)) return null;
  const c = (x) => Math.round(x * 100) / 100;
  if (mode === 'add') { const tax = c(a * r / 100); return { net: a, tax, gross: c(a + tax) }; }
  const net = c(a / (1 + r / 100)); return { net, tax: c(a - net), gross: a };
}

/** Annuitätendarlehen: gleichbleibende Monatsrate. */
export function loan({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m * 100) / 100, months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}

/** Sparplan mit monatlicher Verzinsung. */
export function savings({ initial = 0, monthly = 0, aprPct, years }) {
  const s = num(initial), m = num(monthly), r = num(aprPct), y = num(years);
  if (![s, m, r, y].every(Number.isFinite) || s < 0 || m < 0 || (s === 0 && m === 0) || r < 0 || r > 50 || y <= 0 || y > 80) return null;
  const n = Math.round(y * 12), i = r / 100 / 12;
  const g = Math.pow(1 + i, n);
  const future = s * g + (i === 0 ? m * n : m * (g - 1) / i);
  const put = s + m * n;
  return { future: Math.round(future), contributed: Math.round(put), interest: Math.round(future - put) };
}
