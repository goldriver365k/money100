/**
 * Versione italiana (it): portale /it + pagine /it/<slug>.
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pensioneVecchiaia, irpef, iva, tfr, mutuo } from '../site/it/it-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'it-fragments');
const OUT = path.join(ROOT, 'site', 'it');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);




const eur2 = (n) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
export const CATEGORIES = [
  { id: 'seniors', name: 'Pensione e anziani', blurb: 'Età pensionabile e liquidazione (TFR).' },
  { id: 'work', name: 'Lavoro e tasse', blurb: 'IRPEF.' },
  { id: 'home', name: 'Casa e soldi', blurb: 'Mutuo e IVA.' },
];
const ICON = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Regole Italia 2026';
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
export const PAGES = [
  { slug: 'eta-pensione', frag: 'pensione', cat: 'seniors', icon: 'clock', name: 'Età della pensione di vecchiaia',
    short: "Inserisci l'anno e il mese di nascita: scopri quando puoi andare in pensione.",
    title: 'Calcolo età pensione di vecchiaia 2026: 67 anni e adeguamenti | HelloLife365',
    description: 'Calcola a che età e in quale mese puoi andare in pensione di vecchiaia: 67 anni, 67 anni e 1 mese nel 2027, 67 anni e 3 mesi nel 2028. Gratuito e semplice.',
    h1: 'Quando vado in pensione?', lead: "Inserisci l'anno e il mese di nascita per vedere età e data della pensione di vecchiaia.",
    how: ["Inserisci l'anno di nascita.", 'Inserisci il mese di nascita.', 'Leggi età richiesta e mese di pensione.'],
    example: () => { const r = pensioneVecchiaia({ year: 1960, month: 1 }); return `Nato a gennaio 1960: servono ${r.reqYears} anni e ${r.reqMonths} mese, quindi pensione da ${MESI[r.month - 1]} ${r.year}, con almeno 20 anni di contributi.`; },
    faq: [['Quanti contributi servono?', 'Almeno 20 anni di contributi per la pensione di vecchiaia ordinaria.'], ["L'età cambia ancora?", "Dopo il 2028 l'adeguamento alla speranza di vita non è ancora stabilito."], ['Valgono i lavori gravosi?', "In alcuni casi l'età resta a 67 anni. Questo calcolatore non li considera."]],
    related: ['tfr', 'irpef', 'mutuo'] },
  { slug: 'tfr', frag: 'tfr', cat: 'seniors', icon: 'money', name: 'Calcolo TFR (liquidazione)',
    short: 'Stima il trattamento di fine rapporto con RAL e anni di servizio.',
    title: 'Calcolatore TFR: liquidazione da RAL e anni di servizio | HelloLife365',
    description: 'Stima il TFR (trattamento di fine rapporto): quota annua = retribuzione annua ÷ 13,5, moltiplicata per gli anni di servizio. Gratuito e semplice.',
    h1: 'TFR: la tua liquidazione', lead: 'Inserisci la RAL e gli anni di servizio.',
    how: ['Inserisci la retribuzione annua lorda.', 'Inserisci anni e mesi di servizio.', 'Leggi la quota annua e il TFR lordo stimato.'],
    example: () => { const r = tfr({ ral: 27000, years: 10 }); return `RAL 27.000 € e 10 anni di servizio: quota annua ${eur(r.quota)}, TFR lordo circa ${eur(r.total)} (senza rivalutazione).`; },
    faq: [['Come si calcola la quota annua?', 'Retribuzione annua divisa per 13,5.'], ['La rivalutazione è inclusa?', "No. Si aggiunge ogni anno 1,5% fisso più il 75% dell'inflazione."]],
    related: ['eta-pensione', 'irpef', 'mutuo'] },
  { slug: 'irpef', frag: 'irpef', cat: 'work', icon: 'percent', name: 'Calcolo IRPEF 2026',
    short: 'Imposta lorda per scaglioni: 23%, 33% e 43%.',
    title: 'Calcolo IRPEF 2026: scaglioni 23%, 33% e 43% | HelloLife365',
    description: "Calcola l'IRPEF lorda 2026 sul reddito imponibile: 23% fino a 28.000 €, 33% fino a 50.000 €, 43% oltre. Gratuito e semplice.",
    h1: 'IRPEF per scaglioni', lead: 'Inserisci il reddito imponibile annuo.',
    how: ['Inserisci il reddito imponibile annuo.', "Leggi l'imposta lorda e l'aliquota media.", 'Ricorda: detrazioni e addizionali non sono incluse.'],
    example: () => { const r = irpef({ income: 55000 }); return `Reddito imponibile 55.000 €: IRPEF lorda ${eur(r.tax)}, aliquota media ${r.average}%.`; },
    faq: [['Quali sono gli scaglioni 2026?', '23% fino a 28.000 €, 33% da 28.000 a 50.000 €, 43% oltre 50.000 €.'], ['Sono incluse le detrazioni?', "No: è l'imposta lorda."]],
    related: ['tfr', 'iva', 'mutuo'] },
  { slug: 'mutuo', frag: 'mutuo', cat: 'home', icon: 'house', name: 'Calcolo rata del mutuo',
    short: 'Rata mensile, totale pagato e interessi del mutuo.',
    title: 'Calcolo rata mutuo: rata mensile e interessi | HelloLife365',
    description: 'Calcola la rata mensile del mutuo, il totale da pagare e gli interessi, con prezzo, anticipo, tasso e durata. Gratuito e semplice.',
    h1: 'Rata del mutuo', lead: 'Inserisci prezzo, anticipo, tasso e durata.',
    how: ['Inserisci prezzo e anticipo.', 'Inserisci TAN e durata.', 'Leggi rata, totale e interessi.'],
    example: () => { const r = mutuo({ price: 250000, down: 50000, tanPct: 3.5, years: 25 }); return `Casa da 250.000 €, anticipo 50.000 €, tasso 3,5%, 25 anni: mutuo ${eur(r.amount)}, rata ${eur2(r.monthly)} al mese, interessi circa ${eur(r.totalInterest)}.`; },
    faq: [['Il tasso è fisso?', 'Il calcolo suppone un tasso fisso per tutta la durata.'], ['Spese incluse?', 'No: istruttoria, assicurazioni e imposte sono escluse.']],
    related: ['iva', 'irpef', 'tfr'] },
  { slug: 'iva', frag: 'iva', cat: 'home', icon: 'coin', name: 'Calcolo IVA',
    short: "Aggiungi o scorpora l'IVA (22%, 10%, 5%, 4%).",
    title: 'Calcolo IVA: scorporo e aggiunta al 22%, 10%, 5% e 4% | HelloLife365',
    description: "Aggiungi o scorpora l'IVA: aliquote 22%, 10%, 5% e 4%. Importo netto, IVA e totale subito. Gratuito e semplice.",
    h1: 'Calcolo IVA', lead: "Inserisci l'importo, scegli l'aliquota e il verso del calcolo.",
    how: ['Scegli la direzione.', 'Inserisci importo e aliquota.', 'Leggi netto, IVA e totale.'],
    example: () => { const r = iva({ amount: 1000, ratePct: 22 }); return `1.000 € più IVA al 22%: IVA ${eur2(r.tax)}, totale ${eur2(r.gross)}.`; },
    faq: [['Quali aliquote esistono?', '22% ordinaria; ridotte 10%, 5% e 4%.']],
    related: ['mutuo', 'irpef', 'tfr'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="it">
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
  <meta property="og:locale" content="it_IT">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/it/it-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Vai al contenuto principale</a>
  <header class="top">
    <a class="brand" href="/it">HelloLife365 · Calcolatori della vita quotidiana</a>
  </header>
  <nav class="cat-nav" aria-label="Categorie di calcolatori">
    <a href="/it"${current === 'hub' ? ' aria-current="page"' : ''}>Tutti i calcolatori</a>
${CATEGORIES.map((c) => `    <a href="/it#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Tutti i risultati sono stime. I dati ufficiali sono quelli di INPS, Agenzia delle Entrate e della tua banca. Non è consulenza legale, fiscale o finanziaria.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/it/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Calcolatori per l\'Italia: età pensione, TFR, IRPEF, mutuo, IVA | HelloLife365';
  const description = `Calcolatori gratuiti e semplici per la vita quotidiana in Italia: età pensionabile, TFR, IRPEF, mutuo e IVA. ${PAGES.length} calcolatori, prima quelli per gli anziani.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Calcolatori per l'Italia</h1>
    <p class="lead">${PAGES.length} calcolatori gratuiti, prima quelli per gli anziani. I numeri che inserisci restano sul tuo dispositivo.</p>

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
    <p class="crumbs"><a href="/it">Tutti i calcolatori</a> › <a href="/it#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">Come si usa</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Esempio</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Domande frequenti</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Calcolatori correlati</h2>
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
console.log(`이탈리아판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
