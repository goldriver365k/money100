# 생활계산서 검수 결과표

- 실행: 2026-12-15T08:11:16.098Z · 운영용 빌드(dist/, SITE_URL=https://xn--989a2xnd520fn5f.site) · `npm run verify:production` · Chromium(Playwright) · 시간대 Pacific/Kiritimati(UTC+14)
- 집계: 통과 135 · 실패 0 · 미확인 4

## 월급 일할계산기 — 필수 검증 사례 5건 (회귀, 브라우저 직접 입력)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 사례 1: 중도 입사 | 2026년 1월 · 중도 입사 · 입사일 2026-01-16 · 3,100,000원 · 월~금 기본 일정 | 달력일 16일/31일 → 1,600,000원 · 소정근로일 11일/22일 → 1,550,000원 · 차액 50,000원 · 달력일 기준이 더 큽니다 | 달력일 16일/31일 → 1,600,000원 · 소정근로일 11일/22일 → 1,550,000원 · 차액 50,000원 · 달력일 기준이 더 큽니다 | 통과 |
| 사례 2: 윤년 2월 중도 퇴사 | 2028년 2월 · 중도 퇴사 · 마지막 재직일 2028-02-10 · 2,900,000원 · 월~금 기본 일정 | 달력일 10일/29일 → 1,000,000원 · 소정근로일 8일/21일 → 1,104,762원 · 차액 104,762원 · 소정근로일 기준이 더 큽니다 | 달력일 10일/29일 → 1,000,000원 · 소정근로일 8일/21일 → 1,104,762원 · 차액 104,762원 · 소정근로일 기준이 더 큽니다 | 통과 |
| 사례 3: 토요일 하루 재직, 그날을 근로일로 선택 | 2026년 1월 · 같은 달 입·퇴사 · 2026-01-17~2026-01-17 · 3,100,000원 · 기본 일정 + 17일(토) 선택 | 달력일 1일/31일 → 100,000원 · 소정근로일 1일/23일 → 134,783원 · 차액 34,783원 · 소정근로일 기준이 더 큽니다 | 달력일 1일/31일 → 100,000원 · 소정근로일 1일/23일 → 134,783원 · 차액 34,783원 · 소정근로일 기준이 더 큽니다 | 통과 |
| 사례 4: 월 전체 재직 | 2026년 1월 · 같은 달 입·퇴사 · 2026-01-01~2026-01-31 · 3,210,000원 · 월~금 기본 일정 | 달력일 31일/31일 → 3,210,000원 · 소정근로일 22일/22일 → 3,210,000원 · 차액 0원 · 두 방식의 예상액이 같습니다 | 달력일 31일/31일 → 3,210,000원 · 소정근로일 22일/22일 → 3,210,000원 · 차액 0원 · 두 방식의 예상액이 같습니다 | 통과 |
| 사례 5: 월 전체 소정근로일 선택 해제 | 사례 3 조건에서 17일을 추가하지 않고 [전체 해제] 클릭 | 달력일 1일/31일 → 100,000원 · 소정근로일 0일/0일 → 월 전체 소정근로일을 1일 이상 선택해 주세요 · 차액 비교 불가 | 달력일 1일/31일 → 100,000원 · 소정근로일 0일/0일 → 월 전체 소정근로일을 1일 이상 선택해 주세요 · 차액 비교 불가 | 통과 |

## 계산 경계 조건과 입력 오류

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 토요일 하루 재직, 그날을 근로일로 미선택 | 사례 3 조건에서 17일(토)을 선택하지 않음 | 소정근로일 0일/22일 → 0원 | 소정근로일 0일/22일 → 0원 (차액 100,000원 · 달력일 기준이 더 큽니다) | 통과 |
| 입력 오류: 빈 금액 | 2026년 1월, 금액 "", 날짜 2026-01-16 / - 입력 후 [계산하기] | 해당 입력 아래 "세전 월급을 입력해 주세요." 표시, 해당 입력으로 포커스, 결과 미표시 | salary-error: 세전 월급을 입력해 주세요. · 포커스=salary | 통과 |
| 입력 오류: 0원 | 2026년 1월, 금액 "0", 날짜 2026-01-16 / - 입력 후 [계산하기] | 해당 입력 아래 "0보다 큰 금액을 입력해 주세요." 표시, 해당 입력으로 포커스, 결과 미표시 | salary-error: 0보다 큰 금액을 입력해 주세요. · 포커스=salary | 통과 |
| 입력 오류: 소수 금액 | 2026년 1월, 금액 "3100000.5", 날짜 2026-01-16 / - 입력 후 [계산하기] | 해당 입력 아래 "소수 금액은 입력할 수 없습니다" 표시, 해당 입력으로 포커스, 결과 미표시 | salary-error: 소수 금액은 입력할 수 없습니다. 원 단위 정수로 입력해 주세요. · 포커스=salary | 통과 |
| 입력 오류: 음수 금액 | 2026년 1월, 금액 "-5000", 날짜 2026-01-16 / - 입력 후 [계산하기] | 해당 입력 아래 "0보다 큰 금액을 입력해 주세요." 표시, 해당 입력으로 포커스, 결과 미표시 | salary-error: 0보다 큰 금액을 입력해 주세요. · 포커스=salary | 통과 |
| 입력 오류: 입사일 누락 | 2026년 1월, 금액 "3100000", 날짜 - / - 입력 후 [계산하기] | 해당 입력 아래 "입사일을 입력해 주세요." 표시, 해당 입력으로 포커스, 결과 미표시 | start-date-error: 입사일을 입력해 주세요. · 포커스=start-date | 통과 |
| 입력 오류: 입사일보다 빠른 마지막 재직일 | 2026년 1월, 금액 "3000000", 날짜 2026-01-20 / 2026-01-19 입력 후 [계산하기] | 해당 입력 아래 "마지막 재직일은 입사일과 같거나 그 이후여야 합니다." 표시, 해당 입력으로 포커스, 결과 미표시 | end-date-error: 마지막 재직일은 입사일과 같거나 그 이후여야 합니다. · 포커스=end-date | 통과 |
| 입력 오류: 정산월 밖의 날짜 | 2026년 1월 · 중도 입사 · 입사일 칸에 2026-02-03 입력(선택기 범위 제한 우회) 후 [계산하기] | 입사일 아래 "정산 대상 월(2026년 1월) 안의 날짜를 입력해 주세요." 표시 | start-date-error: 정산 대상 월(2026년 1월) 안의 날짜를 입력해 주세요. | 통과 |
| 날짜 선택기 범위가 정산월로 제한됨 | 정산월 2026년 1월 선택 | 입사일·마지막 재직일 선택 범위 2026-01-01~2026-01-31 | 2026-01-01~2026-01-31 | 통과 |
| 정산월 변경 시 날짜 비움·일정 초기화 | 사례 3 입력(1월, 17일 토요일 추가) 상태에서 정산월을 2028년 2월로 변경 | 입사일·마지막 재직일 빈칸, 달력 29일, 월~금 21일 선택 | 입사일 "", 마지막 재직일 "", 달력 29일, 선택 21일 | 통과 |
| 계산 후 금액 수정 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → salary 3,100,000 → 6,200,000 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 3,200,000원 / 소정근로일 3,100,000원 | 숨김=예 · 재계산 달력일 3,200,000원 / 소정근로일 3,100,000원 | 통과 |
| 계산 후 날짜 수정 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → 입사일 1/16 → 1/19 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 1,300,000원 / 소정근로일 1,409,091원 | 숨김=예 · 재계산 달력일 1,300,000원 / 소정근로일 1,409,091원 | 통과 |
| 계산 후 근무일 해제 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → 1월 20일(화) 선택 해제 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 1,600,000원 / 소정근로일 1,476,190원 | 숨김=예 · 재계산 달력일 1,600,000원 / 소정근로일 1,476,190원 | 통과 |
| 계산 후 근무일 추가 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → 1월 17일(토) 선택 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 1,600,000원 / 소정근로일 1,617,391원 | 숨김=예 · 재계산 달력일 1,600,000원 / 소정근로일 1,617,391원 | 통과 |
| 계산 후 정산 유형 변경 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → 중도 입사 → 중도 퇴사, 마지막 재직일 1/16 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 1,600,000원 / 소정근로일 1,690,909원 | 숨김=예 · 재계산 달력일 1,600,000원 / 소정근로일 1,690,909원 | 통과 |
| 계산 후 [월~금으로 초기화] 클릭 → 결과 숨김, 재계산 시 새 값 | 사례 1 계산 → 17일(토) 추가 후 결과를 본 뒤 초기화 버튼 → [계산하기] | 수정 즉시 결과 숨김 · 재계산 달력일 1,600,000원 / 소정근로일 1,550,000원 | 숨김=예 · 재계산 달력일 1,600,000원 / 소정근로일 1,550,000원 | 통과 |
| 계산 직후 즉시 수정 시 지난 결과 알림 취소 | [계산하기] 직후(알림 예약 50ms 이내) 금액 수정 → 200ms 대기 | 결과 숨김, 스크린리더 알림 영역 비어 있음 | 결과 숨김=true · 알림 "" | 통과 |
| 차액 옆 큰 쪽 표시 / 같으면 같다고 표시 | 사례 1·2·4 결과의 차액 문구 | “달력일 기준이 더 큽니다” / “소정근로일 기준이 더 큽니다” / “두 방식의 예상액이 같습니다” | 사례 1·2·4 행 참조 | 통과 |

## 뒤로가기·새로고침 후 상태 (2차 검수에서 발견한 오류의 재검증)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 뒤로가기 후 정산월·달력·날짜 범위 일치 | 2026년 3월·입사일 3/16 계산 → 홈 링크 → 브라우저 뒤로가기 | 선택된 정산월과 달력 일수·날짜 선택 범위가 같은 달을 가리킴 | 정산월 2026년 12월 · 달력 31일 · 날짜 범위 시작 2026-12-01 | 통과 |
| 뒤로가기 후 다시 계산한 결과가 처음과 같음 | 위 상태에서 2026년 3월·3/16·3,100,000원 재입력 후 [계산하기] | 소정근로일 12일/22일 → 1,690,909원 (뒤로가기 전과 동일) | 처음 12일/22일 → 1,690,909원 · 뒤로가기 후 12일/22일 → 1,690,909원 | 통과 |
| 정산월과 달력이 어긋나면 화면 표시 시 자동 재동기화 | 이벤트 없이 정산월 값만 2026년 3월로 바꾼 뒤 pageshow 발생 | 달력이 2026년 3월(31일)로 다시 그려짐 | 달력 31일 (2026-3) | 통과 |
| 계산 후 새로고침 | 사례 1 계산 → 새로고침 | 입력·결과가 초기화되고 정산월과 달력이 일치 | 금액 "", 입사일 "", 결과 표시=false, 정산월 2026-12 / 달력 2026-12 | 통과 |

## 주소 직접 접속·새로고침과 링크

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| / 직접 접속 후 새로고침 | 새 탭에서 / 주소 입력 → 새로고침 | HTTP 200, 제목 “급여·세금·부동산 계산기 32종 \| 생활계산서”, 화면 제목 “생활에 필요한 계산을 한곳에서” | 200/200 · “급여·세금·부동산 계산기 32종 \| 생활계산서” · “생활에 필요한 계산을 한곳에서” | 통과 |
| /salary-proration 직접 접속 후 새로고침 | 새 탭에서 /salary-proration 주소 입력 → 새로고침 | HTTP 200, 제목 “월급 일할계산기 — 중도 입사·퇴사 급여 계산 \| 생활계산서”, 화면 제목 “월급 일할계산기” | 200/200 · “월급 일할계산기 — 중도 입사·퇴사 급여 계산 \| 생활계산서” · “월급 일할계산기” | 통과 |
| 끝 슬래시 주소 | /salary-proration/ 접속 | 계산기가 열리고, 슬래시 없는 주소로 이동하거나 canonical 이 슬래시 없는 주소를 가리킴 | /salary-proration (200) · canonical https://xn--989a2xnd520fn5f.site/salary-proration | 통과 |
| 없는 주소 | /salary-proration-x 접속 | 404 안내 페이지와 홈 링크 | 404 · 페이지를 찾을 수 없습니다 | 통과 |
| 홈 → 계산기 이동 | 홈에서 “월급 일할계산기” 카드 클릭 | 이용 가능 카드 32개(32종 중), /salary-proration 으로 이동 | 카드 32개 → /salary-proration “월급 일할계산기 — 중도 입사·퇴사 급여 계산 \| 생활계산서” | 통과 |
| 계산기 → 홈 이동 | 계산기 상단 “← 홈” 버튼 클릭 | / 로 이동 | / “급여·세금·부동산 계산기 32종 \| 생활계산서” | 통과 |
| 계산기 → 홈 이동(브랜드) | 상단 “생활계산서” 로고 클릭 | / 로 이동 | / | 통과 |

## 안내 문구·FAQ·공식 출처

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 결과 아래 안내·면책 문구 | 사례 1 계산 후 결과표 아래 확인 | 지정 문구 2개가 결과표 아래에 원문 그대로 표시 | 결과표 아래=예 · 문구 일치=예 | 통과 |
| FAQ 3건 | 계산기 하단 “자주 묻는 질문” | 퇴사일 / 토요일·공휴일 / 실제 지급액 질문 3건 | 퇴사일에는 어떤 날짜를 입력하나요? / 토요일이나 공휴일은 어떻게 처리하나요? / 어느 쪽이 실제 지급액인가요? | 통과 |
| 공식 자료 확인일 · “법정 의무 산식” 미사용 | “적용 기준과 공식 출처” 확인 | “공식 자료 확인일: 2026년 11월 21일” 표시, “법정” 표현 없음 | 확인일 표시 · 법정 표현 없음 | 통과 |
| 공식 출처 링크: 근로기준법 제43조 (임금 지급) | 링크 클릭 | 새 창에서 https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161983 열림 | 새 창(_blank noopener noreferrer) “국가법령정보센터 \| 조문정보” | 통과 |
| 공식 출처 링크: 근로기준법 제48조 (임금대장 및 임금명세서) | 링크 클릭 | 새 창에서 https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029728419 열림 | 새 창 주소는 일치하나 외부 사이트 응답을 받지 못함(네트워크 제한) | 미확인 |
| 조문 내용과 안내 문구의 대응 | 조문 본문 열람 | 제43조·제48조 본문이 안내 문구의 근거로 적절함 | 법령 해석 판단이 필요해 자동 검수 대상이 아님 — 담당자 확인 필요 | 미확인 |

## 키보드 조작과 접근성

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| Tab 키로 모든 컨트롤 도달 | 페이지 처음부터 Tab 반복 | home-link → salary → year → month → [type] → start-date → reset-weekdays → clear-workdays → workday-1 → workday-30 → submit | skip-link → brand →  → nav-cat →  → side-other-link cat-tax → side-other-link cat-realty → home-link →  → salary → salary-helper-toggle → year → month → [type] → start-date → reset-weekdays → clear-workdays → workday-1 → workday-30 → submit | 통과 |
| 현재 선택된 요소 표시(포커스 테두리) | 각 컨트롤에 Tab으로 이동 | 포커스된 요소에 3px 테두리 표시 | 금액 입력 solid 3px, 연도 선택 solid 3px, 정산 유형 solid 3px, 입사일 solid 3px, 초기화 버튼 solid 3px, 근무일(5일) solid 3px, 계산하기 solid 3px | 통과 |
| 키보드만으로 입력·근무일 선택·계산 | Tab 이동 → 금액 입력 → 연도 2026·월 1월(Home) → 유형 화살표 → 날짜 입력 → 17일에서 Space → [계산하기]에서 Enter | 사례 3과 같은 결과 (100,000원 / 134,783원) | 달력일 1일/31일 → 100,000원 · 소정근로일 1일/23일 → 134,783원 · 차액 34,783원 · 소정근로일 기준이 더 큽니다 | 통과 |
| 결과 갱신 시 스크린리더 알림 | 계산 후 알림 영역 확인 | role=status, aria-live=polite 영역에 결과 요약 | status/polite: 계산 결과: 달력일 기준 100,000원, 소정근로일 기준 134,783원. 차액 34,783원 · 소정근로일 기준이 더 큽니다. | 통과 |
| 모든 입력에 레이블 연결 | 폼의 input·select 전수 확인 | 레이블 없는 입력 0개 | 0개  | 통과 |
| 실제 스크린리더 낭독 | VoiceOver·TalkBack·NVDA로 결과 낭독 확인 | 결과 요약이 한 번 낭독됨 | 이 환경에 스크린리더가 없어 ARIA 속성까지만 확인 | 미확인 |

## 화면 배치 (모바일 360px·데스크톱 1280px)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 모바일 360px 홈 | 모바일 360px 화면으로 / 열기 | 가로 스크롤·잘림·겹침 없음 | 가로 넘침 0px · 잘림 0 · 겹침 0 | 통과 |
| 모바일 360px 계산기 입력 화면 | 모바일 360px 화면, 같은 달 입·퇴사 선택(날짜칸 2개 표시) | 가로 스크롤·잘림·겹침 없음, 날짜 입력칸(선택 버튼 포함)이 화면 안, 날짜 칸 높이 ≥ 44px | 가로 넘침 0px · 잘림 0 · 겹침 0 · 날짜칸 화면 안=true · 날짜 칸 최소 높이 44px | 통과 |
| 모바일 360px 결과표 | 모바일 360px 화면에서 사례 2 계산 | 비교표·차액이 잘리거나 겹치지 않음 | 가로 넘침 0px · 잘림 0  · 겹침 0 | 통과 |
| 모바일 360px 결과표(안내 문구 줄바꿈) | 360px에서 사례 5 계산 | 긴 안내 문구가 칸 안에서 줄바꿈되고 넘치지 않음 | 가로 넘침 0px · 잘림 0 | 통과 |
| 데스크톱 1280px 홈 | 데스크톱 1280px 화면으로 / 열기 | 가로 스크롤·잘림·겹침 없음 | 가로 넘침 0px · 잘림 0 · 겹침 0 | 통과 |
| 데스크톱 1280px 계산기 입력 화면 | 데스크톱 1280px 화면, 같은 달 입·퇴사 선택(날짜칸 2개 표시) | 가로 스크롤·잘림·겹침 없음, 날짜 입력칸(선택 버튼 포함)이 화면 안, 날짜 칸 높이 ≥ 44px | 가로 넘침 0px · 잘림 0 · 겹침 0 · 날짜칸 화면 안=true · 날짜 칸 최소 높이 44px | 통과 |
| 데스크톱 1280px 결과표 | 데스크톱 1280px 화면에서 사례 2 계산 | 비교표·차액이 잘리거나 겹치지 않음 | 가로 넘침 0px · 잘림 0  · 겹침 0 | 통과 |
| iOS Safari·Android 실기기 | 실제 휴대폰에서 날짜 선택기·숫자 키패드 확인 | 네이티브 날짜 선택기와 숫자 키패드 정상 표시 | 이 환경에는 Chromium만 있어 Safari(WebKit)·Firefox·실기기 확인 불가 — 360px 화면은 Chromium 모바일 에뮬레이션으로 확인 | 미확인 |

## 주휴수당 계산기 — 검증 사례 (명세 7장, 브라우저 직접 입력)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 사례 1: 주 평균 14시간 59분 | 재직 시작 2026-07-06(월), 재직 중, 시급 10,320원 · 1주 월·수 8:00 / 2주 화·목 7:00 / 3주 월·수·금 5:00 / 4주 화·목 7:28 · 모두 출근 | 1~4주차 모두 지급 대상 아님 · 평균 기간 7/6~8/2(1~4주차) · 적용 시간 평균 14시간 59분 · 이유 “15시간 미만” | 1주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 14시간 59분 (이 주 16시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 14시간 59분으로 15시간 미만입니다. 이 주만 보면 16시간 0분이지만, 주 15시간 기준은 평균으로 판단합니다. · — / 2주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 14시간 59분 (이 주 14시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 14시간 59분으로 15시간 미만입니다. · — / 3주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 14시간 59분 (이 주 15시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 14시간 59분으로 15시간 미만입니다. 이 주만 보면 15시간 0분이지만, 주 15시간 기준은 평균으로 판단합니다. · — / 4주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 14시간 59분 (이 주 14시간 56분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 14시간 59분으로 15시간 미만입니다. · — | 통과 |
| 사례 2: 주 평균 정확히 15시간 | 매주 월·수·금 5:00 (4주) · 모두 출근 · 시급 10,320원 | 1~4주차 지급 대상 · 평균 15시간 0분 · 주당 30,960원(1일 3시간 0분 × 10,320원) | 1주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 15시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 2주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 15시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 3주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 15시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 4주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 15시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 | 통과 |
| 사례 3: 주별 시간은 다르지만 평균 15시간 | 1주 화·목 6:00 / 2주 월·수·금 6:00 / 3주 화·목 5:15 / 4주 월·수·금 6:30 · 모두 출근 | 1~4주차 지급 대상 · 평균 15시간 0분(이 주 12:00·18:00·10:30·19:30) · 주당 30,960원 | 1주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 12시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 2일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 2주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 18시간 0분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 3주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 10시간 30분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 2일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 / 4주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 15시간 0분 (이 주 19시간 30분) · 평균 15시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 30,960원 1일 소정근로시간 3시간 0분 × 시급 10,320원 | 통과 |
| 사례 4: 시간 충족·소정근로일 결근 | 매주 월·수·금 6:00 · 2주차 7/15(수) ‘결근’, 나머지 출근 | 2주차만 지급 대상 아님(7/15 결근) · 1·3·4주차 지급 대상 37,152원 · 평균 18시간 0분 | 1주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 18시간 0분 (이 주 18시간 0분) · 평균 18시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 37,152원 1일 소정근로시간 3시간 36분 × 시급 10,320원 / 2주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 18시간 0분 (이 주 18시간 0분) · 소정근로일인 7월 15일(수)에 결근해 개근 요건을 충족하지 않습니다. · — / 3주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 18시간 0분 (이 주 18시간 0분) · 평균 18시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 37,152원 1일 소정근로시간 3시간 36분 × 시급 10,320원 / 4주차 지급 대상 · 7/6(월)~8/2(일) · 1~4주차 · 평균 18시간 0분 (이 주 18시간 0분) · 평균 18시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 37,152원 1일 소정근로시간 3시간 36분 × 시급 10,320원 | 통과 |
| 사례 5A: 실제 근로기간 4주 미만 (7/22 퇴사) | 퇴사함, 마지막 재직일 2026-07-22(수) · 1·2주 월·수·금 6:00, 3주 7/20(월)·7/22(수) 6:00 · 모두 출근 | 1·2주차 지급 대상(평균 기간 재직 17일 전체, 평균 19시간 45분, 예상액은 별도 확인 필요로 보류) · 3주차 지급 대상 아님(7일째 전 퇴사) | 1주차 지급 대상 · 7/6(월)~7/22(수) · 재직 17일 전체 · 평균 19시간 45분 (이 주 18시간 0분) · 평균 19시간 45분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 재직 기간이 4주 미만일 때 1일 소정근로시간 산정 기준(쟁점 D)이 확정되지 않아 예상액을 표시하지 않습니다. 별도 확인 필요. / 2주차 지급 대상 · 7/6(월)~7/22(수) · 재직 17일 전체 · 평균 19시간 45분 (이 주 18시간 0분) · 평균 19시간 45분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. · 재직 기간이 4주 미만일 때 1일 소정근로시간 산정 기준(쟁점 D)이 확정되지 않아 예상액을 표시하지 않습니다. 별도 확인 필요. / 3주차 지급 대상 아님 · — · 이 주 12시간 0분 · 7월 22일(수)까지 재직해 이 주의 7일째(7월 26일(일))까지 근로관계가 이어지지 않았습니다. · — | 통과 |
| 사례 5B: 입력 자료 일부 누락 (3주차 근무표 비어 있음) | 재직 중 · 1·2·4주 월·수·금 6:00 입력, 3주차는 아무것도 입력하지 않음 | 1~4주차 모두 정보 부족 · 이유 “3주차 7/20~7/26 근무표가 비어 있습니다” · 추가 입력 목록에 3주차 표시 | 1주차 정보 부족 · — · 이 주 18시간 0분 · 평균 기간에 필요한 3주차 7/20(월)~7/26(일) 근무표가 비어 있습니다. 근무가 없었다면 '이 주는 근무 없음'을 선택하세요. · — / 2주차 정보 부족 · — · 이 주 18시간 0분 · 평균 기간에 필요한 3주차 7/20(월)~7/26(일) 근무표가 비어 있습니다. 근무가 없었다면 '이 주는 근무 없음'을 선택하세요. · — / 3주차 정보 부족 · — · 이 주 0시간 0분 · 평균 기간에 필요한 3주차 7/20(월)~7/26(일) 근무표가 비어 있습니다. 근무가 없었다면 '이 주는 근무 없음'을 선택하세요. · — / 4주차 정보 부족 · — · 이 주 18시간 0분 · 평균 기간에 필요한 3주차 7/20(월)~7/26(일) 근무표가 비어 있습니다. 근무가 없었다면 '이 주는 근무 없음'을 선택하세요. · — | 통과 |
| 사례 5B-1: 3주차를 ‘이 주는 근무 없음’으로 확정 | 사례 5B 입력 + 3주차 [이 주는 근무 없음] | 1~4주차 지급 대상 아님 · 평균 13시간 30분 (빈칸과 0시간을 구별) | 1주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 13시간 30분 (이 주 18시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 13시간 30분으로 15시간 미만입니다. 이 주만 보면 18시간 0분이지만, 주 15시간 기준은 평균으로 판단합니다. · — / 2주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 13시간 30분 (이 주 18시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 13시간 30분으로 15시간 미만입니다. 이 주만 보면 18시간 0분이지만, 주 15시간 기준은 평균으로 판단합니다. · — / 3주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 13시간 30분 (이 주 0시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 13시간 30분으로 15시간 미만입니다. · — / 4주차 지급 대상 아님 · 7/6(월)~8/2(일) · 1~4주차 · 평균 13시간 30분 (이 주 18시간 0분) · 평균 기간(7/6(월)~8/2(일))의 1주 평균 소정근로시간이 13시간 30분으로 15시간 미만입니다. 이 주만 보면 18시간 0분이지만, 주 15시간 기준은 평균으로 판단합니다. · — | 통과 |

## 주휴수당 계산기 — 입력·화면 동작

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 입력 변경 시 결과 숨김 → 재판정 | 사례 4 판정 → 7/15 출근 여부를 ‘휴가·휴업’으로 변경 → [판정하기] | 변경 즉시 결과 숨김, 재판정 시 2주차 지급 대상(휴가는 결근 아님) | 숨김=true · 2주차 지급 대상 · 평균 18시간 0분(15시간 이상)이고 소정근로일 3일을 모두 출근했습니다. 휴가·휴업 1일은 결근으로 보지 않습니다. | 통과 |
| 잘못된 시간 입력 → 해당 칸 옆 오류 | 7/6 근무시간 25시간 입력 후 [판정하기] | 7/6 아래 “시간은 0~24 사이로 입력하세요.”, 포커스 이동, 결과 미표시 | 시간은 0~24 사이로 입력하세요. · aria-invalid=true · 포커스=h-2026-07-06 | 통과 |
| 잘못된 분 입력 | 7/6 3시간 75분 입력 | “분은 0~59 사이로 입력하세요.” | 분은 0~59 사이로 입력하세요. | 통과 |
| 재직 시작일 누락 | 아무것도 입력하지 않고 [판정하기] | 재직 시작일 아래 “재직 시작일을 입력하세요.” | 재직 시작일을 입력하세요. | 통과 |
| 마지막 재직일이 재직 시작일보다 빠름 · 소수 시급 | 재직 시작 7/10, 마지막 재직일 7/9, 시급 10.5 → [판정하기] | 각 입력 아래 오류 표시 | 마지막 재직일은 재직 시작일과 같거나 그 이후여야 합니다. / 시급은 원 단위 정수로 입력하세요. | 통과 |
| 명시한 0시간과 빈칸 구별 | 사례 5B에서 3주차 7/20에 0시간 0분만 입력 | 3주차는 ‘입력됨’(근무 없음)으로 보고 평균 13시간 30분으로 판정(정보 부족 아님) | 지급 대상 아님 · 평균 13시간 30분 (이 주 18시간 0분) · 3주차 탭 “3주차 7/20(월)~ 입력됨” | 통과 |
| 주의 시작 요일과 주별 날짜 범위 표시 | 재직 시작일 2026-07-08(수) 입력 | “1주 = 수요일~화요일”, 1주차 7/8(수)~7/14(화) | 1주 = 수요일~화요일 (재직 시작일 7월 8일(수) 기준) · 1주차 · 7/8(수)~7/14(화) | 통과 |
| 소정근로시간 입력 안내 | 주별 근무표 위 안내문 | 실제 근로시간이 아닌 미리 정한 근무시간(소정근로시간)을 입력하라는 안내 | 입력하는 시간은 ‘미리 정한 근무시간(소정근로시간)’입니다. 실제로 더 일하거나 일찍 끝난 시간이 아닙니다. | 통과 |
| 월급제: 판정은 하되 예상액은 별도 확인 필요 | 사례 2 입력 + 근무 형태 ‘월급제’ | 지급 대상, 예상액 대신 “별도 확인 필요” 안내 | 지급 대상 · 월급제는 월급에 주휴수당이 포함되는지 계약을 확인해야 해 예상액을 표시하지 않습니다. 별도 확인 필요. · 상단 안내 true | 통과 |
| 일용직·감시단속적 근로: 별도 확인 필요 | 근무 형태 ‘일 단위 계약(일용직)’으로 판정 | 판정표 대신 “별도 확인 필요” 안내 | 일 단위 계약(일용직)은(는) 주휴수당 판정 기준이 달라 이 계산기의 출시 범위에 포함되지 않습니다. 별도 확인 필요: 근로계약서와 관할 고용노동관서(1350)에서 확인하세요. | 통과 |
| 결과표 하단 면책 문구 | 사례 2 판정 후 결과표 아래 확인 | “본 계산 결과는 단순 모의 계산이며, 법적 효력을 갖는 증빙자료가 아닙니다.” | 본 계산 결과는 단순 모의 계산이며, 법적 효력을 갖는 증빙자료가 아닙니다. | 통과 |
| 적용한 공식 근거와 확인일 | 결과 아래 “적용한 판정 규칙과 공식 근거 보기” 펼침 | 적용 규칙(S9·예상액)과 근로기준법 제18조제3항·시행령 별표 2 링크, 확인일 2026년 11월 21일 | 이번 판정에 적용한 규칙 S9 지급 요건 충족 — 근로기준법 제18조제3항, 근로기준법 제55조제1항, 근로기준법 시행령 제30조제1항, 근로기준법 시행령 별표 1 AMOUNT 예상액 = 1일 소정근로시간 × 시급 — 근로기준법 시행령 별표 2, 고용노동부 빠른인터넷상담 (2024.1.… | 통과 |
| 키보드만으로 입력·출근 선택·판정 | Tab 이동 → 재직 시작일·시급 입력 → 주마다 근무시간 입력, 출근 여부 Space, [다음 주] Enter → [판정하기] Enter | 사례 2와 같은 결과(4주 지급 대상) | 지급 대상, 지급 대상, 지급 대상, 지급 대상 | 통과 |
| 포커스 표시(주차 탭·출근 여부) | 주차 탭과 출근 여부 선택지로 키보드 이동 | 포커스된 요소에 테두리 표시 | 탭 solid 3px · 출근 여부  solid 3px | 통과 |

## 주휴수당 계산기 — 미확정 조건과 자료 누락 표시

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 자료 누락 시 확정 판정·예상액 미표시 | 사례 5B(3주차 근무표 누락) 판정 | 모든 주 ‘정보 부족’, 예상액 칸에 금액 없음, 합계 미표시 | 상태 정보 부족, 정보 부족, 정보 부족, 정보 부족 · 금액 표시 0건 · 요약 “지급 대상 0주 · 지급 대상 아님 0주 · 정보 부족 4주” | 통과 |
| 출근 여부 누락 주는 정보 부족·예상액 미표시 | 사례 2에서 7/17(금) 출근 여부 미선택 | 2주차 ‘정보 부족’(7/17 출근 여부 요청), 예상액 없음, 나머지 지급 대상 | 1주차 지급 대상 30,960원 / 2주차 정보 부족 금액 없음 / 3주차 지급 대상 30,960원 / 4주차 지급 대상 30,960원 | 통과 |
| 미확정 조건(어느 4주 평균) → 별도 확인 필요 | 1~4주 주 16시간, 5~8주 주 12시간(월·수), 8주 판정 | 5주차만 ‘정보 부족’ + “별도 확인 필요”(2~5주차 평균 15시간 / 5~8주차 평균 12시간), 금액 없음 · 6·7주차는 두 기간 모두 15시간 미만이라 지급 대상 아님 · 4주차 지급 대상 · 8주차 지급 대상 아님 | 5주차 정보 부족(별도 확인 필요 표시) · 6주차 지급 대상 아님 · 7주차 지급 대상 아님 · 4주차 지급 대상 · 8주차 지급 대상 아님 | 통과 |
| 미확정 조건(4주 미만 예상액) → 별도 확인 필요 | 사례 5A(재직 17일) 판정 | 1·2주차 지급 대상이지만 예상액 대신 “별도 확인 필요” | 지급 대상 · 재직 기간이 4주 미만일 때 1일 소정근로시간 산정 기준(쟁점 D)이 확정되지 않아 예상액 / 지급 대상 · 재직 기간이 4주 미만일 때 1일 소정근로시간 산정 기준(쟁점 D)이 확정되지 않아 예상액 | 통과 |
| 결과 행마다 적용 기간·적용 시간·판정 이유·공식 근거 | 사례 4 판정 후 각 행 확인 | 모든 행에 평균 기간, 적용 시간, 이유, “근거: … 근로기준법 …” | 1주차: 7/6(월)~8/2(일) \| 평균 18시간 0분 \| 근거 있음 / 2주차: 7/6(월)~8/2(일) \| 평균 18시간 0분 \| 근거 있음 / 3주차: 7/6(월)~8/2(일) \| 평균 18시간 0분 \| 근거 있음 / 4주차: 7/6(월)~8/2(일) \| 평균 18시간 0분 \| 근거 있음 | 통과 |

## 주휴수당 계산기 — 주소·링크·화면

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| /weekly-holiday-pay 직접 접속 후 새로고침 | 새 탭에서 주소 입력 → 새로고침 | HTTP 200, 제목 “주휴수당 계산기 — 주 15시간·변동 근무 판독 \| 생활계산서”, 화면 제목 “주휴수당 계산기” | 200/200 · “주휴수당 계산기 — 주 15시간·변동 근무 판독 \| 생활계산서” · “주휴수당 계산기” | 통과 |
| /weekly-holiday-pay/ 끝 슬래시 주소 | 끝 슬래시 주소 접속 | 계산기가 열리고, 슬래시 없는 주소로 이동하거나 canonical 이 슬래시 없는 주소를 가리킴 | /weekly-holiday-pay (200) · canonical https://xn--989a2xnd520fn5f.site/weekly-holiday-pay | 통과 |
| 홈 ↔ 주휴수당 계산기 이동 | 홈 “주휴수당 계산기” 카드 클릭 → “← 홈” 버튼 클릭 | 계산기로 이동 후 홈으로 복귀 | 계산기 열림 → 급여·세금·부동산 계산기 32종 \| 생활계산서 | 통과 |
| 모바일 360px 주휴수당 계산기 | 모바일 360px에서 사례 4 입력·판정 | 가로 스크롤 없음, 입력칸·버튼·판정표가 화면 안, 4주 탭이 스크롤 없이 보임 | 입력 화면 넘침 0px, 화면 밖 요소 0개 , 4주 탭 한 화면=true · 결과 화면 넘침 0px | 통과 |
| 데스크톱 1280px 주휴수당 계산기 | 데스크톱 1280px에서 사례 4 입력·판정 | 가로 스크롤 없음, 입력칸·버튼·판정표가 화면 안, 4주 탭이 스크롤 없이 보임 | 입력 화면 넘침 0px, 화면 밖 요소 0개 , 4주 탭 한 화면=true · 결과 화면 넘침 0px | 통과 |

## 적용 기준 및 공식 출처 — 접이식 영역 (두 계산기)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 월급 일할계산기: 제목·기본 접힘·새로고침 후 접힘 | /salary-proration 첫 접속 → 펼침 → 새로고침 | 제목 “계산 방법 · 실제 예제 · 공식출처”, 첫 접속 접힘, 새로고침 후 다시 접힘, 접힌 상태에서 확인일·링크 숨김 | 제목 “계산 방법 · 실제 예제 · 공식출처” · 첫 접속 접힘(링크 0개 보임) · 펼친 뒤 열림 · 새로고침 후 접힘 | 통과 |
| 월급 일할계산기: 제목줄 전체 클릭·화살표 방향 | 제목줄 오른쪽 끝(글자 밖)을 클릭 → 다시 클릭 | 열림 ↔ 접힘, 제목 오른쪽 화살표: 접힘 아래(45°) → 펼침 위(−135°) | 1회 열림(화살표 -135) · 2회 접힘(화살표 45) | 통과 |
| 월급 일할계산기: 키보드 Enter·Space | Tab으로 제목줄 포커스 → Enter → Enter → Space → Space | 열림 → 접힘 → 열림 → 접힘, 포커스 테두리 표시 | 열림 → 접힘 → 열림 → 접힘 · 포커스 테두리 solid | 통과 |
| 월급 일할계산기: 펼친 상태에서 공식 링크 열기 | 펼친 뒤 첫 번째 공식 출처 링크 클릭 | 새 창에서 https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161983 열림 | https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161983 “국가법령정보센터 \| 조문정보” | 통과 |
| 월급 일할계산기: 다시 계산해도 열림 유지·결과는 영역 밖 | 영역 펼침 → 계산 → 입력 수정(결과 숨김) → 다시 계산 | 두 번의 계산 뒤에도 열림 유지, 산식/판정 이유·면책 문구는 접이식 영역 밖에 보임 | 1차 계산 후 열림 · 수정 시 결과 숨김=true · 재계산 후 열림 · 결과·면책 문구 영역 밖=true · 결과 산식/근거 표시=true | 통과 |
| 월급 일할계산기: 영역을 접어도 결과는 그대로 | 결과 표시 상태에서 영역 접기 | 결과표(산식·판정 이유)와 면책 문구가 계속 보임 | 결과 보임=true | 통과 |
| 주휴수당 계산기: 제목·기본 접힘·새로고침 후 접힘 | /weekly-holiday-pay 첫 접속 → 펼침 → 새로고침 | 제목 “계산 방법 · 실제 예제 · 공식출처”, 첫 접속 접힘, 새로고침 후 다시 접힘, 접힌 상태에서 확인일·링크 숨김 | 제목 “계산 방법 · 실제 예제 · 공식출처” · 첫 접속 접힘(링크 0개 보임) · 펼친 뒤 열림 · 새로고침 후 접힘 | 통과 |
| 주휴수당 계산기: 제목줄 전체 클릭·화살표 방향 | 제목줄 오른쪽 끝(글자 밖)을 클릭 → 다시 클릭 | 열림 ↔ 접힘, 제목 오른쪽 화살표: 접힘 아래(45°) → 펼침 위(−135°) | 1회 열림(화살표 -135) · 2회 접힘(화살표 45) | 통과 |
| 주휴수당 계산기: 키보드 Enter·Space | Tab으로 제목줄 포커스 → Enter → Enter → Space → Space | 열림 → 접힘 → 열림 → 접힘, 포커스 테두리 표시 | 열림 → 접힘 → 열림 → 접힘 · 포커스 테두리 solid | 통과 |
| 주휴수당 계산기: 펼친 상태에서 공식 링크 열기 | 펼친 뒤 첫 번째 공식 출처 링크 클릭 | 새 창에서 https://www.law.go.kr/법령/근로기준법/제2조 열림 | https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%EA%B7%BC%EB%A1%9C%EA%B8%B0%EC%A4%80%EB%B2%95/%EC%A0%9C2%EC%A1%B0 “근로기준법 > 법령 > 본문 \| 국가법령정보센터” | 통과 |
| 주휴수당 계산기: 다시 계산해도 열림 유지·결과는 영역 밖 | 영역 펼침 → 계산 → 입력 수정(결과 숨김) → 다시 계산 | 두 번의 계산 뒤에도 열림 유지, 산식/판정 이유·면책 문구는 접이식 영역 밖에 보임 | 1차 계산 후 열림 · 수정 시 결과 숨김=true · 재계산 후 열림 · 결과·면책 문구 영역 밖=true · 결과 산식/근거 표시=true | 통과 |
| 주휴수당 계산기: 영역을 접어도 결과는 그대로 | 결과 표시 상태에서 영역 접기 | 결과표(산식·판정 이유)와 면책 문구가 계속 보임 | 결과 보임=true | 통과 |
| 주휴수당 계산기: 이번 판정의 적용 규칙 | 판정 후 영역 펼침 → 입력 수정 | 영역 안에 “이번 판정에 적용한 규칙” 표시, 수정하면 그 목록만 숨기고 영역은 열린 채 유지 | 표시=true(“이번 판정에 적용한 규칙”) · 수정 후 숨김=true · 영역 열림 | 통과 |
| 월급 일할계산기: 모바일 360px 터치 | 360px 터치 화면에서 제목줄 탭 → 다시 탭 | 열림 → 접힘, 제목줄 높이 ≥ 44px, 가로 스크롤 없음 | 열림(링크 2개) → 접힘 · 제목줄 56px · 넘침 0px | 통과 |
| 주휴수당 계산기: 모바일 360px 터치 | 360px 터치 화면에서 제목줄 탭 → 다시 탭 | 열림 → 접힘, 제목줄 높이 ≥ 44px, 가로 스크롤 없음 | 열림(링크 13개) → 접힘 · 제목줄 56px · 넘침 0px | 통과 |

## 급여·날짜 외부 전송 여부

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| 코드 점검: 전송·저장 API 미사용 | 화면·계산 JS에서 전송·저장 API 검색, HTML에서 외부 스크립트 검색, CSP connect-src·통계 코드 확인 | 전송·저장 API 0건, 외부 스크립트 태그 0건, CSP connect-src 는 Google 분석 주소만, 통계 코드는 운영 도메인에서만·입력값 미접근 | API 0건  · 외부 스크립트 0건 · connect-src https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com · 통계 코드 정상 | 통과 |
| 실행 중 요청: 다른 출처로 보낸 요청 | 위 모든 검수를 실행하는 동안 브라우저 요청 기록(공식 출처 새 창 제외) | 다른 출처 요청 0건 | 0건  | 통과 |
| 실행 중 콘솔 오류 | 위 모든 검수 중 브라우저 콘솔 기록 | 오류 0건 | 0건  | 통과 |

## 운영용 빌드 검색 설정 (SITE_URL=https://xn--989a2xnd520fn5f.site)

| 검수 항목 | 입력 또는 재현 방법 | 기대값 | 실제값 | 상태 |
|---|---|---|---|---|
| canonical: / | 운영 빌드 /의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/ · og:url https://xn--989a2xnd520fn5f.site/ · robots 없음 | 통과 |
| canonical: /salary-proration | 운영 빌드 /salary-proration의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/salary-proration, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/salary-proration · og:url https://xn--989a2xnd520fn5f.site/salary-proration · robots 없음 | 통과 |
| canonical: /weekly-holiday-pay | 운영 빌드 /weekly-holiday-pay의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/weekly-holiday-pay, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/weekly-holiday-pay · og:url https://xn--989a2xnd520fn5f.site/weekly-holiday-pay · robots 없음 | 통과 |
| canonical: /annual-salary-net | 운영 빌드 /annual-salary-net의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/annual-salary-net, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/annual-salary-net · og:url https://xn--989a2xnd520fn5f.site/annual-salary-net · robots 없음 | 통과 |
| canonical: /severance-pay | 운영 빌드 /severance-pay의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/severance-pay, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/severance-pay · og:url https://xn--989a2xnd520fn5f.site/severance-pay · robots 없음 | 통과 |
| canonical: /hourly-wage | 운영 빌드 /hourly-wage의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/hourly-wage, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/hourly-wage · og:url https://xn--989a2xnd520fn5f.site/hourly-wage · robots 없음 | 통과 |
| canonical: /social-insurance | 운영 빌드 /social-insurance의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/social-insurance, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/social-insurance · og:url https://xn--989a2xnd520fn5f.site/social-insurance · robots 없음 | 통과 |
| canonical: /vat | 운영 빌드 /vat의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/vat, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/vat · og:url https://xn--989a2xnd520fn5f.site/vat · robots 없음 | 통과 |
| canonical: /loan-interest | 운영 빌드 /loan-interest의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/loan-interest, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/loan-interest · og:url https://xn--989a2xnd520fn5f.site/loan-interest · robots 없음 | 통과 |
| canonical: /monthly-salary-net | 운영 빌드 /monthly-salary-net의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/monthly-salary-net, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/monthly-salary-net · og:url https://xn--989a2xnd520fn5f.site/monthly-salary-net · robots 없음 | 통과 |
| canonical: /unemployment-benefit | 운영 빌드 /unemployment-benefit의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/unemployment-benefit, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/unemployment-benefit · og:url https://xn--989a2xnd520fn5f.site/unemployment-benefit · robots 없음 | 통과 |
| canonical: /annual-leave-pay | 운영 빌드 /annual-leave-pay의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/annual-leave-pay, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/annual-leave-pay · og:url https://xn--989a2xnd520fn5f.site/annual-leave-pay · robots 없음 | 통과 |
| canonical: /overtime-pay | 운영 빌드 /overtime-pay의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/overtime-pay, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/overtime-pay · og:url https://xn--989a2xnd520fn5f.site/overtime-pay · robots 없음 | 통과 |
| canonical: /parental-leave-pay | 운영 빌드 /parental-leave-pay의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/parental-leave-pay, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/parental-leave-pay · og:url https://xn--989a2xnd520fn5f.site/parental-leave-pay · robots 없음 | 통과 |
| canonical: /comprehensive-income-tax | 운영 빌드 /comprehensive-income-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/comprehensive-income-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/comprehensive-income-tax · og:url https://xn--989a2xnd520fn5f.site/comprehensive-income-tax · robots 없음 | 통과 |
| canonical: /year-end-tax | 운영 빌드 /year-end-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/year-end-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/year-end-tax · og:url https://xn--989a2xnd520fn5f.site/year-end-tax · robots 없음 | 통과 |
| canonical: /freelancer-tax | 운영 빌드 /freelancer-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/freelancer-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/freelancer-tax · og:url https://xn--989a2xnd520fn5f.site/freelancer-tax · robots 없음 | 통과 |
| canonical: /income-tax | 운영 빌드 /income-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/income-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/income-tax · og:url https://xn--989a2xnd520fn5f.site/income-tax · robots 없음 | 통과 |
| canonical: /health-insurance | 운영 빌드 /health-insurance의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/health-insurance, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/health-insurance · og:url https://xn--989a2xnd520fn5f.site/health-insurance · robots 없음 | 통과 |
| canonical: /national-pension | 운영 빌드 /national-pension의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/national-pension, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/national-pension · og:url https://xn--989a2xnd520fn5f.site/national-pension · robots 없음 | 통과 |
| canonical: /pension-benefit | 운영 빌드 /pension-benefit의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/pension-benefit, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/pension-benefit · og:url https://xn--989a2xnd520fn5f.site/pension-benefit · robots 없음 | 통과 |
| canonical: /basic-pension | 운영 빌드 /basic-pension의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/basic-pension, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/basic-pension · og:url https://xn--989a2xnd520fn5f.site/basic-pension · robots 없음 | 통과 |
| canonical: /gift-tax | 운영 빌드 /gift-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/gift-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/gift-tax · og:url https://xn--989a2xnd520fn5f.site/gift-tax · robots 없음 | 통과 |
| canonical: /inheritance-tax | 운영 빌드 /inheritance-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/inheritance-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/inheritance-tax · og:url https://xn--989a2xnd520fn5f.site/inheritance-tax · robots 없음 | 통과 |
| canonical: /acquisition-tax | 운영 빌드 /acquisition-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/acquisition-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/acquisition-tax · og:url https://xn--989a2xnd520fn5f.site/acquisition-tax · robots 없음 | 통과 |
| canonical: /capital-gains-tax | 운영 빌드 /capital-gains-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/capital-gains-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/capital-gains-tax · og:url https://xn--989a2xnd520fn5f.site/capital-gains-tax · robots 없음 | 통과 |
| canonical: /brokerage-fee | 운영 빌드 /brokerage-fee의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/brokerage-fee, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/brokerage-fee · og:url https://xn--989a2xnd520fn5f.site/brokerage-fee · robots 없음 | 통과 |
| canonical: /rent-conversion | 운영 빌드 /rent-conversion의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/rent-conversion, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/rent-conversion · og:url https://xn--989a2xnd520fn5f.site/rent-conversion · robots 없음 | 통과 |
| canonical: /dsr-limit | 운영 빌드 /dsr-limit의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/dsr-limit, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/dsr-limit · og:url https://xn--989a2xnd520fn5f.site/dsr-limit · robots 없음 | 통과 |
| canonical: /property-tax | 운영 빌드 /property-tax의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/property-tax, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/property-tax · og:url https://xn--989a2xnd520fn5f.site/property-tax · robots 없음 | 통과 |
| canonical: /pyeong | 운영 빌드 /pyeong의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/pyeong, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/pyeong · og:url https://xn--989a2xnd520fn5f.site/pyeong · robots 없음 | 통과 |
| canonical: /subscription-points | 운영 빌드 /subscription-points의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/subscription-points, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/subscription-points · og:url https://xn--989a2xnd520fn5f.site/subscription-points · robots 없음 | 통과 |
| canonical: /jeonse-safety | 운영 빌드 /jeonse-safety의 link rel=canonical·og:url·meta robots 확인 | canonical·og:url = https://xn--989a2xnd520fn5f.site/jeonse-safety, noindex 없음 | canonical https://xn--989a2xnd520fn5f.site/jeonse-safety · og:url https://xn--989a2xnd520fn5f.site/jeonse-safety · robots 없음 | 통과 |
| sitemap.xml | /sitemap.xml 요청 | 200, <loc> 33개: https://xn--989a2xnd520fn5f.site/, https://xn--989a2xnd520fn5f.site/salary-proration, https://xn--989a2xnd520fn5f.site/weekly-holiday-pay, https://xn--989a2xnd520fn5f.site/annual-salary-net, https://xn--989a2xnd520fn5f.site/severance-pay, https://xn--989a2xnd520fn5f.site/hourly-wage, https://xn--989a2xnd520fn5f.site/social-insurance, https://xn--989a2xnd520fn5f.site/vat, https://xn--989a2xnd520fn5f.site/loan-interest, https://xn--989a2xnd520fn5f.site/monthly-salary-net, https://xn--989a2xnd520fn5f.site/unemployment-benefit, https://xn--989a2xnd520fn5f.site/annual-leave-pay, https://xn--989a2xnd520fn5f.site/overtime-pay, https://xn--989a2xnd520fn5f.site/parental-leave-pay, https://xn--989a2xnd520fn5f.site/comprehensive-income-tax, https://xn--989a2xnd520fn5f.site/year-end-tax, https://xn--989a2xnd520fn5f.site/freelancer-tax, https://xn--989a2xnd520fn5f.site/income-tax, https://xn--989a2xnd520fn5f.site/health-insurance, https://xn--989a2xnd520fn5f.site/national-pension, https://xn--989a2xnd520fn5f.site/pension-benefit, https://xn--989a2xnd520fn5f.site/basic-pension, https://xn--989a2xnd520fn5f.site/gift-tax, https://xn--989a2xnd520fn5f.site/inheritance-tax, https://xn--989a2xnd520fn5f.site/acquisition-tax, https://xn--989a2xnd520fn5f.site/capital-gains-tax, https://xn--989a2xnd520fn5f.site/brokerage-fee, https://xn--989a2xnd520fn5f.site/rent-conversion, https://xn--989a2xnd520fn5f.site/dsr-limit, https://xn--989a2xnd520fn5f.site/property-tax, https://xn--989a2xnd520fn5f.site/pyeong, https://xn--989a2xnd520fn5f.site/subscription-points, https://xn--989a2xnd520fn5f.site/jeonse-safety | 200 · https://xn--989a2xnd520fn5f.site/, https://xn--989a2xnd520fn5f.site/salary-proration, https://xn--989a2xnd520fn5f.site/weekly-holiday-pay, https://xn--989a2xnd520fn5f.site/annual-salary-net, https://xn--989a2xnd520fn5f.site/severance-pay, https://xn--989a2xnd520fn5f.site/hourly-wage, https://xn--989a2xnd520fn5f.site/social-insurance, https://xn--989a2xnd520fn5f.site/vat, https://xn--989a2xnd520fn5f.site/loan-interest, https://xn--989a2xnd520fn5f.site/monthly-salary-net, https://xn--989a2xnd520fn5f.site/unemployment-benefit, https://xn--989a2xnd520fn5f.site/annual-leave-pay, https://xn--989a2xnd520fn5f.site/overtime-pay, https://xn--989a2xnd520fn5f.site/parental-leave-pay, https://xn--989a2xnd520fn5f.site/comprehensive-income-tax, https://xn--989a2xnd520fn5f.site/year-end-tax, https://xn--989a2xnd520fn5f.site/freelancer-tax, https://xn--989a2xnd520fn5f.site/income-tax, https://xn--989a2xnd520fn5f.site/health-insurance, https://xn--989a2xnd520fn5f.site/national-pension, https://xn--989a2xnd520fn5f.site/pension-benefit, https://xn--989a2xnd520fn5f.site/basic-pension, https://xn--989a2xnd520fn5f.site/gift-tax, https://xn--989a2xnd520fn5f.site/inheritance-tax, https://xn--989a2xnd520fn5f.site/acquisition-tax, https://xn--989a2xnd520fn5f.site/capital-gains-tax, https://xn--989a2xnd520fn5f.site/brokerage-fee, https://xn--989a2xnd520fn5f.site/rent-conversion, https://xn--989a2xnd520fn5f.site/dsr-limit, https://xn--989a2xnd520fn5f.site/property-tax, https://xn--989a2xnd520fn5f.site/pyeong, https://xn--989a2xnd520fn5f.site/subscription-points, https://xn--989a2xnd520fn5f.site/jeonse-safety | 통과 |
| robots.txt | /robots.txt 요청 | Allow: / · Sitemap: https://xn--989a2xnd520fn5f.site/sitemap.xml | User-agent: * / Allow: / / User-agent: Yeti / Allow: / / User-agent: Googlebot / Allow: / / Sitemap: https://xn--989a2xnd520fn5f.site/sitemap.xml | 통과 |
| 없는 주소의 404 페이지는 검색 제외 | /no-such-page 요청 | 404, noindex | 404 · noindex 있음 | 통과 |
