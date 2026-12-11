/* हिन्दी संस्करण: स्क्रीन। गणना in-calc.js में है। */
import { scss, epsPension, gratuity, gst, emi } from './in-calc.js';

const f2 = new Intl.NumberFormat('hi-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('hi-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[₹%\s,]/g, '');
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
  scss(f) {
    const deposit = val(f, 'deposit'), rate = val(f, 'rate'); if (empty(deposit, rate)) return clear(f);
    const r = scss({ deposit, ratePct: rate });
    if (!r) return say(f, 'कृपया संख्याएँ जाँचें: जमा राशि 0 से अधिक और दर 0–20% के बीच।');
    show(f, f2.format(r.quarter), 'हर तिमाही का ब्याज', [['प्रति माह (लगभग)', f2.format(r.month)], ['प्रति वर्ष', f0.format(r.year)], ['5 वर्ष में कुल ब्याज', f0.format(r.total5)], ...(r.capped ? [['सूचना', 'अधिकतम ₹30 लाख की सीमा लगाई गई']] : [])]);
  },
  eps(f) {
    const salary = val(f, 'salary'), years = val(f, 'years'); if (empty(salary, years)) return clear(f);
    const r = epsPension({ salary, years });
    if (!r) return say(f, 'कृपया संख्याएँ जाँचें: वेतन 0 से अधिक और सेवा के पूरे वर्ष (1–60)।');
    if (!r.eligible) return say(f, 'पेंशन के लिए कम से कम 10 वर्ष की सेवा चाहिए (अभी ' + r.yearsShort + ' वर्ष कम)।');
    show(f, f0.format(r.monthly), 'मासिक EPS पेंशन (अनुमान)', [['गणना में वेतन', f0.format(r.base)], ['गणना में सेवा', r.service + ' वर्ष'], ...(r.capped ? [['सूचना', '₹15,000 की वेतन सीमा लगाई गई']] : [])]);
  },
  gratuity(f) {
    const salary = val(f, 'salary'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(salary, years)) return clear(f);
    const r = gratuity({ salary, years, months });
    if (!r) return say(f, 'कृपया संख्याएँ जाँचें: वेतन 0 से अधिक, वर्ष पूर्णांक और महीने 0–11।');
    if (!r.eligible) return say(f, 'ग्रेच्युटी के लिए सामान्यतः कम से कम 5 वर्ष की सेवा चाहिए (अभी ' + r.yearsShort + ' वर्ष कम)।');
    show(f, f0.format(r.amount), 'ग्रेच्युटी की राशि (अनुमान)', [['गिने गए वर्ष', String(r.counted)], ...(r.capped ? [['सूचना', '₹20 लाख की सीमा लगाई गई']] : [])]);
  },
  gst(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = gst({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'कृपया 0 या उससे अधिक राशि डालें।');
    show(f, f2.format(r.gross), 'GST सहित कुल राशि', [['GST के बिना', f2.format(r.net)], ['GST', f2.format(r.tax)]]);
  },
  emi(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = emi({ price, down, aprPct, years });
    if (!r) return say(f, 'कृपया संख्याएँ जाँचें: डाउन पेमेंट कीमत से कम हो और अवधि 1–40 वर्ष।');
    show(f, f0.format(r.monthly), 'मासिक किस्त EMI (अनुमान)', [['लोन राशि', f0.format(r.amount)], ['किस्तों की संख्या', String(r.months)], ['कुल भुगतान', f0.format(r.totalPaid)], ['कुल ब्याज', f0.format(r.totalInterest)]]);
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
