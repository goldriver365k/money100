/* Calcoli per l'Italia (funzioni pure). Fonti: INPS (circolare n. 28/2026), Legge di Bilancio 2026, art. 2120 c.c. */
export const RULES = {
  vecchiaiaContrib: 20,
  irpef: [[28000, 0.23], [50000, 0.33], [Infinity, 0.43]],
  iva: [4, 5, 10, 22],
};
const r2 = (x) => Math.round(x * 100) / 100;

/* Età richiesta per la pensione di vecchiaia nell'anno `y` (in mesi) */
export function vecchiaiaMonths(y) { return y <= 2026 ? 804 : y === 2027 ? 805 : 807; }

export function pensioneVecchiaia({ year, month }) {
  const by = Number(year), bm = Number(month);
  if (!Number.isInteger(by) || !Number.isInteger(bm) || bm < 1 || bm > 12 || by < 1930 || by > 2010) return null;
  const birth = by * 12 + (bm - 1);
  for (let y = by + 60; y <= by + 80; y++) {
    const at = birth + vecchiaiaMonths(y);
    if (Math.floor(at / 12) === y) return build(at, y);
  }
  const at = birth + vecchiaiaMonths(2028); return build(at, Math.floor(at / 12));
  function build(at, y) { const mo = vecchiaiaMonths(y); return { reqYears: Math.floor(mo / 12), reqMonths: mo % 12, year: Math.floor(at / 12), month: (at % 12) + 1, beyond2028: y > 2028 }; }
}

export function irpef({ income }) {
  const x = Number(income);
  if (!Number.isFinite(x) || x < 0 || x > 1e9) return null;
  let prev = 0, tax = 0; const parts = [];
  for (const [cap, rate] of RULES.irpef) {
    const slice = Math.max(0, Math.min(x, cap) - prev); tax += slice * rate; parts.push({ rate, slice: r2(slice) }); prev = cap;
    if (x <= cap) break;
  }
  return { tax: r2(tax), average: x ? Math.round(tax / x * 10000) / 100 : 0, parts };
}

export function iva({ amount, ratePct = 22, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.iva.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

/* TFR: quota annua = RAL ÷ 13,5 (art. 2120 c.c.); rivalutazione esclusa */
export function tfr({ ral, years, months = 0 }) {
  const g = Number(ral), y = Number(years), m = Number(months);
  if (![g, y, m].every(Number.isFinite) || g <= 0 || y < 0 || m < 0 || m > 11 || y > 60) return null;
  const quota = g / 13.5, tot = quota * (y + m / 12);
  return { quota: r2(quota), total: r2(tot) };
}

export function mutuo({ price, down = 0, tanPct, years }) {
  const p = Number(price), d = Number(down), r = Number(tanPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 30 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
