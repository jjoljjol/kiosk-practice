// 키오스크 연습 상태 머신 (DOM 없이 동작하는 순수 함수)
// run = { scenarioId, stepIndex, wrongAtStep, mistakes, status: 'playing'|'done', history: [] }

import { getScenario, SCENARIOS } from './scenarios.js';

export const HINT_AFTER_WRONG = 3;

export function createRun(scenarioId) {
  const scenario = getScenario(scenarioId);
  if (!scenario) throw new RangeError(`알 수 없는 시나리오: ${scenarioId}`);
  return {
    scenarioId,
    stepIndex: 0,
    wrongAtStep: 0,
    mistakes: 0,
    status: 'playing',
    history: [],
  };
}

export function getRunScenario(run) {
  const scenario = getScenario(run && run.scenarioId);
  if (!scenario) throw new RangeError(`알 수 없는 시나리오: ${run && run.scenarioId}`);
  return scenario;
}

export function getCurrentStep(run) {
  if (!run || run.status === 'done') return null;
  const scenario = getRunScenario(run);
  return scenario.steps[run.stepIndex] || null;
}

export function getProgress(run) {
  const scenario = getRunScenario(run);
  const total = scenario.steps.length;
  const done = run.status === 'done';
  return {
    stepNumber: done ? total : Math.min(run.stepIndex + 1, total),
    total,
    completed: done,
    ratio: done ? 1 : run.stepIndex / total,
  };
}

// 버튼을 하나 고른다. 새 run을 반환하고 원래 run은 바꾸지 않는다.
export function chooseOption(run, optionId) {
  if (!run || run.status === 'done') throw new RangeError('이미 끝난 연습입니다');
  const scenario = getRunScenario(run);
  const step = scenario.steps[run.stepIndex];
  if (!step) throw new RangeError('단계를 찾을 수 없습니다');
  const option = step.options.find((o) => o.id === optionId);
  if (!option) throw new RangeError(`이 화면에 없는 버튼: ${optionId}`);

  if (option.correct) {
    const nextIndex = run.stepIndex + 1;
    const done = nextIndex >= scenario.steps.length;
    const nextRun = {
      ...run,
      stepIndex: nextIndex,
      wrongAtStep: 0,
      mistakes: run.mistakes,
      status: done ? 'done' : 'playing',
      history: [...run.history, { stepId: step.id, optionId: option.id, correct: true }],
    };
    return {
      run: nextRun,
      outcome: 'correct',
      option,
      step,
      feedback: step.success,
      showHint: false,
      done,
      nextStep: done ? null : scenario.steps[nextIndex],
    };
  }

  const wrongAtStep = run.wrongAtStep + 1;
  const nextRun = {
    ...run,
    wrongAtStep,
    mistakes: run.mistakes + 1,
    history: [...run.history, { stepId: step.id, optionId: option.id, correct: false }],
  };
  return {
    run: nextRun,
    outcome: 'wrong',
    option,
    step,
    feedback: option.hint || step.wrongHint,
    showHint: wrongAtStep >= HINT_AFTER_WRONG,
    done: false,
    nextStep: null,
  };
}

// "정답 보기" 또는 3번 틀렸을 때 보여 줄 정답 버튼
export function getHint(run) {
  const step = getCurrentStep(run);
  if (!step) return null;
  return step.options.find((o) => o.correct) || null;
}

export function summarizeRun(run) {
  const scenario = getRunScenario(run);
  return {
    scenarioId: scenario.id,
    title: scenario.title,
    doneTitle: scenario.doneTitle,
    doneText: scenario.doneText,
    tips: scenario.tips.slice(),
    total: scenario.steps.length,
    mistakes: run.mistakes,
    status: run.status,
  };
}

// 공유 링크용: ?scenario=<id> 읽기/만들기
export function parseScenarioParam(search) {
  const raw = String(search || '').replace(/^\?/, '');
  const value = new URLSearchParams(raw).get('scenario');
  if (!value) return null;
  return getScenario(value.trim()) ? value.trim() : null;
}

export function buildShareUrl(baseUrl, scenarioId) {
  if (!getScenario(scenarioId)) throw new RangeError(`알 수 없는 시나리오: ${scenarioId}`);
  const base = String(baseUrl || '').split('#')[0].split('?')[0];
  return `${base}?scenario=${encodeURIComponent(scenarioId)}`;
}

export { SCENARIOS };
