import test from 'node:test';
import assert from 'node:assert/strict';
import { retirementAge, fgts, inss, netSalary, financing, overtime } from '../../site/br/br-calc.js';

test('Aposentadoria por idade: 62 (mulher) / 65 (homem); carência 15 ou 20 anos', () => {
  assert.deepEqual(retirementAge({ sex: 'f', years: 14 }), { age: 62, minYears: 15, meetsMinimum: false, missingYears: 1 });
  assert.equal(retirementAge({ sex: 'm', years: 16, beforeReform: true }).meetsMinimum, true);
  assert.equal(retirementAge({ sex: 'm', years: 16, beforeReform: false }).minYears, 20);
  assert.equal(retirementAge({ sex: 'x', years: 10 }), null); assert.equal(retirementAge({ sex: 'f', years: 1.5 }), null);
});
test('FGTS: 8 % ao mês e multa de 40 %', () => {
  assert.deepEqual(fgts({ salary: 3000, months: 24 }), { deposit: 240, balance: 5760, fine: 2304, total: 8064 });
  assert.equal(fgts({ salary: 0, months: 3 }), null);
});
test('INSS 2026: piso 121,58 e teto 988,09', () => {
  assert.equal(inss(1621), 121.58); assert.equal(inss(8475.55), 988.09); assert.equal(inss(20000), 988.09);
});
test('Salário líquido 2026: isento até R$ 5.000 e redução até R$ 7.350', () => {
  assert.equal(netSalary({ gross: 5000 }).ir, 0);
  assert.equal(netSalary({ gross: 3000 }).ir, 0);
  const r = netSalary({ gross: 5900 }); assert.ok(r.ir > 340 && r.ir < 360);
  const h = netSalary({ gross: 10000 }); assert.equal(h.inss, 988.09); assert.ok(h.ir > 1560 && h.ir < 1580);
  assert.equal(netSalary({ gross: -1 }), null);
});
test('Financiamento SAC e Price', () => {
  const s = financing({ price: 400000, down: 100000, aprPct: 12, years: 30, system: 'sac' });
  assert.equal(s.months, 360); assert.ok(s.first > s.last);
  const p = financing({ price: 400000, down: 100000, aprPct: 12, years: 30, system: 'price' });
  assert.equal(p.first, p.last); assert.ok(p.totalInterest > s.totalInterest);
  assert.equal(financing({ price: 1200, aprPct: 0, years: 1, system: 'price' }).first, 100);
  assert.equal(financing({ price: 100, down: 100, aprPct: 5, years: 1 }), null);
});
test('Horas extras: divisor 220, 50 % e 100 %', () => {
  const r = overtime({ salary: 2200, hours50: 10, hours100: 5 });
  assert.deepEqual([r.divisor, r.hour, r.hour50, r.hour100, r.v50, r.v100, r.total], [220, 10, 15, 20, 150, 100, 250]);
  assert.equal(overtime({ salary: 2200, weeklyHours: 40 }).divisor, 200);
});
