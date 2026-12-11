/* 미국판 생활 계산기 화면 연결. 계산은 us-calc.js, 여기서는 입력 읽기·결과 표시·나라 기억만 한다. */
import { tip, salesTax, loan, mortgage, payFromHourly, payFromYearly, convert, UNITS } from './us-calc.js';
import { savings, paycheck, socialSecurity, medicare, rmd, overtime, federalTax, selfEmployment } from './us-calc.js';

// '한국 버전'을 직접 누르면 그 선택을 기억해 다음부터 자동으로 미국판을 열지 않는다.
// (미국판이 열렸다는 이유만으로 '미국'을 저장하지는 않는다: 여행 중이던 사용자가 돌아와도 한국 홈이 열려야 한다)
document.getElementById('to-korea')?.addEventListener('click', () => { try { localStorage.setItem('hl_country', 'kr'); } catch { /* */ } });

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dec = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** "1,234.5" · "$12" · "" 모두 받아서 숫자로. 비어 있으면 undefined, 숫자가 아니면 NaN */
function val(form, name) {
  const f = form.elements[name]; if (!f) return undefined;
  const t = String(f.value).replace(/[$,%\s,]/g, '');
  return t === '' ? undefined : Number(t);
}
function show(form, big, bigLabel, rows) {
  const box = form.querySelector('.result'); box.replaceChildren();
  const b = el('div', 'big', big); b.prepend(el('small', '', bigLabel)); box.append(b);
  if (rows?.length) { const dl = el('dl'); rows.forEach(([k, v]) => { dl.append(el('dt', '', k), el('dd', '', v)); }); box.append(dl); }
}
function say(form, msg) { const box = form.querySelector('.result'); box.replaceChildren(el('p', 'warn', msg)); if (!msg) box.replaceChildren(); }
const clear = (form) => form.querySelector('.result').replaceChildren();
const empty = (...vs) => vs.some((v) => v === undefined);

