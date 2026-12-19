import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getTerm } from './kiosk-terms.js';
import { SCENARIOS, getScenario, validateScenarios } from './scenarios.js';
import {
  HINT_AFTER_WRONG,
  buildShareUrl,
  chooseOption,
  createRun,
  formatCompletionStats,
  getCurrentStep,
  getHint,
  getProgress,
  parseScenarioParam,
  revealHint,
  summarizeRun,
} from './kiosk-core.js';

test('시나리오 데이터 검증: 5종·단계·버튼·정답·용어 참조', () => {
  assert.deepEqual(validateScenarios(SCENARIOS, (id) => Boolean(getTerm(id))), []);
  assert.deepEqual(SCENARIOS.map((s) => s.id), ['cafe', 'burger', 'hospital', 'kiosk-doc', 'ticket']);
  for (const s of SCENARIOS) {
    assert.ok(s.steps.length >= 7, `${s.id} 단계 ${s.steps.length}`);
    assert.equal(s.tips.length, 3);
    assert.ok(s.doneTitle.includes('연습'));
  }
});

test('시나리오 데이터 검증: 잘못된 시나리오를 찾아낸다', () => {
  const bad = [
    {
      id: 'bad',
      title: '나쁜 예',
      doneTitle: '끝',
      tips: ['하나'],
      steps: [
        { id: 's1', title: 't', prompt: 'p', success: 's', terms: ['없는용어'], options: [{ id: 'a', label: 'A', hint: 'h' }] },
        { id: 's1', title: 't', prompt: 'p', success: 's', options: [{ id: 'a', label: 'A' }, { id: 'a', label: 'B', hint: 'h' }] },
      ],
    },
  ];
  const errors = validateScenarios(bad, (id) => Boolean(getTerm(id)));
  assert.ok(errors.some((e) => e.includes('팁 3개')));
  assert.ok(errors.some((e) => e.includes('5개 이상')));
  assert.ok(errors.some((e) => e.includes('중복된 단계 id')));
  assert.ok(errors.some((e) => e.includes('정답 버튼이 없습니다')));
  assert.ok(errors.some((e) => e.includes('오답 힌트가 없습니다')));
  assert.ok(errors.some((e) => e.includes('없는 용어')));
  assert.ok(errors.some((e) => e.includes('중복된 버튼 id')));
});

test('5개 시나리오 모두 정답 버튼만 눌러 끝까지 완주한다', () => {
  for (const scenario of SCENARIOS) {
    let run = createRun(scenario.id);
    let guard = 0;
    while (run.status !== 'done') {
      assert.ok(guard < 100, `${scenario.id} 무한 반복`);
      guard += 1;
      const step = getCurrentStep(run);
      assert.ok(step, `${scenario.id} 단계가 있어야 함`);
      const correct = step.options.find((o) => o.correct);
      assert.ok(correct, `${scenario.id}.${step.id} 정답 버튼`);
      const result = chooseOption(run, correct.id);
      assert.equal(result.outcome, 'correct');
      assert.ok(result.feedback && result.feedback.length > 0);
      run = result.run;
      assert.ok(run.stepIndex >= guard - 1, '단계가 뒤로 가지 않음');
      assert.equal(run.wrongAtStep, 0);
    }
    assert.equal(run.status, 'done');
    assert.equal(run.mistakes, 0);
    assert.equal(run.history.length, guard);
    assert.ok(run.history.every((h) => h.correct));
    assert.equal(getCurrentStep(run), null);
    assert.equal(getHint(run), null);
    const progress = getProgress(run);
    const actualSteps = run.history.filter((h) => h.correct === true).length;
    assert.equal(progress.completed, true);
    assert.equal(progress.stepNumber, actualSteps);
    assert.equal(progress.total, actualSteps);
    assert.equal(progress.ratio, 1);
    const summary = summarizeRun(run);
    assert.equal(summary.status, 'done');
    assert.equal(summary.tips.length, 3);
    assert.equal(summary.title, scenario.title);
  }
});

test('진행 도트: 단계 번호와 총 단계 수가 맞다', () => {
  const scenario = getScenario('cafe');
  let run = createRun('cafe');
  let p = getProgress(run);
  assert.equal(p.stepNumber, 1);
  assert.equal(p.total, scenario.steps.length);
  assert.equal(p.completed, false);
  assert.equal(p.ratio, 0);
  const firstCorrect = getHint(run);
  run = chooseOption(run, firstCorrect.id).run;
  p = getProgress(run);
  assert.equal(p.stepNumber, 2);
  assert.equal(p.ratio, 1 / scenario.steps.length);
});

