/**
 * Versão portuguesa (pt, Portugal): portal /pt + páginas /pt/<slug>. Formulários: scripts/pt-fragments, cálculo: site/pt/pt-calc.js, ecrã: site/pt/pt-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, delayedPension, salary, vat, mortgage } from '../site/pt/pt-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'pt-fragments');
const OUT = path.join(ROOT, 'site', 'pt');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(n);
const eur0 = (n) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n);

export const CATEGORIES = [
  { id: 'seniors', name: 'Seniores', blurb: 'Reforma: a que idade e quanto sobe a pensão se adiar.' },
  { id: 'work', name: 'Trabalho e salário', blurb: 'Salário anual e mensal, e o salário mínimo.' },
  { id: 'home', name: 'Casa e dinheiro', blurb: 'Crédito habitação e IVA.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = 'Regras de Portugal 2026';
export const PAGES = [
  { slug: 'idade-reforma', frag: 'age', cat: 'seniors', icon: 'clock', name: 'Idade da reforma em 2026',
    short: 'Veja a idade normal de reforma e se já tem os anos de descontos necessários.',
    title: 'Idade da reforma 2026: 66 anos e 9 meses | HelloLife365',
    description: 'Veja a idade normal de acesso à pensão de velhice em 2026 (66 anos e 9 meses) e se cumpre os 15 anos de descontos. Grátis e simples.',
    h1: 'Com que idade me posso reformar em 2026?', lead: 'Escreva os anos com descontos. Veja a idade normal de reforma e se cumpre o mínimo.',
    how: ['Consulte a sua carreira contributiva na Segurança Social Direta.', 'Escreva os anos civis com descontos.', 'Leia a idade de reforma e se cumpre os 15 anos mínimos.'],
    example: () => { const a = retirementAge({ years: 30 }), b = retirementAge({ years: 12 }); return `Com 30 anos de descontos: reforma normal aos ${a.ageYears} anos e ${a.ageMonths} meses. Com 12 anos: ${b.meetsMinimum ? 'cumpre' : 'ainda não cumpre'} os 15 anos mínimos para a pensão contributiva.`; },
    faq: [['Quantos anos de descontos são precisos?', 'No mínimo 15 anos civis com registo de remunerações, seguidos ou não.'], ['A idade muda?', 'Sim. Em 2027 passa para 66 anos e 11 meses.'], ['Inclui reforma antecipada?', 'Não. Este cálculo mostra só a idade normal.']],
    related: ['adiamento-reforma', 'salario-bruto', 'credito-habitacao'] },
  { slug: 'adiamento-reforma', frag: 'delay', cat: 'seniors', icon: 'shield', name: 'Adiar a reforma: quanto sobe a pensão',
    short: 'Veja quanto aumenta a sua pensão por cada mês que adiar a reforma.',
    title: 'Adiar a reforma 2026: bonificação da pensão | HelloLife365',
    description: 'Calcule quanto sobe a sua pensão se adiar a reforma: de 0,33 % a 1 % por mês, conforme os anos de descontos. Grátis e simples.',
    h1: 'Adiar a reforma: quanto vou receber a mais', lead: 'Escreva a pensão prevista, os anos de descontos e os meses de adiamento.',
    how: ['Escreva a pensão mensal prevista.', 'Escreva os anos com descontos e os meses de adiamento.', 'Compare a nova pensão mensal e anual.'],
    example: () => { const r = delayedPension({ monthly: 1000, years: 35, delayMonths: 12 }); return `Pensão de 1000 € com 35 anos de descontos, adiada 12 meses: sobe ${Math.round((r.factor - 1) * 1000) / 10} % (${(r.rate * 100).toLocaleString('pt-PT')} % por mês), passa a ${eur(r.monthly)} por mês.`; },
    faq: [['Quanto sobe por mês?', '0,33 % com 15 a 24 anos de descontos, 0,5 % com 25 a 34, 0,65 % com 35 a 39 e 1 % com 40 ou mais.'], ['Até quando posso adiar?', 'O adiamento conta até aos 70 anos, ou seja, até 39 meses depois dos 66 anos e 9 meses.'], ['O valor é exato?', 'É uma estimativa. Confirme as percentagens e o seu caso na Segurança Social.']],
    related: ['idade-reforma', 'salario-bruto', 'iva'] },
  { slug: 'salario-bruto', frag: 'salary', cat: 'work', icon: 'money', name: 'Salário bruto anual e mensal',
    short: 'Passe de salário anual a mensal (12 ou 14 pagamentos) e compare com o salário mínimo.',
    title: 'Salário bruto anual e mensal 2026 (mínimo 920 €) | HelloLife365',
    description: 'Converta o salário bruto anual em mensal com 12 ou 14 pagamentos e compare com o salário mínimo de 2026 (920 €). Grátis.',
    h1: 'Salário bruto: de anual a mensal', lead: 'Escolha se conhece o salário anual ou o mensal e escreva o valor.',
    how: ['Escolha salário anual ou mensal.', 'Escreva o valor bruto e o número de pagamentos.', 'Leia o resultado e a comparação com o salário mínimo.'],
    example: () => { const r = salary({ mode: 'yearly', amount: 14000, payments: 14 }); return `14 000 € brutos por ano em 14 pagamentos são ${eur(r.monthly)} por pagamento, ou ${eur(r.perMonth12)} por mês em 12 duodécimos.`; },
    faq: [['Qual é o salário mínimo em 2026?', '920 € por mês no Continente, em 14 pagamentos (12 880 € por ano).'], ['É o salário líquido?', 'Não. É bruto: descontam-se o IRS e a Segurança Social.']],
    related: ['adiamento-reforma', 'idade-reforma', 'credito-habitacao'] },
  { slug: 'credito-habitacao', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Simulador de crédito habitação',
    short: 'Calcule a prestação mensal do crédito habitação segundo preço, entrada, juro e prazo.',
    title: 'Simulador de crédito habitação: prestação e juros | HelloLife365',
    description: 'Calcule a prestação mensal de um crédito habitação segundo o preço, a entrada, a taxa de juro e o prazo. Grátis e simples.',
    h1: 'Crédito habitação: prestação mensal', lead: 'Escreva o preço, a entrada, o juro e os anos.',
    how: ['Escreva o preço e a entrada.', 'Escreva o juro anual e o prazo.', 'Leia a prestação, o total pago e os juros.'],
    example: () => { const r = mortgage({ price: 250000, down: 50000, aprPct: 3.2, years: 30 }); return `Casa de 250 000 €, entrada de 50 000 €, juro de 3,2 % a 30 anos: empréstimo de ${eur0(r.amount)}, prestação de ${eur(r.monthly)} por mês e cerca de ${eur0(r.totalInterest)} de juros.`; },
    faq: [['A taxa é fixa?', 'Este cálculo assume taxa fixa. Com taxa variável a prestação muda.'], ['O que não está incluído?', 'IMT, imposto do selo, escritura, avaliação e seguros.']],
    related: ['iva', 'salario-bruto', 'idade-reforma'] },
  { slug: 'iva', frag: 'vat', cat: 'home', icon: 'percent', name: 'Calculadora de IVA',
    short: 'Calcule o preço com IVA ou sem IVA com 23 %, 13 % ou 6 %.',
    title: 'Calculadora de IVA: 23 %, 13 % e 6 % | HelloLife365',
    description: 'Calcule o IVA num instante: de preço sem IVA para com IVA e ao contrário, com as taxas de 23 %, 13 % e 6 %. Grátis.',
    h1: 'Calculadora de IVA', lead: 'Escreva o valor, escolha a taxa e veja o resultado.',
    how: ['Escolha o sentido do cálculo.', 'Escreva o valor e escolha a taxa de IVA.', 'Leia o preço sem IVA, o IVA e o total.'],
    example: () => { const r = vat({ amount: 100, ratePct: 23 }); return `100 € sem IVA a 23 %: ${eur(r.tax)} de IVA, ${eur(r.gross)} no total.`; },
    faq: [['Quais são as taxas no Continente?', '23 % normal, 13 % intermédia e 6 % reduzida.'], ['E nos Açores e na Madeira?', 'As taxas são mais baixas. Esta calculadora usa as do Continente.']],
    related: ['credito-habitacao', 'salario-bruto', 'adiamento-reforma'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="pt-PT">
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
  <meta property="og:locale" content="pt_PT">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/pt/pt-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Saltar para o conteúdo</a>
  <header class="top">
    <a class="brand" href="/pt">HelloLife365 · Calculadoras do dia a dia</a>
  </header>
  <nav class="cat-nav" aria-label="Categorias de calculadoras">
    <a href="/pt"${current === 'hub' ? ' aria-current="page"' : ''}>Todas as calculadoras</a>
${CATEGORIES.map((c) => `    <a href="/pt#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Todos os resultados são estimativas. Valem os valores oficiais da Segurança Social, da Autoridade Tributária e do seu banco. Isto não é aconselhamento jurídico, fiscal nem financeiro.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/pt/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Calculadoras do dia a dia em Portugal: reforma, salário, crédito habitação e IVA | HelloLife365';
  const description = `Calculadoras gratuitas e simples para o dia a dia em Portugal: idade da reforma, adiar a reforma, salário, crédito habitação e IVA. ${PAGES.length} calculadoras, primeiro as para seniores.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Calculadoras do dia a dia em Portugal</h1>
    <p class="lead">${PAGES.length} calculadoras gratuitas, primeiro as para seniores. Os seus números ficam no seu dispositivo.</p>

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
    <p class="crumbs"><a href="/pt">Todas as calculadoras</a> › <a href="/pt#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Como usar</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Exemplo</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Perguntas frequentes</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Calculadoras relacionadas</h2>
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
console.log(`포르투갈판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
