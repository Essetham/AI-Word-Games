'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const rig = require('../../../shared/motion/rig.js');
const kp = require('../../../shared/actions/keyframes.js');
const sample = require('../../../shared/motion/sample.js');
const fx = require('../../../shared/kits/fx.js');
const props = require('../../../shared/kits/props.js');
const composer = require('../../../shared/kits/composer.js');
const profiles = require('../../../shared/adapters/profiles.js');
const adapters = require('../../../shared/adapters/renderers.js');
const meta = require('../../../shared/actions/meta.js');
const { validateRepo } = require('../../../shared/schema/validate.cjs');
const ispyAdapter = require('../../../I-Spy/js/action-adapter.js');
const ispyScenes = require('../../../I-Spy/js/scenes.js');
const vm = require('node:vm');

test('shared action repository loads and renders without Game modules', () => {
  assert.equal(typeof sample.sampleAction, 'function');
  assert.equal(typeof composer.keySvg, 'function');
  for (const mode of ['default', 'tv', 'manga', 'dream']) {
    const options = { mode, hero: 0.5, tvState: 'acting', snapProgress: 0.4 };
    const svg = adapters.renderFrame('kick', options);
    assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
    assert.ok(svg.length > 500);
  }
  assert.deepEqual(adapters.listAdapters(), ['default', 'tv', 'dream', 'stage', 'manga', 'shadow', 'mirror', 'robot', 'dojo', 'fever']);
});

test('action pack version negotiation accepts compatible ranges and rejects major drift', () => {
  assert.equal(meta.ACTION_PACK_VERSION, '1.0.0');
  assert.equal(kp.ACTION_PACK_VERSION, meta.ACTION_PACK_VERSION);
  assert.equal(meta.checkPackVersion('>=1.0.0 <2.0.0').ok, true);
  assert.equal(meta.checkPackVersion('^1.0.0').ok, true);
  assert.equal(meta.checkPackVersion('^2.0.0').ok, false);
  assert.equal(meta.checkPackVersion('>=2.0.0 <3.0.0').ok, false);
});

test('ACTION_META covers every action with complete derived requirements', () => {
  assert.equal(Object.keys(meta.ACTION_META).length, 59);
  assert.deepEqual(Object.keys(meta.ACTION_META).sort(), Object.keys(kp.KEYFRAMES).sort());
  for (const [id, action] of Object.entries(kp.KEYFRAMES)) {
    const m = meta.ACTION_META[id];
    assert.equal(m.id, id);
    assert.equal(m.rev, 1);
    assert.equal(m.requires.climaxKey, action.success);
    assert.equal(typeof m.requires.hasFriend, 'boolean');
    for (const field of ['views', 'contacts', 'cues', 'fx', 'anchors']) {
      assert.ok(Array.isArray(m.requires[field]), `${id}.${field}`);
      assert.deepEqual(m.requires[field], [...new Set(m.requires[field])].sort(), `${id}.${field} sorted unique`);
    }
    assert.ok(m.requires.views.length >= 1);
    for (const view of m.requires.views) assert.ok(['front', 'side', 'back'].includes(view));
  }
  assert.ok(meta.ACTION_META.run.requires.views.includes('side'));
  assert.ok(meta.ACTION_META.kick.requires.anchors.includes('rightFoot'));
});

test('capability negotiation reaches L3 for all built-in adapters and degrades limited views', () => {
  for (const id of Object.keys(meta.ACTION_META)) {
    for (const profile of Object.values(profiles.ADAPTER_PROFILES)) {
      const report = meta.negotiateCompatibility(id, profile);
      assert.equal(report.level, 'L3', `${id}: ${JSON.stringify(report)}`);
      assert.equal(report.l1.ok, true);
      assert.equal(report.l2.ok, true);
      assert.equal(report.l3.ok, true);
    }
  }
  const frontOnly = { supports: { views: ['front'], cues: '*', anchors: '*' } };
  const limited = meta.negotiateCompatibility('run', frontOnly);
  assert.equal(limited.level, 'L2');
  assert.deepEqual(limited.l3.missingViews, ['side']);
  assert.equal(limited.l3.ok, false);
  const incompatible = meta.negotiateCompatibility('not-a-verb', profiles.ADAPTER_PROFILES.default);
  assert.equal(incompatible.level, 'incompatible');
  assert.equal(incompatible.l1.ok, false);
});

