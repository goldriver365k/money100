/**
 * 简体中文版 (zh-Hans): 门户 /cn + 页面 /cn/<slug>。表单: scripts/cn-fragments, 计算: site/cn/cn-calc.js, 界面: site/cn/cn-page.js。
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, pension, incomeTax, overtime, mortgage } from '../site/cn/cn-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'cn-fragments');
const OUT = path.join(ROOT, 'site', 'cn');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 }).format(n);
const f0 = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 0 });
const f2 = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', minimumFractionDigits: 2, maximumFractionDigits: 2 });


export const CATEGORIES = [
  { id: 'seniors', name: '老年人', blurb: '法定退休年龄与基本养老金估算。' },
  { id: 'work', name: '工作与工资', blurb: '个人所得税与加班费。' },
  { id: 'home', name: '住房与金钱', blurb: '房贷月供。' },
];
const ICON = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = '中国规则 2026';
const ym = (r) => `${r.retYear}年${r.retMonth}月`;
export const PAGES = [
  { slug: 'retirement-age', frag: 'retirement', cat: 'seniors', icon: 'clock', name: '法定退休年龄计算器',
    short: '输入出生年月，查看延迟后的法定退休年龄与退休时间。',
    title: '法定退休年龄计算器 2026：延迟退休后几岁退休 | HelloLife365',
    description: '按渐进式延迟法定退休年龄的规定，输入出生年月和类别，计算法定退休年龄、退休时间和最低缴费年限。免费、简单。',
    h1: '法定退休年龄与退休时间', lead: '选择类别，输入出生年月，马上看到结果。',
    how: ['选择退休类别（男职工、女干部或女工人）。', '输入出生年份和月份。', '查看法定退休年龄、退休时间和最低缴费年限。'],
    example: () => { const r = retirementAge({ category: 'woman55', year: 1970, month: 5 }); return `1970年5月出生的女干部（原55岁）：延迟${r.delay}个月，${r.ageYears}岁${r.ageMonths}个月退休，即${ym(r)}。最低缴费年限${r.minYears}年。`; },
    faq: [['延迟退休从什么时候开始？', '自2025年1月1日起，用15年时间逐步实施。'], ['最低缴费年限会变吗？', '2030年起由15年逐步提高到20年，每年提高6个月。'], ['可以提前退休吗？', '达到最低缴费年限后，可自愿选择弹性提前退休，最长提前不超过3年，且不得低于原法定退休年龄。']],
    related: ['pension', 'income-tax', 'mortgage'] },
  { slug: 'pension', frag: 'pension', cat: 'seniors', icon: 'coin', name: '基本养老金估算',
    short: '用社平工资、缴费工资和缴费年限估算每月养老金。',
    title: '基本养老金计算器：基础养老金与个人账户养老金 | HelloLife365',
    description: '基础养老金 =（社平工资 + 指数化月平均缴费工资）÷ 2 × 缴费年限 × 1%。加上个人账户养老金，估算每月能领多少。免费、简单。',
    h1: '每月养老金估算', lead: '输入社平工资、本人缴费工资和缴费年限。',
    how: ['输入当地上年度社平工资和本人指数化月平均缴费工资。', '输入累计缴费年限。', '如有，输入个人账户储存额和计发月数，查看估算结果。'],
    example: () => { const r = pension({ avgWage: 10000, indexed: 8000, years: 30, account: 100000, months: 139 }); return `社平工资10,000元、缴费工资8,000元、缴费30年、个人账户100,000元（计发月数139）：基础养老金约${f2.format(r.base)}，个人账户养老金约${f2.format(r.account)}，合计约${f2.format(r.total)}/月。`; },
    faq: [['至少缴费多少年才能按月领取？', '目前为15年；2030年起逐步提高到20年。'], ['为什么与实际领取不同？', '过渡性养老金、地方政策和每年的待遇调整未计入，请以社保经办机构核定为准。']],
    related: ['retirement-age', 'income-tax', 'overtime'] },
  { slug: 'income-tax', frag: 'tax', cat: 'work', icon: 'percent', name: '个人所得税计算器',
    short: '估算全年个税、每月平均个税和税后收入。',
    title: '个人所得税计算器 2026：综合所得税率表 | HelloLife365',
    description: '按综合所得7级超额累进税率（3%–45%）和每年6万元基本减除费用，估算全年个税与税后收入。免费、简单。',
    h1: '个人所得税估算', lead: '输入月工资、五险一金和专项附加扣除。',
    how: ['输入每月税前工资。', '输入每月五险一金个人缴纳额和专项附加扣除。', '查看全年个税和税后收入。'],
    example: () => { const r = incomeTax({ monthly: 20000, insurance: 3000, extra: 2000 }); return `月薪20,000元、五险一金3,000元、专项附加扣除2,000元：应纳税所得额${f0.format(r.taxable)}，适用税率${Math.round(r.rate * 100)}%，全年个税约${f0.format(r.tax)}（每月约${f0.format(r.month)}）。`; },
    faq: [['起征点是多少？', '每年6万元基本减除费用，相当于每月5,000元。'], ['年终奖怎么算？', '本页按并入综合所得的简化口径估算，实际可能有单独计税等方式。']],
    related: ['overtime', 'pension', 'mortgage'] },
  { slug: 'overtime', frag: 'overtime', cat: 'work', icon: 'money', name: '加班费计算器',
    short: '按工作日150%、休息日200%、节假日300%计算加班费。',
    title: '加班费计算器：150%、200%、300% | HelloLife365',
    description: '小时工资 = 月工资 ÷ 21.75 ÷ 8。工作日150%、休息日200%、法定节假日300%，快速算出加班费。免费、简单。',
    h1: '加班费计算', lead: '输入月工资和各类加班小时数。',
    how: ['输入月工资。', '输入工作日、休息日、法定节假日的加班小时数。', '查看小时工资和加班费合计。'],
    example: () => { const r = overtime({ monthly: 8700, weekday: 10, rest: 8, holiday: 8 }); return `月工资8,700元（小时工资${f2.format(r.hourly)}），工作日10小时、休息日8小时、法定节假日8小时：加班费合计${f2.format(r.total)}。`; },
    faq: [['月计薪天数是多少？', '按21.75天计算。'], ['休息日加班一定付200%吗？', '不能安排补休时才支付不低于200%的工资。']],
    related: ['income-tax', 'pension', 'mortgage'] },
  { slug: 'mortgage', frag: 'mortgage', cat: 'home', icon: 'house', name: '房贷月供计算器',
    short: '等额本息与等额本金，计算月供、总利息。',
    title: '房贷计算器：等额本息与等额本金月供 | HelloLife365',
    description: '输入房价、首付、年利率和年限，计算等额本息和等额本金的月供、总还款额与总利息。免费、简单。',
    h1: '房贷月供', lead: '输入房价、首付、年利率和年限。',
    how: ['选择还款方式。', '输入房价、首付、年利率和贷款年限。', '查看月供、总还款额和总利息。'],
    example: () => { const r = mortgage({ price: 3000000, down: 900000, aprPct: 3.5, years: 30 }); return `房价3,000,000元、首付900,000元、年利率3.5%、30年（等额本息）：贷款${f0.format(r.amount)}，月供约${f2.format(r.monthly)}，总利息约${f0.format(r.totalInterest)}。`; },
    faq: [['两种方式有什么区别？', '等额本息每月还款额固定；等额本金月供逐月递减，总利息更少。'], ['利率从哪里查？', '以银行实际利率为准，可参考中国人民银行授权公布的LPR。']],
    related: ['income-tax', 'overtime', 'pension'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="zh-Hans">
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
  <meta property="og:locale" content="zh_CN">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/cn/cn-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">跳到主要内容</a>
  <header class="top">
    <a class="brand" href="/cn">HelloLife365 · 生活计算器</a>
  </header>
  <nav class="cat-nav" aria-label="计算器分类">
    <a href="/cn"${current === 'hub' ? ' aria-current="page"' : ''}>全部计算器</a>
${CATEGORIES.map((c) => `    <a href="/cn#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">所有结果仅为估算，官方数据以社保经办机构、税务部门和您的银行为准，不构成法律、税务或理财建议。</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/cn/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = '中国生活计算器：退休年龄、养老金、个税、加班费、房贷 | HelloLife365';
  const description = `适用于中国日常生活的免费简单计算器：法定退休年龄、基本养老金、个人所得税、加班费和房贷月供。共${PAGES.length}个，老年人常用的排在前面。`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>中国生活计算器</h1>
    <p class="lead">共${PAGES.length}个免费计算器，老年人常用的排在前面。您输入的数字只保存在您的设备上。</p>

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
    <p class="crumbs"><a href="/cn">全部计算器</a> › <a href="/cn#${p.cat}">${catName(p.cat)}</a></p>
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
      <h2 id="h-ex">示例</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">常见问题</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">相关计算器</h2>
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
console.log(`중국판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
