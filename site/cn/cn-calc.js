/* 中国版计算（纯函数）。数据来源：国务院《关于实施渐进式延迟法定退休年龄的决定》(2024)、个人所得税法、劳动法。 */
export const RULES = {
  deductionYear: 60000,
  brackets: [[36000, 0.03, 0], [144000, 0.10, 2520], [300000, 0.20, 16920], [420000, 0.25, 31920], [660000, 0.30, 52920], [960000, 0.35, 85920], [Infinity, 0.45, 181920]],
  otDays: 21.75,
};
const r2 = (x) => Math.round(x * 100) / 100;

/* 法定退休年龄：category = 'man' | 'woman55'(干部/管理岗) | 'woman50'(工人/操作岗) */
export function retirementAge({ category, year, month }) {
  const y = Number(year), m = Number(month);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12 || y < 1900 || y > 2100) return null;
  const spec = { man: { base: 60, startYear: 1965, step: 4, max: 36 }, woman55: { base: 55, startYear: 1970, step: 4, max: 36 }, woman50: { base: 50, startYear: 1975, step: 2, max: 60 } }[category];
  if (!spec) return null;
  const idx = (y - spec.startYear) * 12 + (m - 1);
  const delay = idx < 0 ? 0 : Math.min(spec.max, Math.floor(idx / spec.step) + 1);
  const totalMonths = spec.base * 12 + delay;
  const retMonthIndex = y * 12 + (m - 1) + totalMonths;
  const retYear = Math.floor(retMonthIndex / 12), retMonth = (retMonthIndex % 12) + 1;
  const minYears = minContribution(retYear);
  return { delay, ageYears: Math.floor(totalMonths / 12), ageMonths: totalMonths % 12, retYear, retMonth, original: spec.base, minYears };
}
export function minContribution(retYear) {
  if (retYear < 2030) return 15;
  return Math.min(20, 15 + 0.5 * (retYear - 2029));
}

/* 基础养老金 = (社平工资 + 指数化月平均缴费工资)/2 × 缴费年限 × 1%；个人账户养老金 = 账户储存额 ÷ 计发月数 */
export function pension({ avgWage, indexed, years, account = 0, months = 0 }) {
  const a = Number(avgWage), i = Number(indexed), y = Number(years), ac = Number(account), mo = Number(months);
  if (![a, i, y, ac, mo].every(Number.isFinite) || a <= 0 || i <= 0 || y <= 0 || y > 60 || ac < 0 || mo < 0) return null;
  if (y < 15) return { eligible: false, yearsShort: r2(15 - y) };
  const base = r2((a + i) / 2 * y * 0.01);
  const acc = mo > 0 ? r2(ac / mo) : 0;
  return { eligible: true, base, account: acc, total: r2(base + acc) };
}

/* 综合所得个税（年度汇算口径）：应纳税所得额 = 年收入 - 60000 - 专项扣除 - 专项附加扣除 */
export function incomeTax({ monthly, insurance = 0, extra = 0, bonusMonths = 0 }) {
  const m = Number(monthly), ins = Number(insurance), ex = Number(extra), b = Number(bonusMonths);
  if (![m, ins, ex, b].every(Number.isFinite) || m <= 0 || ins < 0 || ex < 0 || b < 0 || b > 12) return null;
  const income = m * (12 + b);
  const taxable = Math.max(0, income - RULES.deductionYear - ins * 12 - ex * 12);
  const br = RULES.brackets.find(([cap]) => taxable <= cap);
  const tax = Math.max(0, taxable * br[1] - br[2]);
  return { income: r2(income), taxable: r2(taxable), rate: br[1], tax: r2(tax), month: r2(tax / 12), net: r2(income - ins * 12 - tax) };
}

/* 加班费：小时工资 = 月工资 ÷ 21.75 ÷ 8；工作日 150%，休息日 200%，法定节假日 300% */
export function overtime({ monthly, weekday = 0, rest = 0, holiday = 0 }) {
  const m = Number(monthly), a = Number(weekday), b = Number(rest), c = Number(holiday);
  if (![m, a, b, c].every(Number.isFinite) || m <= 0 || a < 0 || b < 0 || c < 0) return null;
  const hourly = m / RULES.otDays / 8;
  const parts = { weekday: hourly * 1.5 * a, rest: hourly * 2 * b, holiday: hourly * 3 * c };
  return { hourly: r2(hourly), ...Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, r2(v)])), total: r2(parts.weekday + parts.rest + parts.holiday) };
}

/* 房贷：method = 'annuity'(等额本息) | 'principal'(等额本金) */
export function mortgage({ price, down = 0, aprPct, years, method = 'annuity' }) {
  const p = Number(price), d = Number(down), r = Number(aprPct), y = Number(years);
  if (![p, d, r, y].every(Number.isFinite) || p <= 0 || d < 0 || d >= p || r < 0 || r > 30 || y <= 0 || y > 30) return null;
  const amount = p - d, n = Math.round(y * 12), i = r / 100 / 12;
  if (method === 'principal') {
    const pr = amount / n; const first = pr + amount * i; const last = pr + pr * i;
    const total = pr * n + i * pr * (n * (n + 1)) / 2;
    return { amount, months: n, first: r2(first), last: r2(last), totalPaid: r2(total), totalInterest: r2(total - amount) };
  }
  const m = i === 0 ? amount / n : amount * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
  return { amount, months: n, monthly: r2(m), totalPaid: r2(m * n), totalInterest: r2(m * n - amount) };
}
