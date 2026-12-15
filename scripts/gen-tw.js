/**
 * 대만판(번체 중국어) 페이지 생성: /tw (분야별 허브) + /tw/<slug> (계산기별 페이지).
 * 폼 조각은 scripts/tw-fragments/<id>.html, 계산은 site/tw/tw-calc.js, 화면 연결은 site/tw/tw-page.js.
 * 스타일은 미국판 /us/us.css 를 그대로 쓴다. 실행: node scripts/gen-tw.js (npm run gen 에도 포함)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laborPension, nationalPension, overtime, wageConvert, mortgage } from '../site/tw/tw-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'tw-fragments');
const OUT = path.join(ROOT, 'site', 'tw');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nt = (n) => 'NT$' + Math.round(n).toLocaleString('en-US');

export const CATEGORIES = [
  { id: 'seniors', name: '銀髮族', blurb: '勞保與國民年金的老年年金，退休後每月領多少。' },
  { id: 'work', name: '薪資與工時', blurb: '加班費、月薪與時薪換算。' },
  { id: 'home', name: '房屋與貸款', blurb: '房貸每月要繳多少。' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4 4 0 0 1 12 7.6a4 4 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
};
const BASIS = '2026 年台灣規定';
export const PAGES = [
  { slug: 'labor-pension', frag: 'labor', cat: 'seniors', icon: 'shield', name: '勞保老年年金試算',
    short: '依年資與投保薪資，算出每月可領的勞保老年年金，並比較提前或延後請領。',
    title: '勞保老年年金試算 2026：每月可領多少？| HelloLife365',
    description: '輸入平均月投保薪資與勞保年資，用 A 式、B 式算出每月老年年金，並看提前或延後請領每年增減 4%。免費、簡單。',
    h1: '勞保老年年金試算', lead: '輸入你的平均月投保薪資與勞保年資，馬上看到每月可領多少。',
    how: ['到勞保局「e 化服務系統」查詢你的年資與投保薪資。', '填入平均月投保薪資（最高 60 個月的平均）與年資。', '選擇法定請領年齡與你打算請領的年齡，比較金額。'],
    example: () => { const a = laborPension({ avgSalary: 45800, years: 30 }), b = laborPension({ avgSalary: 45800, years: 30, claimAge: 60 }), c = laborPension({ avgSalary: 45800, years: 30, claimAge: 70 }); return `平均月投保薪資 45,800 元、年資 30 年：65 歲請領每月 ${nt(a.monthly)}（B 式較高）；提前到 60 歲每月 ${nt(b.monthly)}；延後到 70 歲每月 ${nt(c.monthly)}。`; },
    faq: [['A 式和 B 式有什麼不同？', 'A 式是「投保薪資 × 年資 × 0.775% ＋ 3,000」，B 式是「投保薪資 × 年資 × 1.55%」。系統會自動採用金額較高的一種。'], ['提前請領划算嗎？', '每提前 1 年少領 4%，而且是終身減少。身體健康、打算領很久的人，延後請領通常領得更多。'], ['年資不到 15 年怎麼辦？', '年資未滿 15 年不能領老年年金，可改領老年一次金。請洽勞保局確認。']],
    related: ['national-pension', 'overtime-pay', 'mortgage-loan'] },
  { slug: 'national-pension', frag: 'national', cat: 'seniors', icon: 'heart', name: '國民年金老年年金試算',
    short: '沒有勞保的人，依國保年資算出每月可領的老年年金。',
    title: '國民年金老年年金試算 2026：A 式 B 式每月多少 | HelloLife365',
    description: '輸入國保年資，用 A 式與 B 式算出 2026 年國民年金老年年金每月可領金額。免費、簡單。',
    h1: '國民年金老年年金試算', lead: '輸入你繳國保的年資，看每月可領多少老年年金。',
    how: ['輸入國保年資（年）。', '若已領勞保等按月年金，選「有」。', '看 A 式、B 式金額與實際可領的金額。'],
    example: () => { const a = nationalPension({ years: 15 }), b = nationalPension({ years: 40 }); return `國保年資 15 年：A 式 ${nt(a.a)}、B 式 ${nt(a.b)}，每月可領 ${nt(a.monthly)}。年資 40 年：A 式 ${nt(b.a)}、B 式 ${nt(b.b)}，每月可領 ${nt(b.monthly)}。`; },
    faq: [['誰可以領國保老年年金？', '年滿 65 歲、參加過國保且符合資格的人。詳細條件請洽勞保局。'], ['加計 5,000 元修法通過了嗎？', '行政院提案把 A 式的加計金額從 4,049 元提高到 5,000 元，尚未完成修法，因此本計算器仍用 4,049 元。']],
    related: ['labor-pension', 'wage-convert', 'mortgage-loan'] },
  { slug: 'overtime-pay', frag: 'overtime', cat: 'work', icon: 'clock', name: '平日加班費試算',
    short: '依勞基法第 24 條，算出平日加班可領多少加班費。',
    title: '加班費計算器 2026：平日加班費怎麼算 | HelloLife365',
    description: '依勞動基準法第 24 條，輸入月薪、每天加班時數與天數，算出平日加班費。前 2 小時加給 1/3，之後加給 2/3。',
    h1: '平日加班費試算', lead: '輸入月薪與加班時數，看這個月加班費可領多少。',
    how: ['輸入月薪。', '輸入平日每天加班幾小時（最多 4 小時）。', '輸入這個月加班幾天，看加班費。'],
    example: () => { const r = overtime({ monthly: 48000, hoursPerDay: 3, days: 10 }); return `月薪 48,000 元（時薪約 ${nt(r.hourlyBase)}），每天加班 3 小時、共 10 天：每天 ${nt(r.perDay)}，合計 ${nt(r.total)}。`; },
    faq: [['時薪怎麼算？', '月薪 ÷ 30 ÷ 8，也就是月薪 ÷ 240。'], ['休息日和國定假日呢？', '規定不同，本計算器只算平日加班。請參考勞動部的加班費試算工具。']],
    related: ['wage-convert', 'labor-pension', 'mortgage-loan'] },
  { slug: 'wage-convert', frag: 'wage', cat: 'work', icon: 'money', name: '月薪時薪換算',
    short: '月薪換成時薪，或時薪換成月薪，並和基本工資比較。',
    title: '月薪時薪換算器 2026（基本工資 29,500）| HelloLife365',
    description: '月薪與時薪互相換算，並與 2026 年基本工資（月薪 29,500 元、時薪 196 元）比較。免費、簡單。',
    h1: '月薪、時薪換算', lead: '選擇你知道的是月薪還是時薪，輸入金額就能換算。',
    how: ['選擇月薪或時薪。', '輸入金額。', '看換算結果，以及是否低於基本工資。'],
    example: () => { const r = wageConvert({ mode: 'monthly', amount: 30000 }); return `月薪 30,000 元，約等於時薪 ${nt(r.hourly)}。`; },
    faq: [['2026 年基本工資是多少？', '月薪 29,500 元，時薪 196 元。']],
    related: ['overtime-pay', 'labor-pension', 'national-pension'] },
  { slug: 'mortgage-loan', frag: 'mortgage', cat: 'home', icon: 'house', name: '房貸月付金試算',
    short: '輸入房價、自備款、利率與年限，算出每月要繳多少。',
    title: '房貸試算：每月月付金多少 | HelloLife365',
    description: '輸入房價、自備款、年利率與貸款年限，用本息平均攤還算出每月月付金與總利息。免費、簡單。',
    h1: '房貸月付金試算', lead: '輸入房價、自備款、利率與年限，看每月要繳多少。',
    how: ['輸入房價與自備款。', '輸入年利率與貸款年限。', '看每月月付金、總還款金額與總利息。'],
    example: () => { const r = mortgage({ price: 10000000, down: 2000000, aprPct: 2.2, years: 30 }); return `房價 1,000 萬元、自備款 200 萬元、年利率 2.2%、30 年：貸款 ${nt(r.loan)}，每月 ${nt(r.monthly)}，總利息約 ${nt(r.totalInterest)}。`; },
    faq: [['什麼是本息平均攤還？', '每月繳同樣的金額，前期利息多、本金少，後期相反。'], ['利率會變嗎？', '多數貸款是浮動利率，利率變動時月付金也會變。本計算器假設利率固定。']],
    related: ['wage-convert', 'labor-pension', 'national-pension'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="zh-Hant-TW">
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
  <meta property="og:locale" content="zh_TW">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/tw/tw-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">跳到主要內容</a>
  <header class="top">
    <a class="brand" href="/tw">HelloLife365 · 生活計算機</a>
  </header>
  <nav class="cat-nav" aria-label="計算機分類">
    <a href="/tw"${current === 'hub' ? ' aria-current="page"' : ''}>全部計算機</a>
${CATEGORIES.map((c) => `    <a href="/tw#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">計算結果僅供參考，實際金額以勞保局、稅務機關、銀行等官方公告為準。本頁不構成法律、稅務或財務建議。</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/tw/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = '台灣生活計算機：勞保、國民年金、加班費、房貸 | HelloLife365';
  const description = `免費、簡單的台灣生活計算機：勞保老年年金、國民年金、加班費、月薪時薪、房貸，共 ${PAGES.length} 種，銀髮族常用的放最前面。`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>台灣生活計算機</h1>
    <p class="lead">共 ${PAGES.length} 種免費計算機，銀髮族常用的放在最前面。你輸入的數字只留在你的裝置上。</p>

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
    <p class="crumbs"><a href="/tw">全部計算機</a> › <a href="/tw#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">使用方法</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">範例</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">常見問題</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">相關計算機</h2>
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
console.log(`대만판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
