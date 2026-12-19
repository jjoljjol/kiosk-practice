import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TERM_CATEGORIES,
  TERMS,
  getTerm,
  getTermCategory,
  searchTerms,
  termsByCategory,
  validateTerms,
} from './kiosk-terms.js';
import { SCENARIOS } from './scenarios.js';

const BRAND_WORDS = [
  '스타벅스', '이디야', '투썸', '맥도날드', '버거킹', '롯데리아', 'kfc', '서브웨이',
  'cgv', '메가박스', '롯데시네마', '코레일', 'ktx', 'srt', 'gs25', '세븐일레븐',
  '이마트24', '미니스톱', '카카오', '네이버', '삼성페이', '토스', '페이코',
];

test('용어 데이터 검증: 필수 필드·중복 id·범주·별칭', () => {
  assert.deepEqual(validateTerms(), []);
  assert.ok(TERMS.length >= 35, `용어 ${TERMS.length}개`);
  assert.ok(getTerm('takeout'));
  assert.equal(getTerm('no-such-term'), null);
});

test('용어 데이터 검증: 잘못된 항목을 찾아낸다', () => {
  const errors = validateTerms([
    { id: 'dup', category: 'start', term: 'A', aka: ['x'], plain: '설명' },
    { id: 'dup', category: '없는범주', term: '', aka: [], plain: '' },
    { id: 'bad', category: 'pay', term: '<b>x</b>', aka: ['y'], plain: '설명', tip: '' },
  ]);
  assert.ok(errors.some((e) => e.includes('중복된 id')));
  assert.ok(errors.some((e) => e.includes("'term'")));
  assert.ok(errors.some((e) => e.includes("'plain'")));
  assert.ok(errors.some((e) => e.includes('알 수 없는 category')));
  assert.ok(errors.some((e) => e.includes('aka 별칭')));
  assert.ok(errors.some((e) => e.includes('HTML 태그')));
});

test('범주 5개가 요구 묶음을 모두 포함하고 비어 있지 않다', () => {
  assert.deepEqual(TERM_CATEGORIES.map((c) => c.name), ['주문 시작', '메뉴·옵션', '결제', '발권·수납', '신분증']);
  for (const cat of TERM_CATEGORIES) {
    assert.ok(termsByCategory(cat.id).length >= 4, `${cat.name} 항목 부족`);
    assert.ok(cat.desc && cat.desc.length > 5, `${cat.name} 설명`);
    assert.equal(getTermCategory(cat.id), cat);
  }
  assert.equal(getTermCategory('nope'), null);
  assert.equal(termsByCategory('all').length, TERMS.length);
  assert.equal(termsByCategory().length, TERMS.length);
});

test('주요 공통 메뉴 용어를 모두 다룬다', () => {
  const required = [
    'touch-start', 'store', 'takeout', 'lang', 'help',
    'hot', 'ice', 'option', 'size', 'set', 'single', 'side', 'drink-change', 'quantity', 'popular',
    'cart', 'order-button', 'point', 'skip', 'pay-method', 'card', 'easy-pay', 'cash', 'receipt', 'cancel',
    'number', 'reception', 'payment', 'prescription', 'visit-type', 'department', 'ticket',
    'station', 'datetime', 'seat', 'document', 'fee', 'print',
    'id-card', 'fingerprint', 'slot', 'pin',
  ];
  for (const id of required) {
    const term = getTerm(id);
    assert.ok(term, `용어 누락: ${id}`);
    assert.ok(term.plain.length >= 10, `${id} 풀이가 너무 짧음`);
    assert.ok(term.aka.length >= 1, `${id} 별칭 없음`);
  }
  // 요구된 대표 표현이 쉬운 말 풀이에 드러나야 한다
  const plainOf = (id) => getTerm(id).plain;
  assert.match(plainOf('store'), /가게 안/);
  assert.match(plainOf('takeout'), /들고/);
  assert.match(plainOf('hot'), /따뜻/);
  assert.match(plainOf('ice'), /차가운/);
  assert.match(plainOf('option'), /시럽|샷|추가/);
  assert.match(plainOf('skip'), /넘기|진행/);
  assert.match(plainOf('point'), /건너뛰기|아니오/);
  assert.match(plainOf('reception'), /접수/);
  assert.match(plainOf('payment'), /진료비/);
  assert.match(plainOf('prescription'), /약/);
  assert.match(plainOf('card'), /IC칩|칩/);
  assert.match(plainOf('easy-pay'), /휴대폰/);
});

test('검색: 낱말·비슷한 말·설명으로 찾고 공백과 대소문자를 무시한다', () => {
  assert.ok(searchTerms('포장').some((t) => t.id === 'takeout'));
  assert.ok(searchTerms('테이크아웃').some((t) => t.id === 'takeout'));
  assert.ok(searchTerms('ice').some((t) => t.id === 'ice'));
  assert.ok(searchTerms('ICE').some((t) => t.id === 'ice'));
  assert.ok(searchTerms('  처방전  ').some((t) => t.id === 'prescription'));
  assert.ok(searchTerms('건너뛰기').some((t) => t.id === 'skip'));
  assert.ok(searchTerms('포인트 적립').some((t) => t.id === 'point'));
  assert.ok(searchTerms('IC칩').some((t) => t.id === 'card'));
  assert.ok(searchTerms('지문').some((t) => t.id === 'fingerprint'));
  assert.ok(searchTerms('주민등록증').some((t) => t.id === 'id-card'));
  assert.deepEqual(searchTerms('존재하지않는낱말xyz'), []);
  assert.equal(searchTerms('').length, TERMS.length);
  assert.equal(searchTerms(null, 'all').length, TERMS.length);
});

test('검색: 범주 필터와 검색어를 함께 적용한다', () => {
  for (const cat of TERM_CATEGORIES) {
    const list = searchTerms('', cat.id);
    assert.ok(list.length > 0, cat.name);
    assert.ok(list.every((t) => t.category === cat.id), cat.name);
  }
  const payCard = searchTerms('카드', 'pay');
  assert.ok(payCard.some((t) => t.id === 'card'));
  assert.ok(payCard.every((t) => t.category === 'pay'));
  const idCard = searchTerms('카드', 'id');
  assert.ok(idCard.length >= 1);
  assert.ok(idCard.every((t) => t.category === 'id'));
  assert.deepEqual(searchTerms('처방전', 'pay'), []);
});

test('브랜드 상호·로고 문구가 용어와 시나리오 데이터에 없다', () => {
  const blob = JSON.stringify({ TERMS, TERM_CATEGORIES, SCENARIOS }).toLowerCase();
  for (const word of BRAND_WORDS) {
    assert.ok(!blob.includes(word.toLowerCase()), `브랜드 문구 발견: ${word}`);
  }
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8').toLowerCase();
  for (const word of BRAND_WORDS) {
    assert.ok(!html.includes(word.toLowerCase()), `index.html 브랜드 문구 발견: ${word}`);
  }
});
