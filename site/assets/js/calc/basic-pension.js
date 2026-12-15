/**
 * 기초연금 예상 계산 — 기초연금법 제3조·제5조~제8조, 시행령 제2조·제10조·제11조, 시행규칙 제4조,
 * 보건복지부고시 제2026-156호(선정기준액·기준연금액·소득인정액 산정 세부기준).
 *
 * 소득인정액 = 소득평가액 + 재산의 소득환산액
 *   소득평가액 = Σ max(0, 근로소득 − 116만 원) × 70%(사람마다) + 그 밖의 소득 + 국민연금 등 공적연금(공적이전소득)
 *   재산의 소득환산액 = max(0, max(0, 일반재산 − 기본재산액) + max(0, 금융재산 − 2,000만 원) − 부채) × 4% ÷ 12 + 고가 자동차(4천만 원 이상) 가액
 * 선정기준액 이하이면 대상. 기초연금액(1명):
 *   국민연금 없음 또는 국민연금 급여액 ≤ 기준연금액 × 150% → 기준연금액
 *   그 외 → (기준연금액 − 소득재분배급여(A급여) × 2/3, 0 미만이면 0) + 기준연금액 ÷ 2, 기준연금액을 넘지 않음
 *           급여액이 150% 초과 200% 이하이면 max(위 금액, 기준연금액 × 250% − 국민연금 급여액)
 *   부부가 모두 받으면 각 20% 감액, 소득인정액 + 기초연금액이 선정기준액을 넘으면 그 차액만 지급(최소 10%·부부 20%)
 * 원 단위 반올림 없이 원 미만 버림. 실제 지급액은 신청 후 시·군·구 조사로 정해진다.
 */
import { getRule, sourceList } from '../rules/index.js';
import { parseAmount, parseCount, collect, floorWon, won, num, result, fail, unavailable } from './common.js';

const REGIONS = { metro: '대도시', city: '중소도시', rural: '농어촌' };
const opt = (raw, label) => parseAmount(raw, { label, required: false, allowZero: true });

/** 1명의 기초연금액 (감액 전): 국민연금 연계 */
function personAmount(standard, nps, aBenefit) {
  if (!nps || nps <= standard * 1.5) return { amount: standard, how: nps ? '국민연금 급여액이 기준연금액의 150% 이하 → 기준연금액 전액' : '국민연금을 받지 않음 → 기준연금액 전액' };
  const linked = Math.min(standard, Math.max(0, standard - aBenefit * 2 / 3) + standard / 2);
  if (nps <= standard * 2) {
    const special = standard * 2.5 - nps;
    return special > linked
      ? { amount: Math.min(standard, special), how: `국민연금 급여액이 150% 초과 200% 이하 → 기준연금액 × 250% − 국민연금(${won(nps)})` }
      : { amount: linked, how: '기준연금액 − A급여 × 2/3 + 부가연금액(기준연금액 ÷ 2)' };
  }
  return { amount: linked, how: '기준연금액 − A급여 × 2/3 + 부가연금액(기준연금액 ÷ 2), 기준연금액 한도' };
}

