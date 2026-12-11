/* 简体中文版：界面。计算在 cn-calc.js 中。 */
import { retirementAge, pension, incomeTax, overtime, mortgage } from './cn-calc.js';

const f2 = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[¥￥%\s,]/g, '');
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
  retire(f) {
    const year = val(f, 'year'), month = val(f, 'month'); if (empty(year, month)) return clear(f);
    const r = retirementAge({ category: f.elements.category.value, year, month });
    if (!r) return say(f, '请检查出生年月：年份 1900–2100，月份 1–12。');
    const age = r.ageYears + '岁' + (r.ageMonths ? r.ageMonths + '个月' : '');
    show(f, age, '法定退休年龄', [['原法定退休年龄', r.original + '岁'], ['延迟时间', r.delay + '个月'], ['退休时间', r.retYear + '年' + r.retMonth + '月'], ['最低缴费年限（按退休年份推算）', r.minYears + '年']]);
  },
  pension(f) {
    const avgWage = val(f, 'avgWage'), indexed = val(f, 'indexed'), years = val(f, 'years'), account = val(f, 'account') ?? 0, months = val(f, 'months') ?? 0;
    if (empty(avgWage, indexed, years)) return clear(f);
    const r = pension({ avgWage, indexed, years, account, months });
    if (!r) return say(f, '请检查数字：工资和缴费年限须大于0，缴费年限不超过60年。');
    if (!r.eligible) return say(f, '按月领取养老金至少需缴费15年（还差' + r.yearsShort + '年）。');
    show(f, f2.format(r.total), '每月养老金（估算）', [['基础养老金', f2.format(r.base)], ['个人账户养老金', f2.format(r.account)]]);
  },
  tax(f) {
    const monthly = val(f, 'monthly'); if (empty(monthly)) return clear(f);
    const r = incomeTax({ monthly, insurance: val(f, 'insurance') ?? 0, extra: val(f, 'extra') ?? 0, bonusMonths: val(f, 'bonus') ?? 0 });
    if (!r) return say(f, '请检查数字：月工资须大于0，年终奖不超过12个月工资。');
    show(f, f0.format(r.tax), '全年个人所得税（估算）', [['每月平均', f2.format(r.month)], ['应纳税所得额', f0.format(r.taxable)], ['适用税率', Math.round(r.rate * 100) + '%'], ['税后全年收入', f0.format(r.net)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'); if (empty(monthly)) return clear(f);
    const r = overtime({ monthly, weekday: val(f, 'weekday') ?? 0, rest: val(f, 'rest') ?? 0, holiday: val(f, 'holiday') ?? 0 });
    if (!r) return say(f, '请检查数字：月工资须大于0，加班小时数不能为负。');
    show(f, f2.format(r.total), '加班费合计', [['小时工资', f2.format(r.hourly)], ['工作日（150%）', f2.format(r.weekday)], ['休息日（200%）', f2.format(r.rest)], ['法定节假日（300%）', f2.format(r.holiday)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years, method: f.elements.method.value });
    if (!r) return say(f, '请检查数字：首付须小于房价，年限1–30年，利率0–30%。');
    const common = [['贷款金额', f0.format(r.amount)], ['还款期数', r.months + '个月'], ['总还款额', f0.format(r.totalPaid)], ['总利息', f0.format(r.totalInterest)]];
    if (r.monthly !== undefined) show(f, f2.format(r.monthly), '每月还款额（等额本息）', common);
    else show(f, f2.format(r.first), '首月还款额（等额本金）', [['末月还款额', f2.format(r.last)], ...common]);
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