test('5개 시나리오 진행 단계 번호가 시작부터 완료까지 1씩 연속 증가한다', () => {
  for (const scenario of SCENARIOS) {
    let run = createRun(scenario.id);
    let previous = 0;
    let guard = 0;
    while (run.status !== 'done') {
      assert.ok(guard < 100, `${scenario.id} 무한 반복`);
      guard += 1;
      const p = getProgress(run);
      assert.equal(p.stepNumber, previous + 1, `${scenario.id} ${guard}번째 화면 단계 번호`);
      assert.ok(p.stepNumber <= p.total, `${scenario.id} 단계 번호가 총 단계 수를 넘지 않음`);
      assert.equal(p.completed, false);
      previous = p.stepNumber;
      const step = getCurrentStep(run);
      const correct = step.options.find((o) => o.correct);
      run = chooseOption(run, correct.id).run;
    }
    const end = getProgress(run);
    assert.equal(end.completed, true);
    assert.equal(end.stepNumber, previous, `${scenario.id} 완료 화면에서도 번호가 건너뛰지 않음`);
    assert.equal(end.total, previous, `${scenario.id} 실제 거쳐 간 화면 수와 총 단계 수가 같음`);
    assert.equal(end.stepNumber, run.history.length);
  }
});

test('분기 시나리오(무인민원발급기 지문·병원 지문)도 단계 번호가 연속된다', () => {
  const docBase = advanceTo(createRun('kiosk-doc'), 'verify-method');
  const docBefore = getProgress(docBase);
  assert.equal(docBefore.stepNumber, 6);
  const docFinger = chooseOption(docBase, 'finger').run;
  const docAfter = getProgress(docFinger);
  assert.equal(docAfter.stepNumber, docBefore.stepNumber + 1);
  assert.equal(docAfter.total, docBefore.total, '같은 길이의 분기라 총 단계 수 유지');
  const docDone = finishWithCorrect(docFinger);
  const docEnd = getProgress(docDone);
  assert.equal(docEnd.stepNumber, docEnd.total);
  assert.equal(docEnd.stepNumber, docDone.history.length);
  assert.ok(docEnd.stepNumber > docAfter.stepNumber, '지문 분기도 끝까지 1씩 증가');
  assert.equal(docDone.history.length, 11, '무인민원발급기 실제 화면 11개');

  const hospitalBase = advanceTo(createRun('hospital'), 'identity');
  const hospitalBefore = getProgress(hospitalBase);
  assert.equal(hospitalBefore.stepNumber, 3);
  const fingerStep = chooseOption(hospitalBase, 'finger').run;
  const afterFinger = getProgress(fingerStep);
  assert.equal(getCurrentStep(fingerStep).id, 'hospital-fingerprint');
  assert.equal(afterFinger.stepNumber, hospitalBefore.stepNumber + 1, '지문 단계로 넘어가도 번호는 1 증가');
  assert.equal(afterFinger.stepNumber, 4);
  const hospitalDone = finishWithCorrect(fingerStep);
  const hospitalEnd = getProgress(hospitalDone);
  assert.equal(hospitalEnd.stepNumber, hospitalEnd.total);
  assert.equal(hospitalEnd.stepNumber, hospitalDone.history.length);
  assert.equal(hospitalDone.history.length, 12);
  assert.equal(formatCompletionStats(summarizeRun(hospitalDone)), '12단계를 한 번에 다 맞혔어요!');
});

