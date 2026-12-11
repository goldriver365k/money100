import test from 'node:test';
import assert from 'node:assert/strict';
import { surcoteDecote, wage, vat, mortgage, savings } from '../../site/fr/fr-calc.js';

test('Décote 0,625 %/trimestre (max 20) et surcote 1,25 %/trimestre', () => {
  const d = surcoteDecote({ monthly: 1200, mode: 'decote', quarters: 4 }); assert.equal(d.pct, 0.025); assert.equal(d.monthly, 1170); assert.equal(d.diff, -30);
  assert.equal(surcoteDecote({ monthly: 1000, mode: 'decote', quarters: 20 }).monthly, 875);
  assert.equal(surcoteDecote({ monthly: 1000, mode: 'decote', quarters: 21 }), null);
  const s = surcoteDecote({ monthly: 1200, mode: 'surcote', quarters: 4 }); assert.equal(s.pct, 0.05); assert.equal(s.monthly, 1260); assert.equal(s.yearly, 15120);
  assert.equal(surcoteDecote({ monthly: 1200, mode: 'x', quarters: 4 }), null);
  assert.equal(surcoteDecote({ monthly: 1200, mode: 'surcote', quarters: 1.5 }), null);
});
test('Salaire : 35 h = 151,67 h/mois', () => {
  const r = wage({ mode: 'monthly', amount: 2000 }); assert.equal(r.hoursMonth, 151.67); assert.equal(r.hourly, 13.19); assert.equal(r.yearly, 24000);
  assert.equal(wage({ mode: 'hourly', amount: 12.02 }).monthly, 1823.03);
  assert.equal(wage({ mode: 'hourly', amount: 12, hoursPerWeek: 70 }), null);
});
test('TVA, prêt, épargne', () => {
  assert.deepEqual(vat({ amount: 100 }), { net: 100, tax: 20, gross: 120 });
  assert.equal(vat({ amount: 105.5, ratePct: 5.5, mode: 'sub' }).net, 100); assert.equal(vat({ amount: 100, ratePct: 7 }), null);
  const r = mortgage({ price: 250000, down: 50000, aprPct: 3.5, years: 25 }); assert.equal(r.amount, 200000); assert.ok(r.monthly > 1001 && r.monthly < 1003);
  assert.equal(mortgage({ price: 1200, aprPct: 0, years: 1 }).monthly, 100);
  assert.equal(savings({ initial: 1000, aprPct: 0, years: 2 }).future, 1000); assert.equal(savings({ aprPct: 3, years: 5 }), null);
});
