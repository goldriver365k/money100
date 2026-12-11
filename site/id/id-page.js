/* Versi bahasa Indonesia: tampilan. Perhitungan ada di id-calc.js. */
import { retirementAge, overtime, vat, mortgage, savings } from './id-calc.js';

const f2 = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
const f0 = f2;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → nombre ; vide → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[Rp%\s\u202f\u00a0]/g, '');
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
  age(f) {
    const year = val(f, 'year'); if (empty(year)) return clear(f);
    const r = retirementAge({ year });
    if (!r) return say(f, 'Masukkan tahun pensiun antara 2015 dan 2070 (bilangan bulat).');
    show(f, r.age + ' tahun', 'Usia pensiun Jaminan Pensiun tahun ' + year, [...(r.nextYear ? [['Naik lagi pada tahun', String(r.nextYear)]] : [['Batas tertinggi', '65 tahun']])]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), hoursPerDay = val(f, 'hoursPerDay'), days = val(f, 'days'); if (empty(monthly, hoursPerDay, days)) return clear(f);
    const r = overtime({ monthly, hoursPerDay, days });
    if (!r) return say(f, 'Periksa angka: lembur paling banyak 4 jam sehari dan 31 hari sebulan.');
    show(f, f0.format(r.total), 'Total upah lembur (sebelum pajak)', [['Upah per jam (1/173)', f0.format(r.hourly)], ['Upah lembur per hari', f0.format(r.perDay)]]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Masukkan jumlah 0 atau lebih.');
    show(f, f0.format(r.gross), 'Harga dengan PPN', [['Tanpa PPN', f0.format(r.net)], ['PPN', f0.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'Periksa angka: uang muka harus lebih kecil dari harga dan jangka waktu 1 sampai 50 tahun.');
    show(f, f0.format(r.monthly), 'Cicilan per bulan (perkiraan)', [['Pinjaman', f0.format(r.amount)], ['Jumlah cicilan', String(r.months)], ['Total dibayar', f0.format(r.totalPaid)], ['Total bunga', f0.format(r.totalInterest)]]);
  },
  save(f) {
    const initial = val(f, 'initial') ?? 0, monthly = val(f, 'monthly') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(aprPct, years)) return clear(f);
    const r = savings({ initial, monthly, aprPct, years });
    if (!r) return say(f, 'Masukkan setoran awal atau tambahan bulanan dan periksa angka lainnya.');
    show(f, f0.format(r.future), 'Jumlah setelah ' + years.toLocaleString('id-ID') + ' tahun', [['Setoran Anda', f0.format(r.contributed)], ['Bunga', f0.format(r.interest)]]);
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
