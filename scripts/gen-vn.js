/**
 * Phiên bản tiếng Việt (vi): cổng /vn + trang /vn/<slug>. Biểu mẫu: scripts/vn-fragments, tính toán: site/vn/vn-calc.js, giao diện: site/vn/vn-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, wage, overtime, mortgage, savings } from '../site/vn/vn-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'vn-fragments');
const OUT = path.join(ROOT, 'site', 'vn');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);
const eur0 = eur;

export const CATEGORIES = [
  { id: 'seniors', name: 'Người cao tuổi', blurb: 'Nghỉ hưu: bao nhiêu tuổi thì được nghỉ hưu.' },
  { id: 'work', name: 'Việc làm và lương', blurb: 'Lương tháng, lương giờ, lương tối thiểu vùng và tiền làm thêm giờ.' },
  { id: 'home', name: 'Nhà ở và tiền bạc', blurb: 'Vay mua nhà và tiết kiệm.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Quy định tại Việt Nam 2026';
const dur = (x) => `${x.years} tuổi${x.months ? ' ' + x.months + ' tháng' : ''}`;
export const PAGES = [
  { slug: 'tuoi-nghi-huu', frag: 'age', cat: 'seniors', icon: 'shield', name: 'Tuổi nghỉ hưu theo năm',
    short: 'Xem tuổi nghỉ hưu của nam và nữ theo năm nghỉ hưu, từ 2021 đến khi đạt mức cuối.',
    title: 'Tuổi nghỉ hưu 2026: nam 61 tuổi 6 tháng, nữ 57 tuổi | HelloLife365',
    description: 'Tra tuổi nghỉ hưu theo năm trong điều kiện lao động bình thường: năm 2026 nam 61 tuổi 6 tháng, nữ 57 tuổi. Miễn phí, dễ dùng.',
    h1: 'Tuổi nghỉ hưu theo năm', lead: 'Nhập năm nghỉ hưu để biết tuổi nghỉ hưu của nam và nữ.',
    how: ['Nhập năm bạn dự định nghỉ hưu.', 'Xem tuổi nghỉ hưu của nam và của nữ.', 'Đối chiếu với tháng sinh của bạn và hỏi cơ quan bảo hiểm xã hội nếu cần.'],
    example: () => { const a = retirementAge({ year: 2026 }), b = retirementAge({ year: 2035 }); return `Năm 2026: nam ${dur(a.male)}, nữ ${dur(a.female)}. Năm 2035: nam ${dur(b.male)}, nữ ${dur(b.female)}.`; },
    faq: [['Tuổi nghỉ hưu cao nhất là bao nhiêu?', 'Nam đến 62 tuổi vào năm 2028, nữ đến 60 tuổi vào năm 2035 (điều kiện lao động bình thường).'], ['Có được nghỉ hưu sớm không?', 'Người làm công việc nặng nhọc, độc hại hoặc suy giảm khả năng lao động có thể nghỉ sớm hơn theo quy định.'], ['Còn mức lương hưu?', 'Mức lương hưu phụ thuộc số năm đóng bảo hiểm xã hội và mức bình quân tiền lương đóng. Trang này chưa tính mức lương hưu.']],
    related: ['luong-toi-thieu-vung', 'tiet-kiem', 'vay-mua-nha'] },
  { slug: 'luong-toi-thieu-vung', frag: 'wage', cat: 'work', icon: 'money', name: 'Lương tháng, lương giờ và lương tối thiểu vùng',
    short: 'Quy đổi lương tháng và lương giờ, so với lương tối thiểu vùng năm 2026.',
    title: 'Lương tối thiểu vùng 2026: quy đổi lương tháng, lương giờ | HelloLife365',
    description: 'Quy đổi lương tháng sang lương giờ và so sánh với lương tối thiểu vùng 2026 (vùng I 5.310.000 đồng). Miễn phí, dễ dùng.',
    h1: 'Lương tháng, lương giờ và lương tối thiểu vùng', lead: 'Chọn điều bạn biết, nhập số tiền và vùng làm việc.',
    how: ['Chọn lương tháng hoặc lương giờ.', 'Nhập số tiền và chọn vùng.', 'Xem kết quả và so sánh với lương tối thiểu vùng.'],
    example: () => { const r = wage({ mode: 'monthly', amount: 8000000, region: 1 }); return `Lương 8.000.000 đồng/tháng ở vùng I ≈ ${eur(r.hourly)}/giờ (lương tối thiểu vùng I: ${eur(r.minMonthly)}/tháng).`; },
    faq: [['Lương tối thiểu vùng 2026 là bao nhiêu?', 'Vùng I 5.310.000; vùng II 4.730.000; vùng III 4.140.000; vùng IV 3.700.000 đồng/tháng.'], ['Đây có phải lương thực nhận không?', 'Không. Đây là lương trước khi trừ bảo hiểm và thuế.']],
    related: ['tien-lam-them-gio', 'tuoi-nghi-huu', 'vay-mua-nha'] },
  { slug: 'tien-lam-them-gio', frag: 'overtime', cat: 'work', icon: 'clock', name: 'Tiền làm thêm giờ',
    short: 'Tính tiền làm thêm giờ ngày thường, ngày nghỉ và ngày lễ.',
    title: 'Tính tiền làm thêm giờ: 150%, 200%, 300% | HelloLife365',
    description: 'Tính tiền lương làm thêm giờ theo Bộ luật Lao động: ngày thường 150%, ngày nghỉ hằng tuần 200%, ngày lễ 300%. Miễn phí.',
    h1: 'Tiền làm thêm giờ', lead: 'Nhập lương tháng và số giờ làm thêm trong từng loại ngày.',
    how: ['Nhập lương tháng.', 'Nhập số giờ làm thêm ngày thường, ngày nghỉ hằng tuần và ngày lễ.', 'Xem tổng tiền làm thêm giờ.'],
    example: () => { const r = overtime({ monthly: 10400000, weekdayHours: 10, restHours: 8 }); return `Lương 10.400.000 đồng/tháng (${eur(r.hourly)}/giờ), làm thêm 10 giờ ngày thường và 8 giờ ngày nghỉ: ${eur(r.total)}.`; },
    faq: [['Mức tối thiểu là bao nhiêu?', 'Ngày thường 150%, ngày nghỉ hằng tuần 200%, ngày lễ và Tết 300% (chưa kể tiền lương ngày lễ).'], ['Có tính làm đêm không?', 'Không. Trang này chưa tính phần làm đêm.']],
    related: ['luong-toi-thieu-vung', 'tuoi-nghi-huu', 'tiet-kiem'] },
  { slug: 'vay-mua-nha', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Tính khoản vay mua nhà',
    short: 'Tính số tiền trả góp mỗi tháng theo giá nhà, tiền trả trước, lãi suất và thời gian vay.',
    title: 'Tính khoản vay mua nhà: trả góp hằng tháng | HelloLife365',
    description: 'Tính số tiền trả góp mỗi tháng khi vay mua nhà theo giá nhà, tiền trả trước, lãi suất và thời gian vay. Miễn phí, dễ dùng.',
    h1: 'Vay mua nhà: trả góp hằng tháng', lead: 'Nhập giá nhà, tiền trả trước, lãi suất và số năm vay.',
    how: ['Nhập giá nhà và số tiền trả trước.', 'Nhập lãi suất và số năm vay.', 'Xem số tiền trả mỗi tháng, tổng tiền và tổng lãi.'],
    example: () => { const r = mortgage({ price: 3000000000, down: 900000000, aprPct: 8.5, years: 20 }); return `Nhà 3 tỷ đồng, trả trước 900 triệu đồng, lãi suất 8,5%/năm, vay 20 năm: khoản vay ${eur(r.amount)}, trả mỗi tháng ${eur(r.monthly)}, tổng lãi khoảng ${eur(r.totalInterest)}.`; },
    faq: [['Lãi suất có cố định không?', 'Phép tính này giả định lãi suất cố định. Thực tế thường thả nổi sau thời gian ưu đãi.'], ['Chưa gồm khoản gì?', 'Phí, bảo hiểm và thuế chưa được tính.']],
    related: ['tiet-kiem', 'luong-toi-thieu-vung', 'tuoi-nghi-huu'] },
  { slug: 'tiet-kiem', frag: 'save', cat: 'home', icon: 'coin', name: 'Tính tiền tiết kiệm lãi kép',
    short: 'Xem tiền tiết kiệm tăng thế nào khi gửi thêm mỗi tháng và có lãi.',
    title: 'Tính tiền tiết kiệm lãi kép | HelloLife365',
    description: 'Tính số tiền tiết kiệm sau nhiều năm khi gửi thêm mỗi tháng và hưởng lãi kép. Miễn phí, dễ dùng.',
    h1: 'Tiết kiệm: tiền của bạn tăng thế nào', lead: 'Nhập số tiền ban đầu, số tiền gửi thêm mỗi tháng, lãi suất và số năm.',
    how: ['Nhập số tiền ban đầu và số tiền gửi mỗi tháng.', 'Nhập lãi suất và số năm.', 'Xem số tiền cuối kỳ và tiền lãi.'],
    example: () => { const r = savings({ initial: 100000000, monthly: 2000000, aprPct: 5, years: 10 }); return `100 triệu đồng và gửi thêm 2 triệu đồng mỗi tháng, lãi 5%/năm trong 10 năm: khoảng ${eur(r.future)} (tiền gốc đã gửi: ${eur(r.contributed)}).`; },
    faq: [['Có tính thuế không?', 'Không. Lãi tiền gửi và các khoản khác có thể chịu quy định riêng.']],
    related: ['vay-mua-nha', 'tuoi-nghi-huu', 'luong-toi-thieu-vung'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="vi">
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
  <meta property="og:locale" content="vi_VN">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/vn/vn-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Chuyển đến nội dung</a>
  <header class="top">
    <a class="brand" href="/vn">HelloLife365 · Máy tính đời sống</a>
  </header>
  <nav class="cat-nav" aria-label="Danh mục máy tính">
    <a href="/vn"${current === 'hub' ? ' aria-current="page"' : ''}>Tất cả máy tính</a>
${CATEGORIES.map((c) => `    <a href="/vn#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Mọi kết quả chỉ là ước tính. Số liệu chính thức là của Bảo hiểm xã hội, cơ quan thuế và ngân hàng của bạn. Đây không phải tư vấn pháp lý, thuế hay tài chính.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/vn/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Máy tính đời sống tại Việt Nam: tuổi nghỉ hưu, lương, vay mua nhà | HelloLife365';
  const description = `Máy tính miễn phí, dễ dùng cho đời sống tại Việt Nam: tuổi nghỉ hưu, lương tối thiểu vùng, tiền làm thêm giờ, vay mua nhà và tiết kiệm. ${PAGES.length} máy tính, ưu tiên người cao tuổi.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Máy tính đời sống tại Việt Nam</h1>
    <p class="lead">${PAGES.length} máy tính miễn phí, ưu tiên người cao tuổi. Số bạn nhập chỉ nằm trên thiết bị của bạn.</p>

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
    <p class="crumbs"><a href="/vn">Tất cả máy tính</a> › <a href="/vn#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Cách dùng</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Ví dụ</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Câu hỏi thường gặp</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Máy tính liên quan</h2>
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
console.log(`베트남판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
