/* Русская версия: интерфейс. Расчёты в ru-calc.js. */
import { pensionAge, ndfl, nds, overtime, ipoteka } from './ru-calc.js';

const f2 = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "฿12" · "" → संख्या; खाली → undefined */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  let t = String(f.value).replace(/[₽%\s]/g, '');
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
  vozrast(f) {
    const year = val(f, 'year'); if (empty(year)) return clear(f);
    const r = pensionAge({ sex: f.elements.sex.value, year });
    if (!r) return say(f, 'Проверьте год рождения (1930–2010).');
    if (!r.exact) return say(f, 'Для этого года рождения действует переходный график. Точный срок смотрите в таблице СФР или на Госуслугах.');
    show(f, r.age + ' лет', 'Пенсионный возраст', [['Год выхода на пенсию', String(r.retYear)]]);
  },
  ndfl(f) {
    const monthly = val(f, 'monthly'), months = val(f, 'months') ?? 12; if (empty(monthly)) return clear(f);
    const r = ndfl({ monthly, months });
    if (!r) return say(f, 'Проверьте числа: доход больше 0, месяцев от 1 до 12.');
    show(f, f0.format(r.tax), 'НДФЛ за год (оценка)', [['Доход за год', f0.format(r.income)], ['Средняя ставка', String(r.average).replace('.', ',') + '%'], ['На руки за год', f0.format(r.net)]]);
  },
  overtime(f) {
    const monthly = val(f, 'monthly'), monthHours = val(f, 'monthHours') ?? 165, hours = val(f, 'hours'); if (empty(monthly, hours)) return clear(f);
    const r = overtime({ monthly, monthHours, hours });
    if (!r) return say(f, 'Проверьте числа: оклад и норма часов больше 0, часы не меньше 0.');
    show(f, f2.format(r.total), 'Оплата сверхурочных', [['Почасовая ставка', f2.format(r.hourly)], ['Первые 2 часа (1,5×)', f2.format(r.first)], ['Остальные часы (2×)', f2.format(r.rest)]]);
  },
  ipoteka(f) {
    const price = val(f, 'price'), down = val(f, 'down') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years'); if (empty(price, aprPct, years)) return clear(f);
    const r = ipoteka({ price, down, aprPct, years });
    if (!r) return say(f, 'Проверьте числа: взнос меньше стоимости, срок 1–40 лет, ставка 0–60%.');
    show(f, f2.format(r.monthly), 'Платёж в месяц (оценка)', [['Сумма кредита', f0.format(r.amount)], ['Платежей', String(r.months)], ['Всего выплат', f0.format(r.totalPaid)], ['Переплата', f0.format(r.totalInterest)]]);
  },
  nds(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = nds({ amount, ratePct: Number(f.elements.rate.value), mode: f.elements.mode.value });
    if (!r) return say(f, 'Введите сумму не меньше 0.');
    show(f, f2.format(r.gross), 'Сумма с НДС', [['Без НДС', f2.format(r.net)], ['НДС', f2.format(r.tax)]]);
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
