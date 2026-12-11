/* Türkçe sürüm: arayüz. Hesaplar tr-calc.js içinde. */
import { kidem, fazlaMesai, gelirVergisi, kdv, konutKredisi } from './tr-calc.js';

const f2 = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[₺%\s]/g, '');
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

const run = {
  kidem(f) {
    const monthly = val(f, 'monthly'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(monthly, years)) return clear(f);
    const r = kidem({ monthly, years, months });
    if (!r) return say(f, 'Sayıları kontrol edin: ücret 0\'dan büyük, yıl tam sayı, ay 0–11.');
    if (!r.eligible) return say(f, 'Kıdem tazminatı için en az 1 yıl çalışmak gerekir.');
    show(f, f2.format(r.net), 'Net kıdem tazminatı (tahmini)', [['Brüt tazminat', f2.format(r.gross)], ['Damga vergisi (%0,759)', f2.format(r.stamp)], ['Hesaba esas ücret', f2.format(r.base)], ...(r.capped ? [['Not', 'Tavan uygulandı (73.729,87 ₺)']] : [])]);
  },
  mesai(f) {
    const monthly = val(f, 'monthly'), hours = val(f, 'hours'); if (empty(monthly, hours)) return clear(f);
    const r = fazlaMesai({ monthly, hours });
    if (!r) return say(f, 'Sayıları kontrol edin: ücret 0\'dan büyük, saat negatif olamaz.');
    show(f, f2.format(r.total), 'Fazla çalışma ücreti (brüt)', [['Saatlik ücret', f2.format(r.hourly)], ['Zamlı saatlik ücret (%50)', f2.format(r.hourly * 1.5)]]);
  },
  gelir(f) {
    const annual = val(f, 'annual'); if (empty(annual)) return clear(f);
    const r = gelirVergisi({ annual });
    if (!r) return say(f, '0 veya daha büyük bir matrah girin.');
    show(f, f2.format(r.tax), 'Yıllık gelir vergisi (tahmini)', [['Ortalama oran', '%' + String(r.average).replace('.', ',')], ...r.parts.map((p) => ['%' + Math.round(p.rate * 100) + ' diliminde matrah', f0.format(p.slice)])]);
  },
  kdv(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = kdv({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, '0 veya daha büyük bir tutar girin.');
    show(f, f2.format(r.gross), 'KDV dahil toplam', [['KDV hariç tutar', f2.format(r.net)], ['KDV', f2.format(r.tax)]]);
  },
  kredi(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, rate = val(f, 'rate'), months = val(f, 'months'); if (empty(price, rate, months)) return clear(f);
    const r = konutKredisi({ price, down, monthlyRatePct: rate, months });
    if (!r) return say(f, 'Sayıları kontrol edin: peşinat fiyattan küçük, vade 1–240 ay, aylık faiz 0–10%.');
    show(f, f2.format(r.monthly), 'Aylık taksit (tahmini)', [['Kredi tutarı', f0.format(r.amount)], ['Taksit sayısı', String(r.months)], ['Toplam geri ödeme', f0.format(r.totalPaid)], ['Toplam faiz', f0.format(r.totalInterest)]]);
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
