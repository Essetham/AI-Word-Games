(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const DEFAULT_SETTINGS = Object.freeze({
    snap: true,
    snapStrength: 0.65,
    squash: true,
    squashScale: 1.0,
    smear: true,
    smearScale: 1.0,
    loop: true,
    bpm: 120,
    speed: 1.0,
    showGround: true,
    showProps: true,
    showFx: true,
    flip: false,
    checkerBg: false
  });

  const SETTINGS_SCHEMA = Object.freeze([
    {
      id: 'rhythm', label: '节奏动画', controls: [
        { key: 'snap', label: '卡拍 Snap', type: 'boolean', group: 'rhythm' },
        { key: 'snapStrength', label: '卡拍停留', type: 'range', min: 0.15, max: 0.85, step: 0.05, unit: '', group: 'rhythm', dependsOn: 'snap' },
        { key: 'bpm', label: '节拍 BPM', type: 'range', min: 60, max: 180, step: 4, unit: ' BPM', group: 'rhythm' },
        { key: 'speed', label: '播放倍率', type: 'range', min: 0.25, max: 2, step: 0.25, unit: '×', group: 'rhythm' }
      ]
    },
    {
      id: 'motion', label: '动画质感', controls: [
        { key: 'squash', label: 'Q弹挤压拉伸', type: 'boolean', group: 'motion' },
        { key: 'squashScale', label: 'Q弹强度', type: 'range', min: 0, max: 2, step: 0.1, unit: '×', group: 'motion', dependsOn: 'squash' },
        { key: 'smear', label: '拖影 Smear', type: 'boolean', group: 'motion' },
        { key: 'smearScale', label: '拖影强度', type: 'range', min: 0, max: 1.5, step: 0.1, unit: '×', group: 'motion', dependsOn: 'smear' },
        { key: 'loop', label: '循环播放', type: 'boolean', group: 'motion' }
      ]
    },
    {
      id: 'display', label: '画面显示', controls: [
        { key: 'showGround', label: '地面线', type: 'boolean', group: 'display' },
        { key: 'showProps', label: '道具', type: 'boolean', group: 'display' },
        { key: 'showFx', label: '特效', type: 'boolean', group: 'display' },
        { key: 'flip', label: '左右镜像', type: 'boolean', group: 'display' },
        { key: 'checkerBg', label: '透明棋盘格', type: 'boolean', group: 'display' }
      ]
    }
  ]);

  const CONTROL_INDEX = Object.create(null);
  for (const group of SETTINGS_SCHEMA) {
    for (const control of group.controls) CONTROL_INDEX[control.key] = control;
  }

  function clampNumber(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }
  function coerceBoolean(value, fallback) {
    if (typeof value === 'boolean') return value;
    if (value === 'true' || value === 1 || value === '1') return true;
    if (value === 'false' || value === 0 || value === '0') return false;
    return fallback;
  }
  function normalizeSettings(input) {
    const source = input && typeof input === 'object' ? input : {};
    const out = {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      const control = CONTROL_INDEX[key];
      const fallback = DEFAULT_SETTINGS[key];
      if (control && control.type === 'range') {
        const raw = Number(source[key]);
        out[key] = Number.isFinite(raw) ? clampNumber(raw, control.min, control.max) : fallback;
      } else {
        out[key] = coerceBoolean(source[key], fallback);
      }
    }
    return out;
  }

  function storageAvailable() {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch (_) {
      return false;
    }
  }

  function createSettingsStore(initial, storageKey) {
    let settings = normalizeSettings({ ...DEFAULT_SETTINGS, ...(initial || {}) });
    const listeners = new Set();
    let loaded = false;
    if (storageKey && storageAvailable()) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          settings = normalizeSettings({ ...settings, ...JSON.parse(raw) });
          loaded = true;
        }
      } catch (_) { /* ignore unavailable or corrupt storage */ }
    }
    function persist() {
      if (!storageKey || !storageAvailable()) return;
      try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch (_) { /* file:// or private mode */ }
    }
    function emit() {
      const snapshot = { ...settings };
      for (const listener of [...listeners]) listener(snapshot);
    }
    return {
      get() { return { ...settings }; },
      set(patch) {
        const next = normalizeSettings({ ...settings, ...(patch || {}) });
        const changed = Object.keys(next).some(key => next[key] !== settings[key]);
        settings = next;
        if (changed) {
          persist();
          emit();
        }
        return { ...settings };
      },
      reset() {
        settings = normalizeSettings(initial || DEFAULT_SETTINGS);
        persist();
        emit();
        return { ...settings };
      },
      subscribe(listener) {
        if (typeof listener !== 'function') return () => {};
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      get loadedFromStorage() { return loaded; }
    };
  }

  function el(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function fmtValue(control, value) {
    if (control.type !== 'range') return '';
    const digits = control.step < 1 ? 2 : 0;
    return `${Number(value).toFixed(digits).replace(/\.0+$|(\.\d*?)0+$/, '$1')}${control.unit || ''}`;
  }

  function mountSettingsPanel(container, store) {
    if (!container || !store) throw new Error('mountSettingsPanel requires a container and store');
    const doc = container.ownerDocument;
    container.classList.add('av-settings-panel');
    container.innerHTML = '';
    const head = el(doc, 'div', 'av-settings-head');
    head.appendChild(el(doc, 'div', 'av-settings-title', '播放设置'));
    const reset = el(doc, 'button', 'av-small-button', '重置默认');
    reset.type = 'button';
    head.appendChild(reset);
    container.appendChild(head);

    const presets = el(doc, 'div', 'av-presets');
    const presetDefs = [
      ['默认平滑', { snap: false, squash: true, squashScale: 1, smear: true, smearScale: 1 }],
      ['节奏卡拍', { snap: true, snapStrength: 0.65, squash: true, squashScale: 1, smear: true, smearScale: 1 }],
      ['夸张Q弹', { snap: true, squash: true, squashScale: 1.8, smear: true, smearScale: 1.2 }]
    ];
    for (const [label, patch] of presetDefs) {
      const button = el(doc, 'button', 'av-preset', label);
      button.type = 'button';
      button.addEventListener('click', () => store.set(patch));
      presets.appendChild(button);
    }
    container.appendChild(presets);

    const inputs = new Map();
    const rows = new Map();
    for (const group of SETTINGS_SCHEMA) {
      const section = el(doc, 'section', 'av-settings-group');
      section.appendChild(el(doc, 'h3', '', group.label));
      for (const control of group.controls) {
        const row = el(doc, 'label', `av-control av-control-${control.type}`);
        row.dataset.key = control.key;
        const text = el(doc, 'span', 'av-control-label', control.label);
        const input = el(doc, 'input');
        input.dataset.key = control.key;
        if (control.type === 'boolean') {
          input.type = 'checkbox';
          input.addEventListener('change', () => store.set({ [control.key]: input.checked }));
          row.appendChild(text);
          row.appendChild(input);
        } else {
          input.type = 'range';
          input.min = control.min;
          input.max = control.max;
          input.step = control.step;
          const value = el(doc, 'span', 'av-range-value');
          input.addEventListener('input', () => store.set({ [control.key]: Number(input.value) }));
          const sliderBox = el(doc, 'span', 'av-slider-box');
          sliderBox.appendChild(input);
          sliderBox.appendChild(value);
          row.appendChild(text);
          row.appendChild(sliderBox);
        }
        inputs.set(control.key, { control, input, value: row.querySelector('.av-range-value'), row });
        rows.set(control.key, row);
        section.appendChild(row);
      }
      container.appendChild(section);
    }

    function sync(settings) {
      for (const [key, entry] of inputs) {
        const { control, input, value, row } = entry;
        if (control.type === 'boolean') input.checked = !!settings[key];
        else {
          input.value = settings[key];
          if (value) value.textContent = fmtValue(control, settings[key]);
        }
        const dependent = control.dependsOn && !settings[control.dependsOn];
        row.classList.toggle('is-disabled', !!dependent);
        input.disabled = !!dependent;
      }
    }
    const unsubscribe = store.subscribe(sync);
    reset.addEventListener('click', () => store.reset());
    sync(store.get());
    return {
      destroy() {
        unsubscribe();
        container.innerHTML = '';
        container.classList.remove('av-settings-panel');
      }
    };
  }

  const api = { DEFAULT_SETTINGS, SETTINGS_SCHEMA, normalizeSettings, createSettingsStore, mountSettingsPanel };
  if (isNode) module.exports = api;
  else root.ActionViewerSettings = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
