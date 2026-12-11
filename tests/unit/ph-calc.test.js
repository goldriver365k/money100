import test from 'node:test';
import assert from 'node:assert/strict';
import { senior, sss, incomeTax, retirementPay, homeLoan } from '../../site/ph/ph-calc.js';

test('senior: ₱1,120 may VAT → ₱1,000 walang VAT, 20% = 200, babayaran 800', () => {
  const r = senior({ price: 1120 }); assert.equal(r.net, 1000); assert.equal(r.discount, 200); assert.equal(r.pay, 800); assert.equal(r.saved, 320);
  assert.equal(senior({ price: 1000, vatable: false }).pay, 800);
  assert.equal(senior({ price: 0 }), null);
});
test('SSS: ₱30,000 → MSC 30,000, empleyado 1,500, employer 3,000; hangganan 5,000–35,000', () => {
  const r = sss({ salary: 30000 }); assert.equal(r.employee, 1500); assert.equal(r.employer, 3000); assert.equal(r.total, 4500);
  assert.equal(sss({ salary: 3000 }).msc, 5000); assert.equal(sss({ salary: 90000 }).msc, 35000);
});
test('income tax: 250,000 → 0; 600,000 → 62,500; 3,000,000 → 402,500 + 30% × 1,000,000', () => {
  assert.equal(incomeTax({ annual: 250000 }).tax, 0);
  assert.equal(incomeTax({ annual: 300000 }).tax, 7500);
  assert.equal(incomeTax({ annual: 600000 }).tax, 62500);
  assert.equal(incomeTax({ annual: 3000000 }).tax, 702500);
  assert.equal(incomeTax({ annual: 10000000 }).tax, 2202500 + 0.35 * 2000000);
});
test('retirement pay: 26,000 ÷ 26 × 22.5 × 20 = 450,000; kulang ang edad/taon', () => {
  assert.equal(retirementPay({ monthly: 26000, years: 20, age: 60 }).pay, 450000);
  assert.equal(retirementPay({ monthly: 26000, years: 20, age: 58 }).eligible, false);
  assert.equal(retirementPay({ monthly: 26000, years: 4, age: 62 }).eligible, false);
  assert.equal(retirementPay({ monthly: 26000, years: 10, months: 7, age: 62 }).counted, 11);
});
test('home loan: ₱2.4M, 7%, 20 taon → 18,607.17', () => {
  assert.equal(homeLoan({ price: 3000000, down: 600000, aprPct: 7, years: 20 }).monthly, 18607.17);
  assert.equal(homeLoan({ price: 100, down: 100, aprPct: 3, years: 5 }), null);
});