test('정답 보기 사용 여부에 따라 완료 문구가 달라지고 감점은 없다', () => {
  const noHint = finishWithCorrect(createRun('cafe'));
  assert.equal(noHint.mistakes, 0);
  assert.equal(noHint.hintUsed, false);
  assert.equal(formatCompletionStats(summarizeRun(noHint)), '10단계를 한 번에 다 맞혔어요!');

  let hinted = createRun('cafe');
  const before = getCurrentStep(hinted);
  hinted = revealHint(hinted);
  assert.equal(hinted.hintUsed, true);
  assert.equal(hinted.mistakes, 0, '정답 보기는 감점하지 않음');
  assert.equal(hinted.stepIndex, 0, '정답 보기는 단계를 넘기지 않음');
  assert.equal(getCurrentStep(hinted).id, before.id);
  hinted = finishWithCorrect(hinted);
  const info = summarizeRun(hinted);
  assert.equal(info.hintUsed, true);
  assert.equal(info.mistakes, 0);
  const text = formatCompletionStats(info);
  assert.equal(text.includes('한 번에 다 맞혔어요'), false, '정답을 본 경우 기존 만점 문구 금지');
  assert.ok(text.includes('정답을 보며'), text);

  // 3번 오답 뒤 자동으로 보여 준 정답 안내도 같은 기준으로 기록된다
  let auto = createRun('cafe');
  auto = chooseOption(auto, getHint(auto).id).run;
  const step = getCurrentStep(auto);
  const wrong = step.options.find((o) => !o.correct && !o.neutral);
  let result;
  for (let i = 0; i < HINT_AFTER_WRONG; i += 1) {
    result = chooseOption(auto, wrong.id);
    auto = result.run;
  }
  assert.equal(result.showHint, true);
  assert.equal(auto.hintUsed, true);
  const autoDone = finishWithCorrect(auto);
  const autoInfo = summarizeRun(autoDone);
  assert.equal(autoInfo.hintUsed, true);
  assert.equal(autoInfo.mistakes, HINT_AFTER_WRONG);
  assert.equal(formatCompletionStats(autoInfo).includes('한 번에 다 맞혔어요'), false);

  // 정답 보기 없이 한 번 틀린 경우는 기존 문구 유지
  let wrongOnce = chooseOption(createRun('cafe'), 'touch').run;
  const s2 = getCurrentStep(wrongOnce);
  wrongOnce = chooseOption(wrongOnce, s2.options.find((o) => !o.correct && !o.neutral).id).run;
  wrongOnce = finishWithCorrect(wrongOnce);
  assert.equal(wrongOnce.hintUsed, false);
  assert.equal(formatCompletionStats(summarizeRun(wrongOnce)), '10단계 중 1번 헤맸지만 끝까지 해냈어요!');
});

test('오답을 누르면 감점 없이 같은 단계에 머물고 부드러운 힌트를 보여 준다', () => {
  let run = chooseOption(createRun('cafe'), 'touch').run;
  const step = getCurrentStep(run);
  const wrong = step.options.find((o) => !o.correct && !o.neutral);
  const result = chooseOption(run, wrong.id);
  assert.equal(result.outcome, 'wrong');
  assert.equal(result.run.stepIndex, 1, '단계가 넘어가지 않음');
  assert.equal(result.run.wrongAtStep, 1);
  assert.equal(result.run.mistakes, 1);
  assert.equal(result.run.status, 'playing');
  assert.equal(result.showHint, false);
  assert.ok(result.feedback.length > 5, '힌트 문구가 있어야 함');
  assert.equal(result.done, false);
  assert.equal(result.nextStep, null);
  // 원래 run은 바뀌지 않는다(순수 함수)
  assert.equal(run.wrongAtStep, 0);
  assert.equal(run.mistakes, 0);
  assert.equal(run.history.length, 1);
});

test('세 번 틀리면 정답 깜빡임 안내를 보여 주고, 맞히면 오답 횟수가 초기화된다', () => {
  let run = chooseOption(createRun('cafe'), 'touch').run;
  const step = getCurrentStep(run);
  const wrong = step.options.find((o) => !o.correct && !o.neutral);
  let result;
  for (let i = 1; i <= HINT_AFTER_WRONG; i += 1) {
    result = chooseOption(run, wrong.id);
    run = result.run;
    assert.equal(result.showHint, i === HINT_AFTER_WRONG, `${i}번째`);
  }
  assert.equal(result.showHint, true);
  assert.equal(run.wrongAtStep, HINT_AFTER_WRONG);
  assert.equal(run.mistakes, HINT_AFTER_WRONG);
  const hint = getHint(run);
  assert.ok(hint && hint.correct, '정답 버튼을 알려 준다');

  const ok = chooseOption(run, hint.id);
  assert.equal(ok.outcome, 'correct');
  assert.equal(ok.run.stepIndex, 2);
  assert.equal(ok.run.wrongAtStep, 0);
  assert.equal(ok.run.mistakes, HINT_AFTER_WRONG, '누적 실수는 유지');
});

