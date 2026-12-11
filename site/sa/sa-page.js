/* النسخة العربية: الواجهة. الحسابات في sa-calc.js. */
import { endOfService, zakat, overtime, vat, mortgage } from './sa-calc.js';

const f2 = new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[٬,%\s]/g, '').replace(/ر\.?س\.?|SAR/gi, '');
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
  eos(f) {
    const wage = val(f, 'wage'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(wage, years)) return clear(f);
    const r = endOfService({ wage, years, months, resign: f.elements.resign.value === 'yes' });
    if (!r) return say(f, 'تحقق من الأرقام: الأجر أكبر من صفر، السنوات عدد صحيح، الأشهر من 0 إلى 11.');
    const rows = [['المكافأة الكاملة', f2.format(r.full)]];
    if (r.share < 1) rows.push(['نسبة المستحق عند الاستقالة', r.share === 0 ? 'لا شيء' : r.share === 1 / 3 ? 'الثلث' : 'الثلثان']);
    show(f, f2.format(r.amount), 'مكافأة نهاية الخدمة (تقديرية)', rows);
  },
  zakat(f) {
    const wealth = val(f, 'wealth'), nisab = val(f, 'nisab'); if (empty(wealth, nisab)) return clear(f);
    const r = zakat({ wealth, nisab });
    if (!r) return say(f, 'تحقق من الأرقام: المال لا يقل عن صفر والنصاب أكبر من صفر.');
    if (!r.due) return say(f, 'المال أقل من النصاب، فلا زكاة عليه.');
    show(f, f2.format(r.zakat), 'الزكاة المستحقة (2.5%)', [['المال المزكّى', f2.format(wealth)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), hours = val(f, 'hours'); if (empty(monthly, hours)) return clear(f);
    const r = overtime({ monthly, hours });
    if (!r) return say(f, 'تحقق من الأرقام: الأجر أكبر من صفر والساعات لا تقل عن صفر.');
    show(f, f2.format(r.total), 'أجر العمل الإضافي', [['أجر الساعة', f2.format(r.hourly)], ['أجر الساعة الإضافية (+50%)', f2.format(r.rate)]]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'أدخل مبلغًا لا يقل عن صفر.');
    show(f, f2.format(r.gross), 'الإجمالي مع الضريبة', [['بدون ضريبة', f2.format(r.net)], ['الضريبة', f2.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'تحقق من الأرقام: الدفعة الأولى أقل من السعر، المدة 1–40 سنة، النسبة 0–30%.');
    show(f, f2.format(r.monthly), 'القسط الشهري (تقديري)', [['مبلغ التمويل', f0.format(r.amount)], ['عدد الأقساط', String(r.months)], ['إجمالي السداد', f0.format(r.totalPaid)], ['إجمالي الربح', f0.format(r.totalProfit)]]);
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
