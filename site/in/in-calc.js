/* हिन्दी संस्करण: गणना मॉड्यूल (2026, रुपये)। शुद्ध फ़ंक्शन, स्क्रीन से अलग। */
export const RULES = {
  scssRate: 8.2,            // SCSS ब्याज दर (% वार्षिक, तिमाही भुगतान)
  scssMax: 3000000,         // अधिकतम जमा ₹30 लाख
  epsCeiling: 15000,        // EPS पेंशन योग्य वेतन की सीमा
  gratuityCap: 2000000,     // ग्रेच्युटी की अधिकतम सीमा ₹20 लाख
  gstRates: [5, 18, 40],
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/** वरिष्ठ नागरिक बचत योजना (SCSS): तिमाही ब्याज = जमा × दर ÷ 4; 5 वर्ष की अवधि; अधिकतम ₹30 लाख। */
export function scss({ deposit, ratePct = RULES.scssRate }) {
  const d = num(deposit), r = num(ratePct);
  if (!Number.isFinite(d) || d <= 0 || !Number.isFinite(r) || r < 0 || r > 20) return null;
  const used = Math.min(d, RULES.scssMax);
  const quarter = used * r / 100 / 4;
  return { used, capped: d > RULES.scssMax, quarter: Math.round(quarter * 100) / 100, month: Math.round(quarter / 3 * 100) / 100, year: Math.round(used * r / 100), total5: Math.round(used * r / 100 * 5) };
}

/** EPS पेंशन = पेंशन योग्य वेतन (सीमा ₹15,000) × पेंशन योग्य सेवा ÷ 70; 20 वर्ष या अधिक सेवा पर 2 वर्ष का भारांक। न्यूनतम 10 वर्ष की सेवा। */
export function epsPension({ salary, years }) {
  const s = num(salary), y = num(years);
  if (!Number.isFinite(s) || s <= 0 || !Number.isInteger(y) || y <= 0 || y > 60) return null;
  if (y < 10) return { eligible: false, yearsShort: 10 - y };
  const base = Math.min(s, RULES.epsCeiling);
  const service = y >= 20 ? y + 2 : y;
  return { eligible: true, base, capped: s > RULES.epsCeiling, service, monthly: Math.round(base * service / 70) };
}

/** ग्रेच्युटी = अंतिम मासिक वेतन (बेसिक + महंगाई भत्ता) × 15 ÷ 26 × पूरे वर्ष (6 महीने से अधिक को पूरा वर्ष); कम से कम 5 वर्ष की सेवा; अधिकतम ₹20 लाख। */
export function gratuity({ salary, years, months = 0 }) {
  const s = num(salary), y = num(years), m = num(months);
  if (![s, y, m].every(Number.isFinite) || s <= 0 || !Number.isInteger(y) || !Number.isInteger(m) || y < 0 || y > 60 || m < 0 || m > 11) return null;
  if (y < 5) return { eligible: false, yearsShort: 5 - y };
  const counted = m > 6 ? y + 1 : y;
  const raw = s * 15 / 26 * counted;
  return { eligible: true, counted, amount: Math.round(Math.min(raw, RULES.gratuityCap)), capped: raw > RULES.gratuityCap };
}

/** GST: 5%, 18% या 40%। */
export function gst({ amount, ratePct = 18, mode = 'add' }) {
  const a = num(amount), r = num(ratePct);
  if (!Number.isFinite(a) || a < 0 || !RULES.gstRates.includes(r)) return null;
  const c = (x) => Math.round(x * 100) / 100;
  if (mode === 'add') { const tax = c(a * r / 100); return { net: a, tax, gross: c(a + tax) }; }
  const net = c(a / (1 + r / 100)); return { net, tax: c(a - net), gross: a };
}

/** होम लोन EMI। */
export function emi({ price, down = 0, aprPct, years }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 40 || y <= 0 || y > 40) return null;
  const amount = p - dn, n = Math.round(y * 12), i = r / 100 / 12;
  const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
  return { amount, monthly: Math.round(m), months: n, totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
}
