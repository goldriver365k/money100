/* 일본판 생활 계산기 화면 연결. 계산은 jp-calc.js. */
import { basicPension, overtime, wageConvert, mortgage, consumptionTax } from './jp-calc.js';

const yen = (n) => Math.round(n).toLocaleString('en-US') + '円';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[円,%\s,]/g, '');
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
  nenkin(f) {
    const months = val(f, 'months'), startAge = val(f, 'startAge'); if (empty(months, startAge)) return clear(f);
    const r = basicPension({ months, startAge });
    if (!r) return say(f, '数字をご確認ください：納めた月数は1〜480（整数）、開始年齢は60〜75歳（整数）です。');
    const pct = Math.round((r.factor - 1) * 1000) / 10;
    show(f, yen(r.monthly), '毎月の年金額（目安）', [['65歳で受け取る場合の月額', yen(r.baseMonthly)], ...(pct ? [[pct < 0 ? '繰上げによる減額' : '繰下げによる増額', Math.abs(pct) + '%']] : []), ['年額', yen(r.year)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), monthlyHours = val(f, 'monthlyHours'), hours = val(f, 'hours'); if (empty(monthly, monthlyHours, hours)) return clear(f);
    const r = overtime({ monthly, monthlyHours, hours });
    if (!r) return say(f, '数字をご確認ください：残業は月200時間まで、所定労働時間は300時間までです。');
    show(f, yen(r.pay), '残業代（税引き前）', [['時給換算', yen(r.hourly)], ['60時間まで（25%増）', r.low + '時間'], ...(r.high ? [['60時間超（50%増）', r.high + '時間']] : [])]);
  },
  wage(f) {
    const amount = val(f, 'amount'), monthlyHours = val(f, 'monthlyHours'); if (empty(amount, monthlyHours)) return clear(f);
    const mode = f.elements.mode.value; const r = wageConvert({ mode, amount, monthlyHours });
    if (!r) return say(f, '0より大きい数字を入力してください。');
    show(f, mode === 'hourly' ? yen(r.monthly) : yen(r.hourly), mode === 'hourly' ? '月給に換算' : '時給に換算', [['月給', yen(r.monthly)], ['時給', yen(r.hourly)], ...(r.belowAvgMin ? [['ご注意', '最低賃金の全国加重平均（1,177円）より低い金額です']] : [])]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, '数字をご確認ください：頭金は物件価格より小さく、期間は1〜50年です。');
    show(f, yen(r.monthly), '毎月の返済額（目安）', [['借入額', yen(r.loan)], ['返済回数', r.months + '回'], ['返済総額', yen(r.totalPaid)], ['総利息', yen(r.totalInterest)]]);
  },
  tax(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = consumptionTax({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, '0以上の金額を入力してください。');
    show(f, yen(r.gross), '税込金額', [['税抜金額', yen(r.net)], ['消費税', yen(r.tax)]]);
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
