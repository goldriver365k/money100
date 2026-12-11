/* Расчёты для России (чистые функции). Источники: ФНС (шкала НДФЛ с 2025), НК РФ (НДС 22% с 2026), ТК РФ ст. 152, СФР. */
export const RULES = {
  ndfl: [[2400000, 0.13], [5000000, 0.15], [20000000, 0.18], [50000000, 0.20], [Infinity, 0.22]],
  nds: [0, 10, 22],
};
const r2 = (x) => Math.round(x * 100) / 100;

/* Пенсионный возраст: мужчины 1963+ → 65, женщины 1968+ → 60; 1962 м → 64 (2026), 1967 ж → 59 (2026). Более ранние когорты: переходный период, таблица СФР. */
export function pensionAge({ sex, year }) {
  const y = Number(year);
  if (!['m', 'f'].includes(sex) || !Number.isInteger(y) || y < 1930 || y > 2010) return null;
  const full = sex === 'm' ? 65 : 60, fullFrom = sex === 'm' ? 1963 : 1968;
  if (y >= fullFrom) return { exact: true, age: full, retYear: y + full };
  if (y === fullFrom - 1) return { exact: true, age: full - 1, retYear: y + full - 1 };
  return { exact: false, age: null, retYear: null };
}

export function ndfl({ monthly, months = 12 }) {
  const m = Number(monthly), n = Number(months);
  if (![m, n].every(Number.isFinite) || m <= 0 || n <= 0 || n > 12) return null;
  const income = m * n;
  let prev = 0, tax = 0; const parts = [];
  for (const [cap, rate] of RULES.ndfl) {
    const slice = Math.max(0, Math.min(income, cap) - prev); tax += slice * rate; if (slice > 0) parts.push({ rate, slice: r2(slice) }); prev = cap;
    if (income <= cap) break;
  }
  return { income: r2(income), tax: r2(tax), net: r2(income - tax), average: Math.round(tax / income * 10000) / 100 };
}

export function nds({ amount, ratePct = 22, mode = 'add' }) {
  const a = Number(amount), r = Number(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.nds.includes(r)) return null;
  if (mode === 'add') { const tax = r2(a * r / 100); return { net: a, tax, gross: r2(a + tax) }; }
  const net = r2(a / (1 + r / 100)); return { net, tax: r2(a - net), gross: a };
}

/* Сверхурочные (ТК РФ ст. 152): первые 2 часа — не менее 1,5×, далее — не менее 2×. Почасовая ставка = оклад ÷ часы в месяце. */
export function overtime({ monthly, monthHours, hours }) {
  const m = Number(monthly), mh = Number(monthHours), h = Number(hours);
  if (![m, mh, h].every(Number.isFinite) || m <= 0 || mh <= 0 || mh > 300 || h < 0) return null;
  const hourly = m / mh, first = Math.min(h, 2), rest = Math.max(0, h - 2);
  const pay = hourly * 1.5 * first + hourly * 2 * rest;
  return { hourly: r2(hourly), first: r2(hourly * 1.5 * first), rest: r2(hourly * 2 * rest), total: r2(pay) };
}

export function ipoteka({ price, down = 0, aprPct, years }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 60 || y <= 0 || y > 40) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
