'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../../Game/catalog.js');
const rig = require('../../Game/rig.js');
const { KEYFRAMES } = require('../../Game/keyposes.js');
const scenes = require('../../Game/scenes.js');

const references = path.join(__dirname, '..', 'references');
const HERO_STAGE_SCALE = 0.86;
const HERO_HEIGHT = (() => {
  const neutral = rig.skeleton(rig.pose({}));
  return Math.max(neutral.leftFoot.y, neutral.rightFoot.y) - (neutral.head.y - rig.BASE.head);
})();

function poseFinite(sk) {
  for (const value of Object.values(sk)) {
    if (value && typeof value === 'object' && 'x' in value) assert.ok(Number.isFinite(value.x) && Number.isFinite(value.y));
  }
}

test('KEYFRAMES covers every active verb with 3–5 ordered keys', () => {
  const ids = catalog.ACTIVE_VERBS.map(item => item.id);
  assert.deepEqual(Object.keys(KEYFRAMES).sort(), [...ids].sort());
  for (const id of ids) {
    const verb = KEYFRAMES[id];
    assert.ok(verb.keys.length >= 3 && verb.keys.length <= 5, id);
    assert.equal(new Set(verb.keys.map(key => key.id)).size, verb.keys.length, id);
    verb.keys.forEach((key, index) => {
      assert.ok(key.t >= 0 && key.t <= 1, `${id} t`);
      if (index > 0) assert.ok(key.t > verb.keys[index - 1].t, `${id} order`);
      if (index === verb.prepare) assert.equal(key.pose.face.mood, 0, `${id} prepare`);
      else assert.equal(key.pose.face.mood, 1, `${id} ${key.id} mood`);
    });
    assert.equal(verb.prepare, 0, id);
    assert.ok(Number.isInteger(verb.success) && verb.success >= 0 && verb.success < verb.keys.length, id);
  }
});

test('every hero and friend pose has finite joints, exact bone lengths and in-range scales', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    for (const key of KEYFRAMES[id].keys) {
      for (const pose of [key.pose, key.friend].filter(Boolean)) {
        assert.ok(pose.scale >= rig.SCALE_RANGE[0] && pose.scale <= rig.SCALE_RANGE[1], `${id} ${key.id} overall scale`);
        const sk = rig.skeleton(pose);
        poseFinite(sk);
        for (const bone of sk.bones) {
          const length = Math.hypot(bone.to.x - bone.from.x, bone.to.y - bone.from.y);
          assert.ok(Math.abs(length - bone.base * pose.scale * bone.scale) < 1e-6, `${id} ${key.id} bone`);
          assert.ok(bone.scale >= rig.SCALE_RANGE[0] && bone.scale <= rig.SCALE_RANGE[1], `${id} ${key.id} scale ${bone.scale}`);
        }
        for (const side of ['left', 'right']) {
          for (const [end, target] of [['Hand', pose.targets[side + 'Hand']], ['Foot', pose.targets[side + 'Foot']]]) {
            if (!target) continue;
            const anchor = sk[side + (end === 'Hand' ? 'Shoulder' : 'Hip')];
            const upper = sk.bones.find(bone => bone.from === anchor), lower = sk.bones.find(bone => bone.from === upper.to);
            const a = upper.base * pose.scale * upper.scale, b = lower.base * pose.scale * lower.scale;
            const distance = Math.hypot(target.x - anchor.x, target.y - anchor.y);
            if (distance >= Math.abs(a - b) && distance <= a + b) {
              const endpoint = sk[side + end];
              assert.ok(Math.hypot(endpoint.x - target.x, endpoint.y - target.y) < 0.01, `${id} ${key.id} ${side}${end} target`);
            }
          }
        }
      }
    }
  }
});

test('rotation defaults to 0, rotates the whole figure and keeps bone lengths exact', () => {
  assert.equal(rig.pose({}).rotation, 0);
  for (const rotation of [-160, -90, 0, 90, 150]) {
    const sk = rig.skeleton(rig.pose({ rotation, lean: 20, legs: { left: rig.leg(10, 0), right: rig.leg(-10, 0) } }));
    for (const bone of sk.bones) {
      const length = Math.hypot(bone.to.x - bone.from.x, bone.to.y - bone.from.y);
      assert.ok(Math.abs(length - bone.base * bone.scale) < 1e-6, `rotation ${rotation}`);
    }
  }
});

test('lean bends only the upper body while legs follow rotation', () => {
  const upright = rig.skeleton(rig.pose({ rotation: 0, lean: 0 }));
  const leaning = rig.skeleton(rig.pose({ rotation: 0, lean: 30 }));
  assert.ok(Math.abs(upright.leftFoot.x - leaning.leftFoot.x) < 1e-6);
  assert.ok(Math.abs(upright.leftFoot.y - leaning.leftFoot.y) < 1e-6);
  assert.ok(Math.abs(leaning.head.x - upright.head.x) > 1);
});

test('neutral hero stands 6.5 to 7 heads tall', () => {
  const heads = HERO_HEIGHT / (rig.BASE.head * 2);
  assert.ok(heads >= 6.5 && heads <= 7, String(heads));
});

