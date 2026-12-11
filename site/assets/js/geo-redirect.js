/**
 * 홈(/)에서만 쓰는 나라 자동 안내.
 *  - 주소의 ?country=us|tw|jp|de|es|pt|fr|vn|id|th|in|kr 은 사용자가 직접 고른 것으로 보고 저장한다(hl_country).
 *  - 직접 고른 나라가 있으면 그대로 따른다: us → /us/, tw → /tw/, jp → /jp/, de → /de/, es → /es/, pt → /pt/, fr → /fr/, vn → /vn/, id → /id/, th → /th/, in → /in/, cn → /cn/, it → /it/, ru → /ru/, tr → /tr/, my → /my/, ph → /ph/, bd → /bd/, sa → /sa/, br → /br/, kr → 한국 홈 유지.
 *  - 고른 적이 없으면 브라우저 시간대가 미국이면 /us/, 대만이면 /tw/, 일본이면 /jp/, 독일이면 /de/, 스페인이면 /es/, 포르투갈이면 /pt/, 프랑스면 /fr/, 베트남이면 /vn/, 인도네시아면 /id/, 태국이면 /th/, 인도면 /in/, 중국이면 /cn/, 이탈리아면 /it/, 러시아면 /ru/, 튀르키예면 /tr/, 말레이시아면 /my/, 필리핀이면 /ph/, 방글라데시면 /bd/, 사우디아라비아면 /sa/, 브라질이면 /br/ 로 보낸다(자동 판단 결과는 저장하지 않는다).
 *  - 검색 로봇·미리보기 봇은 옮기지 않는다(한국 홈의 검색 노출 유지).
 * 모든 예외는 조용히 무시하고 한국 홈을 그대로 보여 준다.
 */
(function () {
  try {
    var KEY = 'hl_country';
    var q = new URLSearchParams(location.search).get('country');
    if (q === 'us' || q === 'tw' || q === 'jp' || q === 'de' || q === 'es' || q === 'pt' || q === 'fr' || q === 'vn' || q === 'id' || q === 'th' || q === 'in' || q === 'cn' || q === 'it' || q === 'ru' || q === 'tr' || q === 'my' || q === 'ph' || q === 'bd' || q === 'sa' || q === 'br' || q === 'kr') { try { localStorage.setItem(KEY, q); } catch (e) { /* 저장 불가 */ } }
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* 저장 불가 */ }
    if (q === 'kr' || saved === 'kr') return;
    if (q === 'us' || saved === 'us') { location.replace('/us'); return; }
    if (q === 'tw' || saved === 'tw') { location.replace('/tw'); return; }
    if (q === 'jp' || saved === 'jp') { location.replace('/jp'); return; }
    if (q === 'de' || saved === 'de') { location.replace('/de'); return; }
    if (q === 'es' || saved === 'es') { location.replace('/es'); return; }
    if (q === 'pt' || saved === 'pt') { location.replace('/pt'); return; }
    if (q === 'fr' || saved === 'fr') { location.replace('/fr'); return; }
    if (q === 'vn' || saved === 'vn') { location.replace('/vn'); return; }
    if (q === 'id' || saved === 'id') { location.replace('/id'); return; }
    if (q === 'th' || saved === 'th') { location.replace('/th'); return; }
    if (q === 'in' || saved === 'in') { location.replace('/in'); return; }
    if (q === 'cn' || saved === 'cn') { location.replace('/cn'); return; }
    if (q === 'it' || saved === 'it') { location.replace('/it'); return; }
    if (q === 'ru' || saved === 'ru') { location.replace('/ru'); return; }
    if (q === 'tr' || saved === 'tr') { location.replace('/tr'); return; }
    if (q === 'my' || saved === 'my') { location.replace('/my'); return; }
    if (q === 'ph' || saved === 'ph') { location.replace('/ph'); return; }
    if (q === 'bd' || saved === 'bd') { location.replace('/bd'); return; }
    if (q === 'sa' || saved === 'sa') { location.replace('/sa'); return; }
    if (q === 'br' || saved === 'br') { location.replace('/br'); return; }
    if (/bot|crawl|spider|slurp|yeti|preview|facebookexternalhit|lighthouse|headless/i.test(navigator.userAgent)) return;
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* 시간대 확인 불가 */ }
    var usZone = /^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Nome|Adak|Metlakatla|Yakutat|Menominee|Indiana\/[A-Za-z_]+|Kentucky\/[A-Za-z_]+|North_Dakota\/[A-Za-z_]+)$|^Pacific\/Honolulu$|^US\//.test(tz);
    var noTz = !tz && /^en-US$/i.test(navigator.language || '');
    if (usZone || noTz) { location.replace('/us'); return; }
    if (/^Asia\/(Taipei|Taiwan)$/.test(tz)) { location.replace('/tw'); return; }
    if (/^Asia\/Tokyo$|^Japan$/.test(tz)) { location.replace('/jp'); return; }
    if (/^Europe\/(Berlin|Busingen)$/.test(tz)) { location.replace('/de'); return; }
    if (/^Europe\/Madrid$|^Africa\/Ceuta$|^Atlantic\/Canary$/.test(tz)) { location.replace('/es'); return; }
    if (/^Europe\/Lisbon$|^Atlantic\/(Madeira|Azores)$/.test(tz)) { location.replace('/pt'); return; }
    if (/^Europe\/Paris$/.test(tz)) { location.replace('/fr'); return; }
    if (/^Asia\/(Ho_Chi_Minh|Saigon)$/.test(tz)) { location.replace('/vn'); return; }
    if (/^Asia\/(Jakarta|Pontianak|Makassar|Jayapura)$/.test(tz)) { location.replace('/id'); return; }
    if (/^Asia\/Bangkok$/.test(tz)) { location.replace('/th'); return; }
    if (/^Asia\/(Kolkata|Calcutta)$/.test(tz)) { location.replace('/in'); return; }
    if (/^Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar)$/.test(tz)) { location.replace('/cn'); return; }
    if (/^Europe\/Rome$/.test(tz)) { location.replace('/it'); return; }
    if (/^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Kirov|Astrakhan|Saratov|Ulyanovsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/.test(tz)) { location.replace('/ru'); return; }
    if (/^(Europe|Asia)\/Istanbul$/.test(tz)) { location.replace('/tr'); return; }
    if (/^Asia\/(Kuala_Lumpur|Kuching)$/.test(tz)) { location.replace('/my'); return; }
    if (/^Asia\/Manila$/.test(tz)) { location.replace('/ph'); return; }
    if (/^Asia\/Dhaka$/.test(tz)) { location.replace('/bd'); return; }
    if (/^Asia\/Riyadh$/.test(tz)) { location.replace('/sa'); return; }
    if (/^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Araguaina|Maceio|Noronha|Boa_Vista|Santarem|Eirunepe)$/.test(tz)) location.replace('/br');
  } catch (e) { /* 한국 홈 유지 */ }
})();
