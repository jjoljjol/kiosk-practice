import { BRAND, formatPageTitle } from './app-core.js';
import { TERM_CATEGORIES, TERMS, getTerm, searchTerms } from './kiosk-terms.js';
import { SCENARIOS, getScenario } from './scenarios.js';
import {
  buildShareUrl,
  chooseOption,
  createRun,
  getCurrentStep,
  getHint,
  getProgress,
  getRunScenario,
  parseScenarioParam,
  summarizeRun,
} from './kiosk-core.js';

const SETTINGS_KEY = 'kiosk-practice:settings';
const DONE_KEY = 'kiosk-practice:done';

const $ = (sel) => document.querySelector(sel);

// ── 브랜드·제목 ───────────────────────────────────────────────
document.title = formatPageTitle(document.body.dataset.appTitle || document.title);
for (const node of document.querySelectorAll('[data-brand]')) node.textContent = BRAND;

// ── 저장 (localStorage, 기기 안에서만) ─────────────────────────
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 저장을 못 해도 연습은 계속된다 */
  }
}

const settings = { tts: true, textSize: 'normal', ...readJson(SETTINGS_KEY, {}) };
let doneList = readJson(DONE_KEY, []);
if (!Array.isArray(doneList)) doneList = [];

function saveSettings() {
  writeJson(SETTINGS_KEY, settings);
}
function applySettings() {
  if (!['normal', 'large', 'xlarge'].includes(settings.textSize)) settings.textSize = 'normal';
  document.documentElement.dataset.size = settings.textSize;
  for (const btn of document.querySelectorAll('.size-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.size === settings.textSize));
  }
  const ttsBox = $('#tts-enabled');
  if (ttsBox) ttsBox.checked = Boolean(settings.tts);
}
function markDone(scenarioId) {
  if (!doneList.includes(scenarioId)) {
    doneList = [...doneList, scenarioId];
    writeJson(DONE_KEY, doneList);
  }
}

// ── TTS (ko-KR, 브라우저 내장 음성만 사용) ─────────────────────
function canSpeak() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}
function stopSpeaking() {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}
function speak(text) {
  if (!settings.tts || !text || !canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = 'ko-KR';
    utter.rate = 0.92;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
  } catch {
    /* 음성을 못 쓰면 글자만 보여 준다 */
  }
}

// ── DOM 도우미 ────────────────────────────────────────────────
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, value);
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child == null) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}
function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

// ── 탭 ────────────────────────────────────────────────────────
const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
const panels = { practice: $('#panel-practice'), cheatsheet: $('#panel-cheatsheet') };

function switchTab(name) {
  const target = name === 'cheatsheet' ? 'cheatsheet' : 'practice';
  for (const btn of tabButtons) {
    const active = btn.dataset.tab === target;
    btn.setAttribute('aria-selected', String(active));
    btn.tabIndex = active ? 0 : -1;
  }
  for (const [key, panel] of Object.entries(panels)) panel.hidden = key !== target;
  if (target === 'cheatsheet') {
    renderCheatsheet();
    $('#cheat-query')?.focus({ preventScroll: false });
  }
}
for (const btn of tabButtons) {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  btn.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = event.key === 'ArrowRight' ? 0 : 1;
    tabButtons[next].focus();
    switchTab(tabButtons[next].dataset.tab);
  });
}
for (const btn of document.querySelectorAll('[data-open-cheatsheet]')) {
  btn.addEventListener('click', () => switchTab('cheatsheet'));
}
for (const btn of document.querySelectorAll('[data-tab-go]')) {
  btn.addEventListener('click', () => switchTab(btn.dataset.tabGo));
}

// ── 설정 UI ───────────────────────────────────────────────────
for (const btn of document.querySelectorAll('.size-btn')) {
  btn.addEventListener('click', () => {
    settings.textSize = btn.dataset.size;
    saveSettings();
    applySettings();
  });
}
$('#tts-enabled').addEventListener('change', (event) => {
  settings.tts = event.target.checked;
  saveSettings();
  if (!settings.tts) stopSpeaking();
});
$('#tts-speak').addEventListener('click', () => {
  if (view === 'practice' && run) {
    const scenario = getRunScenario(run);
    const step = getCurrentStep(run);
    if (step) speak(stepText(scenario, step));
  } else if (view === 'complete' && run) {
    const info = summarizeRun(run);
    speak(`${info.doneTitle} ${info.doneText}`);
  }
});
$('#tts-stop').addEventListener('click', stopSpeaking);