test('references contain exactly one byte-identical transparent SVG per key', () => {
  const names = fs.readdirSync(references).sort();
  assert.deepEqual(names, catalog.ACTIVE_VERBS.map(item => item.id).sort());
  let total = 0;
  for (const { id } of catalog.ACTIVE_VERBS) {
    const expected = KEYFRAMES[id].keys.map((key, index) => `${String(index + 1).padStart(2, '0')}-${key.id}.svg`);
    assert.deepEqual(fs.readdirSync(path.join(references, id)).sort(), [...expected].sort(), id);
    KEYFRAMES[id].keys.forEach((key, index) => {
      const text = fs.readFileSync(path.join(references, id, expected[index]), 'utf8');
      assert.equal(text, scenes.keySvg(id, index), `${id} ${key.id}`);
      assert.match(text, /viewBox="0 0 960 720"/);
      assert.doesNotMatch(text, /<image|<script|<foreignObject|href=|src=|<text/);
      assert.doesNotMatch(text, /<rect[^>]*width="960"[^>]*height="720"/);
      assert.doesNotMatch(text, /NaN|undefined|Infinity/);
      total++;
    });
  }
  assert.equal(total, catalog.ACTIVE_VERBS.reduce((sum, { id }) => sum + KEYFRAMES[id].keys.length, 0));
});

test('every stick joint and head of every key sits inside the cloud safe box', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    const fit = scenes.cloudFit(id);
    for (const key of KEYFRAMES[id].keys) {
      for (const pose of [key.pose, key.friend].filter(Boolean)) {
        const sk = rig.skeleton(pose);
        for (const name of ['head', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'shoulder', 'hip']) {
          const x = fit.tx + fit.f * sk[name].x, y = fit.ty + fit.f * sk[name].y;
          const pad = name === 'head' ? fit.f * sk.headRadius : 0;
          assert.ok(x - pad >= 200 && x + pad <= 760 && y - pad >= 40 && y + pad <= 290, `${id} ${key.id} ${name} outside cloud`);
        }
      }
    }
  }
});

test('question mockups render, clouds fit the scene and the cloud figure is drawn at 42% or more of the hero scale', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    const verb = KEYFRAMES[id];
    const { x, y, w, h } = verb.cloud;
    assert.ok(x >= 0 && y >= 0 && x + w <= 960 && y + h <= 720, `${id} cloud crop`);
    const mockup = scenes.mockupSvg(id);
    assert.doesNotMatch(mockup, /NaN|undefined|Infinity/, `${id} mockup`);
    const f = scenes.cloudFit(id).f;
    assert.ok(f >= 0.42 * HERO_STAGE_SCALE, `${id} cloud scale ${f.toFixed(3)}`);
  }
});

const angleBetween = (from, to) => Math.atan2(to.x - from.x, to.y - from.y) * 180 / Math.PI;
const bendOf = (start, mid, end) => {
  let value = angleBetween(mid, end) - angleBetween(start, mid);
  value = ((value % 360) + 540) % 360 - 180;
  return value === -180 ? 180 : value;
};
const sideOf = yaw => Math.sign(Math.sin(yaw * Math.PI / 180));
const JOINT_TOLERANCE = 0.5;

function assertLimbsValid(sk, yaw, label) {
  const sigma = sideOf(yaw);
  if (Math.abs(Math.sin(yaw * Math.PI / 180)) < 0.3) return;
  for (const side of ['left', 'right']) {
    const elbow = sigma * bendOf(sk[side + 'Shoulder'], sk[side + 'Elbow'], sk[side + 'Hand']);
    assert.ok(elbow >= -JOINT_TOLERANCE && elbow <= 165 + JOINT_TOLERANCE, `${label} ${side} elbow ${elbow.toFixed(1)}`);
    const knee = sigma * bendOf(sk[side + 'Hip'], sk[side + 'Knee'], sk[side + 'Foot']);
    assert.ok(knee >= -165 - JOINT_TOLERANCE && knee <= JOINT_TOLERANCE, `${label} ${side} knee ${knee.toFixed(1)}`);
  }
}

test('reversed side-view elbows and knees are corrected for both facings', () => {
  for (const yaw of [90, -90]) {
    const sigma = sideOf(yaw);
    const sk = rig.skeleton(rig.pose({ yaw, arms: { left: rig.arm(0, -120 * sigma), right: rig.arm(0, -120 * sigma) }, legs: { left: rig.leg(0, 60 * sigma), right: rig.leg(0, 60 * sigma) } }));
    for (const side of ['left', 'right']) {
      assert.ok(Math.abs(sigma * bendOf(sk[side + 'Shoulder'], sk[side + 'Elbow'], sk[side + 'Hand']) - 120) < 1e-6, `yaw ${yaw} elbow mirrored`);
      assert.ok(Math.abs(sigma * bendOf(sk[side + 'Hip'], sk[side + 'Knee'], sk[side + 'Foot']) + 60) < 1e-6, `yaw ${yaw} knee mirrored`);
    }
  }
});

