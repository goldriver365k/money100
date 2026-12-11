/* Versão brasileira (Brasil, 2026, reais): módulo de cálculo. Funções puras. */
export const RULES = {
  smn: 1621,                 // salário mínimo 2026
  inssCeiling: 8475.55,      // teto do INSS 2026
  inssBands: [[1621, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]],
  irBands: [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
  depDeduction: 189.59,      // por dependente
  simplified: 607.20,        // desconto simplificado mensal
  reliefFull: 5000,          // até aqui o IR mensal é zerado
  reliefEnd: 7350,           // acima disso não há redução
  reliefMax: 312.89,
  fgtsRate: 0.08,
  fgtsFine: 0.4,             // multa de 40 % na dispensa sem justa causa
  ageMin: { f: 62, m: 65 },
};
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);
const c2 = (x) => Math.round((x + 1e-9) * 100) / 100;

/** Aposentadoria por idade (regra permanente): 62 anos mulher, 65 anos homem; carência 15 anos (homem filiado após 13/11/2019: 20). */
export function retirementAge({ sex, years, beforeReform = true }) {
  const y = num(years);
  if (!['f', 'm'].includes(sex) || !Number.isFinite(y) || y < 0 || y > 60 || !Number.isInteger(y)) return null;
  const minYears = sex === 'm' && !beforeReform ? 20 : 15;
  return { age: RULES.ageMin[sex], minYears, meetsMinimum: y >= minYears, missingYears: Math.max(0, minYears - y) };
}

/** FGTS: depósito de 8 % do salário por mês; multa de 40 % sobre o saldo na dispensa sem justa causa. */
export function fgts({ salary, months }) {
  const s = num(salary), m = num(months);
  if (!Number.isFinite(s) || !Number.isFinite(m) || s <= 0 || m < 1 || m > 600 || !Number.isInteger(m)) return null;
  const deposit = s * RULES.fgtsRate, balance = deposit * m, fine = balance * RULES.fgtsFine;
  return { deposit: c2(deposit), balance: c2(balance), fine: c2(fine), total: c2(balance + fine) };
}

/** INSS do empregado: alíquotas progressivas por faixa, limitado ao teto. */
export function inss(gross) {
  const g = Math.min(gross, RULES.inssCeiling);
  let prev = 0, tot = 0;
  for (const [limit, rate] of RULES.inssBands) { if (g > prev) tot += (Math.min(g, limit) - prev) * rate; prev = limit; }
  return c2(tot);
}

/** Salário líquido: INSS + IRRF (tabela progressiva mensal 2026 com redução do IR até R$ 7.350). */
export function netSalary({ gross, dependents = 0 }) {
  const g = num(gross), d = num(dependents);
  if (!Number.isFinite(g) || g <= 0 || !Number.isInteger(d) || d < 0 || d > 20) return null;
  const i = inss(g);
  const deduction = Math.max(i + d * RULES.depDeduction, RULES.simplified);
  const base = Math.max(0, g - deduction);
  const [, rate, sub] = RULES.irBands.find(([lim]) => base <= lim);
  const table = Math.max(0, base * rate - sub);
  const relief = g <= RULES.reliefFull ? RULES.reliefMax : g <= RULES.reliefEnd ? Math.max(0, 978.62 - 0.133145 * g) : 0;
  const ir = c2(Math.max(0, table - relief));
  return { inss: i, ir, base: c2(base), net: c2(g - i - ir), usedSimplified: deduction === RULES.simplified && i + d * RULES.depDeduction < RULES.simplified };
}

/** Financiamento imobiliário: Price (parcela fixa) ou SAC (amortização constante), taxa efetiva anual. */
export function financing({ price, down = 0, aprPct, years, system = 'sac' }) {
  const p = num(price), dn = num(down), r = num(aprPct), y = num(years);
  if (![p, dn, r, y].every(Number.isFinite) || p <= 0 || dn < 0 || dn >= p || r < 0 || r > 60 || y <= 0 || y > 35 || !['price', 'sac'].includes(system)) return null;
  const amount = p - dn, n = Math.round(y * 12), i = Math.pow(1 + r / 100, 1 / 12) - 1;
  if (system === 'price') {
    const m = i === 0 ? amount / n : (amount * i) / (1 - Math.pow(1 + i, -n));
    return { system, amount, months: n, first: c2(m), last: c2(m), totalPaid: Math.round(m * n), totalInterest: Math.round(m * n - amount) };
  }
  const a = amount / n, interest = i * a * n * (n + 1) / 2;
  return { system, amount, months: n, first: c2(a + amount * i), last: c2(a + a * i), totalPaid: Math.round(amount + interest), totalInterest: Math.round(interest) };
}

/** Horas extras: valor da hora = salário ÷ (jornada semanal × 5); adicional de 50 % (dias úteis) e 100 % (domingos e feriados). */
export function overtime({ salary, weeklyHours = 44, hours50 = 0, hours100 = 0 }) {
  const s = num(salary), w = num(weeklyHours), a = num(hours50), b = num(hours100);
  if (![s, w, a, b].every(Number.isFinite) || s <= 0 || w < 10 || w > 44 || a < 0 || b < 0 || a > 200 || b > 200) return null;
  const hour = s / (w * 5);
  const v50 = hour * 1.5 * a, v100 = hour * 2 * b;
  return { divisor: w * 5, hour: c2(hour), hour50: c2(hour * 1.5), hour100: c2(hour * 2), v50: c2(v50), v100: c2(v100), total: c2(v50 + v100) };
}
