/* 일본판 계산 모듈 (2026년도 기준, 엔). 화면과 분리된 순수 함수. */
export const RULES = {
  fullBasicYear: 847300,   // 老齢基礎年金 満額(年額) 令和8年度(昭和31年4月2日以後生まれ)
  fullMonths: 480,
  earlyPerMonth: 0.004,    // 繰上げ 1か月 0.4% (昭和37年4月2日以後生まれ)
  latePerMonth: 0.007,     // 繰下げ 1か月 0.7%
  minWageAvg: 1177,        // 令和8年度 地域別最低賃金 全国加重平均
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** 老齢基礎年金: 満額 × 納付月数 / 480. 受給開始 60〜75歳(繰上げ 月0.4%減, 繰下げ 月0.7%増). */
export function basicPension({ months, startAge = 65 }) {
  const m = num(months), a = num(startAge);
  if (!Number.isFinite(m) || !Number.isFinite(a) || m <= 0 || m > RULES.fullMonths || !Number.isInteger(m) || a < 60 || a > 75 || !Number.isInteger(a)) return null;
  const baseYear = RULES.fullBasicYear * m / RULES.fullMonths;
  const diff = (a - 65) * 12;
  const factor = diff < 0 ? 1 + RULES.earlyPerMonth * diff : 1 + RULES.latePerMonth * diff;
  const year = Math.round(baseYear * factor);
  return { baseYear: Math.round(baseYear), baseMonthly: Math.round(baseYear / 12), factor, year, monthly: Math.round(year / 12) };
}

/** 時間外手当(労基法37条): 時給=月給÷月平均所定労働時間. 月60時間まで ×1.25, 超過分 ×1.5. */
export function overtime({ monthly, monthlyHours = 160, hours }) {
  const m = num(monthly), mh = num(monthlyHours), h = num(hours);
  if (![m, mh, h].every(Number.isFinite) || m <= 0 || mh <= 0 || mh > 300 || h <= 0 || h > 200) return null;
  const rate = m / mh, low = Math.min(h, 60), high = Math.max(h - 60, 0);
  const pay = rate * (low * 1.25 + high * 1.5);
  return { hourly: Math.round(rate), pay: Math.round(pay), low, high };
}

/** 月給 ↔ 時給 (月給 = 時給 × 月平均所定労働時間). */
export function wageConvert({ mode, amount, monthlyHours = 160 }) {
  const a = num(amount), mh = num(monthlyHours);
  if (!Number.isFinite(a) || a <= 0 || !Number.isFinite(mh) || mh <= 0 || mh > 300) return null;
  const monthly = mode === 'hourly' ? a * mh : a, hourly = mode === 'hourly' ? a : a / mh;
  return { monthly: Math.round(monthly), hourly: Math.round(hourly), belowAvgMin: hourly < RULES.minWageAvg };
}

/** 住宅ローン 元利均等返済. */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 30 || y <= 0 || y > 50) return null;
  const loan = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
  return { loan, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - loan) };
}

/** 消費税: 税抜→税込 / 税込→税抜. 税率 10% (標準) / 8% (軽減). 円未満切り捨て. */
export function consumptionTax({ amount, ratePct = 10, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || ![8, 10].includes(r)) return null;
  if (mode === 'add') { const tax = Math.floor(a * r / 100); return { net: a, tax, gross: a + tax }; }
  const net = Math.ceil(a / (1 + r / 100)); const tax = a - net;
  return { net, tax, gross: a };
}
