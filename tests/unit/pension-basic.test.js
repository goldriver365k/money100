/**
 * 국민연금 예상 수령액·기초연금 — 기대값은 법령·고시 원문 산식으로 손 계산
 * (국민연금법 제51조·제62조·제63조·부칙 제8조·제20조, 공단 기본연금액 계산식 / 기초연금법 제3조·제5조·제6조·제8조,
 *  시행령 제10조·제11조, 시행규칙 제4조, 보건복지부고시 제2026-156호)
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as pb from '../../site/assets/js/calc/pension-benefit.js';
import * as bp from '../../site/assets/js/calc/basic-pension.js';
import { STATIC_RULES, getRule } from '../../site/assets/js/rules/index.js';

const A = 3193511;
const row = (r, label) => r.rows.find((x) => x.label.startsWith(label))?.value;
const stat = (r, label) => r.stats.find((x) => x.label === label)?.value;

describe('국민연금 비례상수·지급연령 (법령 표와 일치)', () => {
  test('연도별 비례상수: 1998 2.4 · 2007 1.8 · 2008 1.5 · 2015 1.395 · 2025 1.245 · 2026 이후 1.29', () => {
    const c = STATIC_RULES.npsConstant;
    assert.deepEqual([c(1990), c(1998), c(1999), c(2007), c(2008), c(2015), c(2022), c(2025), c(2026), c(2040)], [2.4, 2.4, 1.8, 1.8, 1.5, 1.395, 1.29, 1.245, 1.29, 1.29]);
  });
  test('지급 개시 연령: 1952 60 · 1956 61 · 1960 62 · 1964 63 · 1968 64 · 1969 이후 65', () => {
    const a = STATIC_RULES.npsBaseAge;
    assert.deepEqual([1952, 1953, 1956, 1957, 1960, 1961, 1964, 1965, 1968, 1969, 1990].map(a), [60, 61, 61, 62, 62, 63, 63, 64, 64, 65, 65]);
  });
  test('2026년 A값 3,193,511원 (공단 공표), 2027년은 미공표로 계산 제한', () => {
    assert.equal(getRule(2026, 'pensionBenefit').value.A, A);
    assert.equal(getRule(2027, 'pensionBenefit').ok, false);
  });
});

describe('국민연금 예상 수령액', () => {
  const base = { year: '2026', birthYear: '2000', startYear: '2026', endYear: '2065', gapMonths: '', income: String(A), claim: 'normal', shiftYears: '1' };
  test('2026년 이후 40년 가입·B = A → 소득대체율 43% (1.29 × 2A × 2 ÷ 12 = 1,373,209 → 10원 미만 버림 1,373,200원)', () => {
    const r = pb.calculate(base);
    assert.equal(r.headline.value, '1,373,200원');
    assert.equal(row(r, '소득대체율'), '43%');
  });
  test('1975년생 2000~2034년 35년·월 300만 원: 연도별 상수 가중 → 월 1,308,760원, 65세부터', () => {
    const r = pb.calculate({ ...base, birthYear: '1975', startYear: '2000', endYear: '2034', income: '3000000' });
    // 손 계산: Σc×(A+B)×12/420 (1999~2007 1.8 ×96, 2008~2025 Σ(1.5−0.015k)×12, 2026~2034 1.29×108) × (1 + 0.05×180/12)
    let s = 0;
    for (let y = 2000; y <= 2034; y += 1) s += STATIC_RULES.npsConstant(y) * (A + 3000000) * 12 / 420;
    const expected = Math.floor(s * 1.75 / 12 / 10) * 10;
    assert.equal(r.headline.value, `${expected.toLocaleString('ko-KR')}원`);
    assert.equal(r.headline.value, '1,308,760원');
    assert.equal(stat(r, '수령 시작 나이'), '65세');
  });
  test('가입 15년(180개월): 지급률 75%, 조기 5년 → 70%, 60세부터', () => {
    const r = pb.calculate({ ...base, birthYear: '1975', startYear: '2010', endYear: '2024', income: '3000000', claim: 'early', shiftYears: '5' });
    assert.match(row(r, '지급률'), /^75%/);
    assert.match(r.headline.label, /60세부터/);
    let s = 0; for (let y = 2010; y <= 2024; y += 1) s += STATIC_RULES.npsConstant(y) * (A + 3000000) * 12 / 180;
    assert.equal(r.headline.value, `${(Math.floor(s * 0.75 * 0.7 / 12 / 10) * 10).toLocaleString('ko-KR')}원`);
  });
  test('연기 3년 → 21.6% 가산, 68세부터', () => {
    const n = pb.calculate({ ...base, birthYear: '1975', startYear: '2000', endYear: '2034', income: '3000000' });
    const d = pb.calculate({ ...base, birthYear: '1975', startYear: '2000', endYear: '2034', income: '3000000', claim: 'defer', shiftYears: '3' });
    assert.match(d.headline.label, /68세부터/);
    const nv = Number(n.headline.value.replace(/\D/g, '')); const dv = Number(d.headline.value.replace(/\D/g, ''));
    assert.ok(Math.abs(dv - nv * 1.216) < 20, `${nv} → ${dv}`);
  });
  test('1988~1998년 가입분은 2.4 × (A + 0.75B)', () => {
    const r = pb.calculate({ ...base, birthYear: '1960', startYear: '1988', endYear: '1998', income: '2000000' }); // 132개월
    const s = 2.4 * (A + 0.75 * 2000000);
    assert.equal(r.headline.value, `${(Math.floor(s * (0.5 + 0.05 * 12 / 12) / 12 / 10) * 10).toLocaleString('ko-KR')}원`);
  });
  test('가입 10년 미만은 노령연금 대상 아님(반환일시금 안내), 소득은 상한 659만 원으로', () => {
    assert.match(pb.calculate({ ...base, startYear: '2026', endYear: '2030' }).headline.value, /받을 수 없음/);
    const r = pb.calculate({ ...base, income: '9000000' });
    assert.match(row(r, 'B값'), /6,590,000원 \(기준소득월액 상·하한 적용/);
  });
  test('예외: 종료 < 시작, 미납 기간 ≥ 전체, 수령 시기 미선택, 연기 6년', () => {
    assert.ok(pb.calculate({ ...base, endYear: '2020' }).errors.endYear);
    assert.ok(pb.calculate({ ...base, gapMonths: '480' }).errors.gapMonths);
    assert.ok(pb.calculate({ ...base, claim: '' }).errors.claim);
    assert.ok(pb.calculate({ ...base, claim: 'defer', shiftYears: '6' }).errors.shiftYears);
  });
});

describe('기초연금 (2026)', () => {
  const base = { year: '2026', household: 'single', spouse65: 'yes', region: 'metro', civil: 'no' };
  test('고시값: 기준연금액 349,700원, 선정기준액 단독 2,470,000·부부 3,952,000원', () => {
    const R = getRule(2026, 'basicPension').value;
    assert.equal(R.standard, 349700);
    assert.deepEqual(R.threshold, { single: 2470000, couple: 3952000 });
    assert.deepEqual(R.baseProperty, { metro: 135000000, city: 85000000, rural: 72500000 });
  });
  test('소득·재산 없음 → 기준연금액 349,700원', () => {
    assert.equal(bp.calculate(base).headline.value, '349,700원');
  });
  test('국민연금 80만 원(200% 초과)·A급여 40만 원 → 349,700 − 266,666.67 + 174,850 = 257,883원', () => {
    assert.equal(bp.calculate({ ...base, nps: '800000', aBenefit: '400000' }).headline.value, '257,883원');
  });
  test('국민연금 150% 이하(524,550원) → 감액 없음', () => {
    assert.equal(bp.calculate({ ...base, nps: '524550' }).headline.value, '349,700원');
  });
  test('국민연금 60만 원(150~200% 구간)·A급여 50만 원 → max(191,217, 349,700 × 2.5 − 600,000 = 274,250) = 274,250원', () => {
    assert.equal(bp.calculate({ ...base, nps: '600000', aBenefit: '500000' }).headline.value, '274,250원');
  });
  test('A급여 감액은 기준연금액 ÷ 2(부가연금액) 아래로 내려가지 않음', () => {
    assert.equal(bp.calculate({ ...base, nps: '2000000', aBenefit: '1500000' }).headline.value, '174,850원');
  });
  test('부부 모두 수급 → 각 20% 감액 279,760원, 합계 559,520원', () => {
    const r = bp.calculate({ ...base, household: 'couple' });
    assert.equal(r.headline.value, '559,520원');
    assert.equal(stat(r, '본인 월 기초연금'), '279,760원');
  });
  test('근로소득 450만 원: (450만 − 116만) × 70% = 2,338,000원 → 선정기준액까지 남은 132,000원만 지급(소득역전 방지)', () => {
    const r = bp.calculate({ ...base, work: '4500000' });
    assert.equal(r.headline.value, '132,000원');
  });
  test('선정기준액 바로 아래(남은 금액 ≤ 기준연금액 10%) → 최저 34,970원', () => {
    // (w − 1,160,000) × 0.7 = 2,450,000 → w = 4,660,000 : 남은 20,000원 < 34,970원
    assert.equal(bp.calculate({ ...base, work: '4660000' }).headline.value, '34,970원');
  });
  test('재산: 대도시 주택 5억·예금 5천만 → (5억 − 1.35억 + 3천만) × 4% ÷ 12 = 1,316,666원, 대상', () => {
    const r = bp.calculate({ ...base, property: '500000000', financial: '50000000' });
    assert.match(row(r, '소득인정액'), /^1,316,666원/);
    assert.equal(r.headline.value, '349,700원');
  });
  test('선정기준액 초과·고가 자동차·직역연금 → 받을 수 없음', () => {
    assert.match(bp.calculate({ ...base, work: '5000000' }).headline.value, /선정기준액 초과/);
    assert.match(bp.calculate({ ...base, car: '50000000' }).headline.value, /선정기준액 초과/);
    assert.match(bp.calculate({ ...base, civil: 'yes' }).headline.value, /직역연금/);
  });
  test('국민연금 150% 초과인데 A급여 없으면 입력 요청, A급여 > 국민연금이면 오류, 2027년은 계산 제한', () => {
    assert.ok(bp.calculate({ ...base, nps: '800000' }).errors.aBenefit);
    assert.ok(bp.calculate({ ...base, nps: '300000', aBenefit: '400000' }).errors.aBenefit);
    assert.match(bp.calculate({ ...base, year: '2027' }).unavailable, /2027년/);
  });
});
