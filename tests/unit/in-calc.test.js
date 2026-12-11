import test from 'node:test';
import assert from 'node:assert/strict';
import { scss, epsPension, gratuity, gst, emi } from '../../site/in/in-calc.js';

test('SCSS: ₹30 लाख × 8.2% → तिमाही 61,500', () => {
  const r = scss({ deposit: 3000000 });
  assert.equal(r.quarter, 61500);
  assert.equal(r.year, 246000);
  assert.equal(r.total5, 1230000);
  assert.equal(r.capped, false);
});
test('SCSS: सीमा से अधिक जमा पर कैप, अमान्य इनपुट null', () => {
  assert.equal(scss({ deposit: 5000000 }).capped, true);
  assert.equal(scss({ deposit: 5000000 }).quarter, 61500);
  assert.equal(scss({ deposit: 0 }), null);
});
test('EPS: 15,000 × 27 ÷ 70 = 5,786; 25 वर्ष → भारांक से 27', () => {
  assert.equal(epsPension({ salary: 15000, years: 27 }).service, 29);
  const r = epsPension({ salary: 15000, years: 25 });
  assert.equal(r.service, 27);
  assert.equal(r.monthly, 5786);
});
test('EPS: 10 वर्ष से कम अयोग्य; वेतन सीमा 15,000', () => {
  assert.equal(epsPension({ salary: 15000, years: 8 }).eligible, false);
  assert.equal(epsPension({ salary: 15000, years: 8 }).yearsShort, 2);
  const r = epsPension({ salary: 40000, years: 12 });
  assert.equal(r.capped, true);
  assert.equal(r.base, 15000);
});
test('ग्रेच्युटी: 50,000 × 15/26 × 10 = 288,462', () => {
  assert.equal(gratuity({ salary: 50000, years: 10 }).amount, 288462);
  assert.equal(gratuity({ salary: 50000, years: 4 }).eligible, false);
  assert.equal(gratuity({ salary: 50000, years: 10, months: 7 }).counted, 11);
  assert.equal(gratuity({ salary: 500000, years: 30 }).capped, true);
});
test('GST: 1000 @18% → 180 / 1180; उलटा', () => {
  const a = gst({ amount: 1000, ratePct: 18 });
  assert.equal(a.tax, 180); assert.equal(a.gross, 1180);
  const b = gst({ amount: 1180, ratePct: 18, mode: 'sub' });
  assert.equal(b.net, 1000); assert.equal(b.tax, 180);
  assert.equal(gst({ amount: 100, ratePct: 12 }), null);
});
test('EMI: ₹40 लाख, 8.5%, 20 वर्ष → 34,713', () => {
  const r = emi({ price: 4000000, down: 0, aprPct: 8.5, years: 20 });
  assert.equal(r.monthly, 34713);
  assert.equal(r.months, 240);
  assert.equal(emi({ price: 100, down: 100, aprPct: 8, years: 5 }), null);
});
