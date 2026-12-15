/**
 * Türkçe sürüm (tr): portal /tr + sayfalar /tr/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kidem, fazlaMesai, gelirVergisi, kdv, konutKredisi } from '../site/tr/tr-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'tr-fragments');
const OUT = path.join(ROOT, 'site', 'tr');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'Emeklilik ve kıdem', blurb: 'Kıdem tazminatı.' },
  { id: 'work', name: 'Çalışma ve vergi', blurb: 'Fazla mesai ve gelir vergisi.' },
  { id: 'home', name: 'Konut ve para', blurb: 'Konut kredisi ve KDV.' },
];
const ICON = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Türkiye kuralları 2026';
export const PAGES = [
  { slug: 'kidem-tazminati', frag: 'kidem', cat: 'seniors', icon: 'coin', name: 'Kıdem tazminatı hesaplama',
    short: 'Brüt ücret ve çalışma süresine göre kıdem tazminatını hesaplayın.',
    title: 'Kıdem tazminatı hesaplama 2026: tavan 73.729,87 ₺ | HelloLife365',
    description: 'Kıdem tazminatını brüt ücret ve çalışma süresine göre hesaplayın. 2026 ikinci dönem tavanı 73.729,87 ₺, damga vergisi %0,759. Ücretsiz ve basit.',
    h1: 'Kıdem tazminatı', lead: 'Aylık brüt ücretinizi ve çalışma sürenizi girin.',
    how: ['Aylık brüt ücreti girin.', 'Çalışılan yıl ve ayı girin.', 'Brüt ve net tazminatı görün.'],
    example: () => { const r = kidem({ monthly: 60000, years: 10, months: 6 }); return `Aylık brüt 60.000 ₺, 10 yıl 6 ay çalışma: brüt tazminat ${f0.format(r.gross)}, damga vergisi ${eur2(r.stamp)}, net ${f0.format(r.net)}.`; },
    faq: [['Tavan ne kadar?', '1 Temmuz – 31 Aralık 2026 için 73.729,87 ₺. 2027 tavanı henüz açıklanmadı.'], ['Vergi kesilir mi?', 'Yalnızca %0,759 damga vergisi kesilir.']],
    related: ['fazla-mesai', 'gelir-vergisi', 'konut-kredisi'] },
  { slug: 'fazla-mesai', frag: 'mesai', cat: 'work', icon: 'money', name: 'Fazla mesai ücreti',
    short: 'Saatlik ücret ve %50 zamlı fazla çalışma ödemesini hesaplayın.',
    title: 'Fazla mesai hesaplama: %50 zamlı ücret | HelloLife365',
    description: 'Fazla çalışma ücretini hesaplayın: saatlik ücret aylık ücret bölü 225, %50 zamlı ödeme. Ücretsiz ve basit.',
    h1: 'Fazla çalışma ücreti', lead: 'Aylık brüt ücretinizi ve fazla çalışma saatinizi girin.',
    how: ['Aylık brüt ücreti girin.', 'Fazla çalışma saatini girin.', 'Saatlik ücreti ve toplam ödemeyi görün.'],
    example: () => { const r = fazlaMesai({ monthly: 45000, hours: 10 }); return `Aylık brüt 45.000 ₺ (saatlik ${eur2(r.hourly)}), 10 saat fazla çalışma: ${eur2(r.total)}.`; },
    faq: [['Zam oranı nedir?', 'Fazla çalışma saat ücreti %50 zamlı ödenir.']],
    related: ['gelir-vergisi', 'kidem-tazminati', 'konut-kredisi'] },
  { slug: 'gelir-vergisi', frag: 'gelir', cat: 'work', icon: 'percent', name: 'Gelir vergisi hesaplama',
    short: '%15 – %40 dilimlerine göre yıllık gelir vergisi.',
    title: 'Gelir vergisi hesaplama 2026: dilimler %15 – %40 | HelloLife365',
    description: '2026 gelir vergisi tarifesine göre yıllık vergiyi dilim dilim hesaplayın: %15, %20, %27, %35, %40. Ücretsiz ve basit.',
    h1: 'Yıllık gelir vergisi', lead: 'Yıllık vergi matrahınızı girin.',
    how: ['Yıllık matrahı girin.', 'Vergiyi ve ortalama oranı görün.', 'Dilimlere dağılımı inceleyin.'],
    example: () => { const r = gelirVergisi({ annual: 600000 }); return `Yıllık matrah 600.000 ₺: gelir vergisi ${f0.format(r.tax)}, ortalama oran %${String(r.average).replace('.', ',')}.`; },
    faq: [['Dilimler nedir?', '190.000 ₺ %15, 400.000 ₺ %20, 1.000.000 ₺ %27, 5.300.000 ₺ %35, fazlası %40. Üst sınırları GİB sitesinden doğrulayın.']],
    related: ['fazla-mesai', 'kidem-tazminati', 'kdv'] },
  { slug: 'konut-kredisi', frag: 'kredi', cat: 'home', icon: 'house', name: 'Konut kredisi taksit hesaplama',
    short: 'Aylık taksit, toplam geri ödeme ve faiz tutarı.',
    title: 'Konut kredisi hesaplama: aylık taksit ve toplam faiz | HelloLife365',
    description: 'Konut kredisi taksidini, toplam geri ödemeyi ve faizi hesaplayın. Fiyat, peşinat, aylık faiz ve vade girin. Ücretsiz ve basit.',
    h1: 'Konut kredisi taksidi', lead: 'Fiyat, peşinat, aylık faiz ve vadeyi girin.',
    how: ['Fiyat ve peşinatı girin.', 'Aylık faiz ve vadeyi girin.', 'Taksit, toplam ve faizi görün.'],
    example: () => { const r = konutKredisi({ price: 3000000, down: 600000, monthlyRatePct: 2.5, months: 120 }); return `3.000.000 ₺ konut, 600.000 ₺ peşinat, aylık %2,5 faiz, 120 ay: kredi ${f0.format(r.amount)}, taksit ${eur2(r.monthly)}, toplam faiz ${f0.format(r.totalInterest)}.`; },
    faq: [['Faiz oranı aylık mı?', 'Evet, bu sayfada aylık faiz oranı girilir.'], ['Masraflar dahil mi?', 'Hayır: KKDF, BSMV, dosya masrafı ve sigorta dahil değildir.']],
    related: ['kdv', 'gelir-vergisi', 'kidem-tazminati'] },
  { slug: 'kdv', frag: 'kdv', cat: 'home', icon: 'coin', name: 'KDV hesaplama',
    short: 'KDV ekleyin veya ayırın (%20, %10, %1).',
    title: 'KDV hesaplama: %20, %10 ve %1 | HelloLife365',
    description: 'KDV ekleyin veya ayırın: %20, %10 ve %1 oranları. KDV hariç tutar, KDV ve toplam anında. Ücretsiz ve basit.',
    h1: 'KDV hesaplama', lead: 'Tutarı girin, oranı ve hesap yönünü seçin.',
    how: ['Hesap yönünü seçin.', 'Tutarı girin ve oranı seçin.', 'KDV hariç tutarı, KDV\'yi ve toplamı görün.'],
    example: () => { const r = kdv({ amount: 1000, ratePct: 20 }); return `1.000 ₺ + %20 KDV: KDV ${eur2(r.tax)}, toplam ${eur2(r.gross)}.`; },
    faq: [['Hangi oranlar var?', 'Genel oran %20; bazı ürünlerde %10 ve %1.']],
    related: ['konut-kredisi', 'gelir-vergisi', 'fazla-mesai'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="tr">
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
  <meta property="og:locale" content="tr_TR">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/tr/tr-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Ana içeriğe geç</a>
  <header class="top">
    <a class="brand" href="/tr">HelloLife365 · Günlük hayat hesaplayıcıları</a>
  </header>
  <nav class="cat-nav" aria-label="Hesaplayıcı kategorileri">
    <a href="/tr"${current === 'hub' ? ' aria-current="page"' : ''}>Tüm hesaplayıcılar</a>
${CATEGORIES.map((c) => `    <a href="/tr#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Tüm sonuçlar tahmindir. Resmi veriler SGK, Gelir İdaresi ve bankanızdadır. Hukuki, vergi veya mali tavsiye değildir.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/tr/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Türkiye hesaplayıcıları: kıdem tazminatı, fazla mesai, gelir vergisi, konut kredisi, KDV | HelloLife365';
  const description = `Türkiye\'de günlük hayat için ücretsiz ve basit hesaplayıcılar: kıdem tazminatı, fazla mesai, gelir vergisi, konut kredisi ve KDV. Toplam ${PAGES.length}.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Türkiye hesaplayıcıları</h1>
    <p class="lead">${PAGES.length} ücretsiz hesaplayıcı. Girdiğiniz sayılar yalnızca cihazınızda kalır.</p>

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
    <p class="crumbs"><a href="/tr">Tüm hesaplayıcılar</a> › <a href="/tr#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Nasıl kullanılır</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Örnek</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Sık sorulan sorular</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">İlgili hesaplayıcılar</h2>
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
console.log(`튀르키예판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
