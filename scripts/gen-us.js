/**
 * 미국판 페이지 생성: /us (분야별 허브) + /us/<slug> (계산기별 페이지).
 * 폼 조각은 scripts/us-fragments/<id>.html, 계산은 site/us/us-calc.js, 화면 연결은 site/us/us-page.js.
 * 실행: node scripts/gen-us.js (npm run gen 에도 포함)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { socialSecurity, medicare, rmd, overtime, federalTax, selfEmployment, tip, salesTax, mortgage, savings, payFromHourly, paycheck } from '../site/us/us-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'us-fragments');
const OUT = path.join(ROOT, 'site', 'us');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const usd = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n).replace('.00', '');
const usd2 = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

export const CATEGORIES = [
  { id: 'seniors', name: 'Seniors', blurb: 'Retirement, Social Security and Medicare.' },
  { id: 'work', name: 'Work & Pay', blurb: 'Paychecks, hourly pay and overtime.' },
  { id: 'taxes', name: 'Taxes', blurb: 'Federal income tax, self-employment tax and sales tax.' },
  { id: 'home', name: 'Home & Loans', blurb: 'Mortgage and car loan payments.' },
  { id: 'everyday', name: 'Everyday', blurb: 'Tips, units and savings.' },
];

const ICON = {
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4 4 0 0 1 12 7.6a4 4 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  doc: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h6M9.5 15.5h6"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  receipt: '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  ruler: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  chat: '<path d="M4 5.5h16v10H9l-5 4z"/>',
};

const BASIS = '2026 U.S. rules';
export const PAGES = [
  { slug: 'social-security', frag: 'ss', cat: 'seniors', icon: 'shield', name: 'Social Security Start Age Calculator',
    short: 'See how your monthly check changes if you start between age 62 and 70.',
    title: 'Social Security Calculator: Best Age to Start (62 to 70) | HelloLife365',
    description: 'See how much your monthly Social Security check changes if you start at 62, your full retirement age, or 70. Free, simple calculator.',
    h1: 'Social Security: When to Start', lead: 'Type your birth year and your benefit at full retirement age. You will see the monthly amount for every starting age from 62 to 70.',
    how: ['Find your benefit at full retirement age in your my Social Security account at ssa.gov.', 'Enter the year you were born and that monthly amount.', 'Compare the monthly check for each starting age. Starting earlier means a smaller check for life; waiting means a larger one.'],
    example: () => { const r = socialSecurity({ birthYear: 1960, benefitAtFra: 2000 }); return `Born in 1960 with $2,000 a month at full retirement age (67): starting at 62 gives ${usd(r.rows[0].monthly)} a month, and waiting until 70 gives ${usd(r.rows[8].monthly)} a month.`; },
    faq: [['What is full retirement age?', 'It is the age when you get 100% of your benefit. It is 66 for people born 1943–1954 and rises to 67 for those born in 1960 or later.'], ['Does working lower my check?', 'If you start before full retirement age and earn more than $24,480 in 2026, Social Security holds back $1 for every $2 above that limit. The held-back money is added back later.'], ['Is the check taxed?', 'Part of it can be. This calculator does not include taxes on benefits.']],
    related: ['medicare', 'rmd', 'federal-income-tax'] },
  { slug: 'medicare', frag: 'medicare', cat: 'seniors', icon: 'heart', name: 'Medicare Part B Cost Calculator',
    short: 'Estimate your yearly Part B premium, deductible and 20% share.',
    title: 'Medicare Part B Cost Calculator 2026: Premium and Deductible | HelloLife365',
    description: 'Estimate your 2026 Medicare Part B costs: the $202.90 monthly premium, $283 deductible and 20% coinsurance. Free and simple.',
    h1: 'Medicare Part B Cost for the Year', lead: 'Add up your yearly Part B cost: the premium, the deductible, and your 20% share of covered care.',
    how: ['Leave the box empty to see only the yearly premium.', 'Or enter the covered outpatient care you expect in a year.', 'Read the total and how it breaks down.'],
    example: () => { const r = medicare({ outpatientSpend: 1283 }); return `With $1,283 of covered outpatient care: premium ${usd2(r.premiums)} + deductible ${usd2(r.deductible)} + 20% share ${usd2(r.coinsurance)} = ${usd2(r.total)} for the year.`; },
    faq: [['What does Part B cover?', 'Doctor visits, outpatient care, lab tests and many preventive services.'], ['Do higher incomes pay more?', 'Yes. Higher-income members pay an extra amount (IRMAA). This calculator shows the standard premium only.'], ['What about drug coverage?', 'Prescription drugs are covered by Part D plans, which are separate and not included here.']],
    related: ['social-security', 'rmd', 'federal-income-tax'] },
  { slug: 'rmd', frag: 'rmd', cat: 'seniors', icon: 'clock', name: 'RMD Calculator (Required Withdrawal)',
    short: 'Find out how much you must withdraw from an IRA or 401(k) this year.',
    title: 'RMD Calculator: Required Minimum Distribution | HelloLife365',
    description: 'Calculate your required minimum distribution (RMD) from a traditional IRA or 401(k) using the IRS Uniform Lifetime Table. Free and simple.',
    h1: 'Required Withdrawal From Retirement Accounts (RMD)', lead: 'Enter the age you turn this year and your account balance on December 31 of last year.',
    how: ['Enter the age you reach this year.', 'Enter the account balance as of December 31 of last year.', 'The calculator divides the balance by the IRS divisor for your age.'],
    example: () => { const r = rmd({ age: 75, balance: 400000 }); return `Turning 75 with $400,000 in the account: divisor ${r.divisor}, so the required withdrawal is ${usd2(r.amount)} for the year.`; },
    faq: [['When do withdrawals start?', 'The year you turn 73 (75 if you were born in 1960 or later). The first one can wait until April 1 of the next year.'], ['Do Roth IRAs have RMDs?', 'Not during your lifetime.'], ['What if I miss one?', 'There can be a penalty tax. Talk with your account provider or a tax professional.']],
    related: ['social-security', 'federal-income-tax', 'medicare'] },
  { slug: 'take-home-pay', frag: 'paycheck', cat: 'work', icon: 'money', name: 'Take-Home Pay Calculator',
    short: 'Estimate your paycheck after federal tax, Social Security and Medicare.',
    title: 'Take-Home Pay Calculator 2026: Paycheck After Taxes | HelloLife365',
    description: 'Estimate your 2026 paycheck after federal income tax, Social Security and Medicare. Add 401(k), health insurance and a state tax rate.',
    h1: 'Take-Home Pay (Paycheck Estimate)', lead: 'See what is left of your pay after federal income tax, Social Security and Medicare.',
    how: ['Enter your pay and whether it is per year or per paycheck.', 'Choose how often you are paid and your filing status.', 'Add 401(k), health insurance and your state tax rate if you know them.'],
    example: () => { const r = paycheck({ amount: 60000, basis: 'year', frequency: 'biweekly', status: 'single' }); return `A single filer earning $60,000 a year, paid every 2 weeks, takes home about ${usd2(r.perPaycheck.net)} per paycheck (${usd(r.year.net)} a year).`; },
    faq: [['Why is my real paycheck different?', 'This is an estimate. It leaves out credits, other income, extra W-4 withholding and local taxes.'], ['Which states have no income tax on wages?', 'Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington and Wyoming.']],
    related: ['hourly-pay', 'federal-income-tax', 'overtime-pay'] },
  { slug: 'hourly-pay', frag: 'pay', cat: 'work', icon: 'clock', name: 'Hourly to Yearly Pay Calculator',
    short: 'Convert hourly pay to yearly pay, or yearly to hourly.',
    title: 'Hourly to Yearly Salary Calculator | HelloLife365',
    description: 'Convert hourly pay to yearly, monthly, biweekly and weekly pay, or turn a yearly salary into an hourly rate. Free calculator.',
    h1: 'Hourly ⇄ Yearly Pay', lead: 'Turn an hourly rate into yearly pay, or a yearly salary into an hourly rate, before taxes.',
    how: ['Choose whether you know the hourly or the yearly amount.', 'Enter the amount, your hours per week and weeks worked per year.', 'Read the pay for each period.'],
    example: () => { const r = payFromHourly({ hourly: 25, hoursPerWeek: 40, weeksPerYear: 52 }); return `$25 an hour, 40 hours a week, 52 weeks: ${usd(r.yearly)} a year, ${usd2(r.monthly)} a month.`; },
    faq: [['How many hours are in a work year?', 'Full time is usually 40 hours × 52 weeks = 2,080 hours.'], ['Is this before or after taxes?', 'Before taxes. Use the take-home pay calculator for pay after taxes.']],
    related: ['take-home-pay', 'overtime-pay', 'federal-income-tax'] },
  { slug: 'overtime-pay', frag: 'overtime', cat: 'work', icon: 'receipt', name: 'Overtime Pay Calculator',
    short: 'Calculate pay for hours over 40 a week at time and a half.',
    title: 'Overtime Pay Calculator: Time and a Half | HelloLife365',
    description: 'Calculate weekly pay with overtime. Hours over 40 are paid at 1.5 times your hourly rate under federal law. Free calculator.',
    h1: 'Overtime Pay', lead: 'Enter your hourly pay and hours for the week to see regular pay and overtime pay.',
    how: ['Enter your regular hourly pay.', 'Enter all hours you worked in the week.', 'Hours over 40 are paid at 1.5 times your rate.'],
    example: () => { const r = overtime({ hourly: 20, hours: 46 }); return `$20 an hour for 46 hours: ${usd2(r.regularPay)} regular + ${usd2(r.overtimePay)} overtime (6 hours at ${usd2(r.overtimeRate)}) = ${usd2(r.total)} before taxes.`; },
    faq: [['Who gets overtime?', 'Most hourly workers. Some salaried jobs are exempt. Check with the U.S. Department of Labor or your state.'], ['Do states have different rules?', 'Some do, such as daily overtime in California. This calculator uses the federal rule.']],
    related: ['hourly-pay', 'take-home-pay', 'federal-income-tax'] },
  { slug: 'federal-income-tax', frag: 'fedtax', cat: 'taxes', icon: 'doc', name: 'Federal Income Tax Calculator',
    short: 'Estimate your 2026 federal income tax from your yearly income.',
    title: 'Federal Income Tax Calculator 2026 | HelloLife365',
    description: 'Estimate your 2026 federal income tax with the standard deduction and tax brackets. See your effective and bracket rates.',
    h1: 'Federal Income Tax', lead: 'Enter your yearly income and filing status to estimate federal income tax for 2026.',
    how: ['Enter your income for the year before deductions.', 'Choose your filing status.', 'See the tax, your overall rate and your top bracket.'],
    example: () => { const r = federalTax({ income: 60000, status: 'single' }); return `A single filer with $60,000 of income: taxable income ${usd(r.taxable)} after the standard deduction, tax about ${usd(r.tax)} (${r.effectiveRate}% of income, top bracket ${r.marginalRate}%).`; },
    faq: [['Is the standard deduction subtracted?', 'Yes, the 2026 standard deduction for your filing status.'], ['What is left out?', 'Credits, itemized deductions, the extra deduction for people 65 and older, capital gains rates and state taxes.']],
    related: ['take-home-pay', 'self-employment-tax', 'social-security'] },
  { slug: 'self-employment-tax', frag: 'setax', cat: 'taxes', icon: 'percent', name: 'Self-Employment Tax Calculator',
    short: 'Estimate Social Security and Medicare tax if you work for yourself.',
    title: 'Self-Employment Tax Calculator 2026 | HelloLife365',
    description: 'Estimate 2026 self-employment tax (Social Security 12.4% and Medicare 2.9%) for freelancers and small business owners.',
    h1: 'Self-Employment Tax', lead: 'For freelancers, gig workers and small business owners: estimate the yearly Social Security and Medicare tax.',
    how: ['Enter your net profit for the year (income minus business costs).', 'If you also have a regular job, enter those wages.', 'Read the tax and the half you can deduct.'],
    example: () => { const r = selfEmployment({ netProfit: 100000 }); return `$100,000 of net profit: Social Security ${usd2(r.socialSecurity)} + Medicare ${usd2(r.medicare)} = ${usd2(r.total)}.`; },
    faq: [['Why is it 15.3%?', 'Employees pay half of Social Security and Medicare tax and employers pay half. When you work for yourself, you pay both halves, applied to 92.35% of your profit.'], ['Is this the only tax I owe?', 'No. You also owe income tax. Use the federal income tax calculator.']],
    related: ['federal-income-tax', 'take-home-pay', 'sales-tax'] },
  { slug: 'sales-tax', frag: 'sales', cat: 'taxes', icon: 'receipt', name: 'Sales Tax & Discount Calculator',
    short: 'Add sales tax to a price, with an optional discount.',
    title: 'Sales Tax and Discount Calculator | HelloLife365',
    description: 'Calculate the final price with sales tax and a discount. Enter the price, your local tax rate and any percent off.',
    h1: 'Sales Tax & Discount', lead: 'Find the final price after a discount and sales tax.',
    how: ['Enter the price before tax.', 'Enter any discount percent (optional).', 'Enter your local sales tax rate from your receipt.'],
    example: () => { const r = salesTax({ price: 100, taxPct: 8.25, discountPct: 20 }); return `$100 with 20% off and 8.25% tax: discount ${usd2(r.discount)}, tax ${usd2(r.tax)}, you pay ${usd2(r.total)}.`; },
    faq: [['Is the tax added before or after the discount?', 'Stores usually take the discount first, then add tax. This calculator does the same.'], ['What is my tax rate?', 'It differs by state and city. Look at a recent receipt.']],
    related: ['tip-calculator', 'federal-income-tax', 'self-employment-tax'] },
  { slug: 'mortgage-loan', frag: 'home', cat: 'home', icon: 'house', name: 'Mortgage & Car Loan Calculator',
    short: 'Estimate monthly payments for a home or a car loan.',
    title: 'Mortgage and Car Loan Payment Calculator | HelloLife365',
    description: 'Estimate your monthly mortgage payment with property tax and insurance, or the monthly payment on a car or personal loan.',
    h1: 'Home & Car Loan Payment', lead: 'Pick a home or other loan, enter the numbers and see the monthly payment.',
    how: ['Choose Home (mortgage) or Car or other loan.', 'Enter the price or amount, down payment, rate and length.', 'For a home, add property tax and insurance for a fuller monthly estimate.'],
    example: () => { const r = mortgage({ homePrice: 400000, downPayment: 80000, aprPct: 6.5, years: 30, propertyTaxPct: 1.2, insuranceYear: 1800 }); return `A $400,000 home with $80,000 down at 6.5% for 30 years: about ${usd2(r.principalInterest)} for loan and interest, ${usd2(r.monthlyTotal)} a month with tax and insurance.`; },
    faq: [['Does this include mortgage insurance?', 'No. If your down payment is under 20%, your lender may add private mortgage insurance.'], ['Is the rate fixed?', 'This assumes a fixed rate for the whole loan.']],
    related: ['savings-growth', 'take-home-pay', 'sales-tax'] },
  { slug: 'tip-calculator', frag: 'tip', cat: 'everyday', icon: 'chat', name: 'Tip & Split the Bill Calculator',
    short: 'Work out the tip and split the bill between people.',
    title: 'Tip Calculator: Split the Bill | HelloLife365',
    description: 'Calculate a tip at 15%, 18%, 20% or 25% and split the bill between any number of people.',
    h1: 'Tip & Split the Bill', lead: 'Enter the bill, choose a tip and the number of people.',
    how: ['Enter the bill amount.', 'Tap a tip percent or type your own.', 'Enter how many people share the bill.'],
    example: () => { const r = tip({ bill: 84.5, tipPct: 20, people: 2 }); return `An $84.50 bill with a 20% tip shared by 2 people: tip ${usd2(r.tip)}, total ${usd2(r.total)}, ${usd2(r.perPerson)} each.`; },
    faq: [['How much should I tip?', 'At restaurants, 15–20% is common. Check the bill for an automatic gratuity first.']],
    related: ['sales-tax', 'unit-converter', 'savings-growth'] },
  { slug: 'unit-converter', frag: 'units', cat: 'everyday', icon: 'ruler', name: 'Unit & Temperature Converter',
    short: 'Convert pounds, miles, gallons, Fahrenheit and more.',
    title: 'Unit Converter: Miles, Pounds, Gallons, Fahrenheit | HelloLife365',
    description: 'Convert between U.S. and metric units: length, weight, volume, temperature and cooking measures.',
    h1: 'Unit & Temperature Converter', lead: 'Pick what you are converting, type an amount and choose the units.',
    how: ['Choose the kind of unit, such as temperature or weight.', 'Enter the amount.', 'Choose the unit to convert from and to.'],
    example: () => 'For example, 350 degrees Fahrenheit is about 177 degrees Celsius.',
    faq: [['Can I convert recipe measures?', 'Yes. Choose the cooking category for cups, tablespoons and more.']],
    related: ['tip-calculator', 'savings-growth', 'sales-tax'] },
  { slug: 'savings-growth', frag: 'save', cat: 'everyday', icon: 'coin', name: 'Savings Growth Calculator',
    short: 'See how savings grow with monthly deposits and interest.',
    title: 'Savings Growth Calculator | HelloLife365',
    description: 'See how your savings grow with monthly deposits and compound interest over the years.',
    h1: 'Savings Growth', lead: 'Enter what you have, what you add each month and the interest rate.',
    how: ['Enter your starting amount and monthly deposit.', 'Enter the yearly interest rate and number of years.', 'See the final amount and the interest earned.'],
    example: () => { const r = savings({ initial: 10000, monthly: 200, aprPct: 4, years: 10 }); return `$10,000 plus $200 a month at 4% for 10 years grows to about ${usd(r.future)} (you put in ${usd(r.contributed)}).`; },
    faq: [['How often is interest added?', 'Monthly in this calculator.'], ['Are taxes included?', 'No. Interest may be taxable.']],
    related: ['mortgage-loan', 'rmd', 'tip-calculator'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description, urlPath }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <script src="/assets/js/analytics.js" async></script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <!-- seo:start -->
  <meta name="robots" content="noindex, nofollow">
  <!-- seo:end -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:locale" content="en_US">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/us/us-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <a class="brand" href="/us">HelloLife365 · Life Calculator</a>
  </header>
  <nav class="cat-nav" aria-label="Calculator categories">
    <a href="/us"${current === 'hub' ? ' aria-current="page"' : ''}>All calculators</a>
${CATEGORIES.map((c) => `    <a href="/us#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">These are estimates for general information only. Real bills, taxes, rates and fees can differ. This page is not tax, legal, or financial advice.</p>';

const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/us/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Everyday Calculators for Life in the U.S. | HelloLife365';
  const description = `Free, easy calculators for everyday life in the U.S.: Social Security, Medicare, required withdrawals, paychecks, taxes, loans, tips and more. ${PAGES.length} calculators in 5 categories.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Everyday calculators for life in the U.S.</h1>
    <p class="lead">${PAGES.length} free calculators in 5 categories. Pick what you need. Your numbers stay on your device.</p>

${sections}

${foot}
  </main>
</body>
</html>
`;
}

function page(p) {
  const frag = fs.readFileSync(path.join(FRAG, `${p.frag}.html`), 'utf8');
  const related = p.related.map((s) => cardHtml(bySlug[s])).join('\n');
  return `${head({ title: p.title, description: p.description })}
<body>
${top(p.cat)}

  <main id="main" class="wrap">
    <p class="crumbs"><a href="/us">All calculators</a> › <a href="/us#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">How to use it</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Example</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Common questions</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Related calculators</h2>
      <ul class="us-grid">
${related}
      </ul>
    </section>

${foot}
  </main>
</body>
</html>
`;
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), hub());
for (const p of PAGES) {
  fs.mkdirSync(path.join(OUT, p.slug), { recursive: true });
  fs.writeFileSync(path.join(OUT, p.slug, 'index.html'), page(p));
}
console.log(`미국판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
