// 시나리오 5종 — 가상의 일반화된 키오스크 화면(특정 브랜드·로고·화면 복제 없음)
// 각 단계는 "화면 제목 · 안내 말풍선 · 버튼 목록 · 오답 힌트 · 이 화면의 공통 낱말"로 이루어집니다.
// 버튼은 정답 버튼과 일부러 틀린 버튼을 두고, 틀려도 감점 없이 부드러운 힌트를 보여 줍니다.

import { MORE_SCENARIOS } from './scenarios-more.js';

export { MORE_SCENARIOS };

const BASE_SCENARIOS = [
  {
    id: 'cafe',
    title: '카페 주문',
    summary: '음료를 고르고 포장으로 주문해 카드로 결제해요.',
    goal: '매장/포장 → 메뉴 → HOT/ICE → 옵션 → 장바구니 → 포인트 → 결제 → 영수증',
    steps: [
      {
        id: 'start',
        title: '주문 시작',
        sub: '화면을 눌러 주세요',
        prompt: '화면을 손가락으로 한 번 눌러 시작해 보세요.',
        terms: ['touch-start'],
        options: [
          { id: 'touch', label: '화면을 눌러 시작하기', correct: true, termId: 'touch-start' },
          { id: 'call', label: '직원 호출', neutral: true, hint: '도움이 필요하면 직원을 불러도 돼요. 준비되면 "화면을 눌러 시작하기"를 눌러 주세요.' },
        ],
        wrongHint: '화면 아무 곳이나 손가락으로 눌러 보세요.',
        success: '화면을 눌러 주문을 시작했어요.',
      },
      {
        id: 'place',
        title: '어디서 드실까요?',
        sub: '매장 / 포장',
        prompt: '따뜻한 음료를 들고 갈 거예요. "매장"은 가게 안에서, "포장"은 들고 가는 거예요.',
        terms: ['store', 'takeout'],
        options: [
          { id: 'takeout', label: '포장 (테이크아웃)', sub: '들고 가기', correct: true, termId: 'takeout' },
          { id: 'store', label: '매장', sub: '가게 안에서 먹기', hint: '"매장"은 가게 안에서 마시는 거예요. 이번 연습은 들고 가니 "포장"을 눌러 보세요.', termId: 'store' },
        ],
        wrongHint: '"포장"은 음료를 들고 나가서 마시는 거예요.',
        success: '"포장"을 골랐어요. 들고 가기 좋게 담아 줘요.',
      },
      {
        id: 'menu',
        title: '메뉴를 골라 주세요',
        sub: '추천 메뉴 · 전체 메뉴',
        prompt: '사고 싶은 음료를 누르세요. 이름 아래에 가격이 함께 적혀 있어요.',
        terms: ['popular', 'quantity'],
        options: [
          { id: 'americano', label: '아메리카노', sub: '2,500원', correct: true },
          { id: 'latte', label: '카페라떼', sub: '3,500원', hint: '이번 연습에서는 아메리카노를 골라 볼게요. 다른 메뉴를 눌러도 괜찮아요.' },
          { id: 'tea', label: '따뜻한 차', sub: '3,000원', hint: '이번 연습에서는 아메리카노를 골라 볼게요. 다른 메뉴를 눌러도 괜찮아요.' },
        ],
        wrongHint: '메뉴 이름 아래 가격을 확인하고 원하는 메뉴를 누르세요.',
        success: '아메리카노를 골랐어요. ＋ － 버튼으로 수량도 바꿀 수 있어요.',
      },
      {
        id: 'temp',
        title: '따뜻하게 드릴까요, 차갑게 드릴까요?',
        sub: 'HOT / ICE',
        prompt: 'HOT은 따뜻한 것, ICE는 차가운 것이에요. 이번에는 따뜻한 HOT을 골라 보세요.',
        terms: ['hot', 'ice'],
        options: [
          { id: 'hot', label: 'HOT', sub: '따뜻하게', correct: true, termId: 'hot' },
          { id: 'ice', label: 'ICE', sub: '차갑게', hint: '"ICE"는 차가운 음료예요. 따뜻하게 마시려면 "HOT"을 누르세요.', termId: 'ice' },
        ],
        wrongHint: '"HOT"은 따뜻한 음료, "ICE"는 차가운 음료예요.',
        success: 'HOT을 골랐어요. 이제 옵션을 물어봐요.',
      },
      {
        id: 'option',
        title: '옵션을 추가할까요?',
        sub: '시럽 · 샷 추가',
        prompt: '시럽이나 샷을 더 넣을 수 있어요. 필요 없으면 "건너뛰기"를 누르면 돼요.',
        terms: ['option', 'skip'],
        options: [
          { id: 'skip-option', label: '필요 없어요 (건너뛰기)', correct: true, termId: 'skip' },
          { id: 'syrup', label: '시럽 추가', sub: '+500원', hint: '시럽은 단맛을 더해요. 필요 없으면 "건너뛰기"를 눌러도 주문은 그대로 진행돼요.' },
          { id: 'shot', label: '샷 추가', sub: '+500원', hint: '샷은 진한 커피를 더해요. 필요 없으면 "건너뛰기"를 눌러도 돼요.' },
        ],
        wrongHint: '옵션은 선택이에요. 원하지 않으면 "건너뛰기"를 누르세요.',
        success: '옵션을 건너뛰었어요. 필요할 때만 골라도 돼요.',
      },
      {
        id: 'cart',
        title: '장바구니를 확인해 주세요',
        sub: '아메리카노 HOT · 포장 · 2,500원',
        prompt: '지금까지 고른 메뉴와 값을 보여 줘요. 맞으면 "주문하기"를 누르세요.',
        terms: ['cart', 'order-button'],
        options: [
          { id: 'order', label: '주문하기', correct: true, termId: 'order-button' },
          { id: 'more', label: '메뉴 더 담기', hint: '더 담을 게 없으면 "주문하기"를 누르면 결제로 넘어가요.' },
          { id: 'cancel-cart', label: '취소', hint: '주문을 그만두려면 "취소"를 눌러요. 계속하려면 "주문하기"를 누르세요.', termId: 'cancel' },
        ],
        wrongHint: '고른 메뉴가 맞으면 "주문하기"를 누르세요.',
        success: '주문을 넣었어요. 이제 포인트를 물어봐요.',
      },
      {
        id: 'point',
        title: '포인트를 적립할까요?',
        sub: '포인트 적립 · 제휴할인',
        prompt: '포인트 적립이나 할인을 받을지 물어봐요. 원하지 않으면 "건너뛰기"를 누르세요.',
        terms: ['point', 'skip'],
        options: [
          { id: 'skip-point', label: '건너뛰기', correct: true, termId: 'skip' },
          { id: 'earn', label: '적립하기', sub: '휴대폰 번호 입력', hint: '적립하려면 번호를 입력해야 해요. 지금은 "건너뛰기"를 눌러 보세요. 건너뛰어도 결제는 돼요.' },
          { id: 'coupon', label: '제휴할인 받기', hint: '할인은 쿠폰이나 가입이 필요할 수 있어요. 원하지 않으면 "건너뛰기"를 누르세요.' },
        ],
        wrongHint: '원하지 않으면 "건너뛰기"를 누르세요. 가입하지 않아도 주문할 수 있어요.',
        success: '"건너뛰기"를 눌렀어요. 가입하지 않아도 주문할 수 있어요.',
      },
      {
        id: 'pay',
        title: '어떻게 낼까요?',
        sub: '결제 수단 선택',
        prompt: '신용카드, 간편결제, 현금 중에서 고를 수 있어요. 이번에는 신용카드로 내 볼게요.',
        terms: ['pay-method', 'card', 'easy-pay', 'cash'],
        options: [
          { id: 'card', label: '신용카드', correct: true, termId: 'card' },
          { id: 'easy', label: '간편결제', sub: '휴대폰으로 결제', hint: '"간편결제"는 휴대폰 앱으로 내는 방법이에요. 이번 연습은 "신용카드"로 해볼게요.', termId: 'easy-pay' },
          { id: 'cash', label: '현금', hint: '현금은 지폐·동전을 넣는 방법이에요. 이번 연습은 "신용카드"로 해볼게요.', termId: 'cash' },
        ],
        wrongHint: '이번 연습은 "신용카드"로 결제해요.',
        success: '신용카드를 골랐어요. 카드를 넣을 차례예요.',
      },
      {
        id: 'card-insert',
        title: '카드를 넣어 주세요',
        sub: '기기 그림 방향을 따라 주세요',
        prompt: '카드 넣는 곳에 그려진 그림과 안내등을 보고, 기기에 표시된 방향대로 카드를 넣으세요. 기기마다 카드 넣는 방향이 달라요.',
        terms: ['card', 'slot', 'pin'],
        options: [
          { id: 'follow-guide', label: '기기 그림 방향대로 넣기', sub: '그림·안내등 확인', correct: true },
          { id: 'reverse-guide', label: '그림과 반대로 넣기', hint: '기기에 그려진 카드 그림과 안내등을 먼저 확인하세요. 기기에 표시된 방향대로 넣어야 해요.' },
          { id: 'cash-insert', label: '현금 넣기', hint: '지금은 카드 결제 단계예요. 카드를 투입구에 넣어 보세요.' },
        ],
        wrongHint: '기기에 표시된 그림 방향을 따르세요. 카드 그림과 안내등을 확인하세요.',
        success: '카드를 넣었어요. 실제 기기에서는 결제가 끝나면 카드를 꼭 챙기세요.',
      },
      {
        id: 'receipt',
        title: '영수증이 필요할까요?',
        sub: '영수증 받기 · 받지 않기',
        prompt: '영수증은 결제 내역을 적은 종이예요. 받아도 되고, 필요 없으면 "받지 않기"를 눌러도 돼요.',
        terms: ['receipt', 'number'],
        options: [
          { id: 'take-receipt', label: '영수증 받기', correct: true },
          { id: 'no-receipt', label: '영수증 받지 않기', correct: true },
        ],
        wrongHint: '둘 중 아무거나 눌러도 돼요.',
        success: '영수증이 나오면 아래쪽 구멍에서 챙기고, 주문번호가 불리면 받으러 가면 돼요.',
      },
    ],
    tips: [
      '화면 아무 곳이나 누르면 주문이 시작돼요.',
      '옵션 추가·포인트 적립은 "건너뛰기"를 눌러도 주문할 수 있어요.',
      '결제가 끝나면 카드를 꼭 챙기고, 모르면 직원에게 물어보세요.',
    ],
    doneTitle: '카페 주문 연습을 끝냈어요!',
    doneText: '주문번호가 불리면 음료를 받으러 가면 돼요.',
  },

  {
    id: 'burger',
    title: '패스트푸드 세트 주문',
    summary: '세트를 골라 버거·사이드·음료를 바꾸고 카드로 결제해요.',
    goal: '세트/단품 → 버거 → 사이드 → 음료 변경 → 장바구니 → 포인트 → 결제 → 카드 넣기',
    steps: [
      {
        id: 'start',
        title: '주문 시작',
        sub: '화면을 눌러 주세요',
        prompt: '화면을 손가락으로 한 번 눌러 시작해 보세요.',
        terms: ['touch-start'],
        options: [
          { id: 'touch', label: '화면을 눌러 시작하기', correct: true, termId: 'touch-start' },
          { id: 'call', label: '직원 호출', neutral: true, hint: '도움이 필요하면 직원을 불러도 돼요. 준비되면 "화면을 눌러 시작하기"를 눌러 주세요.', termId: 'help' },
        ],
        wrongHint: '화면 아무 곳이나 손가락으로 눌러 보세요.',
        success: '화면을 눌러 주문을 시작했어요.',
      },
      {
        id: 'set-or-single',
        title: '세트로 드릴까요, 단품으로 드릴까요?',
        sub: '세트 / 단품',
        prompt: '"세트"는 버거에 감자튀김과 음료를 함께 묶은 거예요. 오늘은 세트로 주문해 볼게요.',
        terms: ['set', 'single'],
        options: [
          { id: 'set', label: '세트로 주문', sub: '버거 + 사이드 + 음료', correct: true, termId: 'set' },
          { id: 'single', label: '단품으로 주문', sub: '버거 하나만', hint: '"단품"은 버거 하나만 사는 거예요. 이번에는 "세트"를 눌러 보세요.', termId: 'single' },
        ],
        wrongHint: '세트는 버거·사이드·음료를 함께 고르는 메뉴예요.',
        success: '세트를 골랐어요. 이제 버거를 골라요.',
      },
      {
        id: 'burger',
        title: '버거를 골라 주세요',
        sub: '세트 메뉴',
        prompt: '세트에 들어갈 버거를 누르세요.',
        terms: ['set', 'popular'],
        options: [
          { id: 'cheese', label: '치즈버거', sub: '세트 6,900원', correct: true },
          { id: 'shrimp', label: '새우버거', sub: '세트 7,400원', hint: '이번 연습에서는 치즈버거로 골라 볼게요. 다른 버거를 눌러도 괜찮아요.' },
          { id: 'bulgogi', label: '불고기버거', sub: '세트 6,500원', hint: '이번 연습에서는 치즈버거로 골라 볼게요. 다른 버거를 눌러도 괜찮아요.' },
        ],
        wrongHint: '먹고 싶은 버거를 누르세요. 이번 연습은 치즈버거예요.',
        success: '치즈버거 세트를 골랐어요.',
      },
      {
        id: 'side',
        title: '사이드 메뉴를 골라 주세요',
        sub: '곁들여 먹는 메뉴',
        prompt: '"사이드 메뉴"는 감자튀김이나 치즈스틱처럼 곁들여 먹는 메뉴예요. 감자튀김을 골라 보세요.',
        terms: ['side'],
        options: [
          { id: 'fries', label: '감자튀김', sub: '기본', correct: true, termId: 'side' },
          { id: 'cheesesticks', label: '치즈스틱', sub: '+1,000원', hint: '치즈스틱은 돈이 더 들어요. 이번에는 "감자튀김"을 골라 보세요.' },
          { id: 'salad', label: '샐러드', sub: '+500원', hint: '이번에는 "감자튀김"을 골라 보세요.' },
        ],
        wrongHint: '사이드 메뉴 중에서 고르세요. 이번 연습은 감자튀김이에요.',
        success: '감자튀김을 골랐어요.',
      },
      {
        id: 'drink-change',
        title: '음료를 바꿀까요?',
        sub: '기본 음료: 콜라',
        prompt: '세트에는 콜라가 들어 있어요. 다른 음료로 바꾸려면 "음료 변경"을 누르세요.',
        terms: ['drink-change'],
        options: [
          { id: 'change', label: '음료 변경', correct: true, termId: 'drink-change' },
          { id: 'keep', label: '그대로 (콜라)', hint: '"그대로"를 누르면 콜라가 나와요. 이번에는 "음료 변경"을 눌러 사이다로 바꿔 볼게요.' },
        ],
        wrongHint: '"음료 변경"을 누르면 세트 음료를 다른 것으로 바꿀 수 있어요.',
        success: '"음료 변경"을 눌렀어요.',
      },
      {
        id: 'drink',
        title: '어떤 음료로 바꿀까요?',
        sub: '음료 선택',
        prompt: '바꿀 음료를 고르세요. 사이다를 골라 볼게요.',
        terms: ['drink-change'],
        options: [
          { id: 'cider', label: '사이다', correct: true },
          { id: 'cola', label: '콜라', hint: '콜라는 처음에 들어 있던 음료예요. 이번에는 "사이다"를 골라 보세요.' },
          { id: 'tea', label: '복숭아 아이스티', sub: '+300원', hint: '이번에는 추가 돈이 없는 "사이다"를 골라 보세요.' },
        ],
        wrongHint: '이번 연습은 사이다로 바꿔요.',
        success: '음료를 사이다로 바꿨어요.',
      },
      {
        id: 'cart',
        title: '장바구니를 확인해 주세요',
        sub: '치즈버거 세트 · 감자튀김 · 사이다 · 6,900원',
        prompt: '고른 메뉴와 값을 확인했어요. 맞으면 "주문하기"를 누르세요.',
        terms: ['cart', 'order-button', 'quantity'],
        options: [
          { id: 'order', label: '주문하기', correct: true, termId: 'order-button' },
          { id: 'plus', label: '수량 ＋ 늘리기', hint: '수량은 ＋와 －로 바꿔요. 이번에는 1개만 주문할게요. "주문하기"를 누르세요.', termId: 'quantity' },
          { id: 'cancel-cart', label: '취소', hint: '주문을 그만두려면 "취소"를 눌러요. 계속하려면 "주문하기"를 누르세요.', termId: 'cancel' },
        ],
        wrongHint: '고른 메뉴가 맞으면 "주문하기"를 누르세요.',
        success: '주문을 넣었어요.',
      },
      {
        id: 'point',
        title: '포인트를 적립할까요?',
        sub: '포인트 적립 · 제휴할인',
        prompt: '포인트 적립이나 할인을 받을지 물어봐요. 원하지 않으면 "건너뛰기"를 누르세요.',
        terms: ['point', 'skip'],
        options: [
          { id: 'skip-point', label: '건너뛰기', correct: true, termId: 'skip' },
          { id: 'earn', label: '적립하기', hint: '적립하려면 번호를 입력해야 해요. 지금은 "건너뛰기"를 눌러 보세요.' },
        ],
        wrongHint: '원하지 않으면 "건너뛰기"를 누르세요. 가입하지 않아도 주문할 수 있어요.',
        success: '"건너뛰기"를 눌렀어요.',
      },
      {
        id: 'pay',
        title: '어떻게 낼까요?',
        sub: '결제 수단 선택',
        prompt: '이번에는 신용카드로 내 볼게요.',
        terms: ['pay-method', 'card', 'easy-pay', 'cash'],
        options: [
          { id: 'card', label: '신용카드', correct: true, termId: 'card' },
          { id: 'easy', label: '간편결제', hint: '"간편결제"는 휴대폰 앱으로 내는 방법이에요. 이번 연습은 "신용카드"로 해볼게요.', termId: 'easy-pay' },
          { id: 'cash', label: '현금', hint: '이번 연습은 "신용카드"로 해볼게요.', termId: 'cash' },
        ],
        wrongHint: '이번 연습은 "신용카드"로 결제해요.',
        success: '신용카드를 골랐어요.',
      },
      {
        id: 'card-insert',
        title: '카드를 넣어 주세요',
        sub: '기기 그림 방향을 따라 주세요',
        prompt: '카드 넣는 곳에 그려진 그림과 안내등을 보고, 기기에 표시된 방향대로 카드를 넣으세요. 기기마다 카드 넣는 방향이 달라요.',
        terms: ['card', 'slot'],
        options: [
          { id: 'follow-guide', label: '기기 그림 방향대로 넣기', sub: '그림·안내등 확인', correct: true },
          { id: 'reverse-guide', label: '그림과 반대로 넣기', hint: '기기에 그려진 카드 그림과 안내등을 먼저 확인하세요. 기기에 표시된 방향대로 넣어야 해요.' },
        ],
        wrongHint: '기기에 표시된 그림 방향을 따르세요. 카드 그림과 안내등을 확인하세요.',
        success: '카드를 넣었어요. 결제가 끝나면 카드를 꼭 챙기세요.',
      },
    ],
    tips: [
      '"세트"를 고르면 버거·사이드·음료를 차례로 물어봐요.',
      '"음료 변경"을 누르면 세트 음료를 다른 것으로 바꿀 수 있어요.',
      '주문번호가 화면에 뜨면 그 번호가 불릴 때 받으러 가면 돼요.',
    ],
    doneTitle: '패스트푸드 주문 연습을 끝냈어요!',
    doneText: '화면에 뜬 주문번호를 기억하거나 영수증을 챙기세요.',
  },
];

