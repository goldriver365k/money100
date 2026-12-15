/**
 * Deutsche Version (de): Hub /de + Seiten /de/<slug>. Formulare: scripts/de-fragments, Rechnen: site/de/de-calc.js, Anzeige: site/de/de-page.js.
 * Stil: /us/us.css (gemeinsam).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pension, wageConvert, vat, loan, savings } from '../site/de/de-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'de-fragments');
const OUT = path.join(ROOT, 'site', 'de');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n);
const eur0 = (n) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

export const CATEGORIES = [
  { id: 'seniors', name: 'Senioren', blurb: 'Rente: Was bekomme ich, wenn ich früher oder später in Rente gehe?' },
  { id: 'work', name: 'Arbeit & Lohn', blurb: 'Stundenlohn, Monatsgehalt und Mindestlohn.' },
  { id: 'home', name: 'Haus & Geld', blurb: 'Kredit, Mehrwertsteuer und Sparen.' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
};
const BASIS = 'Regeln in Deutschland 2026';
export const PAGES = [
  { slug: 'rente', frag: 'rente', cat: 'seniors', icon: 'shield', name: 'Rentenrechner: Altersrente',
    short: 'Aus Entgeltpunkten und Rentenbeginn die Monatsrente berechnen, auch bei früherem oder späterem Start.',
    title: 'Rentenrechner 2026: Monatsrente aus Entgeltpunkten | HelloLife365',
    description: 'Berechnen Sie Ihre Altersrente mit dem aktuellen Rentenwert 42,52 €. Mit Abschlag bei früherem und Zuschlag bei späterem Rentenbeginn. Kostenlos und einfach.',
    h1: 'Rentenrechner: Wie hoch ist meine Rente?', lead: 'Tragen Sie Ihre Entgeltpunkte, Ihr Geburtsjahr und Ihren Rentenbeginn ein. Sie sehen sofort die Monatsrente.',
    how: ['Schauen Sie in Ihrer Renteninformation nach Ihren Entgeltpunkten.', 'Geben Sie Entgeltpunkte, Geburtsjahr und gewünschtes Rentenalter ein.', 'Vergleichen Sie die Monatsrente bei verschiedenen Startzeitpunkten.'],
    example: () => { const a = pension({ points: 40, birthYear: 1964 }), b = pension({ points: 40, birthYear: 1960, startAge: 63 }); return `40 Entgeltpunkte, Jahrgang 1964, Rente mit 67: ${eur(a.monthly)} brutto im Monat. Jahrgang 1960 mit 63 (Abschlag ${Math.round((1 - b.factor) * 1000) / 10} %): ${eur(b.monthly)}.`; },
    faq: [['Was ist ein Entgeltpunkt?', 'Ein Jahr mit Durchschnittsverdienst bringt etwa einen Entgeltpunkt. Ihre Punkte stehen in der jährlichen Renteninformation.'], ['Wie hoch ist der Abschlag?', '0,3 % pro Monat, den Sie vor der Regelaltersgrenze in Rente gehen, dauerhaft. Bis zu 14,4 %.'], ['Ist das mein Auszahlungsbetrag?', 'Nein. Das ist der Bruttobetrag. Davon gehen Kranken- und Pflegeversicherung und gegebenenfalls Steuern ab.']],
    related: ['stundenlohn', 'sparplan', 'baukredit'] },
  { slug: 'stundenlohn', frag: 'wage', cat: 'work', icon: 'clock', name: 'Stundenlohn und Monatsgehalt umrechnen',
    short: 'Stundenlohn in Monatsgehalt umrechnen oder umgekehrt, mit Mindestlohn-Vergleich.',
    title: 'Stundenlohn Monatsgehalt Rechner 2026 (Mindestlohn 13,90 €) | HelloLife365',
    description: 'Stundenlohn und Monatsgehalt umrechnen und mit dem Mindestlohn 2026 (13,90 €) und der Minijob-Grenze (603 €) vergleichen. Kostenlos.',
    h1: 'Stundenlohn und Monatsgehalt', lead: 'Wählen Sie, was Sie kennen, und geben Sie den Betrag ein.',
    how: ['Wählen Sie Monatsgehalt oder Stundenlohn.', 'Geben Sie den Betrag und Ihre Wochenstunden ein.', 'Lesen Sie das Ergebnis und den Vergleich mit dem Mindestlohn.'],
    example: () => { const r = wageConvert({ mode: 'hourly', amount: 13.9 }); return `Beim Mindestlohn von 13,90 € und 40 Wochenstunden ergibt das ${eur(r.monthly)} brutto im Monat. Für einen Minijob (603 €) sind etwa ${String(r.miniJobHours).replace('.', ',')} Stunden im Monat möglich.`; },
    faq: [['Wie hoch ist der Mindestlohn 2026?', '13,90 € pro Stunde. Ab 2027 sind 14,60 € vorgesehen.'], ['Wie rechnet man Monatsstunden?', 'Wochenstunden × 52 ÷ 12. Bei 40 Stunden sind das etwa 173,3 Stunden im Monat.']],
    related: ['rente', 'mehrwertsteuer', 'baukredit'] },
  { slug: 'mehrwertsteuer', frag: 'vat', cat: 'home', icon: 'percent', name: 'Mehrwertsteuer berechnen',
    short: 'Netto in Brutto und Brutto in Netto umrechnen, mit 19 % oder 7 %.',
    title: 'Mehrwertsteuer Rechner: 19 % und 7 % | HelloLife365',
    description: 'Mehrwertsteuer schnell berechnen: Netto zu Brutto und Brutto zu Netto mit 19 % oder 7 %. Kostenlos und einfach.',
    h1: 'Mehrwertsteuer berechnen', lead: 'Betrag eingeben, Steuersatz wählen, fertig.',
    how: ['Wählen Sie die Richtung.', 'Geben Sie den Betrag ein und wählen Sie den Steuersatz.', 'Lesen Sie Netto, Steuer und Brutto ab.'],
    example: () => { const r = vat({ amount: 100, ratePct: 19 }); return `100 € netto mit 19 % Mehrwertsteuer: ${eur(r.tax)} Steuer, ${eur(r.gross)} brutto.`; },
    faq: [['Wann gilt 7 %?', 'Zum Beispiel für viele Lebensmittel, Bücher und Zeitungen.']],
    related: ['baukredit', 'stundenlohn', 'sparplan'] },
  { slug: 'baukredit', frag: 'loan', cat: 'home', icon: 'house', name: 'Baukredit-Rechner',
    short: 'Monatliche Rate für Immobilienkredit aus Kaufpreis, Eigenkapital, Zins und Laufzeit.',
    title: 'Baukredit Rechner: Monatsrate und Zinsen | HelloLife365',
    description: 'Monatliche Rate eines Annuitätendarlehens aus Kaufpreis, Eigenkapital, Zinssatz und Laufzeit berechnen. Kostenlos und einfach.',
    h1: 'Baukredit: Monatliche Rate', lead: 'Geben Sie Kaufpreis, Eigenkapital, Zinssatz und Laufzeit ein.',
    how: ['Kaufpreis und Eigenkapital eingeben.', 'Zinssatz und Laufzeit eingeben.', 'Monatsrate, Gesamtkosten und Zinsen ablesen.'],
    example: () => { const r = loan({ price: 300000, down: 60000, aprPct: 3.5, years: 25 }); return `300.000 € Kaufpreis, 60.000 € Eigenkapital, 3,5 % Zins, 25 Jahre: Kredit ${eur0(r.amount)}, Rate ${eur(r.monthly)} im Monat, Zinsen insgesamt etwa ${eur0(r.totalInterest)}.`; },
    faq: [['Was ist ein Annuitätendarlehen?', 'Die Rate bleibt gleich. Anfangs zahlen Sie mehr Zinsen, später mehr Tilgung.'], ['Ist der Zins fest?', 'Dieser Rechner nimmt einen festen Zins an. Nach Ablauf der Zinsbindung kann die Rate anders sein.']],
    related: ['mehrwertsteuer', 'sparplan', 'rente'] },
  { slug: 'sparplan', frag: 'save', cat: 'home', icon: 'coin', name: 'Sparplan-Rechner',
    short: 'Sehen Sie, wie Ihr Erspartes mit monatlicher Sparrate und Zinsen wächst.',
    title: 'Sparplan Rechner mit Zinseszins | HelloLife365',
    description: 'Berechnen Sie, wie Ihr Erspartes mit monatlichen Raten und Zinseszins über die Jahre wächst. Kostenlos und einfach.',
    h1: 'Sparplan: So wächst Ihr Geld', lead: 'Geben Sie Startbetrag, monatliche Rate, Zinssatz und Jahre ein.',
    how: ['Startbetrag und monatliche Rate eingeben.', 'Zinssatz und Jahre eingeben.', 'Endbetrag und Zinsertrag ablesen.'],
    example: () => { const r = savings({ initial: 10000, monthly: 200, aprPct: 3, years: 10 }); return `10.000 € plus 200 € im Monat bei 3 % über 10 Jahre ergeben etwa ${eur0(r.future)} (eingezahlt: ${eur0(r.contributed)}).`; },
    faq: [['Sind Steuern enthalten?', 'Nein. Zinserträge können steuerpflichtig sein.']],
    related: ['baukredit', 'rente', 'mehrwertsteuer'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="de">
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
  <meta property="og:locale" content="de_DE">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/de/de-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">Zum Inhalt springen</a>
  <header class="top">
    <a class="brand" href="/de">HelloLife365 · Lebensrechner</a>
  </header>
  <nav class="cat-nav" aria-label="Rechner-Kategorien">
    <a href="/de"${current === 'hub' ? ' aria-current="page"' : ''}>Alle Rechner</a>
${CATEGORIES.map((c) => `    <a href="/de#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">Alle Ergebnisse sind Schätzungen. Maßgeblich sind die Angaben der Deutschen Rentenversicherung, des Finanzamts und Ihrer Bank. Dies ist keine Rechts-, Steuer- oder Finanzberatung.</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/de/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'Lebensrechner für Deutschland: Rente, Lohn, Kredit, Mehrwertsteuer | HelloLife365';
  const description = `Kostenlose, einfache Rechner für den Alltag in Deutschland: Rente, Stundenlohn, Mehrwertsteuer, Baukredit und Sparplan – ${PAGES.length} Rechner, Senioren zuerst.`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>Lebensrechner für Deutschland</h1>
    <p class="lead">${PAGES.length} kostenlose Rechner, Senioren zuerst. Ihre Zahlen bleiben auf Ihrem Gerät.</p>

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
    <p class="crumbs"><a href="/de">Alle Rechner</a> › <a href="/de#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">So geht es</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">Beispiel</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">Häufige Fragen</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">Ähnliche Rechner</h2>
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
console.log(`독일판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