const run = {
  overtime(f) {
    const hourly = val(f, 'hourly'), hours = val(f, 'hours'); if (empty(hourly, hours)) return clear(f);
    const r = overtime({ hourly, hours });
    if (!r) return say(f, 'Please check the numbers: hours per week can be up to 168.');
    show(f, usd.format(r.total), 'Pay for the week (before taxes)', [['Regular pay (' + dec.format(r.regularHours) + ' hours)', usd.format(r.regularPay)], ['Overtime pay (' + dec.format(r.overtimeHours) + ' hours × 1.5)', usd.format(r.overtimePay)], ['Overtime rate per hour', usd.format(r.overtimeRate)]]);
  },
  fedtax(f) {
    const income = val(f, 'income'); if (empty(income)) return clear(f);
    const r = federalTax({ income, status: f.elements.status.value });
    if (!r) return say(f, 'Please enter an income of $0 or more.');
    show(f, usd.format(r.tax), 'Estimated federal income tax for the year', [['Standard deduction', '−' + usd.format(r.standardDeduction)], ['Taxable income', usd.format(r.taxable)], ['Share of your income paid in tax', r.effectiveRate + '%'], ['Tax bracket for your last dollar', r.marginalRate + '%'], ['Income after federal tax', usd.format(r.afterTax)]]);
  },
  se(f) {
    const netProfit = val(f, 'netProfit'); if (empty(netProfit)) return clear(f);
    const r = selfEmployment({ netProfit, wages: val(f, 'wages') ?? 0 });
    if (!r) return say(f, 'Please enter numbers of $0 or more.');
    if (r.belowMinimum) return say(f, 'Self-employment tax applies when your net earnings are $400 or more.');
    show(f, usd.format(r.total), 'Self-employment tax for the year', [['Social Security (12.4%)', usd.format(r.socialSecurity)], ['Medicare (2.9%)', usd.format(r.medicare)], ['Half you can deduct from income', usd.format(r.deduction)]]);
  },
  ss(f) {
    const birthYear = val(f, 'birthYear'), benefit = val(f, 'benefit'); if (empty(birthYear, benefit)) return clear(f);
    const r = socialSecurity({ birthYear, benefitAtFra: benefit });
    if (!r) return say(f, 'Please enter a birth year from 1943 to 2010 and a monthly benefit above $0.');
    const fra = `${r.fraYears}${r.fraExtraMonths ? ` and ${r.fraExtraMonths} months` : ''}`;
    show(f, `Full retirement age: ${fra}`, 'Your full retirement age', r.rows.map((x) => [`Start at ${x.age}`, `${usd.format(x.monthly).replace('.00', '')} a month (${Math.round(x.factor * 1000) / 10}%)`]));
  },
  medicare(f) {
    const spend = val(f, 'spend') ?? 0;
    const r = medicare({ outpatientSpend: spend });
    if (!r) return say(f, 'Please enter 0 or more.');
    show(f, usd.format(r.total), 'Estimated Part B cost for the year', [['Monthly premium ($' + r.monthly + ' × 12)', usd.format(r.premiums)], ['Deductible paid', usd.format(r.deductible)], ['20% of costs after deductible', usd.format(r.coinsurance)]]);
  },
  rmd(f) {
    const age = val(f, 'age'), balance = val(f, 'balance'); if (empty(age, balance)) return clear(f);
    const r = rmd({ age, balance });
    if (!r) return say(f, 'Please check the numbers: age and a balance of $0 or more.');
    if (!r.required) return say(f, 'No required withdrawal yet. Withdrawals start the year you turn 73 (75 if you were born in 1960 or later).');
    show(f, usd.format(r.amount), 'Required withdrawal this year', [['Divisor for age ' + Math.min(Math.floor(age), 120) + (age >= 120 ? '+' : ''), String(r.divisor)], ['About per month', usd.format(r.monthly)]]);
  },
  paycheck(f) {
    const amount = val(f, 'amount'); if (empty(amount)) return clear(f);
    const r = paycheck({ amount, basis: f.elements.basis.value, frequency: f.elements.frequency.value, status: f.elements.status.value, retirement: val(f, 'retirement') ?? 0, health: val(f, 'health') ?? 0, statePct: val(f, 'statePct') ?? 0 });
    if (!r) return say(f, 'Please check the numbers: pre-tax deductions cannot be more than your pay, and the state rate must be between 0 and 25.');
    const p = r.perPaycheck, y = r.year;
    show(f, usd.format(p.net), 'Take-home pay per paycheck (estimate)', [
      ['Pay before taxes', usd.format(p.gross)], ['Federal income tax', '−' + usd.format(p.federal)], ['Social Security', '−' + usd.format(p.socialSecurity)], ['Medicare', '−' + usd.format(p.medicare)],
      ...(p.state ? [['State and local tax', '−' + usd.format(p.state)]] : []), ...(p.retirement ? [['Retirement (pre-tax)', '−' + usd.format(p.retirement)]] : []), ...(p.health ? [['Health insurance (pre-tax)', '−' + usd.format(p.health)]] : []),
      ['Take-home per year', usd.format(y.net)], ['Taxes as share of pay', r.taxRate + '%'], ['Paychecks per year', String(r.periods)]]);
  },
  tip(f) {
    const bill = val(f, 'bill'), tipPct = val(f, 'tipPct'), people = val(f, 'people') ?? 1;
    if (empty(bill)) return clear(f);
    const r = tip({ bill, tipPct: tipPct ?? 0, people });
    if (!r) return say(f, 'Please check the numbers: the bill must be 0 or more and people must be 1 or more.');
    show(f, usd.format(r.perPerson), people > 1 ? 'Each person pays' : 'Total to pay', [['Tip', usd.format(r.tip)], ['Total with tip', usd.format(r.total)], ...(people > 1 ? [['Tip per person', usd.format(r.tipPerPerson)]] : [])]);
  },
  sales(f) {
    const price = val(f, 'price'), taxPct = val(f, 'taxPct'), discountPct = val(f, 'discountPct') ?? 0;
    if (empty(price, taxPct)) return clear(f);
    const r = salesTax({ price, taxPct, discountPct });
    if (!r) return say(f, 'Please check the numbers: the discount must be between 0 and 100.');
    show(f, usd.format(r.total), 'You pay', [['Discount', usd.format(r.discount)], ['Price after discount', usd.format(r.subtotal)], ['Sales tax', usd.format(r.tax)]]);
  },
  mortgage(f) {
    const v = { homePrice: val(f, 'homePrice'), downPayment: val(f, 'downPayment') ?? 0, aprPct: val(f, 'aprPct'), years: val(f, 'years'), propertyTaxPct: val(f, 'propertyTaxPct') ?? 0, insuranceYear: val(f, 'insuranceYear') ?? 0 };
    if (empty(v.homePrice, v.aprPct)) return clear(f);
    const r = mortgage(v);
    if (!r) return say(f, 'Please check the numbers: the down payment must be less than the home price.');
    show(f, usd.format(r.monthlyTotal), 'Estimated monthly payment', [['Loan and interest', usd.format(r.principalInterest)], ['Property tax', usd.format(r.propertyTax)], ['Home insurance', usd.format(r.insurance)], ['Loan amount', usd.format(r.loanAmount)], ['Down payment', r.downPct + '%'], ['Total interest over the loan', usd.format(r.totalInterest)]]);
  },
  loan(f) {
    const principal = val(f, 'principal'), aprPct = val(f, 'aprPct'), years = val(f, 'years');
    if (empty(principal, aprPct, years)) return clear(f);
    const r = loan({ principal, aprPct, years });
    if (!r) return say(f, 'Please check the numbers: amount and years must be more than 0.');
    show(f, usd.format(r.monthly), 'Monthly payment', [['Number of payments', String(r.months)], ['Total you pay back', usd.format(r.totalPaid)], ['Total interest', usd.format(r.totalInterest)]]);
  },
  pay(f) {
    const amount = val(f, 'amount'), hoursPerWeek = val(f, 'hoursPerWeek'), weeksPerYear = val(f, 'weeksPerYear');
    if (empty(amount, hoursPerWeek, weeksPerYear)) return clear(f);
    const hourlyMode = f.elements.mode.value === 'hourly';
    const r = hourlyMode ? payFromHourly({ hourly: amount, hoursPerWeek, weeksPerYear }) : payFromYearly({ yearly: amount, hoursPerWeek, weeksPerYear });
    if (!r) return say(f, 'Please check the numbers: hours per week up to 168, weeks per year up to 53.');
    show(f, hourlyMode ? usd.format(r.yearly) : usd.format(r.hourly), hourlyMode ? 'Per year (before taxes)' : 'Per hour (before taxes)',
      [...(hourlyMode ? [] : [['Per year', usd.format(r.yearly)]]), ['Per month', usd.format(r.monthly)], ['Every 2 weeks', usd.format(r.biweekly)], ['Per week', usd.format(r.weekly)], ...(hourlyMode ? [['Per hour', usd.format(r.hourly)]] : [])]);
  },
  units(f) {
    const value = val(f, 'value'); if (empty(value)) return clear(f);
    const category = f.elements.category.value, from = f.elements.from.value, to = f.elements.to.value;
    const r = convert({ category, value, from, to });
    if (r === null) return say(f, 'Please enter a number.');
    const u = UNITS[category].units;
    show(f, `${dec.format(r)} ${u[to][0]}`, `${dec.format(value)} ${u[from][0]} equals`);
  },
  save(f) {
    const initial = val(f, 'initial') ?? 0, monthly = val(f, 'monthly') ?? 0, aprPct = val(f, 'aprPct'), years = val(f, 'years');
    if (empty(aprPct, years)) return clear(f);
    const r = savings({ initial, monthly, aprPct, years });
    if (!r) return say(f, 'Please enter a starting amount or a monthly amount, and check the other numbers.');
    show(f, usd.format(r.future), `After ${dec.format(years)} years`, [['Money you put in', usd.format(r.contributed)], ['Interest earned', usd.format(r.interest)]]);
  },
};