test('empty prop kits report degraded cues while rendering valid SVG output', () => {
  const emptyKit = props.createPropKit({}, { fallbackToDefault: false });
  const report = meta.negotiateCompatibility('kick', profiles.ADAPTER_PROFILES.default, { propKit: emptyKit });
  assert.equal(report.l1.ok, true);
  assert.equal(report.l2.ok, true);
  assert.deepEqual(report.l2.degradedCues, ['ball']);
  const key = kp.KEYFRAMES.kick.keys[0];
  const body = composer.keyBody('kick', key, 'hero', undefined, { propKit: emptyKit });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720">${body}</svg>`;
  assert.match(svg, /^<svg[\s\S]*<\/svg>$/);
  assert.ok(svg.length > 300);
  assert.equal(props.propsFor('missing-action', {}, {}).back, '');
  assert.equal(emptyKit.propsFor('kick', {}, {}).front, '');
});

test('profile override tables are effective and non-mutating', () => {
  const watchBefore = profiles.tvWatchX('eat');
  assert.equal(profiles.tvWatchX('eat', { eat: 612 }), 612);
  assert.equal(profiles.tvWatchX('eat'), watchBefore);

  const startBefore = profiles.startsAtK0('manga', 'run');
  assert.equal(profiles.startsAtK0('manga', 'run', { run: ['manga'] }), true);
  assert.equal(profiles.startsAtK0('manga', 'run'), startBefore);

  const specBefore = profiles.mangaStageSpec('go', 480);
  const custom = profiles.mangaStageSpec('go', 480, { go: { flip: true, chair: null, scale: 0.7 } });
  assert.equal(custom.flip, true);
  assert.equal(custom.scale, 0.7);
  assert.deepEqual(profiles.mangaStageSpec('go', 480), specBefore);
});

test('semantic anchors and staged prop cues interpolate declaratively', () => {
  const k0 = kp.KEYFRAMES.eat.keys[0];
  const sk = rig.skeleton(k0.pose);
  const rightHand = props.resolveAnchor('rightHand', sk);
  assert.deepEqual(rightHand, sk.rightHand);
  const handsMid = props.resolveAnchor('handsMid', sk);
  assert.equal(handsMid.x, (sk.leftHand.x + sk.rightHand.x) / 2);
  assert.equal(handsMid.y, (sk.leftHand.y + sk.rightHand.y) / 2);
  const shoulderOffset = props.resolveAnchor({ joint: 'shoulder', dx: 30, dy: 40 }, sk);
  assert.equal(shoulderOffset.x, sk.shoulder.x + 30);
  assert.equal(shoulderOffset.y, sk.shoulder.y + 40);
  assert.deepEqual(props.resolveAnchor({ x: 12, y: 34 }, sk), { x: 12, y: 34 });

  const atStart = props.stageProps('eat', k0, 0);
  assert.equal(atStart.at.x, 600);
  assert.equal(atStart.at.y, 638);
  assert.equal(atStart.at.plate, true);
  const atEnd = props.stageProps('eat', k0, 1);
  assert.ok(Math.abs(atEnd.at.x - handsMid.x) < 1e-9);
  assert.ok(Math.abs(atEnd.at.y - handsMid.y) < 1e-9);
  const originalRule = props.STAGING_CUES.eat[0];
  const overridden = props.stageProps('eat', k0, 0, { eat: [{ ...originalRule, from: { x: 1, y: 2 } }] });
  assert.equal(overridden.at.x, 1);
  assert.equal(overridden.at.y, 2);
  assert.equal(props.stageProps('eat', k0, 0).at.x, 600);
});

