/* 대만판 생활 계산기 화면 연결. 계산은 tw-calc.js, 여기서는 입력 읽기와 결과 표시만 한다. */
import { laborPension, nationalPension, overtime, wageConvert, mortgage } from './tw-calc.js';

const nt = (n) => 'NT$' + Math.round(n).toLocaleString('en-US');
const nt2 = (n) => 'NT$' + (Math.round(n * 100) / 100).toLocaleString('en-US');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[NT$,%\s,]/g, '');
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
  labor(f) {
    const avgSalary = val(f, 'avgSalary'), years = val(f, 'years'), claimAge = val(f, 'claimAge'), legalAge = val(f, 'legalAge');
    if (empty(avgSalary, years, claimAge)) return clear(f);
    const r = laborPension({ avgSalary, years, legalAge, claimAge });
    if (!r) return say(f, '請檢查數字：年資 1～60 年，請領年齡需在法定年齡前後 5 年內（整數）。');
    const rows = [['A 式', nt(r.a)], ['B 式', nt(r.b)], ['採用較高的 ' + r.better + ' 式', nt(r.base)]];
    const pct = Math.round((r.factor - 1) * 100);
    if (pct !== 0) rows.push([pct < 0 ? '提前請領減給' : '延後請領增給', Math.abs(pct) + '%']);
    if (r.tooShort) rows.push(['提醒', '年資需滿 15 年才能領年金']);
    show(f, nt(r.monthly), '每月可領老年年金（估計）', rows);
  },
  national(f) {
    const years = val(f, 'years'); if (empty(years)) return clear(f);
    const r = nationalPension({ years, otherAnnuity: f.elements.other.value === 'yes' });
    if (!r) return say(f, '請輸入 0 到 40 年之間的年資。');
    show(f, nt(r.monthly), '每月可領老年年金（估計）', [['A 式', nt(r.a)], ['B 式', nt(r.b)], ['採用', r.applied + ' 式']]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), hoursPerDay = val(f, 'hoursPerDay'), days = val(f, 'days');
    if (empty(monthly, hoursPerDay, days)) return clear(f);
    const r = overtime({ monthly, hoursPerDay, days });
    if (!r) return say(f, '請檢查數字：每天加班最多 4 小時，一個月最多 31 天。');
    show(f, nt(r.total), '這個月加班費（稅前）', [['時薪（月薪 ÷ 240）', nt2(r.hourlyBase)], ['每天加班費', nt(r.perDay)], ['前 ' + r.first + ' 小時（× 1⅓）', ''], ...(r.rest ? [['再延長 ' + r.rest + ' 小時（× 1⅔）', '']] : [])].filter((x) => x[1] !== ''));
  },
  wage(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const mode = f.elements.mode.value;
    const r = wageConvert({ mode, amount });
    if (!r) return say(f, '請輸入大於 0 的金額。');
    const rows = [['月薪', nt(r.monthly)], ['時薪', nt2(r.hourly)]];
    if (r.belowMin) rows.push(['提醒', '低於 2026 年基本工資（月薪 29,500、時薪 196）']);
    show(f, mode === 'hourly' ? nt(r.monthly) : nt2(r.hourly), mode === 'hourly' ? '換算成月薪' : '換算成時薪', rows);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years');
    if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, '請檢查數字：自備款需小於房價，年限 1～50 年。');
    show(f, nt(r.monthly), '每月月付金（估計）', [['貸款金額', nt(r.loan)], ['還款期數', r.months + ' 期'], ['總還款金額', nt(r.totalPaid)], ['總利息', nt(r.totalInterest)]]);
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
