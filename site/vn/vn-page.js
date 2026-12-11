/* Phiên bản tiếng Việt: giao diện. Tính toán nằm trong vn-calc.js. */
import { retirementAge, wage, overtime, mortgage, savings } from './vn-calc.js';

const f2 = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });
const f0 = f2;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → nombre ; vide → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[₫đ%\s\u202f\u00a0]/g, '');
  if (t === '') return undefined;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return Number(t);
}
function show(form, big, bigLabel, rows) {
  const box = form.querySelector('.result'); box.replaceChildren();
  const b = el('div', 'big', big); b.prepend(el('small', '', bigLabel)); box.append(b);
  if (rows?.length) { const dl = el('dl'); rows.forEach(([k, v]) => { dl.append(el('dt', '', k), el('dd', '', v)); }); box.append(dl); }
}
const say = (form, msg) => { form.querySelector('.result').replaceChildren(el('p', 'warn', msg)); };
const clear = (form) => form.querySelector('.result').replaceChildren();
const empty = (...vs) => vs.some((v) => v === undefined);

const dur = (x) => x.years + ' tuổi' + (x.months ? ' ' + x.months + ' tháng' : '');
const run = {
  age(f) {
    const year = val(f, 'year'); if (empty(year)) return clear(f);
    const r = retirementAge({ year });
    if (!r) return say(f, 'Hãy nhập năm nghỉ hưu từ 2021 đến 2060 (số nguyên).');
    show(f, 'Nam ' + dur(r.male) + ' · Nữ ' + dur(r.female), 'Tuổi nghỉ hưu năm ' + year + ' (điều kiện lao động bình thường)', []);
  },
  wage(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const mode = f.elements.mode.value; const r = wage({ mode, amount, region: Number(f.elements.region.value) });
    if (!r) return say(f, 'Hãy nhập số tiền lớn hơn 0.');
    show(f, mode === 'hourly' ? f0.format(r.monthly) : f0.format(r.hourly), mode === 'hourly' ? 'Lương tháng (trước thuế)' : 'Lương giờ (trước thuế)', [['Lương tháng', f0.format(r.monthly)], ['Lương giờ', f0.format(r.hourly)], ['Lương tối thiểu vùng (tháng)', f0.format(r.minMonthly)], ['Lương tối thiểu vùng (giờ)', f0.format(r.minHourly)], ...(r.belowMin ? [['Lưu ý', 'Thấp hơn lương tối thiểu vùng']] : [])]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), w = val(f, 'weekdayHours') ?? 0, r0 = val(f, 'restHours') ?? 0, h = val(f, 'holidayHours') ?? 0; if (empty(monthly)) return clear(f);
    const r = overtime({ monthly, weekdayHours: w, restHours: r0, holidayHours: h });
    if (!r) return say(f, 'Hãy nhập lương tháng và ít nhất một khoản giờ làm thêm (tổng không quá 200 giờ).');
    show(f, f0.format(r.total), 'Tổng tiền làm thêm giờ (trước thuế)', [['Lương giờ', f0.format(r.hourly)], ['Ngày thường (150%)', f0.format(r.weekday)], ['Ngày nghỉ hằng tuần (200%)', f0.format(r.rest)], ['Ngày lễ, Tết (300%)', f0.format(r.holiday)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'Hãy kiểm tra số liệu: tiền trả trước phải nhỏ hơn giá nhà, thời gian vay từ 1 đến 50 năm.');
    show(f, f0.format(r.monthly), 'Số tiền trả mỗi tháng (ước tính)', [['Khoản vay', f0.format(r.amount)], ['Số kỳ trả', String(r.months)], ['Tổng tiền trả', f0.format(r.totalPaid)], ['Tổng tiền lãi', f0.format(r.totalInterest)]]);
  },
  save(f) {
    const initial = val(f, 'initial') ?? 0, monthly = val(f, 'monthly') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(aprPct, years)) return clear(f);
    const r = savings({ initial, monthly, aprPct, years });
    if (!r) return say(f, 'Hãy nhập số tiền ban đầu hoặc số tiền gửi mỗi tháng và kiểm tra các số còn lại.');
    show(f, f0.format(r.future), 'Số tiền sau ' + years.toLocaleString('vi-VN') + ' năm', [['Tiền gốc đã gửi', f0.format(r.contributed)], ['Tiền lãi', f0.format(r.interest)]]);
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
