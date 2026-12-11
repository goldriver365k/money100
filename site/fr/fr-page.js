/* Version française : écran. Le calcul est dans fr-calc.js. */
import { surcoteDecote, wage, vat, mortgage, savings } from './fr-calc.js';

const f2 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const f0 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → nombre ; vide → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[€%\s\u202f\u00a0]/g, '');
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
  surcote(f) {
    const monthly = val(f, 'monthly'), quarters = val(f, 'quarters'); if (empty(monthly, quarters)) return clear(f);
    const mode = f.elements.mode.value; const r = surcoteDecote({ monthly, mode, quarters });
    if (!r) return say(f, 'Vérifiez les nombres : pension supérieure à 0, trimestres entiers (au maximum 20 pour la décote).');
    const pct = (r.pct * 100).toLocaleString('fr-FR', { maximumFractionDigits: 3 }) + ' %';
    show(f, f2.format(r.monthly), 'Pension mensuelle de base (brute)', [[mode === 'decote' ? 'Décote' : 'Surcote', pct], ['Différence par mois', f2.format(r.diff)], ['Par an', f0.format(r.yearly)]]);
  },
  wage(f) {
    const amount = val(f, 'amount'), hoursPerWeek = val(f, 'hoursPerWeek'); if (empty(amount, hoursPerWeek)) return clear(f);
    const mode = f.elements.mode.value; const r = wage({ mode, amount, hoursPerWeek });
    if (!r) return say(f, 'Saisissez un montant supérieur à 0 et au plus 60 heures par semaine.');
    show(f, mode === 'hourly' ? f2.format(r.monthly) : f2.format(r.hourly), mode === 'hourly' ? 'Salaire mensuel brut' : 'Taux horaire brut', [['Salaire mensuel', f2.format(r.monthly)], ['Taux horaire', f2.format(r.hourly)], ['Par an', f2.format(r.yearly)], ['Heures par mois', r.hoursMonth.toLocaleString('fr-FR')]]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Saisissez un montant de 0 ou plus.');
    show(f, f2.format(r.gross), 'Montant TTC', [['Montant HT', f2.format(r.net)], ['TVA', f2.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'Vérifiez les nombres : l’apport doit être inférieur au prix et la durée de 1 à 50 ans.');
    show(f, f2.format(r.monthly), 'Mensualité (estimation)', [['Emprunt', f0.format(r.amount)], ['Nombre de mensualités', String(r.months)], ['Total payé', f0.format(r.totalPaid)], ['Intérêts totaux', f0.format(r.totalInterest)]]);
  },
  save(f) {
    const initial = val(f, 'initial') ?? 0, monthly = val(f, 'monthly') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(aprPct, years)) return clear(f);
    const r = savings({ initial, monthly, aprPct, years });
    if (!r) return say(f, 'Saisissez un capital ou un versement mensuel et vérifiez les autres nombres.');
    show(f, f0.format(r.future), 'Capital après ' + years.toLocaleString('fr-FR') + ' ans', [['Total versé', f0.format(r.contributed)], ['Intérêts', f0.format(r.interest)]]);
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
