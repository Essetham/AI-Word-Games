(function (root) {
  'use strict';
  if (typeof document === 'undefined') return;
  const repo = root.ActionRepo;
  const BE = root.BlendEngine;
  if (!repo || !BE) return;
  const kp = repo.keyposes, sample = repo.sample, rig = repo.rig, composer = repo.composer;
  const $ = id => document.getElementById(id);
  const CYCLE = 2.4;
  const state = { upper: 'eat', lower: 'walk', playing: true, speed: 1, playhead: 0, timing: 'sync', skin: 'hero', loop: true };
  const PRESETS = [
    ['eat', 'walk', '边走边吃'], ['drink', 'run', '边跑边喝'], ['sing', 'jump', '边跳边唱'],
    ['look', 'ride', '骑车远望'], ['listen', 'walk', '边走边听'], ['eat', 'sit', '坐着吃'],
    ['kiss', 'jump', '跳起亲小熊'], ['cut', 'walk', '边走边剪'], ['drink', 'kick', '边喝边踢'],
    ['thank', 'stop', '急刹鞠躬'], ['sing', 'walk-loop', '边走边唱 · 下半身循环'], ['eat-loop', 'run-loop', '边跑边吃 · 双循环']
  ];
  const NAT_DUR = { run: 1.4, walk: 1.9, jump: 1.7, stop: 1.7, kick: 1.8, ride: 1.6, roll: 2.1, fly: 2.2, swim: 2.0 };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function baseOf(id) { return kp.KEYFRAMES[id] && kp.KEYFRAMES[id].loopOf ? kp.KEYFRAMES[id].loopOf : id; }
  function zhOf(id) { return BE.ZH[baseOf(id)] || ''; }
  function name(id) {
    if (id === 'none') return '无';
    return `${id} ${zhOf(id)}${id !== baseOf(id) ? '（循环）' : ''}`;
  }
  function keyMax(id) { return id === 'none' ? 0 : BE.lastTime(id); }
  function timeFor(id, phase) { return id === 'none' ? 0 : keyMax(id) * phase; }

  function opts() {
    return {
      autoMirror: $('bl-auto-mirror').checked,
      treadmill: $('bl-treadmill').checked,
      showUpperProps: $('bl-upper-props').checked,
      showLowerProps: $('bl-lower-props').checked,
      showSceneProps: $('bl-scene-props').checked,
      showFx: $('bl-fx').checked,
      upperLeanWeight: +$('bl-upper-lean').value,
      lowerLeanWeight: +$('bl-lower-lean').value,
      upperAmp: +$('bl-amp').value,
      yawMode: $('bl-yaw-mode').value
    };
  }
  function phases() {
    if (state.timing === 'sync') {
      const p = (state.playhead / CYCLE) % 1;
      return [p, p];
    }
    const du = NAT_DUR[BE.baseVariantOf(state.upper)] || 2.8, dl = NAT_DUR[BE.baseVariantOf(state.lower)] || 2.8;
    return [(state.playhead / du) % 1, (state.playhead / dl) % 1];
  }
  function currentBlend() {
    const [pu, pl] = phases();
    return BE.blendActions(state.upper, timeFor(state.upper, pu) || 0, state.lower, timeFor(state.lower, pl) || 0, opts());
  }
  function activeKeyLabel(id, t) {
    if (id === 'none') return 'neutral 默认站立';
    const keys = kp.KEYFRAMES[id].keys;
    let i = 0;
    while (i + 1 < keys.length && t >= keys[i + 1].t) i++;
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
    return a === b ? (a.label || a.id) : `${a.label || a.id} → ${b.label || b.id}`;
  }
  function renderMain() {
    const b = currentBlend();
    $('bl-stage').innerHTML = BE.blendBody(b, state.skin, 'stage');
    $('bl-stage-badge').textContent = `${name(state.upper)} × ${name(state.lower)} · ${activeKeyLabel(state.upper, b.tU)} / ${activeKeyLabel(state.lower, b.tL)}${b.mirrorU ? ' · mirrored' : ''}`;
  }
  function sourceSvg(id, t, label) {
    if (id === 'none') return '<text x="480" y="350" text-anchor="middle" font-size="26" fill="#7a8c99">无（默认站立）</text>';
    const key = sample.sampleAction(id, t);
    return composer.keyBody(id, key, state.skin, id + '-' + label, { hideGround: false });
  }
  function renderRefs() {
    const [pu, pl] = phases();
    $('bl-upper-ref').innerHTML = sourceSvg(state.upper, timeFor(state.upper, pu) || 0, 'u');
    $('bl-lower-ref').innerHTML = sourceSvg(state.lower, timeFor(state.lower, pl) || 0, 'l');
  }
  function renderFilm() {
    $('bl-film').innerHTML = [0, .18, .36, .54, .72, .9].map((p, i) => {
      const b = BE.blendActions(state.upper, timeFor(state.upper, p) || 0, state.lower, timeFor(state.lower, p) || 0, opts());
      return `<div class="bl-frame"><svg viewBox="0 0 960 720">${BE.blendBody(b, state.skin, 'f' + i)}</svg><div>${Math.round(p * 100)}%</div></div>`;
    }).join('');
  }
  function render() { renderMain(); renderRefs(); }
  function renderWithFilm() { render(); renderFilm(); }

  function makeActionButton(id, kind) {
    const btn = document.createElement('button');
    btn.className = 'bl-action-btn';
    btn.dataset.id = id;
    btn.dataset.kind = kind;
    const tier = BE.isLoopAction(id) ? 'loop 循环' : ((kind === 'upper' ? BE.UPPER_CORE : BE.LOWER_CORE).includes(id) ? 'core 易融合' : (kind === 'upper' ? 'scene 场景上肢' : 'full 全身/姿态'));
    btn.innerHTML = `<span><strong>${esc(id)}</strong> <span class="bl-zh">${esc(zhOf(id))}</span></span><span class="bl-badge-sm">${tier}</span>`;
    btn.onclick = () => { state[kind] = id; markActive(); updateTicks(); renderWithFilm(); };
    return btn;
  }
  function selector(panelId, kind, core, scene, coreTitle, sceneTitle, loopBase, loopTitle) {
    const panel = $(panelId);
    panel.querySelectorAll('.bl-dynamic').forEach(x => x.remove());
    const wrap = document.createElement('div');
    wrap.className = 'bl-dynamic';
    const none = document.createElement('button');
    none.className = 'bl-none-btn' + (state[kind] === 'none' ? ' is-active' : '');
    none.textContent = '无（默认站立）';
    none.onclick = () => { state[kind] = 'none'; markActive(); updateTicks(); renderWithFilm(); };
    wrap.appendChild(none);
    const variant = document.createElement('button');
    variant.className = 'bl-variant-btn';
    variant.type = 'button';
    variant.onclick = () => {
      const cur = state[kind];
      if (cur === 'none') return;
      const target = BE.isLoopAction(cur) ? BE.baseVariantOf(cur) : BE.loopVariantOf(cur);
      if (!target) return;
      state[kind] = target;
      markActive();
      updateTicks();
      renderWithFilm();
    };
    wrap.appendChild(variant);
    const showAll = document.createElement('label');
    showAll.className = 'bl-mini-toggle';
    showAll.innerHTML = '<input type="checkbox" class="bl-all-toggle"> 显示全部动作';
    wrap.appendChild(showAll);
    const grid = document.createElement('div');
    grid.className = 'bl-btn-grid';
    wrap.appendChild(grid);
    function fill(ids) { ids.forEach(id => grid.appendChild(makeActionButton(id, kind))); }
    function grouped() {
      grid.innerHTML = '';
      const add = (title, ids) => {
        if (!ids || !ids.length) return;
        const h = document.createElement('div');
        h.className = 'bl-group-title';
        h.textContent = title;
        grid.appendChild(h);
        fill(ids);
      };
      add(coreTitle, core);
      add(sceneTitle, scene);
      add(loopTitle, (loopBase || []).map(id => id + '-loop'));
    }
    grouped();
    showAll.querySelector('input').onchange = e => {
      grid.innerHTML = '';
      if (e.target.checked) {
        const h = document.createElement('div');
        h.className = 'bl-group-title';
        h.textContent = `全部动作 All ${Object.keys(kp.KEYFRAMES).length}`;
        grid.appendChild(h);
        fill(Object.keys(kp.KEYFRAMES));
      } else grouped();
      markActive();
    };
    panel.appendChild(wrap);
  }
  function markActive() {
    document.querySelectorAll('.bl-action-btn').forEach(b => b.classList.toggle('is-active', state[b.dataset.kind] === b.dataset.id));
    document.querySelectorAll('.bl-none-btn').forEach((b, i) => b.classList.toggle('is-active', (i ? state.lower : state.upper) === 'none'));
    document.querySelectorAll('.bl-variant-btn').forEach((b, i) => {
      const kind = i ? 'lower' : 'upper';
      const cur = state[kind];
      const target = cur === 'none' ? null : (BE.isLoopAction(cur) ? BE.baseVariantOf(cur) : BE.loopVariantOf(cur));
      if (!target) {
        b.textContent = '该动作没有循环版';
        b.disabled = true;
        b.classList.remove('is-loop');
        return;
      }
      b.disabled = false;
      b.textContent = BE.isLoopAction(cur) ? `↩ 切回基础版 ${target}` : `🔁 切到循环版 ${target}`;
      b.classList.toggle('is-loop', !BE.isLoopAction(cur));
    });
  }
  function updateTicks() {
    const el = $('bl-ticks');
    el.innerHTML = '';
    const add = (id, cls) => {
      if (id === 'none') return;
      const max = keyMax(id);
      for (const k of kp.KEYFRAMES[id].keys) {
        const s = document.createElement('span');
        s.className = 'bl-tick ' + cls;
        s.style.left = (k.t / max * 100) + '%';
        s.title = `${id}: ${k.label || k.id}`;
        el.appendChild(s);
      }
    };
    add(state.upper, 'is-upper');
    add(state.lower, 'is-lower');
  }
  function updatePlayBtn() { $('bl-play').textContent = state.playing ? '暂停 Pause' : '播放 Play'; }

  function setupPresets() {
    const box = $('bl-presets');
    PRESETS.forEach(([u, l, label]) => {
      const b = document.createElement('button');
      b.className = 'bl-chip';
      b.textContent = `${u} + ${l} ${label}`;
      b.onclick = () => { state.upper = u; state.lower = l; state.playhead = 0; state.playing = true; updatePlayBtn(); markActive(); updateTicks(); renderWithFilm(); };
      box.appendChild(b);
    });
    const r = document.createElement('button');
    r.className = 'bl-random';
    r.textContent = '🎲 随机组合';
    r.onclick = () => {
      const up = [...BE.UPPER_CORE, ...BE.UPPER_SCENE], lo = [...BE.LOWER_CORE, ...BE.LOWER_FULL];
      state.upper = up[Math.floor(Math.random() * up.length)];
      state.lower = lo[Math.floor(Math.random() * lo.length)];
      state.playhead = 0;
      state.playing = true;
      updatePlayBtn();
      markActive();
      updateTicks();
      renderWithFilm();
    };
    box.appendChild(r);
  }
  function setupControls() {
    $('bl-play').onclick = () => {
      if (!state.playing && state.playhead >= CYCLE) state.playhead = 0;
      state.playing = !state.playing;
      updatePlayBtn();
    };
    $('bl-restart').onclick = () => { state.playhead = 0; state.playing = true; updatePlayBtn(); render(); };
    [0.25, 0.5, 1, 1.5].forEach(v => {
      const b = document.createElement('button');
      b.className = 'bl-ctl' + (v === 1 ? ' is-active' : '');
      b.textContent = v + '×';
      b.onclick = () => {
        state.speed = v;
        document.querySelectorAll('#bl-speeds .bl-ctl').forEach(x => x.classList.remove('is-active'));
        b.classList.add('is-active');
      };
      $('bl-speeds').appendChild(b);
    });
    $('bl-sync').onclick = () => {
      state.timing = 'sync';
      $('bl-sync').classList.add('is-active');
      $('bl-independent').classList.remove('is-active');
    };
    $('bl-independent').onclick = () => {
      state.timing = 'independent';
      $('bl-independent').classList.add('is-active');
      $('bl-sync').classList.remove('is-active');
    };
    $('bl-scrub').oninput = e => {
      state.playhead = (+e.target.value / 100) * CYCLE;
      state.playing = false;
      updatePlayBtn();
      render();
    };
    document.querySelectorAll('[data-bl-skin]').forEach(b => {
      b.onclick = () => {
        state.skin = b.dataset.blSkin;
        document.querySelectorAll('[data-bl-skin]').forEach(x => x.classList.toggle('is-active', x === b));
        renderWithFilm();
      };
    });
    [['bl-upper-lean', 'bl-ulw-v'], ['bl-lower-lean', 'bl-llw-v'], ['bl-amp', 'bl-amp-v']].forEach(([id, out]) => {
      $(id).oninput = () => { $(out).textContent = (+$(id).value).toFixed(2); renderWithFilm(); };
    });
    ['bl-treadmill', 'bl-upper-props', 'bl-lower-props', 'bl-scene-props', 'bl-fx', 'bl-auto-mirror'].forEach(id => { $(id).onchange = renderWithFilm; });
    $('bl-yaw-mode').onchange = renderWithFilm;
    $('bl-loop').onchange = e => {
      state.loop = e.target.checked;
      if (state.loop && state.playhead >= CYCLE) { state.playhead = 0; state.playing = true; updatePlayBtn(); }
    };
  }

  let last = 0, raf = 0, active = false;
  function frame(now) {
    if (!active) return;
    if (!last) last = now;
    const dt = Math.min(.08, (now - last) / 1000);
    last = now;
    if (state.playing) {
      state.playhead += dt * state.speed;
      if (!state.loop && state.playhead >= CYCLE) {
        state.playhead = CYCLE;
        state.playing = false;
        updatePlayBtn();
      } else if (state.playhead > CYCLE * 1000) {
        state.playhead = state.playhead % CYCLE;
      }
      render();
    }
    const p = state.timing === 'sync' ? ((state.playhead / CYCLE) % 1) : phases()[1];
    $('bl-scrub').value = (p * 100).toFixed(1);
    $('bl-pct').textContent = Math.round(p * 100) + '%';
    raf = requestAnimationFrame(frame);
  }

  let booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    setupPresets();
    selector('bl-upper-panel', 'upper', BE.UPPER_CORE, BE.UPPER_SCENE, '核心上半身 (10) · 最易融合', '场景上半身 (12) · 道具/场景上肢', BE.LOOP_UPPER, '循环上半身 (10) · 无缝循环');
    selector('bl-lower-panel', 'lower', BE.LOWER_CORE, BE.LOWER_FULL, '核心下半身 (10) · 位移/站姿', '全身姿态下半身 (7) · 全身动作', BE.LOOP_LOWER, '循环下半身 (10) · 无缝循环');
    markActive();
    setupControls();
    updateTicks();
    renderWithFilm();
  }
  function activate() {
    boot();
    if (active) return;
    active = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function deactivate() {
    active = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  }

  root.ActionViewerBlend = { state, activate, deactivate, render, renderWithFilm, boot };
})(typeof globalThis !== 'undefined' ? globalThis : this);
