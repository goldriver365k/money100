/* Versão portuguesa: ecrã. O cálculo está em pt-calc.js. */
import { retirementAge, delayedPension, salary, vat, mortgage } from './pt-calc.js';

const f2 = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', useGrouping: 'always' });
const f0 = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "€12" → número; vazio → undefined */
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
    const years = val(f, 'years'); if (empty(years)) return clear(f);
    const r = retirementAge({ years });
    if (!r) return say(f, 'Verifique os números: anos inteiros, de 0 a 60.');
    show(f, r.ageYears + ' anos e ' + r.ageMonths + ' meses', 'Idade normal de reforma em 2026', [['Mínimo de 15 anos de descontos', r.meetsMinimum ? 'Cumprido' : 'Não cumprido'], ['Adiamento possível até aos 70 anos', r.maxDelayMonths + ' meses']]);
  },
  delay(f) {
    const monthly = val(f, 'monthly'), years = val(f, 'years'), delayMonths = val(f, 'delayMonths'); if (empty(monthly, years, delayMonths)) return clear(f);
    const r = delayedPension({ monthly, years, delayMonths });
    if (!r) return say(f, 'Verifique os números: pensão maior que 0, anos de 0 a 60 e adiamento de 0 a 39 meses (inteiros).');
    if (r.noBonus) return say(f, 'Com menos de 15 anos de descontos não há bonificação por adiamento.');
    show(f, f2.format(r.monthly), 'Pensão mensal com adiamento (bruta)', [['Bónus por mês', (r.rate * 100).toLocaleString('pt-PT') + ' %'], ['Aumento total', (Math.round((r.factor - 1) * 1000) / 10).toLocaleString('pt-PT') + ' %'], ['A mais por mês', f2.format(r.extraMonthly)], ['Por ano (14 pagamentos)', f0.format(r.yearly14)]]);
  },
  salary(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const mode = f.elements.mode.value, payments = Number(f.elements.payments.value);
    const r = salary({ mode, amount, payments });
    if (!r) return say(f, 'Escreva um valor maior que 0.');
    show(f, mode === 'monthly' ? f0.format(r.yearly) : f2.format(r.monthly), mode === 'monthly' ? 'Salário bruto anual' : 'Salário bruto por pagamento (' + payments + ' pagamentos)', [['Anual', f2.format(r.yearly)], ['Por pagamento', f2.format(r.monthly)], ['Por mês em 12 duodécimos', f2.format(r.perMonth12)], ...(r.belowSmn ? [['Aviso', 'Abaixo do salário mínimo (12 880 € por ano)']] : [])]);
  },
  vat(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = vat({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Escreva um valor de 0 ou mais.');
    show(f, f2.format(r.gross), 'Total com IVA', [['Sem IVA', f2.format(r.net)], ['IVA', f2.format(r.tax)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = mortgage({ price, down, aprPct, years });
    if (!r) return say(f, 'Verifique os números: a entrada tem de ser menor que o preço e o prazo de 1 a 50 anos.');
    show(f, f2.format(r.monthly), 'Prestação mensal (estimativa)', [['Empréstimo', f0.format(r.amount)], ['Número de prestações', String(r.months)], ['Total pago', f0.format(r.totalPaid)], ['Juros totais', f0.format(r.totalInterest)]]);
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
