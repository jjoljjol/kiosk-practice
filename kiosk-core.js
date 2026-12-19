// 키오스크 연습 상태 머신 (DOM 없이 동작하는 순수 함수)
// run = { scenarioId, stepIndex, wrongAtStep, mistakes, hintUsed, status: 'playing'|'done', history: [] }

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
    hintUsed: false,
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

function nextStepIndex(scenario, stepIndex, option) {
  if (option && option.next) {
    const targetIndex = scenario.steps.findIndex((s) => s.id === option.next);
    if (targetIndex < 0) throw new RangeError(`다음 단계를 찾을 수 없습니다: ${option.next}`);
    return targetIndex;
  }
  return stepIndex + 1;
}

// 현재 단계부터 끝까지 실제로 거쳐 갈 화면 수. 분기에서는 먼저 나오는 정답 길을 따른다.
function remainingPathLength(scenario, stepIndex) {
  let count = 0;
  let idx = stepIndex;
  const seen = new Set();
  while (idx >= 0 && idx < scenario.steps.length && !seen.has(idx) && count < 200) {
    seen.add(idx);
    count += 1;
    const step = scenario.steps[idx];
    const correct = step.options.find((o) => o.correct);
    if (!correct) break;
    idx = nextStepIndex(scenario, idx, correct);
  }
  return count;
}

export function getProgress(run) {
  const scenario = getRunScenario(run);
  const completedSteps = run.history.filter((h) => h.correct === true).length;
  if (run.status === 'done') {
    const total = Math.max(completedSteps, 1);
    return { stepNumber: total, total, completed: true, ratio: 1 };
  }
  if (!scenario.steps[run.stepIndex]) {
    const total = Math.max(completedSteps, 1);
    return { stepNumber: total, total, completed: false, ratio: 1 };
  }
  const total = completedSteps + remainingPathLength(scenario, run.stepIndex);
  return {
    stepNumber: completedSteps + 1,
    total,
    completed: false,
    ratio: total ? completedSteps / total : 0,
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

  if (option.neutral) {
    const nextRun = {
      ...run,
      history: [...run.history, { stepId: step.id, optionId: option.id, correct: null, neutral: true }],
    };
    return {
      run: nextRun,
      outcome: 'neutral',
      option,
      step,
      feedback: option.hint || '이 선택은 점수에 들어가지 않아요.',
      showHint: false,
      done: false,
      nextStep: null,
    };
  }

  if (option.correct) {
    let nextIndex = run.stepIndex + 1;
    if (option.next) {
      const targetIndex = scenario.steps.findIndex((s) => s.id === option.next);
      if (targetIndex < 0) throw new RangeError(`다음 단계를 찾을 수 없습니다: ${option.next}`);
      nextIndex = targetIndex;
    }
    const done = nextIndex >= scenario.steps.length;
    const nextRun = {
      ...run,
      hintUsed: Boolean(run.hintUsed),
      stepIndex: done ? scenario.steps.length : nextIndex,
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
  const showHint = wrongAtStep >= HINT_AFTER_WRONG;
  const nextRun = {
    ...run,
    wrongAtStep,
    mistakes: run.mistakes + 1,
    hintUsed: Boolean(run.hintUsed) || showHint,
    history: [...run.history, { stepId: step.id, optionId: option.id, correct: false }],
  };
  return {
    run: nextRun,
    outcome: 'wrong',
    option,
    step,
    feedback: option.hint || step.wrongHint,
    showHint,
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

// "정답 보기" 버튼을 눌렀을 때 정답을 본 사실을 기록한다.
export function revealHint(run) {
  if (!run || run.status === 'done') return run;
  if (run.hintUsed) return run;
  return { ...run, hintUsed: true };
}

export function summarizeRun(run) {
  const scenario = getRunScenario(run);
  const traversed = run.history.filter((h) => h.correct === true).length;
  return {
    scenarioId: scenario.id,
    title: scenario.title,
    doneTitle: scenario.doneTitle,
    doneText: scenario.doneText,
    tips: scenario.tips.slice(),
    total: run.status === 'done' && traversed > 0 ? traversed : scenario.steps.length,
    mistakes: run.mistakes,
    hintUsed: Boolean(run.hintUsed),
    status: run.status,
  };
}

// 완료 화면 문구. 정답을 본 경우(직접 누름·3번 오답 뒤 자동 안내 모두)에는 다른 격려 문구를 쓴다.
export function formatCompletionStats(info) {
  const total = info.total;
  const mistakes = info.mistakes || 0;
  if (info.hintUsed) {
    if (mistakes > 0) return `${total}단계를 정답을 보며 ${mistakes}번 헤맸지만 끝까지 해냈어요!`;
    return `${total}단계를 정답을 보며 끝까지 해냈어요! 다음에는 혼자서도 해봐요.`;
  }
  if (mistakes > 0) return `${total}단계 중 ${mistakes}번 헤맸지만 끝까지 해냈어요!`;
  return `${total}단계를 한 번에 다 맞혔어요!`;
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
