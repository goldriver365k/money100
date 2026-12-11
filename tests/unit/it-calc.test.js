import test from 'node:test';
import assert from 'node:assert/strict';
import { vecchiaiaMonths, pensioneVecchiaia, irpef, iva, tfr, mutuo } from '../../site/it/it-calc.js';

test('età di vecchiaia: 67 anni fino al 2026, 67a1m nel 2027, 67a3m nel 2028', () => {
  assert.equal(vecchiaiaMonths(2026), 804); assert.equal(vecchiaiaMonths(2027), 805); assert.equal(vecchiaiaMonths(2028), 807);
});
test('pensione: nata 1959-06 → giugno 2026; 1960-01 → febbraio 2027 (67a1m); 1960-12 → marzo 2028 (67a3m)', () => {
  const a = pensioneVecchiaia({ year: 1959, month: 6 }); assert.equal(a.year, 2026); assert.equal(a.month, 6);
  const b = pensioneVecchiaia({ year: 1960, month: 1 }); assert.equal(b.year, 2027); assert.equal(b.month, 2); assert.equal(b.reqMonths, 1);
  const c = pensioneVecchiaia({ year: 1960, month: 12 }); assert.equal(c.year, 2028); assert.equal(c.month, 3); assert.equal(c.reqMonths, 3);
});
test('pensione: dopo il 2028 segnalato; input non valido → null', () => {
  assert.equal(pensioneVecchiaia({ year: 1970, month: 1 }).beyond2028, true);
  assert.equal(pensioneVecchiaia({ year: 1970, month: 0 }), null);
});
test('IRPEF 2026: 55.000 € → 15.850 €', () => {
  const r = irpef({ income: 55000 }); assert.equal(r.tax, 15850); assert.equal(r.average, 28.82);
  assert.equal(irpef({ income: 20000 }).tax, 4600); assert.equal(irpef({ income: -1 }), null);
});
test('IVA 22%: 100 → 122; scorporo 122 → 100; aliquota non valida', () => {
  assert.equal(iva({ amount: 100, ratePct: 22 }).gross, 122);
  assert.equal(iva({ amount: 122, ratePct: 22, mode: 'sub' }).net, 100);
  assert.equal(iva({ amount: 100, ratePct: 21 }), null);
});
test('TFR: 27.000 ÷ 13,5 = 2.000 l\'anno; 10 anni → 20.000', () => {
  const r = tfr({ ral: 27000, years: 10 }); assert.equal(r.quota, 2000); assert.equal(r.total, 20000);
  assert.equal(tfr({ ral: 0, years: 1 }), null);
});
test('mutuo: 200.000 €, 3,5%, 25 anni → rata 1.001,25', () => {
  assert.equal(mutuo({ price: 250000, down: 50000, tanPct: 3.5, years: 25 }).monthly, 1001.25);
  assert.equal(mutuo({ price: 100, down: 100, tanPct: 3, years: 5 }), null);
});
