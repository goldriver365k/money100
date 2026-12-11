/* เวอร์ชันภาษาไทย: โมดูลคำนวณ (พ.ศ. 2569 / ค.ศ. 2026, บาท) ฟังก์ชันล้วน แยกจากหน้าจอ */
export const RULES = {
  ssWageCap: 17500,        // เพดานค่าจ้างประกันสังคม (ตั้งแต่ 1 ม.ค. 2569)
  ssBaseRate: 0.2,         // บำนาญชราภาพ 20% ของค่าจ้างเฉลี่ย 60 เดือนสุดท้าย
  ssExtraPerYear: 0.015,   // เพิ่ม 1.5% ต่อทุก 12 เดือนที่ส่งเกิน 180 เดือน
  ssMinMonths: 180,
  vat: 7,
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** เบี้ยยังชีพผู้สูงอายุ (ขั้นบันได): 60–69 ปี 600, 70–79 ปี 700, 80–89 ปี 800, 90 ปีขึ้นไป 1,000 บาทต่อเดือน */
export function elderlyAllowance({ age }) {
  const a = num(age);
  if (!Number.isInteger(a) || a < 0 || a > 120) return null;
  if (a < 60) return { eligible: false, monthly: 0, yearly: 0, tier: null };
  const monthly = a >= 90 ? 1000 : a >= 80 ? 800 : a >= 70 ? 700 : 600;
  const tier = a >= 90 ? '90+' : a >= 80 ? '80-89' : a >= 70 ? '70-79' : '60-69';
  return { eligible: true, monthly, yearly: monthly * 12, tier };
}

/** บำนาญชราภาพ (ประกันสังคม): ค่าจ้างเฉลี่ย 60 เดือนสุดท้าย (ไม่เกินเพดาน) × (20% + 1.5% ต่อทุก 12 เดือนที่เกิน 180 เดือน) ต้องส่งเงินสมทบอย่างน้อย 180 เดือน */
export function ssPension({ avgWage, months }) {
  const w = num(avgWage), m = num(months);
  if (!Number.isFinite(w) || w <= 0 || !Number.isInteger(m) || m <= 0 || m > 600) return null;
  const base = Math.min(w, RULES.ssWageCap);
  if (m < RULES.ssMinMonths) return { eligible: false, monthsShort: RULES.ssMinMonths - m, capped: w > RULES.ssWageCap };
  const extraYears = Math.floor((m - RULES.ssMinMonths) / 12);
  const rate = RULES.ssBaseRate + RULES.ssExtraPerYear * extraYears;
  return { eligible: true, rate, base, capped: w > RULES.ssWageCap, monthly: Math.round(base * rate * 100) / 100, yearly: Math.round(base * rate * 12) };
}

/** ค่าล่วงเวลาวันทำงานปกติ: 1.5 เท่าของค่าจ้างต่อชั่วโมง (เงินเดือน ÷ 30 ÷ 8) */
export function overtime({ monthly, hours }) {
  const m = num(monthly), h = num(hours);
  if (![m, h].every(Number.isFinite) || m <= 0 || h <= 0 || h > 200) return null;
  const rate = m / 30 / 8;
  return { hourly: Math.round(rate * 100) / 100, total: Math.round(rate * 1.5 * h * 100) / 100 };
}

/** ภาษีมูลค่าเพิ่ม 7% */
export function vat({ amount, mode = 'add' }) {
  const a = num(amount);
  if (!Number.isFinite(a) || a < 0) return null;
  const c = (x) => Math.round(x * 100) / 100;
  if (mode === 'add') { const tax = c(a * RULES.vat / 100); return { net: a, tax, gross: c(a + tax) }; }
  const net = c(a / (1 + RULES.vat / 100)); return { net, tax: c(a - net), gross: a };
}

/** สินเชื่อบ้าน: ผ่อนเท่ากันทุกเดือน */
export function mortgage({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 50 || y <= 0 || y > 50) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}
