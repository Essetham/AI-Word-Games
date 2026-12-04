'use strict';
// Generates L0-Verb-Game/actions-export.html — a single self-contained HTML file
// inlining all runtime modules plus an interactive viewer for inspecting all 39
// actions with 6 characters (original hero + 5 chibi animals).
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const gameDir = path.join(__dirname, '..', '..', 'Game');
const sharedDir = path.join(__dirname, '..', '..', '..', 'shared');
const SHARED_MODULES = ['motion/tween.js', 'motion/rig.js', 'actions/worldModels.js', 'actions/keyframes.js', 'motion/sample.js', 'kits/fx.js', 'kits/props.js', 'actions/meta.js', 'kits/composer.js', 'kits/reactions.js', 'adapters/profiles.js', 'adapters/renderers.js'];
const GAME_MODULES = ['catalog.js', 'tween.js', 'rig.js', 'keyposes.js', 'scenes.js', 'animation.js', 'animals.js'];

function readModule(dir, file) {
  return fs.readFileSync(path.join(dir, file), 'utf8').replace(/<\/script/g, '<\\/script');
}

const CSS = `
:root {
  --ink: #1e3a42; --cream: #fff9ee; --coral: #ef6247; --gold: #f5b324;
  --mint: #28b477; --teal: #2d8c9e;
  font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
  color: var(--ink);
}
* { box-sizing: border-box; }
body { margin: 0; background: #f2dcc2; background-image: radial-gradient(#e5c5a2 8px, transparent 8.5px); background-size: 42px 42px; min-height: 100vh; }
button { font: inherit; cursor: pointer; color: inherit; }
.bar {
  position: sticky; top: 0; z-index: 20; background: var(--cream);
  border-bottom: 3px solid var(--ink); padding: 6px 14px;
  display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center;
}
.bar h1 { font-size: 19px; margin: 0; white-space: nowrap; }
.chars { display: flex; gap: 6px; }
.char-btn {
  display: flex; flex-direction: column; align-items: center; gap: 1px;
  border: 2.5px solid var(--ink); border-radius: 12px; background: #fff;
  padding: 4px 7px 3px; box-shadow: 0 3px 0 var(--ink); font-size: 11px; font-weight: 800;
  transition: transform .1s;
}
.char-btn svg { width: 40px; height: 40px; }
.char-btn:hover { transform: translateY(-2px); }
.char-btn.active { background: var(--gold); }
.tabs { display: flex; gap: 6px; }
.tab {
  border: 2.5px solid var(--ink); border-radius: 999px; background: #fff;
  padding: 6px 14px; font-size: 13px; font-weight: 800; box-shadow: 0 3px 0 var(--ink);
}
.tab.active { background: var(--coral); color: #fff; }
.controls { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 13px; font-weight: 700; }
.controls select, .controls button.speed {
  border: 2px solid var(--ink); border-radius: 8px; background: #fff; padding: 4px 8px; font-weight: 800; font-size: 12.5px;
}
.controls button.speed.active { background: var(--teal); color: #fff; }
.controls label { display: flex; gap: 4px; align-items: center; user-select: none; }
.picker-wrap { background: #fff8ec; border-bottom: 2.5px solid var(--ink); padding: 8px 18px; position: sticky; z-index: 15; }
.picker-top { display: flex; gap: 10px; align-items: center; margin-bottom: 6px; }
.picker-top input {
  border: 2px solid var(--ink); border-radius: 8px; padding: 5px 10px; font: inherit; font-size: 13px; width: 200px;
}
.navbtns button { border: 2px solid var(--ink); border-radius: 8px; background: #fff; padding: 4px 10px; font-weight: 800; box-shadow: 0 2px 0 var(--ink); }
.pills { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; }
.pill {
  border: 2px solid var(--ink); border-radius: 999px; background: #fff; white-space: nowrap;
  padding: 4px 11px; font-size: 12.5px; font-weight: 800; flex: none;
}
.pill.active { background: var(--mint); color: #fff; }
.pill small { opacity: .65; font-weight: 600; margin-left: 3px; }
main { padding: 18px; max-width: 1500px; margin: 0 auto; }
.compare-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.compare-grid .stage-box { height: clamp(220px, 34vh, 330px); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.compare-grid .stage-box svg { height: 100%; width: auto; max-width: 100%; }
.compare-grid .card .card-title { padding: 4px 10px; font-size: 13px; }
.char-btn svg { width: 34px; height: 34px; }
.card {
  background: var(--cream); border: 3px solid var(--ink); border-radius: 16px;
  box-shadow: 0 5px 0 var(--ink); overflow: hidden;
}
.card .card-title {
  display: flex; justify-content: space-between; align-items: center;
  padding: 7px 12px; font-weight: 900; font-size: 14.5px; border-bottom: 2.5px solid var(--ink); background: #fff;
}
.card .card-title small { font-weight: 700; opacity: .6; }
.stage-box { background: #ffefc8; position: relative; }
.stage-box.checker { background: repeating-conic-gradient(#e8e0d2 0% 25%, #fff 0% 50%) 0 0 / 28px 28px; }
.stage-box svg { display: block; width: 100%; height: auto; }
.stage-layout { display: grid; grid-template-columns: 1fr; gap: 14px; max-width: 980px; margin: 0 auto; }
.scrub-row { display: flex; gap: 12px; align-items: center; padding: 10px 14px; }
.scrub-row input[type=range] { flex: 1; accent-color: var(--coral); }
.keys-strip { display: flex; gap: 10px; padding: 10px 14px; overflow-x: auto; }
.key-thumb { border: 2.5px solid var(--ink); border-radius: 10px; background: #fff; width: 150px; flex: none; cursor: pointer; overflow: hidden; }
.key-thumb .klab { font-size: 11px; font-weight: 800; text-align: center; background: #fff; border-top: 2px solid var(--ink); padding: 2px; }
.key-thumb svg { display: block; width: 100%; height: auto; }
.grid39 { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.grid39 .card { cursor: pointer; }
.grid39 .card:hover { transform: translateY(-2px); }
.hint { font-size: 12.5px; opacity: .75; font-weight: 600; }
.scene-modes { display: flex; gap: 5px; }
.smode-btn { border: 2px solid var(--ink); border-radius: 8px; background: #fff; padding: 4px 9px; font-weight: 800; font-size: 12.5px; box-shadow: 0 2px 0 var(--ink); }
.smode-btn.active[data-smode="solo"] { background: #e8f6ec; }
.smode-btn.active[data-smode="tv"] { background: #ffe8df; }
.smode-btn.active[data-smode="dream"] { background: #dceeff; }
.smode-btn.active[data-smode="stage"] { background: #fff0b8; }
.smode-btn.active[data-smode="random"] { background: #e8e0ff; }
.smode-btn.active[data-smode="manga"] { background: #ffe8df; }
.smode-btn.active[data-smode="shadow"] { background: #fff3d2; }
.smode-btn.active[data-smode="mirror"] { background: #e8f8ff; }
.smode-btn.active[data-smode="robot"] { background: #e0f2f8; }
.smode-btn.active[data-smode="dojo"] { background: #f5ead2; }
.bpm-wrapv { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 800; }
.bpm-wrapv input { width: 90px; }
`;

