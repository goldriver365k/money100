/**
 * Versão brasileira (pt-BR, Brasil): portal /br + páginas /br/<slug>. Formulários: scripts/br-fragments, cálculo: site/br/br-calc.js, ecrã: site/br/br-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, fgts, netSalary, financing, overtime } from '../site/br/br-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'br-fragments');
const OUT = path.join(ROOT, 'site', 'br');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CATEGORIES = [
  { id: 'seniors', name: 'Aposentadoria', blurb: 'Idade para se aposentar no INSS e FGTS.' },
  { id: 'work', name: 'Trabalho e salário', blurb: 'Salário líquido, INSS, Imposto de Renda e horas extras.' },
  { id: 'home', name: 'Casa e dinheiro', blurb: 'Financiamento imobiliário.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = 'Regras do Brasil 2026';
export const PAGES = [
  { slug: 'idade-aposentadoria', frag: 'age', cat: 'seniors', icon: 'clock', name: 'Idade para se aposentar (INSS)',
    short: 'Veja a idade mínima para a aposentadoria por idade e se você já cumpre a carência.',
    title: 'Aposentadoria por idade INSS 2026: 62 e 65 anos | HelloLife365',
    description: 'Veja a idade mínima da aposentadoria por idade no INSS (62 anos mulher, 65 anos homem) e se você cumpre a carência de 15 ou 20 anos. Grátis e simples.',
    h1: 'Com que idade posso me aposentar pelo INSS?', lead: 'Escolha o sexo e escreva os anos de contribuição. Veja a idade mínima e se a carência foi cumprida.',
    how: ['Consulte o seu tempo de contribuição no Meu INSS.', 'Escolha o sexo e escreva os anos de contribuição.', 'Leia a idade mínima e se você já cumpre a carência.'],
    example: () => { const a = retirementAge({ sex: 'f', years: 20 }), b = retirementAge({ sex: 'm', years: 12, beforeReform: false }); return `Mulher com 20 anos de contribuição: idade mínima de ${a.age} anos, carência de ${a.minYears} anos ${a.meetsMinimum ? 'cumprida' : 'não cumprida'}. Homem com 12 anos, que começou depois de 2019: idade mínima de ${b.age} anos, carência de ${b.minYears} anos ainda não cumprida (faltam ${b.missingYears}).`; },
    faq: [['Quantos anos de contribuição são necessários?', 'Mulheres: 15 anos. Homens: 15 anos se já contribuíam antes de 13/11/2019 e 20 anos se começaram depois.'], ['A idade mínima pode mudar?', 'A regra permanente é 62 anos para mulheres e 65 para homens. Confirme no INSS se há mudança.'], ['Inclui as regras de transição?', 'Não. Quem já contribuía antes da reforma pode ter outras opções, como pontos ou pedágio.']],
    related: ['fgts', 'salario-liquido', 'financiamento-imobiliario'] },
  { slug: 'fgts', frag: 'fgts', cat: 'seniors', icon: 'shield', name: 'FGTS e multa de 40 %',
    short: 'Estime o saldo do FGTS e a multa de 40 % na dispensa sem justa causa.',
    title: 'Calculadora de FGTS 2026: saldo e multa de 40 % | HelloLife365',
    description: 'Calcule o depósito mensal de 8 % do FGTS, o saldo estimado e a multa de 40 % na dispensa sem justa causa. Grátis e simples.',
    h1: 'FGTS: saldo e multa de 40 %', lead: 'Escreva o salário e os meses de trabalho para estimar o saldo e a multa.',
    how: ['Escreva o salário bruto mensal.', 'Escreva os meses de trabalho na empresa.', 'Leia o saldo estimado, a multa de 40 % e o total.'],
    example: () => { const r = fgts({ salary: 3000, months: 24 }); return `Salário de ${brl(3000)} por 24 meses: depósito de ${brl(r.deposit)} por mês, saldo estimado de ${brl(r.balance)}, multa de 40 % de ${brl(r.fine)}, total de ${brl(r.total)}.`; },
    faq: [['Quanto a empresa deposita?', '8 % do salário por mês, sem desconto no salário do trabalhador.'], ['Quem recebe a multa de 40 %?', 'O trabalhador dispensado sem justa causa. A multa é paga pela empresa sobre o saldo do FGTS.'], ['O valor é exato?', 'É uma estimativa: não inclui correção, saques anteriores nem 13º e férias. Confira no aplicativo FGTS.']],
    related: ['idade-aposentadoria', 'salario-liquido', 'hora-extra'] },
  { slug: 'salario-liquido', frag: 'net', cat: 'work', icon: 'money', name: 'Salário líquido (INSS e Imposto de Renda)',
    short: 'Calcule o salário líquido depois do INSS e do Imposto de Renda, com a isenção até R$ 5.000.',
    title: 'Salário líquido 2026: INSS e Imposto de Renda | HelloLife365',
    description: 'Calcule o salário líquido em 2026 com a tabela do INSS e do Imposto de Renda, incluindo a isenção até R$ 5.000 por mês. Grátis e simples.',
    h1: 'Salário líquido: INSS e Imposto de Renda', lead: 'Escreva o salário bruto e o número de dependentes.',
    how: ['Escreva o salário bruto mensal.', 'Escreva o número de dependentes.', 'Leia o INSS, o Imposto de Renda e o salário líquido.'],
    example: () => { const r = netSalary({ gross: 5900 }); return `Salário bruto de ${brl(5900)}: INSS de ${brl(r.inss)}, Imposto de Renda de ${brl(r.ir)} e salário líquido de ${brl(r.net)}.`; },
    faq: [['Quem fica isento de Imposto de Renda em 2026?', 'Quem ganha até R$ 5.000 por mês. Entre R$ 5.000,01 e R$ 7.350 há uma redução gradual do imposto.'], ['Qual é o salário mínimo em 2026?', 'R$ 1.621,00 por mês.'], ['O valor é exato?', 'É uma estimativa. Outros descontos (vale-transporte, plano de saúde) e rendimentos mudam o resultado.']],
    related: ['hora-extra', 'fgts', 'idade-aposentadoria'] },
  { slug: 'financiamento-imobiliario', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Simulador de financiamento imobiliário',
    short: 'Calcule a parcela do financiamento imobiliário pelo sistema SAC ou Price.',
    title: 'Simulador de financiamento imobiliário: SAC e Price | HelloLife365',
    description: 'Simule a parcela do financiamento imobiliário pelo SAC ou pela Tabela Price a partir do valor do imóvel, da entrada, dos juros e do prazo. Grátis.',
    h1: 'Financiamento imobiliário: parcela mensal', lead: 'Escolha o sistema e escreva o valor do imóvel, a entrada, os juros e o prazo.',
    how: ['Escolha SAC ou Price.', 'Escreva o valor do imóvel e a entrada.', 'Escreva os juros efetivos anuais e o prazo e leia a parcela.'],
    example: () => { const s = financing({ price: 400000, down: 100000, aprPct: 11.5, years: 30, system: 'sac' }); return `Imóvel de ${brl(400000)}, entrada de ${brl(100000)}, juros de 11,5 % ao ano por 30 anos no SAC: primeira parcela de ${brl(s.first)}, última de ${brl(s.last)} e cerca de ${brl(s.totalInterest)} de juros.`; },
    faq: [['Qual é a diferença entre SAC e Price?', 'No SAC a parcela começa maior e diminui. Na Price a parcela é fixa, mas os juros totais costumam ser maiores.'], ['O que não está incluído?', 'Seguros, tarifas, ITBI, escritura e a correção pela TR.']],
    related: ['salario-liquido', 'hora-extra', 'idade-aposentadoria'] },
  { slug: 'hora-extra', frag: 'overtime', cat: 'work', icon: 'percent', name: 'Calculadora de horas extras',
    short: 'Calcule as horas extras com adicional de 50 % ou 100 % a partir do salário.',
    title: 'Calculadora de horas extras: 50 % e 100 % | HelloLife365',
    description: 'Calcule o valor das horas extras com adicional de 50 % e 100 % a partir do salário e da jornada semanal. Grátis e simples.',
    h1: 'Calculadora de horas extras', lead: 'Escreva o salário, a jornada e as horas extras trabalhadas.',
    how: ['Escreva o salário bruto e escolha a jornada semanal.', 'Escreva as horas extras de 50 % e de 100 %.', 'Leia o valor da hora e o total.'],
    example: () => { const r = overtime({ salary: 2200, hours50: 10, hours100: 5 }); return `Salário de ${brl(2200)} em jornada de 44 horas: a hora vale ${brl(r.hour)}. Com 10 horas a 50 % e 5 horas a 100 %, as horas extras somam ${brl(r.total)}.`; },
    faq: [['Como se calcula o valor da hora?', 'Salário mensal dividido por 220 na jornada de 44 horas semanais (200 com 40 horas).'], ['O adicional é sempre 50 %?', 'É o mínimo. Domingos, feriados ou a convenção coletiva podem prever 100 % ou mais.'], ['Inclui o DSR?', 'Não. O reflexo no descanso semanal, nas férias e no 13º não está incluído.']],
    related: ['salario-liquido', 'fgts', 'financiamento-imobiliario'] },
];
const brl = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="pt-BR">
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
  <meta property="og:locale" content="pt_BR">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/br/br-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Saltar para o conteúdo</a>
  <header class="top">
    <a class="brand" href="/br">HelloLife365 · Calculadoras do dia a dia</a>
  </header>
  <nav class="cat-nav" aria-label="Categorias de calculadoras">
    <a href="/br"${current === 'hub' ? ' aria-current="page"' : ''}>Todas as calculadoras</a>
${CATEGORIES.map((c) => `    <a href="/br#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Todos os resultados são estimativas. Valem os valores oficiais do INSS, da Receita Federal, da Caixa e do seu banco. Isto não é aconselhamento jurídico, fiscal nem financeiro.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/br/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Calculadoras do dia a dia no Brasil: aposentadoria, FGTS, salário líquido e financiamento | HelloLife365';
  const description = `Calculadoras gratuitas e simples para o dia a dia no Brasil: aposentadoria pelo INSS, FGTS, salário líquido, financiamento imobiliário e horas extras. ${PAGES.length} calculadoras, primeiro as para idosos.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Calculadoras do dia a dia no Brasil</h1>
    <p class="lead">${PAGES.length} calculadoras gratuitas, primeiro as para idosos. Os seus números ficam no seu dispositivo.</p>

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
    <p class="crumbs"><a href="/br">Todas as calculadoras</a> › <a href="/br#${p.cat}">${catName(p.cat)}</a></p>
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
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></brtails>`).join('\n')}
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
console.log(`브라질판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
