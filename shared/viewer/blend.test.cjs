'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const be = require('./blend-engine.js');
const keyposes = require('../actions/keyframes.js');
const rig = require('../motion/rig.js');

const JOINTS = ['head', 'shoulder', 'hip', 'leftHand', 'rightHand', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot'];
const PRESETS = [
  ['eat', 'walk'], ['drink', 'run'], ['sing', 'jump'], ['look', 'ride'], ['listen', 'walk'],
  ['eat', 'sit'], ['kiss', 'jump'], ['cut', 'walk'], ['drink', 'kick'], ['thank', 'stop']
];

function finiteSkeleton(sk, label) {
  for (const joint of JOINTS) {
    assert.ok(Number.isFinite(sk[joint].x) && Number.isFinite(sk[joint].y), `${label} ${joint}`);
  }
}

test('blend engine exposes the curated upper/lower action groups', () => {
  assert.deepEqual(be.UPPER_CORE, ['eat', 'drink', 'sing', 'listen', 'look', 'see', 'cut', 'kiss', 'thank', 'start']);
  assert.equal(be.UPPER_SCENE.length, 12);
  assert.equal(be.LOWER_CORE.length, 10);
  assert.deepEqual(be.LOWER_FULL, ['dig', 'play', 'fly', 'roll', 'swim', 'sleep', 'wake-up']);
  for (const id of [...be.UPPER_CORE, ...be.UPPER_SCENE, ...be.LOWER_CORE, ...be.LOWER_FULL]) {
    assert.ok(keyposes.KEYFRAMES[id], `missing base action ${id}`);
    assert.ok(be.ZH[id], `missing zh label ${id}`);
  }
  assert.ok(be.PURE_UPPER.every(id => be.UPPER_CORE.includes(id) || be.UPPER_SCENE.includes(id)));
  assert.ok(be.SCENE_UPPER.every(id => be.UPPER_CORE.includes(id) || be.UPPER_SCENE.includes(id)));
});

test('blendActions takes legs from the lower body and arms/face from the upper body', () => {
  for (const [upper, lower] of PRESETS) {
    const result = be.blendActions(upper, 0.35, lower, 0.6, {});
    assert.equal(result.upperId, upper);
    assert.equal(result.lowerId, lower);
    assert.ok(Number.isFinite(result.pose.x) && Number.isFinite(result.pose.y));
    finiteSkeleton(rig.skeleton(result.pose), `${upper}+${lower}`);
    assert.deepEqual(result.pose.legs, result.sampleL.pose.legs, `${upper}+${lower} legs from lower`);
    assert.deepEqual(result.pose.face, result.sampleU.pose.face, `${upper}+${lower} face from upper`);
    assert.equal(result.pose.rotation, result.sampleL.pose.rotation);
    assert.equal(result.pose.torso, result.sampleL.pose.torso);
    assert.equal(result.pose.scale, result.sampleL.pose.scale);
  }
});

test('blendActions supports a missing upper or lower half', () => {
  const noUpper = be.blendActions('none', 0, 'walk', 0.4, {});
  assert.equal(noUpper.upperId, 'none');
  assert.ok(Number.isFinite(noUpper.pose.x));
  assert.deepEqual(noUpper.pose.legs, noUpper.sampleL.pose.legs);
  const noLower = be.blendActions('eat', 0.4, 'none', 0, {});
  assert.equal(noLower.lowerId, 'none');
  assert.ok(Number.isFinite(noLower.pose.x));
  assert.deepEqual(noLower.pose.face, noLower.sampleU.pose.face);
  for (const result of [noUpper, noLower]) finiteSkeleton(rig.skeleton(result.pose), 'partial');
});

test('auto mirror aligns an upper body facing the opposite way', () => {
  const flipped = be.blendActions('open', 0.4, 'walk', 0.4, { autoMirror: true });
  assert.equal(flipped.mirrorU, true);
  const kept = be.blendActions('open', 0.4, 'walk', 0.4, { autoMirror: false });
  assert.equal(kept.mirrorU, false);
  assert.notEqual(flipped.pose.yaw, kept.pose.yaw);
  for (const yawMode of ['auto', 'lower', 'upper']) {
    const result = be.blendActions('open', 0.4, 'walk', 0.4, { yawMode });
    finiteSkeleton(rig.skeleton(result.pose), `yaw ${yawMode}`);
  }
  const lowerYaw = be.blendActions('eat', 0.4, 'walk', 0.4, { yawMode: 'lower' });
  assert.equal(lowerYaw.pose.yaw, lowerYaw.sampleL.pose.yaw);
  const upperYaw = be.blendActions('eat', 0.4, 'walk', 0.4, { yawMode: 'upper' });
  assert.equal(upperYaw.pose.yaw, upperYaw.effectiveYawU);
});

test('treadmill keeps the lower body centred instead of travelling', () => {
  const walking = be.blendActions('eat', 0.4, 'walk', 0.6, { treadmill: false });
  const treadmill = be.blendActions('eat', 0.4, 'walk', 0.6, { treadmill: true });
  const baseX = keyposes.KEYFRAMES.walk.keys[0].pose.x;
  assert.ok(Math.abs(treadmill.dxTread) > 1);
  assert.ok(Math.abs(treadmill.pose.x - baseX) < 1e-9);
  assert.ok(Math.abs(walking.pose.x - baseX) > 1);
  assert.equal(treadmill.pose.y, walking.pose.y);
});

test('lean weights and upper amplitude stay within clamped, finite bounds', () => {
  const neutral = be.blendActions('eat', 0.4, 'walk', 0.4, { upperLeanWeight: 0, lowerLeanWeight: 0 });
  assert.equal(neutral.pose.lean, 0);
  const heavy = be.blendActions('eat', 0.4, 'walk', 0.4, { upperLeanWeight: 1.2, lowerLeanWeight: 1.2 });
  assert.ok(heavy.pose.lean >= -38 && heavy.pose.lean <= 45);
  const tiny = be.blendActions('sing', 0.4, 'walk', 0.4, { upperAmp: 0.3 });
  const full = be.blendActions('sing', 0.4, 'walk', 0.4, { upperAmp: 1 });
  assert.ok(Math.abs(tiny.pose.head.yaw) <= Math.abs(full.pose.head.yaw) + 1e-9);
  assert.ok(Math.abs(tiny.pose.head.tilt) <= Math.abs(full.pose.head.tilt) + 1e-9);
});

test('blendBody renders finite, valid SVG for every preset and both skins', () => {
  for (const [upper, lower] of PRESETS) {
    for (const skin of ['hero', 'stick']) {
      const result = be.blendActions(upper, 0.35, lower, 0.6, {});
      const body = be.blendBody(result, skin, `t-${upper}-${lower}-${skin}`);
      assert.ok(body.length > 400, `${upper}+${lower} ${skin}`);
      assert.doesNotMatch(body, /NaN|undefined|Infinity/, `${upper}+${lower} ${skin}`);
      assert.doesNotMatch(body, /<text/, `${upper}+${lower} ${skin}`);
    }
  }
});

test('blendBody honours prop, fx and ground toggles', () => {
  const base = { autoMirror: true, treadmill: false, showUpperProps: true, showLowerProps: true, showSceneProps: false, showFx: true, yawMode: 'auto' };
  const full = be.blendActions('eat', 0.4, 'walk', 0.4, base);
  const bare = be.blendActions('eat', 0.4, 'walk', 0.4, { ...base, showUpperProps: false, showLowerProps: false, showFx: false });
  assert.notEqual(be.blendBody(full, 'hero', 'full'), be.blendBody(bare, 'hero', 'bare'));
  assert.equal(be.lowerPropsSvg(bare, 'x').front, '');
  assert.equal(be.upperPropsSvg(bare, 'x').front, '');
  assert.equal(be.offsetUpperFx(bare), '');
  assert.equal(be.lowerFxSvg(bare), '');
});

test('blend engine can pair any repository action, including loop variants', () => {
  const loopIds = Object.keys(keyposes.KEYFRAMES).filter(id => keyposes.KEYFRAMES[id].loop);
  assert.equal(loopIds.length, 20);
  const sample = ['walk-loop', 'run-loop', 'eat-loop', 'swim-loop'];
  for (const loopId of sample) {
    const base = keyposes.KEYFRAMES[loopId].loopOf;
    const result = be.blendActions('sing', 0.3, loopId, 0.3, {});
    assert.equal(result.lowerId, loopId);
    assert.ok(Number.isFinite(result.pose.x));
    finiteSkeleton(rig.skeleton(result.pose), `${base} loop lower`);
    const upperLoop = be.blendActions(loopId, 0.3, 'walk', 0.3, {});
    finiteSkeleton(rig.skeleton(upperLoop.pose), `${base} loop upper`);
    assert.ok(be.blendBody(upperLoop, 'hero', `u-${loopId}`).length > 400);
  }
});

test('loop helpers cover all 20 seamless variants for either half', () => {
  assert.equal(be.LOOP_UPPER.length, 10);
  assert.equal(be.LOOP_LOWER.length, 10);
  const curated = [...be.LOOP_UPPER, ...be.LOOP_LOWER].map(id => id + '-loop').sort();
  const actual = Object.keys(keyposes.KEYFRAMES).filter(id => keyposes.KEYFRAMES[id].loop).sort();
  assert.deepEqual(curated, actual);
  for (const base of [...be.LOOP_UPPER, ...be.LOOP_LOWER]) {
    const loopId = base + '-loop';
    assert.equal(be.isLoopAction(loopId), true, loopId);
    assert.equal(be.isLoopAction(base), false, base);
    assert.equal(be.loopVariantOf(base), loopId);
    assert.equal(be.loopVariantOf(loopId), loopId);
    assert.equal(be.baseVariantOf(loopId), base);
    assert.equal(be.baseVariantOf(base), base);
  }
  assert.equal(be.loopVariantOf('kick'), null, 'kick has no loop variant');
  assert.equal(be.loopVariantOf('none'), null);
  assert.equal(be.isLoopAction('none'), false);
});

test('blending two loop halves stays seamless across the cycle boundary', () => {
  for (const [upper, lower] of [['sing-loop', 'walk-loop'], ['eat-loop', 'run-loop'], ['look-loop', 'ride-loop']]) {
    const start = be.blendActions(upper, 0, lower, 0, {});
    const end = be.blendActions(upper, 1, lower, 1, {});
    for (const joint of JOINTS) {
      const d = Math.hypot(start.sk[joint].x - end.sk[joint].x, start.sk[joint].y - end.sk[joint].y);
      assert.ok(d < 1e-6, `${upper}+${lower} seam ${joint} differs by ${d}`);
    }
    assert.ok(Math.abs(start.pose.lean - end.pose.lean) < 1e-9);
    assert.ok(Math.abs(start.pose.yaw - end.pose.yaw) < 1e-9);
    assert.ok(be.blendBody(start, 'hero', `s-${upper}-${lower}`).length > 400);
  }
});