test('다시 연습하면 새 run이 처음부터 시작된다', () => {
  let run = createRun('ticket');
  run = chooseOption(run, getHint(run).id).run;
  assert.equal(run.stepIndex, 1);
  const fresh = createRun('ticket');
  assert.equal(fresh.stepIndex, 0);
  assert.equal(fresh.mistakes, 0);
  assert.equal(fresh.history.length, 0);
});

test('잘못된 입력은 RangeError를 던진다', () => {
  assert.throws(() => createRun('no-such'), RangeError);
  const run = createRun('cafe');
  assert.throws(() => chooseOption(run, 'no-such-option'), RangeError);
  assert.throws(() => chooseOption({ ...run, status: 'done' }, 'touch'), RangeError);
  assert.throws(() => getProgress({ ...run, scenarioId: 'nope' }), RangeError);
  assert.throws(() => buildShareUrl('https://example.test/', 'nope'), RangeError);
});

test('공유 링크: ?scenario= 읽기와 만들기', () => {
  assert.equal(parseScenarioParam('?scenario=cafe'), 'cafe');
  assert.equal(parseScenarioParam('scenario=hospital'), 'hospital');
  assert.equal(parseScenarioParam('?scenario=no-such'), null);
  assert.equal(parseScenarioParam(''), null);
  assert.equal(parseScenarioParam(null), null);
  assert.equal(buildShareUrl('https://jjoljjol.github.io/kiosk-practice/', 'ticket'), 'https://jjoljjol.github.io/kiosk-practice/?scenario=ticket');
  assert.equal(buildShareUrl('https://x.test/app/?scenario=cafe#top', 'burger'), 'https://x.test/app/?scenario=burger');
});

test('화면 구성: 연습 하단·완료 화면에서 공통 메뉴 사전 탭으로 갈 수 있다', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const practiceStart = html.indexOf('id="practice-view"');
  const completeStart = html.indexOf('id="complete-view"');
  const panelEnd = html.indexOf('id="panel-cheatsheet"');
  assert.ok(practiceStart > -1 && completeStart > practiceStart && panelEnd > completeStart);
  const practiceBlock = html.slice(practiceStart, completeStart);
  const completeBlock = html.slice(completeStart, panelEnd);
  assert.ok(practiceBlock.includes('data-open-cheatsheet'), '시나리오 하단에 사전 진입 버튼');
  assert.ok(completeBlock.includes('data-open-cheatsheet'), '완료 화면에 사전 진입 버튼');
  assert.ok(html.includes('role="tab"') && html.includes('aria-controls="panel-cheatsheet"'));
  assert.ok(html.includes('id="cheat-query"') && html.includes('id="cheat-list"') && html.includes('id="cheat-categories"'));
  assert.ok(html.includes('role="tabpanel"') && html.includes('id="panel-cheatsheet"'));
  assert.ok(practiceBlock.includes('id="tts-speak"') && practiceBlock.includes('id="tts-stop"'));
  assert.ok(html.includes('data-size="xlarge"') && html.includes('id="tts-enabled"'));
  // 연습 중에는 광고가 없다: 광고 자리는 목록 화면 아래 1개만, hidden 상태
  const adSlots = html.match(/class="ad-slot"/g) || [];
  assert.equal(adSlots.length, 1);
  assert.ok(/<aside class="ad-slot" hidden/.test(html));
  const homeStart = html.indexOf('id="home-view"');
  assert.ok(html.slice(homeStart, practiceStart).includes('ad-slot'), '광고 자리는 목록 화면에만');
  assert.ok(!practiceBlock.includes('ad-slot') && !completeBlock.includes('ad-slot'));
  assert.ok(html.includes('id="neutral-note"'), '중립 선택 안내 요소가 있어야 함');
  assert.ok(!html.includes('google-adsense-account'), 'AdSense 메타가 없어야 함');
  assert.ok(!html.includes('pagead2.googlesyndication.com'), 'AdSense 스크립트가 없어야 함');
  assert.ok(!html.includes('adsbygoogle'), 'AdSense 코드가 없어야 함');
});