export function calculate(raw) {
  const couple = raw.household === 'couple';
  const spouseApplies = couple && raw.spouse65 === 'yes';
  const v = collect({
    year: parseCount(raw.year, { label: '기준 연도', min: 2000, max: 2100 }),
    work: opt(raw.work, '본인 근로소득 (월)'),
    spouseWork: opt(couple ? raw.spouseWork : '', '배우자 근로소득 (월)'),
    other: opt(raw.other, '그 밖의 소득 (월)'),
    nps: opt(raw.nps, '본인 국민연금 월 수령액'),
    aBenefit: opt(raw.aBenefit, '본인 소득재분배급여(A급여)'),
    spouseNps: opt(couple ? raw.spouseNps : '', '배우자 국민연금 월 수령액'),
    spouseA: opt(couple ? raw.spouseA : '', '배우자 소득재분배급여(A급여)'),
    property: opt(raw.property, '일반재산 (주택·토지·건물 등)'),
    financial: opt(raw.financial, '금융재산 (예금·주식 등)'),
    debt: opt(raw.debt, '부채'),
    car: opt(raw.car, '고가 자동차 가액'),
  });
  if (!REGIONS[raw.region]) { v.ok = false; v.errors.region = '사는 지역을 선택해 주세요.'; }
  if (!['single', 'couple'].includes(raw.household)) { v.ok = false; v.errors.household = '가구 형태를 선택해 주세요.'; }
  if (!['yes', 'no'].includes(raw.civil)) { v.ok = false; v.errors.civil = '직역연금 수급 여부를 선택해 주세요.'; }
  if (v.ok) {
    const x = v.values;
    if (x.aBenefit > x.nps) v.errors.aBenefit = 'A급여는 국민연금 월 수령액보다 클 수 없습니다.';
    if (couple && x.spouseA > x.spouseNps) v.errors.spouseA = 'A급여는 국민연금 월 수령액보다 클 수 없습니다.';
    if (Object.keys(v.errors).length) v.ok = false;
  }
  if (!v.ok) return fail(v.errors);
  const x = v.values;

  const rule = getRule(x.year, 'basicPension');
  if (!rule.ok) return unavailable(rule.reason, sourceList(['bpAct', 'bpNotice2026']));
  const R = rule.value;
  const std = R.standard;
  // 국민연금이 기준연금액의 150%를 넘으면 감액 계산에 A급여가 필요하다
  const needA = [];
  if (x.nps > std * 1.5 && !x.aBenefit) needA.push(['aBenefit', '국민연금 월 수령액이 기준연금액의 150%를 넘어 감액 계산에 A급여가 필요합니다. 국민연금공단(1355) 또는 ‘국민연금 예상 수령액 계산기’ 결과에서 확인하세요.']);
  if (spouseApplies && x.spouseNps > std * 1.5 && !x.spouseA) needA.push(['spouseA', '배우자 국민연금이 기준연금액의 150%를 넘어 감액 계산에 배우자 A급여가 필요합니다.']);
  if (needA.length) return fail(Object.fromEntries(needA));

  const threshold = couple ? R.threshold.couple : R.threshold.single;
  const meta = `${x.year}년 기준 · ${couple ? `부부가구 (배우자 ${spouseApplies ? '함께 신청' : '미신청'})` : '단독가구'} · ${REGIONS[raw.region]} · 선정기준액 ${won(threshold)}`;

  if (raw.civil === 'yes') {
    return result({
      meta,
      headline: { label: '기초연금', value: '받을 수 없음 (직역연금 수급)' },
      stats: [{ label: '판정', value: '대상 아님' }, { label: '사유', value: '공무원·군인·사학·별정우체국 연금 수급권자와 배우자' }, { label: '기준연금액', value: won(std) }],
      rows: [{ label: '근거', value: '기초연금법 제3조제3항: 공무원연금·군인연금·사립학교교직원연금·별정우체국연금(연계퇴직연금 직역재직 10년 이상 포함) 수급권자와 그 배우자에게는 기초연금을 지급하지 않습니다.' }],
      warnings: ['일부 예외(유족연금 수급자 등)가 있으니 정확한 대상 여부는 주민센터·국민연금공단(1355)에 문의하세요.'],
      sources: sourceList(R.sources),
    });
  }

  // 소득평가액
  const workEval = (w) => Math.max(0, w - R.work.deduction) * (1 - R.work.rate);
  const workPart = workEval(x.work) + (couple ? workEval(x.spouseWork) : 0);
  const pensionIncome = x.nps + (couple ? x.spouseNps : 0);
  const incomeEval = workPart + x.other + pensionIncome;
  // 재산의 소득환산액
  const base = R.baseProperty[raw.region];
  const generalNet = Math.max(0, x.property - base);
  const finNet = Math.max(0, x.financial - R.financialDeduction);
  const assetNet = Math.max(0, generalNet + finNet - x.debt);
  const carIncome = x.car >= R.carValue ? x.car : 0;
  const propertyIncome = assetNet * R.propertyRate / 12 + carIncome;
  const recognized = floorWon(incomeEval + propertyIncome);

  const commonRows = [
    { label: '근로소득 평가액', value: `${couple ? '본인·배우자 각각 ' : ''}(근로소득 − 116만 원) × 70% = ${won(workPart)}` },
    { label: '그 밖의 소득 + 공적연금(국민연금 등)', value: `${won(x.other)} + ${won(pensionIncome)}` },
    { label: '소득평가액', value: won(incomeEval) },
    { label: '재산의 소득환산액', value: `(일반재산 ${won(x.property)} − 기본재산액 ${won(base)}(${REGIONS[raw.region]}) → ${won(generalNet)}) + (금융재산 ${won(x.financial)} − 2,000만 원 → ${won(finNet)}) − 부채 ${won(x.debt)} = ${won(assetNet)} × 4% ÷ 12 = ${won(assetNet * R.propertyRate / 12)}${carIncome ? ` + 고가 자동차 ${won(carIncome)}` : ''}` },
    { label: '소득인정액', value: `${won(recognized)} / 월 (선정기준액 ${won(threshold)})` },
  ];
  const sources = sourceList(R.sources);
  const warnings = [
    '입력값으로 계산한 모의 결과입니다. 실제 대상 여부와 금액은 신청 후 시·군·구가 소득·재산(공시가격·금융자료 등)을 조사해 정합니다.',
    '주택은 시가가 아니라 시가표준액(공시가격)을, 전·월세 보증금은 일반재산에 넣습니다. 증여·처분한 재산, 무료 임차 소득, 이자소득 월 4만 원 공제 등은 반영하지 않았습니다.',
    '기초연금은 만 65세 생일이 속한 달의 한 달 전부터 주민센터·국민연금공단 지사·복지로에서 신청할 수 있습니다.',
  ];

  if (recognized > threshold) {
    return result({
      meta,
      headline: { label: '기초연금', value: '받을 수 없음 (선정기준액 초과)' },
      stats: [{ label: '소득인정액', value: won(recognized) }, { label: '선정기준액', value: won(threshold) }, { label: '초과 금액', value: won(recognized - threshold) }],
      rows: commonRows,
      formulas: ['소득인정액 = 소득평가액 + 재산의 소득환산액 — 선정기준액 이하일 때 대상'],
      warnings, sources,
    });
  }

  // 1명씩 국민연금 연계 감액
  const me = personAmount(std, x.nps, x.aBenefit);
  const sp = spouseApplies ? personAmount(std, x.spouseNps, x.spouseA) : null;
  let mine = me.amount; let theirs = sp ? sp.amount : 0;
  const both = Boolean(sp);
  if (both) { mine *= 1 - R.coupleCut; theirs *= 1 - R.coupleCut; }
  // 소득역전 방지 감액 (시행령 제11조)
  let reverse = '';
  const room = threshold - recognized;
  if (!both && recognized + mine > threshold) {
    const pay = room <= std * 0.1 ? std * 0.1 : room;
    if (pay < mine) { mine = pay; reverse = `소득인정액 + 기초연금액이 선정기준액을 넘어 ${room <= std * 0.1 ? '최저 10%' : '차액'}만 지급`; }
  }
  if (both && recognized + mine + theirs > threshold) {
    const total = mine + theirs;
    const pay = room <= std * 0.2 ? std * 0.2 : room;
    if (pay < total) {
      let m2 = pay * (mine / total); let t2 = pay * (theirs / total);
      if (m2 < std * 0.1) m2 = std * 0.1;
      if (t2 < std * 0.1) t2 = std * 0.1;
      mine = m2; theirs = t2;
      reverse = `부부 소득인정액 + 기초연금액이 선정기준액을 넘어 ${room <= std * 0.2 ? '최저 20%' : '차액'}을 부부에게 나눠 지급`;
    }
  }
  mine = floorWon(mine); theirs = floorWon(theirs);
  const householdTotal = mine + theirs;

  return result({
    meta,
    headline: { label: both ? '부부 합계 월 기초연금 (예상)' : '월 기초연금 (예상)', value: won(householdTotal) },
    stats: [
      { label: '본인 월 기초연금', value: won(mine) },
      { label: both ? '배우자 월 기초연금' : '기준연금액', value: both ? won(theirs) : won(std) },
      { label: '소득인정액 / 선정기준액', value: `${won(recognized)} / ${won(threshold)}` },
    ],
    rows: [
      ...commonRows,
      { label: '본인 국민연금 연계', value: `${me.how}${x.nps > std * 1.5 ? ` (A급여 ${won(x.aBenefit)})` : ''} → ${won(me.amount)}` },
      ...(sp ? [{ label: '배우자 국민연금 연계', value: `${sp.how}${x.spouseNps > std * 1.5 ? ` (A급여 ${won(x.spouseA)})` : ''} → ${won(sp.amount)}` }] : []),
      ...(both ? [{ label: '부부 감액', value: '부부가 모두 받아 각각 20% 감액' }] : []),
      ...(reverse ? [{ label: '소득역전 방지 감액', value: reverse }] : []),
      { label: `${x.year}년 기준연금액`, value: `${won(std)} (부부 모두 받으면 각 ${won(std * 0.8)})` },
    ],
    formulas: [
      '소득인정액 = Σ(근로소득 − 116만 원) × 70% + 그 밖의 소득 + 공적연금 + 재산 순액 × 4% ÷ 12 + 고가 자동차 가액',
      '국민연금 급여액 > 기준연금액 × 150%: 기준연금액 − A급여 × 2/3 + 기준연금액 ÷ 2 (기준연금액 한도, 150~200% 구간은 기준연금액 × 250% − 국민연금과 비교해 큰 금액)',
      '부부 모두 받으면 각 20% 감액, 소득인정액 + 기초연금액이 선정기준액을 넘으면 넘는 만큼 감액(단독 최저 10%·부부 최저 20%)',
    ],
    warnings, sources,
  });
}