// ── 연습 화면 ─────────────────────────────────────────────────
const homeView = $('#home-view');
const practiceView = $('#practice-view');
const completeView = $('#complete-view');

let run = null;
let view = 'home';
let nextTimer = null;
let lastFocused = null;

function scenarioStepText(step) {
  const optionLabels = step.options.map((o) => o.label).join(', ');
  return `${step.title}. ${step.prompt} 버튼은 ${optionLabels}.`;
}
function stepText(scenario, step) {
  return `${scenario.title} 연습. ${scenarioStepText(step)}`;
}

function showHomeView() {
  clearTimeout(nextTimer);
  stopSpeaking();
  run = null;
  view = 'home';
  homeView.hidden = false;
  practiceView.hidden = true;
  completeView.hidden = true;
  renderScenarioList();
  history.replaceState(null, '', location.pathname);
}
function setView(next) {
  view = next;
  homeView.hidden = next !== 'home';
  practiceView.hidden = next !== 'practice';
  completeView.hidden = next !== 'complete';
}

function renderScenarioList() {
  const list = $('#scenario-list');
  clear(list);
  for (const s of SCENARIOS) {
    const done = doneList.includes(s.id);
    const card = el('article', { class: `scenario-card${done ? ' done-flag' : ''}` }, [
      el('div', { class: 'scenario-head' }, [
        el('h3', { text: s.title }),
        done ? el('span', { class: 'scenario-flag', text: '연습 완료 ✓' }) : null,
      ]),
      el('p', { class: 'scenario-summary', text: s.summary }),
      el('p', { class: 'scenario-goal', text: `흐름: ${s.goal}` }),
      el('button', {
        type: 'button',
        class: 'btn btn-primary scenario-start',
        text: done ? '다시 연습하기' : `연습 시작하기 (${s.steps.length}단계)`,
        onclick: () => startScenario(s.id),
      }),
    ]);
    list.append(card);
  }
}

