'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const tween = require('../../Game/tween.js');

test('sequence, parallel, easing and loops sample deterministically', () => {
  const timeline = tween.sequence(
    tween.tween('x', 0, 10, 100),
    tween.parallel(tween.tween('x', 10, 20, 100), tween.tween('y', 0, 5, 100))
  );
  assert.deepEqual(tween.sampleTimeline(timeline, 150), { x: 15, y: 2.5 });
  assert.deepEqual(tween.sampleTimeline(tween.loop(tween.tween('x', 0, 10, 100), 2, true), 150), { x: 5 });
});

test('clock uses one frame, pauses, resumes, seeks and cancels completion', () => {
  let now = 0, nextId = 0, frames = new Map(), completed = 0, value = null;
  const clock = tween.createClock(cb => { const id = ++nextId; frames.set(id, cb); return id; }, id => frames.delete(id), () => now);
  const tick = time => { now = time; const entries = [...frames]; frames.clear(); for (const [, cb] of entries) cb(time); };
  clock.play(tween.tween('x', 0, 10, 100), sample => { value = sample.x; }, () => completed++);
  assert.equal(frames.size, 1);
  tick(30); assert.equal(value, 3); assert.equal(frames.size, 1);
  clock.pause(); assert.equal(frames.size, 0);
  now = 300; clock.resume(); assert.equal(frames.size, 1);
  tick(320); assert.equal(value, 5);
  clock.seek(75); assert.equal(value, 7.5);
  clock.cancel(); assert.equal(frames.size, 0); assert.equal(completed, 0);
  clock.play(tween.tween('x', 0, 10, 100), sample => { value = sample.x; }, () => completed++);
  tick(420); assert.equal(value, 10); assert.equal(completed, 1);
});

const rig = require('../../Game/rig.js');
const catalog = require('../../Game/catalog.js');
const animation = require('../../Game/animation.js');
const { KEYFRAMES } = require('../../Game/keyposes.js');
const JOINTS = ['head', 'shoulder', 'hip', 'leftElbow', 'rightElbow', 'leftHand', 'rightHand', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot'];
const bendOf = (s, m, e) => {
  let v = Math.atan2(e.x - m.x, e.y - m.y) - Math.atan2(m.x - s.x, m.y - s.y);
  v = ((v * 180 / Math.PI) % 360 + 540) % 360 - 180;
  return v === -180 ? 180 : v;
};
const sideOf = yaw => Math.sign(Math.sin(yaw * Math.PI / 180));
function assertAnatomy(pose, label) {
  if (Math.abs(Math.sin(pose.yaw * Math.PI / 180)) < 0.3) return;
  const sigma = sideOf(pose.yaw), sk = rig.skeleton(pose);
  for (const side of ['left', 'right']) {
    const elbow = sigma * bendOf(sk[side + 'Shoulder'], sk[side + 'Elbow'], sk[side + 'Hand']);
    assert.ok(elbow >= -0.5 && elbow <= 165.5, `${label} ${side} elbow ${elbow.toFixed(1)}`);
    const knee = sigma * bendOf(sk[side + 'Hip'], sk[side + 'Knee'], sk[side + 'Foot']);
    assert.ok(knee >= -165.5 && knee <= 0.5, `${label} ${side} knee ${knee.toFixed(1)}`);
  }
}

test('normalized keys reproduce the solved skeleton joint for joint', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    KEYFRAMES[id].keys.forEach((key, index) => {
      const normalized = animation.normalizeKey(id, index);
      for (const [original, copy] of [[key.pose, normalized.pose], [key.friend, normalized.friend]].filter(x => x[0])) {
        const a = rig.skeleton(original), b = rig.skeleton(copy);
        for (const joint of JOINTS) {
          assert.ok(Math.hypot(a[joint].x - b[joint].x, a[joint].y - b[joint].y) < 1e-6, `${id} ${key.id} ${joint}`);
        }
      }
    });
  }
});

test('sampleAction reproduces every key exactly at its own time', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    KEYFRAMES[id].keys.forEach(key => {
      const sample = animation.sampleAction(id, key.t);
      const a = rig.skeleton(key.pose), b = rig.skeleton(sample.pose);
      for (const joint of JOINTS) assert.ok(Math.hypot(a[joint].x - b[joint].x, a[joint].y - b[joint].y) < 1e-6, `${id} ${key.id} ${joint}`);
      assert.deepEqual(sample.props, key.props, `${id} ${key.id} props`);
      assert.deepEqual(sample.fx, key.fx, `${id} ${key.id} fx`);
    });
  }
});

test('every verb moves continuously with anatomically valid joints', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    for (const who of ['pose', 'friend']) {
      let previous = null;
      for (let i = 0; i <= 1000; i++) {
        const sample = animation.sampleAction(id, i / 1000);
        const pose = sample[who];
        if (!pose) { previous = null; continue; }
        const sk = rig.skeleton(pose);
        if (previous) {
          for (const joint of JOINTS) {
            const step = Math.hypot(sk[joint].x - previous[joint].x, sk[joint].y - previous[joint].y);
            assert.ok(step < 15, `${id} ${who} ${joint} jumps ${step.toFixed(1)} at ${i / 1000}`);
          }
        }
        previous = sk;
        if (i % 10 === 0) assertAnatomy(pose, `${id} ${who} at ${i / 1000}`);
      }
    }
  }
});

test('renderFrame produces finite, text-free, uniquely identified frames for every verb', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      for (const svg of [
        animation.renderFrame(id, { hero: t, cloud: t, prefix: `probe-${i}` }),
        animation.renderFrame(id, { hero: t, cloud: null, prefix: `probe-${i}` })
      ]) {
        assert.match(svg, /viewBox="0 0 960 720"/);
        assert.doesNotMatch(svg, /<text|<image|<script|href=|src=/, id);
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id);
        const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
        assert.equal(new Set(ids).size, ids.length, `${id} duplicate ids`);
      }
    }
  }
});

test('successTime is the star key and TIMING keeps its tuning keys', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    assert.equal(animation.successTime(id), KEYFRAMES[id].keys[KEYFRAMES[id].success].t);
  }
  assert.deepEqual(Object.keys(animation.TIMING), ['cloudLoopMs', 'cloudFadeIn', 'cloudFadeOut', 'successMs', 'minSuccessMs', 'cloudOutMs', 'reducedMs']);
  assert.deepEqual(animation.TIMING, { cloudLoopMs: 3200, cloudFadeIn: 0.08, cloudFadeOut: 0.14, successMs: 2400, minSuccessMs: 1200, cloudOutMs: 400, reducedMs: 200 });
});
