/**
 * 국민연금 예상 수령액(노령연금) 추정 — 국민연금법 제51조·제61조~제63조·부칙, 국민연금공단 기본연금액 계산식.
 *
 * 기본연금액(연) = [Σ 가입 연도별 비례상수 × (A + B) × 그 연도 가입월수 ÷ 전체 가입월수] × (1 + 0.05 × 20년 초과월수 ÷ 12)
 *   - 비례상수: 1988~1998년 2.4 (이 구간은 A + 0.75B), 1999~2007년 1.8, 2008년 1.5 → 매년 0.015 감소 → 2025년 1.245, 2026년 이후 1.29
 *   - A: 연금 수급 전 3년간 전체 가입자 평균소득월액의 평균 (2025.12~2026.11 지급사유 발생자 3,193,511원)
 *   - B: 본인 가입기간 기준소득월액 평균 (재평가한 현재 가치) — 이용자가 '현재 가치 평균 월소득'으로 입력
 * 노령연금(월) = 기본연금액 × 지급률 ÷ 12 (가입 20년 이상 100%, 10~20년 미만 50% + 10년 초과 1년마다 5%)
 *   조기 수령: 1~5년 앞당기면 94·88·82·76·70%, 연기: 1개월마다 0.6% 가산(최대 5년)
 * 미래 A값·소득 상승, 재평가율, 크레딧, 부양가족연금, 소득활동 감액은 반영하지 않는 '현재 가치' 추정이다. 10원 미만 버림.
 */
import { getRule, getPensionLimit, sourceList, STATIC_RULES } from '../rules/index.js';
import { parseAmount, parseCount, collect, floor10, won, num, pct, result, fail, unavailable } from './common.js';