test('PWA: 서비스 워커 캐시가 범프되고 새 모듈을 포함한다', () => {
  const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  assert.match(sw, /const CACHE = 'aiorsi-kiosk-practice-v0\.2\.3'/);
  for (const file of ['./kiosk-terms.js', './scenarios.js', './scenarios-more.js', './kiosk-core.js', './app.js', './styles.css', './index.html']) {
    assert.ok(sw.includes(`'${file}'`), `SHELL에 ${file} 필요`);
  }
  const manifest = JSON.parse(readFileSync(new URL('./manifest.webmanifest', import.meta.url), 'utf8'));
  assert.match(manifest.lang, /ko/);
});

function advanceTo(run, targetId) {
  let guard = 0;
  while (getCurrentStep(run) && getCurrentStep(run).id !== targetId) {
    assert.ok(guard < 30, `${targetId} 단계까지 너무 오래 걸림`);
    guard += 1;
    const step = getCurrentStep(run);
    const correct = step.options.find((o) => o.correct);
    run = chooseOption(run, correct.id).run;
  }
  assert.ok(getCurrentStep(run), `${targetId} 단계가 있어야 함`);
  return run;
}

function finishWithCorrect(run) {
  let guard = 0;
  while (run.status !== 'done') {
    assert.ok(guard < 30, '완주 무한 반복');
    guard += 1;
    const step = getCurrentStep(run);
    const correct = step.options.find((o) => o.correct);
    run = chooseOption(run, correct.id).run;
  }
  return run;
}

