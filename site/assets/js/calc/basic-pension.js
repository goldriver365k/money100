/**
 * 기초연금 수급 가능성 모의판정 — 기초연금법. 소득인정액(소득평가액 + 재산의 소득환산액)은 사용자가 입력한다.
 * 선정기준액 이하 → 수급 가능, 최대 월 기준연금액(부부 모두 수급 시 각 20% 감액).
 * 국민연금 연계 감액·소득역전방지 감액은 계산하지 않고 안내만 한다(참고용).
 */
import { getRule, sourceList } from '../rules/index.js';
import { parseAmount, parseCount, collect, won, result, fail, unavailable } from './common.js';

export function calculate(raw) {
  const kind = { single: '단독가구', couple: '부부가구' }[raw.household];
  const v = collect({
    year: parseCount(raw.year, { label: '기준 연도', min: 2000, max: 2100 }),
    age: parseCount(raw.age, { label: '만 나이', min: 1, max: 120, unit: '세' }),
    income: parseAmount(raw.income, { label: '월 소득인정액', allowZero: true }),
  });
  if (!kind) { v.ok = false; v.errors.household = '가구 형태를 선택해 주세요.'; }
  if (!v.ok) return fail(v.errors);
  const { year, age, income } = v.values;
  const r = getRule(year, 'basicPension');
  if (!r.ok) return unavailable(r.reason, sourceList(['basicPensionAct']));
  const c = r.value;
  const couple = raw.household === 'couple';
  const limit = couple ? c.standardCouple : c.standardSingle;
  const bothReceive = couple && raw.bothReceive !== 'no';
  const warnings = [
    '이 결과는 참고용입니다. 소득인정액은 소득평가액과 재산의 소득환산액을 합해 정해지며, 정확한 판정은 복지로 모의계산이나 국민연금공단(1355)에서 확인하세요.',
    '국민연금을 오래 받는 경우의 감액, 소득인정액이 기준에 가까울 때의 감액(소득역전방지)이 있어 실제 지급액은 더 적을 수 있습니다. 이 계산기는 반영하지 않습니다.',
  ];
  if (age < c.minAge) {
    return result({
      meta: `${year}년 · ${kind} · 만 ${age}세`,
      headline: { label: '판정', value: `만 ${c.minAge}세부터 신청할 수 있어요` },
      stats: [{ label: '신청 가능 나이', value: `만 ${c.minAge}세 이상` }],
      rows: [{ label: '입력한 나이', value: `만 ${age}세` }],
      warnings,
      sources: sourceList(c.sources),
    });
  }
  const eligible = income <= limit;
  const monthly = eligible ? (couple && bothReceive ? Math.round(c.basicAmount * (1 - c.coupleCut)) : c.basicAmount) : 0;
  const rows = [
    { label: '월 소득인정액', value: won(income) },
    { label: `${kind} 선정기준액`, value: won(limit) },
    { label: '차이', value: eligible ? `기준액보다 ${won(limit - income)} 적습니다` : `기준액보다 ${won(income - limit)} 많습니다` },
  ];
  if (eligible) rows.push({ label: '월 기준연금액(최대)', value: won(c.basicAmount) });
  if (eligible && couple && bothReceive) rows.push({ label: '부부 감액', value: `부부가 모두 받으면 각각 ${c.coupleCut * 100}% 감액 → 1인 ${won(monthly)}` });
  if (!eligible) warnings.unshift('소득인정액이 선정기준액을 넘으면 기초연금을 받기 어렵습니다. 재산 공제·기본재산액 등을 반영하면 달라질 수 있으니 복지로에서 확인해 보세요.');
  return result({
    meta: `${year}년 · ${kind} · 만 ${age}세`,
    headline: eligible ? { label: '1인 월 최대 수령액', value: won(monthly) } : { label: '판정', value: '선정기준액을 넘어요' },
    stats: [
      { label: '수급 가능성', value: eligible ? '받을 수 있어요' : '어려워요' },
      { label: '선정기준액', value: won(limit) },
      { label: '연 최대 (1인)', value: eligible ? won(monthly * 12) : '-' },
    ],
    rows,
    formulas: ['소득인정액 = 소득평가액 + 재산의 소득환산액', `소득인정액 ≤ 선정기준액(${won(limit)}) 이면 수급 대상`, '부부가 모두 받으면 각각 20% 감액'],
    warnings,
    sources: sourceList(c.sources),
  });
}
