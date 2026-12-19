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
  getCurrentStep,
  getHint,
  getProgress,
  parseScenarioParam,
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
      assert.equal(run.stepIndex, guard, '단계가 하나씩 진행됨');
      assert.equal(run.wrongAtStep, 0);
    }
    assert.equal(run.status, 'done');
    assert.equal(run.mistakes, 0);
    assert.equal(run.history.length, scenario.steps.length);
    assert.ok(run.history.every((h) => h.correct));
    assert.equal(getCurrentStep(run), null);
    assert.equal(getHint(run), null);
    const progress = getProgress(run);
    assert.equal(progress.completed, true);
    assert.equal(progress.stepNumber, scenario.steps.length);
    assert.equal(progress.total, scenario.steps.length);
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

test('오답을 누르면 감점 없이 같은 단계에 머물고 부드러운 힌트를 보여 준다', () => {
  let run = createRun('cafe');
  const step = getCurrentStep(run);
  const wrong = step.options.find((o) => !o.correct);
  const result = chooseOption(run, wrong.id);
  assert.equal(result.outcome, 'wrong');
  assert.equal(result.run.stepIndex, 0, '단계가 넘어가지 않음');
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
  assert.equal(run.history.length, 0);
});

test('세 번 틀리면 정답 깜빡임 안내를 보여 주고, 맞히면 오답 횟수가 초기화된다', () => {
  let run = createRun('cafe');
  const step = getCurrentStep(run);
  const wrong = step.options.find((o) => !o.correct);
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
  assert.equal(ok.run.stepIndex, 1);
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
  assert.ok(html.includes('google-adsense-account'));
});

test('PWA: 서비스 워커 캐시가 범프되고 새 모듈을 포함한다', () => {
  const sw = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
  assert.match(sw, /const CACHE = 'aiorsi-kiosk-practice-v0\.2\.1'/);
  for (const file of ['./kiosk-terms.js', './scenarios.js', './scenarios-more.js', './kiosk-core.js', './app.js', './styles.css', './index.html']) {
    assert.ok(sw.includes(`'${file}'`), `SHELL에 ${file} 필요`);
  }
  const manifest = JSON.parse(readFileSync(new URL('./manifest.webmanifest', import.meta.url), 'utf8'));
  assert.match(manifest.lang, /ko/);
});