const VIEWER = `
(function () {
  'use strict';
  const A = root0.L0VerbGame;
  const animals = A.animals;
  const VERBS = A.ACTIVE_VERBS.map(v => v.id);
  const WORD = id => (A.VOCABULARY.find(v => v.id === id) || { word: id, meaning: '' });
  const REAL_MODES = ['tv', 'dream', 'stage', 'manga', 'shadow', 'mirror', 'robot', 'dojo'];
  const pickOther = (list, prev) => {
    const pool = list.length > 1 ? list.filter(x => x !== prev) : list;
    return pool[Math.floor(Math.random() * pool.length)];
  };
  const state = {
    verb: 'kick', char: 'hero', view: 'compare', mode: 'snappy',
    speed: 1, smear: true, squash: true, transparent: false, sceneMode: 'solo', bpm: 120,
    rolledMode: 'tv', scrub: 0.45, filter: '', rolledFlip: false
  };
  const $ = sel => document.querySelector(sel);
  const main = $('main');

  function rollViewerRandom() {
    if (state.sceneMode !== 'random') return;
    state.rolledMode = pickOther(REAL_MODES, state.rolledMode);
    state.rolledFlip = Math.random() < 0.5;
    state.char = pickOther(animals.CHARACTERS.map(c => c.id), state.char);
    document.querySelectorAll('#chars .char-btn').forEach(b => b.classList.toggle('active', b.dataset.char === state.char));
  }
  function activeSceneMode(overrideMode) {
    return overrideMode || (state.sceneMode === 'random' ? state.rolledMode : state.sceneMode);
  }
  function drawHeroOf(charId) {
    return (pose, part) => animals.drawCharacter(pose, charId, part);
  }
  function renderInto(el, verb, charId, progress, mode, prefix, overrideMode, overrideFlip) {
    const keys = A.cloudKeyframes(verb);
    const now = performance.now();
    const isChibi = charId !== 'hero';
    const sm = activeSceneMode(overrideMode);
    const flipX = overrideFlip !== undefined ? Boolean(overrideFlip) : (state.sceneMode === 'random' ? state.rolledFlip : false);
    if (sm === 'dream') {
      const hero = progress < 0.15 ? 0 : Math.min(1, (progress - 0.15) / 0.85);
      el.innerHTML = A.renderFrame(verb, {
        mode: 'dream', hero, dreamCloud: progress, cloudOpacity: 1, zzzPhase: (now / 2200) % 1,
        isChibi, drawHero: drawHeroOf(charId), heroSkin: charId, flipX,
        smear: state.smear, squash: state.squash, prefix
      });
      return;
    }
    if (sm === 'tv') {
      const watchPhase = (now / 900) % 1;
      const opts = {
        mode: 'tv', tvProgress: progress, watchPhase,
        isChibi, drawHero: drawHeroOf(charId), heroSkin: charId, flipX,
        smear: state.smear, squash: state.squash, prefix
      };
      if (progress < 0.18) { opts.tvState = 'watching'; }
      else if (progress < 0.28) { opts.tvState = 'snap'; opts.snapProgress = (progress - 0.18) / 0.10; }
      else { opts.tvState = 'acting'; opts.hero = (progress - 0.28) / 0.72; }
      el.innerHTML = A.renderFrame(verb, opts);
      return;
    }
    if (sm === 'stage') {
      const opts = {
        mode: 'stage', syncProgress: progress, sweatPhase: (now / 1100) % 1,
        isChibi, drawHero: drawHeroOf(charId), heroSkin: charId, flipX,
        smear: state.smear, squash: state.squash, prefix
      };
      if (progress < 0.32) { opts.stageState = 'stuck'; }
      else if (progress < 0.42) { opts.stageState = 'snap'; opts.snapProgress = (progress - 0.32) / 0.10; }
      else { opts.stageState = 'synced'; }
      el.innerHTML = A.renderFrame(verb, opts);
      return;
    }
    if (sm === 'manga') {
      const opts = {
        mode: 'manga', mangaProgress: progress, tvProgress: progress, watchPhase: (now / 900) % 1,
        isChibi, flipX, smear: state.smear, squash: state.squash, prefix
      };
      if (progress < 0.18) { opts.tvState = 'watching'; }
      else if (progress < 0.28) { opts.tvState = 'snap'; opts.snapProgress = (progress - 0.18) / 0.10; }
      else { opts.tvState = 'acting'; opts.hero = (progress - 0.28) / 0.72; }
      el.innerHTML = A.renderFrame(verb, opts);
      return;
    }
    if (sm === 'shadow' || sm === 'mirror' || sm === 'robot' || sm === 'dojo') {
      const opts = {
        mode: sm, syncProgress: progress, sweatPhase: (now / 1100) % 1,
        isChibi, character: charId, heroSkin: charId, flipX,
        smear: state.smear, squash: state.squash, prefix
      };
      opts.character = charId;
      if (!opts.drawHero) opts.drawHero = drawHeroOf(charId);
      if (progress < 0.32) { opts.stageState = 'stuck'; }
      else if (progress < 0.42) { opts.stageState = 'snap'; opts.snapProgress = (progress - 0.32) / 0.10; }
      else { opts.stageState = 'synced'; }
      el.innerHTML = A.renderFrame(verb, opts);
      return;
    }
    let opts;
    if (mode === 'step') {
      const idx = Math.floor(progress) % keys.length;
      opts = { hero: keys[idx].t, cloud: null, drawHero: drawHeroOf(charId), heroSkin: charId, flipX, layout: 'solo', prefix };
    } else {
      opts = {
        hero: progress, heroMode: 'snappy', cloud: null,
        drawHero: drawHeroOf(charId), smearSkin: animals.smearSkin(charId), heroSkin: charId, flipX,
        smear: state.smear, squash: state.squash, layout: 'solo', prefix
      };
    }
    let svgText = A.renderFrame(verb, opts);
    svgText = svgText.replace('viewBox="0 0 960 720"', 'viewBox="70 110 820 595"');
    el.innerHTML = svgText;
  }

  // ---------- views ----------
  let players = [];
  function clearPlayers() { players = []; }
  function addPlayer(el, verb, charId, scale, overrideMode, overrideFlip) {
    players.push({ el, verb, charId, lastKey: '', scale: scale || 1, overrideMode: overrideMode || null, overrideFlip });
  }
  function shell(title, sub) {
    return '<div class="card"><div class="card-title"><span>' + title + '</span><small>' + sub + '</small></div>' +
      '<div class="stage-box' + (state.transparent ? ' checker' : '') + '"></div></div>';
  }
  function buildCompare() {
    clearPlayers();
    const word = WORD(state.verb);
    main.innerHTML = '<div class="compare-grid">' + animals.CHARACTERS.map(c =>
      '<div data-char="' + c.id + '">' + shell(c.name + ' <small>' + c.en + '</small>', word.word + ' · ' + word.meaning) + '</div>'
    ).join('') + '</div>';
    main.querySelectorAll('[data-char]').forEach(node => {
      addPlayer(node.querySelector('.stage-box'), state.verb, node.dataset.char);
    });
  }
  function buildStage() {
    clearPlayers();
    const word = WORD(state.verb);
    const keys = A.keyposes ? null : null;
    main.innerHTML = '<div class="stage-layout"><div class="card"><div class="card-title"><span>' +
      word.word + ' · ' + word.meaning + ' — ' + animals.CHARACTERS.find(c => c.id === state.char).name + '</span><small class="hint">拖动时间轴可暂停查看 · 点击关键帧定格</small></div>' +
      '<div class="stage-box' + (state.transparent ? ' checker' : '') + '"></div>' +
      '<div class="scrub-row"><span>0%</span><input id="scrub" type="range" min="0" max="1000" value="' + Math.round(state.scrub * 1000) + '"><span>100%</span></div>' +
      '<div class="keys-strip" id="keys-strip"></div></div></div>';
    addPlayer(main.querySelector('.stage-box'), state.verb, state.char);
    const strip = $('#keys-strip');
    const keyList = A_KEYS(state.verb);
    strip.innerHTML = keyList.map((k, i) => '<div class="key-thumb" data-t="' + k.t + '"><div class="ksvg"></div><div class="klab">K' + (i + 1) + ' · ' + k.id + '</div></div>').join('');
    strip.querySelectorAll('.key-thumb').forEach((thumb, i) => {
      const t = keyList[i].t;
      const p = i / Math.max(1, keyList.length - 1);
      const isChibi = state.char !== 'hero';
      const sm = activeSceneMode();
      if (sm === 'dream') {
        thumb.querySelector('.ksvg').innerHTML = A.renderFrame(state.verb, {
          mode: 'dream', hero: p, quiltOpacity: i === 0 ? 1 : 0.42,
          zzzPhase: 0.35, dreamCloud: 0.5, cloudOpacity: 1, isChibi,
          drawHero: drawHeroOf(state.char), heroSkin: state.char, flipX: state.sceneMode === 'random' ? state.rolledFlip : false, prefix: 'key' + i
        });
      } else if (sm === 'tv') {
        thumb.querySelector('.ksvg').innerHTML = A.renderFrame(state.verb, {
          mode: 'tv', tvState: i === 0 ? 'watching' : 'acting', hero: p, tvProgress: p,
          watchPhase: 0.2, isChibi, drawHero: drawHeroOf(state.char), heroSkin: state.char, flipX: state.sceneMode === 'random' ? state.rolledFlip : false, prefix: 'key' + i
        });
      } else if (sm === 'stage') {
        thumb.querySelector('.ksvg').innerHTML = A.renderFrame(state.verb, {
          mode: 'stage', stageState: i === 0 ? 'stuck' : 'synced', syncProgress: p, sweatPhase: 0.3,
          isChibi, drawHero: drawHeroOf(state.char), heroSkin: state.char, flipX: state.sceneMode === 'random' ? state.rolledFlip : false, prefix: 'key' + i
        });
      } else {
        thumb.querySelector('.ksvg').innerHTML = A.renderFrame(state.verb, {
          hero: t, cloud: null, drawHero: drawHeroOf(state.char), heroSkin: state.char, flipX: state.sceneMode === 'random' ? state.rolledFlip : false, layout: 'solo', prefix: 'key' + i
        });
      }
      thumb.addEventListener('click', () => {
        state.mode = 'paused'; state.scrub = p; syncModeUI();
      });
    });
    $('#scrub').addEventListener('input', e => {
      state.mode = 'paused'; state.scrub = e.target.value / 1000; syncModeUI();
    });
  }
  function A_KEYS(verb) {
    return A.keyposesKeys(verb);
  }
  function buildGrid() {
    clearPlayers();
    main.innerHTML = '<div class="grid39">' + VERBS.map((id, i) => {
      const w = WORD(id);
      return '<div data-verb="' + id + '">' + shell((i + 1) + '. ' + w.word + ' <small>' + w.meaning + '</small>', '') + '</div>';
    }).join('') + '</div>';
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const box = entry.target.querySelector('.stage-box');
        const verb = entry.target.dataset.verb;
        const existing = players.find(p => p.el === box);
        if (entry.isIntersecting && !existing) {
          addPlayer(box, verb, entry.target.dataset.rchar || state.char, 1, entry.target.dataset.rmode || null, entry.target.dataset.rflip === undefined ? undefined : entry.target.dataset.rflip === '1');
        }
        if (!entry.isIntersecting && existing) players = players.filter(p => p !== existing);
      });
    }, { rootMargin: '120px' });
    main.querySelectorAll('[data-verb]').forEach((node, idx) => {
      if (state.sceneMode === 'random') {
        node.dataset.rmode = REAL_MODES[Math.floor(Math.random() * REAL_MODES.length)];
        node.dataset.rchar = animals.CHARACTERS[Math.floor(Math.random() * animals.CHARACTERS.length)].id;
        node.dataset.rflip = Math.random() < 0.5 ? '1' : '0';
      }
      observer.observe(node);
      node.addEventListener('click', () => {
        state.verb = node.dataset.verb;
        if (node.dataset.rmode) state.rolledMode = node.dataset.rmode;
        if (node.dataset.rflip !== undefined) state.rolledFlip = node.dataset.rflip === '1';
        if (node.dataset.rchar) {
          state.char = node.dataset.rchar;
          document.querySelectorAll('#chars .char-btn').forEach(b => b.classList.toggle('active', b.dataset.char === state.char));
        }
        setView('stage');
      });
    });
  }
  function build() {
    start = performance.now();
    if (state.view === 'compare') buildCompare();
    else if (state.view === 'stage') buildStage();
    else buildGrid();
  }

  // ---------- top bar ----------
  function buildBar() {
    const charsBox = $('#chars');
    charsBox.innerHTML = animals.CHARACTERS.map(c =>
      '<button class="char-btn' + (c.id === state.char ? ' active' : '') + '" data-char="' + c.id + '">' + animals.drawAvatarSvg(c.id) + '<span>' + c.name + '</span></button>'
    ).join('');
    charsBox.querySelectorAll('.char-btn').forEach(btn => btn.addEventListener('click', () => {
      state.char = btn.dataset.char;
      charsBox.querySelectorAll('.char-btn').forEach(b => b.classList.toggle('active', b.dataset.char === state.char));
      build();
    }));
    document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => setView(tab.dataset.view)));
    $('#mode').addEventListener('change', e => { state.mode = e.target.value; });
    document.querySelectorAll('.speed').forEach(btn => btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.speed);
      document.querySelectorAll('.speed').forEach(b => b.classList.toggle('active', b === btn));
    }));
    const bpmv = document.getElementById('bpmv');
    if (bpmv) bpmv.addEventListener('input', () => {
      state.bpm = Number(bpmv.value);
      const lab = document.getElementById('bpmv-val');
      if (lab) lab.textContent = state.bpm + ' BPM';
    });
    document.querySelectorAll('.smode-btn').forEach(btn => btn.addEventListener('click', () => {
      state.sceneMode = btn.dataset.smode;
      document.querySelectorAll('.smode-btn').forEach(b => b.classList.toggle('active', b === btn));
      if (state.sceneMode === 'random') rollViewerRandom();
      build();
    }));
    $('#t-smear').addEventListener('change', e => { state.smear = e.target.checked; });
    $('#t-squash').addEventListener('change', e => { state.squash = e.target.checked; });
    $('#t-transparent').addEventListener('change', e => {
      state.transparent = e.target.checked;
      document.querySelectorAll('.stage-box').forEach(b => b.classList.toggle('checker', state.transparent));
    });
    $('#search').addEventListener('input', e => { state.filter = e.target.value.trim().toLowerCase(); buildPills(); });
    $('#prev').addEventListener('click', () => stepVerb(-1));
    $('#next').addEventListener('click', () => stepVerb(1));
    document.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') stepVerb(-1);
      if (e.key === 'ArrowRight') stepVerb(1);
    });
  }
  function syncModeUI() { $('#mode').value = state.mode; }
  function setView(view) {
    state.view = view;
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
    build();
  }
  function stepVerb(d) {
    const i = VERBS.indexOf(state.verb);
    state.verb = VERBS[(i + d + VERBS.length) % VERBS.length];
    rollViewerRandom();
    buildPills(); build();
  }
  function buildPills() {
    const box = $('#pills');
    box.innerHTML = VERBS.map((id, i) => {
      const w = WORD(id);
      const label = (i + 1) + '. ' + w.word + ' ' + w.meaning;
      if (state.filter && !(w.word.toLowerCase().includes(state.filter) || w.meaning.includes(state.filter) || id.includes(state.filter))) return '';
      return '<button class="pill' + (id === state.verb ? ' active' : '') + '" data-verb="' + id + '">' + (i + 1) + '. ' + w.word + '<small>' + w.meaning + '</small></button>';
    }).join('');
    box.querySelectorAll('.pill').forEach(pill => pill.addEventListener('click', () => {
      state.verb = pill.dataset.verb;
      rollViewerRandom();
      buildPills(); build();
    }));
    const active = box.querySelector('.pill.active');
    if (active) active.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  // ---------- animation loop ----------
  let start = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    const elapsed = now - start;
    for (const p of players) {
      let mode = state.mode, progress;
      if (mode === 'step') {
        progress = Math.floor(elapsed * state.speed / A.TIMING.cloudStepMs);
      } else {
        const dur = A.snappyDuration(p.verb, state.bpm);
        progress = mode === 'paused' ? state.scrub : (elapsed * state.speed / dur) % 1;
      }
      const sig = mode + '|' + progress + '|' + state.smear + state.squash + state.verb + p.charId + state.sceneMode + (p.overrideMode || state.rolledMode) + (p.overrideFlip !== undefined ? p.overrideFlip : state.rolledFlip);
      const continuous = mode === 'snappy' || state.sceneMode !== 'solo';
      if (sig === p.lastKey && !continuous) continue;
      if (continuous && Math.floor(now / 33) === p.lastFrame) continue;
      p.lastFrame = Math.floor(now / 33);
      p.lastKey = sig;
      renderInto(p.el, p.verb, p.charId, progress, mode, 'v' + p.verb + p.charId, p.overrideMode, p.overrideFlip);
    }
  }
  buildBar();
  buildPills();
  setView('compare');
  requestAnimationFrame(tick);
})();
`;

