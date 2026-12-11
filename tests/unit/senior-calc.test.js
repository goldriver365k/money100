/**
 * 시니어 계산기 2종 (기대값은 손 계산)
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import * as bp from '../../site/assets/js/calc/basic-pension.js';
import * as pp from '../../site/assets/js/calc/private-pension-tax.js';

const B = { year: '2026', age: '70', household: 'single', bothReceive: 'yes', income: '1500000' };
const P = { year: '2026', age: '66', annual: '12000000', life: 'no' };

describe('기초연금', () => {
  test('단독 · 소득인정액 150만 원 → 최대 349,700원', () => {
    const r = bp.calculate(B);
    assert.equal(r.ok, true);
    assert.equal(r.headline.value, '349,700원');
    assert.equal(r.stats[2].value, `${(349700 * 12).toLocaleString('ko-KR')}원`); // 4,196,400
  });
  test('선정기준액 경계: 247만 원 이하 가능, 1원 초과 불가', () => {
    assert.equal(bp.calculate({ ...B, income: '2470000' }).stats[0].value, '받을 수 있어요');
    assert.equal(bp.calculate({ ...B, income: '2470001' }).stats[0].value, '어려워요');
  });
  test('부부 모두 수급 → 1인 279,760원 (20% 감액), 한 분만 → 349,700원', () => {
    assert.equal(bp.calculate({ ...B, household: 'couple', income: '3000000' }).headline.value, '279,760원');
    assert.equal(bp.calculate({ ...B, household: 'couple', bothReceive: 'no', income: '3000000' }).headline.value, '349,700원');
  });
  test('부부 선정기준액 395만 2천 원', () => {
    assert.equal(bp.calculate({ ...B, household: 'couple', income: '3952000' }).stats[0].value, '받을 수 있어요');
    assert.equal(bp.calculate({ ...B, household: 'couple', income: '3952001' }).stats[0].value, '어려워요');
  });
  test('만 65세 미만이면 신청 나이 안내', () => {
    const r = bp.calculate({ ...B, age: '64' });
    assert.equal(r.ok, true);
    assert.match(r.headline.value, /만 65세/);
  });
  test('입력 오류·2027년 기준 미확정', () => {
    assert.equal(bp.calculate({ ...B, income: '' }).ok, false);
    assert.equal(bp.calculate({ ...B, household: '' }).ok, false);
    assert.ok(bp.calculate({ ...B, year: '2027' }).unavailable);
  });
});

describe('연금소득세', () => {
  test('만 66세 연 1,200만 원 → 소득세 600,000 + 지방세 60,000, 실수령 11,340,000', () => {
    const r = pp.calculate(P);
    assert.equal(r.headline.value, '660,000원');
    assert.equal(r.stats[1].value, '11,340,000원');
    assert.equal(r.stats[2].value, '945,000원');
  });
  test('나이별 세율 4%·3%, 경계 70세·80세', () => {
    assert.equal(pp.calculate({ ...P, age: '69' }).stats[0].value.startsWith('5'), true);
    assert.equal(pp.calculate({ ...P, age: '70' }).headline.value, '528,000원'); // 480,000 + 48,000
    assert.equal(pp.calculate({ ...P, age: '80' }).headline.value, '396,000원'); // 360,000 + 36,000
  });
  test('종신계약은 나이와 관계없이 3% (낮은 세율 적용)', () => {
    assert.equal(pp.calculate({ ...P, life: 'yes' }).headline.value, '396,000원');
    assert.equal(pp.calculate({ ...P, life: 'yes', age: '85' }).headline.value, '396,000원');
  });
  test('연 1,500만 원 초과 → 16.5% 분리과세 안내(3,300,000원)', () => {
    const r = pp.calculate({ ...P, annual: '20000000' });
    assert.ok(r.warnings[0].includes('3,300,000원'));
    assert.equal(pp.calculate(P).warnings.some((w) => w.includes('분리과세')), false);
  });
  test('입력 오류·2027년 미확정', () => {
    assert.equal(pp.calculate({ ...P, annual: '' }).ok, false);
    assert.equal(pp.calculate({ ...P, life: '' }).ok, false);
    assert.ok(pp.calculate({ ...P, year: '2027' }).unavailable);
  });
});

import * as ed from '../../site/assets/js/calc/early-delayed-pension.js';
describe('국민연금 조기·연기', () => {
  const E = { year: '2026', birth: '1962', pension: '1000000' };
  test('1962년생 수급개시 63세, 5년 일찍 70% / 5년 늦게 136%', () => {
    const r = ed.calculate(E);
    assert.equal(r.ok, true);
    assert.equal(r.stats[1].value, '월 700,000원');
    assert.equal(r.stats[2].value, '월 1,360,000원');
    assert.ok(r.rows[0].label.startsWith('58세'));
    assert.ok(r.rows[10].label.startsWith('68세'));
  });
  test('출생연도별 수급개시연령 경계', () => {
    const age = (b) => ed.calculate({ ...E, birth: String(b) }).meta.match(/수급개시연령 (\d+)세/)[1];
    assert.deepEqual([1953, 1956, 1957, 1960, 1961, 1964, 1965, 1968, 1969, 1990].map(age), ['61', '61', '62', '62', '63', '63', '64', '64', '65', '65']);
  });
  test('손익분기: 58세 700,000 vs 63세 1,000,000 → 63 + (700000×60)/300000/12 = 74세', () => {
    const r = ed.calculate(E);
    assert.ok(r.warnings.some((w) => w.includes('약 74세에 63세')));
  });
  test('입력 오류', () => {
    assert.equal(ed.calculate({ ...E, birth: '1940' }).ok, false);
    assert.equal(ed.calculate({ ...E, pension: '' }).ok, false);
    assert.ok(ed.calculate({ ...E, year: '2027' }).unavailable);
  });
});
