/**
 * النسخة العربية (ar): بوابة /sa + صفحات /sa/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { endOfService, zakat, overtime, vat, mortgage } from '../site/sa/sa-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'sa-fragments');
const OUT = path.join(ROOT, 'site', 'sa');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'التقاعد وكبار السن', blurb: 'مكافأة نهاية الخدمة والزكاة.' },
  { id: 'work', name: 'العمل والأجور', blurb: 'العمل الإضافي.' },
  { id: 'home', name: 'السكن والمال', blurb: 'التمويل العقاري وضريبة القيمة المضافة.' },
];
const ICON = {
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
};
const BASIS = 'أنظمة السعودية 2026';
export const PAGES = [
  { slug: 'end-of-service', frag: 'eos', cat: 'seniors', icon: 'money', name: 'مكافأة نهاية الخدمة',
    short: 'احسب مكافأتك من آخر أجر وسنوات الخدمة.',
    title: 'حاسبة مكافأة نهاية الخدمة في السعودية | HelloLife365',
    description: 'احسب مكافأة نهاية الخدمة: نصف شهر عن كل سنة من أول خمس سنوات وشهر عن كل سنة بعدها، مع تخفيض الاستقالة. مجانية وسهلة.',
    h1: 'مكافأة نهاية الخدمة', lead: 'أدخل آخر أجر ومدة الخدمة.',
    how: ['اختر سبب انتهاء العمل.', 'أدخل آخر أجر شهري وسنوات الخدمة.', 'اطلع على المكافأة التقديرية.'],
    example: () => { const r = endOfService({ wage: 10000, years: 8 }); return `أجر 10,000 ريال وخدمة 8 سنوات: المكافأة ${f0.format(r.amount)} (نصف شهر لأول 5 سنوات وشهر لكل سنة بعدها).`; },
    faq: [['كيف تُحسب المكافأة؟', 'نصف شهر عن كل سنة من أول خمس سنوات، وشهر كامل عن كل سنة بعد ذلك.'], ['وإذا استقال العامل؟', 'تُخفَّض المكافأة بحسب مدة الخدمة: لا شيء قبل سنتين، ثلث، ثلثان، ثم كاملة بعد عشر سنوات.']],
    related: ['zakat', 'overtime', 'mortgage'] },
  { slug: 'zakat', frag: 'zakat', cat: 'seniors', icon: 'coin', name: 'زكاة المال',
    short: 'قدّر زكاة النقود والمدخرات (2.5%).',
    title: 'حاسبة زكاة المال: 2.5% عند بلوغ النصاب | HelloLife365',
    description: 'قدّر زكاة المال والمدخرات: 2.5% إذا بلغ المال النصاب وحال عليه الحول. مجانية وسهلة.',
    h1: 'زكاة المال', lead: 'أدخل المال والنصاب.',
    how: ['أدخل مقدار المال الذي حال عليه الحول.', 'أدخل قيمة النصاب الحالية.', 'اطلع على مقدار الزكاة.'],
    example: () => { const r = zakat({ wealth: 200000, nisab: 20000 }); return `مال 200,000 ريال والنصاب 20,000 ريال: الزكاة ${f0.format(r.zakat)}.`; },
    faq: [['كم نسبة الزكاة؟', '2.5% من المال إذا بلغ النصاب وحال عليه الحول.'], ['هل تشمل الأسهم والذهب؟', 'هذه الصفحة للنقود والمدخرات فقط.']],
    related: ['end-of-service', 'mortgage', 'vat'] },
  { slug: 'overtime', frag: 'overtime', cat: 'work', icon: 'clock', name: 'أجر العمل الإضافي',
    short: 'أجر الساعة وأجر الساعة الإضافية بزيادة 50%.',
    title: 'حاسبة العمل الإضافي: أجر الساعة + 50% | HelloLife365',
    description: 'احسب أجر العمل الإضافي: أجر الساعة = الأجر الشهري ÷ 30 ÷ 8 مع زيادة 50%. مجانية وسهلة.',
    h1: 'العمل الإضافي', lead: 'أدخل الأجر الشهري وساعات العمل الإضافي.',
    how: ['أدخل الأجر الشهري.', 'أدخل ساعات العمل الإضافي.', 'اطلع على أجر الساعة والمبلغ الإجمالي.'],
    example: () => { const r = overtime({ monthly: 6000, hours: 10 }); return `أجر 6,000 ريال (الساعة ${eur2(r.hourly)}) و10 ساعات إضافية: ${eur2(r.total)}.`; },
    faq: [['ما نسبة الزيادة؟', '50% فوق أجر الساعة. هذه القاعدة لم نتحقق منها من مصدر رسمي.']],
    related: ['end-of-service', 'vat', 'mortgage'] },
  { slug: 'mortgage', frag: 'mortgage', cat: 'home', icon: 'house', name: 'قسط التمويل العقاري',
    short: 'القسط الشهري وإجمالي السداد والربح.',
    title: 'حاسبة التمويل العقاري: القسط الشهري والربح | HelloLife365',
    description: 'احسب القسط الشهري وإجمالي السداد والربح للتمويل العقاري من السعر والدفعة الأولى والنسبة والمدة. مجانية وسهلة.',
    h1: 'القسط الشهري للتمويل العقاري', lead: 'أدخل السعر والدفعة الأولى والنسبة والمدة.',
    how: ['أدخل السعر والدفعة الأولى.', 'أدخل النسبة والمدة.', 'اطلع على القسط وإجمالي السداد والربح.'],
    example: () => { const r = mortgage({ price: 1000000, down: 200000, aprPct: 5, years: 25 }); return `عقار بمليون ريال ودفعة أولى 200,000 ونسبة 5% ومدة 25 سنة: تمويل ${f0.format(r.amount)}، القسط ${eur2(r.monthly)} شهريًا، إجمالي الربح ${f0.format(r.totalProfit)}.`; },
    faq: [['هل النسبة ثابتة؟', 'نعم، يفترض الحساب نسبة ثابتة.'], ['هل الرسوم مشمولة؟', 'لا: الرسوم والتأمين غير مشمولة.']],
    related: ['vat', 'zakat', 'end-of-service'] },
  { slug: 'vat', frag: 'vat', cat: 'home', icon: 'percent', name: 'ضريبة القيمة المضافة',
    short: 'أضف الضريبة أو استخرجها (15%).',
    title: 'حاسبة ضريبة القيمة المضافة 15% في السعودية | HelloLife365',
    description: 'أضف ضريبة القيمة المضافة أو استخرجها: النسبة الأساسية 15%. المبلغ بدون ضريبة والضريبة والإجمالي فورًا. مجانية وسهلة.',
    h1: 'ضريبة القيمة المضافة', lead: 'أدخل المبلغ واختر النسبة والاتجاه.',
    how: ['اختر اتجاه الحساب.', 'أدخل المبلغ واختر النسبة.', 'اطلع على المبلغ بدون ضريبة والضريبة والإجمالي.'],
    example: () => { const r = vat({ amount: 1000, ratePct: 15 }); return `1,000 ريال مع ضريبة 15%: الضريبة ${eur2(r.tax)}، الإجمالي ${eur2(r.gross)}.`; },
    faq: [['ما النسبة الحالية؟', '15% للنسبة الأساسية.']],
    related: ['mortgage', 'zakat', 'overtime'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="ar" dir="rtl">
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
  <meta property="og:locale" content="ar_SA">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/sa/sa-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">انتقل إلى المحتوى الرئيسي</a>
  <header class="top">
    <a class="brand" href="/sa">HelloLife365 · حاسبات الحياة اليومية</a>
  </header>
  <nav class="cat-nav" aria-label="فئات الحاسبات">
    <a href="/sa"${current === 'hub' ? ' aria-current="page"' : ''}>كل الحاسبات</a>
${CATEGORIES.map((c) => `    <a href="/sa#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">جميع النتائج تقديرية. البيانات الرسمية لدى الجهات المختصة ولدى بنكك. ليست استشارة قانونية أو ضريبية أو مالية.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/sa/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'حاسبات السعودية: مكافأة نهاية الخدمة، الزكاة، العمل الإضافي، التمويل العقاري، ضريبة القيمة المضافة | HelloLife365';
  const description = `حاسبات مجانية وسهلة للحياة اليومية في السعودية: مكافأة نهاية الخدمة والزكاة والعمل الإضافي والتمويل العقاري وضريبة القيمة المضافة. ${PAGES.length} حاسبات، وكبار السن أولًا.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>حاسبات السعودية</h1>
    <p class="lead">${PAGES.length} حاسبات مجانية، وكبار السن أولًا. الأرقام التي تدخلها تبقى على جهازك.</p>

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
    <p class="crumbs"><a href="/sa">كل الحاسبات</a> › <a href="/sa#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">طريقة الاستخدام</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">مثال</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">أسئلة شائعة</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">حاسبات ذات صلة</h2>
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
console.log(`사우디아라비아판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
