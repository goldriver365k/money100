/* Versi Bahasa Melayu: antara muka. Pengiraan dalam my-calc.js. */
import { kwsp, cukai, overtime, sst, pinjaman } from './my-calc.js';

const f2 = new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[RM%\s,]/g, '');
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
  kwsp(f) {
    const wage = val(f, 'wage'), age = val(f, 'age'), balance = val(f, 'balance') ?? 0, dividendPct = val(f, 'dividendPct'); if (empty(wage, age, dividendPct)) return clear(f);
    const r = kwsp({ wage, age, targetAge: Number(f.elements.targetAge.value), balance, dividendPct });
    if (!r) return say(f, 'Semak nombor: gaji lebih daripada 0, umur kurang daripada umur sasaran, dividen 0–20%.');
    show(f, f0.format(r.total), 'Anggaran simpanan KWSP', [['Caruman sebulan', f2.format(r.monthlyIn)], ['Bahagian pekerja / majikan', f0.format(r.employeePart) + ' / ' + f0.format(r.employerPart)], ['Jumlah caruman + baki', f0.format(r.contributed)], ['Hasil dividen (anggaran)', f0.format(r.growth)]]);
  },
  cukai(f) {
    const income = val(f, 'income'); if (empty(income)) return clear(f);
    const r = cukai({ income });
    if (!r) return say(f, 'Masukkan pendapatan 0 atau lebih.');
    show(f, f2.format(r.tax), 'Cukai setahun (anggaran)', [['Kadar purata', r.average + '%'], ...r.parts.map((p) => ['Pada kadar ' + Math.round(p.rate * 100) + '%', f0.format(p.slice)])]);
  },
  ot(f) {
    const monthly = val(f, 'monthly'); if (empty(monthly)) return clear(f);
    const r = overtime({ monthly, normal: val(f, 'normal') ?? 0, rest: val(f, 'rest') ?? 0, holiday: val(f, 'holiday') ?? 0 });
    if (!r) return say(f, 'Semak nombor: gaji lebih daripada 0 dan jam tidak boleh negatif.');
    show(f, f2.format(r.total), 'Jumlah bayaran lebih masa', [['Kadar sejam', f2.format(r.hourly)], ['Hari biasa (1.5×)', f2.format(r.normal)], ['Hari rehat (2×)', f2.format(r.rest)], ['Cuti umum (3×)', f2.format(r.holiday)]]);
  },
  sst(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = sst({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Masukkan jumlah 0 atau lebih.');
    show(f, f2.format(r.gross), 'Jumlah termasuk cukai', [['Tanpa cukai', f2.format(r.net)], ['Cukai', f2.format(r.tax)]]);
  },
  rumah(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = pinjaman({ price, down, aprPct, years });
    if (!r) return say(f, 'Semak nombor: pendahuluan kurang daripada harga, tempoh 1–40 tahun, kadar 0–30%.');
    show(f, f2.format(r.monthly), 'Ansuran bulanan (anggaran)', [['Jumlah pinjaman', f0.format(r.amount)], ['Bilangan ansuran', String(r.months)], ['Jumlah bayaran', f0.format(r.totalPaid)], ['Jumlah faedah', f0.format(r.totalInterest)]]);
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
