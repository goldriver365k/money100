/**
 * เวอร์ชันภาษาไทย (th): พอร์ทัล /th + หน้า /th/<slug> ฟอร์ม: scripts/th-fragments คำนวณ: site/th/th-calc.js หน้าจอ: site/th/th-page.js
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { elderlyAllowance, ssPension, overtime, vat, mortgage } from '../site/th/th-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'th-fragments');
const OUT = path.join(ROOT, 'site', 'th');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);


export const CATEGORIES = [
  { id: 'seniors', name: 'ผู้สูงอายุ', blurb: 'เบี้ยยังชีพและบำนาญชราภาพ' },
  { id: 'work', name: 'การทำงานและค่าจ้าง', blurb: 'ค่าล่วงเวลา' },
  { id: 'home', name: 'บ้านและเงิน', blurb: 'สินเชื่อบ้านและภาษีมูลค่าเพิ่ม' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4 4 0 0 1 12 7.6a4 4 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = 'กฎในประเทศไทย 2569 (ค.ศ. 2026)';
export const PAGES = [
  { slug: 'elderly-allowance', frag: 'allowance', cat: 'seniors', icon: 'heart', name: 'เบี้ยยังชีพผู้สูงอายุ',
    short: 'ดูว่าตามอายุของท่านจะได้รับเบี้ยยังชีพเดือนละเท่าไร',
    title: 'เบี้ยยังชีพผู้สูงอายุ 2569: ได้เดือนละเท่าไร | HelloLife365',
    description: 'ตรวจเบี้ยยังชีพผู้สูงอายุตามอายุ: 60–69 ปี 600 บาท, 70–79 ปี 700 บาท, 80–89 ปี 800 บาท, 90 ปีขึ้นไป 1,000 บาท ฟรี ใช้ง่าย',
    h1: 'เบี้ยยังชีพผู้สูงอายุ', lead: 'ใส่อายุของท่าน แล้วดูเบี้ยยังชีพรายเดือนและรายปี',
    how: ['ใส่อายุเป็นปี', 'ดูเบี้ยยังชีพต่อเดือนและต่อปี', 'ตรวจสอบเงื่อนไขและลงทะเบียนที่หน่วยงานท้องถิ่น'],
    example: () => { const a = elderlyAllowance({ age: 65 }), b = elderlyAllowance({ age: 82 }); return `อายุ 65 ปี: ${eur(a.monthly)} ต่อเดือน (${eur(a.yearly)} ต่อปี) อายุ 82 ปี: ${eur(b.monthly)} ต่อเดือน (${eur(b.yearly)} ต่อปี)`; },
    faq: [['ต้องลงทะเบียนไหม', 'ต้อง ผู้ที่มีอายุครบ 60 ปีบริบูรณ์ต้องไปลงทะเบียนที่เทศบาลหรือ อบต. ตามภูมิลำเนา'], ['อัตราจะเพิ่มอีกไหม', 'ขณะนี้ยังไม่มีการปรับเพิ่มอัตราขั้นบันได ตรวจสอบข่าวทางการก่อนเชื่อข่าวเงินพิเศษ']],
    related: ['social-security-pension', 'home-loan', 'vat'] },
  { slug: 'social-security-pension', frag: 'pension', cat: 'seniors', icon: 'shield', name: 'บำนาญชราภาพประกันสังคม',
    short: 'ประมาณบำนาญชราภาพรายเดือนจากค่าจ้างเฉลี่ยและจำนวนเดือนที่ส่งเงินสมทบ',
    title: 'คำนวณบำนาญชราภาพประกันสังคม 2569 | HelloLife365',
    description: 'ประมาณบำนาญชราภาพประกันสังคม: 20% ของค่าจ้างเฉลี่ย 60 เดือนสุดท้าย เพิ่ม 1.5% ทุก 12 เดือนที่ส่งเกิน 180 เดือน เพดานค่าจ้าง 17,500 บาท ฟรี',
    h1: 'บำนาญชราภาพประกันสังคม', lead: 'ใส่ค่าจ้างเฉลี่ยและจำนวนเดือนที่ส่งเงินสมทบ',
    how: ['ใส่ค่าจ้างเฉลี่ย 60 เดือนสุดท้าย', 'ใส่จำนวนเดือนที่ส่งเงินสมทบทั้งหมด', 'ดูบำนาญที่ได้ต่อเดือนและต่อปี'],
    example: () => { const r = ssPension({ avgWage: 17500, months: 240 }); return `ค่าจ้างเฉลี่ย 17,500 บาท ส่งเงินสมทบ 240 เดือน (20 ปี): อัตรา ${(r.rate * 100).toLocaleString('th-TH')}% ได้บำนาญ ${eur(r.monthly)} ต่อเดือน`; },
    faq: [['ต้องส่งกี่เดือน', 'อย่างน้อย 180 เดือน ถ้าไม่ถึงจะได้เงินก้อน (บำเหน็จ) แทน'], ['ค่าจ้างสูงสุดที่ใช้คำนวณคือเท่าไร', '17,500 บาทตั้งแต่ 1 ม.ค. 2569'], ['ตัวเลขแน่นอนไหม', 'เป็นการประมาณ ควรตรวจสอบกับสำนักงานประกันสังคม']],
    related: ['elderly-allowance', 'overtime', 'home-loan'] },
  { slug: 'overtime', frag: 'overtime', cat: 'work', icon: 'clock', name: 'คำนวณค่าล่วงเวลา',
    short: 'คำนวณค่าล่วงเวลาวันทำงานปกติ 1.5 เท่า',
    title: 'คำนวณค่าล่วงเวลา (OT) วันทำงานปกติ 1.5 เท่า | HelloLife365',
    description: 'คำนวณค่าล่วงเวลา (OT) วันทำงานปกติ 1.5 เท่า จากเงินเดือนและจำนวนชั่วโมง ฟรี ใช้ง่าย',
    h1: 'คำนวณค่าล่วงเวลา (OT)', lead: 'ใส่เงินเดือนและชั่วโมงที่ทำล่วงเวลา',
    how: ['ใส่เงินเดือน', 'ใส่ชั่วโมงที่ทำล่วงเวลา', 'ดูค่าล่วงเวลารวม'],
    example: () => { const r = overtime({ monthly: 24000, hours: 10 }); return `เงินเดือน 24,000 บาท (ค่าจ้างชั่วโมงละ ${eur(r.hourly)}) ทำล่วงเวลา 10 ชั่วโมง ได้ ${eur(r.total)}`; },
    faq: [['คำนวณค่าจ้างต่อชั่วโมงอย่างไร', 'เงินเดือน ÷ 30 ÷ 8'], ['วันหยุดล่ะ', 'อัตราต่างกัน หน้านี้คำนวณเฉพาะวันทำงานปกติ']],
    related: ['social-security-pension', 'home-loan', 'vat'] },
  { slug: 'home-loan', frag: 'mortgage', cat: 'home', icon: 'house', name: 'คำนวณสินเชื่อบ้าน',
    short: 'คำนวณค่างวดต่อเดือนจากราคาบ้าน เงินดาวน์ ดอกเบี้ย และระยะเวลากู้',
    title: 'คำนวณค่างวดสินเชื่อบ้านต่อเดือน | HelloLife365',
    description: 'คำนวณค่างวดสินเชื่อบ้านต่อเดือนจากราคาบ้าน เงินดาวน์ ดอกเบี้ยต่อปี และระยะเวลากู้ ฟรี ใช้ง่าย',
    h1: 'สินเชื่อบ้าน: ค่างวดต่อเดือน', lead: 'ใส่ราคาบ้าน เงินดาวน์ ดอกเบี้ย และจำนวนปี',
    how: ['ใส่ราคาบ้านและเงินดาวน์', 'ใส่ดอกเบี้ยและจำนวนปี', 'ดูค่างวด ยอดรวม และดอกเบี้ยรวม'],
    example: () => { const r = mortgage({ price: 3000000, down: 300000, aprPct: 5.5, years: 30 }); return `บ้าน 3,000,000 บาท ดาวน์ 300,000 บาท ดอกเบี้ย 5.5% 30 ปี: ยอดกู้ ${eur(r.amount)} ค่างวด ${eur(r.monthly)} ต่อเดือน ดอกเบี้ยรวมประมาณ ${eur(r.totalInterest)}`; },
    faq: [['ดอกเบี้ยคงที่ไหม', 'การคำนวณนี้สมมติว่าคงที่ ดอกเบี้ยลอยตัวทำให้ค่างวดเปลี่ยน'], ['ไม่รวมอะไรบ้าง', 'ค่าธรรมเนียม ประกัน และภาษีต่าง ๆ']],
    related: ['vat', 'overtime', 'elderly-allowance'] },
  { slug: 'vat', frag: 'vat', cat: 'home', icon: 'percent', name: 'คำนวณภาษีมูลค่าเพิ่ม (VAT 7%)',
    short: 'คำนวณราคารวม VAT หรือไม่รวม VAT ที่อัตรา 7%',
    title: 'คำนวณ VAT 7% รวมและไม่รวมภาษี | HelloLife365',
    description: 'คำนวณภาษีมูลค่าเพิ่ม 7% จากราคาไม่รวม VAT เป็นรวม VAT และกลับกัน ฟรี ใช้ง่าย',
    h1: 'คำนวณ VAT 7%', lead: 'ใส่จำนวนเงิน เลือกทิศทาง แล้วดูผลลัพธ์',
    how: ['เลือกทิศทางการคำนวณ', 'ใส่จำนวนเงิน', 'ดูราคาไม่รวม VAT ภาษี และราคารวม'],
    example: () => { const r = vat({ amount: 1000 }); return `1,000 บาท ไม่รวม VAT: ภาษี ${eur(r.tax)} รวม ${eur(r.gross)}`; },
    faq: [['VAT 7% ถึงเมื่อไร', 'ครม. ขยายเวลาคงอัตรา 7% ถึง 30 ก.ย. 2570 ตรวจสอบสถานะล่าสุดกับกรมสรรพากร']],
    related: ['home-loan', 'overtime', 'elderly-allowance'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="th">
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
  <meta property="og:locale" content="th_TH">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/th/th-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">ข้ามไปยังเนื้อหา</a>
  <header class="top">
    <a class="brand" href="/th">HelloLife365 · เครื่องคิดเลขชีวิตประจำวัน</a>
  </header>
  <nav class="cat-nav" aria-label="หมวดเครื่องคิดเลข">
    <a href="/th"${current === 'hub' ? ' aria-current="page"' : ''}>เครื่องคิดเลขทั้งหมด</a>
${CATEGORIES.map((c) => `    <a href="/th#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">ผลลัพธ์ทั้งหมดเป็นเพียงการประมาณ ตัวเลขทางการอยู่ที่สำนักงานประกันสังคม กรมสรรพากร และธนาคารของท่าน ไม่ใช่คำแนะนำทางกฎหมาย ภาษี หรือการเงิน</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/th/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'เครื่องคิดเลขชีวิตประจำวันในประเทศไทย: เบี้ยยังชีพ บำนาญชราภาพ ค่าล่วงเวลา | HelloLife365';
  const description = `เครื่องคิดเลขฟรี ใช้ง่าย สำหรับชีวิตประจำวันในประเทศไทย: เบี้ยยังชีพผู้สูงอายุ บำนาญชราภาพ ค่าล่วงเวลา สินเชื่อบ้าน และ VAT รวม ${PAGES.length} รายการ ผู้สูงอายุมาก่อน`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>เครื่องคิดเลขชีวิตประจำวันในประเทศไทย</h1>
    <p class="lead">เครื่องคิดเลขฟรี ${PAGES.length} รายการ ผู้สูงอายุมาก่อน ตัวเลขที่ท่านกรอกอยู่ในอุปกรณ์ของท่านเท่านั้น</p>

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
    <p class="crumbs"><a href="/th">เครื่องคิดเลขทั้งหมด</a> › <a href="/th#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">วิธีใช้</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">ตัวอย่าง</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">คำถามที่พบบ่อย</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">เครื่องคิดเลขที่เกี่ยวข้อง</h2>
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
console.log(`태국판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
