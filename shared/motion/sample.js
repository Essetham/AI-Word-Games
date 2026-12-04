(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const kp = isNode ? require('../actions/keyframes.js') : root.ActionRepo.keyposes;
  const easing = isNode ? require('./tween.js').easing : root.ActionRepo.easing;
  const TIMING = { cloudLoopMs: 3200, cloudFadeIn: 0.08, cloudFadeOut: 0.14, successMs: 2400, minSuccessMs: 1200, cloudOutMs: 400, reducedMs: 200, cloudStepMs: 420, snappyBeatMs: 460, snapMs: 200 };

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
  function cloudKeyframes(id) {
    const keys = kp.KEYFRAMES[id].keys;
    return keys.length > 3 ? keys.slice(-3) : keys;
  }
  function sampleCloudStep(id, stepIndex) {
    const list = cloudKeyframes(id);
    return rawKey(list[((stepIndex % list.length) + list.length) % list.length]);
  }
  function snappyKeys(id) {
    const keys = kp.KEYFRAMES[id].keys;
    return [...keys, keys[keys.length - 1]];
  }
  function snappyDuration(id, bpm) {
    return Math.round(4 * (60000 / (bpm || 120)));
  }
  function beatSchedule(id) {
    const len = kp.KEYFRAMES[id].keys.length;
    if (len === 3) return [0, 1, 2, 3];
    if (len === 4) return [0, 0.5, 1, 2, 3];
    if (len === 5) return [0, 0.5, 1, 1.5, 2, 3];
    if (len === 6) return [0, 0.5, 1, 1.5, 2, 2.5, 3];
    const sched = [];
    for (let i = 0; i < len; i++) sched.push(3 * i / len);
    sched.push(3);
    return sched;
  }
  function snappyWeight(u) {
    if (u <= 0.15) return 0;
    if (u < 0.55) {
      const p = (u - 0.15) / 0.40;
      return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2;
    }
    return 1;
  }
  function sampleSegment(id, segIndex, u, boostMood) {
    const keys = kp.KEYFRAMES[id].keys;
    const lastIdx = keys.length - 1;
    if (segIndex >= lastIdx) {
      const keyLast = rawKey(keys[lastIdx]);
      if (boostMood) keyLast.pose = { ...keyLast.pose, face: { ...keyLast.pose.face, mood: Math.max(keyLast.pose.face.mood, 1) } };
      return keyLast;
    }
    const A = keys[segIndex], B = keys[segIndex + 1];
    const w = snappyWeight(clamp(u));
    if (w <= 0) {
      const key0 = rawKey(A);
      if (boostMood && (segIndex > 0 || u > 0.15)) key0.pose = { ...key0.pose, face: { ...key0.pose.face, mood: Math.max(key0.pose.face.mood, 1) } };
      return key0;
    }
    if (w >= 1) {
      const key1 = rawKey(B);
      if (boostMood) key1.pose = { ...key1.pose, face: { ...key1.pose.face, mood: Math.max(key1.pose.face.mood, 1) } };
      return key1;
    }
    const na = normalizeKey(id, segIndex), nb = normalizeKey(id, segIndex + 1);
    const friend = na.friend && nb.friend
      ? blendPose(na.friend, nb.friend, w, constraintSplit(na.friend.yaw, nb.friend.yaw), `${id}:${segIndex}:friend`)
      : (A.friend || B.friend || null);
    const pose = blendPose(na.pose, nb.pose, w, constraintSplit(na.pose.yaw, nb.pose.yaw), `${id}:${segIndex}:hero`);
    if (boostMood && (segIndex > 0 || u > 0.15)) pose.face = { ...pose.face, mood: Math.max(pose.face.mood, 1) };
    return {
      id: `${A.id}-${B.id}`,
      pose,
      friend,
      props: blendDeep(A.props || {}, B.props || {}, w),
      fx: blendFx(A.fx, B.fx, w)
    };
  }
  const HIP_FULL_DISP = 120;
  function hipBounceAmp(poseA, poseB) {
    const ha = rig.skeleton(poseA).hip, hb = rig.skeleton(poseB).hip;
    const dist = Math.hypot(hb.x - ha.x, hb.y - ha.y);
    return 1 / 3 + (2 / 3) * clamp(dist / HIP_FULL_DISP, 0, 1);
  }
  function squashStretchTransform(pose, u, mode, amp) {
    const a = amp === undefined ? 1 : amp;
    const sk = rig.skeleton(pose);
    const px = sk.hip.x;
    const py = Math.min(rig.GROUND + 8, Math.max(sk.leftFoot.y, sk.rightFoot.y) + 8);
    let sx = 1, sy = 1, dy = 0;
    if (mode === 'repeat') {
      if (u < 0.78) {
        const p2 = u / 0.78;
        const osc = Math.exp(-3.1 * p2) * Math.sin(p2 * PI * 3);
        sx = 1 + 0.22 * osc; sy = 1 - 0.20 * osc;
        if (osc < 0) dy = osc * 17 * pose.scale;
      }
    } else if (u < 0.15) {
      const c = Math.sin((u / 0.15) * PI * 0.5);
      sx = 1 + 0.09 * a * c; sy = 1 - 0.09 * a * c;
    } else if (u < 0.55) {
      const p2 = (u - 0.15) / 0.40, bell = Math.sin(p2 * PI);
      sx = 1 - 0.12 * a * bell; sy = 1 + 0.14 * a * bell;
    } else {
      const p2 = (u - 0.55) / 0.45;
      const osc = Math.exp(-4.8 * p2) * Math.sin(p2 * PI * 3);
      sx = 1 + 0.26 * a * osc; sy = 1 - 0.26 * a * osc;
    }
    if (Math.abs(sx - 1) < 0.003 && Math.abs(sy - 1) < 0.003 && Math.abs(dy) < 0.2) return '';
    const hop = Math.abs(dy) >= 0.2 ? `translate(0 ${rig.n(dy)}) ` : '';
    return `${hop}translate(${rig.n(px)} ${rig.n(py)}) scale(${rig.n(sx)} ${rig.n(sy)}) translate(${rig.n(-px)} ${rig.n(-py)})`;
  }
  function buildBouncePop(pose, u) {
    if (u < 0.06 || u > 0.34) return '';
    const sk = rig.skeleton(pose), k = pose.scale;
    const fade = clamp(1 - Math.abs(u - 0.16) / 0.18);
    const cx = sk.head.x, cy = sk.head.y - 36 * k;
    let out = '';
    for (const angDeg of [-40, 0, 40]) {
      const rad0 = (angDeg - 90) * PI / 180;
      const r0 = 14 * k, r1 = (28 + 10 * (1 - fade)) * k;
      const x0 = cx + Math.cos(rad0) * r0, y0 = cy + Math.sin(rad0) * r0;
      const x1 = cx + Math.cos(rad0) * r1, y1 = cy + Math.sin(rad0) * r1;
      out += `<line x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}" stroke="${angDeg === 0 ? '#f5b324' : '#263d4a'}" stroke-width="${fmt(4 * k)}" stroke-linecap="round" opacity="${fmt(0.85 * fade)}"/>`;
    }
    return out;
  }
  const fmt = v => rig.n(v);
  const n = fmt;
  const c2 = q => `${fmt(q.x)} ${fmt(q.y)}`;
  function buildSmear(curPose, prev1Pose, prev2Pose, u, impactPoses, skinOverride, smearScale) {
    if (u <= 0.15 || u >= 0.72) return { smear: '', impact: '' };
    const sScale = smearScale === undefined ? 1 : clamp(smearScale, 0, 1.5);
    if (sScale <= 0.01) return { smear: '', impact: '' };
    const alphaMul = 0.55 + 0.45 * sScale;
    const sk0 = rig.skeleton(curPose), sk1 = rig.skeleton(prev1Pose), sk2 = rig.skeleton(prev2Pose);
    const k = curPose.scale, skin = skinOverride || rig.SKINS.hero;
    let smear = '', impact = '';
    const limbs = [
      { side: 'left', isArm: true, upperColor: skin.sleeve, lowerColor: skin.flesh, widths: [15, 12] },
      { side: 'right', isArm: true, upperColor: skin.sleeve, lowerColor: skin.flesh, widths: [15, 12] },
      { side: 'left', isArm: false, upperColor: skin.legs, lowerColor: skin.legs, widths: [17, 15] },
      { side: 'right', isArm: false, upperColor: skin.legs, lowerColor: skin.legs, widths: [17, 15] }
    ];
    const dist2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const tipThresh = 14 * Math.max(0.5, sScale);
    for (const limb of limbs) {
      const anchorName = limb.side + (limb.isArm ? 'Shoulder' : 'Hip');
      const midName = limb.side + (limb.isArm ? 'Elbow' : 'Knee');
      const endName = limb.side + (limb.isArm ? 'Hand' : 'Foot');
      const A0 = sk0[anchorName], A1 = sk1[anchorName], A2 = sk2[anchorName];
      const M0 = sk0[midName], M1 = sk1[midName], M2 = sk2[midName];
      const E0 = sk0[endName], E1 = sk1[endName], E2 = sk2[endName];
      const tipDist = dist2(E0, E1) + dist2(E1, E2);
      const midDist = dist2(M0, M1) + dist2(M1, M2);
      if (tipDist < tipThresh) continue;
      const intensity = clamp((tipDist - tipThresh) / (85 * Math.max(0.5, sScale)), 0.24, 1) * alphaMul;
      const wLower = limb.widths[1];
      smear += `<path d="M${c2(M0)} L${c2(E0)} Q${c2(E1)} ${c2(E2)} L${c2(M2)} Q${c2(M1)} ${c2(M0)} Z" fill="${limb.lowerColor}" opacity="${fmt(0.62 * intensity)}"/>`;
      if (midDist >= 12 * Math.max(0.5, sScale)) {
        smear += `<path d="M${c2(A0)} L${c2(M0)} Q${c2(M1)} ${c2(M2)} L${c2(A2)} Q${c2(A1)} ${c2(A0)} Z" fill="${limb.upperColor}" opacity="${fmt(0.45 * intensity)}"/>`;
      }
      smear += `<line x1="${fmt(M1.x)}" y1="${fmt(M1.y)}" x2="${fmt(E1.x)}" y2="${fmt(E1.y)}" stroke="${limb.lowerColor}" stroke-width="${fmt(wLower * k)}" stroke-linecap="round" opacity="${fmt(0.36 * intensity)}"/>`;
      smear += `<circle cx="${fmt(E1.x)}" cy="${fmt(E1.y)}" r="${fmt(wLower * 0.5 * k)}" fill="${limb.lowerColor}" opacity="${fmt(0.36 * intensity)}"/>`;
      smear += `<line x1="${fmt(M2.x)}" y1="${fmt(M2.y)}" x2="${fmt(E2.x)}" y2="${fmt(E2.y)}" stroke="${limb.lowerColor}" stroke-width="${fmt(wLower * 0.85 * k)}" stroke-linecap="round" opacity="${fmt(0.18 * intensity)}"/>`;
      smear += `<path d="M${c2(E2)} Q${c2(E1)} ${c2(E0)}" fill="none" stroke="${skin.ink}" stroke-width="${fmt(4.4 * k * alphaMul)}" stroke-linecap="round" opacity="${fmt(0.78 * intensity)}"/>`;
      const mid0 = { x: (M0.x + E0.x) / 2, y: (M0.y + E0.y) / 2 };
      const mid1 = { x: (M1.x + E1.x) / 2, y: (M1.y + E1.y) / 2 };
      const mid2 = { x: (M2.x + E2.x) / 2, y: (M2.y + E2.y) / 2 };
      smear += `<path d="M${c2(mid2)} Q${c2(mid1)} ${c2(mid0)}" fill="none" stroke="#fff9ee" stroke-width="${fmt(4.5 * k * alphaMul)}" stroke-linecap="round" opacity="${fmt(0.78 * intensity)}"/>`;
    }
    const bodyDist = dist2(sk0.head, sk2.head) + dist2(sk0.hip, sk2.hip);
    if (bodyDist >= 44 * Math.max(0.5, sScale)) {
      const dx = (sk0.head.x - sk2.head.x) + (sk0.hip.x - sk2.hip.x);
      const dy = (sk0.head.y - sk2.head.y) + (sk0.hip.y - sk2.hip.y);
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const pxn = -uy, pyn = ux;
      const anchorPts = [
        { x: sk1.head.x, y: sk1.head.y },
        { x: (sk1.head.x + sk1.hip.x) / 2, y: (sk1.head.y + sk1.hip.y) / 2 },
        { x: sk1.hip.x, y: sk1.hip.y }
      ];
      anchorPts.forEach((q, i) => {
        const ox = q.x + pxn * (i - 1) * 14 * k, oy = q.y + pyn * (i - 1) * 14 * k;
        const bx = ox - ux * (26 + i * 8) * k * sScale, by = oy - uy * (26 + i * 8) * k * sScale;
        smear += `<line x1="${fmt(ox)}" y1="${fmt(oy)}" x2="${fmt(bx)}" y2="${fmt(by)}" stroke="${skin.ink}" stroke-width="${fmt(3.5 * k)}" stroke-linecap="round" opacity="${fmt(0.45 * alphaMul)}"/>`;
      });
      smear += `<circle cx="${fmt(sk1.head.x)}" cy="${fmt(sk1.head.y)}" r="${fmt((sk0.headRadius || 26) * 0.9)}" fill="${skin.flesh}" opacity="${fmt(0.22 * alphaMul)}"/>`;
    }
    if (u >= 0.54 && u <= 0.69 && impactPoses) {
      const skA = rig.skeleton(impactPoses.a), skB = rig.skeleton(impactPoses.b);
      let peak = 0, peakTip = null;
      for (const limb of limbs) {
        const endName = limb.side + (limb.isArm ? 'Hand' : 'Foot');
        const d = dist2(skA[endName], skB[endName]);
        if (d > peak) { peak = d; peakTip = skB[endName]; }
      }
      if (peak >= 40 && peakTip) {
        const fade = clamp((0.69 - u) / 0.15);
        const cxp = peakTip.x, cyp = peakTip.y;
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * PI * 2 + PI / 4;
          const r0 = 14 * k, r1 = (30 + 8 * fade) * k;
          const x0 = cxp + Math.cos(ang) * r0, y0 = cyp + Math.sin(ang) * r0;
          const x1 = cxp + Math.cos(ang) * r1, y1 = cyp + Math.sin(ang) * r1;
          const color = i % 2 ? '#f5b324' : '#263d4a';
          impact += `<line x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}" stroke="${color}" stroke-width="${fmt(4 * k)}" stroke-linecap="round" opacity="${fmt(0.85 * fade * alphaMul)}"/>`;
        }
      }
    }
    return { smear, impact };
  }
  function pivotScaleTransform(pose, sx, sy) {
    const sk = rig.skeleton(pose);
    const px = sk.hip.x;
    const py = Math.min(rig.GROUND + 8, Math.max(sk.leftFoot.y, sk.rightFoot.y) + 8);
    if (Math.abs(sx - 1) < 0.003 && Math.abs(sy - 1) < 0.003) return '';
    return `translate(${rig.n(px)} ${rig.n(py)}) scale(${rig.n(sx)} ${rig.n(sy)}) translate(${rig.n(-px)} ${rig.n(-py)})`;
  }
  function buildImpactSpark(poseA, poseB, u) {
    const fade = clamp((0.16 - u) / 0.16);
    if (fade <= 0) return '';
    const skA = rig.skeleton(poseA), skB = rig.skeleton(poseB);
    const k = poseB.scale;
    let peak = 0, tip = null;
    for (const nm of ['leftHand', 'rightHand', 'leftFoot', 'rightFoot']) {
      const d = Math.hypot(skA[nm].x - skB[nm].x, skA[nm].y - skB[nm].y);
      if (d > peak) { peak = d; tip = skB[nm]; }
    }
    if (peak < 40 || !tip) return '';
    let impact = '';
    for (let ii = 0; ii < 4; ii++) {
      const ang = (ii / 4) * PI * 2 + PI / 4;
      const r0 = 14 * k, r1 = (30 + 8 * fade) * k;
      const x0 = tip.x + Math.cos(ang) * r0, y0 = tip.y + Math.sin(ang) * r0;
      const x1 = tip.x + Math.cos(ang) * r1, y1 = tip.y + Math.sin(ang) * r1;
      const color = ii % 2 ? '#f5b324' : '#263d4a';
      impact += `<line x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}" stroke="${color}" stroke-width="${fmt(4 * k)}" stroke-linecap="round" opacity="${fmt(0.85 * fade)}"/>`;
    }
    return impact;
  }
  function blendKeysAt(id, segIndex, w, boostMood) {
    const keys = kp.KEYFRAMES[id].keys;
    const A = keys[segIndex], B = keys[segIndex + 1];
    if (w <= 0) {
      const key0 = rawKey(A);
      if (boostMood) key0.pose = { ...key0.pose, face: { ...key0.pose.face, mood: Math.max(key0.pose.face.mood, 1) } };
      return key0;
    }
    if (w >= 1) {
      const key1 = rawKey(B);
      if (boostMood) key1.pose = { ...key1.pose, face: { ...key1.pose.face, mood: Math.max(key1.pose.face.mood, 1) } };
      return key1;
    }
    const na = normalizeKey(id, segIndex), nb = normalizeKey(id, segIndex + 1);
    const friend = na.friend && nb.friend
      ? blendPose(na.friend, nb.friend, w, constraintSplit(na.friend.yaw, nb.friend.yaw), `${id}:${segIndex}:friend`)
      : (A.friend || B.friend || null);
    const pose = blendPose(na.pose, nb.pose, w, constraintSplit(na.pose.yaw, nb.pose.yaw), `${id}:${segIndex}:hero`);
    if (boostMood) pose.face = { ...pose.face, mood: Math.max(pose.face.mood, 1) };
    return {
      id: `${A.id}-${B.id}`,
      pose,
      friend,
      props: blendDeep(A.props || {}, B.props || {}, w),
      fx: blendFx(A.fx, B.fx, w)
    };
  }
  function sampleBeatHero(id, beatInBar, opts) {
    const halfScale = dur => (dur < 0.75 ? 0.6 : 1);
    const options = opts || {};
    const keys = kp.KEYFRAMES[id].keys;
    const lastIdx = keys.length - 1;
    const sched = beatSchedule(id);
    const b = clamp(Number.isFinite(beatInBar) ? beatInBar : 0, 0, 4);
    if (b <= 0) return { key: rawKey(keys[0]), smear: '', impact: '', heroTransform: '' };
    if (b >= 4) return { key: sampleSegment(id, lastIdx, 1, true), smear: '', impact: '', heroTransform: '' };
    let i = 0;
    for (let j = 0; j < sched.length; j++) { if (sched[j] <= b) i = j; }
    const t0 = sched[i];
    const t1 = i + 1 < sched.length ? sched[i + 1] : 4;
    const u = clamp((b - t0) / (t1 - t0));
    // repeat Q-bounce beat (3.0 -> 4.0)
    if (i === sched.length - 1) {
      const cur = sampleSegment(id, lastIdx, 1, true);
      const heroTransform = options.squash === false ? '' : squashStretchTransform(cur.pose, u, 'repeat', 1);
      const impact = options.squash === false ? '' : buildBouncePop(cur.pose, u);
      return { key: cur, smear: '', impact, heroTransform };
    }
    // hold beat on final keyframe (2.0 -> 3.0)
    if (i === lastIdx) {
      const cur = sampleSegment(id, lastIdx, 1, true);
      const prevAmp = hipBounceAmp(keys[lastIdx - 1].pose, keys[lastIdx].pose) * halfScale(sched[lastIdx] - sched[lastIdx - 1]);
      let heroTransform = '', impact = '';
      if (u < 0.45 && options.squash !== false) {
        const p2 = u / 0.45;
        const osc = Math.exp(-4.8 * p2) * Math.sin(p2 * PI * 3);
        heroTransform = pivotScaleTransform(cur.pose, 1 + 0.26 * prevAmp * osc, 1 - 0.26 * prevAmp * osc);
      }
      if (u <= 0.16 && options.smear !== false) impact = buildImpactSpark(keys[lastIdx - 1].pose, keys[lastIdx].pose, u);
      return { key: cur, smear: '', impact, heroTransform };
    }
    const sScale = options.smearScale === undefined ? 1 : options.smearScale;
    // post-beat hold & settle
    if (u < 0.65) {
      const cur = rawKey(keys[i]);
      if (i > 0 || b > 0.05) cur.pose = { ...cur.pose, face: { ...cur.pose.face, mood: Math.max(cur.pose.face.mood, 1) } };
      let heroTransform = '', impact = '';
      if (i > 0) {
        const amp = hipBounceAmp(keys[i - 1].pose, keys[i].pose) * halfScale(sched[i] - sched[i - 1]);
        if (u < 0.45 && options.squash !== false) {
          const p2 = u / 0.45;
          const osc = Math.exp(-4.8 * p2) * Math.sin(p2 * PI * 3);
          heroTransform = pivotScaleTransform(cur.pose, 1 + 0.26 * amp * osc, 1 - 0.26 * amp * osc);
        }
        if (u <= 0.16 && options.smear !== false) impact = buildImpactSpark(keys[i - 1].pose, keys[i].pose, u);
      }
      return { key: cur, smear: '', impact, heroTransform };
    }
    // pre-beat whip & smear
    const q = (u - 0.65) / 0.35;
    const segAmp = hipBounceAmp(keys[i].pose, keys[i + 1].pose) * halfScale(t1 - t0);
    if (q < 0.22) {
      const cur = rawKey(keys[i]);
      cur.pose = { ...cur.pose, face: { ...cur.pose.face, mood: Math.max(cur.pose.face.mood, 1) } };
      const c = 0.09 * segAmp * Math.sin((q / 0.22) * PI / 2);
      const heroTransform = options.squash === false ? '' : pivotScaleTransform(cur.pose, 1 + c, 1 - c);
      return { key: cur, smear: '', impact: '', heroTransform };
    }
    const wRaw = (q - 0.22) / 0.78;
    const whip = t => {
      const x = clamp(t);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
    };
    const w = whip(wRaw);
    const cur = blendKeysAt(id, i, w, true);
    const prev1 = blendKeysAt(id, i, whip(wRaw - 0.18), true);
    const prev2 = blendKeysAt(id, i, whip(wRaw - 0.36), true);
    const built = options.smear === false ? { smear: '', impact: '' } : buildSmear(cur.pose, prev1.pose, prev2.pose, 0.35, null, options.skin || null, sScale);
    let heroTransform = '';
    if (options.squash !== false) {
      const bell = Math.sin(wRaw * PI);
      heroTransform = pivotScaleTransform(cur.pose, 1 - 0.12 * segAmp * bell, 1 + 0.14 * segAmp * bell);
    }
    return { key: cur, smear: built.smear, impact: built.impact, heroTransform };
  }
  function sampleSnappyHeroLegacy(id, progress, opts) {
    const options = opts || {};
    const keys = snappyKeys(id);
    const time = clamp(Number.isFinite(progress) ? progress : 0);
    const segCount = keys.length - 1;
    const segFloat = time * segCount;
    const segIndex = Math.min(segCount - 1, Math.floor(segFloat));
    const u = time >= 1 ? 1 : (segFloat - segIndex);
    const isRepeatSeg = segIndex === segCount - 1;
    if (time <= 0 || time >= 1) {
      return { key: sampleSegment(id, segIndex, u, time > 0.04), smear: '', impact: '', heroTransform: '' };
    }
    if (isRepeatSeg) {
      const cur = sampleSegment(id, segIndex, u, true);
      const heroTransform = options.squash === false ? '' : squashStretchTransform(cur.pose, u, 'repeat', 1);
      const impact = options.squash === false ? '' : buildBouncePop(cur.pose, u);
      return { key: cur, smear: '', impact, heroTransform };
    }
    const sScale = options.smearScale === undefined ? 1 : options.smearScale;
    const cur = sampleSegment(id, segIndex, u, time > 0.04);
    const prev1 = sampleSegment(id, segIndex, Math.max(0, u - 0.085 * sScale), true);
    const prev2 = sampleSegment(id, segIndex, Math.max(0, u - 0.17 * sScale), true);
    let impactPoses = null;
    if (u >= 0.54 && u <= 0.69) {
      impactPoses = {
        a: sampleSegment(id, segIndex, 0.30, true).pose,
        b: sampleSegment(id, segIndex, 0.55, true).pose
      };
    }
    const built = options.smear === false ? { smear: '', impact: '' } : buildSmear(cur.pose, prev1.pose, prev2.pose, u, impactPoses, options.skin || null, sScale);
    const segAmp = hipBounceAmp(keys[segIndex].pose, keys[segIndex + 1].pose);
    const heroTransform = options.squash === false ? '' : squashStretchTransform(cur.pose, u, 'normal', segAmp);
    return { key: cur, smear: built.smear, impact: built.impact, heroTransform };
  }
  function sampleSnappyHero(id, progress, opts) {
    return sampleBeatHero(id, clamp(Number.isFinite(progress) ? progress : 0) * 4, opts);
  }
  function sampleTransition(fromPose, toPose, progress, skin, smearScale) {
    const p = clamp(Number.isFinite(progress) ? progress : 0);
    const sScale = smearScale === undefined ? 1 : smearScale;
    const na = normalizePose(fromPose), nb = normalizePose(toPose);
    const wc = constraintSplit(na.yaw, nb.yaw);
    const whip = t => {
      const q = clamp(t);
      return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 4) / 2;
    };
    const poseAt = t => {
      const w = whip(t);
      if (w <= 0) return fromPose;
      if (w >= 1) return toPose;
      const blended = blendPose(na, nb, w, wc, 'trans');
      blended.face = { ...blended.face, mood: 1 };
      return blended;
    };
    const curPose = poseAt(p);
    const prev1 = poseAt(Math.max(0, p - 0.13 * sScale));
    const prev2 = poseAt(Math.max(0, p - 0.26 * sScale));
    const uMap = 0.16 + p * 0.42;
    const built = buildSmear(curPose, prev1, prev2, uMap, null, skin || null, sScale);
    const sk = rig.skeleton(curPose);
    const px = sk.hip.x, py = Math.min(rig.GROUND + 8, Math.max(sk.leftFoot.y, sk.rightFoot.y) + 8);
    const amp = hipBounceAmp(fromPose, toPose);
    const bell = Math.sin(p * PI);
    const sx = p < 0.72 ? 1 - 0.14 * amp * bell : 1 + 0.16 * amp * Math.sin((p - 0.72) / 0.28 * PI);
    const sy = p < 0.72 ? 1 + 0.16 * amp * bell : 1 - 0.15 * amp * Math.sin((p - 0.72) / 0.28 * PI);
    const heroTransform = Math.abs(sx - 1) < 0.004 && Math.abs(sy - 1) < 0.004 ? ''
      : `translate(${n(px)} ${n(py)}) scale(${n(sx)} ${n(sy)}) translate(${n(-px)} ${n(-py)})`;
    return { pose: curPose, smear: built.smear, impact: built.impact, heroTransform };
  }
  const api = { TIMING, LIMB_TARGETS, SAMPLES, clamp, lerp, shortAngle, yawLerp, worldAngle, normalizePose, normalizeKey, blendDeep, constraintSplit, blendLimb, blendBase, blendPose, blendFx, rawKey, sampleAction, successTime, lastKeyTime, cloudKeyframes, sampleCloudStep, snappyKeys, snappyDuration, beatSchedule, snappyWeight, sampleSegment, HIP_FULL_DISP, hipBounceAmp, squashStretchTransform, buildBouncePop, buildSmear, pivotScaleTransform, buildImpactSpark, blendKeysAt, sampleBeatHero, sampleSnappyHeroLegacy, sampleSnappyHero, sampleTransition };
  if (isNode) module.exports = api;
  else {
    const repo = root.ActionRepo = root.ActionRepo || {};
    repo.sample = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