document.querySelectorAll('form.calc').forEach((f) => {
  if (!run[f.dataset.calc]) return;
  const go = () => run[f.dataset.calc](f);
  f.addEventListener('input', go); f.addEventListener('change', go);
  f.addEventListener('submit', (e) => { e.preventDefault(); go(); });
});

// 팁 퍼센트 버튼
const tipForm = document.querySelector('[data-calc="tip"]');
if (tipForm) {
function markTip() { tipForm.querySelectorAll('[data-set="tipPct"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.val) === val(tipForm, 'tipPct')))); }
tipForm.querySelectorAll('[data-set="tipPct"]').forEach((b) => b.addEventListener('click', () => { tipForm.elements.tipPct.value = b.dataset.val; markTip(); run.tip(tipForm); }));
tipForm.elements.tipPct.addEventListener('input', markTip); markTip();
}

// 대출 탭 (화살표 키로도 이동)
const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
function selectTab(t) {
  tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => selectTab(t));
  t.addEventListener('keydown', (e) => {
    const n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length : -1;
    if (n >= 0) { e.preventDefault(); tabs[n].focus(); selectTab(tabs[n]); }
  });
});

// 단위 변환 선택 목록
const uf = document.querySelector('[data-calc="units"]');
if (uf) {
const catSel = uf.elements.category, fromSel = uf.elements.from, toSel = uf.elements.to;
Object.entries(UNITS).forEach(([k, c]) => catSel.append(new Option(c.label, k)));
function fillUnits() {
  const c = UNITS[catSel.value]; fromSel.replaceChildren(); toSel.replaceChildren();
  Object.entries(c.units).forEach(([k, [name]]) => { fromSel.append(new Option(name, k)); toSel.append(new Option(name, k)); });
  fromSel.value = c.defaults[0]; toSel.value = c.defaults[1];
}
catSel.addEventListener('change', fillUnits); fillUnits();
}
