/* เวอร์ชันภาษาไทย: หน้าจอ การคำนวณอยู่ใน th-calc.js */
import { elderlyAllowance, ssPension, overtime, vat, mortgage } from './th-calc.js';

const f2 = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → ตัวเลข; ว่าง → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[฿บาท%\s,]/g, '');
  return t === '' ? undefined : Number(t);
}
function show(form, big, bigLabel, rows) {
  const box = form.querySelector('.result'); box.replaceChildren();
  const b = el('div', 'big', big); b.prepend(el('small', '', bigLabel)); box.append(b);
  if (rows?.length) { const dl = el('dl'); rows.forEach(([k, v]) => { dl.append(el('dt', '', k), el('dd', '', v)); }); box.append(dl); }
}
const say = (form, msg) => { form.querySelector('.result').replaceChildren(el('p', 'warn', msg)); };
const clear = (form) => form.querySelector('.result').replaceChildren();
const empty = (...vs) => vs.some((v) => v === undefined);

const run = {
  allowance(f) {
    const age = val(f, 'age'); if (empty(age)) return clear(f);
    const r = elderlyAllowance({ age });
    if (!r) return say(f, 'กรุณาใส่อายุเป็นจำนวนเต็ม 0–120 ปี');
    if (!r.eligible) return say(f, 'ผู้สูงอายุที่มีสิทธิรับเบี้ยยังชีพต้องมีอายุครบ 60 ปีบริบูรณ์');
    show(f, f0.format(r.monthly), 'เบี้ยยังชีพต่อเดือน', [['ช่วงอายุ', r.tier + ' ปี'], ['ต่อปี', f0.format(r.yearly)]]);
  },
  pension(f) {
    const avgWage = val(f, 'avgWage'), months = val(f, 'months'); if (empty(avgWage, months)) return clear(f);
    const r = ssPension({ avgWage, months });
    if (!r) return say(f, 'กรุณาตรวจสอบตัวเลข: ค่าจ้างมากกว่า 0 และจำนวนเดือนเป็นจำนวนเต็ม');
    if (!r.eligible) return say(f, 'ยังส่งเงินสมทบไม่ครบ 180 เดือน (ขาดอีก ' + r.monthsShort + ' เดือน) จึงยังไม่มีสิทธิรับบำนาญชราภาพ');
    show(f, f2.format(r.monthly), 'บำนาญชราภาพต่อเดือน (ประมาณ)', [['อัตราที่ใช้', (r.rate * 100).toLocaleString('th-TH') + '%'], ['ค่าจ้างที่ใช้คำนวณ', f0.format(r.base)], ...(r.capped ? [['หมายเหตุ', 'ใช้เพดานค่าจ้าง 17,500 บาท']] : []), ['ต่อปี', f0.format(r.yearly)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), hours = val(f, 'hours'); if (empty(monthly, hours)) return clear(f);
    const r = overtime({ monthly, hours });
    if (!r) return say(f, 'กรุณาตรวจสอบตัวเลข: เงินเดือนมากกว่า 0 และชั่วโมงไม่เกิน 200');
    show(f, f2.format(r.total), 'ค่าล่วงเวลารวม (ก่อนหักภาษี)', [['ค่าจ้างต่อชั่วโมง', f2.format(r.hourly)], ['อัตรา', '1.5 เท่า']]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, mode: f.elements.mode.value });
    if (!r) return say(f, 'กรุณาใส่จำนวนเงิน 0 หรือมากกว่า');
    show(f, f2.format(r.gross), 'ราคารวม VAT', [['ราคาไม่รวม VAT', f2.format(r.net)], ['VAT 7%', f2.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'กรุณาตรวจสอบตัวเลข: เงินดาวน์ต้องน้อยกว่าราคาบ้าน และระยะเวลา 1–50 ปี');
    show(f, f0.format(r.monthly), 'ค่างวดต่อเดือน (ประมาณ)', [['ยอดกู้', f0.format(r.amount)], ['จำนวนงวด', String(r.months)], ['ยอดชำระรวม', f0.format(r.totalPaid)], ['ดอกเบี้ยรวม', f0.format(r.totalInterest)]]);
  },
};
document.querySelectorAll('form.calc').forEach((f) => {
  if (!run[f.dataset.calc]) return;
  const go = () => run[f.dataset.calc](f);
  f.addEventListener('input', go); f.addEventListener('change', go);
  f.addEventListener('submit', (e) => { e.preventDefault(); go(); });
  f.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => {
    f.elements[b.dataset.set].value = b.dataset.val;
    f.querySelectorAll(`[data-set="${b.dataset.set}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    go();
  }));
});
