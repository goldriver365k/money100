/**
 * Русская версия (ru): портал /ru + страницы /ru/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pensionAge, ndfl, nds, overtime, ipoteka } from '../site/ru/ru-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'ru-fragments');
const OUT = path.join(ROOT, 'site', 'ru');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'Пенсия и пожилые', blurb: 'Пенсионный возраст.' },
  { id: 'work', name: 'Работа и налоги', blurb: 'Сверхурочные и НДФЛ.' },
  { id: 'home', name: 'Жильё и деньги', blurb: 'Ипотека и НДС.' },
];
const ICON = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Правила РФ 2026';
export const PAGES = [
  { slug: 'vozrast-pensii', frag: 'vozrast', cat: 'seniors', icon: 'clock', name: 'Пенсионный возраст',
    short: 'Укажите пол и год рождения — узнайте, в каком году выходить на пенсию.',
    title: 'Калькулятор пенсионного возраста 2026: 65 и 60 лет | HelloLife365',
    description: 'Узнайте пенсионный возраст и год выхода на пенсию по году рождения: 65 лет для мужчин и 60 лет для женщин после переходного периода. Бесплатно и просто.',
    h1: 'Когда я выхожу на пенсию?', lead: 'Выберите пол и введите год рождения.',
    how: ['Выберите пол.', 'Введите год рождения.', 'Посмотрите возраст и год выхода на пенсию.'],
    example: () => { const r = pensionAge({ sex: 'm', year: 1964 }); return `Мужчина, родившийся в 1964 году: пенсионный возраст ${r.age} лет, выход на пенсию в ${r.retYear} году.`; },
    faq: [['Какой возраст сейчас?', 'После переходного периода — 65 лет для мужчин и 60 лет для женщин.'], ['Что с более ранними годами рождения?', 'Для них действует переходный график. Точный срок есть в таблице СФР.']],
    related: ['overtime', 'ndfl', 'ipoteka'] },
  { slug: 'overtime', frag: 'overtime', cat: 'work', icon: 'money', name: 'Оплата сверхурочных',
    short: 'Первые 2 часа — 1,5×, дальше — 2× (ст. 152 ТК РФ).',
    title: 'Калькулятор сверхурочных: 1,5× и 2× по ст. 152 ТК РФ | HelloLife365',
    description: 'Рассчитайте оплату сверхурочной работы: первые два часа в полуторном, остальные в двойном размере. Бесплатно и просто.',
    h1: 'Сверхурочная работа', lead: 'Введите оклад, норму часов и число сверхурочных часов.',
    how: ['Введите оклад.', 'Укажите норму часов месяца и сверхурочные часы.', 'Посмотрите почасовую ставку и доплату.'],
    example: () => { const r = overtime({ monthly: 80000, monthHours: 160, hours: 5 }); return `Оклад 80 000 ₽, норма 160 часов, 5 часов сверхурочно: ставка ${eur2(r.hourly)} в час, оплата ${eur2(r.total)}.`; },
    faq: [['Как оплачиваются сверхурочные?', 'Первые два часа — не менее 1,5×, далее — не менее 2×.']],
    related: ['ndfl', 'vozrast-pensii', 'ipoteka'] },
  { slug: 'ndfl', frag: 'ndfl', cat: 'work', icon: 'percent', name: 'НДФЛ 2026',
    short: 'Прогрессивная шкала: 13%, 15%, 18%, 20%, 22%.',
    title: 'Калькулятор НДФЛ 2026: прогрессивная шкала | HelloLife365',
    description: 'Рассчитайте НДФЛ по прогрессивной шкале с 2025 года: 13% до 2,4 млн ₽, затем 15%, 18%, 20% и 22%. Бесплатно и просто.',
    h1: 'НДФЛ за год', lead: 'Введите доход за месяц.',
    how: ['Введите ежемесячный доход.', 'Укажите число месяцев.', 'Посмотрите налог и доход после налога.'],
    example: () => { const r = ndfl({ monthly: 300000 }); return `Доход 300 000 ₽ в месяц: за год ${f0.format(r.income)}, НДФЛ ${f0.format(r.tax)} (в среднем ${r.average}%), на руки ${f0.format(r.net)}.`; },
    faq: [['Какая шкала?', '13% до 2,4 млн ₽ в год, 15% до 5 млн, 18% до 20 млн, 20% до 50 млн, 22% свыше.'], ['Учтены ли вычеты?', 'Нет.']],
    related: ['overtime', 'vozrast-pensii', 'nds'] },
  { slug: 'ipoteka', frag: 'ipoteka', cat: 'home', icon: 'house', name: 'Ипотечный калькулятор',
    short: 'Ежемесячный платёж, переплата и общая сумма.',
    title: 'Ипотечный калькулятор: платёж и переплата | HelloLife365',
    description: 'Рассчитайте ежемесячный платёж по ипотеке, общую сумму и переплату по стоимости жилья, взносу, ставке и сроку. Бесплатно и просто.',
    h1: 'Платёж по ипотеке', lead: 'Введите стоимость, взнос, ставку и срок.',
    how: ['Введите стоимость и первоначальный взнос.', 'Введите ставку и срок.', 'Посмотрите платёж и переплату.'],
    example: () => { const r = ipoteka({ price: 8000000, down: 2000000, aprPct: 12, years: 20 }); return `Жильё 8 000 000 ₽, взнос 2 000 000 ₽, 12% годовых, 20 лет: платёж ${eur2(r.monthly)} в месяц, переплата ${f0.format(r.totalInterest)}.`; },
    faq: [['Какой платёж?', 'Аннуитетный: одинаковый каждый месяц.'], ['Что не учтено?', 'Страховка, комиссии и льготные программы.']],
    related: ['nds', 'ndfl', 'overtime'] },
  { slug: 'nds', frag: 'nds', cat: 'home', icon: 'coin', name: 'Калькулятор НДС',
    short: 'Добавить или выделить НДС: 22%, 10%, 0%.',
    title: 'Калькулятор НДС 22% с 2026 года | HelloLife365',
    description: 'Добавьте или выделите НДС: основная ставка 22% с 2026 года, 10% и 0%. Сумма без НДС, налог и итог. Бесплатно и просто.',
    h1: 'Калькулятор НДС', lead: 'Введите сумму, ставку и направление расчёта.',
    how: ['Выберите направление.', 'Введите сумму и ставку.', 'Посмотрите сумму без НДС, налог и итог.'],
    example: () => { const r = nds({ amount: 1000, ratePct: 22 }); return `1 000 ₽ плюс НДС 22%: налог ${eur2(r.tax)}, итого ${eur2(r.gross)}.`; },
    faq: [['Какая основная ставка?', 'С 2026 года — 22%.']],
    related: ['ipoteka', 'ndfl', 'overtime'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="ru">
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
  <meta property="og:locale" content="ru_RU">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/ru/ru-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Перейти к основному содержанию</a>
  <header class="top">
    <a class="brand" href="/ru">HelloLife365 · Калькуляторы на каждый день</a>
  </header>
  <nav class="cat-nav" aria-label="Категории калькуляторов">
    <a href="/ru"${current === 'hub' ? ' aria-current="page"' : ''}>Все калькуляторы</a>
${CATEGORIES.map((c) => `    <a href="/ru#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Все результаты — оценка. Официальные данные у СФР, ФНС и вашего банка. Это не юридическая, налоговая или финансовая консультация.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/ru/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Калькуляторы для России: пенсионный возраст, НДФЛ, ипотека, НДС | HelloLife365';
  const description = `Бесплатные и простые калькуляторы для повседневной жизни в России: пенсионный возраст, НДФЛ, сверхурочные, ипотека и НДС. Всего ${PAGES.length}, сначала для пожилых.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Калькуляторы для России</h1>
    <p class="lead">${PAGES.length} бесплатных калькуляторов, сначала для пожилых. Введённые числа остаются на вашем устройстве.</p>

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
    <p class="crumbs"><a href="/ru">Все калькуляторы</a> › <a href="/ru#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Как пользоваться</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Пример</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Частые вопросы</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Похожие калькуляторы</h2>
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
console.log(`러시아판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
