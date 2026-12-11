/* Bersyon sa Filipino: interface. Ang mga kalkulasyon ay nasa ph-calc.js. */
import { senior, sss, incomeTax, retirementPay, homeLoan } from './ph-calc.js';

const f2 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[₱%\s,]/g, '');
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
  senior(f) {
    const price = val(f, 'price'); if (empty(price)) return clear(f);
    const r = senior({ price, vatable: f.elements.vatable.value === 'yes' });
    if (!r) return say(f, 'Maglagay ng presyong higit sa 0.');
    show(f, f2.format(r.pay), 'Babayaran ng senior', [['Presyong walang VAT', f2.format(r.net)], ['Tinanggal na VAT', f2.format(r.vatRemoved)], ['20% diskuwento', f2.format(r.discount)], ['Natipid', f2.format(r.saved)]]);
  },
  retire(f) {
    const monthly = val(f, 'monthly'), age = val(f, 'age'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(monthly, age, years)) return clear(f);
    const r = retirementPay({ monthly, age, years, months });
    if (!r) return say(f, 'Suriin ang mga numero: sahod higit sa 0, buong numero ang taon, buwan 0–11.');
    if (!r.eligible) return say(f, 'Kailangan ng edad na 60 pataas at hindi bababa sa 5 taong serbisyo.');
    show(f, f0.format(r.pay), 'Retirement pay (pagtataya)', [['Sahod bawat araw', f2.format(r.daily)], ['Mga taong binilang', String(r.counted)], ['Araw bawat taon', '22.5']]);
  },
  sss(f) {
    const salary = val(f, 'salary'); if (empty(salary)) return clear(f);
    const r = sss({ salary });
    if (!r) return say(f, 'Maglagay ng sahod na higit sa 0.');
    show(f, f2.format(r.total), 'Kabuuang kontribusyon sa SSS bawat buwan', [['Monthly salary credit', f0.format(r.msc)], ['Empleyado (5%)', f2.format(r.employee)], ['Employer (10%)', f2.format(r.employer)]]);
  },
  tax(f) {
    const annual = val(f, 'annual'); if (empty(annual)) return clear(f);
    const r = incomeTax({ annual });
    if (!r) return say(f, 'Maglagay ng halagang 0 o higit pa.');
    show(f, f2.format(r.tax), 'Taunang income tax (pagtataya)', [['Bawat buwan (mga)', f2.format(r.monthly)], ['Average na rate', r.average + '%'], ['Pinakamataas na rate sa bracket', Math.round(r.rate * 100) + '%']]);
  },
  loan(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = homeLoan({ price, down, aprPct, years });
    if (!r) return say(f, 'Suriin ang mga numero: mas mababa sa presyo ang downpayment, 1–40 taon, interes 0–40%.');
    show(f, f2.format(r.monthly), 'Buwanang hulog (pagtataya)', [['Halaga ng utang', f0.format(r.amount)], ['Bilang ng hulog', String(r.months)], ['Kabuuang bayad', f0.format(r.totalPaid)], ['Kabuuang interes', f0.format(r.totalInterest)]]);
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