function generate() {
  const keyposesKeysShim = `
// helper: expose raw key list for the viewer keyframe strip
Object.assign(root.L0VerbGame = root.L0VerbGame || {}, {
  keyposesKeys: id => (root.L0VerbGame.keyposes.KEYFRAMES[id] || { keys: [] }).keys
});
`;
  const moduleScripts = [
    ...SHARED_MODULES.map(file => [sharedDir, file]),
    ...GAME_MODULES.map(file => [gameDir, file])
  ].map(([dir, file]) => '<script>\n' + readModule(dir, file) + '\n</' + 'script>').join('\n');
  const shimScript = '<script>(function(root){' + keyposesKeysShim.replace(/<\/script/g, '<\\/script') + '})(typeof globalThis !== "undefined" ? globalThis : this);</' + 'script>';
  const viewerScript = '<script>var root0 = typeof globalThis !== "undefined" ? globalThis : this;\n' + VIEWER.replace(/<\/script/g, '<\\/script') + '\n</' + 'script>';
  const html = '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>动作导出与Q版动物测试台</title>\n<link rel="icon" href="data:,">\n<style>' + CSS + '</style>\n</head>\n<body>\n' +
    '<div class="bar"><h1>动作导出与Q版动物测试台（全部 39 动作）</h1>\n' +
    '<div class="chars" id="chars"></div>\n' +
    '<div class="tabs">' +
    '<button class="tab active" data-view="compare">🐾 6 角色同屏对比</button>' +
    '<button class="tab" data-view="stage">🎬 单动作大舞台</button>' +
    '<button class="tab" data-view="grid">📋 39 动作全览</button></div>\n' +
    '<div class="controls">' +
    '<select id="mode"><option value="snappy">⚡ Snappy + 涂抹</option><option value="step">🎞 3帧定格</option><option value="paused">⏸ 暂停</option></select>' +
    '<button class="speed" data-speed="0.25">0.25x</button><button class="speed" data-speed="0.5">0.5x</button>' +
    '<button class="speed active" data-speed="1">1x</button><button class="speed" data-speed="1.5">1.5x</button>' +
    '<span class="scene-modes">' +
    '<button class="smode-btn active" data-smode="solo">🎭 单人</button>' +
    '<button class="smode-btn" data-smode="tv">📺 电视</button>' +
    '<button class="smode-btn" data-smode="dream">💤 做梦</button>' +
    '<button class="smode-btn" data-smode="stage">🎪 舞台</button>' +
    '<button class="smode-btn" data-smode="manga">📖 漫画</button>' +
    '<button class="smode-btn" data-smode="shadow">🔦 影子</button>' +
    '<button class="smode-btn" data-smode="mirror">🪞 镜子</button>' +
    '<button class="smode-btn" data-smode="robot">🤖 机器</button>' +
    '<button class="smode-btn" data-smode="dojo">🥋 道馆</button>' +
    '<button class="smode-btn" data-smode="random">🎲 随机</button></span>' +
    '<span class="bpm-wrapv">🎵<input id="bpmv" type="range" min="70" max="180" step="2" value="120"><span id="bpmv-val">120 BPM</span></span>' +
    '<label><input type="checkbox" id="t-smear" checked>涂抹</label>' +
    '<label><input type="checkbox" id="t-squash" checked>弹性缩放</label>' +
    '<label><input type="checkbox" id="t-transparent">透明底</label>' +
    '</div></div>\n' +
    '<div class="picker-wrap"><div class="picker-top"><input id="search" placeholder="搜索动作…"><span class="navbtns"><button id="prev">← 上一个</button><button id="next">下一个 →</button></span><span class="hint">键盘 ← / → 切换动作</span></div><div class="pills" id="pills"></div></div>\n' +
    '<main></main>\n' +
    moduleScripts + '\n' + shimScript + '\n' + viewerScript + '\n</body>\n</html>\n';
  const out = path.join(root, 'actions-export.html');
  fs.writeFileSync(out, html, 'utf8');
  console.log('written', out, html.length, 'bytes');
}
generate();
