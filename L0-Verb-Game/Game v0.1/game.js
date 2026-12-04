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
  const api = { VERSION, createGameState, currentVerb, currentOptions, currentAttempts, chooseAnswer, completeCelebration, advanceGame, validateSavedState };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
    startBrowser(root.L0VerbGame);
  }
  function startBrowser(app) {
    const byId = id => document.getElementById(id);
    const elements = Object.fromEntries(['round', 'stars', 'help', 'sound', 'restart', 'scene', 'prompt', 'feedback', 'options', 'replay', 'next', 'dialog', 'dialog-title', 'dialog-text', 'dialog-cancel', 'dialog-confirm'].map(id => [id, byId(id)]));
    const key = 'l0-verb-theatre-v1';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const clock = app.createClock(requestAnimationFrame.bind(root), cancelAnimationFrame.bind(root));
    let state = null, generation = 0, replaying = false, soundOn = false, audio = null, dialogAction = null, lastFocus = null;
    let svg = null, cloudValue = 0;
    try { state = validateSavedState(JSON.parse(localStorage.getItem(key))); } catch (_) {}
    function randomSeed() {
      if (root.crypto && root.crypto.getRandomValues) return root.crypto.getRandomValues(new Uint32Array(1))[0];
      return Math.floor(Math.random() * 4294967296);
    }
    if (!state) state = createGameState(randomSeed());
    function save() { try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) {} }
    function tone(correct) {
      if (!soundOn) return;
      try {
        const AudioContextClass = root.AudioContext || root.webkitAudioContext;
        if (!AudioContextClass) return;
        audio = audio || new AudioContextClass();
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = correct ? 660 : 220;
        gain.gain.setValueAtTime(0.05, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
        oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime + 0.18);
      } catch (_) {}
    }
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
    function actionOpacity(c) {
      const timing = app.TIMING;
      return clamp01(Math.min(c / timing.cloudFadeIn, (1 - c) / timing.cloudFadeOut));
    }
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }
    function draw(frame) {
      const id = currentVerb(state);
      if (!id) return;
      const source = app.renderFrame(id, { ...frame, prefix: 'runtime' });
      const incoming = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
      if (!svg) { svg = document.importNode(incoming, true); elements.scene.appendChild(svg); }
      else patchNode(svg, incoming);
    }
    function pauseIfNeeded() {
      if (document.hidden || elements.dialog.open) clock.pause();
      else clock.resume();
    }
    function startPrepare() {
      generation++; clock.cancel(); replaying = false;
      const star = app.successTime(currentVerb(state));
      if (reduced.matches) { draw({ hero: 0, cloud: star, cloudOpacity: 1, actionOpacity: 1 }); return; }
      const timeline = app.loop(app.tween('cloud', 0, 1, app.TIMING.cloudLoopMs));
      clock.play(timeline, values => {
        cloudValue = values.cloud;
        draw({ hero: 0, cloud: cloudValue, cloudOpacity: 1, actionOpacity: actionOpacity(cloudValue) });
      });
      pauseIfNeeded();
    }
    function startSuccess(isReplay) {
      generation++; clock.cancel(); replaying = isReplay;
      const active = generation, token = state.sceneToken, id = currentVerb(state), star = app.successTime(id);
      const frozen = cloudValue, timing = app.TIMING;
      renderControls();
      const complete = () => {
        if (generation !== active) return;
        replaying = false;
        if (!isReplay) state = completeCelebration(state, token);
        save(); renderControls();
      };
      if (reduced.matches) {
        clock.play(app.tween('progress', 0, 1, timing.reducedMs), () => draw({ hero: star, cloud: null }), complete);
      } else {
        const duration = Math.max(timing.minSuccessMs, timing.successMs * star / app.lastKeyTime(id));
        const timeline = app.parallel(app.tween('hero', 0, star, duration), app.tween('cloudOpacity', 1, 0, timing.cloudOutMs));
        clock.play(timeline, values => draw({ hero: values.hero, cloud: frozen, cloudOpacity: values.cloudOpacity, actionOpacity: actionOpacity(frozen) }), complete);
      }
      pauseIfNeeded();
    }
    function renderControls() {
      const finished = state.phase === 'finished', id = currentVerb(state);
      const verb = app.VOCABULARY.find(item => item.id === id);
      elements.round.textContent = finished ? '全部完成' : `第 ${state.round + 1} / ${app.ACTIVE_VERBS.length} 题`;
      elements.stars.textContent = `★ ${state.score}`;
      elements.prompt.textContent = state.phase === 'question' ? '看看脑袋里的动作，选一个英文词！' : finished ? '太棒了！' : `${verb.word} · ${verb.meaning}`;
      const attempts = currentAttempts(state);
      elements.feedback.textContent = state.phase === 'question' && attempts.length ? '再试一次，你可以的！' : state.phase === 'celebrating' ? '答对啦，看看动作！' : state.phase === 'solved' ? '答对啦！' : '';
      elements.options.replaceChildren();
      currentOptions(state).forEach((option, i) => {
        const button = document.createElement('button'), entry = app.VOCABULARY.find(item => item.id === option);
        const wrong = attempts.some(attempt => attempt.choice === option && !attempt.correct);
        button.type = 'button'; button.className = 'option' + (wrong ? ' wrong' : state.phase !== 'question' && option === id ? ' correct' : '');
        button.disabled = state.phase !== 'question' || wrong;
        const number = document.createElement('span'); number.className = 'number'; number.textContent = String(i + 1);
        button.append(number, document.createTextNode(entry.word));
        button.addEventListener('click', () => select(option));
        elements.options.appendChild(button);
      });
      elements.replay.disabled = state.phase !== 'solved' || replaying;
      elements.next.disabled = state.phase !== 'solved' || replaying;
      elements.next.textContent = state.round === app.ACTIVE_VERBS.length - 1 ? '完成 →' : '下一题 →';
    }
    function select(option) {
      const before = state;
      state = chooseAnswer(state, option);
      if (state === before) return;
      tone(state.phase === 'celebrating'); save(); renderControls();
      if (state.phase === 'celebrating') startSuccess(false);
    }
    function openDialog(title, text, action) {
      dialogAction = action || null; lastFocus = document.activeElement;
      elements['dialog-title'].textContent = title;
      elements['dialog-text'].textContent = text;
      elements['dialog-confirm'].hidden = !action;
      elements.dialog.showModal(); pauseIfNeeded();
      elements['dialog-cancel'].focus();
    }
    function closeDialog() {
      if (elements.dialog.open) elements.dialog.close();
      if (lastFocus && lastFocus.isConnected) lastFocus.focus();
      pauseIfNeeded();
    }
    elements.help.addEventListener('click', () => openDialog('怎么玩？', '看看思考云里的小人正在做什么，选择对应的英文词。答错可以再试；答对后看完表演，再进入下一题。也可以用键盘 1–4 选择。'));
    elements.restart.addEventListener('click', () => openDialog('重新开始？', '当前进度将被替换，准备好了吗？', () => {
      generation++; clock.cancel(); state = createGameState(randomSeed()); save(); renderControls(); startPrepare();
    }));
    elements.sound.addEventListener('click', () => {
      soundOn = !soundOn; elements.sound.textContent = soundOn ? '声音：开' : '声音：关'; elements.sound.setAttribute('aria-pressed', String(soundOn));
    });
    elements.replay.addEventListener('click', () => { if (state.phase === 'solved' && !replaying) startSuccess(true); });
    elements.next.addEventListener('click', () => {
      if (replaying) return;
      const next = advanceGame(state);
      if (next === state) return;
      generation++; clock.cancel(); state = next; save(); renderControls();
      if (state.phase === 'finished') openDialog('演出完成！', `39 个动作全部完成，获得 ${state.score} 颗星。`, null);
      else startPrepare();
    });
    elements['dialog-cancel'].addEventListener('click', closeDialog);
    elements['dialog-confirm'].addEventListener('click', () => { const action = dialogAction; closeDialog(); if (action) action(); });
    elements.dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
    elements.dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const buttons = Array.from(elements.dialog.querySelectorAll('button')).filter(button => !button.hidden && !button.disabled);
      if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
      else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
    });
    document.addEventListener('visibilitychange', pauseIfNeeded);
    document.addEventListener('keydown', event => {
      if (elements.dialog.open || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (/^[1-4]$/.test(event.key) && state.phase === 'question') {
        event.preventDefault(); select(currentOptions(state)[Number(event.key) - 1]);
      } else if (event.key === 'Enter' && state.phase === 'solved' && !replaying && !['BUTTON', 'INPUT'].includes(document.activeElement.tagName)) {
        event.preventDefault(); elements.next.click();
      }
    });
    reduced.addEventListener('change', () => {
      if (state.phase === 'question') startPrepare();
      else if (state.phase === 'celebrating') startSuccess(false);
      else if (state.phase === 'solved') { generation++; clock.cancel(); replaying = false; draw({ hero: app.successTime(currentVerb(state)), cloud: null }); renderControls(); }
    });
    renderControls();
    if (state.phase === 'question') startPrepare();
    else if (state.phase === 'solved') draw({ hero: app.successTime(currentVerb(state)), cloud: null });
    else if (state.phase === 'finished') openDialog('演出完成！', `39 个动作全部完成，获得 ${state.score} 颗星。`, null);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
