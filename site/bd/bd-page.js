/* বাংলা সংস্করণ: ইন্টারফেস। হিসাব bd-calc.js-এ। */
import { gratuity, fdr, overtime, vat, emi } from './bd-calc.js';

const f2 = new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[৳%\s,]/g, '');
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
  gratuity(f) {
    const monthly = val(f, 'monthly'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(monthly, years)) return clear(f);
    const r = gratuity({ monthly, years, months });
    if (!r) return say(f, 'সংখ্যাগুলো দেখে নিন: মজুরি ০-র বেশি, বছর পূর্ণসংখ্যা, মাস ০–১১।');
    if (!r.eligible) return say(f, 'সাধারণত কমপক্ষে ৫ বছর চাকরি প্রয়োজন (আরও ' + r.yearsShort + ' বছর বাকি)।');
    show(f, f0.format(r.amount), 'গ্র্যাচুইটি (আনুমানিক)', [['গণনার বছর', String(r.counted)], ['প্রতি বছরে', '৩০ দিনের মজুরি']]);
  },
  fdr(f) {
    const principal = val(f, 'principal'), ratePct = val(f, 'ratePct'), years = val(f, 'years'); if (empty(principal, ratePct, years)) return clear(f);
    const r = fdr({ principal, ratePct, years, compound: f.elements.compound.value === 'yes' });
    if (!r) return say(f, 'সংখ্যাগুলো দেখে নিন: জমা ০-র বেশি, হার ০–৫০%, মেয়াদ ০–৫০ বছর।');
    show(f, f0.format(r.total), 'মেয়াদ শেষে মোট টাকা', [['মোট সুদ', f0.format(r.interest)], ['প্রথম বছরের সুদ', f0.format(r.yearly)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), hours = val(f, 'hours'); if (empty(monthly, hours)) return clear(f);
    const r = overtime({ monthly, hours });
    if (!r) return say(f, 'সংখ্যাগুলো দেখে নিন: মজুরি ০-র বেশি, ঘণ্টা ঋণাত্মক নয়।');
    show(f, f2.format(r.total), 'ওভারটাইমের টাকা', [['ঘণ্টার মজুরি', f2.format(r.hourly)], ['দ্বিগুণ হারে ঘণ্টা', f2.format(r.hourly * 2)]]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, '০ বা তার বেশি পরিমাণ লিখুন।');
    show(f, f2.format(r.gross), 'ভ্যাটসহ মোট', [['ভ্যাট ছাড়া', f2.format(r.net)], ['ভ্যাট', f2.format(r.tax)]]);
  },
  emi(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = emi({ price, down, aprPct, years });
    if (!r) return say(f, 'সংখ্যাগুলো দেখে নিন: ডাউন পেমেন্ট দামের কম, মেয়াদ ১–৪০ বছর, সুদ ০–৪০%।');
    show(f, f2.format(r.monthly), 'মাসিক কিস্তি (আনুমানিক)', [['ঋণের পরিমাণ', f0.format(r.amount)], ['কিস্তির সংখ্যা', String(r.months)], ['মোট পরিশোধ', f0.format(r.totalPaid)], ['মোট সুদ', f0.format(r.totalInterest)]]);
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
