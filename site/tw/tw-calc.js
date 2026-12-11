/* 대만판 계산 모듈 (2026 기준). 모든 금액은 新臺幣(NT$). 화면과 분리된 순수 함수. */
export const RULES = {
  year: 2026,
  minWageMonthly: 29500,   // 基本工資(月)
  minWageHourly: 196,      // 基本工資(時)
  laborInsMax: 45800,      // 勞保投保薪資 上限
  npInsured: 21103,        // 國民年金 月投保金額
  npAddOn: 4049,           // 國民年金 A式 加計金額
  laborA: { rate: 0.00775, add: 3000 },
  laborB: { rate: 0.0155 },
  earlyLatePct: 0.04,      // 提前/延後 每年 4%, 最多 5 年
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** 勞保老年年金: A式=平均月投保薪資×年資×0.775%+3,000, B式=…×1.55%, 둘 중 큰 금액. 提前/延後 年 4%(최대 5년). */
export function laborPension({ avgSalary, years, legalAge = 65, claimAge = 65 }) {
  const s = num(avgSalary), y = num(years), la = num(legalAge), ca = num(claimAge);
  if (![s, y, la, ca].every(Number.isFinite) || s <= 0 || y <= 0 || y > 60) return null;
  if (Math.abs(ca - la) > 5 || !Number.isInteger(ca) || !Number.isInteger(la)) return null;
  const a = s * y * RULES.laborA.rate + RULES.laborA.add;
  const b = s * y * RULES.laborB.rate;
  const base = Math.max(a, b);
  const factor = 1 + RULES.earlyLatePct * (ca - la);
  return { a: Math.round(a), b: Math.round(b), better: a >= b ? 'A' : 'B', base: Math.round(base), factor, monthly: Math.round(base * factor), tooShort: y < 15 };
}

/** 國民年金 老年年金: A式=월투보금액×년자×0.65%+4,049, B式=×1.3%. 勞保 등 다른 월 연금을 받으면 B式만. */
export function nationalPension({ years, otherAnnuity = false }) {
  const y = num(years);
  if (!Number.isFinite(y) || y <= 0 || y > 40) return null;
  const a = RULES.npInsured * y * 0.0065 + RULES.npAddOn;
  const b = RULES.npInsured * y * 0.013;
  const usable = otherAnnuity ? b : Math.max(a, b);
  return { a: Math.round(a), b: Math.round(b), applied: otherAnnuity || b > a ? 'B' : 'A', monthly: Math.round(usable) };
}

/** 平日 加班費(勞基法 第24條): 시급=월급÷240. 첫 2시간 ×(1+1/3), 이후 ×(1+2/3). 하루 최대 4시간. */
export function overtime({ monthly, hourly, hoursPerDay, days }) {
  const h = num(hoursPerDay), d = num(days);
  let rate = num(hourly);
  if (!Number.isFinite(rate)) { const m = num(monthly); if (!Number.isFinite(m) || m <= 0) return null; rate = m / 240; }
  if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(h) || h <= 0 || h > 4 || !Number.isFinite(d) || d <= 0 || d > 31) return null;
  const first = Math.min(h, 2), rest = Math.max(h - 2, 0);
  const perDay = rate * (first * (4 / 3) + rest * (5 / 3));
  return { hourlyBase: Math.round(rate * 100) / 100, perDay: Math.round(perDay), total: Math.round(perDay * d), first, rest };
}

/** 월급 ↔ 시급 (월급 = 시급 × 240). 최저임금과 비교. */
export function wageConvert({ mode, amount }) {
  const a = num(amount);
  if (!Number.isFinite(a) || a <= 0) return null;
  const monthly = mode === 'hourly' ? a * 240 : a;
  const hourly = mode === 'hourly' ? a : a / 240;
  return { monthly: Math.round(monthly), hourly: Math.round(hourly * 100) / 100, belowMin: mode === 'hourly' ? a < RULES.minWageHourly : a < RULES.minWageMonthly };
}

/** 房貸 본息平均攤還 월 납입액. */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const loan = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
  return { loan, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - loan) };
}
