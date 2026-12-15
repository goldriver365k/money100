#!/usr/bin/env node
/**
 * site/ → dist/ 빌드.
 *
 *   npm run build
 *     미리보기용. 검색 차단(noindex, robots Disallow)을 그대로 유지한다.
 *
 *   npm run build:production            (site.config.json 의 siteUrl 사용)
 *   SITE_URL=https://운영도메인 npm run build:production   (환경변수가 우선)
 *     운영용. 공개(public) 페이지의 noindex 를 제거하고 canonical·og:url 을 넣고,
 *     sitemap.xml 과 운영용 robots.txt 를 생성한다. 도메인이 지정되지 않으면 실패한다.
 *     한글 도메인은 ASCII(Punycode) 주소로 바꿔 넣는다.
 *   BUILD_OUT=폴더 로 출력 위치를 바꿀 수 있다(테스트용).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { PAGES } from './pages.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'site');
const OUT = process.env.BUILD_OUT ? path.resolve(process.env.BUILD_OUT) : path.join(ROOT, 'dist');
const CONFIG = JSON.parse(fs.readFileSync(process.env.BUILD_CONFIG ? path.resolve(process.env.BUILD_CONFIG) : path.join(ROOT, 'site.config.json'), 'utf8'));
const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;

function fail(message) {
  console.error(`빌드 실패: ${message}`);
  process.exit(1);
}

function normalizeSiteUrl(raw) {
  if (!raw) fail('운영 도메인이 지정되지 않았습니다. site.config.json 의 siteUrl 을 채우거나 SITE_URL=https://도메인 npm run build:production 으로 실행하세요.');
  let url;
  try {
    url = new URL(raw);
  } catch {
    fail(`SITE_URL 형식이 올바르지 않습니다: ${raw}`);
  }
  if (url.protocol !== 'https:') fail('SITE_URL 은 https:// 로 시작해야 합니다.');
  if (url.pathname !== '/' || url.search || url.hash) fail('SITE_URL 에는 경로·쿼리 없이 도메인만 지정하세요.');
  return url.origin;
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

/** site.config.json 의 siteVerification → meta 태그. 값 형식이 이상하면(공백·따옴표 등) 빌드를 멈춘다 */
function verificationTags() {
  const v = CONFIG.siteVerification ?? {};
  const names = { naver: 'naver-site-verification', google: 'google-site-verification' };
  return Object.entries(names).filter(([k]) => v[k]).map(([k, name]) => {
    if (!/^[A-Za-z0-9_-]{8,128}$/.test(v[k])) fail(`siteVerification.${k} 값 형식이 올바르지 않습니다(영문·숫자·-·_ 만): ${v[k]}`);
    return `<meta name="${name}" content="${v[k]}">`;
  });
}

const production = process.argv.includes('--production');
const siteUrl = production ? normalizeSiteUrl(process.env.SITE_URL || CONFIG.siteUrl) : null;

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

for (const page of PAGES) {
  const file = path.join(OUT, page.file);
  const html = fs.readFileSync(file, 'utf8');
  if (!SEO_BLOCK.test(html)) fail(`${page.file} 에 <!-- seo:start --> 블록이 없습니다.`);
  let block;
  if (production && page.public) {
    const href = escapeAttr(siteUrl + page.path);
    block = [
      '<!-- seo:start -->',
      `<link rel="canonical" href="${href}">`,
      `  <meta property="og:url" content="${href}">`,
      '  <!-- seo:end -->',
    ].join('\n');
  } else {
    block = '<!-- seo:start -->\n  <meta name="robots" content="noindex, nofollow">\n  <!-- seo:end -->';
  }
  let out = html.replace(SEO_BLOCK, block);
  // 검색엔진 소유확인(네이버·구글): 운영 빌드의 홈에만, site.config.json 에 값이 있을 때만 넣는다
  if (page.path === '/') {
    const VERIFY = /<!-- verify:start -->[\s\S]*?<!-- verify:end -->/;
    if (!VERIFY.test(out)) fail('index.html 에 <!-- verify:start --> 자리가 없습니다.');
    const tags = production ? verificationTags() : [];
    out = out.replace(VERIFY, `<!-- verify:start -->${tags.map((t) => `\n  ${t}`).join('')}${tags.length ? '\n  ' : ''}<!-- verify:end -->`);
  }
  // 공유 이미지(og:image)는 메신저·SNS가 읽을 수 있도록 운영 빌드에서 절대 주소로 바꾼다
  if (production) out = out.replaceAll('content="/assets/og-image.png"', `content="${escapeAttr(siteUrl)}/assets/og-image.png"`);
  fs.writeFileSync(file, out);
}

