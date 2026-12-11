/**
 * 국민연금 조기·연기 수령 비교 — 국민연금법 제61조·제62조.
 * 정상 수급개시연령(출생연도별)을 기준으로, 최대 5년 앞당기면 연 6%(월 0.5%) 감액, 최대 5년 미루면 연 7.2%(월 0.6%) 증액.
 * 입력은 '수급개시연령에 받는 월 연금액'(국민연금공단 내 연금 조회). 10원 미만 버림.
 */
import { getRule, sourceList } from '../rules/index.js';
import { parseAmount, parseCount, collect, floor10, won, result, fail, unavailable } from './common.js';

export function calculate(raw) {
  const v = collect({
    year: parseCount(raw.year, { label: '기준 연도', min: 2000, max: 2100 }),
    birth: parseCount(raw.birth, { label: '출생 연도', min: 1953, max: 2010, unit: '년' }),
    pension: parseAmount(raw.pension, { label: '수급개시연령에 받는 월 연금액' }),
  });
  if (!v.ok) return fail(v.errors);
  const { year, birth, pension } = v.values;
  const r = getRule(year, 'npEarlyDelay');
  if (!r.ok) return unavailable(r.reason, sourceList(['npEarlyDelay']));
  const c = r.value;
  const start = c.startAges.find(([a, b]) => birth >= a && birth <= b)[2];
  const rows = [];
  const table = [];
  for (let k = -c.maxYears; k <= c.maxYears; k++) {
    const factor = k < 0 ? 1 + k * c.earlyRate : 1 + k * c.delayRate;
    const monthly = floor10(pension * factor);
    const age = start + k;
    const label = k === 0 ? `${age}세 (정상 수령)` : k < 0 ? `${age}세 (${-k}년 일찍)` : `${age}세 (${k}년 늦게)`;
    rows.push({ label, value: `월 ${won(monthly)} (${Math.round(factor * 1000) / 10}%)` });
    table.push({ age, monthly, factor });
  }
  const best5 = table[0], late5 = table[table.length - 1];
  // 손익분기: 일찍 받은 사람이 총 수령액에서 정상 수령자에게 따라잡히는 나이(월 단위, 단순 합계·물가·이자 무시)
  const breakEven = (a, b) => {
    // a: 앞당긴 쪽(받기 시작 빠름), b: 늦춘 쪽. a.age < b.age
    const gap = (b.age - a.age) * 12;
    const diff = b.monthly - a.monthly;
    return diff <= 0 ? null : b.age + (a.monthly * gap) / diff / 12;
  };
  const beNormal = breakEven(table[0], table[c.maxYears]);
  const beDelay = breakEven(table[c.maxYears], table[table.length - 1]);
  const stats = [
    { label: `${start}세에 받으면`, value: `월 ${won(pension)}` },
    { label: `5년 일찍 (${best5.age}세)`, value: `월 ${won(best5.monthly)}` },
    { label: `5년 늦게 (${late5.age}세)`, value: `월 ${won(late5.monthly)}` },
  ];
  const warnings = [
    '이 결과는 참고용입니다. 조기노령연금은 가입기간 10년 이상이어야 하고, 소득이 있는 일을 하면 신청이 제한되거나 연금이 줄 수 있습니다.',
    '한 번 정해진 감액은 평생 이어집니다. 연기연금은 신청해야 하며 1~5년 범위에서 미룰 수 있습니다. 실제 금액은 국민연금공단(1355)에서 확인하세요.',
  ];
  if (beNormal) warnings.push(`단순 합계로는 ${start - c.maxYears}세에 시작한 사람의 누계가 약 ${Math.floor(beNormal)}세에 ${start}세에 시작한 사람에게 따라잡힙니다(물가 인상·이자 제외).`);
  if (beDelay) warnings.push(`${start}세에 시작한 사람의 누계는 약 ${Math.floor(beDelay)}세에 ${late5.age}세에 시작한 사람에게 따라잡힙니다(물가 인상·이자 제외).`);
  return result({
    meta: `${year}년 · ${birth}년생 · 수급개시연령 ${start}세 · 월 ${won(pension)} 기준`,
    headline: { label: `${start}세 기준 월 연금`, value: won(pension) },
    stats,
    rows,
    formulas: ['조기: 1년 앞당길 때마다 6% 감액 (월 0.5%, 최대 5년·30%)', '연기: 1년 미룰 때마다 7.2% 증액 (월 0.6%, 최대 5년·36%)', `${birth}년생 수급개시연령: ${start}세`],
    warnings,
    sources: sourceList(c.sources),
  });
}