test('IC칩 방향을 절대 규칙으로 단정하는 문구가 없다', () => {
  const files = ['scenarios.js', 'scenarios-more.js', 'kiosk-terms.js', 'index.html', 'README.md', 'privacy.html'];
  const all = files.map((name) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8')).join('\n');
  const banned = [
    /IC칩을\s*아래로/,
    /IC칩이\s*아래쪽/,
    /IC칩[^\n]{0,20}(?:아래|위)쪽?/,
    /(?:아래쪽|위쪽)[^\n]{0,15}향하/,
    /카드를\s*(?:아래|위)로\s*넣/,
    /chip-(?:down|up)/,
    /일반적으로\s*위쪽/,
  ];
  for (const re of banned) assert.doesNotMatch(all, re, `남은 단정 표현: ${re}`);
  assert.match(all, /기기에 표시된 그림 방향/);
  assert.match(all, /안내등/);
});

test('무인민원발급기: 200원 수수료 고지와 실제 흐름 단계가 있다', () => {
  const doc = getScenario('kiosk-doc');
  assert.deepEqual(doc.steps.map((s) => s.id), [
    'start', 'document', 'copies', 'fee', 'identity', 'verify-method', 'id-card', 'fingerprint', 'pay-method', 'card-insert', 'print', 'collect',
  ]);
  const blob = JSON.stringify(doc);
  assert.ok(!blob.includes('500원'), '옛 500원 수수료가 남으면 안 됨');
  assert.match(blob, /무인발급기 기준 200원\(지자체에 따라 다를 수 있음\)/);
  assert.match(blob, /창구[^\n]{0,20}400원/);
  assert.match(blob, /지자체 조례/);
  assert.ok(doc.steps.find((s) => s.id === 'copies').prompt.includes('부수'));
  assert.ok(doc.steps.find((s) => s.id === 'identity').prompt.includes('주민등록번호'));
  assert.ok(doc.steps.find((s) => s.id === 'pay-method').prompt.includes('신용카드'));
});

test('무인민원발급기: 신분증과 지문 분기가 각자 다른 단계로 이어진다', () => {
  const base = advanceTo(createRun('kiosk-doc'), 'verify-method');
  const method = getCurrentStep(base);
  const cardOpt = method.options.find((o) => o.id === 'card-scan');
  const fingerOpt = method.options.find((o) => o.id === 'finger');
  assert.ok(cardOpt.correct && fingerOpt.correct, '두 방법 모두 본인 확인 수단');

  const cardResult = chooseOption(base, 'card-scan');
  assert.equal(cardResult.outcome, 'correct');
  assert.equal(getCurrentStep(cardResult.run).id, 'id-card');
  const cardDone = finishWithCorrect(cardResult.run);
  assert.equal(cardDone.status, 'done');
  assert.equal(cardDone.mistakes, 0);
  assert.ok(cardDone.history.some((h) => h.stepId === 'id-card'));
  assert.ok(!cardDone.history.some((h) => h.stepId === 'fingerprint'));

  const fingerResult = chooseOption(base, 'finger');
  assert.equal(fingerResult.outcome, 'correct');
  assert.equal(getCurrentStep(fingerResult.run).id, 'fingerprint');
  const fingerDone = finishWithCorrect(fingerResult.run);
  assert.equal(fingerDone.status, 'done');
  assert.equal(fingerDone.mistakes, 0);
  assert.ok(fingerDone.history.some((h) => h.stepId === 'fingerprint'));
  assert.ok(!fingerDone.history.some((h) => h.stepId === 'id-card'));
});

test('중립 선택(직원 호출·언어 선택)은 mistakes를 올리지 않는다', () => {
  for (const scenario of SCENARIOS) {
    const start = scenario.steps[0];
    for (const opt of start.options) {
      if (opt.id === 'lang' || opt.id === 'call') assert.equal(opt.neutral, true, `${scenario.id}.${opt.id}`);
    }
  }
  const run = createRun('cafe');
  const call = getCurrentStep(run).options.find((o) => o.id === 'call');
  assert.equal(call.neutral, true);
  const result = chooseOption(run, 'call');
  assert.equal(result.outcome, 'neutral');
  assert.equal(result.run.stepIndex, 0);
  assert.equal(result.run.mistakes, 0);
  assert.equal(result.run.wrongAtStep, 0);
  assert.equal(result.run.status, 'playing');
  assert.ok(result.feedback.length > 0);
  assert.equal(run.mistakes, 0, '원래 run은 바뀌지 않음');

  // 실제로 틀린 선택은 계속 오답으로 남는다
  let wrongRun = chooseOption(createRun('cafe'), 'touch').run;
  const wrong = chooseOption(wrongRun, 'store');
  assert.equal(wrong.outcome, 'wrong');
  assert.equal(wrong.run.mistakes, 1);

  const app = readFileSync(new URL('./app.js', import.meta.url), 'utf8');
  assert.ok(app.includes("result.outcome === 'neutral'"));
  assert.ok(app.includes('점수에 들어가지 않아요'));
});

test('병원: 본인 확인과 의료진 선택 단계가 실제 순서로 들어 있다', () => {
  const hospital = getScenario('hospital');
  const ids = hospital.steps.map((s) => s.id);
  assert.ok(ids.indexOf('identity') > ids.indexOf('visit-type'));
  assert.ok(ids.indexOf('identity') < ids.indexOf('department'));
  assert.ok(ids.indexOf('doctor') > ids.indexOf('department'));
  assert.ok(ids.indexOf('doctor') < ids.indexOf('reception'));
  const identity = hospital.steps.find((s) => s.id === 'identity');
  assert.ok(identity.options.find((o) => o.id === 'rrn' && o.correct));
  assert.ok(identity.options.find((o) => o.id === 'card' && o.correct));
  assert.ok(identity.options.find((o) => o.id === 'finger' && o.correct));

  const base = advanceTo(createRun('hospital'), 'identity');
  assert.equal(getCurrentStep(chooseOption(base, 'rrn').run).id, 'department');
  assert.equal(getCurrentStep(chooseOption(base, 'card').run).id, 'department');
  const finger = chooseOption(base, 'finger');
  assert.equal(getCurrentStep(finger.run).id, 'hospital-fingerprint');
  assert.equal(getCurrentStep(chooseOption(finger.run, 'hold').run).id, 'department');
  assert.equal(finishWithCorrect(finger.run).mistakes, 0);
});

test('서비스 워커는 network-first이고 오프라인 fallback을 쓴다', () => {
  const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  const handler = sw.slice(sw.indexOf("self.addEventListener('fetch'"));
  assert.ok(handler.includes('fetch(req)'), '네트워크 요청을 먼저 보냄');
  assert.ok(handler.indexOf('fetch(req)') < handler.indexOf('caches.match(req)'), '캐시보다 네트워크가 먼저');
  assert.ok(!handler.includes('caches.match(req).then((hit) => hit || fetch'), 'cache-first가 아님');
  assert.ok(handler.includes("req.mode === 'navigate'"));
  assert.ok(handler.includes("caches.match('./index.html')"));
  assert.ok(sw.includes("const CACHE = 'aiorsi-kiosk-practice-v0.2.3'"));
});
