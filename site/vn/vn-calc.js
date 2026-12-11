/* Phiên bản tiếng Việt: mô-đun tính toán (2026, đồng). Hàm thuần, tách khỏi giao diện. */
export const REGIONS = {
  1: { monthly: 5310000, hourly: 25500 },
  2: { monthly: 4730000, hourly: 22700 },
  3: { monthly: 4140000, hourly: 20000 },
  4: { monthly: 3700000, hourly: 17800 },
};
export const HOURS_PER_MONTH = 26 * 8; // 208 giờ/tháng (26 ngày x 8 giờ)
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** Tuổi nghỉ hưu trong điều kiện lao động bình thường, theo năm nghỉ hưu (2021–2035).
 *  Nam: 60 tuổi 3 tháng năm 2021, mỗi năm tăng 3 tháng, đến 62 tuổi năm 2028.
 *  Nữ: 55 tuổi 4 tháng năm 2021, mỗi năm tăng 4 tháng, đến 60 tuổi năm 2035. */
export function retirementAge({ year }) {
  const y = num(year);
  if (!Number.isInteger(y) || y < 2021 || y > 2060) return null;
  const maleM = Math.min(60 * 12 + 3 + 3 * (y - 2021), 62 * 12);
  const femaleM = Math.min(55 * 12 + 4 + 4 * (y - 2021), 60 * 12);
  const split = (m) => ({ years: Math.floor(m / 12), months: m % 12, totalMonths: m });
  return { male: split(maleM), female: split(femaleM) };
}

/** Lương tháng ↔ lương giờ (208 giờ/tháng) và so sánh với lương tối thiểu vùng 2026. */
export function wage({ mode, amount, region = 1 }) {
  const a = num(amount), rg = REGIONS[num(region)];
  if (!Number.isFinite(a) || a <= 0 || !rg) return null;
  const monthly = mode === 'hourly' ? a * HOURS_PER_MONTH : a;
  const hourly = monthly / HOURS_PER_MONTH;
  return { monthly: Math.round(monthly), hourly: Math.round(hourly), minMonthly: rg.monthly, minHourly: rg.hourly, belowMin: mode === 'hourly' ? a < rg.hourly - 1e-9 : a < rg.monthly - 1e-9 };
}

/** Tiền làm thêm giờ (Bộ luật Lao động, Điều 98): ngày thường ≥150%, ngày nghỉ hằng tuần ≥200%, ngày lễ/Tết ≥300% (chưa gồm tiền lương ngày lễ). */
export function overtime({ monthly, weekdayHours = 0, restHours = 0, holidayHours = 0 }) {
  const m = num(monthly), w = num(weekdayHours), r = num(restHours), h = num(holidayHours);
  if (![m, w, r, h].every(Number.isFinite) || m <= 0 || w < 0 || r < 0 || h < 0 || w + r + h <= 0 || w + r + h > 200) return null;
  const rate = m / HOURS_PER_MONTH;
  const parts = { weekday: rate * 1.5 * w, rest: rate * 2 * r, holiday: rate * 3 * h };
  return { hourly: Math.round(rate), weekday: Math.round(parts.weekday), rest: Math.round(parts.rest), holiday: Math.round(parts.holiday), total: Math.round(parts.weekday + parts.rest + parts.holiday) };
}

/** Vay mua nhà: trả góp đều hằng tháng (niên kim). */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 50 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}

/** Tiết kiệm: lãi kép hằng tháng. */
export function savings({ initial = 0, monthly = 0, aprPct, years }) {
  const s = num(initial), m = num(monthly), r = num(aprPct), y = num(years);
  if (![s, m, r, y].every(Number.isFinite) || s < 0 || m < 0 || (s === 0 && m === 0) || r < 0 || r > 50 || y <= 0 || y > 80) return null;
  const n = Math.round(y * 12), i = r / 100 / 12, g = Math.pow(1 + i, n);
  const future = s * g + (i === 0 ? m * n : m * (g - 1) / i), put = s + m * n;
  return { future: Math.round(future), contributed: Math.round(put), interest: Math.round(future - put) };
}