// 모든 페이지 맨 위에 HelloLife365 홈으로 가는 줄을 넣는다(언어는 <html lang> 기준, 스타일은 CSP 때문에 별도 CSS 파일(hl-bar.css)로).
const HL_LABEL = {
  ko: '홈으로 가기', en: 'Back to home', 'zh-hant': '回首頁', 'zh-hans': '返回首页', ja: 'ホームへ', de: 'Zur Startseite', es: 'Ir al inicio',
  pt: 'Voltar ao início', fr: "Retour à l'accueil", vi: 'Về trang chủ', id: 'Ke beranda', th: 'กลับหน้าแรก', hi: 'होम पर जाएँ', it: 'Vai alla home',
  ru: 'На главную', tr: 'Ana sayfaya dön', ms: 'Kembali ke laman utama', fil: 'Bumalik sa home', bn: 'হোমে ফিরুন', ar: 'العودة إلى الرئيسية',
};
function addHomeBar(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, entry.name);
    if (entry.isDirectory()) { addHomeBar(fp); continue; }
    if (!entry.name.endsWith('.html')) continue;
    let html = fs.readFileSync(fp, 'utf8');
    if (!html.includes('<header') || html.includes('class="hl-bar"')) continue;
    const lang = (html.match(/<html[^>]*\slang="([^"]+)"/) || [])[1] || 'ko';
    const rtl = /<html[^>]*\sdir="rtl"/.test(html);
    const key = lang.toLowerCase().startsWith('zh') ? (/hant|tw/i.test(lang) ? 'zh-hant' : 'zh-hans') : lang.toLowerCase().split('-')[0];
    const label = HL_LABEL[key] || HL_LABEL.en;
    const rabbit = '<svg class="hl-rab" viewBox="0 0 56 56" width="44" height="44" aria-hidden="true" focusable="false"><ellipse cx="20" cy="14" rx="5" ry="12" fill="#fff" stroke="#18483F" stroke-width="2.5"/><ellipse cx="36" cy="14" rx="5" ry="12" fill="#fff" stroke="#18483F" stroke-width="2.5"/><ellipse cx="20" cy="15" rx="2" ry="7" fill="#FFB7C3"/><ellipse cx="36" cy="15" rx="2" ry="7" fill="#FFB7C3"/><circle cx="28" cy="35" r="17" fill="#fff" stroke="#18483F" stroke-width="2.5"/><circle cx="22" cy="33" r="2.2" fill="#18483F"/><circle cx="34" cy="33" r="2.2" fill="#18483F"/><path d="M25 40q3 3 6 0" fill="none" stroke="#18483F" stroke-width="2.2" stroke-linecap="round"/><path d="M14 46q14 8 28 0" fill="none" stroke="#F2B100" stroke-width="5" stroke-linecap="round"/></svg>';
    // 토끼가 달려가면서 글자가 나타난다(처음 한 번). 움직임을 줄이는 설정이면 글자만 바로 보인다.
    const bar = `<div class="hl-bar"><a href="https://hellolife365.com" aria-label="HelloLife365 ${label}"><span class="hl-txt"><span class="hl-t"><span aria-hidden="true">🏠</span><b>HelloLife365</b><span class="hl-sub">${label}</span></span><span class="hl-run" aria-hidden="true">${rabbit}</span></span></a></div>\n  `;
    html = html.replace(/<header/, `${bar}<header`).replace('</head>', '  <link rel="stylesheet" href="/assets/css/hl-bar.css">\n</head>');
    fs.writeFileSync(fp, html);
  }
}
addHomeBar(OUT);

if (production) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = PAGES.filter((p) => p.public).map(
    (p) => `  <url>\n    <loc>${siteUrl}${p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`,
  ).join('\n');
  fs.writeFileSync(
    path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  // 모든 검색 로봇 허용 + 네이버(Yeti)·구글(Googlebot) 명시. 관리용 페이지는 없음(정적 사이트)
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nUser-agent: Yeti\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

let commit = 'unknown';
try {
  commit = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim();
  if (execSync('git status --porcelain -- site scripts', { cwd: ROOT }).toString().trim()) commit += '-dirty';
} catch {
  /* git 없음 */
}
fs.writeFileSync(
  path.join(OUT, 'build-info.txt'),
  `commit=${commit}\nbuilt=${new Date().toISOString()}\nmode=${production ? 'production' : 'preview'}\nsite=${siteUrl ?? '-'}\n`,
);

console.log(`빌드 완료 → dist/ (commit ${commit}, ${production ? `운영: ${siteUrl}` : '미리보기: 검색 차단 유지'})`);
