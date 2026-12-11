import test from 'node:test';
import assert from 'node:assert/strict';
import { gratuity, fdr, overtime, vat, emi } from '../../site/bd/bd-calc.js';

test('গ্র্যাচুইটি: ৩০,০০০ × ১০ বছর = ৩,০০,০০০; ৬ মাসের বেশি হলে +১ বছর; ৫ বছরের কম হলে অযোগ্য', () => {
  assert.equal(gratuity({ monthly: 30000, years: 10 }).amount, 300000);
  assert.equal(gratuity({ monthly: 30000, years: 10, months: 7 }).counted, 11);
  assert.equal(gratuity({ monthly: 30000, years: 10, months: 6 }).counted, 10);
  assert.equal(gratuity({ monthly: 30000, years: 3 }).eligible, false);
  assert.equal(gratuity({ monthly: 0, years: 10 }), null);
});
test('এফডিআর: ১০ লাখ, ৮%, ৫ বছর চক্রবৃদ্ধি = ১৪,৬৯,৩২৮.০৮; সরল = ১৪,০০,০০০', () => {
  assert.equal(fdr({ principal: 1000000, ratePct: 8, years: 5 }).total, 1469328.08);
  assert.equal(fdr({ principal: 1000000, ratePct: 8, years: 5, compound: false }).total, 1400000);
  assert.equal(fdr({ principal: -1, ratePct: 8, years: 5 }), null);
});
test('ওভারটাইম: ২০,৮০০ ÷ ২০৮ = ১০০; ১০ ঘণ্টা × ২ = ২,০০০', () => {
  const r = overtime({ monthly: 20800, hours: 10 }); assert.equal(r.hourly, 100); assert.equal(r.total, 2000);
});
test('ভ্যাট ১৫%: ১,০০০ → ১,১৫০; আলাদা ১,১৫০ → ১,০০০; অবৈধ হার', () => {
  assert.equal(vat({ amount: 1000, ratePct: 15 }).gross, 1150);
  assert.equal(vat({ amount: 1150, ratePct: 15, mode: 'sub' }).net, 1000);
  assert.equal(vat({ amount: 100, ratePct: 12 }), null);
});
test('গৃহঋণ: ৪০ লাখ, ১১%, ২০ বছর → ৪১,২৮৭.৫৪', () => {
  assert.equal(emi({ price: 5000000, down: 1000000, aprPct: 11, years: 20 }).monthly, 41287.54);
  assert.equal(emi({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
