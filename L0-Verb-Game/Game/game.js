(function (root) {
  'use strict';
  const catalog = typeof module !== 'undefined' && module.exports ? require('./catalog.js') : root.L0VerbGame;
  const VERSION = 1;
  function createGameState(seed) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new RangeError('Invalid seed');
    return { version: VERSION, seed, round: 0, phase: 'question', answers: [], score: 0, sceneToken: 0 };
  }
  function currentVerb(state) {
    return state.phase === 'finished' ? null : catalog.getOrder(state.seed)[state.round];
  }
  function currentOptions(state) {
    return state.phase === 'finished' ? [] : catalog.getOptions(state.seed, currentVerb(state));
  }
  function currentAttempts(state) {
    return state.answers.filter(answer => answer.round === state.round);
  }
  function chooseAnswer(state, choice) {
    if (state.phase !== 'question' || !currentOptions(state).includes(choice)) return state;
    const attempts = currentAttempts(state);
    if (attempts.some(answer => answer.choice === choice)) return state;
    const correct = choice === currentVerb(state);
    return {
      ...state,
      answers: [...state.answers, { round: state.round, choice, correct }],
      score: state.score + (correct && attempts.length === 0 ? 1 : 0),
      phase: correct ? 'celebrating' : 'question'
    };
  }
  function completeCelebration(state, token) {
    if (state.phase !== 'celebrating' || token !== state.sceneToken) return state;
    return { ...state, phase: 'solved' };
  }
  function advanceGame(state) {
    if (state.phase !== 'solved') return state;
    if (state.round === catalog.ACTIVE_VERBS.length - 1) return { ...state, phase: 'finished', sceneToken: state.sceneToken + 1 };
    return { ...state, round: state.round + 1, phase: 'question', sceneToken: state.sceneToken + 1 };
  }
  function validateSavedState(value) {
    if (!value || typeof value !== 'object' || value.version !== VERSION ||
      !Number.isInteger(value.seed) || value.seed < 0 || value.seed > 0xffffffff ||
      !Number.isInteger(value.round) || value.round < 0 || value.round >= catalog.ACTIVE_VERBS.length ||
      !['question', 'celebrating', 'solved', 'finished'].includes(value.phase) ||
      !Array.isArray(value.answers) || value.answers.length > catalog.ACTIVE_VERBS.length * 4 ||
      !Number.isInteger(value.score) || !Number.isInteger(value.sceneToken)) return null;
    let replay = createGameState(value.seed);
    for (const answer of value.answers) {
      if (!answer || typeof answer !== 'object' || !Number.isInteger(answer.round) || typeof answer.choice !== 'string' || typeof answer.correct !== 'boolean') return null;
      if (answer.round !== replay.round) {
        if (replay.phase !== 'celebrating') return null;
        replay = advanceGame(completeCelebration(replay, replay.sceneToken));
      }
      if (answer.round !== replay.round || replay.phase !== 'question') return null;
      const next = chooseAnswer(replay, answer.choice);
      if (next === replay || next.answers[next.answers.length - 1].correct !== answer.correct) return null;
      replay = next;
    }
    if (value.phase === 'finished' && replay.round === catalog.ACTIVE_VERBS.length - 1 && replay.phase === 'celebrating') {
      replay = advanceGame(completeCelebration(replay, replay.sceneToken));
    } else if (value.round === replay.round + 1 && replay.phase === 'celebrating') {
      replay = advanceGame(completeCelebration(replay, replay.sceneToken));
    }
    const expectedPhase = replay.phase === 'celebrating' && ['celebrating', 'solved'].includes(value.phase) ? value.phase : replay.phase;
    if (value.round !== replay.round || value.phase !== expectedPhase || value.score !== replay.score || value.sceneToken !== replay.sceneToken) return null;
    return replay.phase === 'celebrating' ? completeCelebration(replay, replay.sceneToken) : replay;
  }
  function deriveStats(state) {
    const order = catalog.getOrder(state.seed);
    const byRound = new Map();
    for (const answer of state.answers) {
      if (!byRound.has(answer.round)) byRound.set(answer.round, []);
      byRound.get(answer.round).push(answer);
    }
    const perfect = round => {
      const list = byRound.get(round) || [];
      return list.length === 1 && list[0].correct;
    };
    const rounds = [...byRound.keys()].sort((a, b) => a - b);
    let bestStreak = 0, run = 0;
    for (let round = 0; round <= Math.max(state.round, rounds.length ? rounds[rounds.length - 1] : 0); round++) {
      if (perfect(round)) { run++; bestStreak = Math.max(bestStreak, run); }
      else if ((byRound.get(round) || []).length) run = 0;
    }
    let streak = 0;
    const freshQuestion = state.phase === 'question' && (byRound.get(state.round) || []).length === 0;
    for (let round = freshQuestion ? state.round - 1 : state.round; round >= 0; round--) {
      if (perfect(round)) streak++;
      else break;
    }
    const missed = [];
    for (const answer of state.answers) {
      if (!answer.correct) {
        const id = order[answer.round];
        if (id && !missed.includes(id)) missed.push(id);
      }
    }
    return { streak, bestStreak, missed };
  }
  function actOf(round) {
    return Math.min(3, Math.floor(round / 13) + 1);
  }
  const CHALLENGE_DEFAULTS = { type: 'timed', timeSec: 30, count: 8 };
  const TIMED_PRESETS = [30, 60, 'endless'];
  function parseChallengeType(val) {
    return val === 'count' ? 'count' : 'timed';
  }
  function parseChallengeTime(val) {
    if (val === 'endless') return 'endless';
    if (Number(val) === 30) return 30;
    if (Number(val) === 60) return 60;
    return CHALLENGE_DEFAULTS.timeSec;
  }
  function formatClockSec(ms) {
    const totalSec = Math.floor(Math.max(0, ms) / 1000);
    const m = Math.floor(totalSec / 60), s = totalSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  function formatCountdownSec(remainingMs) {
    return `${Math.max(0, Math.ceil(remainingMs / 1000))}s`;
  }
  const CHALLENGE_BASE_BPM = 96;
  const CHALLENGE_MAX_BPM = 132;
  const CHALLENGE_BASE_POINTS = 100;
  const CHALLENGE_MAX_MULT_TENTHS = 30;
  const CHALLENGE_MULT_STEP_TENTHS = 2;
  const CHALLENGE_MULT_STEP_EVERY = 3;
  const CHALLENGE_WRONG_MULT_LOSS_TENTHS = 4;
  const SPEED_BONUS_FAST_MS = 1500;
  const SPEED_BONUS_GOOD_MS = 2500;
  const SPEED_BONUS_FAST = 0.5;
  const SPEED_BONUS_GOOD = 0.25;
  function challengeRecordKey(kind, param) {
    return kind === 'timed' ? `timed:${param}` : `count:${param}`;
  }
  function speedBonusFor(answerMs) {
    if (!Number.isFinite(answerMs)) return 0;
    if (answerMs <= SPEED_BONUS_FAST_MS) return SPEED_BONUS_FAST;
    if (answerMs <= SPEED_BONUS_GOOD_MS) return SPEED_BONUS_GOOD;
    return 0;
  }
  function applyChallengeCorrect({ streak, multTenths, multProgress }, speedBonus = 0) {
    const nextStreak = streak + 1;
    let nextMult = multTenths, nextProg = multProgress + 1;
    if (nextProg >= CHALLENGE_MULT_STEP_EVERY) {
      nextMult = Math.min(CHALLENGE_MAX_MULT_TENTHS, nextMult + CHALLENGE_MULT_STEP_TENTHS);
      nextProg = 0;
    }
    const points = Math.round((CHALLENGE_BASE_POINTS * nextMult) / 10 * (1 + speedBonus));
    return { streak: nextStreak, multTenths: nextMult, multProgress: nextProg, points };
  }
  function applyChallengeWrong({ multTenths = 10 } = {}) {
    return { streak: 0, multTenths: Math.max(10, multTenths - CHALLENGE_WRONG_MULT_LOSS_TENTHS), multProgress: 0, bpm: CHALLENGE_BASE_BPM };
  }
  function formatMult(multTenths) {
    return `×${(multTenths / 10).toFixed(1)}`;
  }
  const OPTION_REVEAL_STEP_BEATS = 0.5;
  function calcRevealedCount(startBeat, nowBeat, totalCount, stepBeats = OPTION_REVEAL_STEP_BEATS) {
    if (totalCount <= 0 || nowBeat < startBeat) return 0;
    return Math.min(totalCount, Math.floor((nowBeat - startBeat) / stepBeats) + 1);
  }
  const TOP_SPOTLIGHT_COLORS = { tv: '#ffba6b', dream: null, stage: '#ffe169', manga: '#ff7a59', shadow: '#ffd166', mirror: '#7be3ff', robot: '#38d9ff', dojo: '#f2c572' };
  function getSpotlightState(mode, isFever, nowBeat) {
    const baseAngles = [-10, -4, 4, 10];
    if (isFever) {
      return {
        on: true,
        beamOpacity: 0.78,
        lamps: baseAngles.map((angle, i) => ({
          angle: angle + Math.sin(nowBeat * Math.PI + i * 0.85) * 22,
          color: 'hsl(' + Math.round((((nowBeat * 55 + i * 85) % 360) + 360) % 360) + ', 95%, 62%)'
        }))
      };
    }
    if (TOP_SPOTLIGHT_COLORS[mode] === null) {
      return { on: false, beamOpacity: 0, lamps: baseAngles.map(angle => ({ angle, color: null })) };
    }
    const color = TOP_SPOTLIGHT_COLORS[mode] || '#ffe169';
    return { on: true, beamOpacity: 0.62, lamps: baseAngles.map(angle => ({ angle, color })) };
  }
  const FEVER_FIRST_THRESHOLD = 6;
  const FEVER_SECOND_THRESHOLD = 16;
  const FEVER_MAX_PER_RUN = 2;
  const FEVER_CHARGE_SECONDS = 10;
  const FEVER_WAVE_SECONDS = 5;
  const FEVER_TOTAL_SECONDS = 10;
  const FEVER_POINT_MULT = 2;
  const FEVER_WAVE_BONUS = 100;
  const FEVER_PERFECT_BONUS = 200;
  const FEVER_SLOT_COUNT = 3;
  const FEVER_MIN_SLOTS = 2;
  const FEVER_MAX_SLOTS = 6;
  const FEVER_WAVES_DEFAULT = 2;
  function nextFeverThreshold(feverCount) {
    return feverCount >= 1 ? FEVER_SECOND_THRESHOLD : FEVER_FIRST_THRESHOLD;
  }
  function feverChargeTotal(corrects, elapsedMs) {
    return Math.max(0, corrects) + Math.floor(Math.max(0, elapsedMs) / (FEVER_CHARGE_SECONDS * 1000));
  }
  function calcFeverSpanBeats(bpm, seconds = FEVER_WAVE_SECONDS) {
    const value = Number(bpm) > 0 ? Number(bpm) : CHALLENGE_BASE_BPM;
    return Math.max(6, Math.round((seconds * value) / 60));
  }
  function calcBeltPosition(tNorm) {
    const T1 = 0.5 / 1.3, T2 = 1.1 / 1.3;
    if (tNorm <= 0) return 0;
    if (tNorm >= 1) return 1;
    if (tNorm <= T1) return tNorm * 1.3;
    if (tNorm <= T2) return 0.5 + (tNorm - T1) * 0.65;
    return 0.8 + (tNorm - T2) * 1.3;
  }
  function calcFeverBeltSpanBeats(slotCount) {
    const n = Math.max(FEVER_MIN_SLOTS, Math.min(FEVER_MAX_SLOTS, Math.round(Number(slotCount) || FEVER_SLOT_COUNT)));
    return 8.5 + (n - 2) * 2.5;
  }
  function createFeverWave(verbs) {
    return { verbs: verbs.slice(), statuses: verbs.map(() => 'pending') };
  }
  function selectFeverOption(wave, verbId) {
    const idx = wave.verbs.indexOf(verbId);
    const nextStatuses = wave.statuses.slice();
    const nextWave = statuses => ({ verbs: wave.verbs, statuses });
    if (idx === -1) {
      const resolvedIndices = [];
      wave.statuses.forEach((st, i) => {
        if (st === 'selected') { nextStatuses[i] = 'resolved'; resolvedIndices.push(i); }
      });
      return { wave: nextWave(nextStatuses), resolvedIndices, selectedIndex: -1, isWrong: true, isTripleCombo: false, isFullCombo: false };
    }
    if (wave.statuses[idx] !== 'pending') {
      return { wave, resolvedIndices: [], selectedIndex: -1, isWrong: false, isTripleCombo: false, isFullCombo: false };
    }
    const prevAllSelected = idx === 0 || wave.statuses.slice(0, idx).every(st => st === 'selected');
    if (prevAllSelected) {
      if (idx === wave.verbs.length - 1) {
        const resolvedIndices = wave.verbs.map((x, i) => i);
        resolvedIndices.forEach(i => { nextStatuses[i] = 'resolved'; });
        return { wave: nextWave(nextStatuses), resolvedIndices, selectedIndex: -1, isWrong: false, isTripleCombo: true, isFullCombo: true };
      }
      nextStatuses[idx] = 'selected';
      return { wave: nextWave(nextStatuses), resolvedIndices: [], selectedIndex: idx, isWrong: false, isTripleCombo: false, isFullCombo: false };
    }
    nextStatuses[idx] = 'resolved';
    return { wave: nextWave(nextStatuses), resolvedIndices: [idx], selectedIndex: -1, isWrong: false, isTripleCombo: false, isFullCombo: false };
  }
  function resolveFeverOnBeltExit(wave, verbId) {
    const idx = wave.verbs.indexOf(verbId);
    if (idx >= 0 && wave.statuses[idx] === 'selected') {
      const nextStatuses = wave.statuses.slice();
      nextStatuses[idx] = 'resolved';
      return { wave: { verbs: wave.verbs, statuses: nextStatuses }, resolvedIndices: [idx] };
    }
    return { wave, resolvedIndices: [] };
  }
  function isFeverWaveComplete(wave) {
    return wave.statuses.every(st => st === 'resolved');
  }
  const api = { VERSION, createGameState, currentVerb, currentOptions, currentAttempts, chooseAnswer, completeCelebration, advanceGame, validateSavedState, deriveStats, actOf, CHALLENGE_DEFAULTS, TIMED_PRESETS, parseChallengeType, parseChallengeTime, formatClockSec, formatCountdownSec, OPTION_REVEAL_STEP_BEATS, calcRevealedCount, CHALLENGE_BASE_BPM, CHALLENGE_MAX_BPM, CHALLENGE_BASE_POINTS, CHALLENGE_MAX_MULT_TENTHS, CHALLENGE_MULT_STEP_TENTHS, CHALLENGE_MULT_STEP_EVERY, CHALLENGE_WRONG_MULT_LOSS_TENTHS, SPEED_BONUS_FAST_MS, SPEED_BONUS_GOOD_MS, speedBonusFor, challengeRecordKey, applyChallengeCorrect, applyChallengeWrong, formatMult, TOP_SPOTLIGHT_COLORS, getSpotlightState, FEVER_FIRST_THRESHOLD, FEVER_SECOND_THRESHOLD, FEVER_MAX_PER_RUN, FEVER_CHARGE_SECONDS, FEVER_WAVE_SECONDS, FEVER_TOTAL_SECONDS, FEVER_POINT_MULT, FEVER_WAVE_BONUS, FEVER_PERFECT_BONUS, nextFeverThreshold, feverChargeTotal, calcFeverSpanBeats, FEVER_SLOT_COUNT, FEVER_WAVES_DEFAULT, createFeverWave, selectFeverOption, resolveFeverOnBeltExit, isFeverWaveComplete, FEVER_MIN_SLOTS, FEVER_MAX_SLOTS, calcBeltPosition, calcFeverBeltSpanBeats };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
    startBrowser(root.L0VerbGame);
  }
  function startBrowser(app) {
    const byId = id => document.getElementById(id);
    const elements = Object.fromEntries(['settings-btn', 'settings-menu', 'settings-home', 'settings-words-page', 'open-words-page', 'words-entry-count', 'words-back', 'words-page-count', 'settings-word-picker', 'quick-challenge-btn', 'round', 'stars', 'mode-menu', 'char-menu', 'bpm-slider', 'bpm-val', 'challenge', 'sound', 'restart', 'scene', 'options', 'combo', 'fx-layer', 'timer-track', 'timer-fill', 'beat-dots', 'fever-charge', 'fever-charge-fill', 'ch-progress-track', 'ch-progress-fill', 'ch-progress-label', 'ch-score-hud', 'ch-score-pill', 'ch-score-val', 'ch-mult-badge', 'ch-best-pill', 'ch-best-label', 'ch-best-val', 'dialog', 'dialog-title', 'dialog-text', 'dialog-extra', 'dialog-cancel', 'dialog-confirm', 'challenge-dialog', 'ch-settings-panel', 'ch-cancel', 'ch-start'].map(id => [id, byId(id)]));
    const stage = document.querySelector('.stage');
    const topLightsEl = document.getElementById('stage-top-lights');
    const theatre = document.querySelector('.theatre');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const noop = () => {};
    const audio = app.audio || { isEnabled: () => false, setEnabled: noop, toggle: () => false, tap: noop, wrong: noop, correct: noop, star: noop, whoosh: noop, fanfare: noop, speak: noop, clapper: noop, timeout: noop, setFever: noop, isFever: () => false, feverTail: noop, beat: { getBpm: () => 120, setBpm: noop, getBeat: () => performance.now() / 500, getBarBeat: () => 0, nextGridBeat: () => 0, nextWholeBeat: () => 0, beatsToMs: b => b * 500, startBgm: noop, stopBgm: noop, isBgmPlaying: () => false, unlock: noop } };
    let dialogAction = null, lastFocus = null;
    let svg = null, starInFlight = false, shownStars = 0, lastComboStreak = 0;
    let fxTimers = [];
    let pendingChoice = null, wrongAnim = null, celeb = null;
    let optionReveal = null;
    let questionStartBeat = 0, celebSeq = 0, selSeq = 0, lastBeatIdx = -1, bgmStarted = false;
    let challenge = null;
    let fever = null, feverCorrects = 0, pendingFeverStart = false;
    const BELT_SPAN_BEATS = 10;
    function randomSeed() {
      if (root.crypto && root.crypto.getRandomValues) return root.crypto.getRandomValues(new Uint32Array(1))[0];
      return Math.floor(Math.random() * 4294967296);
    }
    function shuffleArr(a) {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }
    // ---------- persisted settings (v2 keys) ----------
    const WORDS_KEY = 'l0-verb-words-v2', MODE_KEY = 'l0-verb-mode-v2', CHAR_KEY = 'l0-verb-char-v2',
      BPM_KEY = 'l0-verb-bpm-v2', CHCOUNT_KEY = 'l0-verb-chcount-v2', UNLOCK_KEY = 'l0-verb-ch-unlocked-v2',
      CHTYPE_KEY = 'l0-verb-chtype-v2', CHTIME_KEY = 'l0-verb-chtime-v2', FEVER_KEY = 'l0-verb-fever-v2', FEVER_SLOTS_KEY = 'l0-verb-fever-slots-v2';
    const DEFAULT_WORDS = ['sit', 'stand', 'walk', 'run'];
    const validIds = new Set(app.ACTIVE_VERBS.map(v => v.id));
    let selectedWords = DEFAULT_WORDS.slice();
    try {
      const raw = JSON.parse(localStorage.getItem(WORDS_KEY));
      if (Array.isArray(raw) && raw.length && raw.every(id => validIds.has(id))) selectedWords = raw.slice();
    } catch (_) {}
    let gameMode = 'random', charId = 'random', freeBpm = 120, chCount = CHALLENGE_DEFAULTS.count, challengeUnlocked = false;
    let chType = CHALLENGE_DEFAULTS.type, chTime = CHALLENGE_DEFAULTS.timeSec;
    try { const v = localStorage.getItem(MODE_KEY); if (v) gameMode = v; } catch (_) {}
    try { const v = localStorage.getItem(CHAR_KEY); if (v) charId = v; } catch (_) {}
    try { const v = Number(localStorage.getItem(BPM_KEY)); if (v >= 70 && v <= 180) freeBpm = v; } catch (_) {}
    try { const v = localStorage.getItem(CHCOUNT_KEY); if (v === 'endless') chCount = 'endless'; else if (Number(v) >= 1 && Number(v) <= 50) chCount = Number(v); } catch (_) {}
    try { chType = parseChallengeType(localStorage.getItem(CHTYPE_KEY)); } catch (_) {}
    try { chTime = parseChallengeTime(localStorage.getItem(CHTIME_KEY)); } catch (_) {}
    const CHBEST_KEY = 'l0-verb-chbest-v2';
    let highScores = {};
    try {
      const raw = JSON.parse(localStorage.getItem(CHBEST_KEY));
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        for (const [k, v] of Object.entries(raw)) {
          if (typeof v === 'number' && Number.isFinite(v) && v >= 0) highScores[k] = v;
        }
      }
    } catch (_) {}
    function persistHighScores() { persist(CHBEST_KEY, JSON.stringify(highScores)); }
    function getHighScore(key) { return highScores[key] || 0; }
    function setHighScore(key, score) {
      if (score > getHighScore(key)) {
        highScores[key] = score;
        persistHighScores();
      }
    }
    try { challengeUnlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch (_) {}
    const BASE_MODES = ['tv', 'dream', 'stage', 'manga', 'shadow', 'mirror', 'robot', 'dojo'];
    const MODES = [...BASE_MODES, 'random'];
    if (!MODES.includes(gameMode)) gameMode = 'random';
    const CHAR_IDS = app.animals ? app.animals.CHARACTERS.map(c => c.id) : ['hero'];
    if (charId !== 'random' && !CHAR_IDS.includes(charId)) charId = 'random';
    const MODE_LABELS = { tv: '📺 电视', dream: '💤 做梦', stage: '🎪 舞台', manga: '📖 漫画', shadow: '🔦 影子', mirror: '🪞 镜子', robot: '🤖 机器', dojo: '🥋 道馆', random: '🎲 随机' };
    const FIXED_CHAR_MODES = { manga: { emoji: '🦸', name: '红战士' }, robot: { emoji: '🤖', name: '机器人' } };
    let randomDistractors = false;
    try { randomDistractors = localStorage.getItem('l0-verb-rand-dist-v2') === '1'; } catch (_) {}
    let feverForced = false;
    try { feverForced = localStorage.getItem(FEVER_KEY) === '1'; } catch (_) {}
    let feverSlots = FEVER_SLOT_COUNT;
    try {
      const v = Number(localStorage.getItem(FEVER_SLOTS_KEY));
      if (v >= FEVER_MIN_SLOTS && v <= FEVER_MAX_SLOTS) feverSlots = Math.round(v);
    } catch (_) {}
    let freeCorrectCount = 0;
    function buildOptionsFor(verbId, targetCount, seed) {
      if (randomDistractors) return app.getDistinctOptions(seed, verbId, targetCount);
      const pool = shuffleArr(selectedWords.filter(w => w !== verbId && validIds.has(w)));
      const n = Math.min(targetCount, selectedWords.filter(w => validIds.has(w)).length);
      const picks = [verbId, ...pool.slice(0, Math.max(0, n - 1))];
      return shuffleArr(picks);
    }
    function rebuildLiveOptions() {
      if (celeb || wrongAnim) return;
      optionReveal = null;
      if (challenge && challenge !== 'settling') challenge.options = buildOptionsFor(challenge.verb, challenge.optCount, challenge.seed + challenge.idx * 37);
      else if (freeVerbId) freeOptions = buildOptionsFor(freeVerbId, 4, randomSeed());
      renderControls();
    }
    function persist(key2, val) { try { localStorage.setItem(key2, val); } catch (_) {} }
    function saveWords() { persist(WORDS_KEY, JSON.stringify(selectedWords)); }
    // ---------- free mode rolling bag ----------
    let freePool = [], freeVerbId = null, freeOptions = [], freeTriedWrong = [], freeStreak = 0, freeRoundIdx = 0, freeScore = 0, freePrev = null, freeBestStreak = 0;
    function drawFreeVerb() {
      const words = selectedWords.filter(id => validIds.has(id));
      const poolSrc = words.length ? words : DEFAULT_WORDS;
      if (!freePool.length) freePool = shuffleArr(poolSrc.slice());
      let w = freePool.shift();
      if (w === freePrev && poolSrc.length > 1) {
        if (freePool.length) { freePool.push(w); w = freePool.shift(); }
        else { freePool = shuffleArr(poolSrc.filter(x => x !== w)); w = freePool.shift() || w; }
      }
      freePrev = w;
      return w;
    }
    function setupFreeQuestion() {
      freeVerbId = drawFreeVerb();
      freeOptions = buildOptionsFor(freeVerbId, 4, randomSeed());
      freeTriedWrong = [];
    }
    // ---------- mode / char rolling ----------
    let rolledMode = 'tv', rolledChar = 'hero', rolledFlip = false;
    function pickOther(list, prev) {
      const pool = list.length > 1 ? list.filter(x => x !== prev) : list;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    function rollPerQuestion() {
      if (gameMode === 'random') {
        rolledMode = pickOther(BASE_MODES, rolledMode);
        rolledFlip = Math.random() < 0.5;
      } else { rolledMode = gameMode; rolledFlip = false; }
      rolledChar = charId === 'random' ? pickOther(CHAR_IDS, rolledChar) : charId;
    }
    function effectiveMode() { return challenge ? challenge.mode : (gameMode === 'random' ? rolledMode : gameMode); }
    function effectiveChar() { return challenge ? challenge.char : rolledChar; }
    function effectiveFlip() { return challenge ? challenge.flip : (gameMode === 'random' ? rolledFlip : false); }
    function charRenderOpts() {
      const activeChar = effectiveChar();
      const isChibi = Boolean(app.animals && app.animals.isChibi ? app.animals.isChibi(activeChar) : (activeChar !== 'hero' && activeChar !== 'sentai'));
      const useCustom = activeChar !== 'hero' && Boolean(app.animals);
      return {
        isChibi,
        character: activeChar,
        drawHero: useCustom ? (pp, part) => app.animals.drawCharacter(pp, activeChar, part) : undefined,
        heroSkin: activeChar,
        flipX: effectiveFlip()
      };
    }
    // ---------- corner buttons ----------
    function syncCorner() {
      const qc = elements['quick-challenge-btn'];
      const show = challengeUnlocked || Boolean(challenge);
      qc.hidden = !show;
      const sb = elements['settings-btn'];
      sb.classList.toggle('is-compact', show);
      sb.textContent = show ? '⚙ 设置' : '⚙';
      sb.classList.toggle('is-challenge', Boolean(challenge));
      if (show) {
        if (!challenge) qc.textContent = '挑战';
        else if (challenge === 'settling') qc.textContent = '结算';
        else qc.textContent = isEndlessChallenge(challenge) ? '结算' : '退出';
      }
    }
    function unlockChallenge() {
      if (challengeUnlocked) return;
      challengeUnlocked = true;
      persist(UNLOCK_KEY, '1');
      syncCorner();
      const qc = elements['quick-challenge-btn'];
      qc.classList.remove('pop-in');
      void qc.offsetWidth;
      qc.classList.add('pop-in');
    }
    // ---------- settings menus ----------
    function closeSettingsMenu() {
      elements['settings-menu'].hidden = true;
      elements['settings-btn'].setAttribute('aria-expanded', 'false');
      showSettingsHome();
    }
    function showSettingsHome() {
      elements['settings-home'].hidden = false;
      elements['settings-words-page'].hidden = true;
    }
    function openSettingsMenu() {
      buildModeMenu(); buildCharMenu(); syncWordsEntryCount();
      elements['settings-menu'].hidden = false;
      elements['settings-btn'].setAttribute('aria-expanded', 'true');
    }
    function syncWordsEntryCount() {
      elements['words-entry-count'].textContent = `已选 ${selectedWords.length} / ${app.ACTIVE_VERBS.length} ›`;
      elements['words-page-count'].textContent = `${selectedWords.length} / ${app.ACTIVE_VERBS.length}`;
    }
    function buildCharMenu() {
      const menu = elements['char-menu'];
      menu.replaceChildren();
      const activeMode = effectiveMode();
      const fixed = FIXED_CHAR_MODES[activeMode];
      menu.classList.toggle('is-locked', Boolean(fixed));
      const lockLabel = document.createElement('div');
      lockLabel.className = 'char-lock-label';
      lockLabel.textContent = fixed ? `🔒 ${fixed.name}` : '';
      menu.appendChild(lockLabel);
      const mkBtn = (id, inner) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'char-option' + (id === charId ? ' active' : '');
        btn.disabled = Boolean(fixed);
        btn.innerHTML = inner;
        btn.addEventListener('click', () => {
          audio.tap();
          charId = id;
          persist(CHAR_KEY, charId);
          if (!challenge) rollPerQuestion();
          buildCharMenu();
        });
        menu.appendChild(btn);
      };
      mkBtn('random', '<span class="char-random-dice">🎲</span><span>随机</span>');
      if (app.animals) app.animals.CHARACTERS.forEach(c => mkBtn(c.id, `${app.animals.drawAvatarSvg(c.id)}<span>${c.name}</span>`));
    }
    function buildModeMenu() {
      const menu = elements['mode-menu'];
      menu.replaceChildren();
      MODES.forEach(m => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mode-option' + (m === gameMode ? ' active' : '');
        btn.textContent = MODE_LABELS[m];
        btn.addEventListener('click', () => {
          audio.tap();
          gameMode = m;
          persist(MODE_KEY, gameMode);
          if (!challenge) rollPerQuestion();
          Array.from(menu.children).forEach(b => b.classList.toggle('active', b === btn));
          buildCharMenu();
        });
        menu.appendChild(btn);
      });
    }
    // ---------- shared word picker ----------
    const pickerMounts = [];
    function applyWordToggle(id) {
      const has = selectedWords.includes(id);
      if (has) {
        if (selectedWords.length === 1) return;
        selectedWords = selectedWords.filter(x => x !== id);
      } else {
        selectedWords = [...selectedWords, id];
      }
      saveWords();
      refreshPickers();
      syncWordsEntryCount();
      if (!challenge && !celeb && freeVerbId && !selectedWords.includes(freeVerbId)) {
        clearFx();
        pendingChoice = null; wrongAnim = null;
        setupFreeQuestion();
        questionStartBeat = Math.ceil(audio.beat.getBeat() + 0.5);
        beginOptionReveal(questionStartBeat, qoptions().length);
        renderControls();
      } else rebuildLiveOptions();
    }
    function refreshPickers() { pickerMounts.forEach(m => { if (m.isConnected) fillWordPicker(m); }); syncDropLabels(); }
    const dropLabelSyncs = [];
    function syncDropLabels() { dropLabelSyncs.forEach(fn => { try { fn(); } catch (_) {} }); }
    function fillWordPicker(container) {
      container.replaceChildren();
      const toolbar = document.createElement('div');
      toolbar.className = 'wp-toolbar';
      const mkTool = (label, fn) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'wp-tool'; b.textContent = label;
        b.addEventListener('click', () => { audio.tap(); fn(); saveWords(); refreshPickers(); syncWordsEntryCount(); });
        toolbar.appendChild(b);
      };
      mkTool('全选', () => { selectedWords = app.ACTIVE_VERBS.map(v => v.id); });
      mkTool('清空', () => { selectedWords = ['sit']; });
      Object.keys(app.VERB_GROUPS).forEach(g => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'wp-pill';
        const all = app.VERB_GROUPS[g].filter(id => validIds.has(id));
        pill.classList.toggle('active', all.length > 0 && all.every(id => selectedWords.includes(id)));
        pill.textContent = app.GROUP_LABELS[g];
        pill.addEventListener('click', () => {
          audio.tap();
          const everyIn = all.every(id => selectedWords.includes(id));
          if (everyIn) {
            const rest = selectedWords.filter(id => !all.includes(id));
            selectedWords = rest.length ? rest : ['sit'];
          } else {
            selectedWords = [...new Set([...selectedWords, ...all])];
          }
          saveWords(); refreshPickers(); syncWordsEntryCount();
        });
        toolbar.appendChild(pill);
      });
      container.appendChild(toolbar);
      const grid = document.createElement('div');
      grid.className = 'wp-grid';
      const sel = selectedWords.filter(id => validIds.has(id));
      const unsel = app.ACTIVE_VERBS.map(v => v.id).filter(id => !sel.includes(id));
      [...sel, ...unsel].forEach(id => {
        const entry = app.VOCABULARY.find(item => item.id === id);
        const chip = document.createElement('button');
        chip.type = 'button';
        const on = sel.includes(id);
        chip.className = 'wp-word' + (on ? ' active' : '');
        chip.dataset.verb = id;
        chip.innerHTML = `<span>${on ? '✓ ' : ''}${entry.word}</span><small>${entry.meaning}</small>`;
        chip.addEventListener('click', () => { audio.tap(); applyWordToggle(id); });
        grid.appendChild(chip);
      });
      container.appendChild(grid);
    }
    function renderWordPicker(container) {
      if (!pickerMounts.includes(container)) pickerMounts.push(container);
      fillWordPicker(container);
    }
    // ---------- shared challenge settings panel ----------
    function buildChallengeSettingsPanel(container, actionsEl) {
      container.replaceChildren();
      const rowMode = document.createElement('div');
      rowMode.className = 'csp-row csp-tabs';
      const tm = document.createElement('span');
      tm.className = 'csp-title'; tm.textContent = '挑战模式';
      rowMode.appendChild(tm);
      const rowTimed = document.createElement('div');
      rowTimed.className = 'csp-row';
      const tt = document.createElement('span');
      tt.className = 'csp-title'; tt.textContent = '挑战时长';
      rowTimed.appendChild(tt);
      const rowCount = document.createElement('div');
      rowCount.className = 'csp-row';
      const t1 = document.createElement('span');
      t1.className = 'csp-title'; t1.textContent = '题目数量';
      rowCount.appendChild(t1);
      const numInput = document.createElement('input');
      numInput.type = 'number'; numInput.min = '1'; numInput.max = '50';
      numInput.className = 'csp-num';
      const bestSpan = document.createElement('span');
      bestSpan.className = 'csp-best';
      const syncPanel = () => {
        rowMode.querySelectorAll('.csp-tab').forEach(b => {
          b.classList.toggle('active', b.dataset.type === chType);
        });
        rowTimed.hidden = chType !== 'timed';
        rowCount.hidden = chType !== 'count';
        const curKey = chType === 'timed' ? challengeRecordKey('timed', chTime) : challengeRecordKey('count', chCount);
        const curBest = getHighScore(curKey);
        bestSpan.textContent = `🏆 最高分：${curBest > 0 ? curBest : '暂无'}`;
        rowTimed.querySelectorAll('.csp-preset').forEach(b => {
          const v = b.dataset.t;
          b.classList.toggle('active', v === 'endless' ? chTime === 'endless' : chTime === Number(v));
        });
        rowCount.querySelectorAll('.csp-preset').forEach(b => {
          const n = b.dataset.n;
          b.classList.toggle('active', n === 'endless' ? chCount === 'endless' : chCount === Number(n));
        });
        numInput.value = chCount === 'endless' ? '' : String(chCount);
        numInput.disabled = chCount === 'endless';
        elements['ch-start'].disabled = selectedWords.length === 0;
      };
      [['timed', '⏱ 计时模式'], ['count', '📝 题目数量']].forEach(([type, label]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'csp-tab'; b.dataset.type = type; b.textContent = label;
        b.addEventListener('click', () => { audio.tap(); chType = type; persist(CHTYPE_KEY, type); syncPanel(); });
        rowMode.appendChild(b);
      });
      rowMode.appendChild(bestSpan);
      TIMED_PRESETS.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'csp-preset'; b.dataset.t = String(t);
        b.textContent = t === 'endless' ? '无限' : `${t}秒`;
        if (t === 'endless') b.title = '无限时长';
        b.addEventListener('click', () => { audio.tap(); chTime = t; persist(CHTIME_KEY, String(t)); syncPanel(); });
        rowTimed.appendChild(b);
      });
      [8, 12, 20, 39].forEach(n => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'csp-preset'; b.dataset.n = String(n); b.textContent = String(n);
        b.addEventListener('click', () => { audio.tap(); chCount = n; persist(CHCOUNT_KEY, String(n)); syncPanel(); });
        rowCount.appendChild(b);
      });
      numInput.addEventListener('input', () => {
        const v = Math.max(1, Math.min(50, Number(numInput.value) || 1));
        chCount = v; persist(CHCOUNT_KEY, String(v)); syncPanel();
      });
      rowCount.appendChild(numInput);
      const inf = document.createElement('button');
      inf.type = 'button'; inf.className = 'csp-preset csp-inf'; inf.dataset.n = 'endless'; inf.textContent = '∞';
      inf.title = '无尽模式';
      inf.addEventListener('click', () => { audio.tap(); chCount = 'endless'; persist(CHCOUNT_KEY, 'endless'); syncPanel(); });
      rowCount.appendChild(inf);
      container.appendChild(rowMode);
      container.appendChild(rowTimed);
      container.appendChild(rowCount);
      const row2 = document.createElement('div');
      row2.className = 'csp-row csp-words-row';
      const drop = document.createElement('button');
      drop.type = 'button'; drop.className = 'csp-drop';
      const panel = document.createElement('div');
      panel.className = 'csp-drop-panel'; panel.hidden = true;
      const syncDropLabel = () => {
        const words = selectedWords.map(id => (app.VOCABULARY.find(v => v.id === id) || {}).word).filter(Boolean);
        let label = words.slice(0, 4).join(', ');
        if (words.length > 4) label += '...';
        drop.textContent = `单词范围：${label || '(无)'} (${selectedWords.length}/${app.ACTIVE_VERBS.length}) ▾`;
      };
      dropLabelSyncs.push(syncDropLabel);
      drop.addEventListener('click', e => {
        e.stopPropagation();
        audio.tap();
        panel.hidden = !panel.hidden;
        if (!panel.hidden) renderWordPicker(panel);
      });
      syncDropLabel();
      row2.appendChild(drop);
      row2.appendChild(panel);
      if (actionsEl) container.appendChild(actionsEl);
      container.appendChild(row2);
      syncPanel();
    }
    // ---------- question helpers ----------
    function qid() {
      if (challenge === 'settling') return null;
      if (challenge) return challenge.verb;
      return freeVerbId;
    }
    function qverb() {
      const id = qid();
      return id ? app.VOCABULARY.find(item => item.id === id) : null;
    }
    function qoptions() { return challenge ? challenge.options : freeOptions; }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    function isEndlessChallenge(ch) {
      return ch.kind === 'timed' ? ch.timeLimitSec === 'endless' : ch.total === 'endless';
    }
    function resetChallengeMomentum(ch) {
      const res = applyChallengeWrong(ch);
      ch.streak = res.streak;
      ch.multTenths = res.multTenths;
      ch.multProgress = res.multProgress;
      ch.bpm = res.bpm;
      ch.bpmResetElapsedMs = ch.elapsedMs;
      ch.bpmResetIdx = ch.idx;
      audio.beat.setBpm(ch.bpm);
      syncBpmUi(ch.bpm);
    }
    function syncScoreHud() {
      const active = challenge && challenge !== 'settling';
      elements['ch-score-hud'].hidden = !active;
      if (!active) return;
      elements['ch-score-val'].textContent = String(challenge.score);
      const mb = elements['ch-mult-badge'];
      mb.textContent = challenge.multTenths >= CHALLENGE_MAX_MULT_TENTHS ? `${formatMult(challenge.multTenths)} MAX` : formatMult(challenge.multTenths);
      mb.classList.toggle('is-boost', challenge.multTenths > 10 && challenge.multTenths < CHALLENGE_MAX_MULT_TENTHS);
      mb.classList.toggle('is-max', challenge.multTenths >= CHALLENGE_MAX_MULT_TENTHS);
      const best = Math.max(challenge.startBest, getHighScore(challenge.recordKey), challenge.score);
      const bp = elements['ch-best-pill'];
      bp.classList.toggle('is-new-best', challenge.brokeRecord);
      elements['ch-best-label'].textContent = challenge.brokeRecord ? '👑 新纪录' : '👑 最高';
      elements['ch-best-val'].textContent = String(best);
    }
    function updateTimedChallenge(nowMs) {
      const dt = challenge.lastTickMs === null ? 0 : Math.min(250, Math.max(0, nowMs - challenge.lastTickMs));
      challenge.elapsedMs += dt;
      challenge.lastTickMs = nowMs;
      syncProgressBar();
      if (challenge.timeLimitSec === 'endless') {
        elements.round.textContent = `⏱ ∞ · 第 ${challenge.idx + 1} 题`;
      } else {
        const limitMs = challenge.timeLimitSec * 1000;
        const remainingMs = Math.max(0, limitMs - challenge.elapsedMs);
        elements.round.textContent = `⏱ ${formatCountdownSec(remainingMs)} · 第 ${challenge.idx + 1} 题`;
      }
      if (challenge.timeLimitSec !== 'endless' && challenge.elapsedMs >= challenge.timeLimitSec * 1000) {
        challenge.elapsedMs = challenge.timeLimitSec * 1000;
        challenge.timedOut = true;
        endChallenge();
        return true;
      }
      return false;
    }
    // ---------- frame building ----------
    function buildFrameOpts(id, nowBeat) {
      const mode = effectiveMode();
      const cro = charRenderOpts();
      const beatInQ = nowBeat - questionStartBeat;
      const barP = (((beatInQ % 4) + 4) % 4) / 4;
      const o = { mode, ...cro };
      o.smear = true; o.squash = true;
      const wrongActive = wrongAnim && nowBeat < wrongAnim.endBeat;
      if (wrongActive) {
        o.wrongVerb = wrongAnim.verb;
        o.wrongProgress = clamp01((nowBeat - wrongAnim.startBeat) / 2);
      }
      if (mode === 'tv' || mode === 'manga') {
        o.tvProgress = barP;
        if (mode === 'manga') o.mangaProgress = barP;
        o.watchPhase = ((nowBeat * 0.5) % 1 + 1) % 1;
        const skipSnap = Boolean(app.startsAtK0 && app.startsAtK0(mode, id));
        if (wrongActive) o.tvState = 'watching';
        else if (celeb) {
          const cb = nowBeat - celeb.startBeat;
          if (!skipSnap && cb < 0.5) { o.tvState = 'snap'; o.snapProgress = clamp01(cb / 0.5); }
          else if (skipSnap) { o.tvState = 'acting'; o.hero = clamp01(cb / 4); }
          else { o.tvState = 'acting'; o.hero = clamp01((cb - 0.5) / 4); }
        } else o.tvState = 'watching';
      } else if (mode === 'dream') {
        o.dreamCloud = barP;
        o.cloudOpacity = 1;
        o.zzzPhase = ((nowBeat * 0.25) % 1 + 1) % 1;
        if (wrongActive) { o.hero = 0.3; o.quiltOpacity = 0.42; }
        else if (celeb) o.hero = clamp01((nowBeat - celeb.startBeat) / 4);
        else { o.hero = 0; o.quiltOpacity = 1; }
      } else {
        o.syncProgress = barP;
        o.sweatPhase = ((nowBeat * 0.45) % 1 + 1) % 1;
        if (wrongActive) o.stageState = 'stuck';
        else if (celeb) {
          const cb = nowBeat - celeb.startBeat;
          if (cb < 0.4) { o.stageState = 'snap'; o.snapProgress = clamp01(cb / 0.4); }
          else o.stageState = 'synced';
        } else o.stageState = 'stuck';
      }
      return o;
    }
    // ---------- fx ----------
    function clearFx() {
      fxTimers.forEach(clearTimeout); fxTimers = [];
      elements['fx-layer'].replaceChildren();
      starInFlight = false;
    }
    function spawnConfetti() {
      const layer = elements['fx-layer'];
      const rect = layer.getBoundingClientRect();
      const cx = rect.width / 2, cy = rect.height * 0.45;
      const colors = ['#ef6247', '#f5b324', '#28b477', '#2d8c9e', '#fff9ee'];
      const shapes = ['round', 'rect', 'tri'];
      const count = 16 + Math.floor(Math.random() * 7);
      const spawned = [];
      for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti ' + shapes[i % 3];
        piece.style.background = colors[i % colors.length];
        piece.style.left = cx + 'px'; piece.style.top = cy + 'px';
        const angle = Math.random() * Math.PI * 2, dist = rect.width * (0.12 + Math.random() * 0.3);
        piece.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        piece.style.setProperty('--dy', (Math.sin(angle) * dist * 0.8 - rect.height * 0.1) + 'px');
        piece.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        layer.appendChild(piece);
        spawned.push(piece);
      }
      const ring = document.createElement('div');
      ring.className = 'burst-ring';
      ring.style.left = cx + 'px'; ring.style.top = cy + 'px';
      layer.appendChild(ring);
      spawned.push(ring);
      const timer = setTimeout(() => { spawned.forEach(node => node.remove()); }, 1200);
      fxTimers.push(timer);
    }
    function spawnCallout(text, tone, topPct) {
      const layer = elements['fx-layer'];
      const callout = document.createElement('div');
      callout.className = `callout ${tone}`;
      callout.textContent = text;
      callout.style.left = '50%';
      callout.style.top = `${topPct}%`;
      layer.appendChild(callout);
      const timer = setTimeout(() => { callout.remove(); }, 1200);
      fxTimers.push(timer);
    }
    let scorePopSeq = 0;
    function spawnScorePop(points, opts) {
      const layer = elements['fx-layer'];
      const pop = document.createElement('div');
      pop.className = 'score-pop' + (opts && opts.fever ? ' is-fever' : '') + (opts && opts.bonus ? ' is-bonus' : '');
      const value = document.createElement('span');
      value.className = 'score-pop-val';
      value.textContent = `+${points}`;
      pop.appendChild(value);
      const bits = [];
      if (opts && opts.mult) bits.push(formatMult(opts.mult));
      if (opts && opts.speedBonus) bits.push(`⚡ 速度 +${Math.round(opts.speedBonus * 100)}%`);
      if (opts && opts.fever) bits.push(`🔥 FEVER ×${FEVER_POINT_MULT}`);
      if (opts && opts.bonus) bits.push('BONUS');
      if (bits.length) {
        const sub = document.createElement('span');
        sub.className = 'score-pop-sub';
        sub.textContent = bits.join(' · ');
        pop.appendChild(sub);
      }
      const jitter = ((scorePopSeq++ % 3) - 1) * 5;
      pop.style.left = `calc(50% + ${jitter}%)`;
      pop.style.top = '42%';
      layer.appendChild(pop);
      fxTimers.push(setTimeout(() => pop.remove(), 1050));
    }
    function flyStar() {
      starInFlight = false;
      shownStars = challenge && challenge !== 'settling' ? challenge.score : freeScore;
      elements.stars.textContent = String(shownStars);
      const chip = elements['settings-menu'].querySelector('.star-chip');
      if (chip) {
        chip.classList.remove('is-bump');
        void chip.offsetWidth;
        chip.classList.add('is-bump');
      }
      audio.star();
    }
    // ---------- rendering ----------
    function patchNode(oldNode, newNode) {
      if (oldNode.nodeType !== newNode.nodeType || oldNode.nodeName !== newNode.nodeName) {
        oldNode.replaceWith(document.importNode(newNode, true)); return;
      }
      if (oldNode.nodeType === Node.TEXT_NODE) {
        if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
        return;
      }
      for (const attr of Array.from(oldNode.attributes)) if (!newNode.hasAttribute(attr.name)) oldNode.removeAttribute(attr.name);
      for (const attr of Array.from(newNode.attributes)) if (oldNode.getAttribute(attr.name) !== attr.value) oldNode.setAttribute(attr.name, attr.value);
      const oldChildren = Array.from(oldNode.childNodes), newChildren = Array.from(newNode.childNodes);
      for (let i = 0; i < Math.max(oldChildren.length, newChildren.length); i++) {
        if (!oldChildren[i]) oldNode.appendChild(document.importNode(newChildren[i], true));
        else if (!newChildren[i]) oldChildren[i].remove();
        else patchNode(oldChildren[i], newChildren[i]);
      }
    }
    function draw(frame, idOverride) {
      const id = idOverride || qid();
      if (!id) return;
      const source = app.renderFrame(id, { ...frame, prefix: 'runtime' });
      const incoming = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
      if (!svg) { svg = document.importNode(incoming, true); elements.scene.appendChild(svg); }
      else patchNode(svg, incoming);
    }
    function renderControls() {
      const id = qid();
      if (challenge && challenge !== 'settling') {
        if (challenge.kind === 'timed') {
          if (challenge.timeLimitSec === 'endless') {
            elements.round.textContent = `⏱ ∞ · 第 ${challenge.idx + 1} 题`;
          } else {
            const limitMs = challenge.timeLimitSec * 1000;
            const remainingMs = Math.max(0, limitMs - challenge.elapsedMs);
            elements.round.textContent = `⏱ ${formatCountdownSec(remainingMs)} · 第 ${challenge.idx + 1} 题`;
          }
        } else {
          elements.round.textContent = challenge.total === 'endless' ? `∞ · 第 ${challenge.idx + 1} 题` : `${challenge.idx + 1} / ${challenge.total}`;
        }
      } else {
        elements.round.textContent = `自由 · ${freeRoundIdx + 1}`;
      }
      if (!starInFlight) {
        shownStars = challenge && challenge !== 'settling' ? challenge.score : freeScore;
        elements.stars.textContent = String(shownStars);
      }
      const inCeleb = Boolean(celeb);
      const list = qoptions() || [];
      elements.options.dataset.count = String(list.length);
      elements.options.classList.toggle('is-conveyor', Boolean(fever));
      elements.options.replaceChildren();
      if (fever) {
        fever.cards.forEach(card => {
          const entry2 = app.VOCABULARY.find(item => item.id === card.verb);
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'belt-card' + (card.state === 'selected' ? ' is-selected' : card.state === 'wrong' ? ' is-wrong' : card.state === 'burst' ? ' is-burst' : '');
          b.dataset.verb = card.verb;
          b.textContent = entry2 ? entry2.word : card.verb;
          b.addEventListener('click', () => clickFeverCard(card));
          card.el = b;
          elements.options.appendChild(b);
        });
      }
      const wrongPicks = challenge && challenge !== 'settling' ? (challenge.triedWrongList || []) : freeTriedWrong;
      (fever ? [] : list).forEach((option, i) => {
        const button = document.createElement('button'), entry = app.VOCABULARY.find(item => item.id === option);
        const wrong = wrongPicks.includes(option);
        const hidden = Boolean(optionReveal && i >= optionReveal.shown);
        button.type = 'button';
        button.className = 'option' + (wrong ? ' wrong' : inCeleb && option === id ? ' correct' : '') + (hidden ? ' is-unrevealed' : '');
        if (pendingChoice && pendingChoice.option === option) button.classList.add('is-queued');
        button.disabled = Boolean(celeb) || wrong || hidden;
        button.dataset.verb = option;
        button.textContent = entry.word;
        button.addEventListener('click', () => select(option));
        elements.options.appendChild(button);
      });
      stage.classList.toggle('is-celebrating', inCeleb);
      stage.classList.toggle('is-fever', Boolean(fever));
      const streak = challenge && challenge !== 'settling' ? challenge.streak : freeStreak;
      const combo = elements.combo;
      if (fever) {
        if (combo.textContent !== '🔥 FEVER' || combo.hidden) {
          combo.hidden = true;
          combo.textContent = '🔥 FEVER';
          combo.className = 'combo tier-5';
          combo.hidden = false;
        }
      } else if (streak >= 2) {
        const tierClass = streak >= 10 ? 'tier-10' : streak >= 5 ? 'tier-5' : 'tier-2';
        const label = `${streak} 连击!`;
        if (combo.hidden || combo.textContent !== label || lastComboStreak !== streak) {
          combo.hidden = true;
          combo.textContent = label;
          combo.className = 'combo ' + tierClass;
          combo.hidden = false;
          combo.style.animation = 'none';
          void combo.offsetWidth;
          combo.style.animation = '';
        }
      } else combo.hidden = true;
      lastComboStreak = streak;
      syncCorner();
      syncProgressBar();
      syncScoreHud();
    }
    // ---------- challenge progress bar ----------
    function syncProgressBar() {
      const track = elements['ch-progress-track'];
      const active = challenge && challenge !== 'settling';
      track.hidden = !active;
      if (!active) return;
      const fill = elements['ch-progress-fill'];
      const label = elements['ch-progress-label'];
      if (challenge.kind === 'timed') {
        if (challenge.timeLimitSec === 'endless') {
          fill.style.width = '100%';
          fill.classList.add('is-endless');
          fill.classList.remove('is-timed');
          fill.classList.remove('is-timed-urgent');
          label.textContent = `⏱ ∞ · ${formatClockSec(challenge.elapsedMs)} · 第 ${challenge.idx + 1} 题`;
        } else {
          const limitMs = challenge.timeLimitSec * 1000;
          const remainingMs = Math.max(0, limitMs - challenge.elapsedMs);
          fill.classList.remove('is-endless');
          fill.classList.add('is-timed');
          fill.classList.toggle('is-timed-urgent', remainingMs <= 10000 && remainingMs > 0);
          fill.style.width = (clamp01(remainingMs / limitMs) * 100).toFixed(1) + '%';
          label.textContent = `⏱ ${formatCountdownSec(remainingMs)} · 第 ${challenge.idx + 1} 题`;
        }
      } else if (challenge.total === 'endless') {
        fill.classList.remove('is-timed');
        fill.classList.remove('is-timed-urgent');
        fill.style.width = '100%';
        fill.classList.add('is-endless');
        label.textContent = `∞ · 第 ${challenge.idx + 1} 题`;
      } else {
        fill.classList.remove('is-timed');
        fill.classList.remove('is-timed-urgent');
        fill.classList.remove('is-endless');
        fill.style.width = (clamp01((challenge.idx + 1) / challenge.total) * 100).toFixed(1) + '%';
        label.textContent = `${challenge.idx + 1} / ${challenge.total}`;
      }
    }
    // ---------- judgment ----------
    function ensureBgm() {
      if (bgmStarted) return;
      bgmStarted = true;
      try { audio.beat.unlock(); audio.beat.startBgm(); } catch (_) {}
    }
    function select(option) {
      if (fever) return;
      if (!qid() || challenge === 'settling') return;
      if (pendingChoice || wrongAnim || celeb) return;
      if (!qoptions().includes(option)) return;
      if (optionReveal) {
        const optIdx = qoptions().indexOf(option);
        if (optIdx < 0 || optIdx >= optionReveal.shown) return;
      }
      const wrongPicks = challenge && challenge !== 'settling' ? (challenge.triedWrongList || []) : freeTriedWrong;
      if (wrongPicks.includes(option)) return;
      ensureBgm();
      audio.tap();
      if (challenge && challenge !== 'settling') challenge.answerAtMs = performance.now();
      const button = elements.options.querySelector(`[data-verb="${option}"]`);
      if (button) button.classList.add('is-queued');
      pendingChoice = { option, targetBeat: audio.beat.nextGridBeat(0.5, 0.055), token: ++selSeq };
    }
    function fireJudgment(fireBeat) {
      if (optionReveal) {
        elements.options.querySelectorAll('.is-unrevealed').forEach(b => b.classList.remove('is-unrevealed'));
        optionReveal = null;
      }
      const option = pendingChoice.option;
      pendingChoice = null;
      const id = qid();
      const verb = qverb();
      elements.options.querySelectorAll('.is-queued').forEach(b => b.classList.remove('is-queued'));
      if (option !== id) {
        // WRONG
        if (challenge && challenge !== 'settling') {
          challenge.triedWrong = true;
          challenge.triedWrongList = [...(challenge.triedWrongList || []), option];
          resetChallengeMomentum(challenge);
          if (!challenge.missed.includes(id)) challenge.missed.push(id);
        } else {
          freeTriedWrong.push(option);
          freeStreak = 0;
        }
        audio.wrong();
        const wrongButton = elements.options.querySelector(`[data-verb="${option}"]`);
        if (wrongButton) wrongButton.classList.add('opt-shake');
        stage.classList.remove('is-shaking');
        void stage.offsetWidth;
        stage.classList.add('is-shaking');
        const shakeTimer = setTimeout(() => stage.classList.remove('is-shaking'), 450);
        fxTimers.push(shakeTimer);
        wrongAnim = { verb: option, startBeat: fireBeat, endBeat: fireBeat + 2, timeout: false };
        renderControls();
        return;
      }
      // CORRECT
      let streak;
      if (challenge && challenge !== 'settling') {
        const answerMs = challenge.answerAtMs === null || challenge.questionStartMs === null ? Infinity : challenge.answerAtMs - challenge.questionStartMs;
        const speedBonus = speedBonusFor(answerMs);
        const res = applyChallengeCorrect(challenge, speedBonus);
        challenge.streak = res.streak;
        challenge.multTenths = res.multTenths;
        challenge.multProgress = res.multProgress;
        challenge.score += res.points;
        challenge.bestStreak = Math.max(challenge.bestStreak, challenge.streak);
        challenge.correctCount += 1;
        challenge.answered += 1;
        streak = challenge.streak;
        const prevStored = getHighScore(challenge.recordKey);
        if (challenge.score > prevStored) setHighScore(challenge.recordKey, challenge.score);
        if (challenge.startBest > 0 && challenge.score > challenge.startBest && !challenge.brokeRecord) {
          challenge.brokeRecord = true;
          spawnCallout('🏆 突破最高分！', 'gold', 24);
        }
        const pill = elements['ch-score-pill'];
        pill.classList.remove('is-bump');
        void pill.offsetWidth;
        pill.classList.add('is-bump');
        spawnScorePop(res.points, { mult: res.multTenths, speedBonus });
      } else {
        freeStreak += 1;
        freeBestStreak = Math.max(freeBestStreak, freeStreak);
        if (!freeTriedWrong.length) freeScore += 1;
        streak = freeStreak;
        freeCorrectCount += 1;
        if (freeCorrectCount >= 4) unlockChallenge();
      }
      feverCorrects += 1;
      maybeChargeFever();
      audio.correct(streak);
      if (effectiveMode() === 'manga') audio.clapper();
      if (!reduced.matches) spawnConfetti();
      const usesSnap = effectiveMode() !== 'dream' && !(app.startsAtK0 && app.startsAtK0(effectiveMode(), id));
      const myId = ++celebSeq;
      celeb = {
        id: myId,
        startBeat: fireBeat,
        actionEndBeat: fireBeat + (usesSnap ? 4.5 : 4.0),
        speechDone: false,
        advanceBeat: null
      };
      audio.speak(verb.word, { onEnd: () => { if (celeb && celeb.id === myId) celeb.speechDone = true; } });
      renderControls();
      if (!reduced.matches) flyStar();
    }
    function beginOptionReveal(startBeat, count) {
      if (reduced.matches || count <= 1) { optionReveal = null; return; }
      optionReveal = { startBeat, count, shown: 0 };
    }
    function processOptionReveal(nowBeat) {
      if (fever) { optionReveal = null; return; }
      if (!optionReveal) return;
      const nextShown = calcRevealedCount(optionReveal.startBeat, nowBeat, optionReveal.count);
      if (nextShown > optionReveal.shown) {
        const buttons = elements.options.children;
        for (let i = optionReveal.shown; i < nextShown; i++) {
          const btn = buttons[i];
          if (!btn) continue;
          btn.classList.remove('is-unrevealed');
          btn.classList.add('is-reveal-pop');
          btn.disabled = Boolean(celeb) || btn.classList.contains('wrong');
        }
        optionReveal.shown = nextShown;
      }
      if (optionReveal.shown >= optionReveal.count) {
        optionReveal = null;
      }
    }
    function processPending(nowBeat) {
      if (pendingChoice && nowBeat >= pendingChoice.targetBeat) fireJudgment(pendingChoice.targetBeat);
    }
    function processWrong(nowBeat) {
      if (wrongAnim && nowBeat >= wrongAnim.endBeat) {
        const wasTimeout = wrongAnim.timeout;
        wrongAnim = null;
        elements.options.querySelectorAll('.opt-shake').forEach(b => b.classList.remove('opt-shake'));
        if (wasTimeout) {
          const advBeat = Math.ceil(nowBeat - 0.04);
          advanceQuestion(advBeat);
        } else renderControls();
      }
    }
    function processCeleb(nowBeat) {
      if (!celeb) return;
      if (celeb.advanceBeat === null && nowBeat >= celeb.actionEndBeat && celeb.speechDone) {
        celeb.advanceBeat = Math.ceil(nowBeat - 0.04);
      }
      if (celeb.advanceBeat !== null && nowBeat >= celeb.advanceBeat) {
        const advBeat = celeb.advanceBeat;
        celeb = null;
        audio.whoosh();
        advanceQuestion(advBeat);
      }
    }
    function processTimeout(nowBeat) {
      if (fever) return;
      if (!challenge || challenge === 'settling' || celeb || wrongAnim) return;
      if ((challenge.timerElapsed || 0) >= challenge.limitBeats) {
        if (pendingChoice) {
          elements.options.querySelectorAll('.is-queued').forEach(b => b.classList.remove('is-queued'));
          pendingChoice = null;
        }
        audio.timeout();
        resetChallengeMomentum(challenge);
        challenge.answered += 1;
        const id = qid();
        if (!challenge.missed.includes(id)) challenge.missed.push(id);
        wrongAnim = { verb: id, startBeat: nowBeat, endBeat: nowBeat + 1.5, timeout: true };
        renderControls();
      }
    }
    function advanceQuestion(advBeat) {
      clearFx();
      if (pendingFeverStart) {
        pendingFeverStart = false;
        const ch = challenge && challenge !== 'settling' ? challenge : null;
        const countDone = ch && ch.total !== 'endless' && ch.idx + 1 >= ch.total;
        const underCap = !ch || ch.feverCount < FEVER_MAX_PER_RUN;
        const remainingMs = ch && ch.kind === 'timed' && ch.timeLimitSec !== 'endless' ? ch.timeLimitSec * 1000 - ch.elapsedMs : Infinity;
        const enoughTime = remainingMs === Infinity || remainingMs >= 1000;
        if (!feverForced && !countDone && challenge !== 'settling' && underCap && enoughTime) {
          if (challenge) {
            challenge.idx += 1;
            if (challenge.total !== 'endless' && challenge.idx >= challenge.total) { endChallenge(); return; }
          }
          startFever(advBeat);
          return;
        }
      }
      if (challenge) {
        challenge.idx += 1;
        if (challenge.total !== 'endless' && challenge.idx >= challenge.total) { endChallenge(); return; }
        questionStartBeat = advBeat;
        setupChallengeQuestion();
      } else {
        freeRoundIdx += 1;
        questionStartBeat = advBeat;
        rollPerQuestion();
        setupFreeQuestion();
      }
      beginOptionReveal(questionStartBeat, qoptions().length);
      renderControls();
      elements.scene.classList.remove('is-entering');
      void elements.scene.offsetWidth;
      elements.scene.classList.add('is-entering');
      const timer = setTimeout(() => elements.scene.classList.remove('is-entering'), 300);
      fxTimers.push(timer);
    }
    function armFever() {
      if (pendingFeverStart) return;
      pendingFeverStart = true;
      spawnCallout('🔥 FEVER TIME!', 'gold', 28);
    }
    function maybeChargeFever() {
      if (feverForced || fever || pendingFeverStart || challenge === 'settling') return;
      const ch = challenge;
      if (ch && ch.feverCount >= FEVER_MAX_PER_RUN) return;
      if (feverChargeTotal(feverCorrects, ch ? ch.elapsedMs : 0) >= nextFeverThreshold(ch ? ch.feverCount : 0)) armFever();
    }
    function maybePityFever() {
      const ch = challenge;
      if (!ch || ch === 'settling' || fever || pendingFeverStart || feverForced) return;
      if (ch.feverCount >= FEVER_MAX_PER_RUN) return;
      if (ch.kind !== 'timed' || ch.timeLimitSec === 'endless') return;
      if (ch.feverCount === 0 && ch.timeLimitSec * 1000 - ch.elapsedMs <= (FEVER_TOTAL_SECONDS + 5) * 1000) armFever();
    }
    let feverChargeShown = -1;
    function syncFeverCharge() {
      const el = elements['fever-charge'];
      const ch = challenge && challenge !== 'settling' ? challenge : null;
      const threshold = nextFeverThreshold(ch ? ch.feverCount : 0);
      const total = feverChargeTotal(feverCorrects, ch ? ch.elapsedMs : 0);
      const visible = !fever && challenge !== 'settling' && total > 0 && (!ch || ch.feverCount < FEVER_MAX_PER_RUN);
      el.hidden = !visible;
      if (!visible) { feverChargeShown = -1; return; }
      const pct = Math.round(Math.min(1, total / threshold) * 100);
      if (pct !== feverChargeShown) {
        feverChargeShown = pct;
        elements['fever-charge-fill'].style.width = `${pct}%`;
      }
      el.classList.toggle('is-ready', total >= threshold);
    }
    // ---------- fever mode ----------
    function pickFeverCandidates(prevVerbs) {
      const src = (challenge && challenge !== 'settling' ? challenge.words : selectedWords).filter(id => validIds.has(id));
      const uniq = [...new Set(src)];
      const pool = shuffleArr(uniq.slice());
      const picks = [];
      const take = w => { if (picks.length < feverSlots && !picks.includes(w)) picks.push(w); };
      pool.filter(w => !(prevVerbs || []).includes(w)).forEach(take);
      pool.forEach(take);
      if (picks.length < feverSlots) shuffleArr(app.ACTIVE_VERBS.map(v => v.id)).forEach(take);
      return picks.slice(0, feverSlots);
    }
    function buildFeverCards(candidates, startBeat, spanBeats) {
      let pool = randomDistractors
        ? app.ACTIVE_VERBS.map(v => v.id).filter(id => !candidates.includes(id))
        : [...new Set(selectedWords.filter(id => validIds.has(id) && !candidates.includes(id)))];
      pool = shuffleArr(pool);
      if (pool.length < 2) {
        pool = pool.concat(shuffleArr(app.ACTIVE_VERBS.map(v => v.id).filter(id => !candidates.includes(id) && !pool.includes(id))));
      }
      const disCount = 2 + (Math.random() < 0.5 ? 1 : 0);
      const verbs = shuffleArr(candidates.concat(pool.slice(0, disCount)));
      const spacing = Math.max(2.6, spanBeats * 0.27);
      const cycleBeats = verbs.length * spacing;
      return { cycleBeats, cards: verbs.map((verb, i) => ({ verb, startBeat: startBeat + (i - 1) * spacing, el: null, state: 'belt' })) };
    }
    function startFever(advBeat, opts) {
      const candidates = pickFeverCandidates(null);
      const inChallenge = challenge && challenge !== 'settling';
      const maxWaves = inChallenge && challenge.kind === 'count' && challenge.total !== 'endless'
        ? Math.max(1, Math.min(FEVER_WAVES_DEFAULT, Math.ceil((challenge.total - challenge.idx) / feverSlots)))
        : FEVER_WAVES_DEFAULT;
      const spanBeats = calcFeverSpanBeats(audio.beat.getBpm());
      const belt = buildFeverCards(candidates, advBeat, spanBeats);
      fever = {
        startBeat: advBeat, waveIndex: 0, maxWaves,
        wave: createFeverWave(candidates),
        cards: belt.cards, cycleBeats: belt.cycleBeats,
        spanBeats,
        forced: Boolean(opts && opts.forced),
        waveDoneBeat: null, endChallengeAt: null,
        anyWrong: false,
        roster: CHAR_IDS.slice()
      };
      if (inChallenge) {
        challenge.feverCount = (challenge.feverCount || 0) + 1;
        challenge.lastTickMs = null;
      }
      elements['timer-track'].hidden = true;
      stage.classList.add('is-fever');
      optionReveal = null;
      audio.setFever(true);
      renderControls();
    }
    function clearFever() {
      audio.setFever(false);
      if (!fever) return;
      fever = null;
      pendingFeverStart = false;
      if (!challenge || challenge === 'settling') feverCorrects = 0;
      elements.options.classList.remove('is-conveyor');
      stage.classList.remove('is-fever');
    }
    function exitFever(advBeat) {
      clearFever();
      audio.feverTail();
      audio.whoosh();
      if (challenge && challenge !== 'settling') {
        if (challenge.kind === 'count' && challenge.total !== 'endless' && challenge.idx >= challenge.total) {
          endChallenge();
          return;
        }
        questionStartBeat = advBeat;
        challenge.timerElapsed = 0;
        challenge.timerTickBeat = advBeat;
        elements['timer-track'].hidden = false;
        setupChallengeQuestion();
      } else {
        freeRoundIdx += 1;
        questionStartBeat = advBeat;
        rollPerQuestion();
        setupFreeQuestion();
      }
      beginOptionReveal(questionStartBeat, qoptions().length);
      renderControls();
    }
    function startNextFeverWave(nowBeat) {
      const prevVerbs = fever.wave.verbs;
      const candidates = pickFeverCandidates(prevVerbs);
      fever.spanBeats = calcFeverSpanBeats(audio.beat.getBpm());
      const belt = buildFeverCards(candidates, nowBeat, fever.spanBeats);
      fever.waveIndex += 1;
      fever.wave = createFeverWave(candidates);
      fever.cards = belt.cards;
      fever.cycleBeats = belt.cycleBeats;
      fever.waveDoneBeat = null;
      renderControls();
    }
    function awardFeverPoints(isTripleCombo) {
      let streak;
      if (challenge && challenge !== 'settling') {
        const res = applyChallengeCorrect(challenge, 0);
        challenge.streak = res.streak;
        challenge.multTenths = res.multTenths;
        challenge.multProgress = res.multProgress;
        const points = Math.round(res.points * FEVER_POINT_MULT);
        challenge.score += points;
        challenge.bestStreak = Math.max(challenge.bestStreak, challenge.streak);
        challenge.correctCount += 1;
        challenge.answered += 1;
        challenge.idx += 1;
        streak = challenge.streak;
        spawnScorePop(points, { mult: res.multTenths, fever: true });
        const prevStored = getHighScore(challenge.recordKey);
        if (challenge.score > prevStored) setHighScore(challenge.recordKey, challenge.score);
        if (challenge.startBest > 0 && challenge.score > challenge.startBest && !challenge.brokeRecord) {
          challenge.brokeRecord = true;
          spawnCallout('🏆 突破最高分！', 'gold', 24);
        }
      } else {
        freeStreak += 1;
        freeBestStreak = Math.max(freeBestStreak, freeStreak);
        freeScore += 1;
        streak = freeStreak;
        freeCorrectCount += 1;
        if (freeCorrectCount >= 4) unlockChallenge();
      }
      return streak;
    }
    function playFeverResolveFx(streak, isTripleCombo) {
      audio.correct(streak);
      if (!reduced.matches) spawnConfetti();
      if (isTripleCombo) {
        const n = fever ? fever.wave.verbs.length : 3;
        spawnCallout(n === 3 ? '✨ TRIPLE FEVER!' : `✨ ${n}× FEVER COMBO!`, 'gold', 30);
        audio.star();
      }
    }
    function awardFeverBonus(amount, text) {
      if (challenge && challenge !== 'settling') {
        challenge.score += amount;
        if (challenge.score > getHighScore(challenge.recordKey)) setHighScore(challenge.recordKey, challenge.score);
        syncFeverScore();
      } else {
        freeScore += 1;
      }
      spawnScorePop(amount, { bonus: true });
      if (text) spawnCallout(text, 'gold', 34);
      if (!reduced.matches) spawnConfetti();
    }
    function finishFeverRewards() {
      if (!fever) return;
      if (!fever.anyWrong) awardFeverBonus(FEVER_PERFECT_BONUS, `PERFECT FEVER +${FEVER_PERFECT_BONUS}`);
    }
    function syncFeverScore() {
      shownStars = challenge && challenge !== 'settling' ? challenge.score : freeScore;
      elements.stars.textContent = String(shownStars);
      syncScoreHud();
      syncProgressBar();
    }
    function awardFeverCorrect(isTripleCombo) {
      const streak = awardFeverPoints(isTripleCombo);
      playFeverResolveFx(streak, isTripleCombo);
      syncFeverScore();
    }
    function clickFeverCard(card) {
      if (!fever || card.state !== 'belt') return;
      ensureBgm();
      const res = selectFeverOption(fever.wave, card.verb);
      fever.wave = res.wave;
      if (res.selectedIndex >= 0) {
        card.state = 'selected';
        if (card.el) card.el.classList.add('is-selected');
        audio.tap();
      }
      if (res.resolvedIndices.length) {
        let streak = 0;
        res.resolvedIndices.forEach(idx => {
          burstFeverVerbCards(fever.wave.verbs[idx]);
          streak = awardFeverPoints(res.isTripleCombo);
        });
        playFeverResolveFx(streak, res.isTripleCombo);
        syncFeverScore();
      }
      if (res.isWrong) {
        card.state = 'wrong';
        if (card.el) card.el.classList.add('is-wrong');
        audio.wrong();
        stage.classList.remove('is-shaking');
        void stage.offsetWidth;
        stage.classList.add('is-shaking');
        const shakeTimer = setTimeout(() => stage.classList.remove('is-shaking'), 450);
        fxTimers.push(shakeTimer);
        fever.anyWrong = true;
      }
      syncScoreHud();
    }
    function burstFeverVerbCards(verb) {
      if (!fever) return;
      fever.cards.forEach(card => {
        if (card.verb === verb && (card.state === 'belt' || card.state === 'selected')) {
          card.state = 'burst';
          if (card.el) {
            card.el.classList.remove('is-selected');
            card.el.classList.add('is-burst');
          }
          const el = card.el;
          const timer = setTimeout(() => { card.state = 'gone'; if (el) el.remove(); }, 500);
          fxTimers.push(timer);
        }
      });
    }
    function removeFeverCard(card, glow) {
      if (card.state === 'gone') return;
      const el = card.el;
      card.state = 'gone';
      if (el) {
        if (glow) {
          el.classList.add('is-burst');
          const timer = setTimeout(() => { el.remove(); }, 500);
          fxTimers.push(timer);
        } else {
          el.remove();
        }
      }
    }
    function updateFeverBelt(nowBeat) {
      if (!fever) return;
      const trackWidth = elements.options.clientWidth || 600;
      const cardWidth = trackWidth / 6.0;
      const spanBeats = fever.spanBeats || BELT_SPAN_BEATS;
      for (const card of fever.cards) {
        if (card.state === 'gone') continue;
        let p = (nowBeat - card.startBeat) / spanBeats;
        if (p >= 1) {
          if (card.state === 'selected') {
            const res = resolveFeverOnBeltExit(fever.wave, card.verb);
            fever.wave = res.wave;
            res.resolvedIndices.forEach(() => awardFeverCorrect(false));
            removeFeverCard(card, true);
            continue;
          }
          const idx = fever.wave.verbs.indexOf(card.verb);
          const keepLooping = card.state === 'belt' && (idx === -1 || fever.wave.statuses[idx] !== 'resolved');
          if (keepLooping) {
            card.startBeat += fever.cycleBeats;
            p = (nowBeat - card.startBeat) / spanBeats;
          } else {
            removeFeverCard(card, false);
            continue;
          }
        }
        if (card.el) {
          const pos = calcBeltPosition(p);
          const x = -cardWidth + pos * (trackWidth + cardWidth);
          card.el.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0)`;
        }
      }
    }
    function processFever(nowBeat) {
      if (!fever) return;
      updateFeverBelt(nowBeat);
      if (!fever) return;
      if (fever.waveDoneBeat === null && isFeverWaveComplete(fever.wave)) {
        fever.waveDoneBeat = nowBeat + 1.5;
        awardFeverBonus(FEVER_WAVE_BONUS, `WAVE CLEAR +${FEVER_WAVE_BONUS}`);
        if (challenge && challenge !== 'settling' && challenge.kind === 'count' && challenge.total !== 'endless' && challenge.idx >= challenge.total) {
          fever.endChallengeAt = fever.waveDoneBeat;
        }
      }
      if (fever.waveDoneBeat !== null && nowBeat >= fever.waveDoneBeat) {
        if (fever.endChallengeAt !== null) {
          finishFeverRewards();
          clearFever();
          endChallenge();
          return;
        }
        if ((fever.forced && feverForced) || fever.waveIndex + 1 < fever.maxWaves) startNextFeverWave(nowBeat);
        else {
          finishFeverRewards();
          exitFever(Math.ceil(nowBeat - 0.04));
        }
      }
    }
    function updateTopSpotlights(nowBeat) {
      if (!topLightsEl) return;
      const state = getSpotlightState(effectiveMode(), Boolean(fever), nowBeat);
      if (!updateTopSpotlights.cache) {
        updateTopSpotlights.cache = {
          pivots: Array.from(topLightsEl.querySelectorAll('.lamp-pivot')),
          beams: Array.from(topLightsEl.querySelectorAll('.lamp-beam')),
          lenses: Array.from(topLightsEl.querySelectorAll('.lamp-lens')),
          halos: Array.from(topLightsEl.querySelectorAll('.lamp-halo')),
          stops: [0, 1, 2, 3].map(i => Array.from(topLightsEl.querySelectorAll('#top-beam-' + i + ' stop')))
        };
      }
      const c = updateTopSpotlights.cache;
      topLightsEl.classList.toggle('is-off', !state.on);
      topLightsEl.classList.toggle('is-fever', Boolean(fever));
      state.lamps.forEach((lamp, i) => {
        if (c.pivots[i]) c.pivots[i].setAttribute('transform', `rotate(${lamp.angle.toFixed(2)})`);
        if (c.beams[i]) c.beams[i].style.opacity = state.beamOpacity;
        if (lamp.color) {
          if (c.lenses[i]) c.lenses[i].setAttribute('fill', lamp.color);
          if (c.halos && c.halos[i]) c.halos[i].setAttribute('fill', lamp.color);
          (c.stops[i] || []).forEach(stop => stop.setAttribute('stop-color', lamp.color));
        }
      });
    }
    // ---------- challenge mode ----------

    function buildPlan(words, total) {
      const plan = [];
      let prev = null, bag = [];
      while (plan.length < total) {
        if (!bag.length) bag = shuffleArr(words.slice());
        let w = bag.shift();
        if (w === prev && words.length > 1 && bag.length) { bag.push(w); w = bag.shift(); }
        if (w === prev && words.length > 1) continue;
        plan.push(w);
        prev = w;
      }
      return plan;
    }
    function nextEndlessVerb() {
      if (!challenge.bag.length) challenge.bag = shuffleArr(challenge.words.slice());
      let w = challenge.bag.shift();
      if (w === challenge.verb && challenge.words.length > 1) {
        if (challenge.bag.length) { challenge.bag.push(w); w = challenge.bag.shift(); }
      }
      return w;
    }
    function setupChallengeQuestion() {
      const endless = challenge.total === 'endless';
      let tOpt;
      if (challenge.kind === 'timed' && challenge.timeLimitSec !== 'endless') tOpt = clamp01(challenge.elapsedMs / (challenge.timeLimitSec * 1000));
      else if (endless) tOpt = Math.min(1, challenge.idx / 19);
      else tOpt = challenge.total > 1 ? challenge.idx / (challenge.total - 1) : 1;
      let tBpm;
      if (challenge.kind === 'timed' && challenge.timeLimitSec !== 'endless') tBpm = clamp01((challenge.elapsedMs - challenge.bpmResetElapsedMs) / (challenge.timeLimitSec * 1000));
      else if (endless) tBpm = Math.min(1, Math.max(0, challenge.idx - challenge.bpmResetIdx) / 19);
      else tBpm = challenge.total > 1 ? clamp01(Math.max(0, challenge.idx - challenge.bpmResetIdx) / (challenge.total - 1)) : 1;
      challenge.verb = endless ? nextEndlessVerb() : challenge.plan[challenge.idx];
      const nextOpt = tOpt < 0.25 ? 2 : tOpt < 0.55 ? 3 : 4;
      challenge.optCount = Math.max(challenge.optCount || 2, nextOpt);
      challenge.options = buildOptionsFor(challenge.verb, challenge.optCount, challenge.seed + challenge.idx * 37);
      challenge.bpm = Math.min(CHALLENGE_MAX_BPM, Math.round(CHALLENGE_BASE_BPM + (CHALLENGE_MAX_BPM - CHALLENGE_BASE_BPM) * tBpm));
      audio.beat.setBpm(challenge.bpm);
      syncBpmUi(challenge.bpm);
      challenge.limitBeats = ((10 - 6 * tBpm) * challenge.bpm) / 60;
      challenge.timerElapsed = 0;
      challenge.timerTickBeat = questionStartBeat;
      challenge.questionStartMs = performance.now();
      challenge.answerAtMs = null;
      challenge.triedWrong = false;
      challenge.triedWrongList = [];
      challenge.mode = gameMode === 'random' ? pickOther(BASE_MODES, challenge.mode) : gameMode;
      challenge.char = charId === 'random' ? pickOther(CHAR_IDS, challenge.char) : charId;
      challenge.flip = gameMode === 'random' ? Math.random() < 0.5 : false;
      pendingChoice = null; wrongAnim = null; celeb = null;
      elements['timer-track'].hidden = false;
      buildCharMenu();
    }
    function startChallenge(words, opts) {
      const kind = opts.kind;
      const total = kind === 'timed' ? 'endless' : opts.total;
      const recordKey = challengeRecordKey(kind, kind === 'timed' ? opts.timeLimitSec : opts.total);
      challenge = {
        words: words.slice(), kind, timeLimitSec: kind === 'timed' ? opts.timeLimitSec : null,
        total, idx: 0, seed: randomSeed(), verb: null, bag: [],
        score: 0, streak: 0, bestStreak: 0, correctCount: 0, missed: [],
        elapsedMs: 0, lastTickMs: null, timedOut: false, answered: 0,
        multTenths: 10, multProgress: 0, feverCount: 0,
        questionStartMs: 0, answerAtMs: null,
        bpmResetElapsedMs: 0, bpmResetIdx: 0, optCount: 2,
        recordKey, startBest: getHighScore(recordKey), brokeRecord: false,
        plan: total === 'endless' ? [] : buildPlan(words, total)
      };
      clearFever();
      feverCorrects = 0;
      pendingFeverStart = false;
      questionStartBeat = Math.ceil(audio.beat.getBeat() + 0.5);
      setupChallengeQuestion();
      beginOptionReveal(questionStartBeat, qoptions().length);
      renderControls();
    }
    function startChallengeFromSettings() {
      const words = selectedWords.filter(id => validIds.has(id));
      if (!words.length) return;
      ensureBgm();
      startChallenge(shuffleArr(words), chType === 'timed' ? { kind: 'timed', timeLimitSec: chTime } : { kind: 'count', total: chCount });
    }
    function exitChallenge() {
      clearFever();
      feverCorrects = 0;
      pendingFeverStart = false;
      challenge = null;
      elements['timer-track'].hidden = true;
      audio.beat.setBpm(freeBpm);
      syncBpmUi(freeBpm);
      questionStartBeat = audio.beat.getBeat();
      rollPerQuestion();
      setupFreeQuestion();
      buildCharMenu();
      beginOptionReveal(questionStartBeat, qoptions().length);
      renderControls();
      syncScoreHud();
      if (feverForced && !fever) startFever(Math.ceil(audio.beat.getBeat() + 0.2), { forced: true });
    }
    function endChallenge() {
      clearFever();
      const ch = challenge;
      challenge = 'settling';
      pendingChoice = null; wrongAnim = null; celeb = null; optionReveal = null; clearFx();
      elements['timer-track'].hidden = true;
      syncProgressBar();
      syncScoreHud();
      audio.fanfare();
      if (ch.score > getHighScore(ch.recordKey)) setHighScore(ch.recordKey, ch.score);
      const best = getHighScore(ch.recordKey);
      const answered = ch.kind === 'count' && ch.total !== 'endless' ? ch.total : Math.max(ch.answered, ch.correctCount);
      const ratio = answered > 0 ? ch.correctCount / answered : 0;
      const rating = answered === 0 ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
      lastFocus = document.activeElement;
      elements['dialog-title'].textContent = ch.timedOut ? '⏱ 时间到！' : '🔥 挑战完成！';
      if (ch.kind === 'timed' && ch.timeLimitSec !== 'endless') {
        elements['dialog-text'].textContent = `限时 ${ch.timeLimitSec}秒 · 总积分 ${ch.score} · 答对 ${ch.correctCount} / ${answered} · 最高连击 ×${ch.bestStreak}`;
      } else if (ch.kind === 'timed') {
        elements['dialog-text'].textContent = `用时 ${formatClockSec(ch.elapsedMs)} · 总积分 ${ch.score} · 答对 ${ch.correctCount} / ${answered} · 最高连击 ×${ch.bestStreak}`;
      } else {
        elements['dialog-text'].textContent = `总积分 ${ch.score} · 答对 ${ch.correctCount} / ${answered} · 最高连击 ×${ch.bestStreak}`;
      }
      elements['dialog-text'].textContent += ` · 最高分 ${best}`;
      const extra = elements['dialog-extra'];
      extra.replaceChildren();
      const starsRow = document.createElement('div');
      starsRow.className = 'result-stars';
      for (let i = 0; i < 3; i++) {
        const slot = document.createElement('span');
        slot.className = 'star-slot' + (i < rating ? ' lit' : '');
        slot.textContent = '★';
        starsRow.appendChild(slot);
      }
      extra.appendChild(starsRow);
      if (ch.brokeRecord || (ch.startBest === 0 && ch.score > 0)) {
        const recordBadge = document.createElement('div');
        recordBadge.className = 'new-record-badge';
        recordBadge.textContent = ch.brokeRecord ? `🏆 突破最高分！新纪录 ${ch.score}` : `🏆 新纪录 ${ch.score}`;
        extra.appendChild(recordBadge);
      }
      if (ch.missed.length) {
        const title = document.createElement('div');
        title.className = 'missed-title';
        title.textContent = '复习一下这些词：';
        extra.appendChild(title);
        const list = document.createElement('div');
        list.className = 'missed-list';
        ch.missed.forEach(id => {
          const entry = app.VOCABULARY.find(item => item.id === id);
          if (!entry) return;
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'missed-chip';
          chip.textContent = `🔊 ${entry.word} · ${entry.meaning}`;
          chip.addEventListener('click', () => audio.speak(entry.word));
          list.appendChild(chip);
        });
        extra.appendChild(list);
      } else if (ch.correctCount > 0) {
        const perfect = document.createElement('div');
        perfect.className = 'perfect-badge';
        perfect.textContent = '★ 全对通关，零失误！';
        extra.appendChild(perfect);
      }
      const actions = document.createElement('div');
      actions.className = 'result-actions';
      const again = document.createElement('button');
      again.type = 'button'; again.className = 'primary'; again.textContent = '🔥 再来一局挑战';
      again.addEventListener('click', () => {
        if (elements.dialog.open) elements.dialog.close();
        challenge = null;
        startChallengeFromSettings();
      });
      const back = document.createElement('button');
      back.type = 'button'; back.textContent = '返回自由模式';
      back.addEventListener('click', () => { closeDialog(); });
      actions.append(again, back);
      const panelMount = document.createElement('div');
      panelMount.className = 'result-ch-settings';
      extra.appendChild(panelMount);
      buildChallengeSettingsPanel(panelMount, actions);
      extra.hidden = false;
      elements['dialog-confirm'].hidden = true;
      elements['dialog-cancel'].hidden = true;
      dialogAction = null;
      elements.dialog.showModal();
    }
    // ---------- challenge setup dialog ----------
    function openChallengeDialog() {
      const act = document.getElementById('ch-actions');
      act.hidden = false;
      buildChallengeSettingsPanel(elements['ch-settings-panel'], act);
      elements['challenge-dialog'].showModal();
    }
    elements['ch-cancel'].addEventListener('click', () => { audio.tap(); elements['challenge-dialog'].close(); });
    elements['ch-start'].addEventListener('click', () => {
      if (!selectedWords.length) return;
      audio.tap();
      elements['challenge-dialog'].close();
      startChallengeFromSettings();
    });
    elements.challenge.addEventListener('click', () => {
      audio.tap();
      closeSettingsMenu();
      openChallengeDialog();
    });
    elements['quick-challenge-btn'].addEventListener('click', () => {
      audio.tap();
      if (!challenge) { startChallengeFromSettings(); return; }
      if (challenge === 'settling') return;
      if (isEndlessChallenge(challenge)) endChallenge();
      else exitChallenge();
    });
    // ---------- dialogs ----------
    function openDialog(title, text, action) {
      dialogAction = action || null; lastFocus = document.activeElement;
      elements['dialog-title'].textContent = title;
      elements['dialog-text'].textContent = text;
      elements['dialog-extra'].hidden = true;
      elements['dialog-extra'].replaceChildren();
      elements['dialog-confirm'].hidden = !action;
      elements['dialog-confirm'].textContent = '确定';
      elements['dialog-cancel'].hidden = false;
      elements.dialog.showModal();
      elements['dialog-cancel'].focus();
    }
    function closeDialog() {
      if (elements.dialog.open) elements.dialog.close();
      if (challenge === 'settling') exitChallenge();
      if (lastFocus && lastFocus.isConnected) lastFocus.focus();
    }
    function restartGame() {
      clearFever();
      feverCorrects = 0;
      pendingFeverStart = false;
      if (challenge) { challenge = null; elements['timer-track'].hidden = true; }
      clearFx();
      pendingChoice = null; wrongAnim = null; celeb = null;
      freePool = []; freePrev = null; freeRoundIdx = 0; freeScore = 0; freeStreak = 0; freeBestStreak = 0; freeCorrectCount = 0;
      audio.beat.setBpm(freeBpm);
      syncBpmUi(freeBpm);
      questionStartBeat = Math.ceil(audio.beat.getBeat() + 0.5);
      rollPerQuestion();
      setupFreeQuestion();
      buildCharMenu();
      beginOptionReveal(questionStartBeat, qoptions().length);
      renderControls();
      syncScoreHud();
      if (feverForced && !fever) startFever(Math.ceil(audio.beat.getBeat() + 0.2), { forced: true });
    }
    // ---------- wiring ----------
    elements.restart.addEventListener('click', () => { audio.tap(); closeSettingsMenu(); openDialog('重新开始？', '当前进度将被替换，准备好了吗？', restartGame); });
    elements.sound.addEventListener('click', () => {
      audio.toggle(); syncSoundButton(); audio.tap();
    });
    function syncSoundButton() {
      const on = audio.isEnabled();
      elements.sound.textContent = on ? '🔊 音效' : '🔇 静音';
      elements.sound.setAttribute('aria-pressed', String(on));
    }
    elements['settings-btn'].addEventListener('click', event => {
      event.stopPropagation();
      audio.tap();
      if (elements['settings-menu'].hidden) openSettingsMenu();
      else closeSettingsMenu();
    });
    elements['open-words-page'].addEventListener('click', () => {
      audio.tap();
      elements['settings-home'].hidden = true;
      elements['settings-words-page'].hidden = false;
      renderWordPicker(elements['settings-word-picker']);
    });
    elements['words-back'].addEventListener('click', () => { audio.tap(); showSettingsHome(); });
    const rdToggle = document.getElementById('rand-dist-toggle');
    rdToggle.checked = randomDistractors;
    rdToggle.addEventListener('change', () => {
      audio.tap();
      randomDistractors = rdToggle.checked;
      persist('l0-verb-rand-dist-v2', randomDistractors ? '1' : '0');
      rebuildLiveOptions();
    });
    const fvToggle = document.getElementById('fever-toggle');
    fvToggle.checked = feverForced;
    fvToggle.addEventListener('change', () => {
      audio.tap();
      feverForced = fvToggle.checked;
      persist(FEVER_KEY, feverForced ? '1' : '0');
      if (feverForced) {
        if (!fever) {
          pendingFeverStart = false;
          pendingChoice = null; wrongAnim = null; celeb = null; optionReveal = null;
          clearFx();
          if (challenge && challenge !== 'settling' && challenge.total !== 'endless' && challenge.idx >= challenge.total) return;
          startFever(Math.ceil(audio.beat.getBeat() + 0.2), { forced: true });
        }
      } else {
        pendingFeverStart = false;
        if (fever) exitFever(Math.ceil(audio.beat.getBeat() + 0.5));
      }
    });
    const fvSlotsSlider = document.getElementById('fever-slots-slider');
    const fvSlotsVal = document.getElementById('fever-slots-val');
    fvSlotsSlider.value = String(feverSlots);
    fvSlotsVal.textContent = String(feverSlots);
    fvSlotsSlider.addEventListener('input', () => {
      feverSlots = Math.max(FEVER_MIN_SLOTS, Math.min(FEVER_MAX_SLOTS, Math.round(Number(fvSlotsSlider.value) || FEVER_SLOT_COUNT)));
      persist(FEVER_SLOTS_KEY, String(feverSlots));
      fvSlotsVal.textContent = String(feverSlots);
      if (fever) {
        const nowBeat = audio.beat.getBeat();
        const candidates = pickFeverCandidates(fever.wave.verbs);
        fever.spanBeats = calcFeverBeltSpanBeats(feverSlots);
        const belt = buildFeverCards(candidates, nowBeat, fever.spanBeats);
        fever.wave = createFeverWave(candidates);
        fever.cards = belt.cards;
        fever.cycleBeats = belt.cycleBeats;
        fever.waveDoneBeat = null;
        renderControls();
      }
    });
    document.addEventListener('click', event => {
      if (!elements['settings-menu'].hidden && !event.target.closest('.corner-wrap')) closeSettingsMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !elements['settings-menu'].hidden) closeSettingsMenu();
    });
    elements['dialog-cancel'].addEventListener('click', closeDialog);
    elements['dialog-confirm'].addEventListener('click', () => { const action = dialogAction; closeDialog(); if (action) action(); });
    elements.dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
    elements['bpm-slider'].addEventListener('input', e => {
      const v = Number(e.target.value);
      freeBpm = v;
      persist(BPM_KEY, String(v));
      if (!challenge) audio.beat.setBpm(v);
      syncBpmUi(challenge && challenge !== 'settling' ? challenge.bpm : v);
    });
    function syncBpmUi(v) {
      elements['bpm-slider'].value = String(freeBpm);
      elements['bpm-val'].textContent = challenge && challenge !== 'settling' ? `${v} BPM · 挑战变速中` : `${v} BPM`;
    }
    theatre.addEventListener('pointerdown', ensureBgm, { once: false });
    // ---------- master rhythm loop ----------
    const bdots = Array.from(elements['beat-dots'].querySelectorAll('.bdot'));
    function updateBeatDots(nowBeat) {
      const barBeat = ((nowBeat % 4) + 4) % 4;
      const idx = Math.floor(barBeat);
      bdots.forEach((d, i) => {
        const on = i === idx;
        d.classList.toggle('on', on);
        d.classList.toggle('first', on && i === 0);
        d.classList.toggle('other', on && i !== 0);
      });
      if (idx !== lastBeatIdx) {
        lastBeatIdx = idx;
        if (idx === 0) {
          stage.classList.add('is-beat-down');
          setTimeout(() => stage.classList.remove('is-beat-down'), 140);
        }
      }
    }
    function updateTimer(nowBeat) {
      if (!challenge || challenge === 'settling' || fever) return;
      const paused = Boolean(pendingChoice || celeb || wrongAnim);
      if (paused) challenge.timerTickBeat = nowBeat;
      else {
        challenge.timerElapsed = (challenge.timerElapsed || 0) + Math.max(0, nowBeat - (challenge.timerTickBeat || nowBeat));
        challenge.timerTickBeat = nowBeat;
      }
      const remaining = Math.max(0, challenge.limitBeats - challenge.timerElapsed);
      const frac = clamp01(remaining / challenge.limitBeats);
      elements['timer-fill'].style.width = (frac * 100).toFixed(1) + '%';
      elements['timer-track'].classList.toggle('is-urgent', frac < 0.25 && frac > 0 && !paused);
    }
    function tick() {
      requestAnimationFrame(tick);
      if (document.hidden || elements.dialog.open || elements['challenge-dialog'].open) {
        if (challenge && challenge !== 'settling') challenge.lastTickMs = null;
        return;
      }
      const nowBeat = audio.beat.getBeat();
      updateBeatDots(nowBeat);
      if (challenge && challenge !== 'settling' && challenge.kind === 'timed' && !fever && updateTimedChallenge(performance.now())) return;
      processOptionReveal(nowBeat);
      if (challenge && challenge !== 'settling') updateTimer(nowBeat);
      processPending(nowBeat);
      processCeleb(nowBeat);
      processWrong(nowBeat);
      processTimeout(nowBeat);
      if (!fever && challenge && challenge !== 'settling') { maybeChargeFever(); maybePityFever(); }
      syncFeverCharge();
      updateTopSpotlights(nowBeat);
      if (fever) processFever(nowBeat);
      if (fever) {
        const fid = qid() || fever.wave.verbs[0];
        draw({
          mode: 'fever',
          fever: { verbs: fever.wave.verbs, statuses: fever.wave.statuses.slice(), beat: Math.max(0, nowBeat - fever.startBeat), roster: fever.roster },
          flipX: false
        }, fid);
      } else if (qid()) draw(buildFrameOpts(qid(), nowBeat));
    }
    // ---------- boot ----------
    audio.beat.setBpm(freeBpm);
    syncBpmUi(freeBpm);
    rollPerQuestion();
    setupFreeQuestion();
    syncSoundButton();
    questionStartBeat = Math.ceil(audio.beat.getBeat() + 0.5);
    beginOptionReveal(questionStartBeat, qoptions().length);
    renderControls();
    syncWordsEntryCount();
    if (feverForced) startFever(Math.ceil(audio.beat.getBeat() + 0.2), { forced: true });
    requestAnimationFrame(tick);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
