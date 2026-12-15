/**
 * Versi bahasa Indonesia (id): portal /id + halaman /id/<slug>. Formulir: scripts/id-fragments, perhitungan: site/id/id-calc.js, tampilan: site/id/id-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, overtime, vat, mortgage, savings } from '../site/id/id-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'id-fragments');
const OUT = path.join(ROOT, 'site', 'id');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const eur0 = eur;

export const CATEGORIES = [
  { id: 'seniors', name: 'Lansia', blurb: 'Pensiun: pada usia berapa Anda bisa pensiun.' },
  { id: 'work', name: 'Kerja dan gaji', blurb: 'Upah lembur.' },
  { id: 'home', name: 'Rumah dan uang', blurb: 'KPR, PPN, dan tabungan.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Aturan di Indonesia 2026';
export const PAGES = [
  { slug: 'usia-pensiun', frag: 'age', cat: 'seniors', icon: 'shield', name: 'Usia pensiun Jaminan Pensiun',
    short: 'Lihat usia pensiun untuk Jaminan Pensiun BPJS Ketenagakerjaan menurut tahun pensiun.',
    title: 'Usia pensiun 2026: Jaminan Pensiun BPJS Ketenagakerjaan | HelloLife365',
    description: 'Cek usia pensiun Jaminan Pensiun BPJS Ketenagakerjaan menurut tahun pensiun: 59 tahun pada 2026, naik 1 tahun setiap 3 tahun sampai 65. Gratis dan mudah.',
    h1: 'Usia pensiun menurut tahun', lead: 'Masukkan tahun pensiun untuk melihat usia pensiunnya.',
    how: ['Masukkan tahun Anda berencana pensiun.', 'Lihat usia pensiun pada tahun itu.', 'Cocokkan dengan peraturan perusahaan atau instansi Anda.'],
    example: () => { const a = retirementAge({ year: 2026 }), b = retirementAge({ year: 2028 }); return `Tahun 2026: usia pensiun ${a.age} tahun. Tahun 2028: ${b.age} tahun.`; },
    faq: [['Sampai usia berapa batas naiknya?', 'Naik 1 tahun setiap 3 tahun sampai mencapai 65 tahun.'], ['Apakah ini sama dengan usia pensiun di kantor saya?', 'Belum tentu. Usia pensiun di perusahaan atau instansi bisa diatur sendiri.'], ['Bagaimana dengan besar pensiunnya?', 'Besar manfaat pensiun tidak dihitung di halaman ini.']],
    related: ['tabungan', 'kpr', 'lembur'] },
  { slug: 'lembur', frag: 'overtime', cat: 'work', icon: 'clock', name: 'Kalkulator upah lembur',
    short: 'Hitung upah lembur hari kerja menurut PP 35/2021.',
    title: 'Kalkulator upah lembur: 1/173 upah sebulan | HelloLife365',
    description: 'Hitung upah lembur hari kerja: jam pertama 1,5 kali, jam berikutnya 2 kali, dengan upah per jam 1/173 upah sebulan. Gratis dan mudah.',
    h1: 'Hitung upah lembur', lead: 'Masukkan upah sebulan, jam lembur per hari, dan jumlah hari.',
    how: ['Masukkan upah sebulan.', 'Masukkan jam lembur per hari dan jumlah harinya.', 'Lihat upah lembur per hari dan total.'],
    example: () => { const r = overtime({ monthly: 5190000, hoursPerDay: 3, days: 10 }); return `Upah 5.190.000 rupiah (${eur(r.hourly)} per jam), lembur 3 jam sehari selama 10 hari: ${eur(r.perDay)} per hari, total ${eur(r.total)}.`; },
    faq: [['Bagaimana rumusnya?', 'Upah per jam = upah sebulan ÷ 173. Jam lembur pertama 1,5 kali, jam berikutnya 2 kali.'], ['Bagaimana lembur di hari libur?', 'Pengalinya berbeda. Halaman ini hanya untuk hari kerja.']],
    related: ['usia-pensiun', 'kpr', 'tabungan'] },
  { slug: 'kpr', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Kalkulator KPR',
    short: 'Hitung cicilan KPR per bulan menurut harga rumah, uang muka, bunga, dan jangka waktu.',
    title: 'Kalkulator KPR: cicilan per bulan dan total bunga | HelloLife365',
    description: 'Hitung cicilan KPR per bulan menurut harga rumah, uang muka, suku bunga, dan jangka waktu. Gratis dan mudah.',
    h1: 'KPR: cicilan per bulan', lead: 'Masukkan harga rumah, uang muka, bunga, dan jumlah tahun.',
    how: ['Masukkan harga rumah dan uang muka.', 'Masukkan bunga per tahun dan jangka waktu.', 'Lihat cicilan, total bayar, dan total bunga.'],
    example: () => { const r = mortgage({ price: 800000000, down: 160000000, aprPct: 9.5, years: 20 }); return `Rumah 800 juta rupiah, uang muka 160 juta, bunga 9,5% per tahun, 20 tahun: pinjaman ${eur(r.amount)}, cicilan ${eur(r.monthly)} per bulan, total bunga sekitar ${eur(r.totalInterest)}.`; },
    faq: [['Apakah bunganya tetap?', 'Perhitungan ini mengasumsikan bunga tetap. Bunga mengambang bisa mengubah cicilan.'], ['Apa yang belum termasuk?', 'Provisi, asuransi, notaris, dan pajak.']],
    related: ['ppn', 'tabungan', 'usia-pensiun'] },
  { slug: 'ppn', frag: 'vat', cat: 'home', icon: 'percent', name: 'Kalkulator PPN',
    short: 'Hitung harga dengan PPN atau tanpa PPN, tarif 11% atau 12%.',
    title: 'Kalkulator PPN 2026: 11% dan 12% | HelloLife365',
    description: 'Hitung PPN dengan cepat: dari harga tanpa PPN ke dengan PPN dan sebaliknya, tarif efektif 11% dan 12% untuk barang mewah. Gratis.',
    h1: 'Kalkulator PPN', lead: 'Masukkan jumlah, pilih tarif, lihat hasilnya.',
    how: ['Pilih arah perhitungan.', 'Masukkan jumlah dan pilih tarif PPN.', 'Lihat harga tanpa PPN, PPN, dan total.'],
    example: () => { const r = vat({ amount: 1000000, ratePct: 11 }); return `1.000.000 rupiah tanpa PPN dengan tarif 11%: PPN ${eur(r.tax)}, total ${eur(r.gross)}.`; },
    faq: [['Mengapa ada 11% dan 12%?', 'Tarif menurut undang-undang 12%, tetapi untuk barang dan jasa non-mewah tarif efektifnya 11%. Barang mewah dikenai 12%.']],
    related: ['kpr', 'tabungan', 'lembur'] },
  { slug: 'tabungan', frag: 'save', cat: 'home', icon: 'coin', name: 'Kalkulator tabungan bunga majemuk',
    short: 'Lihat bagaimana tabungan tumbuh dengan setoran bulanan dan bunga.',
    title: 'Kalkulator tabungan dengan bunga majemuk | HelloLife365',
    description: 'Hitung pertumbuhan tabungan dengan setoran bulanan dan bunga majemuk selama bertahun-tahun. Gratis dan mudah.',
    h1: 'Tabungan: bagaimana uang Anda tumbuh', lead: 'Masukkan setoran awal, tambahan bulanan, bunga, dan jumlah tahun.',
    how: ['Masukkan setoran awal dan tambahan bulanan.', 'Masukkan bunga per tahun dan jumlah tahun.', 'Lihat jumlah akhir dan bunga yang didapat.'],
    example: () => { const r = savings({ initial: 10000000, monthly: 500000, aprPct: 5, years: 10 }); return `10 juta rupiah ditambah 500 ribu rupiah tiap bulan, bunga 5% per tahun selama 10 tahun: sekitar ${eur(r.future)} (setoran: ${eur(r.contributed)}).`; },
    faq: [['Apakah pajak sudah termasuk?', 'Tidak. Bunga tabungan bisa dikenai pajak.']],
    related: ['kpr', 'usia-pensiun', 'ppn'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="id">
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
  <meta property="og:locale" content="id_ID">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/id/id-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Lompat ke konten</a>
  <header class="top">
    <a class="brand" href="/id">HelloLife365 · Kalkulator kehidupan</a>
  </header>
  <nav class="cat-nav" aria-label="Kategori kalkulator">
    <a href="/id"${current === 'hub' ? ' aria-current="page"' : ''}>Semua kalkulator</a>
${CATEGORIES.map((c) => `    <a href="/id#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Semua hasil hanyalah perkiraan. Angka resmi ada pada BPJS, kantor pajak, dan bank Anda. Ini bukan nasihat hukum, pajak, atau keuangan.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/id/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Kalkulator kehidupan di Indonesia: usia pensiun, lembur, KPR, PPN | HelloLife365';
  const description = `Kalkulator gratis dan mudah untuk kehidupan di Indonesia: usia pensiun, upah lembur, KPR, PPN, dan tabungan. ${PAGES.length} kalkulator, lansia lebih dulu.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Kalkulator kehidupan di Indonesia</h1>
    <p class="lead">${PAGES.length} kalkulator gratis, lansia lebih dulu. Angka yang Anda masukkan hanya ada di perangkat Anda.</p>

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
    <p class="crumbs"><a href="/id">Semua kalkulator</a> › <a href="/id#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Cara memakai</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Contoh</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Pertanyaan umum</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Kalkulator terkait</h2>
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
console.log(`인도네시아판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
