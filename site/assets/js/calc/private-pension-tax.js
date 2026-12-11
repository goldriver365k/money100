/**
 * 사적연금(연금저축·IRP 등) 연금 수령 시 원천징수 — 소득세법 제129조.
 * 연령별 5%/4%/3%, 종신계약 3%, 낮은 세율 적용. 지방소득세는 소득세의 10%(10원 미만 버림).
 * 연 1,500만 원 초과 시 종합과세 또는 16.5% 분리과세 선택(참고 안내만).
 */
import { getRule, sourceList } from '../rules/index.js';
import { parseAmount, parseCount, collect, floor10, won, pct, result, fail, unavailable } from './common.js';

export function calculate(raw) {
  const v = collect({
    year: parseCount(raw.year, { label: '기준 연도', min: 2000, max: 2100 }),
    age: parseCount(raw.age, { label: '만 나이', min: 1, max: 120, unit: '세' }),
    annual: parseAmount(raw.annual, { label: '1년 동안 받는 연금액' }),
  });
  if (!['yes', 'no'].includes(raw.life)) { v.ok = false; v.errors.life = '종신 수령 여부를 선택해 주세요.'; }
  if (!v.ok) return fail(v.errors);
  const { year, age, annual } = v.values;
  const r = getRule(year, 'privatePension');
  if (!r.ok) return unavailable(r.reason, sourceList(['pensionIncomeTax']));
  const c = r.value;
  const ageRate = c.ageRates.find((x) => age < x.under).rate;
  const life = raw.life === 'yes';
  const rate = life ? Math.min(ageRate, c.lifeRate) : ageRate;
  const tax = floor10(annual * rate);
  const local = floor10(tax * c.localRate);
  const net = annual - tax - local;
  const warnings = [
    '이 결과는 참고용입니다. 세액공제를 받은 납입금과 운용수익에서 나온 연금에만 해당하며, 세액공제를 받지 않은 원금은 세금이 없습니다.',
    '퇴직금을 넣은 IRP는 이연퇴직소득세(퇴직소득세의 70%, 연금 수령 11년차부터 60%)를 따로 적용합니다. 이 계산기는 반영하지 않습니다.',
  ];
  if (annual > c.splitThreshold) {
    const split = floor10(annual * c.splitRate);
    warnings.unshift(`연 ${won(c.splitThreshold)}을 넘으면 종합과세(다른 소득과 합산) 또는 16.5% 분리과세 중 고릅니다. 분리과세를 고르면 ${won(split)}(지방소득세 포함)입니다. 어느 쪽이 유리한지는 세무서나 국세청 홈택스에서 확인하세요.`);
  }
  return result({
    meta: `${year}년 · 만 ${age}세 · ${life ? '종신 수령' : '확정기간 수령'} · 연 ${won(annual)}`,
    headline: { label: '연금에서 빠지는 세금 (연 합계)', value: won(tax + local) },
    stats: [
      { label: '적용 세율(소득세)', value: pct(rate, 1) },
      { label: '세금 포함 실수령 (연)', value: won(net) },
      { label: '월 평균 실수령', value: won(Math.floor(net / 12)) },
    ],
    rows: [
      { label: '연금 수령액', value: won(annual) },
      { label: '소득세', value: `${won(annual)} × ${pct(rate, 1)} = ${won(tax)}` },
      { label: '지방소득세 (소득세의 10%)', value: won(local) },
      { label: '실수령 (연)', value: won(net) },
    ],
    formulas: ['연령별 세율: 70세 미만 5%, 70~79세 4%, 80세 이상 3%', '종신계약은 나이와 관계없이 3% (2026.1.1. 이후 수령분), 두 조건이 겹치면 낮은 세율', '지방소득세 = 소득세 × 10%'],
    warnings,
    sources: sourceList(c.sources),
  });
}
