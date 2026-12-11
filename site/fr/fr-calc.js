/* Version française : module de calcul (2026, euros). Fonctions pures. */
export const RULES = {
  decotePerQuarter: 0.00625, // décote : 0,625 % par trimestre manquant, 20 trimestres au maximum
  maxDecoteQuarters: 20,
  surcotePerQuarter: 0.0125, // surcote : 1,25 % par trimestre supplémentaire
  hoursPerMonth35: 35 * 52 / 12,
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);
const c2 = (x) => Math.round(x * 100) / 100;

/** Décote (trimestres manquants, max 20) ou surcote (trimestres au-delà de l'âge légal et de la durée requise) sur une pension de base à taux plein. */
export function surcoteDecote({ monthly, mode, quarters }) {
  const p = num(monthly), q = num(quarters);
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(q) || !Number.isInteger(q) || q < 0 || q > 40 || !['decote', 'surcote'].includes(mode)) return null;
  if (mode === 'decote') {
    if (q > RULES.maxDecoteQuarters) return null;
    const pct = q * RULES.decotePerQuarter;
    return { pct, monthly: c2(p * (1 - pct)), diff: c2(-p * pct), yearly: c2(p * (1 - pct) * 12) };
  }
  const pct = q * RULES.surcotePerQuarter;
  return { pct, monthly: c2(p * (1 + pct)), diff: c2(p * pct), yearly: c2(p * (1 + pct) * 12) };
}

/** Salaire horaire ↔ mensuel (35 h par semaine ou autre durée : heures × 52 ÷ 12). */
export function wage({ mode, amount, hoursPerWeek = 35 }) {
  const a = num(amount), h = num(hoursPerWeek);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(h) || h <= 0 || h > 60) return null;
  const hm = h * 52 / 12;
  const monthly = mode === 'hourly' ? a * hm : a;
  return { monthly: c2(monthly), hourly: c2(monthly / hm), hoursMonth: c2(hm), yearly: c2(monthly * 12) };
}

/** TVA : 20 %, 10 %, 5,5 % ou 2,1 %. */
export function vat({ amount, ratePct = 20, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![2.1, 5.5, 10, 20].includes(r)) return null;
  if (mode === 'add') { const tax = c2(a * r / 100); return { net: a, tax, gross: c2(a + tax) }; }
  const net = c2(a / (1 + r / 100)); return { net, tax: c2(a - net), gross: a };
}

/** Prêt immobilier à mensualité constante. */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: c2(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}

/** Épargne avec intérêts composés mensuels. */
export function savings({ initial = 0, monthly = 0, aprPct, years }) {
  const s = num(initial), m = num(monthly), r = num(aprPct), y = num(years);
  if (![s, m, r, y].every(Number.isFinite) || s < 0 || m < 0 || (s === 0 && m === 0) || r < 0 || r > 50 || y <= 0 || y > 80) return null;
  const n = Math.round(y * 12), i = r / 100 / 12, g = Math.pow(1 + i, n);
  const future = s * g + (i === 0 ? m * n : m * (g - 1) / i), put = s + m * n;
  return { future: Math.round(future), contributed: Math.round(put), interest: Math.round(future - put) };
}
