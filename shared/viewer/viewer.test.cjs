'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const settingsApi = require('./settings.js');
const { exportActionViewer } = require('../tools/export-action-viewer.cjs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'action-viewer.html');
function extractScripts(html) {
  return [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
}
function runBundledScripts(scripts) {
  const context = vm.createContext({ console, setTimeout, clearTimeout });
  context.window = context;
  context.self = context;
  scripts.forEach((code, index) => vm.runInContext(code, context, { filename: `inline-${index}.js` }));
  return context;
}

test('settings defaults, schema coverage, and normalization', () => {
  assert.equal(settingsApi.DEFAULT_SETTINGS.snap, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.snapStrength, 0.65);
  assert.equal(settingsApi.DEFAULT_SETTINGS.squash, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.squashScale, 1);
  assert.equal(settingsApi.DEFAULT_SETTINGS.smear, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.smearScale, 1);
  assert.equal(settingsApi.DEFAULT_SETTINGS.loop, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.bpm, 120);
  assert.equal(settingsApi.DEFAULT_SETTINGS.speed, 1);
  assert.equal(settingsApi.DEFAULT_SETTINGS.showGround, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.showProps, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.showFx, true);
  assert.equal(settingsApi.DEFAULT_SETTINGS.flip, false);
  assert.equal(settingsApi.DEFAULT_SETTINGS.checkerBg, false);

  const controls = settingsApi.SETTINGS_SCHEMA.flatMap(group => group.controls);
  const keys = controls.map(control => control.key).sort();
  assert.deepEqual(keys, Object.keys(settingsApi.DEFAULT_SETTINGS).sort());
  for (const control of controls) {
    assert.ok(control.label);
    assert.ok(control.group);
    assert.ok(control.type === 'boolean' || control.type === 'range');
    if (control.type === 'range') {
      assert.ok(Number.isFinite(control.min) && Number.isFinite(control.max) && control.min < control.max);
      assert.ok(Number.isFinite(control.step) && control.step > 0);
    }
  }

  const normalized = settingsApi.normalizeSettings({
    snapStrength: -10, squashScale: 99, smearScale: -2, bpm: 999, speed: 0,
    snap: 'false', loop: 'true', flip: 1, checkerBg: 'false', unknown: 'ignored'
  });
  assert.equal(normalized.snapStrength, 0.15);
  assert.equal(normalized.squashScale, 2);
  assert.equal(normalized.smearScale, 0);
  assert.equal(normalized.bpm, 180);
  assert.equal(normalized.speed, 0.25);
  assert.equal(normalized.snap, false);
  assert.equal(normalized.loop, true);
  assert.equal(normalized.flip, true);
  assert.equal(normalized.checkerBg, false);
  assert.equal(Object.hasOwn(normalized, 'unknown'), false);
});

test('settings store get/set/reset/subscribe', () => {
  const store = settingsApi.createSettingsStore({ bpm: 132, snap: false });
  assert.equal(store.get().bpm, 132);
  assert.equal(store.get().snap, false);
  const seen = [];
  const unsubscribe = store.subscribe(value => seen.push(value));
  store.set({ bpm: 176, squashScale: 1.7 });
  assert.equal(store.get().bpm, 176);
  assert.equal(store.get().squashScale, 1.7);
  assert.equal(seen.length, 1);
  assert.equal(seen[0].bpm, 176);
  store.set({ bpm: 176 });
  assert.equal(seen.length, 1, 'unchanged patch should not emit');
  unsubscribe();
  store.set({ speed: 2 });
  assert.equal(seen.length, 1);
  store.reset();
  assert.equal(store.get().bpm, 132);
  assert.equal(store.get().speed, settingsApi.DEFAULT_SETTINGS.speed);
});

test('exports a self-contained action viewer that parses and renders all 59 actions', () => {
  const result = exportActionViewer();
  assert.equal(result.out, OUT);
  assert.ok(fs.existsSync(OUT));
  assert.ok(result.bytes > 100000);
  const html = fs.readFileSync(OUT, 'utf8');
  assert.equal(/<script\b[^>]*\bsrc\s*=/i.test(html), false);
  assert.equal(/<link\b[^>]*rel\s*=\s*["']stylesheet/i.test(html), false);
  assert.ok(html.includes('<title>动作仓库查看器</title>'));

  const scripts = extractScripts(html);
  assert.equal(scripts.length, 16);
  scripts.forEach((code, index) => assert.doesNotThrow(() => new vm.Script(code, { filename: `inline-${index}.js` })));
  const context = runBundledScripts(scripts);
  assert.ok(context.ActionRepo);
  assert.ok(context.ActionViewerSettings);
  assert.ok(context.ActionViewer);
  assert.ok(context.BlendEngine);
  assert.equal(Object.keys(context.ActionRepo.keyposes.KEYFRAMES).length, 59);
  assert.equal(Object.keys(context.ActionRepo.meta.ACTION_META).length, 59);
  assert.ok(html.includes('data-view="blend"'), 'blend view tab is bundled');
  assert.ok(html.includes('id="av-blend-panel"'), 'blend panel markup is bundled');
  assert.ok(html.includes('id="bl-upper-panel"') && html.includes('id="bl-lower-panel"'), 'blend selectors are bundled');
  assert.equal(fs.existsSync(path.join(ROOT, 'shared-blend.html')), false, 'standalone blend HTML is deleted');

  const rendered = vm.runInContext(`(() => {
    const bad = [];
    let bytes = 0;
    for (const id of Object.keys(ActionRepo.keyposes.KEYFRAMES)) {
      for (const snap of [false, true]) {
        const settings = { ...ActionViewerSettings.DEFAULT_SETTINGS, snap };
        const svg = ActionViewer.renderActionSvg(id, 0.37, settings);
        bytes += svg.length;
        if (!svg.startsWith('<svg') || !svg.endsWith('</svg>') || /NaN|Infinity/.test(svg)) bad.push(id + ':' + snap);
      }
    }
    return { bad, bytes };
  })()`, context);
  assert.equal(rendered.bad.length, 0, rendered.bad.join(','));
  assert.ok(rendered.bytes > 400000);
});
