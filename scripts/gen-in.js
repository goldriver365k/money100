/**
 * हिन्दी संस्करण (hi): पोर्टल /in + पृष्ठ /in/<slug>। फ़ॉर्म: scripts/in-fragments, गणना: site/in/in-calc.js, स्क्रीन: site/in/in-page.js।
 * Estilo: /us/us.css (compartido).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scss, epsPension, gratuity, gst, emi } from '../site/in/in-calc.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FRAG = path.join(ROOT, 'scripts', 'in-fragments');
const OUT = path.join(ROOT, 'site', 'in');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const eur = (n) => new Intl.NumberFormat('hi-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);


export const CATEGORIES = [
  { id: 'seniors', name: 'वरिष्ठ नागरिक', blurb: 'वरिष्ठ नागरिक बचत योजना और EPS पेंशन।' },
  { id: 'work', name: 'नौकरी और वेतन', blurb: 'ग्रेच्युटी।' },
  { id: 'home', name: 'घर और पैसा', blurb: 'होम लोन EMI और GST।' },
];
const ICON = {
  shield: '<path d="M12 3.5 19 6v5.5c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.8c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.2 1.1 2 2.5 2 2.5-.8 2.5-2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  house: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
  percent: '<circle cx="12" cy="12" r="8.5"/><path d="M9 15l6-6"/><circle cx="9.3" cy="9.3" r="1"/><circle cx="14.7" cy="14.7" r="1"/>',
};
const BASIS = 'भारत के नियम 2026';
export const PAGES = [
  { slug: 'scss', frag: 'scss', cat: 'seniors', icon: 'coin', name: 'वरिष्ठ नागरिक बचत योजना (SCSS) की कमाई',
    short: 'जमा राशि पर हर तिमाही, महीने और साल में कितना ब्याज मिलेगा, जानें।',
    title: 'SCSS कैलकुलेटर 2026: वरिष्ठ नागरिक बचत योजना का ब्याज | HelloLife365',
    description: 'वरिष्ठ नागरिक बचत योजना (SCSS) में जमा राशि पर तिमाही, मासिक और वार्षिक ब्याज निकालें। दर 8.2%, अधिकतम ₹30 लाख। मुफ़्त और आसान।',
    h1: 'SCSS: जमा पर ब्याज की कमाई', lead: 'जमा राशि डालें और देखें कि हर तिमाही कितना ब्याज मिलेगा।',
    how: ['जमा राशि डालें (अधिकतम ₹30 लाख)।', 'ब्याज दर देखें या बदलें।', 'तिमाही, मासिक और वार्षिक ब्याज देखें।'],
    example: () => { const r = scss({ deposit: 1500000 }); return `₹15 लाख की जमा पर 8.2% की दर से: हर तिमाही ${eur(r.quarter)}, यानी लगभग ${eur(r.month)} प्रति माह और ${eur(r.year)} प्रति वर्ष। 5 वर्ष में कुल ब्याज ${eur(r.total5)}।`; },
    faq: [['कौन खाता खोल सकता है?', '60 वर्ष या उससे अधिक उम्र के नागरिक। कुछ स्थितियों में 55–60 वर्ष के सेवानिवृत्त भी।'], ['अधिकतम कितना जमा कर सकते हैं?', '₹30 लाख।'], ['ब्याज दर बदलती है?', 'सरकार हर तिमाही दर घोषित करती है। जमा के समय की दर पूरी अवधि के लिए लागू रहती है।']],
    related: ['eps-pension', 'emi', 'gratuity'] },
  { slug: 'eps-pension', frag: 'eps', cat: 'seniors', icon: 'shield', name: 'EPS पेंशन कैलकुलेटर',
    short: 'वेतन और सेवा के वर्षों से मासिक EPS पेंशन का अनुमान लगाएँ।',
    title: 'EPS पेंशन कैलकुलेटर: मासिक पेंशन कितनी मिलेगी | HelloLife365',
    description: 'EPS पेंशन = पेंशन योग्य वेतन × सेवा ÷ 70। वेतन सीमा ₹15,000। मासिक पेंशन का अनुमान निकालें। मुफ़्त और आसान।',
    h1: 'EPS: मासिक पेंशन का अनुमान', lead: 'पेंशन योग्य वेतन और सेवा के वर्ष डालें।',
    how: ['पेंशन योग्य वेतन डालें।', 'सेवा के पूरे वर्ष डालें।', 'मासिक पेंशन का अनुमान देखें।'],
    example: () => { const r = epsPension({ salary: 15000, years: 25 }); return `वेतन ₹15,000 और 25 वर्ष की सेवा (20 वर्ष से अधिक होने पर 2 वर्ष का भारांक, यानी ${r.service} वर्ष): मासिक पेंशन लगभग ${eur(r.monthly)}।`; },
    faq: [['कम से कम कितनी सेवा चाहिए?', 'पेंशन के लिए कम से कम 10 वर्ष की सेवा।'], ['वेतन की सीमा क्या है?', 'सामान्यतः ₹15,000 प्रति माह। ऊँचे वेतन पर पेंशन के नियम अलग हो सकते हैं, EPFO से जाँचें।']],
    related: ['scss', 'gratuity', 'emi'] },
  { slug: 'gratuity', frag: 'gratuity', cat: 'work', icon: 'money', name: 'ग्रेच्युटी कैलकुलेटर',
    short: 'आख़िरी वेतन और सेवा के वर्षों से ग्रेच्युटी की राशि निकालें।',
    title: 'ग्रेच्युटी कैलकुलेटर: 15/26 का फ़ॉर्मूला | HelloLife365',
    description: 'ग्रेच्युटी = आख़िरी वेतन × 15 ÷ 26 × सेवा के वर्ष। सेवा के वर्ष और वेतन डालकर राशि निकालें। मुफ़्त और आसान।',
    h1: 'ग्रेच्युटी की राशि', lead: 'आख़िरी वेतन और सेवा की अवधि डालें।',
    how: ['आख़िरी मासिक वेतन (बेसिक + DA) डालें।', 'सेवा के पूरे वर्ष और अतिरिक्त महीने डालें।', 'ग्रेच्युटी की राशि देखें।'],
    example: () => { const r = gratuity({ salary: 50000, years: 10 }); return `वेतन ₹50,000 और 10 वर्ष की सेवा: ग्रेच्युटी लगभग ${eur(r.amount)}।`; },
    faq: [['कितने वर्ष की सेवा चाहिए?', 'सामान्यतः कम से कम 5 वर्ष।'], ['6 महीने से अधिक का समय कैसे गिना जाता है?', 'पूरा 1 वर्ष माना जाता है।']],
    related: ['eps-pension', 'scss', 'emi'] },
  { slug: 'emi', frag: 'emi', cat: 'home', icon: 'house', name: 'होम लोन EMI कैलकुलेटर',
    short: 'मकान की कीमत, डाउन पेमेंट, ब्याज और अवधि से मासिक किस्त निकालें।',
    title: 'होम लोन EMI कैलकुलेटर: मासिक किस्त और कुल ब्याज | HelloLife365',
    description: 'होम लोन की मासिक किस्त (EMI), कुल भुगतान और कुल ब्याज निकालें। मकान की कीमत, डाउन पेमेंट, ब्याज दर और अवधि डालें। मुफ़्त और आसान।',
    h1: 'होम लोन: मासिक किस्त (EMI)', lead: 'मकान की कीमत, डाउन पेमेंट, ब्याज और वर्ष डालें।',
    how: ['कीमत और डाउन पेमेंट डालें।', 'ब्याज दर और अवधि डालें।', 'EMI, कुल भुगतान और कुल ब्याज देखें।'],
    example: () => { const r = emi({ price: 5000000, down: 1000000, aprPct: 8.5, years: 20 }); return `₹50 लाख का मकान, ₹10 लाख डाउन पेमेंट, 8.5% ब्याज, 20 वर्ष: लोन ${eur(r.amount)}, EMI ${eur(r.monthly)} प्रति माह, कुल ब्याज लगभग ${eur(r.totalInterest)}।`; },
    faq: [['क्या ब्याज दर स्थिर है?', 'यह गणना स्थिर दर मानकर है। फ्लोटिंग दर पर किस्त बदल सकती है।'], ['क्या शुल्क शामिल हैं?', 'नहीं। प्रोसेसिंग शुल्क, बीमा और स्टांप ड्यूटी शामिल नहीं हैं।']],
    related: ['gst', 'scss', 'gratuity'] },
  { slug: 'gst', frag: 'gst', cat: 'home', icon: 'percent', name: 'GST कैलकुलेटर',
    short: 'GST के साथ या GST के बिना कीमत निकालें (5%, 18%, 40%)।',
    title: 'GST कैलकुलेटर: 5%, 18% और 40% | HelloLife365',
    description: 'GST जोड़ें या घटाएँ: 5%, 18% और 40% की दरों पर कीमत तुरंत निकालें। मुफ़्त और आसान।',
    h1: 'GST कैलकुलेटर', lead: 'राशि डालें, दर चुनें और परिणाम देखें।',
    how: ['गणना की दिशा चुनें।', 'राशि डालें और GST दर चुनें।', 'GST के बिना कीमत, GST और कुल राशि देखें।'],
    example: () => { const r = gst({ amount: 1000, ratePct: 18 }); return `₹1,000 (GST के बिना) पर 18% GST: कर ${eur(r.tax)}, कुल ${eur(r.gross)}।`; },
    faq: [['अब कौन सी GST दरें हैं?', 'मुख्य दरें 5% और 18% हैं; कुछ वस्तुओं पर 40% लगता है।']],
    related: ['emi', 'gratuity', 'scss'] },
];
const bySlug = Object.fromEntries(PAGES.map((p) => [p.slug, p]));
const catName = (id) => CATEGORIES.find((c) => c.id === id).name;
const svg = (name, size = 28) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const CSP = "default-src 'self'; script-src 'self' https://www.googletagmanager.com https://wcs.pstatic.net https://ssl.pstatic.net; style-src 'self'; img-src 'self' data: https://www.googletagmanager.com https://wcs.naver.com https://wcs.pstatic.net https://*.google-analytics.com https://*.analytics.google.com; connect-src https://www.googletagmanager.com https://wcs.naver.com https://*.google-analytics.com https://*.analytics.google.com; form-action 'none'; base-uri 'none'";
const head = ({ title, description }) => `<!doctype html>
<html lang="hi">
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
  <meta property="og:locale" content="hi_IN">
  <meta name="theme-color" content="#14316b">
  <link rel="icon" href="/assets/icons/favicon.ico" sizes="any">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="stylesheet" href="/us/us.css">
  <script type="module" src="/in/in-page.js"></script>
</head>`;

const top = (current) => `  <a class="skip" href="#main">मुख्य सामग्री पर जाएँ</a>
  <header class="top">
    <a class="brand" href="/in">HelloLife365 · जीवन के कैलकुलेटर</a>
  </header>
  <nav class="cat-nav" aria-label="कैलकुलेटर की श्रेणियाँ">
    <a href="/in"${current === 'hub' ? ' aria-current="page"' : ''}>सभी कैलकुलेटर</a>
${CATEGORIES.map((c) => `    <a href="/in#${c.id}"${current === c.id ? ' aria-current="page"' : ''}>${c.name}</a>`).join('\n')}
  </nav>`;
const foot = '    <p class="note">सभी परिणाम केवल अनुमान हैं। आधिकारिक आँकड़े EPFO, कर विभाग और आपके बैंक के पास हैं। यह कानूनी, कर या वित्तीय सलाह नहीं है।</p>';
const cardHtml = (p) => `        <li><a class="us-card cat-${p.cat}" href="/in/${p.slug}"><span class="us-ico">${svg(p.icon)}</span><span class="us-card-body"><span class="us-card-cat">${catName(p.cat)}</span><span class="us-card-title">${esc(p.name)}</span><span class="us-card-desc">${esc(p.short)}</span></span><span class="us-go" aria-hidden="true">›</span></a></li>`;

function hub() {
  const sections = CATEGORIES.map((c) => `    <section class="cat-section" id="${c.id}" aria-labelledby="h-${c.id}">
      <h2 id="h-${c.id}" class="cat-${c.id}">${c.name} <span class="count">${PAGES.filter((p) => p.cat === c.id).length}</span></h2>
      <p class="hint">${c.blurb}</p>
      <ul class="us-grid">
${PAGES.filter((p) => p.cat === c.id).map(cardHtml).join('\n')}
      </ul>
    </section>`).join('\n\n');
  const title = 'भारत के जीवन के कैलकुलेटर: SCSS, EPS पेंशन, ग्रेच्युटी, EMI | HelloLife365';
  const description = `भारत के रोज़मर्रा के जीवन के लिए मुफ़्त और आसान कैलकुलेटर: SCSS, EPS पेंशन, ग्रेच्युटी, होम लोन EMI और GST। कुल ${PAGES.length} कैलकुलेटर, वरिष्ठ नागरिकों के लिए पहले।`;
  return `${head({ title, description })}
<body>
${top('hub')}

  <main id="main" class="wrap">
    <h1>भारत के जीवन के कैलकुलेटर</h1>
    <p class="lead">${PAGES.length} मुफ़्त कैलकुलेटर, वरिष्ठ नागरिकों के लिए पहले। आप जो संख्याएँ डालते हैं वे आपके डिवाइस पर ही रहती हैं।</p>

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
    <p class="crumbs"><a href="/in">सभी कैलकुलेटर</a> › <a href="/in#${p.cat}">${catName(p.cat)}</a></p>
    <p class="badges"><span class="badge cat-${p.cat}">${catName(p.cat)}</span><span class="badge plain">${BASIS}</span></p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>

    <section class="card" id="calc" aria-label="${esc(p.name)}">
${frag.replace(/\s+$/, '')}
    </section>

    <section class="content" aria-labelledby="h-how">
      <h2 id="h-how">इस्तेमाल कैसे करें</h2>
      <ol>
${p.how.map((x) => `        <li>${esc(x)}</li>`).join('\n')}
      </ol>
    </section>

    <section class="content" aria-labelledby="h-ex">
      <h2 id="h-ex">उदाहरण</h2>
      <p>${esc(p.example())}</p>
    </section>

    <section class="content" aria-labelledby="h-faq">
      <h2 id="h-faq">अक्सर पूछे जाने वाले सवाल</h2>
${p.faq.map(([q, a]) => `      <details class="faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>

    <section class="content" aria-labelledby="h-rel">
      <h2 id="h-rel">संबंधित कैलकुलेटर</h2>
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
console.log(`인도판: 허브 1 + 계산기 ${PAGES.length}쪽 생성`);
