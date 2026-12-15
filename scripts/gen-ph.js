/**
 * Bersyon sa Filipino (fil): portal /ph + mga pahina /ph/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { senior, sss, incomeTax, retirementPay, homeLoan } from '../site/ph/ph-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'ph-fragments');
const OUT = path.join(ROOT, 'site', 'ph');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'Para sa mga senior', blurb: 'Diskuwento ng senior at retirement pay.' },
  { id: 'work', name: 'Trabaho at buwis', blurb: 'SSS at income tax.' },
  { id: 'home', name: 'Bahay at pera', blurb: 'Utang sa bahay.' },
];
const ICON = {
  tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
};
const BASIS = 'Patakaran sa Pilipinas 2026';
export const PAGES = [
  { slug: 'senior-discount', frag: 'senior', cat: 'seniors', icon: 'tag', name: 'Diskuwento ng senior citizen',
    short: '20% diskuwento at VAT exemption: alamin kung magkano ang babayaran.',
    title: 'Kalkulator ng senior citizen discount: 20% at VAT exempt | HelloLife365',
    description: 'Kalkulahin ang babayaran ng senior citizen: tinatanggal ang 12% VAT at binabawasan ng 20%. Libre at madali.',
    h1: 'Diskuwento ng senior citizen', lead: 'Ilagay ang presyo sa resibo.',
    how: ['Ilagay ang presyo.', 'Piliin kung may VAT ang presyo.', 'Tingnan ang babayaran at ang natipid.'],
    example: () => { const r = senior({ price: 1120 }); return `Presyong ₱1,120 (kasama ang VAT): walang-VAT na presyo ${eur2(r.net)}, 20% diskuwento ${eur2(r.discount)}, babayaran ${eur2(r.pay)}. Natipid ${eur2(r.saved)}.`; },
    faq: [['Sino ang kuwalipikado?', 'Mga Pilipinong 60 taong gulang pataas (RA 9994).'], ['Lahat ba ng bilihin ay may diskuwento?', 'Hindi. Piling produkto at serbisyo lamang.']],
    related: ['retirement-pay', 'sss-contribution', 'home-loan'] },
  { slug: 'retirement-pay', frag: 'retire', cat: 'seniors', icon: 'shield', name: 'Retirement pay',
    short: 'Halaga ng retirement pay: 22.5 araw bawat taon ng serbisyo.',
    title: 'Kalkulator ng retirement pay (RA 7641): 22.5 araw bawat taon | HelloLife365',
    description: 'Kalkulahin ang retirement pay: 22.5 araw na sahod bawat taon ng serbisyo para sa edad 60 pataas at hindi bababa sa 5 taon. Libre at madali.',
    h1: 'Retirement pay', lead: 'Ilagay ang sahod, edad at taon ng serbisyo.',
    how: ['Ilagay ang buwanang sahod.', 'Ilagay ang edad at taon ng serbisyo.', 'Tingnan ang halaga ng retirement pay.'],
    example: () => { const r = retirementPay({ monthly: 26000, years: 20, age: 60 }); return `Sahod ₱26,000 (₱1,000 bawat araw), 20 taon ng serbisyo: retirement pay ${f0.format(r.pay)}.`; },
    faq: [['Ilang araw bawat taon?', '22.5 araw na sahod bawat taon ng serbisyo.'], ['Paano kung may sariling plano ang kumpanya?', 'Maaaring iba ang halaga. Magtanong sa HR.']],
    related: ['senior-discount', 'income-tax', 'home-loan'] },
  { slug: 'sss-contribution', frag: 'sss', cat: 'work', icon: 'money', name: 'Kontribusyon sa SSS',
    short: 'Hati ng empleyado at employer sa 15% na kontribusyon.',
    title: 'Kalkulator ng SSS contribution 2026: 15% | HelloLife365',
    description: 'Kalkulahin ang kontribusyon sa SSS: 15% ng monthly salary credit, 5% empleyado at 10% employer. Libre at madali.',
    h1: 'Kontribusyon sa SSS', lead: 'Ilagay ang buwanang sahod.',
    how: ['Ilagay ang buwanang sahod.', 'Tingnan ang monthly salary credit.', 'Tingnan ang hati ng empleyado at employer.'],
    example: () => { const r = sss({ salary: 30000 }); return `Sahod ₱30,000: monthly salary credit ${f0.format(r.msc)}, empleyado ${f0.format(r.employee)}, employer ${f0.format(r.employer)}, kabuuan ${f0.format(r.total)}.`; },
    faq: [['Magkano ang rate?', '15%: 10% employer at 5% empleyado.']],
    related: ['income-tax', 'retirement-pay', 'home-loan'] },
  { slug: 'income-tax', frag: 'tax', cat: 'work', icon: 'percent', name: 'Income tax (TRAIN Law)',
    short: 'Taunang buwis sa kita mula 0% hanggang 35%.',
    title: 'Kalkulator ng income tax Pilipinas: TRAIN Law 0% hanggang 35% | HelloLife365',
    description: 'Kalkulahin ang taunang income tax ayon sa talaan ng TRAIN Law: hanggang ₱250,000 walang buwis hanggang 35% sa higit ₱8 milyon. Libre at madali.',
    h1: 'Taunang income tax', lead: 'Ilagay ang taunang taxable income.',
    how: ['Ilagay ang taxable income.', 'Tingnan ang buwis at ang ibabawas bawat buwan.', 'Alamin ang average na rate.'],
    example: () => { const r = incomeTax({ annual: 600000 }); return `Taxable income ₱600,000: buwis ${f0.format(r.tax)} (average ${String(r.average)}%), mga ${eur2(r.monthly)} bawat buwan.`; },
    faq: [['Hanggang magkano ang walang buwis?', 'Hanggang ₱250,000 bawat taon.']],
    related: ['sss-contribution', 'retirement-pay', 'home-loan'] },
  { slug: 'home-loan', frag: 'loan', cat: 'home', icon: 'house', name: 'Hulog sa utang sa bahay',
    short: 'Buwanang hulog, kabuuang bayad at interes.',
    title: 'Kalkulator ng home loan: buwanang hulog at interes | HelloLife365',
    description: 'Kalkulahin ang buwanang hulog sa utang sa bahay, kabuuang bayad at interes mula sa presyo, downpayment, interes at haba. Libre at madali.',
    h1: 'Hulog sa utang sa bahay', lead: 'Ilagay ang presyo, downpayment, interes at haba.',
    how: ['Ilagay ang presyo at downpayment.', 'Ilagay ang interes at haba ng utang.', 'Tingnan ang hulog, kabuuan at interes.'],
    example: () => { const r = homeLoan({ price: 3000000, down: 600000, aprPct: 7, years: 20 }); return `Bahay na ₱3,000,000, downpayment ₱600,000, 7% interes, 20 taon: utang ${f0.format(r.amount)}, hulog ${eur2(r.monthly)} bawat buwan, kabuuang interes ${f0.format(r.totalInterest)}.`; },
    faq: [['Fixed ba ang interes?', 'Oo, ipinapalagay na nakapirmi.'], ['Kasama ba ang mga bayarin?', 'Hindi: insurance, processing fee at buwis.']],
    related: ['income-tax', 'sss-contribution', 'senior-discount'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="fil">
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
  <meta property="og:locale" content="fil_PH">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/ph/ph-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Lumaktaw sa pangunahing nilalaman</a>
  <header class="top">
    <a class="brand" href="/ph">HelloLife365 · Mga kalkulator sa araw-araw</a>
  </header>
  <nav class="cat-nav" aria-label="Mga kategorya ng kalkulator">
    <a href="/ph"${current === 'hub' ? ' aria-current="page"' : ''}>Lahat ng kalkulator</a>
${CATEGORIES.map((c) => `    <a href="/ph#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Mga pagtatantya lamang ang lahat ng resulta. Ang opisyal na datos ay nasa SSS, BIR at sa inyong bangko. Hindi ito legal, buwis o pinansyal na payo.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/ph/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Mga kalkulator para sa Pilipinas: senior discount, retirement pay, SSS, income tax, home loan | HelloLife365';
  const description = `Libre at madaling mga kalkulator para sa araw-araw sa Pilipinas: diskuwento ng senior, retirement pay, SSS, income tax at home loan. ${PAGES.length} lahat, mga senior muna.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Mga kalkulator para sa Pilipinas</h1>
    <p class="lead">${PAGES.length} libreng kalkulator, mga senior muna. Ang mga numerong inilagay ninyo ay nananatili sa inyong device.</p>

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
    <p class="crumbs"><a href="/ph">Lahat ng kalkulator</a> › <a href="/ph#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Paano gamitin</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Halimbawa</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Mga madalas itanong</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Mga kaugnay na kalkulator</h2>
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
console.log(`필리핀판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