test('front and back views keep authored joint angles unchanged', () => {
  for (const yaw of [0, 180]) {
    const sk = rig.skeleton(rig.pose({ yaw, arms: { left: rig.arm(0, -120), right: rig.arm(0, -120) }, legs: { left: rig.leg(0, 60), right: rig.leg(0, 60) } }));
    assert.ok(Math.abs(bendOf(sk.leftShoulder, sk.leftElbow, sk.leftHand) + 120) < 1e-6, `yaw ${yaw}`);
    assert.ok(Math.abs(bendOf(sk.leftHip, sk.leftKnee, sk.leftFoot) - 60) < 1e-6, `yaw ${yaw}`);
  }
});

test('inverse kinematics picks a valid elbow and knee side for both facings', () => {
  for (const yaw of [90, -90]) {
    const probe = rig.skeleton(rig.pose({ yaw }));
    for (let dx = -120; dx <= 120; dx += 30) {
      for (let dy = -120; dy <= 120; dy += 30) {
        const d = Math.hypot(dx, dy);
        if (d < 10 || d > 130) continue;
        const target = { x: probe.leftShoulder.x + dx, y: probe.leftShoulder.y + dy };
        const sk = rig.skeleton(rig.pose({ yaw, targets: { leftHand: target } }));
        assert.ok(Math.hypot(sk.leftHand.x - target.x, sk.leftHand.y - target.y) < 0.01, `yaw ${yaw} hand target ${dx},${dy}`);
        assertLimbsValid(sk, yaw, `yaw ${yaw} target ${dx},${dy}`);
      }
    }
    const hipProbe = rig.skeleton(rig.pose({ yaw }));
    for (let dx = -60; dx <= 60; dx += 30) {
      for (let dy = 0; dy <= 170; dy += 34) {
        if (dx === 0 && dy === 0) continue;
        const target = { x: hipProbe.leftHip.x + dx, y: hipProbe.leftHip.y + dy };
        if (Math.hypot(dx, dy) < 5 || Math.hypot(dx, dy) > 170) continue;
        const sk = rig.skeleton(rig.pose({ yaw, targets: { leftFoot: target } }));
        assert.ok(Math.hypot(sk.leftFoot.x - target.x, sk.leftFoot.y - target.y) < 0.01, `yaw ${yaw} foot target ${dx},${dy}`);
        assertLimbsValid(sk, yaw, `yaw ${yaw} foot target ${dx},${dy}`);
      }
    }
  }
});

test('every arm and leg of every key stays anatomically bent in side views', () => {
  for (const { id } of catalog.ACTIVE_VERBS) {
    KEYFRAMES[id].keys.forEach(key => {
      for (const pose of [key.pose, key.friend].filter(Boolean)) {
        assertLimbsValid(rig.skeleton(pose), pose.yaw, `${id} ${key.id}`);
      }
    });
  }
});

test('per-limb over layers draw after the head and under layers before the other figure', () => {
  const p = rig.pose({ yaw: 45, layer: { leftArm: 'over' }, arms: { left: rig.arm(0, -60) } });
  const over = rig.drawFigure(p, 'hero', 'over');
  const body = rig.drawFigure(p, 'hero', 'body');
  const all = rig.drawFigure(p, 'hero');
  assert.ok(over.length > 0);
  assert.ok(!body.includes(over));
  assert.ok(all.endsWith(over), 'over limb follows the head group');
  const under = rig.drawFigure(rig.pose({ yaw: 45, layer: { rightArm: 'under' } }), 'hero', 'under');
  assert.ok(under.length > 0);
  const scene = scenes.keyBody('hug', { pose: rig.pose({ yaw: 45, layer: { rightArm: 'under' } }), friend: rig.pose({ x: 600, yaw: -45 }), props: {}, fx: [] }, 'hero');
  assert.ok(scene.indexOf(under) >= 0 && scene.indexOf(under) < scene.indexOf(rig.drawFigure(rig.pose({ x: 600, yaw: -45 }), 'friend', 'body')));
});

test('second characters have plain heads while the hero and stick figures keep features', () => {
  const p = rig.pose({ yaw: 0 });
  const friend = rig.drawFigure(p, 'friend');
  const stickFriend = rig.drawFigure(p, 'stick-friend');
  assert.match(rig.drawFigure(p, 'hero'), /r="2\.7"/);
  assert.match(rig.drawFigure(p, 'stick'), /r="2\.7"/);
  assert.match(friend, /<circle r="28" fill="#f2c7a0" stroke="#263d4a" stroke-width="5"\/>/);
  assert.doesNotMatch(friend, /r="2\.7"|r="4\.2"|#7a4a2e/);
  assert.match(stickFriend, /<circle r="28" fill="#fff" stroke="#6ca79e"/);
  assert.doesNotMatch(stickFriend, /r="2\.7"|r="4\.2"/);
  const tear = scenes.keyBody('help', { pose: p, friend: rig.pose({ x: 600, yaw: -90 }), props: {}, fx: [{ type: 'tear', x: 600, y: 420 }] }, 'hero');
  assert.match(tear, /#7fd0ff/);
});
