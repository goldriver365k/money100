/**
 * Version française (fr) : portail /fr + pages /fr/<slug>. Formulaires : scripts/fr-fragments, calcul : site/fr/fr-calc.js, écran : site/fr/fr-page.js.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { surcoteDecote, wage, vat, mortgage, savings } from '../site/fr/fr-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'fr-fragments');
const OUT = path.join(ROOT, 'site', 'fr');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(n);
const eur0 = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(n);

export const CATEGORIES = [
  { id: 'seniors', name: 'Seniors', blurb: 'Retraite : décote si vous partez avant le taux plein, surcote si vous partez plus tard.' },
  { id: 'work', name: 'Travail et salaire', blurb: 'Salaire mensuel et taux horaire.' },
  { id: 'home', name: 'Logement et argent', blurb: 'Prêt immobilier, TVA et épargne.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Règles en France 2026';
export const PAGES = [
  { slug: 'retraite-surcote-decote', frag: 'surcote', cat: 'seniors', icon: 'shield', name: 'Retraite : décote et surcote',
    short: 'Voyez de combien baisse ou monte votre pension si vous partez avant ou après le taux plein.',
    title: 'Calcul décote et surcote retraite 2026 | HelloLife365',
    description: 'Calculez la décote (0,625 % par trimestre manquant) ou la surcote (1,25 % par trimestre supplémentaire) sur votre pension de retraite. Gratuit et simple.',
    h1: 'Retraite : décote et surcote', lead: 'Indiquez votre pension à taux plein et le nombre de trimestres. Vous voyez la nouvelle pension.',
    how: ['Choisissez : départ avant le taux plein (décote) ou plus tard (surcote).', 'Saisissez votre pension mensuelle de base à taux plein et le nombre de trimestres.', 'Lisez la pension mensuelle et la différence.'],
    example: () => { const a = surcoteDecote({ monthly: 1200, mode: 'decote', quarters: 4 }), b = surcoteDecote({ monthly: 1200, mode: 'surcote', quarters: 4 }); return `Pension de 1 200 € à taux plein : avec 4 trimestres manquants, la décote est de ${(a.pct * 100).toLocaleString('fr-FR')} % et la pension passe à ${eur(a.monthly)}. Avec 4 trimestres de surcote (+${(b.pct * 100).toLocaleString('fr-FR')} %), elle passe à ${eur(b.monthly)}.`; },
    faq: [['Quel est mon âge légal ?', 'Il dépend de votre année de naissance. Pour la génération 1964, il est de 62 ans et 9 mois depuis la suspension de la réforme. Consultez info-retraite.fr pour votre cas.'], ['La décote est-elle définitive ?', 'Oui, elle s’applique à vie sur la pension de base.'], ['Cela inclut-il la retraite complémentaire ?', 'Non. Seule la pension de base est calculée ici.']],
    related: ['salaire-horaire', 'epargne', 'credit-immobilier'] },
  { slug: 'salaire-horaire', frag: 'wage', cat: 'work', icon: 'clock', name: 'Salaire horaire et mensuel',
    short: 'Passez du salaire mensuel au taux horaire, ou l’inverse.',
    title: 'Salaire horaire mensuel : convertisseur brut | HelloLife365',
    description: 'Convertissez un salaire brut mensuel en taux horaire, ou l’inverse, selon vos heures par semaine. Gratuit et simple.',
    h1: 'Salaire horaire et mensuel', lead: 'Choisissez ce que vous connaissez et saisissez le montant.',
    how: ['Choisissez le salaire mensuel ou le taux horaire.', 'Saisissez le montant brut et les heures par semaine.', 'Lisez le résultat.'],
    example: () => { const r = wage({ mode: 'monthly', amount: 2000 }); return `2 000 € bruts par mois à 35 heures : environ ${eur(r.hourly)} de l’heure, soit ${eur(r.yearly)} par an.`; },
    faq: [['Combien d’heures par mois à 35 heures ?', 'Environ 151,67 heures (35 × 52 ÷ 12).'], ['Est-ce le salaire net ?', 'Non, c’est le brut. Les cotisations sociales sont à déduire.']],
    related: ['retraite-surcote-decote', 'tva', 'credit-immobilier'] },
  { slug: 'credit-immobilier', frag: 'mortgage', cat: 'home', icon: 'house', name: 'Calculateur de prêt immobilier',
    short: 'Calculez la mensualité de votre prêt selon le prix, l’apport, le taux et la durée.',
    title: 'Calculateur de prêt immobilier : mensualité et intérêts | HelloLife365',
    description: 'Calculez la mensualité d’un prêt immobilier selon le prix, l’apport, le taux et la durée. Gratuit et simple.',
    h1: 'Prêt immobilier : mensualité', lead: 'Saisissez le prix, l’apport, le taux et la durée.',
    how: ['Saisissez le prix et l’apport.', 'Saisissez le taux annuel et la durée.', 'Lisez la mensualité, le total payé et les intérêts.'],
    example: () => { const r = mortgage({ price: 250000, down: 50000, aprPct: 3.5, years: 25 }); return `Logement à 250 000 €, apport de 50 000 €, taux de 3,5 % sur 25 ans : emprunt de ${eur0(r.amount)}, mensualité de ${eur(r.monthly)}, environ ${eur0(r.totalInterest)} d’intérêts.`; },
    faq: [['Le taux est-il fixe ?', 'Ce calcul suppose un taux fixe.'], ['Qu’est-ce qui n’est pas inclus ?', 'Assurance emprunteur, frais de notaire, frais de dossier et garantie.']],
    related: ['tva', 'epargne', 'salaire-horaire'] },
  { slug: 'tva', frag: 'vat', cat: 'home', icon: 'percent', name: 'Calculatrice de TVA',
    short: 'Calculez le prix HT ou TTC avec la TVA à 20 %, 10 %, 5,5 % ou 2,1 %.',
    title: 'Calculatrice TVA : 20 %, 10 %, 5,5 % et 2,1 % | HelloLife365',
    description: 'Calculez la TVA en un instant : du prix HT au TTC et inversement, avec les taux de 20 %, 10 %, 5,5 % et 2,1 %. Gratuit.',
    h1: 'Calculatrice de TVA', lead: 'Saisissez le montant, choisissez le taux.',
    how: ['Choisissez le sens du calcul.', 'Saisissez le montant et choisissez le taux.', 'Lisez le prix HT, la TVA et le TTC.'],
    example: () => { const r = vat({ amount: 100, ratePct: 20 }); return `100 € HT avec 20 % de TVA : ${eur(r.tax)} de TVA, ${eur(r.gross)} TTC.`; },
    faq: [['Quand le taux de 5,5 % s’applique-t-il ?', 'Par exemple à l’alimentation, aux livres et à certains équipements.']],
    related: ['credit-immobilier', 'epargne', 'salaire-horaire'] },
  { slug: 'epargne', frag: 'save', cat: 'home', icon: 'coin', name: 'Simulateur d’épargne',
    short: 'Voyez comment votre épargne grandit avec des versements mensuels et des intérêts.',
    title: 'Simulateur d’épargne avec intérêts composés | HelloLife365',
    description: 'Calculez comment votre épargne grandit avec des versements mensuels et des intérêts composés. Gratuit et simple.',
    h1: 'Épargne : comment votre argent grandit', lead: 'Saisissez le capital, le versement mensuel, le taux et les années.',
    how: ['Saisissez le capital et le versement mensuel.', 'Saisissez le taux annuel et les années.', 'Lisez le capital final et les intérêts.'],
    example: () => { const r = savings({ initial: 10000, monthly: 200, aprPct: 3, years: 10 }); return `10 000 € plus 200 € par mois à 3 % pendant 10 ans donnent environ ${eur0(r.future)} (versé : ${eur0(r.contributed)}).`; },
    faq: [['Les impôts sont-ils inclus ?', 'Non. Les intérêts peuvent être imposables selon le placement.']],
    related: ['credit-immobilier', 'retraite-surcote-decote', 'tva'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="fr">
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
  <meta property="og:locale" content="fr_FR">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/fr/fr-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Aller au contenu</a>
  <header class="top">
    <a class="brand" href="/fr">HelloLife365 · Calculateurs du quotidien</a>
  </header>
  <nav class="cat-nav" aria-label="Catégories de calculateurs">
    <a href="/fr"${current === 'hub' ? ' aria-current="page"' : ''}>Tous les calculateurs</a>
${CATEGORIES.map((c) => `    <a href="/fr#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Tous les résultats sont des estimations. Seuls font foi les chiffres officiels de l’Assurance retraite, de l’administration fiscale et de votre banque. Ceci n’est pas un conseil juridique, fiscal ou financier.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/fr/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Calculateurs du quotidien en France : retraite, salaire, prêt immobilier, TVA | HelloLife365';
  const description = `Calculateurs gratuits et simples pour le quotidien en France : décote et surcote de la retraite, salaire, prêt immobilier, TVA et épargne. ${PAGES.length} calculateurs, les seniors d’abord.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Calculateurs du quotidien en France</h1>
    <p class="lead">${PAGES.length} calculateurs gratuits, les seniors d’abord. Vos chiffres restent sur votre appareil.</p>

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
    <p class="crumbs"><a href="/fr">Tous les calculateurs</a> › <a href="/fr#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Mode d’emploi</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Exemple</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Questions fréquentes</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Calculateurs associés</h2>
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
console.log(`프랑스판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
