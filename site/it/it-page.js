/* Versione italiana: interfaccia. I calcoli sono in it-calc.js. */
import { pensioneVecchiaia, irpef, iva, tfr, mutuo } from './it-calc.js';

const f2 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[€%\s]/g, '');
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

const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const run = {
  pensione(f) {
    const year = val(f, 'year'), month = val(f, 'month'); if (empty(year, month)) return clear(f);
    const r = pensioneVecchiaia({ year, month });
    if (!r) return say(f, 'Controlla i dati: anno tra 1930 e 2010, mese da 1 a 12.');
    const age = r.reqYears + ' anni' + (r.reqMonths ? ' e ' + r.reqMonths + (r.reqMonths === 1 ? ' mese' : ' mesi') : '');
    show(f, MESI[r.month - 1] + ' ' + r.year, 'Pensione di vecchiaia da', [['Età richiesta', age], ['Contributi minimi', '20 anni'], ...(r.beyond2028 ? [['Attenzione', "L'adeguamento dopo il 2028 non è ancora fissato"]] : [])]);
  },
  irpef(f) {
    const income = val(f, 'income'); if (empty(income)) return clear(f);
    const r = irpef({ income });
    if (!r) return say(f, 'Inserisci un reddito pari o superiore a 0.');
    show(f, f2.format(r.tax), 'IRPEF lorda annua (stima)', [['Aliquota media', String(r.average).replace('.', ',') + '%'], ...r.parts.map((p) => ['Scaglione al ' + Math.round(p.rate * 100) + '%', f0.format(p.slice)])]);
  },
  iva(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = iva({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Inserisci un importo pari o superiore a 0.');
    show(f, f2.format(r.gross), 'Totale con IVA', [['Importo netto', f2.format(r.net)], ['IVA', f2.format(r.tax)]]);
  },
  tfr(f) {
    const ral = val(f, 'ral'), years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(ral, years)) return clear(f);
    const r = tfr({ ral, years, months });
    if (!r) return say(f, 'Controlla i dati: RAL maggiore di 0, anni 0–60, mesi 0–11.');
    show(f, f0.format(r.total), 'TFR lordo stimato', [['Quota annua', f2.format(r.quota)], ['Rivalutazione e tasse', 'non incluse']]);
  },
  mutuo(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, tanPct = val(f, 'tanPct'), years = val(f, 'years'); if (empty(price, tanPct, years)) return clear(f);
    const r = mutuo({ price, down, tanPct, years });
    if (!r) return say(f, "Controlla i dati: l'anticipo deve essere inferiore al prezzo, durata 1–40 anni, tasso 0–30%.");
    show(f, f2.format(r.monthly), 'Rata mensile (stima)', [['Importo del mutuo', f0.format(r.amount)], ['Numero di rate', String(r.months)], ['Totale da pagare', f0.format(r.totalPaid)], ['Interessi totali', f0.format(r.totalInterest)]]);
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
