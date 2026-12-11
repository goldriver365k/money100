/* Versión española: módulo de cálculo (2026, euros). Funciones puras, separadas de la pantalla. */
export const RULES = {
  smiMonthly14: 1221,       // SMI 2026: 1.221 € al mes en 14 pagas (RD 126/2026)
  smiYear: 17094,
  maxPension: 3359.6,       // pensión máxima 2026, 14 pagas
  delayPerYear: 0.04,       // +4 % por año completo de demora
  minYearsContrib: 15,
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** Edad ordinaria de jubilación en 2026: 65 años con 38 años y 3 meses cotizados o más; si no, 66 años y 10 meses. Se exigen 15 años cotizados. */
export function retirementAge({ years, months = 0 }) {
  const y = num(years), m = num(months);
  if (![y, m].every(Number.isFinite) || y < 0 || y > 60 || m < 0 || m > 11 || !Number.isInteger(y) || !Number.isInteger(m)) return null;
  const total = y * 12 + m;
  const full = total >= 38 * 12 + 3;
  return { ageYears: full ? 65 : 66, ageMonths: full ? 0 : 10, full, meetsMinimum: total >= RULES.minYearsContrib * 12, monthsToFull: full ? 0 : 38 * 12 + 3 - total };
}

/** Jubilación demorada: +4 % por cada año completo trabajado después de la edad ordinaria. */
export function delayedPension({ monthly, years }) {
  const p = num(monthly), y = num(years);
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(y) || y < 0 || y > 10 || !Number.isInteger(y)) return null;
  const factor = 1 + RULES.delayPerYear * y;
  const raw = p * factor;
  const capped = Math.min(raw, RULES.maxPension);
  return { factor, monthly: Math.round(capped * 100) / 100, yearly14: Math.round(capped * 14 * 100) / 100, extraMonthly: Math.round((capped - p) * 100) / 100, capped: raw > RULES.maxPension };
}

/** Salario bruto anual ↔ mensual (12 o 14 pagas), comparado con el SMI (17.094 € al año). */
export function salary({ mode, amount, payments = 14 }) {
  const a = num(amount), n = num(payments);
  if (!Number.isFinite(a) || a <= 0 || ![12, 14].includes(n)) return null;
  const yearly = mode === 'monthly' ? a * n : a;
  const monthly = yearly / n;
  const c = (x) => Math.round(x * 100) / 100;
  return { yearly: c(yearly), monthly: c(monthly), perMonth12: c(yearly / 12), belowSmi: yearly < RULES.smiYear - 1e-9 };
}

/** IVA: 21 %, 10 % o 4 %. */
export function vat({ amount, ratePct = 21, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![4, 10, 21].includes(r)) return null;
  const c = (x) => Math.round(x * 100) / 100;
  if (mode === 'add') { const tax = c(a * r / 100); return { net: a, tax, gross: c(a + tax) }; }
  const net = c(a / (1 + r / 100)); return { net, tax: c(a - net), gross: a };
}

/** Hipoteca con cuota constante (sistema francés). */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m * 100) / 100, months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}
