/* Deutsche Version: Anzeige. Rechnen in de-calc.js. */
import { pension, wageConvert, vat, loan, savings } from './de-calc.js';

const f2 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const f0 = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → Zahl; leer → undefined */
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

const run = {
  rente(f) {
    const points = val(f, 'points'), birthYear = val(f, 'birthYear'), startAge = val(f, 'startAge'); if (empty(points, birthYear, startAge)) return clear(f);
    const r = pension({ points, birthYear, startAge });
    if (!r) return say(f, 'Bitte Zahlen prüfen: Entgeltpunkte über 0, Geburtsjahr vierstellig, Rentenbeginn zwischen 63 und 70 Jahren (ganze Zahl).');
    const pct = Math.round((r.factor - 1) * 1000) / 10;
    show(f, f2.format(r.monthly), 'Monatsrente brutto (Schätzung)', [['Regelaltersgrenze', r.regYears + ' Jahre' + (r.regMonths ? ' und ' + r.regMonths + ' Monate' : '')], ['Rente zur Regelaltersgrenze', f2.format(r.base)], ...(pct ? [[pct < 0 ? 'Abschlag' : 'Zuschlag', Math.abs(pct).toLocaleString('de-DE') + ' %']] : []), ['Pro Jahr (brutto)', f0.format(r.monthly * 12)]]);
  },
  wage(f) {
    const amount = val(f, 'amount'), hoursPerWeek = val(f, 'hoursPerWeek'); if (empty(amount, hoursPerWeek)) return clear(f);
    const mode = f.elements.mode.value; const r = wageConvert({ mode, amount, hoursPerWeek });
    if (!r) return say(f, 'Bitte einen Betrag über 0 und bis zu 80 Wochenstunden eingeben.');
    show(f, mode === 'hourly' ? f2.format(r.monthly) : f2.format(r.hourly), mode === 'hourly' ? 'Monatsgehalt brutto' : 'Stundenlohn brutto', [['Monatsgehalt', f2.format(r.monthly)], ['Stundenlohn', f2.format(r.hourly)], ['Stunden pro Monat', r.hoursMonth.toLocaleString('de-DE')], ...(r.belowMin ? [['Hinweis', 'Unter dem Mindestlohn 2026 (13,90 €)']] : [])]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Bitte einen Betrag ab 0 eingeben.');
    show(f, f2.format(r.gross), 'Brutto', [['Netto', f2.format(r.net)], ['Mehrwertsteuer', f2.format(r.tax)]]);
  },
  loan(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = loan({ price, down, aprPct, years });
    if (!r) return say(f, 'Bitte Zahlen prüfen: Eigenkapital muss kleiner als der Kaufpreis sein, Laufzeit 1–50 Jahre.');
    show(f, f2.format(r.monthly), 'Monatliche Rate (Schätzung)', [['Kreditbetrag', f0.format(r.amount)], ['Anzahl der Raten', String(r.months)], ['Gesamtzahlung', f0.format(r.totalPaid)], ['Zinsen insgesamt', f0.format(r.totalInterest)]]);
  },
  save(f) {
    const initial = val(f, 'initial') ?? 0, monthly = val(f, 'monthly') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(aprPct, years)) return clear(f);
    const r = savings({ initial, monthly, aprPct, years });
    if (!r) return say(f, 'Bitte Startbetrag oder monatliche Rate eingeben und die übrigen Zahlen prüfen.');
    show(f, f0.format(r.future), 'Endbetrag nach ' + years.toLocaleString('de-DE') + ' Jahren', [['Eingezahlt', f0.format(r.contributed)], ['Zinsertrag', f0.format(r.interest)]]);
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
