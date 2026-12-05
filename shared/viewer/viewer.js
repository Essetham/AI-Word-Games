(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const settingsApi = isNode ? require('./settings.js') : root.ActionViewerSettings;
  const repo = isNode ? {
    keyposes: require('../actions/keyframes.js'),
    sample: require('../motion/sample.js'),
    composer: require('../kits/composer.js'),
    props: require('../kits/props.js'),
    meta: require('../actions/meta.js')
  } : root.ActionRepo;
  const PI = Math.PI;
  const clamp01 = value => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
  const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let emptyPropKit = null;

  function actionOf(id) {
    const action = repo.keyposes.KEYFRAMES[id];
    if (!action) throw new Error(`unknown action: ${id}`);
    return action;
  }
  function whipEase(value) {
    const x = clamp01(value);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  }
  function squashTransform(pose, sx, sy, scale) {
    if (!scale) return '';
    const ax = 1 + (sx - 1) * scale;
    const ay = 1 + (sy - 1) * scale;
    return repo.sample.pivotScaleTransform(pose, ax, ay);
  }
  function smoothSample(id, progress, settings) {
    const action = actionOf(id);
    const lastT = repo.sample.lastKeyTime(id);
    const at = p => {
      let q = clamp01(p);
      if (action.loop && p < 0) q = 1 + p;
      if (action.loop && p > 1) q = p - 1;
      return repo.sample.sampleAction(id, q * lastT);
    };
    const cur = at(progress);
    let smear = '', impact = '';
    if (settings.smear && settings.smearScale > 0) {
      const dt = 0.018 * settings.smearScale;
      const prev1 = at(progress - dt);
      const prev2 = at(progress - dt * 2);
      const built = repo.sample.buildSmear(cur.pose, prev1.pose, prev2.pose, 0.35, null, null, settings.smearScale);
      smear = built.smear;
      impact = built.impact;
    }
    return { key: cur, smear, impact, heroTransform: '' };
  }
  function snapSample(id, progress, settings) {
    const action = actionOf(id);
    const keys = action.keys;
    const lastIndex = keys.length - 1;
    const segCount = Math.max(1, lastIndex);
    const isLoop = !!action.loop;
    const activeSpan = isLoop ? 1 : 0.88;
    const squashOn = settings.squash && settings.squashScale > 0;
    const smearOn = settings.smear && settings.smearScale > 0;
    const squashScale = squashOn ? settings.squashScale : 0;
    const settleFinal = u => {
      const cur = repo.sample.rawKey(keys[lastIndex]);
      let heroTransform = '';
      if (squashOn && lastIndex > 0) {
        const amp = repo.sample.hipBounceAmp(keys[lastIndex - 1].pose, keys[lastIndex].pose);
        const osc = Math.exp(-4.8 * u) * Math.sin(u * PI * 3);
        heroTransform = squashTransform(cur.pose, 1 + 0.26 * amp * osc, 1 - 0.26 * amp * osc, squashScale);
      }
      return { key: cur, smear: '', impact: '', heroTransform };
    };
    if (!isLoop && progress >= activeSpan) return settleFinal(clamp01((progress - activeSpan) / (1 - activeSpan)));
    const local = clamp01(progress / activeSpan);
    const segFloat = local * segCount;
    const segIndex = Math.min(segCount - 1, Math.floor(segFloat));
    const u = local >= 1 ? 1 : segFloat - segIndex;
    const hold = Math.min(0.85, Math.max(0.15, settings.snapStrength));
    if (u < hold) {
      const cur = repo.sample.rawKey(keys[segIndex]);
      if (segIndex > 0 || progress > 0.03) cur.pose = { ...cur.pose, face: { ...cur.pose.face, mood: Math.max(cur.pose.face.mood || 0, 1) } };
      const h = hold ? u / hold : 1;
      let heroTransform = '', impact = '';
      if (segIndex > 0) {
        const amp = repo.sample.hipBounceAmp(keys[segIndex - 1].pose, keys[segIndex].pose);
        if (squashOn && h < 0.72) {
          const p2 = h / 0.72;
          const osc = Math.exp(-4.8 * p2) * Math.sin(p2 * PI * 3);
          heroTransform = squashTransform(cur.pose, 1 + 0.26 * amp * osc, 1 - 0.26 * amp * osc, squashScale);
        }
        if (smearOn && h <= 0.22) impact = repo.sample.buildImpactSpark(keys[segIndex - 1].pose, keys[segIndex].pose, h / 0.22 * 0.16);
      }
      return { key: cur, smear: '', impact, heroTransform };
    }
    const q = clamp01((u - hold) / Math.max(0.001, 1 - hold));
    if (q < 0.16) {
      const cur = repo.sample.rawKey(keys[segIndex]);
      cur.pose = { ...cur.pose, face: { ...cur.pose.face, mood: Math.max(cur.pose.face.mood || 0, 1) } };
      const amp = repo.sample.hipBounceAmp(keys[segIndex].pose, keys[segIndex + 1].pose);
      const c = 0.09 * amp * Math.sin((q / 0.16) * PI / 2);
      return { key: cur, smear: '', impact: '', heroTransform: squashTransform(cur.pose, 1 + c, 1 - c, squashScale) };
    }
    const wRaw = (q - 0.16) / 0.84;
    const w = whipEase(wRaw);
    const cur = repo.sample.blendKeysAt(id, segIndex, w, true);
    const trail = 0.16 * Math.max(0.2, settings.smearScale);
    const prev1 = repo.sample.blendKeysAt(id, segIndex, whipEase(wRaw - trail), true);
    const prev2 = repo.sample.blendKeysAt(id, segIndex, whipEase(wRaw - trail * 2), true);
    const built = smearOn ? repo.sample.buildSmear(cur.pose, prev1.pose, prev2.pose, 0.35, null, null, settings.smearScale) : { smear: '', impact: '' };
    const amp = repo.sample.hipBounceAmp(keys[segIndex].pose, keys[segIndex + 1].pose);
    const bell = Math.sin(wRaw * PI);
    const heroTransform = squashTransform(cur.pose, 1 - 0.12 * amp * bell, 1 + 0.14 * amp * bell, squashScale);
    return { key: cur, smear: built.smear, impact: built.impact, heroTransform };
  }

  function sampleFrameWithSettings(id, progress, settingsInput) {
    const settings = settingsApi.normalizeSettings(settingsInput || settingsApi.DEFAULT_SETTINGS);
    const p = clamp01(progress);
    return settings.snap ? snapSample(id, p, settings) : smoothSample(id, p, settings);
  }
  function getEmptyPropKit() {
    if (!emptyPropKit) emptyPropKit = repo.props.createPropKit({}, { fallbackToDefault: false });
    return emptyPropKit;
  }
  function renderActionSvg(id, progress, settingsInput) {
    const settings = settingsApi.normalizeSettings(settingsInput || settingsApi.DEFAULT_SETTINGS);
    const sampled = sampleFrameWithSettings(id, progress, settings);
    const extra = {
      hideGround: !settings.showGround,
      propKit: settings.showProps ? undefined : getEmptyPropKit(),
      fxRegistry: settings.showFx ? undefined : {},
      heroTransform: sampled.heroTransform,
      smear: settings.smear ? sampled.smear : '',
      impact: settings.smear ? sampled.impact : ''
    };
    const body = repo.composer.keyBody(id, sampled.key, 'hero', undefined, extra);
    const content = settings.flip ? `<g transform="translate(960 0) scale(-1 1)">${body}</g>` : body;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${esc(id)}">${content}</svg>`;
  }
  function actionLabel(id) {
    return id.replace(/-/g, ' ');
  }
  function isLoopAction(id) {
    return !!repo.keyposes.KEYFRAMES[id].loop;
  }
  function loopPartner(id) {
    if (isLoopAction(id)) return repo.keyposes.KEYFRAMES[id].loopOf;
    return repo.keyposes.LOOP_ACTIONS && repo.keyposes.LOOP_ACTIONS[id];
  }

  function boot() {
    if (typeof document === 'undefined') return;
    const $ = selector => document.querySelector(selector);
    const nodes = {
      stagePanel: $('#av-stage-panel'), gridPanel: $('#av-grid-panel'), list: $('#av-action-list'),
      search: $('#av-search'), stage: $('#av-stage'), stageSvg: $('#av-stage-svg'), title: $('#av-action-title'),
      subtitle: $('#av-action-subtitle'), loopSwitch: $('#av-loop-switch'), play: $('#av-play'), replay: $('#av-replay'),
      replayBig: $('#av-replay-big'), endOverlay: $('#av-end-overlay'), scrubber: $('#av-scrubber'), readout: $('#av-progress-readout'),
      keyStrip: $('#av-key-strip'), meta: $('#av-meta'), grid: $('#av-action-grid'), gridCount: $('#av-grid-count'),
      settings: $('#av-settings'), settingsWrap: $('#av-settings-wrap'), settingsToggle: $('#av-settings-toggle'),
      blendPanel: $('#av-blend-panel'), layout: $('.av-layout')
    };
    if (!nodes.stageSvg || !nodes.list || !window.ActionViewerSettings) return;
    const store = settingsApi.createSettingsStore(null, 'action-viewer-settings-v1');
    const panel = settingsApi.mountSettingsPanel(nodes.settings, store);
    const allActions = Object.keys(repo.keyposes.KEYFRAMES);
    const state = {
      filter: 'all', query: '', view: 'stage', current: allActions[0],
      filtered: [...allActions], progress: 0, playing: true, lastTs: 0, scrubbing: false, gridProgress: 0
    };

    function settings() { return store.get(); }
    function filteredActions() {
      const q = state.query.trim().toLowerCase();
      return allActions.filter(id => {
        const loop = isLoopAction(id);
        if (state.filter === 'loop' && !loop) return false;
        if (state.filter === 'base' && loop) return false;
        return !q || id.toLowerCase().includes(q) || actionLabel(id).includes(q) || (loop && '循环'.includes(q));
      });
    }
    function renderList() {
      state.filtered = filteredActions();
      nodes.list.innerHTML = state.filtered.map((id, index) => {
        const loop = isLoopAction(id);
        return `<button type="button" class="av-action-item${id === state.current ? ' is-active' : ''}${loop ? ' is-loop' : ''}" data-action="${esc(id)}">` +
          `<span class="av-action-num">${index + 1}</span><span class="av-action-name">${esc(actionLabel(id))}</span>` +
          `<span class="av-action-type">${loop ? '循环' : '基础'}</span></button>`;
      }).join('') || '<div style="padding:18px;color:#5c7482">没有匹配的动作</div>';
    }
    function metaTags(id) {
      const meta = repo.meta.ACTION_META[id];
      if (!meta) return '';
      const req = meta.requires || {};
      const tags = [];
      const add = (label, list) => {
        const arr = Array.isArray(list) ? list : [];
        if (arr.length) tags.push(`<span class="av-meta-tag">${esc(label)}: ${esc(arr.join(' / '))}</span>`);
      };
      add('视角', req.views); add('接触', req.contacts); add('道具线索', req.cues); add('特效', req.fx); add('锚点', req.anchors);
      if (req.hasFriend) tags.push('<span class="av-meta-tag">包含朋友角色</span>');
      if (Number.isInteger(req.climaxKey)) tags.push(`<span class="av-meta-tag">高潮关键帧 #${req.climaxKey + 1}</span>`);
      if (meta.loop) tags.push(`<span class="av-meta-tag">loopOf: ${esc(meta.loopOf)}</span>`);
      return tags.join('');
    }

    function renderLoopSwitch(id) {
      const partner = loopPartner(id);
      if (!partner || !repo.keyposes.KEYFRAMES[partner]) {
        nodes.loopSwitch.classList.add('av-hidden');
        return;
      }
      nodes.loopSwitch.classList.remove('av-hidden');
      nodes.loopSwitch.textContent = isLoopAction(id) ? `切换到基础版 ${partner}` : `切换到循环版 ${partner}`;
      nodes.loopSwitch.dataset.target = partner;
    }
    function renderKeyframes(id) {
      const action = actionOf(id);
      nodes.keyStrip.innerHTML = action.keys.map((key, index) =>
        `<button type="button" class="av-key-thumb" data-t="${key.t}" data-index="${index}" title="${esc(key.zh || key.id)}">${repo.composer.keySvg(id, index)}<span>${index + 1}. ${esc(key.id)}</span></button>`
      ).join('');
    }
    function currentProgressForKey(key) {
      const action = actionOf(state.current);
      const isLoop = !!action.loop;
      const activeSpan = isLoop ? 1 : 0.88;
      if (!isLoop && state.progress >= activeSpan) return action.keys.length - 1;
      const local = clamp01(state.progress / activeSpan) * (action.keys.length - 1);
      return Math.max(0, Math.min(action.keys.length - 1, Math.round(local)));
    }
    function renderStage() {
      const id = state.current;
      const s = settings();
      nodes.stage.classList.toggle('is-checker', !!s.checkerBg);
      nodes.stageSvg.innerHTML = renderActionSvg(id, state.progress, s);
      const pct = Math.round(state.progress * 100);
      nodes.readout.textContent = `${pct}%`;
      if (!state.scrubbing) nodes.scrubber.value = state.progress;
      const activeKey = currentProgressForKey();
      for (const thumb of nodes.keyStrip.querySelectorAll('.av-key-thumb')) {
        thumb.classList.toggle('is-current', Number(thumb.dataset.index) === activeKey);
      }
      nodes.endOverlay.classList.toggle('is-visible', !s.loop && state.progress >= 1 && !state.playing);
      nodes.play.textContent = state.playing ? '暂停' : '播放';
    }
    function selectAction(id, resetProgress) {
      if (!repo.keyposes.KEYFRAMES[id]) return;
      state.current = id;
      if (resetProgress !== false) {
        state.progress = 0;
        state.playing = true;
      }
      const action = actionOf(id);
      nodes.title.textContent = actionLabel(id);
      nodes.subtitle.textContent = `${isLoopAction(id) ? '循环动作' : '基础动作'} · ${action.keys.length} 个关键帧 · climax #${action.success + 1}`;
      nodes.meta.innerHTML = metaTags(id);
      renderLoopSwitch(id);
      renderKeyframes(id);
      renderList();
      renderStage();
      if (state.view === 'grid') renderGrid();
    }
    function renderGrid() {
      state.filtered = filteredActions();
      nodes.gridCount.textContent = `${state.filtered.length} 个动作`;
      nodes.grid.innerHTML = state.filtered.map(id => {
        const loop = isLoopAction(id);
        return `<button type="button" class="av-card" data-action="${esc(id)}"><div class="av-card-art" data-art="${esc(id)}"></div>` +
          `<div class="av-card-label"><span>${esc(actionLabel(id))}</span><small>${loop ? '循环' : '基础'} · ${repo.keyposes.KEYFRAMES[id].keys.length} keys</small></div></button>`;
      }).join('');
      paintGrid(true);
    }
    let lastGridPaint = 0;
    function paintGrid(force) {
      const now = performance.now();
      if (!force && now - lastGridPaint < 66) return;
      lastGridPaint = now;
      const s = settings();
      for (const art of nodes.grid.querySelectorAll('[data-art]')) {
        art.innerHTML = renderActionSvg(art.dataset.art, state.gridProgress, s);
      }
    }
    function setView(view) {
      state.view = view;
      nodes.stagePanel.classList.toggle('av-hidden', view !== 'stage');
      nodes.gridPanel.classList.toggle('av-hidden', view !== 'grid');
      if (nodes.blendPanel) nodes.blendPanel.classList.toggle('av-hidden', view !== 'blend');
      if (nodes.layout) nodes.layout.classList.toggle('is-blend-view', view === 'blend');
      for (const tab of document.querySelectorAll('.av-view-tab')) tab.classList.toggle('is-active', tab.dataset.view === view);
      if (view === 'grid') renderGrid();
      const blend = root.ActionViewerBlend;
      if (blend) {
        if (view === 'blend') blend.activate();
        else blend.deactivate();
      }
    }
    function restart() {
      state.progress = 0;
      state.playing = true;
      renderStage();
    }
    function advance(dt) {
      const s = settings();
      if (!state.playing) return;
      const cycleMs = 4 * 60000 / Math.max(1, s.bpm);
      const dp = dt * s.speed / cycleMs;
      if (s.loop) state.progress = (state.progress + dp) % 1;
      else {
        state.progress = Math.min(1, state.progress + dp);
        if (state.progress >= 1) state.playing = false;
      }
    }

    nodes.list.addEventListener('click', event => {
      const button = event.target.closest('[data-action]');
      if (button) selectAction(button.dataset.action);
    });
    nodes.grid.addEventListener('click', event => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      selectAction(button.dataset.action);
      setView('stage');
    });
    nodes.search.addEventListener('input', () => {
      state.query = nodes.search.value;
      renderList();
      if (state.view === 'grid') renderGrid();
    });
    for (const pill of document.querySelectorAll('.av-pill')) {
      pill.addEventListener('click', () => {
        state.filter = pill.dataset.filter;
        for (const other of document.querySelectorAll('.av-pill')) other.classList.toggle('is-active', other === pill);
        renderList();
        if (state.view === 'grid') renderGrid();
      });
    }
    for (const tab of document.querySelectorAll('.av-view-tab')) tab.addEventListener('click', () => setView(tab.dataset.view));
    nodes.loopSwitch.addEventListener('click', () => selectAction(nodes.loopSwitch.dataset.target));
    nodes.play.addEventListener('click', () => {
      if (!state.playing && state.progress >= 1) state.progress = 0;
      state.playing = !state.playing;
      renderStage();
    });
    nodes.replay.addEventListener('click', restart);
    nodes.replayBig.addEventListener('click', restart);
    nodes.scrubber.addEventListener('pointerdown', () => { state.scrubbing = true; });
    nodes.scrubber.addEventListener('pointerup', () => { state.scrubbing = false; });
    nodes.scrubber.addEventListener('input', () => {
      state.progress = clamp01(Number(nodes.scrubber.value));
      if (state.progress < 1) state.playing = false;
      renderStage();
    });
    nodes.keyStrip.addEventListener('click', event => {
      const thumb = event.target.closest('[data-t]');
      if (!thumb) return;
      state.progress = clamp01(Number(thumb.dataset.t));
      state.playing = false;
      renderStage();
    });
    nodes.settingsToggle.addEventListener('click', () => {
      nodes.settingsWrap.classList.toggle('is-collapsed');
      nodes.settingsToggle.textContent = nodes.settingsWrap.classList.contains('is-collapsed') ? '⚙ 播放设置（点击展开）' : '⚙ 播放设置（点击折叠）';
    });
    store.subscribe(() => {
      renderStage();
      if (state.view === 'grid') paintGrid(true);
    });

    function frame(ts) {
      if (!state.lastTs) state.lastTs = ts;
      const dt = Math.min(80, Math.max(0, ts - state.lastTs));
      state.lastTs = ts;
      advance(dt);
      state.gridProgress = state.progress;
      if (state.view === 'stage') renderStage();
      else if (state.view === 'grid') paintGrid(false);
      requestAnimationFrame(frame);
    }

    renderList();
    selectAction(state.current);
    setView('stage');
    requestAnimationFrame(frame);
    root.ActionViewerApp = { state, store, selectAction, setView, destroy: () => panel.destroy() };
  }

  const api = { sampleFrameWithSettings, renderActionSvg, loopPartner, boot };
  if (isNode) module.exports = api;
  else {
    root.ActionViewer = api;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
      else boot();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
