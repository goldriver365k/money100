/**
 * Versi Bahasa Melayu (ms): portal /my + halaman /my/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { kwsp, cukai, overtime, sst, pinjaman } from '../site/my/my-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'my-fragments');
const OUT = path.join(ROOT, 'site', 'my');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR', maximumFractionDigits: 0 }).format(n);


const f0 = new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR', maximumFractionDigits: 0 });
const eur2 = (n) => new Intl.NumberFormat('ms-MY', { style: 'currency', currency: 'MYR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'Persaraan', blurb: 'Simpanan KWSP.' },
  { id: 'work', name: 'Kerja dan cukai', blurb: 'Cukai pendapatan dan kerja lebih masa.' },
  { id: 'home', name: 'Rumah dan wang', blurb: 'Pinjaman rumah dan SST.' },
];
const ICON = {
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
};
const BASIS = 'Peraturan Malaysia 2026';
export const PAGES = [
  { slug: 'simpanan-kwsp', frag: 'kwsp', cat: 'seniors', icon: 'shield', name: 'Unjuran simpanan KWSP',
    short: 'Anggarkan simpanan KWSP pada umur 55 atau 60 tahun.',
    title: 'Kalkulator simpanan KWSP: unjuran persaraan umur 55 dan 60 | HelloLife365',
    description: 'Anggarkan simpanan KWSP anda pada umur 55 atau 60 tahun berdasarkan gaji, baki semasa dan dividen. Caruman pekerja 11% dan majikan 13% atau 12%. Percuma dan mudah.',
    h1: 'Berapa simpanan KWSP saya nanti?', lead: 'Masukkan gaji, umur dan baki simpanan anda.',
    how: ['Masukkan gaji bulanan dan umur.', 'Pilih umur sasaran dan masukkan baki serta anggaran dividen.', 'Lihat anggaran simpanan dan hasil pertumbuhan.'],
    example: () => { const r = kwsp({ wage: 5000, age: 40, targetAge: 60, balance: 100000, dividendPct: 5.5 }); return `Gaji RM5,000, umur 40, baki RM100,000, dividen 5.5% sehingga umur 60: caruman RM1,200 sebulan (pekerja ${f0.format(r.employeePart)}, majikan ${f0.format(r.employerPart)}), anggaran simpanan ${f0.format(r.total)}.`; },
    faq: [['Berapa kadar caruman?', 'Pekerja 11%; majikan 13% untuk gaji RM5,000 ke bawah dan 12% untuk gaji lebih RM5,000.'], ['Adakah dividen terjamin?', 'Tidak. Dividen berubah setiap tahun; kadar dalam kalkulator ini ialah anggaran anda.']],
    related: ['cukai-pendapatan', 'kerja-lebih-masa', 'pinjaman-rumah'] },
  { slug: 'cukai-pendapatan', frag: 'cukai', cat: 'work', icon: 'percent', name: 'Cukai pendapatan individu',
    short: 'Cukai pemastautin mengikut kadar berperingkat (0% hingga 30%).',
    title: 'Kalkulator cukai pendapatan Malaysia: kadar 0% hingga 30% | HelloLife365',
    description: 'Kira cukai pendapatan individu pemastautin Malaysia mengikut kadar berperingkat 0% hingga 30%. Percuma dan mudah.',
    h1: 'Cukai pendapatan setahun', lead: 'Masukkan pendapatan bercukai setahun.',
    how: ['Masukkan pendapatan bercukai.', 'Lihat cukai dan kadar purata.', 'Semak pecahan mengikut peringkat.'],
    example: () => { const r = cukai({ income: 60000 }); return `Pendapatan bercukai RM60,000: cukai ${f0.format(r.tax)}, kadar purata ${String(r.average).replace('.', ',')}%.`; },
    faq: [['Apa itu pendapatan bercukai?', 'Pendapatan selepas tolak pelepasan dan potongan.'], ['Adakah rebat dikira?', 'Tidak.']],
    related: ['kerja-lebih-masa', 'simpanan-kwsp', 'sst'] },
  { slug: 'kerja-lebih-masa', frag: 'ot', cat: 'work', icon: 'money', name: 'Bayaran kerja lebih masa',
    short: 'Hari biasa 1.5×, hari rehat 2×, cuti umum 3×.',
    title: 'Kalkulator kerja lebih masa: 1.5×, 2× dan 3× | HelloLife365',
    description: 'Kira bayaran kerja lebih masa: kadar sejam = gaji ÷ 26 ÷ 8; 1.5× hari biasa, 2× hari rehat, 3× cuti umum. Percuma dan mudah.',
    h1: 'Kerja lebih masa', lead: 'Masukkan gaji dan jam lebih masa.',
    how: ['Masukkan gaji bulanan.', 'Masukkan jam mengikut jenis hari.', 'Lihat kadar sejam dan jumlah bayaran.'],
    example: () => { const r = overtime({ monthly: 2600, normal: 10, rest: 8, holiday: 8 }); return `Gaji RM2,600 (RM12.50 sejam), 10 jam hari biasa, 8 jam hari rehat, 8 jam cuti umum: ${eur2(r.total)}.`; },
    faq: [['Siapa yang layak?', 'Bergantung kepada kategori pekerja di bawah Akta Kerja. Semak kontrak anda.']],
    related: ['cukai-pendapatan', 'simpanan-kwsp', 'pinjaman-rumah'] },
  { slug: 'pinjaman-rumah', frag: 'rumah', cat: 'home', icon: 'house', name: 'Ansuran pinjaman rumah',
    short: 'Ansuran bulanan, jumlah bayaran dan faedah.',
    title: 'Kalkulator pinjaman rumah: ansuran bulanan dan faedah | HelloLife365',
    description: 'Kira ansuran bulanan pinjaman rumah, jumlah bayaran dan jumlah faedah. Masukkan harga, bayaran pendahuluan, kadar dan tempoh. Percuma dan mudah.',
    h1: 'Ansuran pinjaman rumah', lead: 'Masukkan harga, pendahuluan, kadar dan tempoh.',
    how: ['Masukkan harga dan pendahuluan.', 'Masukkan kadar dan tempoh.', 'Lihat ansuran, jumlah bayaran dan faedah.'],
    example: () => { const r = pinjaman({ price: 500000, down: 50000, aprPct: 4.2, years: 30 }); return `Rumah RM500,000, pendahuluan RM50,000, faedah 4.2%, 30 tahun: pinjaman ${f0.format(r.amount)}, ansuran ${eur2(r.monthly)} sebulan, jumlah faedah ${f0.format(r.totalInterest)}.`; },
    faq: [['Adakah kadar tetap?', 'Pengiraan menganggap kadar tetap.'], ['Kos lain?', 'Insurans, yuran guaman dan duti setem tidak termasuk.']],
    related: ['sst', 'cukai-pendapatan', 'simpanan-kwsp'] },
  { slug: 'sst', frag: 'sst', cat: 'home', icon: 'coin', name: 'Kalkulator SST',
    short: 'Tambah atau asingkan cukai jualan dan perkhidmatan.',
    title: 'Kalkulator SST: cukai jualan 5%, 10% dan perkhidmatan 8% | HelloLife365',
    description: 'Tambah atau asingkan SST: cukai jualan 5% atau 10% dan cukai perkhidmatan 8%. Percuma dan mudah.',
    h1: 'Kalkulator SST', lead: 'Masukkan jumlah, pilih kadar dan arah pengiraan.',
    how: ['Pilih arah pengiraan.', 'Masukkan jumlah dan kadar.', 'Lihat jumlah tanpa cukai, cukai dan jumlah keseluruhan.'],
    example: () => { const r = sst({ amount: 1000, ratePct: 8 }); return `RM1,000 ditambah cukai perkhidmatan 8%: cukai ${eur2(r.tax)}, jumlah ${eur2(r.gross)}.`; },
    faq: [['Apakah kadar SST?', 'Cukai jualan 5% atau 10%; cukai perkhidmatan 8%.']],
    related: ['pinjaman-rumah', 'cukai-pendapatan', 'kerja-lebih-masa'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="ms">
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
  <meta property="og:locale" content="ms_MY">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/my/my-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Langkau ke kandungan utama</a>
  <header class="top">
    <a class="brand" href="/my">HelloLife365 · Kalkulator kehidupan harian</a>
  </header>
  <nav class="cat-nav" aria-label="Kategori kalkulator">
    <a href="/my"${current === 'hub' ? ' aria-current="page"' : ''}>Semua kalkulator</a>
${CATEGORIES.map((c) => `    <a href="/my#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Semua keputusan ialah anggaran. Data rasmi adalah milik KWSP, LHDN dan bank anda. Ini bukan nasihat undang-undang, cukai atau kewangan.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/my/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Kalkulator untuk Malaysia: KWSP, cukai pendapatan, kerja lebih masa, pinjaman rumah, SST | HelloLife365';
  const description = `Kalkulator percuma dan mudah untuk kehidupan harian di Malaysia: simpanan KWSP, cukai pendapatan, kerja lebih masa, pinjaman rumah dan SST. Jumlah ${PAGES.length}.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Kalkulator untuk Malaysia</h1>
    <p class="lead">${PAGES.length} kalkulator percuma. Nombor yang anda masukkan kekal pada peranti anda.</p>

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
    <p class="crumbs"><a href="/my">Semua kalkulator</a> › <a href="/my#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Cara guna</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Contoh</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Soalan lazim</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Kalkulator berkaitan</h2>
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
console.log(`말레이시아판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