export function calculate(raw) {
  const S = STATIC_RULES;
  const v = collect({
    year: parseCount(raw.year, { label: '기준 연도', min: 2000, max: 2100 }),
    birthYear: parseCount(raw.birthYear, { label: '출생 연도', min: 1940, max: 2010, unit: '년' }),
    startYear: parseCount(raw.startYear, { label: '가입 시작 연도', min: 1988, max: 2080, unit: '년' }),
    endYear: parseCount(raw.endYear, { label: '가입 종료(예정) 연도', min: 1988, max: 2080, unit: '년' }),
    gapMonths: raw.gapMonths === '' || raw.gapMonths == null ? { ok: true, value: 0 } : parseCount(raw.gapMonths, { label: '그중 보험료를 내지 않은 기간', min: 0, max: 1200, unit: '개월' }),
    income: parseAmount(raw.income, { label: '가입기간 평균 월소득 (현재 가치)' }),
    shiftYears: raw.claim === 'normal' ? { ok: true, value: 0 } : parseCount(raw.shiftYears, { label: raw.claim === 'early' ? '앞당길 기간' : '늦출 기간', min: 1, max: 5, unit: '년' }),
  });
  if (!['normal', 'early', 'defer'].includes(raw.claim)) { v.ok = false; v.errors.claim = '수령 시기를 선택해 주세요.'; }
  if (v.ok && v.values.endYear < v.values.startYear) { v.ok = false; v.errors.endYear = '가입 종료 연도가 시작 연도보다 빠릅니다.'; }
  if (v.ok && v.values.startYear < v.values.birthYear + 18 - 1) { v.ok = false; v.errors.startYear = '가입 시작 연도가 출생 연도에 비해 너무 이릅니다. (보통 18세 이후)'; }
  if (!v.ok) return fail(v.errors);
  const { year, birthYear, startYear, endYear, gapMonths, income, shiftYears } = v.values;

  const rule = getRule(year, 'pensionBenefit');
  if (!rule.ok) return unavailable(rule.reason, sourceList(['npsA2026']));
  const R = rule.value;
  const A = R.A;
  // B는 기준소득월액 상·하한 안의 값 (기준 연도 7월 이후 상·하한)
  const lim = getPensionLimit(year, 7);
  const capB = lim.ok ? Math.min(Math.max(income, lim.value.min), lim.value.max) : income;

  // 가입 연도별 월수 (보험료를 내지 않은 기간은 각 연도에 고르게 뺀다)
  const years = endYear - startYear + 1;
  const fullMonths = years * 12;
  if (gapMonths >= fullMonths) return fail({ gapMonths: '보험료를 내지 않은 기간이 전체 가입기간보다 깁니다.' });
  const P = fullMonths - gapMonths;
  const perYear = P / fullMonths;
  const buckets = [];
  for (let y = startYear; y <= endYear; y += 1) {
    const c = S.npsConstant(y);
    const key = y <= 1998 ? '1988~1998년' : y <= 2007 ? '1999~2007년' : y <= 2025 ? '2008~2025년' : '2026년 이후';
    let b = buckets.find((x) => x.key === key);
    if (!b) { b = { key, months: 0, weighted: 0, aPart: 0 }; buckets.push(b); }
    const m = 12 * perYear;
    b.months += m;
    b.weighted += c * (A + (y <= 1998 ? 0.75 : 1) * capB) * m;
    b.aPart += c * A * m;
  }
  const sum = buckets.reduce((t, b) => t + b.weighted, 0) / P;
  const aSum = buckets.reduce((t, b) => t + b.aPart, 0) / P;
  const n = Math.max(0, P - 240);
  const bonus = 1 + 0.05 * n / 12;
  const baseAnnual = sum * bonus;
  const baseAge = S.npsBaseAge(birthYear);
  const startAge = raw.claim === 'early' ? baseAge - shiftYears : raw.claim === 'defer' ? baseAge + shiftYears : baseAge;
  const pMonths = Math.round(P);
  const meta = `${birthYear}년생 · 가입 ${startYear}~${endYear}년 (${num(pMonths)}개월) · 평균 월소득 ${won(income)} · ${R.aPeriod} A값 ${won(A)}`;

  if (P < 120) {
    return result({
      meta,
      headline: { label: '예상 노령연금', value: '받을 수 없음 (가입 10년 미만)' },
      stats: [
        { label: '가입기간', value: `${num(pMonths)}개월 (${num(P / 12, 1)}년)` },
        { label: '노령연금 최소 가입기간', value: '10년 (120개월)' },
        { label: '부족한 기간', value: `${num(Math.ceil(120 - P))}개월` },
      ],
      rows: [
        { label: '안내', value: '가입기간 10년 미만이면 노령연금 대신 낸 보험료에 이자를 더한 반환일시금을 받습니다. 임의(계속)가입이나 추후납부로 10년을 채우면 노령연금을 받을 수 있습니다.' },
      ],
      warnings: ['이 결과는 입력값으로 계산한 추정입니다. 정확한 가입기간은 국민연금공단(1355)·‘내 곁에 국민연금’에서 확인하세요.'],
      sources: sourceList(R.sources),
    });
  }

  const payRate = P >= 240 ? 1 : 0.5 + 0.05 * (P - 120) / 12;
  const shiftRate = raw.claim === 'early' ? S.npsEarly[shiftYears - 1] : raw.claim === 'defer' ? 1 + S.npsDeferMonthly * 12 * shiftYears : 1;
  const monthly = floor10(baseAnnual * payRate * shiftRate / 12);
  const monthlyNormal = floor10(baseAnnual * payRate / 12);
  const aMonthly = floor10(aSum * bonus * payRate * shiftRate / 12);
  const replace = monthly / capB;

  return result({
    meta,
    headline: { label: `월 예상 노령연금 (${startAge}세부터, 현재 가치)`, value: won(monthly) },
    stats: [
      { label: '월 예상 노령연금', value: won(monthly) },
      { label: '연간 예상 수령액', value: won(monthly * 12) },
      { label: '수령 시작 나이', value: `${startAge}세${raw.claim === 'early' ? ` (조기 ${shiftYears}년)` : raw.claim === 'defer' ? ` (연기 ${shiftYears}년)` : ''}` },
    ],
    rows: [
      { label: '가입기간', value: `${num(pMonths)}개월 (${num(P / 12, 1)}년)${n > 0 ? ` — 20년 초과 ${num(Math.round(n))}개월 가산 × ${num(bonus, 4)}` : ''}` },
      ...buckets.map((b) => ({ label: `${b.key} 가입분`, value: `${num(Math.round(b.months))}개월 · 비례상수 ${b.key === '1988~1998년' ? '2.4 (A + 0.75B)' : b.key === '1999~2007년' ? '1.8' : b.key === '2008~2025년' ? '1.5 → 1.245 (연도별)' : '1.29'}` })),
      { label: 'A값 (전체 가입자 평균소득)', value: `${won(A)} (${R.aPeriod})` },
      { label: 'B값 (본인 평균소득)', value: capB !== income ? `${won(capB)} (기준소득월액 상·하한 적용, 입력 ${won(income)})` : won(capB) },
      { label: '기본연금액 (연)', value: won(baseAnnual) },
      { label: '지급률', value: payRate === 1 ? '100% (가입 20년 이상)' : `${pct(payRate, 1)} (가입 10년 이상 20년 미만: 50% + 10년 초과 1년마다 5%)` },
      { label: '수령 시기 조정', value: raw.claim === 'early' ? `조기 ${shiftYears}년 → ${pct(shiftRate, 0)} (정상 수령 시 월 ${won(monthlyNormal)})` : raw.claim === 'defer' ? `연기 ${shiftYears}년 → 1개월마다 0.6% 가산 ${pct(shiftRate, 1)} (정상 수령 시 월 ${won(monthlyNormal)})` : `정상 수령 (${birthYear}년생 지급 개시 ${baseAge}세)` },
      { label: '소득대체율 (월 연금 ÷ B값)', value: pct(replace, 1) },
      { label: '소득재분배급여(A급여) 추정 — 기초연금 계산용', value: `${won(aMonthly)} / 월` },
    ],
    formulas: [
      '기본연금액 = Σ[비례상수 × (A + B) × 연도별 가입월수 ÷ 전체 가입월수] × (1 + 0.05 × 20년 초과월수 ÷ 12)',
      '비례상수: 1988~1998년 2.4(이 구간은 A + 0.75B) · 1999~2007년 1.8 · 2008년 1.5에서 매년 0.015 감소(2025년 1.245) · 2026년 이후 1.29',
      '월 노령연금 = 기본연금액 × 지급률 ÷ 12 (10원 미만 버림) × 조기(94~70%)·연기(1개월 0.6% 가산) 비율',
    ],
    warnings: [
      '오늘의 A값과 입력한 평균소득으로 계산한 현재 가치 추정입니다. 실제 연금은 수급 시점의 A값, 연도별 재평가율로 환산한 실제 소득 기록, 매년 물가 반영으로 달라집니다.',
      '출산·군복무·실업 크레딧, 부양가족연금, 소득이 있는 업무 종사 시 감액, 가입 공백의 실제 시기는 반영하지 않았습니다.',
      '정확한 예상 연금은 국민연금공단 ‘내 곁에 국민연금’ 앱·누리집의 예상연금 조회 또는 1355에서 확인하세요.',
    ],
    sources: sourceList(R.sources),
  });
}