export const SCENARIOS = [...BASE_SCENARIOS, ...MORE_SCENARIOS];

const scenarioById = new Map(SCENARIOS.map((s) => [s.id, s]));

export function getScenario(id) {
  return scenarioById.get(id) || null;
}

export function listScenarios() {
  return SCENARIOS.map((s) => ({ id: s.id, title: s.title, summary: s.summary, goal: s.goal, stepCount: s.steps.length }));
}

// 데이터 검증: 단계·버튼·정답·용어 참조
export function validateScenarios(list = SCENARIOS, hasTerm) {
  const errors = [];
  const ids = new Set();
  list.forEach((s) => {
    if (ids.has(s.id)) errors.push(`${s.id}: 중복된 시나리오 id`);
    ids.add(s.id);
    if (!s.title || !s.doneTitle || !Array.isArray(s.tips) || s.tips.length < 3) errors.push(`${s.id}: 제목·완료 문구·팁 3개가 필요합니다`);
    if (!Array.isArray(s.steps) || s.steps.length < 5) errors.push(`${s.id}: 단계가 5개 이상이어야 합니다`);
    const allStepIds = new Set((s.steps || []).map((st) => st.id));
    const stepIds = new Set();
    (s.steps || []).forEach((st) => {
      const label = `${s.id}.${st.id}`;
      if (stepIds.has(st.id)) errors.push(`${label}: 중복된 단계 id`);
      stepIds.add(st.id);
      if (!st.title || !st.prompt || !st.success) errors.push(`${label}: 제목·안내·성공 문구가 필요합니다`);
      if (!Array.isArray(st.options) || st.options.length < 2) errors.push(`${label}: 버튼이 2개 이상이어야 합니다`);
      const optIds = new Set();
      const correct = (st.options || []).filter((o) => o.correct);
      if (correct.length < 1) errors.push(`${label}: 정답 버튼이 없습니다`);
      for (const o of st.options || []) {
        if (optIds.has(o.id)) errors.push(`${label}.${o.id}: 중복된 버튼 id`);
        optIds.add(o.id);
        if (!o.label) errors.push(`${label}.${o.id}: 버튼 이름이 없습니다`);
        if (!o.correct && !o.neutral && !o.hint) errors.push(`${label}.${o.id}: 오답 힌트가 없습니다`);
        if (o.next && !allStepIds.has(o.next)) errors.push(`${label}.${o.id}: 없는 다음 단계(${o.next})`);
      }
      for (const termId of st.terms || []) {
        if (hasTerm && !hasTerm(termId)) errors.push(`${label}: 없는 용어(${termId})`);
      }
      for (const o of st.options || []) {
        if (o.termId && hasTerm && !hasTerm(o.termId)) errors.push(`${label}.${o.id}: 없는 용어(${o.termId})`);
      }
    });
  });
  return errors;
}
