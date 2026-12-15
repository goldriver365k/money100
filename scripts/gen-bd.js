/**
 * বাংলা সংস্করণ (bn): পোর্টাল /bd + পৃষ্ঠা /bd/<slug>।
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gratuity, fdr, overtime, vat, emi } from '../site/bd/bd-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'bd-fragments');
const OUT = path.join(ROOT, 'site', 'bd');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'অবসর ও প্রবীণ', blurb: 'গ্র্যাচুইটি ও সঞ্চয়ের হিসাব।' },
  { id: 'work', name: 'চাকরি ও মজুরি', blurb: 'ওভারটাইম।' },
  { id: 'home', name: 'বাড়ি ও টাকা', blurb: 'গৃহঋণ ও ভ্যাট।' },
];
const ICON = {
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
};
const BASIS = 'বাংলাদেশের নিয়ম ২০২৬';
export const PAGES = [
  { slug: 'gratuity', frag: 'gratuity', cat: 'seniors', icon: 'money', name: 'গ্র্যাচুইটির হিসাব',
    short: 'সর্বশেষ মজুরি ও চাকরির বছর দিয়ে গ্র্যাচুইটির পরিমাণ জানুন।',
    title: 'গ্র্যাচুইটি ক্যালকুলেটর: ৩০ দিনের মজুরি প্রতি বছর | HelloLife365',
    description: 'সর্বশেষ মাসিক মজুরি ও চাকরির বছর দিয়ে গ্র্যাচুইটির আনুমানিক পরিমাণ হিসাব করুন। বিনামূল্যে ও সহজ।',
    h1: 'গ্র্যাচুইটির পরিমাণ', lead: 'সর্বশেষ মজুরি ও চাকরির সময় লিখুন।',
    how: ['সর্বশেষ মাসিক মজুরি লিখুন।', 'চাকরির বছর ও অতিরিক্ত মাস লিখুন।', 'গ্র্যাচুইটির আনুমানিক পরিমাণ দেখুন।'],
    example: () => { const r = gratuity({ monthly: 30000, years: 10 }); return `মাসিক মজুরি ৩০,০০০ টাকা ও ১০ বছরের চাকরি: গ্র্যাচুইটি প্রায় ${f0.format(r.amount)}।`; },
    faq: [['কত বছর চাকরি লাগে?', 'সাধারণত কমপক্ষে ৫ বছর।'], ['নিয়মটি কি যাচাই করা?', 'না। এটি শ্রম আইনের সাধারণ বিবরণ থেকে নেওয়া; আপনার প্রতিষ্ঠানের সঙ্গে নিশ্চিত করুন।']],
    related: ['fdr', 'overtime', 'emi'] },
  { slug: 'fdr', frag: 'fdr', cat: 'seniors', icon: 'coin', name: 'এফডিআর ও সঞ্চয়ের সুদ',
    short: 'জমার উপর সুদ ও মেয়াদ শেষে মোট টাকা হিসাব করুন।',
    title: 'এফডিআর সুদের ক্যালকুলেটর: চক্রবৃদ্ধি ও সরল সুদ | HelloLife365',
    description: 'জমার পরিমাণ, সুদের হার ও মেয়াদ দিয়ে মেয়াদ শেষে মোট টাকা ও সুদ হিসাব করুন। বিনামূল্যে ও সহজ।',
    h1: 'জমার সুদ ও মোট টাকা', lead: 'জমা, সুদের হার ও মেয়াদ লিখুন।',
    how: ['জমার পরিমাণ লিখুন।', 'সুদের হার ও মেয়াদ লিখুন।', 'মেয়াদ শেষে মোট টাকা ও সুদ দেখুন।'],
    example: () => { const r = fdr({ principal: 1000000, ratePct: 8, years: 5 }); return `১০ লাখ টাকা, ৮% সুদ, ৫ বছর (চক্রবৃদ্ধি): মোট প্রায় ${f0.format(r.total)}, সুদ ${f0.format(r.interest)}।`; },
    faq: [['কর ধরা হয়েছে?', 'না। উৎসে কর ও ব্যাংক চার্জ বাদ আছে।']],
    related: ['gratuity', 'emi', 'vat'] },
  { slug: 'overtime', frag: 'overtime', cat: 'work', icon: 'clock', name: 'ওভারটাইমের হিসাব',
    short: 'ঘণ্টার মজুরি ও দ্বিগুণ হারে ওভারটাইমের টাকা।',
    title: 'ওভারটাইম ক্যালকুলেটর: দ্বিগুণ হারে মজুরি | HelloLife365',
    description: 'মাসিক মজুরি ও ওভারটাইমের ঘণ্টা দিয়ে ওভারটাইমের টাকা হিসাব করুন। ঘণ্টার মজুরি = মাসিক মজুরি ÷ ২০৮। বিনামূল্যে ও সহজ।',
    h1: 'ওভারটাইমের টাকা', lead: 'মাসিক মজুরি ও ওভারটাইমের ঘণ্টা লিখুন।',
    how: ['মাসিক মজুরি লিখুন।', 'ওভারটাইমের ঘণ্টা লিখুন।', 'ঘণ্টার মজুরি ও মোট টাকা দেখুন।'],
    example: () => { const r = overtime({ monthly: 20800, hours: 10 }); return `মাসিক মজুরি ২০,৮০০ টাকা (ঘণ্টায় ${eur2(r.hourly)}), ১০ ঘণ্টা ওভারটাইম: ${eur2(r.total)}।`; },
    faq: [['হার কত?', 'সাধারণ হারের দ্বিগুণ। এটি শ্রম আইনের সাধারণ বিবরণ থেকে, যাচাই করা নয়।']],
    related: ['gratuity', 'vat', 'emi'] },
  { slug: 'emi', frag: 'emi', cat: 'home', icon: 'house', name: 'গৃহঋণের কিস্তি',
    short: 'মাসিক কিস্তি, মোট পরিশোধ ও মোট সুদ।',
    title: 'গৃহঋণ ক্যালকুলেটর: মাসিক কিস্তি ও সুদ | HelloLife365',
    description: 'বাড়ির দাম, ডাউন পেমেন্ট, সুদের হার ও মেয়াদ দিয়ে মাসিক কিস্তি, মোট পরিশোধ ও সুদ হিসাব করুন। বিনামূল্যে ও সহজ।',
    h1: 'গৃহঋণের মাসিক কিস্তি', lead: 'দাম, ডাউন পেমেন্ট, সুদের হার ও মেয়াদ লিখুন।',
    how: ['দাম ও ডাউন পেমেন্ট লিখুন।', 'সুদের হার ও মেয়াদ লিখুন।', 'কিস্তি, মোট পরিশোধ ও সুদ দেখুন।'],
    example: () => { const r = emi({ price: 5000000, down: 1000000, aprPct: 11, years: 20 }); return `৫০ লাখ টাকার বাড়ি, ১০ লাখ ডাউন পেমেন্ট, ১১% সুদ, ২০ বছর: ঋণ ${f0.format(r.amount)}, মাসিক কিস্তি ${eur2(r.monthly)}, মোট সুদ প্রায় ${f0.format(r.totalInterest)}।`; },
    faq: [['সুদের হার কি স্থির?', 'এখানে স্থির হার ধরা হয়েছে।'], ['ফি ধরা আছে?', 'না। প্রক্রিয়াকরণ ফি, বিমা ও রেজিস্ট্রেশন খরচ বাদ আছে।']],
    related: ['vat', 'fdr', 'gratuity'] },
  { slug: 'vat', frag: 'vat', cat: 'home', icon: 'percent', name: 'ভ্যাট ক্যালকুলেটর',
    short: 'ভ্যাট যোগ করুন বা আলাদা করুন (১৫%, ১০%, ৭.৫%, ৫%)।',
    title: 'ভ্যাট ক্যালকুলেটর: ১৫%, ১০%, ৭.৫% ও ৫% | HelloLife365',
    description: 'ভ্যাট যোগ করুন বা আলাদা করুন: সাধারণ হার ১৫%। ভ্যাট ছাড়া দাম, ভ্যাট ও মোট টাকা সঙ্গে সঙ্গে। বিনামূল্যে ও সহজ।',
    h1: 'ভ্যাট ক্যালকুলেটর', lead: 'পরিমাণ লিখুন, হার ও দিক বেছে নিন।',
    how: ['হিসাবের দিক বেছে নিন।', 'পরিমাণ লিখুন ও হার বাছুন।', 'ভ্যাট ছাড়া দাম, ভ্যাট ও মোট দেখুন।'],
    example: () => { const r = vat({ amount: 1000, ratePct: 15 }); return `১,০০০ টাকার সঙ্গে ১৫% ভ্যাট: ভ্যাট ${eur2(r.tax)}, মোট ${eur2(r.gross)}।`; },
    faq: [['সাধারণ হার কত?', '১৫%। কিছু পণ্যে ৫%, ৭.৫% বা ১০%।']],
    related: ['emi', 'fdr', 'overtime'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="bn">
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
  <meta property="og:locale" content="bn_BD">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/bd/bd-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">মূল বিষয়ে যান</a>
  <header class="top">
    <a class="brand" href="/bd">HelloLife365 · দৈনন্দিন জীবনের ক্যালকুলেটর</a>
  </header>
  <nav class="cat-nav" aria-label="ক্যালকুলেটরের বিভাগ">
    <a href="/bd"${current === 'hub' ? ' aria-current="page"' : ''}>সব ক্যালকুলেটর</a>
${CATEGORIES.map((c) => `    <a href="/bd#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">সব ফলাফল আনুমানিক। সরকারি তথ্য এনবিআর, শ্রম মন্ত্রণালয় ও আপনার ব্যাংকের কাছে। এটি আইনি, কর বা আর্থিক পরামর্শ নয়।</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/bd/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'বাংলাদেশের ক্যালকুলেটর: গ্র্যাচুইটি, এফডিআর, ওভারটাইম, গৃহঋণ, ভ্যাট | HelloLife365';
  const description = `বাংলাদেশের দৈনন্দিন জীবনের জন্য বিনামূল্যে ও সহজ ক্যালকুলেটর: গ্র্যাচুইটি, এফডিআর সুদ, ওভারটাইম, গৃহঋণ ও ভ্যাট। মোট ${PAGES.length}টি, প্রবীণদের জন্য আগে।`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>বাংলাদেশের ক্যালকুলেটর</h1>
    <p class="lead">${PAGES.length}টি বিনামূল্যের ক্যালকুলেটর, প্রবীণদের জন্য আগে। আপনার লেখা সংখ্যা শুধু আপনার ডিভাইসে থাকে।</p>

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
    <p class="crumbs"><a href="/bd">সব ক্যালকুলেটর</a> › <a href="/bd#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">কীভাবে ব্যবহার করবেন</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">উদাহরণ</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">সাধারণ প্রশ্ন</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">সম্পর্কিত ক্যালকুলেটর</h2>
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
console.log(`방글라데시판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
