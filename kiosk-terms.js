// 공통 메뉴·용어 사전 (로컬 정적 데이터, 외부 API 없음)
// 어떤 가게·기관의 키오스크에서도 비슷하게 보이는 '공통 메뉴'를 쉬운 말로 풀어 둡니다.
// 다른 앱(kiosk-lens 등)에서도 이 파일의 TERMS·TERM_CATEGORIES·searchTerms를 그대로 재사용할 수 있습니다.

export const TERM_CATEGORIES = [
  { id: 'start', name: '주문 시작', desc: '화면을 켜고 주문을 시작할 때 보이는 말' },
  { id: 'menu', name: '메뉴·옵션', desc: '음식·음료를 고르고 바꿀 때 보이는 말' },
  { id: 'pay', name: '결제', desc: '값을 내고 영수증을 받을 때 보이는 말' },
  { id: 'ticket', name: '발권·수납', desc: '접수·수납·표 뽑기·서류 발급에서 보이는 말' },
  { id: 'id', name: '신분증', desc: '본인 확인을 할 때 보이는 말' },
];

export const TERMS = [
  // ── 주문 시작 ──────────────────────────────────────────────
  {
    id: 'touch-start',
    category: 'start',
    term: '화면 터치 · 시작하기',
    aka: ['터치하여 주문', '주문 시작', '화면을 눌러 주세요'],
    plain: '화면 아무 곳이나 손가락으로 누르면 주문이 시작돼요.',
    tip: '화면이 꺼져 있으면 먼저 한 번 눌러 밝게 만드세요.',
  },
  {
    id: 'store',
    category: 'start',
    term: '매장',
    aka: ['매장 이용', '홀', '먹고 가기', '여기서 먹기'],
    plain: '가게 안에 앉아서 먹고 가요.',
    tip: '가게 안에서 먹을 거면 "매장"을 누르세요.',
  },
  {
    id: 'takeout',
    category: 'start',
    term: '포장 (테이크아웃)',
    aka: ['테이크아웃', '포장', '들고 가기'],
    plain: '음식을 들고 나가서 먹어요. 봉투나 컵 홀더에 담아 줘요.',
    tip: '집이나 차에서 먹을 거면 "포장"을 누르세요.',
  },
  {
    id: 'lang',
    category: 'start',
    term: '언어 선택 (한국어)',
    aka: ['Language', '한국어', 'English'],
    plain: '글자가 외국어로 나오면 "한국어" 버튼을 누르세요.',
  },
  {
    id: 'help',
    category: 'start',
    term: '직원 호출 · 도움 요청',
    aka: ['호출', '직원 호출', '도움', '도와주세요'],
    plain: '혼자 하기 어려우면 이 버튼을 누르거나 가게 직원에게 물어보세요. 물어봐도 괜찮아요.',
  },

  // ── 메뉴·옵션 ──────────────────────────────────────────────
  {
    id: 'hot',
    category: 'menu',
    term: 'HOT',
    aka: ['핫', '따뜻하게', '뜨거운'],
    plain: '따뜻한 음료를 말해요.',
  },
  {
    id: 'ice',
    category: 'menu',
    term: 'ICE',
    aka: ['아이스', '차갑게', '시원한'],
    plain: '차가운 음료를 말해요. 얼음이 들어가요.',
  },
  {
    id: 'option',
    category: 'menu',
    term: '옵션 추가 · 시럽/샷',
    aka: ['옵션', '추가 선택', '시럽 추가', '샷 추가'],
    plain: '맛을 바꾸는 추가 선택이에요. 필요 없으면 "건너뛰기"나 "추가 안 함"을 누르면 돼요.',
    tip: '옵션은 돈이 더 들 수 있어요. 가격을 먼저 확인하세요.',
  },
  {
    id: 'size',
    category: 'menu',
    term: '사이즈 (레귤러 · 라지)',
    aka: ['사이즈', '레귤러', '라지', '크게', '기본'],
    plain: '컵 크기를 고르는 거예요. 아무것도 고르지 않으면 보통 크기로 나와요.',
  },
  {
    id: 'set',
    category: 'menu',
    term: '세트',
    aka: ['세트 메뉴', '콤보'],
    plain: '버거나 음식에 감자튀김·음료를 함께 묶은 메뉴예요. 단품보다 보통 조금 싸요.',
  },
  {
    id: 'single',
    category: 'menu',
    term: '단품',
    aka: ['단품 메뉴', '하나만'],
    plain: '묶음 없이 한 가지만 사는 메뉴예요.',
  },
  {
    id: 'side',
    category: 'menu',
    term: '사이드 메뉴',
    aka: ['사이드', '곁들임'],
    plain: '감자튀김, 치즈스틱처럼 곁들여 먹는 메뉴예요.',
  },
  {
    id: 'drink-change',
    category: 'menu',
    term: '음료 변경',
    aka: ['음료 바꾸기', '변경'],
    plain: '세트에 들어 있는 음료를 다른 음료로 바꿔요. 그대로 마시려면 "그대로"를 누르세요.',
  },
  {
    id: 'quantity',
    category: 'menu',
    term: '수량 (＋ / －)',
    aka: ['수량', '개수', '더하기', '빼기'],
    plain: '몇 개 살지 정해요. ＋는 늘리기, －는 줄이기예요.',
  },
  {
    id: 'popular',
    category: 'menu',
    term: '추천 · 인기 메뉴',
    aka: ['추천', '인기', '베스트'],
    plain: '가게가 먼저 보여 주는 메뉴예요. 마음에 들지 않으면 "전체 메뉴"를 누르세요.',
  },

  // ── 결제 ──────────────────────────────────────────────────
  {
    id: 'cart',
    category: 'pay',
    term: '장바구니 · 주문 확인',
    aka: ['장바구니', '주문 확인', '주문내역'],
    plain: '지금까지 고른 메뉴와 값을 보여 줘요. 맞으면 "주문하기"를 누르세요.',
  },
  {
    id: 'order-button',
    category: 'pay',
    term: '주문하기 · 결제하기',
    aka: ['주문하기', '결제하기', '결제'],
    plain: '고른 메뉴로 주문을 넣고 결제 화면으로 넘어가요.',
  },
  {
    id: 'point',
    category: 'pay',
    term: '포인트 적립 · 제휴할인',
    aka: ['포인트', '적립', '할인', '제휴', '쿠폰'],
    plain: '포인트를 쌓거나 할인을 받겠냐고 물어봐요. 원하지 않으면 "건너뛰기"나 "아니오"를 누르면 돼요. 가입하지 않아도 주문할 수 있어요.',
  },
  {
    id: 'skip',
    category: 'pay',
    term: '건너뛰기 · 다음에 하기 · 아니오',
    aka: ['건너뛰기', '다음에', '아니오', '나중에', '필요 없음'],
    plain: '지금 하지 않아도 되는 질문을 넘기는 버튼이에요. 눌러도 주문은 그대로 진행돼요.',
  },
  {
    id: 'pay-method',
    category: 'pay',
    term: '결제 수단 선택',
    aka: ['결제 수단', '결제 방법'],
    plain: '무엇으로 낼지 고르는 화면이에요. 신용카드, 간편결제, 현금 중에서 골라요.',
  },
  {
    id: 'card',
    category: 'pay',
    term: '신용카드 (기기 표시 방향대로)',
    aka: ['신용카드', '체크카드', '카드', 'IC칩', '카드 넣기'],
    plain: '카드의 금속 칩(IC칩) 방향은 기기마다 달라요. 기기에 표시된 그림 방향을 따르세요. 카드 투입구의 카드 그림과 안내등을 확인하고 그 방향대로 카드를 넣으세요. 결제가 끝나면 카드를 꼭 챙기세요.',
    tip: '카드를 넣는 곳이 보이지 않으면 화면에 그려진 그림을 따라가세요.',
  },
  {
    id: 'easy-pay',
    category: 'pay',
    term: '간편결제',
    aka: ['간편결제', '페이', '휴대폰 결제', 'QR'],
    plain: '휴대폰의 간편결제 앱으로 내는 방법이에요. 화면에 뜬 QR 코드를 휴대폰으로 찍거나, 휴대폰을 기기에 대면 돼요.',
  },
  {
    id: 'cash',
    category: 'pay',
    term: '현금',
    aka: ['현금', '지폐', '동전'],
    plain: '지폐는 지폐 투입구에, 동전은 동전 투입구에 넣어요. 거스름돈은 아래쪽에서 나와요.',
  },
  {
    id: 'receipt',
    category: 'pay',
    term: '영수증 (받기 · 받지 않기)',
    aka: ['영수증', '영수증 받기', '영수증 안 받기', '전자영수증'],
    plain: '결제 내역을 적은 종이예요. 필요 없으면 "받지 않기"를 눌러도 돼요.',
  },
  {
    id: 'cancel',
    category: 'pay',
    term: '취소 · 이전 · 처음으로',
    aka: ['취소', '이전', '뒤로', '처음으로', '다시'],
    plain: '한 단계 되돌아가거나 주문을 그만둘 때 눌러요. 잘못 눌렀을 때 당황하지 말고 이 버튼을 찾으세요.',
  },

  // ── 발권·수납 ──────────────────────────────────────────────
  {
    id: 'number',
    category: 'ticket',
    term: '주문번호 · 대기번호',
    aka: ['주문번호', '대기번호', '접수번호', '번호표'],
    plain: '화면이나 종이에 뜬 번호예요. 이 번호가 불리면 음식이나 접수를 받으러 가면 돼요.',
  },
  {
    id: 'reception',
    category: 'ticket',
    term: '접수',
    aka: ['접수', '접수하기', '무인접수'],
    plain: '병원에서 오늘 진료를 받겠다고 알리고 순서를 받는 일이에요. 끝나면 접수증이 나와요.',
  },
  {
    id: 'payment',
    category: 'ticket',
    term: '수납',
    aka: ['수납', '수납하기', '진료비', '결제'],
    plain: '병원 진료비를 내는 일이에요. 접수한 뒤나 진료가 끝난 뒤에 수납기에서 해요.',
  },
  {
    id: 'prescription',
    category: 'ticket',
    term: '처방전',
    aka: ['처방전', '처방전 출력'],
    plain: '의사 선생님이 약국에서 받을 약을 적어 준 종이예요. 약국에 가져가면 약을 받을 수 있어요.',
  },
  {
    id: 'visit-type',
    category: 'ticket',
    term: '초진 · 재진',
    aka: ['초진', '재진', '처음', '다시'],
    plain: '이 병원에 처음 오면 "초진", 전에 진료를 받은 적이 있으면 "재진"이에요. 모르면 접수처에 물어보세요.',
  },
  {
    id: 'department',
    category: 'ticket',
    term: '진료과',
    aka: ['진료과', '내과', '소아과', '정형외과'],
    plain: '어느 과에서 진료받을지 고르는 거예요. 모르면 "내과"를 고르거나 접수처에 물어보세요.',
  },
  {
    id: 'ticket',
    category: 'ticket',
    term: '승차권 · 탑승권',
    aka: ['승차권', '탑승권', '표', '티켓'],
    plain: '기차나 버스를 타는 표예요. 화면에 뜬 QR 코드나 나온 종이 표를 개찰구·기사님께 보여 주세요.',
  },
  {
    id: 'station',
    category: 'ticket',
    term: '출발역 · 도착역',
    aka: ['출발', '도착', '출발지', '도착지'],
    plain: '출발역은 타는 곳, 도착역은 내리는 곳이에요.',
  },
  {
    id: 'datetime',
    category: 'ticket',
    term: '날짜 · 시간 선택',
    aka: ['날짜', '시간', '오늘', '내일', '출발 시간'],
    plain: '며칠에 몇 시에 출발하는 표를 살지 고르는 거예요.',
  },
  {
    id: 'seat',
    category: 'ticket',
    term: '좌석 (일반석 · 지정석)',
    aka: ['좌석', '일반석', '지정석', '자리'],
    plain: '앉을 자리 종류예요. 어디든 괜찮으면 "일반석"을 고르면 돼요.',
  },
  {
    id: 'document',
    category: 'ticket',
    term: '서류 선택 (주민등록등본 등)',
    aka: ['서류', '주민등록등본', '등본', '초본', '발급'],
    plain: '무인민원발급기에서 뽑을 서류를 고르는 거예요. 화면의 목록에서 이름을 찾아 누르세요.',
  },
  {
    id: 'fee',
    category: 'ticket',
    term: '수수료',
    aka: ['수수료', '발급 수수료', '가격'],
    plain: '서류를 뽑거나 표를 살 때 내는 값이에요. 화면에 얼마인지 먼저 보여 줘요.',
  },
  {
    id: 'print',
    category: 'ticket',
    term: '출력 · 발급',
    aka: ['출력', '발급', '발급하기', '인쇄'],
    plain: '종이를 뽑는 버튼이에요. 누르면 기기 아래쪽 구멍에서 종이가 나와요.',
  },

  // ── 신분증 ────────────────────────────────────────────────
  {
    id: 'id-card',
    category: 'id',
    term: '신분증 (주민등록증 · 운전면허증)',
    aka: ['신분증', '주민등록증', '운전면허증', '신분증 인식'],
    plain: '본인 확인을 위해 보여 주는 신분증이에요. 사진이 있는 면을 위로 해서 스캔하거나 넣는 곳에 올려요.',
    tip: '신분증을 잃어버릴까 걱정되면 직원에게 알리고 도움을 요청하세요.',
  },
  {
    id: 'fingerprint',
    category: 'id',
    term: '지문 인식',
    aka: ['지문', '지문 인식', '손가락'],
    plain: '손가락을 인식기 위에 올리고 화면 안내가 나올 때까지 잠시 기다려요.',
  },
  {
    id: 'slot',
    category: 'id',
    term: '투입구 (카드 · 신분증 넣는 곳)',
    aka: ['투입구', '카드 투입구', '넣는 곳'],
    plain: '카드나 신분증을 넣는 구멍이에요. 화면에 그려진 그림과 방향을 맞춰 넣어요.',
  },
  {
    id: 'pin',
    category: 'id',
    term: '비밀번호 (카드 비밀번호)',
    aka: ['비밀번호', 'PIN', '카드 비밀번호'],
    plain: '카드 결제 때 누르는 4자리 숫자예요. 손으로 가려서 눌러 주세요.',
  },
];

