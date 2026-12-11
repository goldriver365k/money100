/* Versão portuguesa (Portugal continental): módulo de cálculo (2026, euros). Funções puras. */
export const RULES = {
  retirementAgeMonths: 66 * 12 + 9, // idade normal de acesso à pensão de velhice em 2026: 66 anos e 9 meses
  minYears: 15,                     // 15 anos civis com registo de remunerações
  maxAgeMonths: 70 * 12,            // o adiamento conta até aos 70 anos
  smn: 920,                         // salário mínimo nacional 2026 (14 meses)
  smnYear: 12880,
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** Bonificação mensal pelo adiamento da reforma, segundo os anos de descontos. */
export function bonusPerMonth(years) {
  if (years >= 40) return 0.01;
  if (years >= 35) return 0.0065;
  if (years >= 25) return 0.005;
  if (years >= 15) return 0.0033;
  return 0;
}

/** Idade normal de acesso (2026): 66 anos e 9 meses; mínimo 15 anos civis de descontos. */
export function retirementAge({ years }) {
  const y = num(years);
  if (!Number.isFinite(y) || y < 0 || y > 60 || !Number.isInteger(y)) return null;
  return { ageYears: 66, ageMonths: 9, meetsMinimum: y >= RULES.minYears, maxDelayMonths: RULES.maxAgeMonths - RULES.retirementAgeMonths };
}

/** Pensão com adiamento: bónus mensal conforme os anos de descontos, até aos 70 anos. */
export function delayedPension({ monthly, years, delayMonths }) {
  const p = num(monthly), y = num(years), d = num(delayMonths);
  if (![p, y, d].every(Number.isFinite) || p <= 0 || y < 0 || y > 60 || !Number.isInteger(y) || !Number.isInteger(d) || d < 0 || d > RULES.maxAgeMonths - RULES.retirementAgeMonths) return null;
  const rate = bonusPerMonth(y);
  if (rate === 0) return { rate: 0, noBonus: true, monthly: Math.round(p * 100) / 100, extraMonthly: 0, yearly14: Math.round(p * 14 * 100) / 100, factor: 1 };
  const factor = 1 + rate * d;
  const m = p * factor;
  return { rate, noBonus: false, factor, monthly: Math.round(m * 100) / 100, extraMonthly: Math.round((m - p) * 100) / 100, yearly14: Math.round(m * 14 * 100) / 100 };
}

/** Salário bruto anual ↔ mensal (14 pagamentos por ano é o habitual; 12 se houver duodécimos). */
export function salary({ mode, amount, payments = 14 }) {
  const a = num(amount), n = num(payments);
  if (!Number.isFinite(a) || a <= 0 || ![12, 14].includes(n)) return null;
  const yearly = mode === 'monthly' ? a * n : a;
  const c = (x) => Math.round(x * 100) / 100;
  return { yearly: c(yearly), monthly: c(yearly / n), perMonth12: c(yearly / 12), belowSmn: yearly < RULES.smnYear - 1e-9 };
}

/** IVA (Continente): 23 %, 13 % ou 6 %. */
export function vat({ amount, ratePct = 23, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![6, 13, 23].includes(r)) return null;
  const c = (x) => Math.round(x * 100) / 100;
  if (mode === 'add') { const tax = c(a * r / 100); return { net: a, tax, gross: c(a + tax) }; }
  const net = c(a / (1 + r / 100)); return { net, tax: c(a - net), gross: a };
}

/** Crédito habitação com prestação constante. */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m * 100) / 100, months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}
