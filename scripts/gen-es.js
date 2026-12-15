/**
 * Versión española (es): portal /es + páginas /es/<slug>. Formularios: scripts/es-fragments, cálculo: site/es/es-calc.js, pantalla: site/es/es-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retirementAge, delayedPension, salary, vat, mortgage } from '../site/es/es-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'es-fragments');
const OUT = path.join(ROOT, 'site', 'es');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(n);
const eur0 = (n) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n);

export const CATEGORIES = [
  { id: 'seniors', name: 'Mayores', blurb: 'Jubilación: a qué edad y cuánto sube la pensión si se retrasa.' },
  { id: 'work', name: 'Trabajo y sueldo', blurb: 'Sueldo anual y mensual, y el salario mínimo.' },
  { id: 'home', name: 'Casa y dinero', blurb: 'Hipoteca e IVA.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = 'Normas de España 2026';
export const PAGES = [
  { slug: 'edad-jubilacion', frag: 'age', cat: 'seniors', icon: 'clock', name: 'Edad de jubilación 2026',
    short: 'Descubra a qué edad puede jubilarse según los años que ha cotizado.',
    title: 'Edad de jubilación 2026: calculadora según años cotizados | HelloLife365',
    description: 'Calcule su edad ordinaria de jubilación en 2026: 65 años con 38 años y 3 meses cotizados, o 66 años y 10 meses. Gratis y sencillo.',
    h1: '¿A qué edad me puedo jubilar en 2026?', lead: 'Escriba los años y meses que ha cotizado. Verá su edad ordinaria de jubilación.',
    how: ['Consulte su vida laboral en «Mi Seguridad Social».', 'Escriba los años y meses cotizados.', 'Lea su edad de jubilación y si cumple los 15 años mínimos.'],
    example: () => { const a = retirementAge({ years: 40 }), b = retirementAge({ years: 35 }); return `Con 40 años cotizados: ${a.ageYears} años. Con 35 años cotizados: ${b.ageYears} años y ${b.ageMonths} meses (faltan ${Math.floor(b.monthsToFull / 12)} años y ${b.monthsToFull % 12} meses para poder jubilarse a los 65).`; },
    faq: [['¿Cuántos años necesito como mínimo?', 'Al menos 15 años cotizados, y dos de ellos dentro de los últimos 15 años.'], ['¿Cambia en 2027?', 'Sí. Desde 2027 la edad ordinaria pasa a 67 años, o 65 con 38 años y 6 meses cotizados.'], ['¿Incluye la jubilación anticipada?', 'No. Este cálculo es solo para la edad ordinaria.']],
    related: ['jubilacion-demorada', 'salario-bruto', 'hipoteca'] },
  { slug: 'jubilacion-demorada', frag: 'delay', cat: 'seniors', icon: 'shield', name: 'Jubilación demorada: cuánto sube la pensión',
    short: 'Vea cuánto aumenta su pensión si retrasa la jubilación, con un 4 % por cada año.',
    title: 'Jubilación demorada 2026: calculadora del incremento del 4 % | HelloLife365',
    description: 'Calcule cuánto aumenta su pensión de jubilación si trabaja más allá de la edad ordinaria: un 4 % por cada año completo. Gratis.',
    h1: 'Jubilación demorada: cuánto más cobraré', lead: 'Escriba su pensión prevista y cuántos años completos retrasa la jubilación.',
    how: ['Escriba la pensión mensual que le corresponde.', 'Escriba cuántos años completos retrasa la jubilación.', 'Compare la nueva pensión mensual y anual.'],
    example: () => { const r = delayedPension({ monthly: 1500, years: 2 }); return `Pensión de 1.500 € al mes retrasada 2 años: aumenta un 8 %, pasa a ${eur(r.monthly)} al mes (${eur(r.extraMonthly)} más), ${eur0(r.yearly14)} al año en 14 pagas.`; },
    faq: [['¿Es automático?', 'No. Debe pedirse al solicitar la jubilación y cumplir los requisitos.'], ['¿Hay límite?', 'La pensión máxima en 2026 es de 3.359,60 € al mes en 14 pagas.'], ['¿Hay otras opciones?', 'Sí, por ejemplo un pago único. Consulte con la Seguridad Social.']],
    related: ['edad-jubilacion', 'salario-bruto', 'iva'] },
  { slug: 'salario-bruto', frag: 'salary', cat: 'work', icon: 'money', name: 'Sueldo bruto anual y mensual',
    short: 'Pase de sueldo anual a mensual (12 o 14 pagas) y compárelo con el salario mínimo.',
    title: 'Sueldo bruto anual a mensual 2026 (SMI 1.221 €) | HelloLife365',
    description: 'Convierta su sueldo bruto anual en mensual con 12 o 14 pagas y compárelo con el salario mínimo 2026 (1.221 € en 14 pagas). Gratis.',
    h1: 'Sueldo bruto: de anual a mensual', lead: 'Elija si conoce el sueldo anual o el mensual, y escriba el importe.',
    how: ['Elija sueldo anual o mensual.', 'Escriba el importe bruto y el número de pagas.', 'Lea el resultado y la comparación con el SMI.'],
    example: () => { const r = salary({ mode: 'yearly', amount: 24000, payments: 14 }); return `24.000 € brutos al año en 14 pagas son ${eur(r.monthly)} por paga, o ${eur(r.perMonth12)} al mes si se prorratean en 12.`; },
    faq: [['¿Cuál es el SMI en 2026?', '1.221 € al mes en 14 pagas, 17.094 € al año.'], ['¿Es el sueldo neto?', 'No. Es bruto: de él se descuentan la cotización a la Seguridad Social y el IRPF.']],
    related: ['jubilacion-demorada', 'edad-jubilacion', 'hipoteca'] },
  { slug: 'hipoteca', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Calculadora de hipoteca',
    short: 'Calcule la cuota mensual de su hipoteca según precio, entrada, interés y plazo.',
    title: 'Calculadora de hipoteca: cuota mensual e intereses | HelloLife365',
    description: 'Calcule la cuota mensual de una hipoteca según el precio, la entrada, el interés y el plazo. Gratis y sencillo.',
    h1: 'Hipoteca: cuota mensual', lead: 'Escriba el precio, la entrada, el interés y los años.',
    how: ['Escriba el precio y la entrada.', 'Escriba el interés anual y el plazo.', 'Lea la cuota, el total pagado y los intereses.'],
    example: () => { const r = mortgage({ price: 250000, down: 50000, aprPct: 3.2, years: 25 }); return `Vivienda de 250.000 €, entrada de 50.000 €, interés del 3,2 % a 25 años: préstamo de ${eur0(r.amount)}, cuota de ${eur(r.monthly)} al mes y unos ${eur0(r.totalInterest)} de intereses.`; },
    faq: [['¿Es interés fijo?', 'Este cálculo supone interés fijo. Con interés variable la cuota cambia.'], ['¿Qué gastos faltan?', 'Impuestos de compra, notaría, registro, tasación y seguros no están incluidos.']],
    related: ['iva', 'salario-bruto', 'edad-jubilacion'] },
  { slug: 'iva', frag: 'vat', cat: 'home', icon: 'percent', name: 'Calculadora de IVA',
    short: 'Calcule el precio con IVA o sin IVA con el 21 %, 10 % o 4 %.',
    title: 'Calculadora de IVA: 21 %, 10 % y 4 % | HelloLife365',
    description: 'Calcule el IVA al instante: de precio sin IVA a con IVA y al revés, con los tipos del 21 %, 10 % y 4 %. Gratis.',
    h1: 'Calculadora de IVA', lead: 'Escriba el importe, elija el tipo y vea el resultado.',
    how: ['Elija la dirección del cálculo.', 'Escriba el importe y elija el tipo de IVA.', 'Lea el precio sin IVA, el IVA y el total.'],
    example: () => { const r = vat({ amount: 100, ratePct: 21 }); return `100 € sin IVA al 21 %: ${eur(r.tax)} de IVA, ${eur(r.gross)} en total.`; },
    faq: [['¿Qué es el IVA superreducido?', 'Un 4 % para productos básicos como pan, leche, frutas, verduras y libros.']],
    related: ['hipoteca', 'salario-bruto', 'jubilacion-demorada'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="es">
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
  <meta property="og:locale" content="es_ES">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/es/es-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Saltar al contenido</a>
  <header class="top">
    <a class="brand" href="/es">HelloLife365 · Calculadoras de la vida</a>
  </header>
  <nav class="cat-nav" aria-label="Categorías de calculadoras">
    <a href="/es"${current === 'hub' ? ' aria-current="page"' : ''}>Todas las calculadoras</a>
${CATEGORIES.map((c) => `    <a href="/es#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Todos los resultados son estimaciones. Valen las cifras oficiales de la Seguridad Social, la Agencia Tributaria y su banco. Esto no es asesoramiento legal, fiscal ni financiero.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/es/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Calculadoras de la vida en España: jubilación, sueldo, hipoteca e IVA | HelloLife365';
  const description = `Calculadoras gratuitas y sencillas para la vida diaria en España: edad de jubilación, jubilación demorada, sueldo, hipoteca e IVA. ${PAGES.length} calculadoras, primero las de mayores.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Calculadoras de la vida en España</h1>
    <p class="lead">${PAGES.length} calculadoras gratuitas, primero las de mayores. Sus números se quedan en su dispositivo.</p>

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
    <p class="crumbs"><a href="/es">Todas las calculadoras</a> › <a href="/es#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Cómo se usa</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Ejemplo</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Preguntas frecuentes</h2>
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
console.log(`스페인판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