const byId = new Map(TERMS.map((t) => [t.id, t]));
const categoryById = new Map(TERM_CATEGORIES.map((c) => [c.id, c]));

export function getTerm(id) {
  return byId.get(id) || null;
}

export function getTermCategory(id) {
  return categoryById.get(id) || null;
}

export function normalizeText(value) {
  return String(value == null ? '' : value).toLowerCase().replace(/\s+/g, '');
}

export function termsByCategory(categoryId) {
  if (!categoryId || categoryId === 'all' || categoryId === '전체') return TERMS.slice();
  return TERMS.filter((t) => t.category === categoryId);
}

// 검색어(공백 무시, 여러 낱말 AND) + 범주 필터
export function searchTerms(query, category) {
  const base = termsByCategory(category);
  const tokens = String(query == null ? '' : query)
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return base;
  return base.filter((t) => {
    const hay = normalizeText([t.term, t.plain, t.tip || '', ...(t.aka || []), (categoryById.get(t.category) || {}).name || ''].join(' '));
    return tokens.every((tok) => hay.includes(normalizeText(tok)));
  });
}

// 데이터 검증: 필수 필드·중복 id·범주·별칭
export function validateTerms(list = TERMS) {
  const errors = [];
  const seen = new Set();
  const catIds = new Set(TERM_CATEGORIES.map((c) => c.id));
  list.forEach((t, i) => {
    const label = t && t.id ? t.id : `#${i}`;
    for (const field of ['id', 'category', 'term', 'plain']) {
      if (typeof t[field] !== 'string' || !t[field].trim()) errors.push(`${label}: '${field}' 값이 없습니다`);
    }
    if (seen.has(t.id)) errors.push(`${label}: 중복된 id입니다`);
    seen.add(t.id);
    if (!catIds.has(t.category)) errors.push(`${label}: 알 수 없는 category(${t.category})`);
    if (!Array.isArray(t.aka) || t.aka.length === 0) errors.push(`${label}: aka 별칭이 없습니다`);
    if (typeof t.term === 'string' && /[<>]/.test(t.term + t.plain)) errors.push(`${label}: HTML 태그를 넣지 마세요`);
  });
  return errors;
}
