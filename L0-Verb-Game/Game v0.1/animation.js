(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('./rig.js') : root.L0VerbGame.rig;
  const kp = isNode ? require('./keyposes.js') : root.L0VerbGame.keyposes;
  const scenes = isNode ? require('./scenes.js') : root.L0VerbGame.scenes;
  const easing = isNode ? require('./tween.js').easing : root.L0VerbGame.easing;
  const TIMING = { cloudLoopMs: 3200, cloudFadeIn: 0.08, cloudFadeOut: 0.14, successMs: 2400, minSuccessMs: 1200, cloudOutMs: 400, reducedMs: 200 };
  const LIMB_TARGETS = ['leftHand', 'rightHand', 'leftFoot', 'rightFoot'];
  const SAMPLES = 400;
  const PI = Math.PI;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, w) => a + (b - a) * w;
  const shortAngle = (a, b, w) => a + rig.normalizeYaw(b - a) * w;
  function yawLerp(a, b, w) {
    let d = rig.normalizeYaw(b - a);
    if (Math.abs(Math.abs(d) - 180) < 1e-9 && Math.abs(rig.normalizeYaw(a + d / 2)) >= 90) d = -d;
    return a + d * w;
  }
  const worldAngle = (from, to) => Math.atan2(to.x - from.x, to.y - from.y) * 180 / PI;
  function normalizePose(pose) {
    const sk = rig.skeleton(pose);
    const U = pose.rotation + pose.lean, R = pose.rotation;
    const arms = {}, legs = {};
    for (const side of ['left', 'right']) {
      const a = pose.arms[side], l = pose.legs[side];
      const aw = worldAngle(sk[side + 'Shoulder'], sk[side + 'Elbow']);
      const al = worldAngle(sk[side + 'Elbow'], sk[side + 'Hand']);
      arms[side] = { upper: [rig.normalizeYaw(aw + U), a.upper[1]], lower: [rig.normalizeYaw(al - aw), a.lower[1]], hand: a.hand };
      const lw = worldAngle(sk[side + 'Hip'], sk[side + 'Knee']);
      const ll = worldAngle(sk[side + 'Knee'], sk[side + 'Foot']);
      legs[side] = { upper: [rig.normalizeYaw(lw + R), l.upper[1]], lower: [rig.normalizeYaw(ll - lw), l.lower[1]] };
    }
    return { ...pose, ground: false, arms, legs, head: { ...pose.head }, face: { ...pose.face }, layer: { ...pose.layer }, targets: { ...pose.targets } };
  }
  const cache = new Map();
  function normalizeKey(id, index) {
    const cacheKey = `${id}:${index}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    const key = kp.KEYFRAMES[id].keys[index];
    const value = { t: key.t, pose: normalizePose(key.pose), friend: key.friend ? normalizePose(key.friend) : null };
    cache.set(cacheKey, value);
    return value;
  }
  function blendDeep(a, b, w) {
    if (a === null || b === null || a === undefined || b === undefined) return w < 0.5 ? a : b;
    if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, w);
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => blendDeep(v, b[i], w));
    if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      const out = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        if (!(k in a)) { if (w >= 0.5) out[k] = b[k]; }
        else if (!(k in b)) { if (w < 0.5) out[k] = a[k]; }
        else out[k] = blendDeep(a[k], b[k], w);
      }
      return out;
    }
    return w < 0.5 ? a : b;
  }
  const regimeOf = yaw => {
    const s = Math.sin(yaw * PI / 180);
    return Math.abs(s) >= 0.3 ? Math.sign(s) : 0;
  };
  function constraintSplit(yawA, yawB) {
    const sa = regimeOf(yawA), sb = regimeOf(yawB);
    if (sa === sb) return null;
    const inside = [], sines = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const w = easing.easeInOut(i / SAMPLES);
      const sine = Math.sin(yawLerp(yawA, yawB, w) * PI / 180);
      sines.push(sine);
      inside.push(Math.abs(sine) < 0.3);
    }
    const first = inside.indexOf(true), last = inside.lastIndexOf(true);
    if (first < 0) return null;
    if (sa !== 0 && sb !== 0) {
      for (let i = 1; i < SAMPLES; i++) {
        if (Math.sign(sines[i]) !== Math.sign(sines[i - 1]) && inside[i]) return easing.easeInOut(i / SAMPLES);
      }
      return null;
    }
    if (sa !== 0) return first >= 1 && first < SAMPLES ? easing.easeInOut(first / SAMPLES) : null;
    return last >= 1 && last < SAMPLES ? easing.easeInOut(last / SAMPLES) : null;
  }
  function lowerAt(aRel, bRel, w, wc) {
    if (wc === null || aRel * bRel >= 0 || aRel === 0 || bRel === 0) return shortAngle(aRel, bRel, w);
    return w <= wc ? aRel * (1 - w / wc) : bRel * ((w - wc) / (1 - wc));
  }
  function blendLimb(a, b, w, isArm, wc) {
    const out = {
      upper: [shortAngle(a.upper[0], b.upper[0], w), lerp(a.upper[1], b.upper[1], w)],
      lower: [lowerAt(a.lower[0], b.lower[0], w, wc), lerp(a.lower[1], b.lower[1], w)]
    };
    if (isArm) out.hand = w < 0.5 ? a.hand : b.hand;
    return out;
  }
  function jointSide(pose, name) {
    const sk = rig.skeleton(pose);
    const side = name.startsWith('left') ? 'left' : 'right';
    const isHand = name.endsWith('Hand');
    const anchor = sk[side + (isHand ? 'Shoulder' : 'Hip')], mid = sk[side + (isHand ? 'Elbow' : 'Knee')], end = sk[name];
    const cross = (end.x - anchor.x) * (mid.y - anchor.y) - (end.y - anchor.y) * (mid.x - anchor.x);
    return Math.sign(cross) || 0;
  }
  function reachTarget(anchor, target, fkEnd, a, b) {
    const dmin = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(15 * PI / 180));
    const dmax = a + b - 0.01;
    let dx = target.x - anchor.x, dy = target.y - anchor.y, d = Math.hypot(dx, dy);
    if (d < 1e-9) { dx = fkEnd.x - anchor.x; dy = fkEnd.y - anchor.y; d = Math.hypot(dx, dy) || 1; }
    const r = Math.min(dmax, Math.max(dmin, d));
    return { x: anchor.x + dx / d * r, y: anchor.y + dy / d * r };
  }
  function blendBase(a, b, w, wc) {
    return {
      ...a,
      x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w), scale: lerp(a.scale, b.scale, w),
      lean: lerp(a.lean, b.lean, w), rotation: lerp(a.rotation, b.rotation, w), torso: lerp(a.torso, b.torso, w),
      yaw: yawLerp(a.yaw, b.yaw, w), ground: false,
      head: blendDeep(a.head, b.head, w), face: blendDeep(a.face, b.face, w), layer: blendDeep(a.layer, b.layer, w),
      arms: { left: blendLimb(a.arms.left, b.arms.left, w, true, wc), right: blendLimb(a.arms.right, b.arms.right, w, true, wc) },
      legs: { left: blendLimb(a.legs.left, b.legs.left, w, false, wc), right: blendLimb(a.legs.right, b.legs.right, w, false, wc) },
      targets: {}
    };
  }
  function limbGeometry(p, fk, name) {
    const side = name.startsWith('left') ? 'left' : 'right', isHand = name.endsWith('Hand');
    const limbs = isHand ? p.arms[side] : p.legs[side];
    return {
      anchor: fk[side + (isHand ? 'Shoulder' : 'Hip')],
      a: (isHand ? rig.BASE.upper : rig.BASE.thigh) * limbs.upper[1] * p.scale,
      b: (isHand ? rig.BASE.fore : rig.BASE.shin) * limbs.lower[1] * p.scale
    };
  }
  const contactCache = new Map();
  function contactHolds(cacheKey, a, b, wc, name) {
    if (contactCache.has(cacheKey)) return contactCache.get(cacheKey);
    let ok = true, previous = null;
    for (let i = 0; i <= SAMPLES && ok; i++) {
      const w = easing.easeInOut(i / SAMPLES);
      const p = blendBase(a, b, w, wc), g = limbGeometry(p, rig.skeleton(p), name);
      const dx = lerp(a.targets[name].x, b.targets[name].x, w) - g.anchor.x, dy = lerp(a.targets[name].y, b.targets[name].y, w) - g.anchor.y;
      const dmin = Math.sqrt(g.a * g.a + g.b * g.b - 2 * g.a * g.b * Math.cos(15 * PI / 180));
      const angle = Math.atan2(dx, dy) * 180 / PI;
      if (Math.hypot(dx, dy) < dmin || (previous !== null && Math.abs(rig.normalizeYaw(angle - previous)) > 4)) ok = false;
      previous = angle;
    }
    contactCache.set(cacheKey, ok);
    return ok;
  }
  function blendPose(a, b, w, wc, cacheKey) {
    const p = blendBase(a, b, w, wc);
    const fk = rig.skeleton(p);
    const ikSide = {};
    for (const name of LIMB_TARGETS) {
      if (!a.targets[name] || !b.targets[name]) continue;
      const sa = jointSide(a, name), sb = jointSide(b, name);
      if (!sa || sa !== sb || !contactHolds(`${cacheKey}:${name}`, a, b, wc, name)) continue;
      const g = limbGeometry(p, fk, name);
      const target = { x: lerp(a.targets[name].x, b.targets[name].x, w), y: lerp(a.targets[name].y, b.targets[name].y, w) };
      p.targets[name] = reachTarget(g.anchor, target, fk[name], g.a, g.b);
      ikSide[name] = sa;
    }
    if (Object.keys(ikSide).length) p.ikSide = ikSide;
    return p;
  }
  function blendFx(listA, listB, w) {
    return [
      ...(listA || []).map(f => ({ ...f, o: (f.o === undefined ? 1 : f.o) * (1 - w) })),
      ...(listB || []).map(f => ({ ...f, o: (f.o === undefined ? 1 : f.o) * w }))
    ];
  }
  function rawKey(key) {
    return { id: key.id, pose: key.pose, friend: key.friend, props: key.props, fx: key.fx };
  }
  function sampleAction(id, t) {
    const keys = kp.KEYFRAMES[id].keys;
    const last = keys.length - 1;
    const time = clamp(Number.isFinite(t) ? t : 0);
    if (time <= keys[0].t) return rawKey(keys[0]);
    if (time >= keys[last].t) return rawKey(keys[last]);
    let k = 0;
    while (k + 1 < last && time >= keys[k + 1].t) k++;
    const A = keys[k], B = keys[k + 1];
    if (time === A.t) return rawKey(A);
    if (time === B.t) return rawKey(B);
    const w = (easing[A.ease] || easing.easeInOut)((time - A.t) / (B.t - A.t));
    const na = normalizeKey(id, k), nb = normalizeKey(id, k + 1);
    const friend = na.friend && nb.friend
      ? blendPose(na.friend, nb.friend, w, constraintSplit(na.friend.yaw, nb.friend.yaw), `${id}:${k}:friend`)
      : (A.friend || B.friend || null);
    return {
      id: `${A.id}-${B.id}`,
      pose: blendPose(na.pose, nb.pose, w, constraintSplit(na.pose.yaw, nb.pose.yaw), `${id}:${k}:hero`),
      friend,
      props: blendDeep(A.props || {}, B.props || {}, w),
      fx: blendFx(A.fx, B.fx, w)
    };
  }
  function successTime(id) {
    const verb = kp.KEYFRAMES[id];
    return verb.keys[verb.success].t;
  }
  function lastKeyTime(id) {
    const keys = kp.KEYFRAMES[id].keys;
    return keys[keys.length - 1].t;
  }
  function renderFrame(id, options) {
    const o = options || {};
    const prefix = String(o.prefix || id).replace(/[^a-zA-Z0-9_-]/g, '-');
    const hero = { ...sampleAction(id, o.hero === undefined ? 0 : o.hero), id: `${prefix}-hero` };
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<g transform="translate(67.2 108.6) scale(0.86)">${scenes.keyBody(id, hero, 'hero')}</g>`;
    const cloudOpacity = o.cloudOpacity === undefined ? 1 : o.cloudOpacity;
    if (o.cloud !== null && o.cloud !== undefined && cloudOpacity > 0) {
      const cloudKey = { ...sampleAction(id, o.cloud), id: `${prefix}-cloud` };
      const actionOpacity = o.actionOpacity === undefined ? 1 : o.actionOpacity;
      const clip = `${prefix}-cloud-clip`;
      out += `<g opacity="${Number(cloudOpacity.toFixed(3))}">` +
        `<g transform="translate(-252 -31) scale(1.5)"><path d="${scenes.cloudShape()}" fill="#fff" stroke="#d68a74" stroke-width="5" stroke-linejoin="round"/></g>` +
        `<defs><clipPath id="${clip}"><path transform="translate(-252 -31) scale(1.5)" d="${scenes.cloudShape()}"/></clipPath></defs>` +
        `<g opacity="${Number(actionOpacity.toFixed(3))}" clip-path="url(#${clip})">${scenes.cloudBodyOf(id, cloudKey)}</g>` +
        `<g><circle cx="462" cy="332" r="10" fill="#fff" stroke="#d68a74" stroke-width="4"/><circle cx="452" cy="350" r="6" fill="#fff" stroke="#d68a74" stroke-width="3"/></g></g>`;
    }
    return out + '</svg>';
  }
  const api = { TIMING, normalizeKey, sampleAction, successTime, lastKeyTime, renderFrame };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
