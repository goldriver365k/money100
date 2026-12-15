/**
 * 일본판(일본어) 페이지 생성: /jp (분야별 허브) + /jp/<slug>.
 * 폼 조각 scripts/jp-fragments/<id>.html, 계산 site/jp/jp-calc.js, 화면 연결 site/jp/jp-page.js. 스타일은 /us/us.css 공용.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { basicPension, overtime, wageConvert, mortgage, consumptionTax } from '../site/jp/jp-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'jp-fragments');
const OUT = path.join(ROOT, 'site', 'jp');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const yen = (n) => Math.round(n).toLocaleString('en-US') + '円';

export const CATEGORIES = [
  { id: 'seniors', name: 'シニア', blurb: '年金を受け取る年齢で、毎月いくら変わるか。' },
  { id: 'work', name: '給与・働き方', blurb: '残業代、月給と時給の換算。' },
  { id: 'home', name: '住まい・お金', blurb: '住宅ローンと消費税。' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = '2026年度の日本の制度';
export const PAGES = [
  { slug: 'basic-pension', frag: 'nenkin', cat: 'seniors', icon: 'shield', name: '老齢基礎年金（国民年金）の受給額',
    short: '納めた月数と受け取り開始年齢から、毎月の年金額を計算します。繰上げ・繰下げも比べられます。',
    title: '老齢基礎年金の計算 令和8年度｜繰上げ・繰下げの受給額 | HelloLife365',
    description: '令和8年度の満額（月70,608円）をもとに、納付月数と受け取り開始年齢から老齢基礎年金の月額を計算。繰上げは1か月0.4%減、繰下げは0.7%増。無料・かんたん。',
    h1: '老齢基礎年金の受給額', lead: '納めた月数と、年金を受け取り始める年齢を入れてください。毎月の年金額がすぐわかります。',
    how: ['ねんきん定期便などで、保険料を納めた月数を確認します。', '月数と、受け取り開始の年齢を入力します。', '65歳で受け取る場合と比べて、月額がどう変わるか見ます。'],
    example: () => { const a = basicPension({ months: 480, startAge: 65 }), b = basicPension({ months: 480, startAge: 60 }), c = basicPension({ months: 480, startAge: 70 }); return `満額（480か月）の場合：65歳で月${yen(a.monthly)}、60歳に繰上げると月${yen(b.monthly)}（24%減）、70歳に繰下げると月${yen(c.monthly)}（42%増）です。`; },
    faq: [['満額はいくらですか？', '令和8年度は、昭和31年4月2日以後生まれの方で年額847,300円（月70,608円）です。'], ['繰上げすると損ですか？', '繰上げた減額は一生続きます。長生きするほど、65歳から受け取るより総額が少なくなる可能性があります。'], ['厚生年金は含まれますか？', '含まれません。この計算は国民年金（老齢基礎年金）だけです。']],
    related: ['overtime-pay', 'wage-convert', 'mortgage-loan'] },
  { slug: 'overtime-pay', frag: 'overtime', cat: 'work', icon: 'clock', name: '残業代（時間外手当）の計算',
    short: '月給と残業時間から、時間外手当を計算します。月60時間超の割増にも対応。',
    title: '残業代の計算 割増25%・60時間超50% | HelloLife365',
    description: '月給と1か月の残業時間から時間外手当を計算。労働基準法第37条にもとづき、25%割増、月60時間を超える分は50%割増。無料・かんたん。',
    h1: '残業代（時間外手当）の計算', lead: '月給と残業した時間を入れると、残業代がわかります。',
    how: ['月給と、月の平均所定労働時間を入力します（わからなければ160のまま）。', '1か月の時間外労働の時間を入力します。', '残業代の合計を確認します。'],
    example: () => { const r = overtime({ monthly: 320000, hours: 70 }); return `月給320,000円（時給換算${yen(r.hourly)}）で残業70時間：60時間は25%増、残り10時間は50%増で、残業代は${yen(r.pay)}です。`; },
    faq: [['時給はどう計算しますか？', '月給 ÷ 月平均所定労働時間です。手当によっては月給に含めない場合があります。'], ['深夜や休日は？', 'この計算は時間外労働のみです。深夜（25%）や法定休日（35%）の割増は含みません。']],
    related: ['wage-convert', 'basic-pension', 'consumption-tax'] },
  { slug: 'wage-convert', frag: 'wage', cat: 'work', icon: 'money', name: '月給・時給の換算',
    short: '月給を時給に、時給を月給に換算します。',
    title: '月給・時給の換算 令和8年度最低賃金つき | HelloLife365',
    description: '月給と時給をかんたんに換算。令和8年度の最低賃金（全国加重平均1,177円）との比較つき。無料。',
    h1: '月給と時給の換算', lead: '月給か時給のどちらかを入力すると、もう一方がわかります。',
    how: ['月給か時給かを選びます。', '金額と、月の平均所定労働時間を入力します。', '換算結果を確認します。'],
    example: () => { const r = wageConvert({ mode: 'monthly', amount: 250000 }); return `月給250,000円（月160時間）は、時給およそ${yen(r.hourly)}です。`; },
    faq: [['最低賃金はいくらですか？', '令和8年度は全国加重平均で1,177円です。都道府県によって金額が違います。']],
    related: ['overtime-pay', 'basic-pension', 'mortgage-loan'] },
  { slug: 'mortgage-loan', frag: 'mortgage', cat: 'home', icon: 'house', name: '住宅ローンの返済額',
    short: '物件価格・頭金・金利・期間から、毎月の返済額を計算します。',
    title: '住宅ローン返済額シミュレーション | HelloLife365',
    description: '物件価格、頭金、年利、返済期間から、元利均等返済の毎月の返済額と総利息を計算。無料・かんたん。',
    h1: '住宅ローンの毎月の返済額', lead: '物件価格、頭金、金利、返済期間を入れてください。',
    how: ['物件価格と頭金を入力します。', '年利と返済期間を入力します。', '毎月の返済額と総利息を確認します。'],
    example: () => { const r = mortgage({ price: 40000000, down: 5000000, aprPct: 1.5, years: 35 }); return `4,000万円の物件、頭金500万円、年利1.5%、35年：借入${yen(r.loan)}、毎月${yen(r.monthly)}、総利息およそ${yen(r.totalInterest)}です。`; },
    faq: [['元利均等返済とは？', '毎月の返済額が同じ方式です。最初は利息の割合が大きく、だんだん元金の割合が増えます。'], ['金利が変わると？', '変動金利では返済額が変わります。この計算は金利が一定として計算しています。']],
    related: ['consumption-tax', 'wage-convert', 'basic-pension'] },
  { slug: 'consumption-tax', frag: 'tax', cat: 'home', icon: 'percent', name: '消費税の計算',
    short: '税抜と税込を、10%・8%で相互に計算します。',
    title: '消費税計算 税込・税抜 10%・8%（軽減税率）| HelloLife365',
    description: '税抜から税込、税込から税抜を、標準税率10%と軽減税率8%でかんたんに計算。無料。',
    h1: '消費税の計算（税込・税抜）', lead: '金額を入れて、税率を選んでください。',
    how: ['計算の向きを選びます。', '金額を入力し、税率を選びます。', '税額と合計を確認します。'],
    example: () => { const r = consumptionTax({ amount: 1000, ratePct: 10, mode: 'add' }); return `税抜1,000円・税率10%なら、消費税は${yen(r.tax)}、税込は${yen(r.gross)}です。`; },
    faq: [['軽減税率とは？', '飲食料品（外食を除く）や新聞の定期購読などに適用される8%の税率です。']],
    related: ['mortgage-loan', 'overtime-pay', 'wage-convert'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="ja">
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
  <meta property="og:locale" content="ja_JP">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/jp/jp-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">メインコンテンツへ</a>
  <header class="top">
    <a class="brand" href="/jp">HelloLife365 · 生活計算機</a>
  </header>
  <nav class="cat-nav" aria-label="計算機のカテゴリ">
    <a href="/jp"${current === 'hub' ? ' aria-current="page"' : ''}>すべての計算機</a>
${CATEGORIES.map((c) => `    <a href="/jp#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">計算結果は目安です。実際の金額は日本年金機構、税務署、金融機関などの公式の案内をご確認ください。専門的な助言ではありません。</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/jp/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = '日本の生活計算機：年金・残業代・住宅ローン・消費税 | HelloLife365';
  const description = `無料でかんたんな日本の生活計算機：老齢基礎年金、残業代、月給と時給、住宅ローン、消費税の ${PAGES.length} 種類。シニア向けを先頭に。`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>日本の生活計算機</h1>
    <p class="lead">無料の計算機が ${PAGES.length} 種類。シニア向けを先頭に並べています。入力した数字はお使いの端末の中だけで使われます。</p>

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
    <p class="crumbs"><a href="/jp">すべての計算機</a> › <a href="/jp#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">使い方</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">計算例</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">よくある質問</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">関連する計算機</h2>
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
console.log(`일본판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