test('fx registry supports custom renderers and unknown effects degrade to empty output', () => {
  assert.equal(fx.fxSvg([{ type: 'definitely-unregistered-fx', x: 1, y: 2 }], {}), '');
  fx.registerFx('actionRepoTestSpark', f => `<test-spark x="${f.x}" y="${f.y}"/>`);
  assert.equal(fx.fxSvg([{ type: 'actionRepoTestSpark', x: 3, y: 4 }], {}), '<test-spark x="3" y="4"/>');
  assert.equal(fx.fxSvg([{ type: 'actionRepoTestSpark', x: 3, y: 4 }], {}, {}), '');
  assert.ok(fx.listFx().includes('actionRepoTestSpark'));
});

test('schema file parses and validateRepo admission checks pass', () => {
  const schemaPath = path.join(__dirname, '../../../shared/schema/action.schema.json');
  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
  assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.ok(schema.required.includes('packVersion'));
  assert.ok(schema.required.includes('actions'));
  const result = validateRepo();
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.deepEqual(result.errors, []);
  assert.equal(result.actions, 59);
  assert.equal(result.adapters, 10);
  assert.equal(result.l3Coverage, 1);
  for (const check of Object.values(result.checks)) assert.equal(check.ok, true);
});


const LOOP_JOINTS = ['head', 'shoulder', 'hip', 'leftHand', 'rightHand', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot'];
const EXPECTED_LOOP_BASES = ['look', 'watch', 'listen', 'sing', 'play', 'draw', 'eat', 'drink', 'sleep', 'wash', 'walk', 'run', 'jump', 'fly', 'clean', 'cut', 'dig', 'ride', 'roll', 'swim'];
function loopBend(start, mid, end) {
  let value = (Math.atan2(end.x - mid.x, end.y - mid.y) - Math.atan2(mid.x - start.x, mid.y - start.y)) * 180 / Math.PI;
  value = ((value % 360) + 540) % 360 - 180;
  return value === -180 ? 180 : value;
}
function assertLoopAnatomy(pose, label) {
  const sine = Math.sin(pose.yaw * Math.PI / 180);
  if (Math.abs(sine) < 0.3) return;
  const sigma = Math.sign(sine);
  const sk = rig.skeleton(pose);
  for (const side of ['left', 'right']) {
    const elbow = sigma * loopBend(sk[side + 'Shoulder'], sk[side + 'Elbow'], sk[side + 'Hand']);
    assert.ok(elbow >= -0.5 && elbow <= 165.5, `${label} ${side} elbow ${elbow.toFixed(1)}`);
    const knee = sigma * loopBend(sk[side + 'Hip'], sk[side + 'Knee'], sk[side + 'Foot']);
    assert.ok(knee >= -165.5 && knee <= 0.5, `${label} ${side} knee ${knee.toFixed(1)}`);
  }
}
function assertNoJointJump(a, b, label) {
  for (const joint of LOOP_JOINTS) {
    const step = Math.hypot(a[joint].x - b[joint].x, a[joint].y - b[joint].y);
    assert.ok(step < 15, `${label} ${joint} jumps ${step.toFixed(2)}px`);
  }
}

test('LOOP_ACTIONS exposes exactly the 20 seamless loop variants with loop metadata', () => {
  assert.deepEqual(Object.keys(kp.LOOP_ACTIONS).sort(), [...EXPECTED_LOOP_BASES].sort());
  for (const baseId of EXPECTED_LOOP_BASES) {
    const loopId = `${baseId}-loop`;
    assert.equal(kp.LOOP_ACTIONS[baseId], loopId);
    assert.ok(kp.KEYFRAMES[loopId], loopId);
    assert.equal(kp.KEYFRAMES[loopId].loop, true);
    assert.equal(kp.KEYFRAMES[loopId].loopOf, baseId);
    assert.equal(meta.ACTION_META[loopId].loop, true);
    assert.equal(meta.ACTION_META[loopId].loopOf, baseId);
    assert.deepEqual(Object.keys(meta.ACTION_META[loopId].requires).sort(), ['anchors', 'climaxKey', 'contacts', 'cues', 'fx', 'hasFriend', 'views']);
  }
});

test('every loop action has exact t=0 to t=1 seamless endpoints and a continuous wrap seam', () => {
  for (const baseId of EXPECTED_LOOP_BASES) {
    const id = kp.LOOP_ACTIONS[baseId];
    const keys = kp.KEYFRAMES[id].keys;
    assert.equal(keys[0].t, 0, id);
    assert.equal(keys[keys.length - 1].t, 1, id);
    for (let i = 1; i < keys.length; i++) assert.ok(keys[i].t > keys[i - 1].t && keys[i].t <= 1, `${id} key ${i}`);
    const first = rig.skeleton(keys[0].pose);
    const last = rig.skeleton(keys[keys.length - 1].pose);
    for (const joint of LOOP_JOINTS) {
      const distance = Math.hypot(first[joint].x - last[joint].x, first[joint].y - last[joint].y);
      assert.ok(distance < 1e-3, `${id} seam ${joint} differs by ${distance}`);
    }
    assertNoJointJump(rig.skeleton(sample.sampleAction(id, 0.999).pose), rig.skeleton(sample.sampleAction(id, 0.001).pose), `${id} wrap`);
  }
});

test('every loop action moves continuously with anatomically valid side-view joints', () => {
  for (const baseId of EXPECTED_LOOP_BASES) {
    const id = kp.LOOP_ACTIONS[baseId];
    let previous = null;
    for (let i = 0; i <= 1000; i++) {
      const t = i / 1000;
      const pose = sample.sampleAction(id, t).pose;
      const sk = rig.skeleton(pose);
      if (previous) assertNoJointJump(previous, sk, `${id} at ${t}`);
      assertLoopAnatomy(pose, `${id} at ${t}`);
      previous = sk;
    }
  }
});

test('every loop action renders finite valid SVG in composer and built-in adapters', () => {
  for (const baseId of EXPECTED_LOOP_BASES) {
    const id = kp.LOOP_ACTIONS[baseId];
    for (const t of [0, 0.37, 1]) {
      const frame = sample.sampleAction(id, t);
      const body = composer.keyBody(id, frame, 'hero');
      assert.ok(body.length > 300, `${id} composer body`);
      assert.doesNotMatch(body, /NaN|undefined|Infinity/, `${id} composer at ${t}`);
    }
    for (const mode of ['default', 'tv', 'manga', 'dream']) {
      const svg = adapters.renderFrame(id, { mode, hero: 0.5, tvState: 'acting', snapProgress: 0.4 });
      assert.match(svg, /^<svg[\s\S]*<\/svg>$/, `${id} ${mode}`);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${id} ${mode}`);
    }
  }
});

test('L0 verb game catalog does not reference loop-only actions', () => {
  const catalog = require('../../Game/catalog.js');
  for (const item of catalog.ACTIVE_VERBS) assert.ok(!item.id.endsWith('-loop'), item.id);
  for (const item of catalog.VOCABULARY) assert.ok(!item.id.endsWith('-loop'), item.id);
});


test('I-Spy adapter profile is version compatible and reaches L3 for every action', () => {
  assert.equal(ispyAdapter.I_SPY_ADAPTER_PROFILE.id, 'i-spy');
  assert.equal(ispyAdapter.version.ok, true);
  assert.equal(meta.checkPackVersion(ispyAdapter.I_SPY_ADAPTER_PROFILE.packRange).ok, true);
  for (const id of Object.keys(meta.ACTION_META)) {
    const report = meta.negotiateCompatibility(id, ispyAdapter.I_SPY_ADAPTER_PROFILE);
    assert.equal(report.level, 'L3', `${id}: ${JSON.stringify(report)}`);
  }
});

test('composer hideGround controls the default ground line without affecting normal rendering', () => {
  const key = kp.KEYFRAMES.walk.keys[0];
  const hidden = composer.keyBody('walk', key, 'hero', undefined, { hideGround: true });
  const shown = composer.keyBody('walk', key, 'hero', undefined, { hideGround: false });
  const normal = composer.keyBody('walk', key, 'hero');
  assert.equal(hidden.includes('M120 678 H840'), false);
  assert.equal(shown.includes('M120 678 H840'), true);
  assert.equal(normal.includes('M120 678 H840'), true);
});

function loadISpyBrowserScripts(htmlName) {
  const projectRoot = path.join(__dirname, '../../..');
  const ispyRoot = path.join(projectRoot, 'I-Spy');
  const html = fs.readFileSync(path.join(ispyRoot, htmlName), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const context = vm.createContext({ console, setTimeout, clearTimeout });
  context.window = context;
  for (const file of files) {
    const full = path.resolve(ispyRoot, file);
    vm.runInContext(fs.readFileSync(full, 'utf8'), context, { filename: full });
    if (file === 'js/animals.js') break;
  }
  return context;
}
function assertISpyVmReady(htmlName) {
  const context = loadISpyBrowserScripts(htmlName);
  const result = vm.runInContext(`(() => {
    const LV = window.L0VerbGame;
    const missing = [];
    for (const [name, value] of Object.entries({
      rig: LV.rig, keyposes: LV.keyposes, scenesKeyBody: LV.scenes && LV.scenes.keyBody,
      scenesPropsFor: LV.scenes && LV.scenes.propsFor, scenesFxSvg: LV.scenes && LV.scenes.fxSvg,
      easing: LV.easing, sampleAction: LV.sampleAction, lastKeyTime: LV.lastKeyTime,
      normalizePose: LV.normalizePose, blendPose: LV.blendPose, constraintSplit: LV.constraintSplit,
      blendDeep: LV.blendDeep, buildZzz: LV.buildZzz,
      drawCharacter: LV.animals && LV.animals.drawCharacter, drawFriend: LV.animals && LV.animals.drawFriend,
      propOf: LV.animals && LV.animals.propOf, earTopOf: LV.animals && LV.animals.earTopOf
    })) if (!value) missing.push(name);
    if (missing.length) return { missing, rendered: 0, bytes: 0 };
    let rendered = 0, bytes = 0;
    for (const id of Object.keys(LV.keyposes.KEYFRAMES)) {
      const raw = LV.sampleAction(id, LV.lastKeyTime(id) * 0.5);
      const frame = { ...raw, id: 'vm-' + id, pose: { ...raw.pose, face: { ...raw.pose.face } } };
      const drawHero = (pp, part) => LV.animals.drawCharacter(pp, 'cat', part, id);
      const drawFriend = (pp, part) => LV.animals.drawFriend(pp, 'cat', part);
      const svg = LV.scenes.keyBody(id, frame, 'hero', undefined, { drawHero, drawFriend, theme: 'cat', hideGround: true });
      if (svg.length > 300) rendered++;
      bytes += svg.length;
    }
    return { missing, rendered, bytes, version: LV.ACTION_PACK_VERSION, profile: LV.adapterProfile && LV.adapterProfile.id };
  })()`, context);
  assert.equal(result.missing.length, 0, result.missing.join(','));
  assert.equal(result.rendered, 59);
  assert.ok(result.bytes > 100000);
  assert.equal(result.version, '1.0.0');
  assert.equal(result.profile, 'i-spy');
}

test('I-Spy browser script order exposes the complete shared repository bridge', () => {
  assertISpyVmReady('index.html');
  assertISpyVmReady('preview.html');
});

test('both games observe the same shared KEYFRAMES object and action edits propagate together', () => {
  const pose = kp.KEYFRAMES.kick.keys[0].pose;
  const originalX = pose.x;
  const l0Before = adapters.renderFrame('kick', { mode: 'default', hero: 0 });
  const spyBefore = ispyScenes.keyBody('kick', kp.KEYFRAMES.kick.keys[0], 'hero', undefined, { hideGround: true });
  try {
    pose.x = originalX + 17;
    const l0After = adapters.renderFrame('kick', { mode: 'default', hero: 0 });
    const spyAfter = ispyScenes.keyBody('kick', kp.KEYFRAMES.kick.keys[0], 'hero', undefined, { hideGround: true });
    assert.notEqual(l0After, l0Before);
    assert.notEqual(spyAfter, spyBefore);
    assert.equal(ispyScenes, composer);
  } finally {
    pose.x = originalX;
  }
  assert.equal(adapters.renderFrame('kick', { mode: 'default', hero: 0 }), l0Before);
});
