/* Versão brasileira: tela. O cálculo está em br-calc.js. */
import { retirementAge, fgts, netSalary, financing, overtime } from './br-calc.js';

const f2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const f0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1.234,5" · "1234.5" · "R$ 12" → número; vazio → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[R$%\s]/g, '');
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
    const r = retirementAge({ sex: f.elements.sex.value, years, beforeReform: f.elements.before.value === '1' });
    if (!r) return say(f, 'Confira os números: anos inteiros, de 0 a 60.');
    show(f, r.age + ' anos', 'Idade mínima para se aposentar por idade', [['Carência exigida', r.minYears + ' anos de contribuição'], ['Situação', r.meetsMinimum ? 'Carência cumprida' : 'Faltam ' + r.missingYears + ' ano(s)']]);
  },
  fgts(f) {
    const salary = val(f, 'salary'), months = val(f, 'months'); if (empty(salary, months)) return clear(f);
    const r = fgts({ salary, months });
    if (!r) return say(f, 'Confira os números: salário maior que 0 e meses inteiros, de 1 a 600.');
    show(f, f2.format(r.total), 'Saldo estimado + multa de 40 %', [['Depósito mensal (8 %)', f2.format(r.deposit)], ['Saldo estimado do FGTS', f2.format(r.balance)], ['Multa de 40 % (dispensa sem justa causa)', f2.format(r.fine)]]);
  },
  net(f) {
    const gross = val(f, 'gross'), dependents = val(f, 'dependents') ?? 0; if (empty(gross)) return clear(f);
    const r = netSalary({ gross, dependents });
    if (!r) return say(f, 'Confira os números: salário maior que 0 e dependentes de 0 a 20 (inteiros).');
    show(f, f2.format(r.net), 'Salário líquido estimado', [['Salário bruto', f2.format(gross)], ['INSS', '− ' + f2.format(r.inss)], ['Imposto de Renda', '− ' + f2.format(r.ir)], ['Base de cálculo do IR', f2.format(r.base)]]);
  },
  mortgage(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = financing({ price, down, aprPct, years, system: f.elements.system.value });
    if (!r) return say(f, 'Confira os números: a entrada deve ser menor que o valor do imóvel e o prazo de 1 a 35 anos.');
    const rows = [['Valor financiado', f0.format(r.amount)], ['Número de parcelas', String(r.months)]];
    if (r.system === 'sac') rows.push(['Última parcela', f2.format(r.last)]); 
    rows.push(['Total pago', f0.format(r.totalPaid)], ['Juros totais', f0.format(r.totalInterest)]);
    show(f, f2.format(r.first), r.system === 'sac' ? 'Primeira parcela (SAC, estimativa)' : 'Parcela mensal fixa (Price, estimativa)', rows);
  },
  overtime(f) {
    const salary = val(f, 'salary'), h50 = val(f, 'h50') ?? 0, h100 = val(f, 'h100') ?? 0; if (empty(salary)) return clear(f);
    const r = overtime({ salary, weeklyHours: Number(f.elements.weekly.value), hours50: h50, hours100: h100 });
    if (!r) return say(f, 'Confira os números: salário maior que 0 e horas de 0 a 200.');
    show(f, f2.format(r.total), 'Total de horas extras (bruto)', [['Valor da hora normal (÷ ' + r.divisor + ')', f2.format(r.hour)], ['Hora extra 50 %', f2.format(r.hour50)], ['Hora extra 100 %', f2.format(r.hour100)], ['Subtotal 50 %', f2.format(r.v50)], ['Subtotal 100 %', f2.format(r.v100)]]);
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