function startScenario(scenarioId) {
  const scenario = getScenario(scenarioId);
  if (!scenario) return;
  clearTimeout(nextTimer);
  stopSpeaking();
  run = createRun(scenarioId);
  setView('practice');
  history.replaceState(null, '', buildShareUrl(location.href, scenarioId));
  $('#kiosk-scenario-title').textContent = scenario.title;
  $('#share-status').textContent = '';
  $('#share-status-2').textContent = '';
  renderStep();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderTerms(step) {
  const wrap = $('#step-terms');
  clear(wrap);
  for (const termId of step.terms || []) {
    const term = getTerm(termId);
    if (!term) continue;
    wrap.append(el('div', { class: 'term-chip' }, [
      el('strong', { text: term.term }),
      el('span', { text: term.plain }),
    ]));
  }
  wrap.hidden = !wrap.childNodes.length;
}

function renderDots(progress) {
  const dots = $('#progress-dots');
  clear(dots);
  for (let i = 0; i < progress.total; i += 1) {
    let cls = 'dot';
    if (progress.completed || i < progress.stepNumber - 1) cls += ' is-done';
    else if (i === progress.stepNumber - 1) cls += ' is-current';
    dots.append(el('span', { class: cls }));
  }
}

function renderStep() {
  if (!run) return;
  const scenario = getRunScenario(run);
  const step = getCurrentStep(run);
  if (!step) return showComplete();
  const progress = getProgress(run);

  $('#step-sub').textContent = step.sub || '';
  $('#step-title').textContent = step.title;
  const prompt = $('#step-prompt');
  prompt.textContent = step.prompt;
  renderTerms(step);
  renderDots(progress);
  $('#progress-text').textContent = `${progress.stepNumber} / ${progress.total} 단계`;

  const feedback = $('#feedback');
  feedback.hidden = true;
  feedback.textContent = '';
  feedback.classList.remove('is-ok');
  const hintBox = $('#hint-bubble');
  hintBox.hidden = true;
  hintBox.textContent = '';
  const neutralNote = $('#neutral-note');
  if (neutralNote) neutralNote.hidden = !step.options.some((o) => o.neutral);

  const optionsWrap = $('#options');
  clear(optionsWrap);
  for (const opt of step.options) {
    const btn = el('button', { type: 'button', class: 'option-btn', 'data-option-id': opt.id }, [
      el('span', { class: 'opt-label', text: opt.label }),
      opt.sub ? el('span', { class: 'opt-sub', text: opt.sub }) : null,
    ]);
    btn.addEventListener('click', () => handleChoice(opt.id));
    optionsWrap.append(btn);
  }

  $('#step-title').setAttribute('tabindex', '-1');
  if (lastFocused === 'option') $('#step-title').focus({ preventScroll: true });
  speak(stepText(scenario, step));
}

function showHintMessage(text) {
  const hintBox = $('#hint-bubble');
  hintBox.textContent = text;
  hintBox.hidden = false;
}

function spotlightCorrect(step) {
  const correct = step.options.find((o) => o.correct);
  if (!correct) return;
  const btn = document.querySelector(`#options [data-option-id="${CSS.escape(correct.id)}"]`);
  if (btn) btn.classList.add('is-spotlight');
}

function handleChoice(optionId) {
  if (!run || view !== 'practice') return;
  clearTimeout(nextTimer);
  let result;
  try {
    result = chooseOption(run, optionId);
  } catch {
    return;
  }
  run = result.run;
  lastFocused = 'option';
  const clicked = document.querySelector(`#options [data-option-id="${CSS.escape(optionId)}"]`);
  const feedback = $('#feedback');
  feedback.hidden = false;

  if (result.outcome === 'neutral') {
    clicked?.classList.add('is-neutral');
    feedback.classList.remove('is-ok');
    feedback.classList.add('is-neutral');
    feedback.textContent = `이 선택은 점수에 들어가지 않아요. ${result.feedback}`;
    speak(feedback.textContent);
    return;
  }

  if (result.outcome === 'wrong') {
    clicked?.classList.add('is-wrong');
    feedback.classList.remove('is-ok', 'is-neutral');
    feedback.textContent = result.feedback;
    speak(result.feedback);
    if (result.showHint) {
      const hint = getHint(run);
      showHintMessage(`세 번 헤맸어요. 괜찮아요! 정답은 "${hint.label}" 버튼이에요.`);
      spotlightCorrect(result.step);
    }
    return;
  }

  // 정답: 잠깐 성공 안내를 보여 주고 다음 화면으로 넘어간다
  feedback.classList.remove('is-neutral');
  feedback.classList.add('is-ok');
  feedback.textContent = `좋아요! ${result.feedback}`;
  speak(result.feedback);
  for (const btn of document.querySelectorAll('#options .option-btn')) btn.disabled = true;
  nextTimer = setTimeout(() => {
    if (!run) return;
    if (result.done) showComplete();
    else renderStep();
  }, 950);
}

$('#hint-btn').addEventListener('click', () => {
  if (!run || view !== 'practice') return;
  const step = getCurrentStep(run);
  const hint = getHint(run);
  if (!step || !hint) return;
  showHintMessage(`정답은 "${hint.label}" 버튼이에요. 눌러 보세요.`);
  spotlightCorrect(step);
  speak(`정답은 ${hint.label} 버튼이에요.`);
});

$('#back-home').addEventListener('click', showHomeView);
$('#retry-btn').addEventListener('click', () => {
  if (run) startScenario(run.scenarioId);
});
$('#another-btn').addEventListener('click', showHomeView);

function showComplete() {
  if (!run) return;
  clearTimeout(nextTimer);
  const info = summarizeRun(run);
  markDone(info.scenarioId);
  setView('complete');
  $('#complete-title').textContent = info.doneTitle;
  $('#complete-text').textContent = `${info.doneText} (${info.title})`;
  $('#complete-stats').textContent = info.mistakes === 0
    ? `${info.total}단계를 한 번에 다 맞혔어요!`
    : `${info.total}단계 중 ${info.mistakes}번 헤맸지만 끝까지 해냈어요!`;
  const tips = $('#complete-tips');
  clear(tips);
  for (const tip of info.tips) tips.append(el('li', { text: tip }));
  window.scrollTo({ top: 0, behavior: 'auto' });
  $('#complete-title').focus({ preventScroll: true });
  $('#progress-text').textContent = `${info.total} / ${info.total} 단계 · 완료`;
  speak(`${info.doneTitle} ${info.doneText}`);
}

// ── 공유 링크 ─────────────────────────────────────────────────
async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 아래 대체 방법 */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
async function shareCurrent(statusEl) {
  if (!run) return;
  const url = buildShareUrl(location.href, run.scenarioId);
  const ok = await copyText(url);
  statusEl.textContent = ok
    ? `이 연습 링크를 복사했어요: ${url} (자녀·복지관에 보내 보세요)`
    : `링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요: ${url}`;
}
$('#share-btn').addEventListener('click', () => shareCurrent($('#share-status')));
$('#share-btn-2').addEventListener('click', () => shareCurrent($('#share-status-2')));

// ── 공통 메뉴 사전(치트시트) ──────────────────────────────────
const cheat = { query: '', category: 'all' };
let cheatBuilt = false;

function buildCheatCategories() {
  const wrap = $('#cheat-categories');
  clear(wrap);
  const items = [{ id: 'all', name: '전체' }, ...TERM_CATEGORIES];
  for (const cat of items) {
    const btn = el('button', {
      type: 'button',
      class: 'filter-chip',
      'data-category': cat.id,
      'aria-pressed': String(cheat.category === cat.id),
      text: cat.id === 'all' ? `${cat.name} (${TERMS.length})` : cat.name,
    });
    btn.addEventListener('click', () => {
      cheat.category = cat.id;
      for (const b of wrap.querySelectorAll('.filter-chip')) {
        b.setAttribute('aria-pressed', String(b.dataset.category === cat.id));
      }
      renderCheatList();
    });
    wrap.append(btn);
  }
}

function renderCheatList() {
  const list = $('#cheat-list');
  clear(list);
  const results = searchTerms(cheat.query, cheat.category);
  const catName = (id) => (TERM_CATEGORIES.find((c) => c.id === id) || {}).name || '';
  const scopeLabel = cheat.category === 'all' ? '전체' : catName(cheat.category);
  $('#cheat-count').textContent = cheat.query.trim()
    ? `"${cheat.query.trim()}" 검색 결과 ${results.length}개 (${scopeLabel})`
    : `${scopeLabel} ${results.length}개 낱말`;
  $('#cheat-empty').hidden = results.length > 0;
  for (const term of results) {
    list.append(el('article', { class: 'cheat-card' }, [
      el('span', { class: 'cheat-cat', text: catName(term.category) }),
      el('h3', { class: 'cheat-term', text: term.term }),
      term.aka && term.aka.length ? el('p', { class: 'cheat-aka', text: `비슷한 말: ${term.aka.join(' · ')}` }) : null,
      el('p', { class: 'cheat-plain', text: term.plain }),
      term.tip ? el('p', { class: 'cheat-tip', text: `팁: ${term.tip}` }) : null,
    ]));
  }
}

function renderCheatsheet() {
  if (!cheatBuilt) {
    buildCheatCategories();
    cheatBuilt = true;
  }
  const input = $('#cheat-query');
  if (input.value !== cheat.query) input.value = cheat.query;
  renderCheatList();
}

$('#cheat-query').addEventListener('input', (event) => {
  cheat.query = event.target.value;
  renderCheatList();
});
$('#cheat-clear').addEventListener('click', () => {
  cheat.query = '';
  cheat.category = 'all';
  $('#cheat-query').value = '';
  for (const b of document.querySelectorAll('#cheat-categories .filter-chip')) {
    b.setAttribute('aria-pressed', String(b.dataset.category === 'all'));
  }
  renderCheatList();
  $('#cheat-query').focus();
});

// ── 시작 ──────────────────────────────────────────────────────
applySettings();
renderScenarioList();
switchTab('practice');
const initialScenario = parseScenarioParam(location.search);
if (initialScenario) startScenario(initialScenario);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
