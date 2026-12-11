/* Versión española: pantalla. El cálculo está en es-calc.js. */
import { retirementAge, delayedPension, salary, vat, mortgage } from './es-calc.js';

const f2 = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const f0 = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → número; vacío → undefined */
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
  age(f) {
    const years = val(f, 'years'), months = val(f, 'months') ?? 0; if (empty(years)) return clear(f);
    const r = retirementAge({ years, months });
    if (!r) return say(f, 'Revise los números: años cotizados (enteros, hasta 60) y meses de 0 a 11.');
    const rows = [[r.full ? 'Tiene 38 años y 3 meses o más' : 'Para jubilarse a los 65 le faltan', r.full ? 'Sí' : Math.floor(r.monthsToFull / 12) + ' años y ' + (r.monthsToFull % 12) + ' meses']];
    rows.push(['Mínimo de 15 años cotizados', r.meetsMinimum ? 'Cumplido' : 'No cumplido']);
    show(f, r.ageYears + ' años' + (r.ageMonths ? ' y ' + r.ageMonths + ' meses' : ''), 'Edad ordinaria de jubilación en 2026', rows);
  },
  delay(f) {
    const monthly = val(f, 'monthly'), years = val(f, 'years'); if (empty(monthly, years)) return clear(f);
    const r = delayedPension({ monthly, years });
    if (!r) return say(f, 'Revise los números: pensión mayor que 0 y de 0 a 10 años completos.');
    show(f, f2.format(r.monthly), 'Pensión mensual con la demora (bruta)', [['Aumento', Math.round((r.factor - 1) * 100) + ' %'], ['Más al mes', f2.format(r.extraMonthly)], ['Al año (14 pagas)', f0.format(r.yearly14)], ...(r.capped ? [['Aviso', 'Se aplicó la pensión máxima (3.359,60 €)']] : [])]);
  },
  salary(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const mode = f.elements.mode.value, payments = Number(f.elements.payments.value);
    const r = salary({ mode, amount, payments });
    if (!r) return say(f, 'Escriba un importe mayor que 0.');
    show(f, mode === 'monthly' ? f0.format(r.yearly) : f2.format(r.monthly), mode === 'monthly' ? 'Sueldo bruto anual' : 'Sueldo bruto por paga (' + payments + ' pagas)', [['Anual', f2.format(r.yearly)], ['Por paga', f2.format(r.monthly)], ['Al mes si se prorratea en 12', f2.format(r.perMonth12)], ...(r.belowSmi ? [['Aviso', 'Menos que el salario mínimo (17.094 € al año)']] : [])]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Escriba un importe de 0 o más.');
    show(f, f2.format(r.gross), 'Total con IVA', [['Sin IVA', f2.format(r.net)], ['IVA', f2.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'Revise los números: la entrada debe ser menor que el precio y el plazo de 1 a 50 años.');
    show(f, f2.format(r.monthly), 'Cuota mensual (estimación)', [['Préstamo', f0.format(r.amount)], ['Número de cuotas', String(r.months)], ['Total pagado', f0.format(r.totalPaid)], ['Intereses totales', f0.format(r.totalInterest)]]);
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
