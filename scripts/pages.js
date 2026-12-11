/**
 * 사이트 페이지 목록. 새 계산기를 추가하면 여기에 등록한다 (canonical·사이트맵 생성에 사용).
 * public: 공개 검수(운영 빌드 검수, docs/test-report-production.md)를 통과한 페이지만 true.
 *         false 인 페이지는 사이트맵에서 빠지고 noindex 를 유지한다.
 */
export const PAGES = [
  { path: '/', file: 'index.html', priority: '1.0', public: true },
  { path: '/salary-proration', file: 'salary-proration/index.html', priority: '0.9', public: true },
  { path: '/weekly-holiday-pay', file: 'weekly-holiday-pay/index.html', priority: '0.9', public: true },
  { path: '/annual-salary-net', file: 'annual-salary-net/index.html', priority: '0.9', public: true },
  { path: '/severance-pay', file: 'severance-pay/index.html', priority: '0.9', public: true },
  { path: '/hourly-wage', file: 'hourly-wage/index.html', priority: '0.9', public: true },
  { path: '/social-insurance', file: 'social-insurance/index.html', priority: '0.9', public: true },
  { path: '/vat', file: 'vat/index.html', priority: '0.8', public: true },
  { path: '/loan-interest', file: 'loan-interest/index.html', priority: '0.8', public: true },
  { path: '/monthly-salary-net', file: 'monthly-salary-net/index.html', priority: '0.8', public: true },
  { path: '/unemployment-benefit', file: 'unemployment-benefit/index.html', priority: '0.8', public: true },
  { path: '/annual-leave-pay', file: 'annual-leave-pay/index.html', priority: '0.8', public: true },
  { path: '/overtime-pay', file: 'overtime-pay/index.html', priority: '0.8', public: true },
  { path: '/parental-leave-pay', file: 'parental-leave-pay/index.html', priority: '0.8', public: true },
  { path: '/comprehensive-income-tax', file: 'comprehensive-income-tax/index.html', priority: '0.8', public: true },
  { path: '/year-end-tax', file: 'year-end-tax/index.html', priority: '0.8', public: true },
  { path: '/freelancer-tax', file: 'freelancer-tax/index.html', priority: '0.8', public: true },
  { path: '/income-tax', file: 'income-tax/index.html', priority: '0.8', public: true },
  { path: '/health-insurance', file: 'health-insurance/index.html', priority: '0.8', public: true },
  { path: '/national-pension', file: 'national-pension/index.html', priority: '0.8', public: true },
  { path: '/basic-pension', file: 'basic-pension/index.html', priority: '0.8', public: true },
  { path: '/private-pension-tax', file: 'private-pension-tax/index.html', priority: '0.8', public: true },
  { path: '/early-delayed-pension', file: 'early-delayed-pension/index.html', priority: '0.8', public: true },
  { path: '/gift-tax', file: 'gift-tax/index.html', priority: '0.8', public: true },
  { path: '/inheritance-tax', file: 'inheritance-tax/index.html', priority: '0.8', public: true },
  { path: '/acquisition-tax', file: 'acquisition-tax/index.html', priority: '0.8', public: true },
  { path: '/capital-gains-tax', file: 'capital-gains-tax/index.html', priority: '0.8', public: true },
  { path: '/brokerage-fee', file: 'brokerage-fee/index.html', priority: '0.8', public: true },
  { path: '/rent-conversion', file: 'rent-conversion/index.html', priority: '0.8', public: true },
  { path: '/dsr-limit', file: 'dsr-limit/index.html', priority: '0.8', public: true },
  { path: '/property-tax', file: 'property-tax/index.html', priority: '0.8', public: true },
  { path: '/pyeong', file: 'pyeong/index.html', priority: '0.8', public: true },
  { path: '/subscription-points', file: 'subscription-points/index.html', priority: '0.8', public: true },
  { path: '/jeonse-safety', file: 'jeonse-safety/index.html', priority: '0.8', public: true },
  // 미국판 생활 계산기: 공개 검수 전이라 사이트맵 제외·noindex (검수 후 public: true)
  { path: '/us', file: 'us/index.html', priority: '0.7', public: true },
  // 정책 페이지: 누구나 접근 가능하지만 색인·사이트맵에서는 제외 (public: false)
  { path: '/privacy', file: 'privacy/index.html', priority: '0.1', public: false },
];
