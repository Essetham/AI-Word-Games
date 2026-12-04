(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('./rig.js') : root.L0VerbGame.rig;
  const kp = isNode ? require('./keyposes.js') : root.L0VerbGame.keyposes;
  const scenes = isNode ? require('./scenes.js') : root.L0VerbGame.scenes;
  const easing = isNode ? require('./tween.js').easing : root.L0VerbGame.easing;
  const TIMING = { cloudLoopMs: 3200, cloudFadeIn: 0.08, cloudFadeOut: 0.14, successMs: 2400, minSuccessMs: 1200, cloudOutMs: 400, reducedMs: 200, cloudStepMs: 420, snappyBeatMs: 460, snapMs: 200 };
  function getAnimals() {
    if (isNode) { try { return require('./animals.js'); } catch (_) { return null; } }
    return root.L0VerbGame && root.L0VerbGame.animals ? root.L0VerbGame.animals : null;
  }
  function resolveSkin(o) {
    if (o && o.smearSkin) return o.smearSkin;
    const anim = getAnimals();
    if (o && o.heroSkin && anim) return anim.smearSkin(o.heroSkin);
    return null;
  }
  function charIdOf(o) {
    return (o && (o.charId || o.heroSkin)) || 'hero';
  }
  function friendDrawerOf(anim, charId) {
    return (anim && charId && charId !== 'hero') ? (pp, part) => anim.drawFriend(pp, charId, part) : undefined;
  }
  function quiltThemeOf(charId) {
    const T = {
      hero: { fill: '#8ec5e8', stitch: '#6ea9d1', motif: 'stars' },
      panda: { fill: '#7bc683', stitch: '#569c60', motif: 'bamboo' },
      bunny: { fill: '#f9b5c4', stitch: '#e08a9e', motif: 'carrots' },
      fox: { fill: '#f29b5a', stitch: '#d47838', motif: 'leaves' },
      shiba: { fill: '#f7d06b', stitch: '#d9ad42', motif: 'paws' },
      frog: { fill: '#6ac4a8', stitch: '#499e85', motif: 'lilypads' },
      sentai: { fill: '#e05a52', stitch: '#b83c34', motif: 'stars' }
    };
    return T[charId] || T.hero;
  }
  function quiltMotif(motif, sx, sy, k, col) {
    if (motif === 'bamboo') {
      return `<g transform="translate(${n(sx)} ${n(sy)}) scale(${n(k)})" opacity="0.9">` +
        `<path d="M0 8 V-6" fill="none" stroke="#3e7d46" stroke-width="2.4" stroke-linecap="round"/>` +
        `<ellipse cx="-5" cy="-4" rx="5.5" ry="2.6" fill="#569c60" transform="rotate(-32 -5 -4)"/>` +
        `<ellipse cx="5" cy="-7" rx="5.5" ry="2.6" fill="#6fb37a" transform="rotate(28 5 -7)"/>` +
        `</g>`;
    }
    if (motif === 'carrots') {
      return `<g transform="translate(${n(sx)} ${n(sy)}) scale(${n(k)})" opacity="0.9">` +
        `<path d="M-3 -2 Q-6 4 -1 10 Q1 12 3 10 Q7 4 4 -2 Q0 -5 -3 -2Z" fill="#f58231" stroke="#d96a1e" stroke-width="1.2"/>` +
        `<path d="M0 -3 q-2 -5 -5 -6 M1 -3 q2 -5 5 -5" fill="none" stroke="#5db868" stroke-width="2" stroke-linecap="round"/>` +
        `</g>`;
    }
    if (motif === 'leaves') {
      return `<g transform="translate(${n(sx)} ${n(sy)}) scale(${n(k)})" opacity="0.9">` +
        `<ellipse cx="-3" cy="0" rx="6" ry="3.2" fill="#f5b324" transform="rotate(-28 -3 0)"/>` +
        `<ellipse cx="4" cy="3" rx="5" ry="2.6" fill="#d9ad42" transform="rotate(24 4 3)"/>` +
        `<path d="M-8 2 L8 -2" fill="none" stroke="#b8891f" stroke-width="1.4"/>` +
        `</g>`;
    }
    if (motif === 'paws') {
      return `<g transform="translate(${n(sx)} ${n(sy)}) scale(${n(k)})" opacity="0.85">` +
        `<ellipse cx="0" cy="3" rx="4.6" ry="3.6" fill="#a9703f"/>` +
        `<circle cx="-4.5" cy="-2.5" r="1.8" fill="#a9703f"/><circle cx="0" cy="-4" r="1.8" fill="#a9703f"/><circle cx="4.5" cy="-2.5" r="1.8" fill="#a9703f"/>` +
        `</g>`;
    }
    if (motif === 'lilypads') {
      return `<g transform="translate(${n(sx)} ${n(sy)}) scale(${n(k)})" opacity="0.9">` +
        `<path d="M-7 0 A7 7 0 1 1 6 3 L0 0Z" fill="#4a9e55" stroke="#3e7d46" stroke-width="1.2"/>` +
        `<path d="M7 -6 q-3 -1 -4 -5 q3 0 4 2 q1 -3 3 -4 q2 2 1 4 q2 -1 3 1 q-2 4 -7 2Z" fill="#ff8fab"/>` +
        `</g>`;
    }
    const r = 5.5;
    return `<path d="M${n(sx)} ${n(sy - r * k)} L${n(sx + r * k * 0.28)} ${n(sy - r * k * 0.28)} L${n(sx + r * k)} ${n(sy)} L${n(sx + r * k * 0.28)} ${n(sy + r * k * 0.28)} L${n(sx)} ${n(sy + r * k)} L${n(sx - r * k * 0.28)} ${n(sy + r * k * 0.28)} L${n(sx - r * k)} ${n(sy)} L${n(sx - r * k * 0.28)} ${n(sy - r * k * 0.28)}Z" fill="${col || '#fff6e8'}" opacity="0.9"/>`;
  }
  function buildQuiltDecor(qx, yNeck, qw, qh, k, charId) {
    const t = quiltThemeOf(charId);
    const st = [];
    for (let i = 1; i <= 3; i++) {
      const sx = qx + (qw * i) / 4;
      st.push(`<line x1="${n(sx)}" y1="${n(yNeck + 30 * k)}" x2="${n(sx)}" y2="${n(yNeck + qh - 14 * k)}" stroke="${t.stitch}" stroke-width="${n(2.4 * k)}" stroke-dasharray="${n(7 * k)} ${n(7 * k)}" opacity="0.7"/>`);
    }
    const cols = t.motif === 'stars' ? ['#fff6e8', '#f5b324', '#fff6e8', '#f5b324'] : [null, null, null, null];
    const mk = t.motif === 'stars' ? k * 1.25 : k * 1.85;
    const motifs = [[0.24, 0.30], [0.74, 0.34], [0.30, 0.70], [0.72, 0.72]].map(([fx, fy], i) => {
      const sx = qx + qw * fx, sy = yNeck + qh * fy;
      return quiltMotif(t.motif, sx, sy, mk, cols[i]);
    }).join('');
    return { fill: t.fill, inner: st.join('') + motifs };
  }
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
  function tvWatchPose(phase, x) {
    const ph = ((phase || 0) % 1 + 1) % 1;
    const bob = Math.sin(ph * PI * 2);
    const pump = Math.sin(ph * PI * 4);
    return rig.pose({
      x: x === undefined ? 480 : x, y: 500 + bob * 6, scale: 1, yaw: 180, lean: -4 + bob * 3, rotation: 0, ground: true,
      head: { tilt: bob * 4, yaw: 0 },
      arms: {
        left: rig.arm(136 - pump * 16, 28 + pump * 12, 'fist'),
        right: rig.arm(-136 + pump * 16, -28 - pump * 12, 'fist')
      },
      legs: {
        left: rig.leg(10 + bob * 3, -8 - bob * 4),
        right: rig.leg(-10 - bob * 3, 8 + bob * 4)
      },
      face: { mood: 1, eyes: 'wide', mouth: 'open' }
    });
  }
  function mangaSitPose(phase, sitX, groundY = 678, scale = 1, yaw = 38) {
    const ph = ((phase || 0) % 1 + 1) % 1;
    const bob = Math.sin(ph * PI * 2);
    const fidget = Math.sin(ph * PI * 4);
    const flip = yaw < 0 ? -1 : 1;
    return rig.pose({
      x: sitX === undefined ? 130 : sitX, y: groundY - 102 * scale + bob * 2 * scale, scale, yaw, lean: 6 + bob * 2, rotation: 0, ground: false,
      head: { tilt: 9 + bob * 3, yaw: 0 },
      arms: {
        left: rig.arm(58 + fidget * 3, 105, 'hold'),
        right: rig.arm(-58 - fidget * 3, -105, 'hold')
      },
      legs: {
        left: rig.leg(flip * 76, flip * -72),
        right: rig.leg(flip * 68, flip * -66)
      },
      face: { mood: 0, eyes: 'squint', mouth: 'o' }
    });
  }
  function drawDirectorChair(chairX, groundY = 678, scale = 1) {
    const ink = '#263d4a';
    let g = `<g transform="translate(${n(chairX)} ${n(groundY)}) scale(${n(scale)}) translate(0 -678)">`;
    g += `<ellipse cx="0" cy="680" rx="58" ry="9" fill="#7a6844" opacity="0.45"/>`;
    // wooden X-legs
    g += `<line x1="-30" y1="678" x2="24" y2="566" stroke="#a86c40" stroke-width="11" stroke-linecap="round"/>` +
      `<line x1="30" y1="678" x2="-24" y2="566" stroke="#a86c40" stroke-width="11" stroke-linecap="round"/>` +
      `<circle cx="0" cy="622" r="5" fill="#7a4c28" stroke="${ink}" stroke-width="2.5"/>`;
    // backrest posts
    g += `<line x1="-34" y1="566" x2="-38" y2="458" stroke="#a86c40" stroke-width="9" stroke-linecap="round"/>` +
      `<line x1="34" y1="566" x2="38" y2="458" stroke="#a86c40" stroke-width="9" stroke-linecap="round"/>`;
    // canvas seat with coral stripe
    g += `<rect x="-42" y="556" width="84" height="24" rx="7" fill="#263d4a" stroke="${ink}" stroke-width="3.5"/>` +
      `<rect x="-42" y="565" width="84" height="6" fill="#ef6247"/>`;
    // canvas backrest with coral stripe
    g += `<rect x="-44" y="452" width="88" height="42" rx="8" fill="#263d4a" stroke="${ink}" stroke-width="3.5"/>` +
      `<rect x="-44" y="468" width="88" height="8" fill="#ef6247"/>`;
    return g + '</g>';
  }
  const ARTIST_HAND_PNG = 'data:image/png;base64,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';
  const ARTIST_HAND_W = 152, ARTIST_HAND_H = 101, ARTIST_HAND_TIP = { x: 2, y: 97 };
  function drawArtistHand(tipX, tipY, scale = 1, rotDeg = 0, opacity = 1) {
    return `<g transform="translate(${n(tipX)} ${n(tipY)}) rotate(${n(rotDeg)}) scale(${n(scale)})"${opacity < 1 ? ` opacity="${n(opacity)}"` : ''}><image href="${ARTIST_HAND_PNG}" x="${n(-ARTIST_HAND_TIP.x)}" y="${n(-ARTIST_HAND_TIP.y)}" width="${ARTIST_HAND_W}" height="${ARTIST_HAND_H}"/></g>`;
  }
  function mangaStrokeState(pnl, uPanel) {
    const rest = { x: pnl.x + pnl.w - 30, y: pnl.y + pnl.h - 22 };
    const strokes = [
      { a: 0.02, b: 0.24, x1: pnl.x + 88, y1: pnl.y + 108, x2: pnl.x + 324, y2: pnl.y + 168 },
      { a: 0.26, b: 0.48, x1: pnl.x + 84, y1: pnl.y + 215, x2: pnl.x + 336, y2: pnl.y + 286 }
    ];
    const whip = t => 1 - Math.pow(1 - clamp(t), 4);
    const onStroke = (st, t) => ({ x: st.x1 + (st.x2 - st.x1) * whip(t), y: st.y1 + (st.y2 - st.y1) * whip(t) });
    for (let si = 0; si < strokes.length; si++) {
      const st = strokes[si];
      if (uPanel >= st.a && uPanel < st.b) {
        const w0 = (uPanel - st.a) / (st.b - st.a);
        return { strokeIndex: si, stroke: st, w0, whip, onStroke, tip: onStroke(st, w0), rest };
      }
    }
    return { strokeIndex: -1, stroke: null, w0: 0, whip, onStroke, tip: rest, rest };
  }
  function mangaRevealContent(pnl, uPanel, st) {
    if (uPanel >= 0.48) return null;
    if (uPanel < 0.02) return '';
    const yTop = pnl.y, bandBot = pnl.y + pnl.h * 0.54, bandTop2 = pnl.y + pnl.h * 0.52, yBot = pnl.y + pnl.h;
    let content = '';
    if (uPanel >= 0.24) {
      content += `<rect x="${n(pnl.x)}" y="${n(yTop)}" width="${n(pnl.w)}" height="${n(bandBot - yTop)}"/>`;
    } else if (st.strokeIndex === 0) {
      content += `<polygon points="${n(pnl.x)},${n(yTop)} ${n(st.tip.x + 26)},${n(yTop)} ${n(st.tip.x + 10)},${n(bandBot)} ${n(pnl.x)},${n(bandBot)}"/>`;
    }
    if (st.strokeIndex === 1) {
      content += `<polygon points="${n(pnl.x)},${n(bandTop2)} ${n(st.tip.x + 28)},${n(bandTop2)} ${n(st.tip.x + 12)},${n(yBot)} ${n(pnl.x)},${n(yBot)}"/>`;
    }
    return content;
  }
  function buildArtistHandStroke(pnl, uPanel) {
    const st = mangaStrokeState(pnl, uPanel);
    let out = '';
    if (st.stroke) {
      const tip = st.tip, stroke = st.stroke, w0 = st.w0;
      if (w0 > 0.04 && w0 < 0.94) {
        const p1 = st.onStroke(stroke, Math.max(0, w0 - 0.07));
        const p2 = st.onStroke(stroke, Math.max(0, w0 - 0.15));
        if (p2.x !== tip.x || p2.y !== tip.y) {
          // translucent trailing PNG hand ghosts
          out += drawArtistHand(p2.x, p2.y, 0.9, -8 + (w0 - 0.15) * 18, 0.16);
          out += drawArtistHand(p1.x, p1.y, 0.9, -9 + (w0 - 0.07) * 18, 0.34);
          // crisp motion arc lines trailing pen tip & wrist
          const mx = (p2.x + tip.x) / 2, my = (p2.y + tip.y) / 2;
          out += `<path d="M${n(p2.x - 6)} ${n(p2.y + 12)} Q${n(mx - 10)} ${n(my + 20)} ${n(tip.x - 4)} ${n(tip.y + 10)}" stroke="#263d4a" stroke-width="2.6" fill="none" opacity="0.8" stroke-linecap="round"/>` +
            `<path d="M${n(p2.x + 2)} ${n(p2.y + 20)} Q${n(mx - 2)} ${n(my + 28)} ${n(tip.x + 4)} ${n(tip.y + 18)}" stroke="#fff6e0" stroke-width="2" fill="none" opacity="0.9" stroke-linecap="round"/>` +
            `<path d="M${n(p1.x + 30)} ${n(p1.y - 40)} Q${n((p1.x + tip.x) / 2 + 18)} ${n((p1.y + tip.y) / 2 - 44)} ${n(tip.x + 34)} ${n(tip.y - 38)}" stroke="#263d4a" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>`;
        }
      }
      // subtle squash/stretch along stroke direction
      const ang = Math.atan2(stroke.y2 - stroke.y1, stroke.x2 - stroke.x1) * 180 / PI;
      const stretch = 1 + Math.sin(clamp(w0) * PI) * 0.12;
      out += `<g transform="translate(${n(tip.x)} ${n(tip.y)}) rotate(${n(ang)}) scale(${n(stretch)} ${n(2 - stretch)}) rotate(${n(-ang)}) translate(${n(-tip.x)} ${n(-tip.y)})">` +
        drawArtistHand(tip.x, tip.y, 0.9, -10 + w0 * 18) + `</g>`;
      // graphite sketch scratch ticks + ink sparkles right at the nib
      const seed = Math.sin(w0 * 40) * 3;
      out += `<line x1="${n(tip.x - 2)}" y1="${n(tip.y + 2)}" x2="${n(tip.x - 8 - seed)}" y2="${n(tip.y + 7)}" stroke="#263d4a" stroke-width="1.6" opacity="0.7" stroke-linecap="round"/>` +
        `<line x1="${n(tip.x + 1)}" y1="${n(tip.y - 1)}" x2="${n(tip.x + 6)}" y2="${n(tip.y + 5 + seed)}" stroke="#263d4a" stroke-width="1.4" opacity="0.55" stroke-linecap="round"/>` +
        `<line x1="${n(tip.x - 1)}" y1="${n(tip.y + 1)}" x2="${n(tip.x - 4)}" y2="${n(tip.y + 10 - seed)}" stroke="#263d4a" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>` +
        `<path d="M${n(tip.x)} ${n(tip.y - 7)} L${n(tip.x)} ${n(tip.y + 3)} M${n(tip.x - 5)} ${n(tip.y - 2)} L${n(tip.x + 5)} ${n(tip.y - 2)}" stroke="#fff6e0" stroke-width="1.8" opacity="0.9" stroke-linecap="round"/>`;
    } else {
      out += drawArtistHand(st.tip.x, st.tip.y, 0.9, -6);
    }
    // finished sparkle pop right after the drawing completes
    if (uPanel >= 0.48 && uPanel < 0.58) {
      const sx = pnl.x + pnl.w - 54, sy = pnl.y + 52;
      const pp = (uPanel - 0.48) / 0.10;
      const rr = 4 + Math.sin(pp * PI) * 9;
      const star = (cx2, cy2, r2, fill, sw) => `<polygon points="${n(cx2)},${n(cy2 - r2)} ${n(cx2 + r2 * 0.26)},${n(cy2 - r2 * 0.26)} ${n(cx2 + r2)},${n(cy2)} ${n(cx2 + r2 * 0.26)},${n(cy2 + r2 * 0.26)} ${n(cx2)},${n(cy2 + r2)} ${n(cx2 - r2 * 0.26)},${n(cy2 + r2 * 0.26)} ${n(cx2 - r2)},${n(cy2)} ${n(cx2 - r2 * 0.26)},${n(cy2 - r2 * 0.26)}" fill="${fill}" stroke="#263d4a" stroke-width="${sw}" stroke-linejoin="round"/>`;
      out += star(sx, sy, rr, '#f5b324', 2.2) + star(sx + 20, sy - 18, rr * 0.45, '#fff6e0', 1.6);
    }
    return out;
  }
  function startsAtK0(mode, id) {
    return id === 'wake-up' || (mode === 'manga' && (id === 'sit' || id === 'stand'));
  }
  function mangaStageSpec(id, cx) {
    if (id === 'wake-up') return { wait: 'sleep-k0', chair: null, hideDoor: false, directorChair: false };
    if (id === 'sit' || id === 'stand') return { wait: 'k0', chair: null, hideDoor: false, directorChair: true };
    if (id === 'come') return { wait: 'chair', chair: { x: 848, y: 560, scale: 0.5, yaw: -38 }, hideDoor: true, directorChair: false };
    if (id === 'go') return { wait: 'chair', chair: { x: cx, y: 678, scale: 1, yaw: 38 }, hideDoor: false, directorChair: false };
    return { wait: 'chair', chair: { x: cx - 455, y: 678, scale: 1, yaw: 38 }, hideDoor: false, directorChair: false };
  }
  const TV_WATCH_X = {
    'wake-up': 805, sleep: 790, watch: 605, sit: 370, stand: 370,
    wash: 390, play: 385, ride: 275, roll: 405, swim: 400,
    dig: 365, clean: 395, kick: 430, start: 430,
    open: 460, close: 460, welcome: 775,
    give: 430, help: 430, thank: 430, hug: 430, go: 500, come: 460,
    walk: 480, run: 480, jump: 480
  };
  function tvWatchX(id) { return id in TV_WATCH_X ? TV_WATCH_X[id] : 430; }
  function tvStagedProps(id, k0, snapT) {
    const base = { ...(k0.props || {}) };
    const k0Sk = rig.skeleton(k0.pose);
    const w = snapT <= 0 ? 0 : snapT >= 1 ? 1 : (snapT < 0.5 ? 4 * snapT * snapT * snapT : 1 - Math.pow(-2 * snapT + 2, 4) / 2);
    const lerpPt = (a, b) => ({ x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w) });
    switch (id) {
      case 'eat': {
        const midK0 = { x: (k0Sk.leftHand.x + k0Sk.rightHand.x) / 2, y: (k0Sk.leftHand.y + k0Sk.rightHand.y) / 2 };
        base.at = { ...lerpPt({ x: 600, y: 638 }, midK0), plate: w < 0.25 };
        break;
      }
      case 'drink':
        base.cupAt = lerpPt({ x: 600, y: 644 }, k0Sk.rightHand);
        break;
      case 'sing':
        base.micAt = { ...lerpPt({ x: 605, y: 626 }, k0Sk.rightHand), a: lerp(0, -10, w), stand: w < 0.25 };
        break;
      case 'draw':
        base.pencilAt = lerpPt({ x: 695, y: 472 }, k0Sk.rightHand);
        break;
      case 'cut':
        base.paperAt = lerpPt({ x: 515, y: 576 }, k0Sk.rightHand);
        base.scissorsAt = lerpPt({ x: 695, y: 648 }, k0Sk.leftHand);
        if (w < 0.5) base.scissors = 'open';
        break;
      case 'find':
        base.magAt = { ...lerpPt({ x: 575, y: 632 }, k0Sk.rightHand), a: lerp(45, 25, w) };
        break;
      case 'give':
        base.giftAt = lerpPt({ x: 320, y: 642 }, { x: k0Sk.hip.x - 36, y: k0Sk.hip.y - 10 });
        break;
      case 'kiss':
        if (base.bear) base.bear = { ...base.bear, ...lerpPt({ x: 595, y: 634 }, base.bear) };
        break;
      case 'go':
        if (base.backpack) base.packAt = lerpPt({ x: 355, y: 646 }, { x: k0Sk.shoulder.x + 30, y: k0Sk.shoulder.y + 40 });
        break;
      case 'lose':
        if (base.backpack) base.packAt = lerpPt({ x: 585, y: 646 }, { x: k0Sk.shoulder.x - 30, y: k0Sk.shoulder.y + 40 });
        if (base.key === 'hand') base.keyAt = { ...lerpPt({ x: 655, y: 656 }, k0Sk.rightHand), a: lerp(75, -30, w) };
        break;
      case 'swim':
        if (base.goggles) base.gogglesAt = lerpPt({ x: 482, y: 664 }, { x: k0Sk.head.x - 10, y: k0Sk.head.y - 14 });
        break;
      case 'wash':
        if (w < 0.5) base.dirt = false;
        break;
      default:
        break;
    }
    return base;
  }
  function buildTvFrame(clipId, screenContent) {
    const tv = `<g>` +
      `<line x1="440" y1="28" x2="386" y2="8" stroke="#263d4a" stroke-width="6" stroke-linecap="round"/>` +
      `<line x1="520" y1="28" x2="574" y2="8" stroke="#263d4a" stroke-width="6" stroke-linecap="round"/>` +
      `<circle cx="386" cy="8" r="8" fill="#f5b324" stroke="#263d4a" stroke-width="3.5"/>` +
      `<circle cx="574" cy="8" r="8" fill="#f5b324" stroke="#263d4a" stroke-width="3.5"/>` +
      `<rect x="58" y="24" width="844" height="422" rx="34" fill="#ef6247" stroke="#263d4a" stroke-width="7"/>` +
      `<rect x="76" y="40" width="808" height="390" rx="24" fill="#d94e34" opacity="0.35"/>` +
      `<rect x="84" y="46" width="726" height="378" rx="22" fill="#fffdf6" stroke="#263d4a" stroke-width="6"/>` +
      `<defs><clipPath id="${clipId}"><rect x="88" y="50" width="718" height="370" rx="18"/></clipPath></defs>` +
      `<g clip-path="url(#${clipId})">${screenContent}</g>` +
      `<circle cx="854" cy="116" r="22" fill="#fff6e8" stroke="#263d4a" stroke-width="4.5"/>` +
      `<line x1="854" y1="116" x2="866" y2="104" stroke="#263d4a" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="854" cy="178" r="19" fill="#f5b324" stroke="#263d4a" stroke-width="4.5"/>` +
      `<line x1="854" y1="178" x2="844" y2="170" stroke="#263d4a" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="854" cy="232" r="7" fill="#ff3b30" stroke="#263d4a" stroke-width="3"/>` +
      `<line x1="834" y1="274" x2="874" y2="274" stroke="#263d4a" stroke-width="5" stroke-linecap="round"/>` +
      `<line x1="834" y1="292" x2="874" y2="292" stroke="#263d4a" stroke-width="5" stroke-linecap="round"/>` +
      `<line x1="834" y1="310" x2="874" y2="310" stroke="#263d4a" stroke-width="5" stroke-linecap="round"/>` +
      `<line x1="834" y1="328" x2="874" y2="328" stroke="#263d4a" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="190" y="444" width="44" height="16" rx="7" fill="#263d4a"/>` +
      `<rect x="726" y="444" width="44" height="16" rx="7" fill="#263d4a"/>` +
      `</g>`;
    return tv;
  }
  function buildSweat(pose, phase, isChibi) {
    const sk = rig.skeleton(pose), k = pose.scale;
    const headC = isChibi
      ? { x: sk.head.x + (sk.shoulder.x - sk.head.x) * 0.22, y: sk.head.y + (sk.shoulder.y - sk.head.y) * 0.22 }
      : sk.head;
    const rHead = (isChibi ? 52 : 28) * k;
    const drops = [
      { side: -1, off: 0.0, vx: 44, vy: -34, sc: 1.0 },
      { side: 1, off: 0.2, vx: 46, vy: -38, sc: 1.05 },
      { side: -1, off: 0.45, vx: 56, vy: -22, sc: 0.85 },
      { side: 1, off: 0.68, vx: 54, vy: -24, sc: 0.9 },
      { side: -1, off: 0.82, vx: 38, vy: -44, sc: 0.78 }
    ];
    let out = '';
    for (const d of drops) {
      const p = (((phase || 0) + d.off) % 1 + 1) % 1;
      const sx = headC.x + d.side * (rHead * 0.85 + d.vx * p * k);
      const sy = headC.y - rHead * 0.35 + (d.vy * p + 68 * p * p) * k;
      const op = p < 0.12 ? p / 0.12 : p > 0.78 ? (1 - p) / 0.22 : 1;
      const ang = Math.atan2(d.vy + 136 * p, d.side * d.vx) * 180 / PI + 90;
      const sc = d.sc * (0.75 + 0.35 * Math.sin(p * PI)) * k;
      out += `<g transform="translate(${n(sx)} ${n(sy)}) rotate(${n(ang)}) scale(${n(sc)})" opacity="${n(op)}">` +
        `<path d="M0 -11 C5 -4 8 2 7 7 C6 11 -6 11 -7 7 C-8 2 -5 -4 0 -11Z" fill="#5cc8ff" stroke="#263d4a" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<circle cx="-2" cy="3" r="2" fill="#fff"/>` +
        `</g>`;
    }
    return out;
  }
  function sleepPose(pose) {
    return { ...pose, blink: 1, face: { ...pose.face, eyes: 'closed', mood: 1, mouth: 'o' } };
  }
  function buildQuilt(pose, opacity, isChibi, charId) {
    const sk = rig.skeleton(pose), k = pose.scale;
    const dx = sk.head.x - sk.hip.x, dy = sk.head.y - sk.hip.y;
    const spineLen = Math.hypot(dx, dy) || 1;
    const theta = Math.atan2(dx, -dy), deg = theta * 180 / Math.PI;
    const cosT = Math.cos(-theta), sinT = Math.sin(-theta);
    const toLocal = pt => {
      const rx = pt.x - sk.hip.x, ry = pt.y - sk.hip.y;
      return { x: rx * cosT - ry * sinT, y: rx * sinT + ry * cosT };
    };
    const yNeck = -spineLen + (isChibi ? 46 : 30) * k;
    const names = ['shoulder', 'hip', 'leftShoulder', 'rightShoulder', 'leftElbow', 'rightElbow', 'leftHand', 'rightHand', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot'];
    const padX = (isChibi ? 34 : 24) * k, padY = (isChibi ? 28 : 22) * k;
    let x0 = Infinity, x1 = -Infinity, lyMax = -Infinity;
    for (const nm of names) {
      const q = toLocal(sk[nm]);
      const ly = Math.max(yNeck, q.y);
      x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); lyMax = Math.max(lyMax, ly);
    }
    x0 -= padX; x1 += padX;
    const y1 = Math.max(lyMax, yNeck + 120 * k) + padY;
    const bw = Math.max((isChibi ? 105 : 85) * k, x1 - x0), bh = Math.max(135 * k, y1 - yNeck);
    const S = Math.sqrt(1.5);
    const qw = bw * S, qh = bh * S, cx = (x0 + x1) / 2, qx = cx - qw / 2;
    const decor = buildQuiltDecor(qx, yNeck, qw, qh, k, charId);
    return `<g transform="translate(${n(sk.hip.x)} ${n(sk.hip.y)}) rotate(${n(deg)})" opacity="${n(opacity)}">` +
      `<rect x="${n(qx)}" y="${n(yNeck)}" width="${n(qw)}" height="${n(qh)}" rx="${n(20 * k)}" fill="${decor.fill}" stroke="#263d4a" stroke-width="${n(5 * k)}"/>` +
      decor.inner +
      `<rect x="${n(qx - 3 * k)}" y="${n(yNeck - 2 * k)}" width="${n(qw + 6 * k)}" height="${n(24 * k)}" rx="${n(10 * k)}" fill="#fff6e8" stroke="#263d4a" stroke-width="${n(4.5 * k)}"/>` +
      `</g>`;
  }
  function buildZzz(pose, phase, isChibi) {
    const sk = rig.skeleton(pose), k = pose.scale;
    const dir = sk.facing < -0.2 ? -1 : 1;
    const mx = sk.head.x + dir * (isChibi ? 34 : 22) * k, my = sk.head.y + 6 * k;
    let out = '';
    for (let i = 0; i < 3; i++) {
      const p = (((phase || 0) + i / 3) % 1 + 1) % 1;
      const x = mx + dir * (12 + 52 * p) * k + Math.sin(p * Math.PI * 2) * 7 * k;
      const y = my - (14 + 84 * p) * k;
      const sc = (0.55 + 0.72 * p) * k;
      const op = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1;
      out += `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)})" opacity="${n(op)}">` +
        `<path d="M-7 -8 H7 L-7 8 H7" fill="none" stroke="#fff9ee" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M-7 -8 H7 L-7 8 H7" fill="none" stroke="#263d4a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    return out;
  }
  function renderTvFrame(id, o, prefix) {
    const anim = getAnimals();
    const isChibi = Boolean(o.isChibi);
    const flipX = Boolean(o.flipX);
    const tvState = o.tvState || 'watching';
    const heroSkin = resolveSkin(o) || rig.SKINS.hero;
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const tvStarSkin = anim ? anim.smearSkin('tv-star', charId) : rig.SKINS.hero;
    const drawStar = anim ? (pp, part) => anim.drawTvStar(pp, part, charId) : undefined;
    const tvProgress = o.tvProgress === undefined ? 0 : o.tvProgress;
    const tvSnap = sampleSnappyHero(id, tvProgress, {
      smear: o.smear, squash: o.squash, skin: tvStarSkin
    });
    const tvKey = { ...tvSnap.key, id: `${prefix}-tv` };
    const tvExtra = {
      heroInCloud: true, fitBox: { w: 684, h: 344, cx: 447, cy: 235 },
      smear: tvSnap.smear, heroTransform: tvSnap.heroTransform, impact: tvSnap.impact
    };
    if (drawStar) tvExtra.drawHero = drawStar;
    tvExtra.theme = charId;
    if (drawFriend) tvExtra.drawFriend = drawFriend;
    const screenBody = scenes.cloudBodyOf(id, tvKey, tvExtra);

    let heroKey, smear = '', impact = '', heroTransform = '', bare = false, showGround = false, sweat = '';
    const k0 = kp.KEYFRAMES[id].keys[0];
    const wx = tvWatchX(id);
    if (o.wrongVerb) {
      const am = airMime(o, heroSkin, wx, isChibi);
      heroKey = { id: `${prefix}-wrong`, pose: am.pose, friend: k0.friend || null, props: tvStagedProps(id, k0, 0), fx: [] };
      smear = o.smear === false ? '' : am.smear;
      impact = o.smear === false ? '' : am.impact;
      heroTransform = am.heroTransform;
      sweat = am.sweat;
      bare = false; showGround = false;
    } else if (tvState === 'watching') {
      if (id === 'wake-up') {
        const wp = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'closed' } };
        heroKey = { id: `${prefix}-watch`, pose: wp, friend: k0.friend || null, props: { ...(k0.props || {}) }, fx: [] };
        const skH = rig.skeleton(wp).head;
        sweat = buildZzzAt(skH.x + 18, skH.y - 24, 0.85, (o.watchPhase || 0) * 0.5);
      } else {
        const wp = tvWatchPose(o.watchPhase || 0, wx);
        heroKey = { id: `${prefix}-watch`, pose: wp, friend: k0.friend || null, props: tvStagedProps(id, k0, 0), fx: [] };
      }
      bare = false; showGround = false;
    } else if (tvState === 'snap') {
      const sp = o.snapProgress === undefined ? 0 : o.snapProgress;
      const wp = id === 'wake-up' ? k0.pose : tvWatchPose(o.watchPhase || 0, wx);
      const tr = sampleTransition(wp, k0.pose, sp, heroSkin, 1);
      heroKey = { id: `${prefix}-snap`, pose: tr.pose, friend: k0.friend || null, props: tvStagedProps(id, k0, sp), fx: [] };
      smear = o.smear === false ? '' : tr.smear;
      impact = o.smear === false ? '' : tr.impact;
      heroTransform = o.squash === false ? '' : tr.heroTransform;
      bare = false; showGround = false;
    } else {
      const heroSnap = sampleSnappyHero(id, o.hero === undefined ? 0 : o.hero, {
        smear: o.smear, squash: o.squash, skin: heroSkin
      });
      heroKey = { ...heroSnap.key, id: `${prefix}-hero` };
      smear = heroSnap.smear; impact = heroSnap.impact; heroTransform = heroSnap.heroTransform;
    }
    const headAccessory = anim ? anim.drawHeadband(heroKey.pose, isChibi) : '';
    const heroExtra = { bare, showGround, smear, heroTransform, impact, headAccessory, theme: charId, sweat };
    if (o.drawHero) heroExtra.drawHero = o.drawHero;
    if (drawFriend) heroExtra.drawFriend = drawFriend;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    const screenOut = flipX ? `<g transform="translate(894 0) scale(-1 1)">${screenBody}</g>` : screenBody;
    out += buildTvFrame(`${prefix}-tv-clip`, screenOut);
    const heroG = flipX ? 'translate(259.2 384.1) scale(0.46) translate(960 0) scale(-1 1)' : 'translate(259.2 384.1) scale(0.46)';
    out += `<g transform="${heroG}">${scenes.keyBody(id, heroKey, 'hero', undefined, heroExtra)}</g>`;
    return out + '</svg>';
  }
  function buildStageSpotlights(prefix, stageState) {
    const beams = [
      { cone: '192,38 228,38 305,544 85,544', px: 195, py: 544, rx: 110, ry: 22, side: true },
      { cone: '458,34 502,34 628,688 332,688', px: 480, py: 688, rx: 148, ry: 28, side: false },
      { cone: '732,38 768,38 875,544 655,544', px: 765, py: 544, rx: 110, ry: 22, side: true }
    ];
    const defs =
      `<linearGradient id="${prefix}-sp-beam" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#ffe87a" stop-opacity="0.55"/><stop offset="65%" stop-color="#fff2a8" stop-opacity="0.26"/><stop offset="100%" stop-color="#fff6c4" stop-opacity="0.10"/>` +
      `</linearGradient>` +
      `<linearGradient id="${prefix}-sp-glaze" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#fff5b8" stop-opacity="0.20"/><stop offset="100%" stop-color="#fff5b8" stop-opacity="0.04"/>` +
      `</linearGradient>` +
      `<mask id="${prefix}-sp-dim" maskUnits="userSpaceOnUse" x="-600" y="0" width="2160" height="720"><rect x="-600" y="0" width="2160" height="720" fill="#fff"/>` +
      beams.map(b => `<polygon points="${b.cone}" fill="#1c1c1c"/><ellipse cx="${b.px}" cy="${b.py}" rx="${b.rx}" ry="${b.ry}" fill="#1c1c1c"/>`).join('') +
      `</mask>`;
    const centerOp = stageState === 'synced' ? 1 : 0.94;
    let back = `<rect x="-600" y="0" width="2160" height="720" fill="#1b2b3a" opacity="0.26" mask="url(#${prefix}-sp-dim)"/>`;
    back += beams.map(b => `<polygon points="${b.cone}" fill="url(#${prefix}-sp-beam)" opacity="${b.side ? 0.88 : centerOp}"/>`).join('');
    back += beams.map(b =>
      `<ellipse cx="${b.px}" cy="${b.py}" rx="${b.rx}" ry="${b.ry}" fill="#f5b324" opacity="0.34"/>` +
      `<ellipse cx="${b.px}" cy="${b.py}" rx="${n(b.rx * 0.62)}" ry="${n(b.ry * 0.6)}" fill="#fff6c2" opacity="0.62"/>`
    ).join('');
    let front = beams.map(b => `<polygon points="${b.cone}" fill="url(#${prefix}-sp-glaze)"/>`).join('');
    front += `<line x1="-400" y1="14" x2="1360" y2="14" stroke="#263d4a" stroke-width="6" stroke-linecap="round"/>`;
    const lamps = [[210, 26, -5], [480, 22, 0], [750, 26, 5]];
    front += lamps.map(([lx, ly, ang]) =>
      `<g transform="translate(${lx} ${ly}) rotate(${ang})">` +
      `<line x1="0" y1="-12" x2="0" y2="-2" stroke="#263d4a" stroke-width="4"/>` +
      `<path d="M-13 -2 L13 -2 L9 16 L-9 16Z" fill="#263d4a" stroke="#182430" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M-9 16 L9 16 L7 20 L-7 20Z" fill="#f5b324" stroke="#263d4a" stroke-width="1.6"/>` +
      `<ellipse cx="0" cy="21" rx="7" ry="3.4" fill="#fff7c8" stroke="#f5b324" stroke-width="1.4"/>` +
      `</g>`
    ).join('');
    return { defs, back, front };
  }
  function renderStageFrame(id, o, prefix) {
    const anim = getAnimals();
    const isChibi = Boolean(o.isChibi);
    const flipX = Boolean(o.flipX);
    const stageState = o.stageState || 'stuck';
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    const keys = kp.KEYFRAMES[id].keys;
    let sumX = 0;
    for (const k of keys) sumX += rig.skeleton(k.pose).hip.x;
    const cx = sumX / keys.length;
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const tuxSkin = anim ? anim.smearSkin('tuxedo', charId) : rig.SKINS.hero;
    const drawTux = anim ? (pp, part) => anim.drawTuxedo(pp, part, charId) : undefined;
    const heroSkin = resolveSkin(o) || rig.SKINS.hero;
    const dancerSnap = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: tuxSkin });
    const dancerExtra = { smear: dancerSnap.smear, heroTransform: dancerSnap.heroTransform, impact: dancerSnap.impact, theme: charId };
    if (drawTux) dancerExtra.drawHero = drawTux;
    if (drawFriend) dancerExtra.drawFriend = drawFriend;
    const leftKey = { ...dancerSnap.key, id: `${prefix}-left` };
    const rightKey = { ...dancerSnap.key, id: `${prefix}-right` };

    let centerKey, cExtra;
    if (o.wrongVerb) {
      const am = airMime(o, heroSkin, cx, isChibi);
      centerKey = { ...am.key, id: `${prefix}-center` };
      cExtra = {
        bare: true, showGround: true,
        smear: o.smear === false ? '' : am.smear,
        impact: o.smear === false ? '' : am.impact,
        heroTransform: am.heroTransform,
        sweat: am.sweat
      };
    } else if (stageState === 'stuck') {
      const k0 = rawKey(keys[0]);
      if (id === 'wake-up') {
        k0.pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'closed', mouth: 'auto' } };
        centerKey = { ...k0, id: `${prefix}-center` };
        const skH = rig.skeleton(k0.pose).head;
        cExtra = {
          smear: '', impact: '', heroTransform: '',
          sweat: buildZzzAt(skH.x + 16, skH.y - 24, 0.85, (o.sweatPhase || 0) * 0.5)
        };
      } else {
        k0.pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'wide', mouth: 'o' } };
        centerKey = { ...k0, id: `${prefix}-center` };
        const jitter = Math.sin((o.sweatPhase || 0) * PI * 22) * 2.2;
        cExtra = {
          smear: '', impact: '',
          heroTransform: Math.abs(jitter) > 0.1 ? `translate(${n(jitter)} 0)` : '',
          sweat: buildSweat(k0.pose, o.sweatPhase || 0, isChibi)
        };
      }
    } else if (stageState === 'snap') {
      const k0 = keys[0];
      const tr = sampleTransition(k0.pose, dancerSnap.key.pose, o.snapProgress === undefined ? 0 : o.snapProgress, heroSkin, 1);
      centerKey = { ...dancerSnap.key, id: `${prefix}-center`, pose: tr.pose };
      cExtra = {
        smear: o.smear === false ? '' : tr.smear,
        impact: o.smear === false ? '' : tr.impact,
        heroTransform: o.squash === false ? '' : tr.heroTransform
      };
    } else {
      const cSnap = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: heroSkin });
      centerKey = { ...cSnap.key, id: `${prefix}-center` };
      cExtra = { smear: cSnap.smear, heroTransform: cSnap.heroTransform, impact: cSnap.impact };
    }
    if (o.drawHero) cExtra.drawHero = o.drawHero;
    cExtra.theme = charId;
    if (drawFriend) cExtra.drawFriend = drawFriend;
    const sp = buildStageSpotlights(prefix, stageState);
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<defs>${sp.defs}</defs>${sp.back}`;
    const sideScale = flipX ? '-0.50 0.50' : '0.50';
    const centerScale = flipX ? '-0.66 0.66' : '0.66';
    out += `<g transform="translate(195 540) scale(${sideScale}) translate(${n(-cx)} -678)">${scenes.keyBody(id, leftKey, 'hero', undefined, dancerExtra)}</g>`;
    out += `<g transform="translate(765 540) scale(${sideScale}) translate(${n(-cx)} -678)">${scenes.keyBody(id, rightKey, 'hero', undefined, dancerExtra)}</g>`;
    out += `<g transform="translate(480 688) scale(${centerScale}) translate(${n(-cx)} -678)">${scenes.keyBody(id, centerKey, 'hero', undefined, cExtra)}</g>`;
    out += sp.front;
    return out + '</svg>';
  }
  // ---------- embarrassed wrong-action helpers ----------
  function buildWrongBadge(pose, isChibi) {
    const sk = rig.skeleton(pose), k = pose.scale;
    const x = sk.head.x + (isChibi ? 52 : 34) * k, y = sk.head.y - (isChibi ? 54 : 38) * k;
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(Math.max(k, 0.8))})">` +
      `<circle r="15" fill="#ef4b4b" stroke="#263d4a" stroke-width="3.5"/>` +
      `<path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
  }
  function airMime(o, heroSkin, baseX, isChibi) {
    const wp = clamp(o.wrongProgress === undefined ? 0.5 : o.wrongProgress);
    const snap = sampleSnappyHero(o.wrongVerb, wp, { smear: o.smear, squash: o.squash, skin: heroSkin });
    let pose = { ...snap.key.pose };
    pose = { ...pose, x: pose.x + (baseX - rig.skeleton(pose).hip.x) };
    pose = { ...pose, face: { ...pose.face, mood: 0, eyes: 'wide', mouth: 'o' } };
    const tremble = Math.sin(wp * PI * 28) * 4.5;
    const heroTransform = `translate(${n(tremble)} 0)` + (snap.heroTransform ? ' ' + snap.heroTransform : '');
    const sweat = buildSweat(pose, wp * 2.5, isChibi) + buildWrongBadge(pose, isChibi);
    return { key: { ...snap.key, pose, friend: null, props: {}, fx: [] }, pose, smear: snap.smear, impact: snap.impact, heroTransform, sweat };
  }
  function avgHipX(id) {
    const keys = kp.KEYFRAMES[id].keys;
    let sumX = 0;
    for (const k of keys) sumX += rig.skeleton(k.pose).hip.x;
    return sumX / keys.length;
  }
  function laneT(lx, ly, sc, cx, flipX) {
    return `translate(${lx} ${ly}) scale(${flipX ? -sc + ' ' + sc : sc}) translate(${n(-cx)} -678)`;
  }
  function qMark(x, y, sc) {
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)})">` +
      `<path d="M-5 -8 q0 -7 6 -7 q6 0 6 5 q0 4 -4 5 q-2 1 -2 4" fill="none" stroke="#f5b324" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="0" cy="7" r="2.6" fill="#f5b324"/></g>`;
  }
  function flameSparks(x, y, sc) {
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)})">` +
      `<path d="M0 -14 q6 6 3 12 q8 -2 6 -10 q10 8 2 16 q-5 4 -11 4 q-6 0 -11 -4 q-8 -8 2 -16 q-2 8 6 10 q-3 -6 3 -12Z" fill="#f2853d" stroke="#263d4a" stroke-width="2.5" stroke-linejoin="round"/>` +
      `<path d="M0 -4 q3 4 0 8 q-3 -4 0 -8Z" fill="#ffd66d"/></g>`;
  }
  // player state machine shared by shadow/mirror/robot/dojo (stuck/snap/synced + wrong)
  function syncPlayerKey(id, o, prefix, heroSkin, baseX, isChibi) {
    const keys = kp.KEYFRAMES[id].keys;
    const stageState = o.stageState || 'stuck';
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    if (o.wrongVerb) {
      const am = airMime(o, heroSkin, baseX, isChibi);
      return { key: { ...am.key, id: `${prefix}-player` }, extra: { bare: true, showGround: true, smear: am.smear, impact: am.impact, heroTransform: am.heroTransform, sweat: am.sweat } };
    }
    if (stageState === 'stuck') {
      const k0 = rawKey(keys[0]);
      if (id === 'wake-up') {
        k0.pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'closed', mouth: 'auto' } };
        const skH = rig.skeleton(k0.pose).head;
        return {
          key: { ...k0, id: `${prefix}-player` },
          extra: {
            smear: '', impact: '', heroTransform: '',
            sweat: buildZzzAt(skH.x + 16, skH.y - 24, 0.85, (o.sweatPhase || 0) * 0.5)
          }
        };
      }
      k0.pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'wide', mouth: 'o' } };
      const jitter = Math.sin((o.sweatPhase || 0) * PI * 22) * 2.2;
      return {
        key: { ...k0, id: `${prefix}-player` },
        extra: {
          smear: '', impact: '',
          heroTransform: Math.abs(jitter) > 0.1 ? `translate(${n(jitter)} 0)` : '',
          sweat: buildSweat(k0.pose, o.sweatPhase || 0, isChibi)
        }
      };
    }
    if (stageState === 'snap') {
      const k0 = keys[0];
      const refSnap = sampleSnappyHero(id, syncP, { smear: false, squash: false, skin: heroSkin });
      const tr = sampleTransition(k0.pose, refSnap.key.pose, o.snapProgress === undefined ? 0 : o.snapProgress, heroSkin, 1);
      return {
        key: { ...refSnap.key, id: `${prefix}-player`, pose: tr.pose },
        extra: {
          smear: o.smear === false ? '' : tr.smear,
          impact: o.smear === false ? '' : tr.impact,
          heroTransform: o.squash === false ? '' : tr.heroTransform
        }
      };
    }
    const cSnap = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: heroSkin });
    return {
      key: { ...cSnap.key, id: `${prefix}-player` },
      extra: { smear: cSnap.smear, heroTransform: cSnap.heroTransform, impact: cSnap.impact }
    };
  }

  // ---------- manga mode ----------
  function renderMangaFrame(id, o, prefix) {
    const anim = getAnimals();
    const flipX = Boolean(o.flipX);
    const tvState = o.tvState || 'watching';
    const monoSkin = anim ? anim.smearSkin('sentai-red') : rig.SKINS.hero;
    const drawMono = anim ? (pp, part) => anim.drawSentaiRanger(pp, part, 'mono') : undefined;
    const drawRed = anim ? (pp, part) => anim.drawSentaiRanger(pp, part, 'red') : undefined;
    const mp = clamp(o.mangaProgress === undefined ? (o.tvProgress === undefined ? 0 : o.tvProgress) : o.mangaProgress);
    const keys = kp.KEYFRAMES[id].keys;
    const len = keys.length;
    const beat = mp * 4;
    const schedM = beatSchedule(id).slice(0, len);
    let curIdx = 0;
    for (let j = 0; j < schedM.length; j++) { if (schedM[j] <= beat) curIdx = j; }
    curIdx = Math.min(len - 1, curIdx);
    const t0p = schedM[curIdx];
    const t1p = curIdx + 1 < schedM.length ? schedM[curIdx + 1] : 4;
    const uPanel = clamp((beat - t0p) / (t1p - t0p));
    const panelDur = t1p - t0p;
    const drawDur = Math.min(panelDur, 1.0);
    const uDraw = clamp((beat - t0p) / drawDur);
    const slideDx = uDraw < 0.16 ? (1 - uDraw / 0.16) * 60 : 0;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<defs><filter id="${prefix}-bw"><feColorMatrix type="saturate" values="0"/></filter></defs>`;
    // drafting board strip
    out += `<rect x="0" y="0" width="960" height="400" fill="#e8d9bc"/>` +
      `<rect x="0" y="14" width="960" height="372" fill="#f2e7cd" stroke="#263d4a" stroke-width="4"/>`;
    const panels = [
      { idx: (curIdx - 2 + len) % len, x: 34, y: 68, w: 196, h: 256, rot: 1.8, op: 0.85, sc: 0.34, paper: '#f5eeda' },
      { idx: (curIdx - 1 + len) % len, x: 248, y: 54, w: 228, h: 284, rot: -2, op: 1, sc: 0.4, paper: '#fbf6e8' },
      { idx: curIdx, x: 496, y: 28, w: 416, h: 336, rot: 0, op: 1, sc: 0.5, paper: '#fffdf8', focus: true }
    ];
    const cxM = avgHipX(id);
    const spec = mangaStageSpec(id, cxM);
    const fst = mangaStrokeState(panels[2], uDraw);
    panels.forEach((pnl, pi) => {
      const clip = `${prefix}-mp${pi}`;
      const key = { ...rawKey(keys[pnl.idx]), id: `${prefix}-mp${pi}` };
      if (spec.hideDoor && key.props) { const px = { ...key.props }; delete px.door; key.props = px; }
      const pcx = pnl.x + pnl.w / 2, pcy = pnl.y + pnl.h / 2;
      const fitBox = { w: pnl.w - 26, h: pnl.h - 26, cx: pcx, cy: pcy };
      const cExtra = { heroInCloud: true, fitBox, directorChair: spec.directorChair };
      if (drawMono) cExtra.drawHero = drawMono;
      const body = scenes.cloudBodyOf(id, key, cExtra);
      const reveal = pnl.focus ? mangaRevealContent(pnl, uDraw, fst) : null;
      if (pnl.focus && reveal !== null) {
        out += `<defs><clipPath id="${prefix}-draw-reveal">${reveal}</clipPath></defs>`;
      }
      out += `<defs><clipPath id="${clip}"><rect x="${pnl.x}" y="${pnl.y}" width="${pnl.w}" height="${pnl.h}"/></clipPath></defs>`;
      out += `<g transform="translate(${n(slideDx)} 0) rotate(${pnl.rot} ${pcx} ${pcy})" opacity="${pnl.op}">` +
        `<rect x="${pnl.x}" y="${pnl.y}" width="${pnl.w}" height="${pnl.h}" fill="${pnl.paper}" stroke="#263d4a" stroke-width="${pnl.focus ? 6 : 4}"/>` +
        (pnl.focus && reveal !== null
          ? `<g clip-path="url(#${clip})"><g clip-path="url(#${prefix}-draw-reveal)" opacity="0.82"><g filter="url(#${prefix}-bw)">${body}</g></g></g>`
          : `<g clip-path="url(#${clip})"><g filter="url(#${prefix}-bw)">${body}</g></g>`);
      if (pnl.focus) {
        // halftone corner + speed lines
        out += `<g opacity="0.5">${[0, 1, 2].map(i => `<circle cx="${pnl.x + 16 + i * 10}" cy="${pnl.y + 14}" r="3" fill="#263d4a"/>`).join('')}</g>` +
          `<g stroke="#263d4a" stroke-width="1.6" opacity="0.35">${[0, 1, 2, 3].map(i => `<line x1="${pnl.x + pnl.w - 8}" y1="${pnl.y + 30 + i * 22}" x2="${pnl.x + pnl.w - 60 - i * 8}" y2="${pnl.y + 44 + i * 22}"/>`).join('')}</g>`;
      }
      out += `</g>`;
    });
    // cartoon artist hand with pen strokes on top of the focus panel
    out += buildArtistHandStroke(panels[2], uDraw);
    // tokusatsu filming set bottom
    out += `<rect x="0" y="400" width="960" height="320" fill="#d8c9a8"/>` +
      `<path d="M0 560 Q120 480 260 540 Q380 460 520 540 Q660 470 800 545 Q890 500 960 540 L960 720 L0 720Z" fill="#b8a67f" opacity="0.7"/>` +
      `<path d="M0 620 Q200 570 400 610 Q600 560 800 615 Q900 590 960 610 L960 720 L0 720Z" fill="#a08d66" opacity="0.8"/>`;
    // viewfinder corner brackets
    const bk = '#263d4a';
    out += `<g stroke="${bk}" stroke-width="5" fill="none" stroke-linecap="round">` +
      `<path d="M40 440 v-24 h24 M920 440 v-24 h-24 M40 680 v24 h24 M920 680 v24 h-24"/></g>` +
      `<g stroke="#ef6247" stroke-width="3" fill="none" opacity="0.8"><path d="M40 440 v-24 h24 M920 680 v24 h-24"/></g>`;
    // REC dot blink
    const recOn = Math.sin((o.watchPhase || 0) * PI * 4) > -0.2;
    out += `<circle cx="68" cy="424" r="8" fill="${recOn ? '#ef4b4b' : '#7a3434'}" stroke="#263d4a" stroke-width="2.5"/>`;
    // clapperboard bottom-left
    const snapshut = tvState !== 'watching';
    out += `<g transform="translate(68 630)">` +
      `<rect x="0" y="0" width="86" height="58" rx="6" fill="#1c2430" stroke="#263d4a" stroke-width="3.5"/>` +
      `<rect x="6" y="30" width="74" height="8" fill="#fff" opacity="0.85"/>` +
      `<g transform="rotate(${snapshut ? 0 : -26} 4 0)"><rect x="0" y="-16" width="86" height="18" rx="4" fill="#1c2430" stroke="#263d4a" stroke-width="3.5"/>` +
      [0, 1, 2, 3].map(i => `<path d="M${8 + i * 22} -16 l12 18 h-12Z" fill="#fff"/>`).join('') + `</g></g>`;
    // red sentai player
    const heroSkin = monoSkin;
    const cx = cxM;
    const stripHidden = props => {
      const p2 = { ...(props || {}) };
      if (spec.hideDoor) delete p2.door;
      return p2;
    };
    const stagedProps = snapT => {
      const p2 = stripHidden(tvStagedProps(id, k0, snapT));
      if (id === 'go' && p2.packAt) {
        const k0Sk = rig.skeleton(k0.pose);
        const endX = k0Sk.shoulder.x + 30, endY = k0Sk.shoulder.y + 40;
        const w2 = snapT <= 0 ? 0 : snapT >= 1 ? 1 : (snapT < 0.5 ? 4 * snapT * snapT * snapT : 1 - Math.pow(-2 * snapT + 2, 4) / 2);
        p2.packAt = { x: lerp(cx - 76, endX, w2), y: lerp(646, endY, w2) };
      }
      return p2;
    };
    let heroKey, smear = '', impact = '', heroTransform = '', sweat = '';
    const k0 = kp.KEYFRAMES[id].keys[0];
    if (o.wrongVerb) {
      const am = airMime(o, heroSkin, spec.chair && spec.chair.scale < 1 ? spec.chair.x : cx, false);
      heroKey = { ...am.key, id: `${prefix}-hero`, friend: k0.friend || null, props: stagedProps(0), fx: [] };
      smear = am.smear; impact = am.impact; heroTransform = am.heroTransform; sweat = am.sweat;
    } else if (tvState === 'watching') {
      if (spec.wait === 'sleep-k0') {
        const wp = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'closed' } };
        heroKey = { ...rawKey(k0), id: `${prefix}-watch`, pose: wp, props: stagedProps(0) };
        const skH = rig.skeleton(wp).head;
        sweat = buildZzzAt(skH.x + 18, skH.y - 24, 0.85, (o.watchPhase || 0) * 0.5);
      } else if (spec.wait === 'k0') {
        const wp = { ...k0.pose, face: { ...k0.pose.face, mood: 0 } };
        heroKey = { ...rawKey(k0), id: `${prefix}-watch`, pose: wp, props: stagedProps(0) };
        sweat = buildSweat(wp, (o.watchPhase || 0) * 1.4, false);
      } else {
        const wp = mangaSitPose(o.watchPhase || 0, spec.chair.x, spec.chair.y, spec.chair.scale, spec.chair.yaw);
        heroKey = { id: `${prefix}-watch`, pose: wp, friend: k0.friend || null, props: stagedProps(0), fx: [] };
        sweat = buildSweat(wp, (o.watchPhase || 0) * 1.4, false);
      }
    } else if (tvState === 'snap') {
      const sp = o.snapProgress === undefined ? 0 : o.snapProgress;
      if (spec.wait === 'k0' || spec.wait === 'sleep-k0') {
        heroKey = { ...rawKey(k0), id: `${prefix}-snap`, props: stagedProps(sp) };
      } else {
        const wp = mangaSitPose(o.watchPhase || 0, spec.chair.x, spec.chair.y, spec.chair.scale, spec.chair.yaw);
        const tr = sampleTransition(wp, k0.pose, sp, heroSkin, 1);
        heroKey = { id: `${prefix}-snap`, pose: tr.pose, friend: k0.friend || null, props: stagedProps(sp), fx: [] };
        smear = o.smear === false ? '' : tr.smear;
        impact = o.smear === false ? '' : tr.impact;
        heroTransform = o.squash === false ? '' : tr.heroTransform;
      }
    } else {
      const hs = sampleSnappyHero(id, o.hero === undefined ? 0 : o.hero, { smear: o.smear, squash: o.squash, skin: heroSkin });
      heroKey = { ...hs.key, id: `${prefix}-hero`, props: stripHidden(hs.key.props) };
      smear = hs.smear; impact = hs.impact; heroTransform = hs.heroTransform;
    }
    const heroExtra = { bare: false, showGround: true, smear, impact, heroTransform, sweat, directorChair: spec.directorChair };
    if (drawRed) heroExtra.drawHero = drawRed;
    const sc = flipX ? '-0.62 0.62' : '0.62';
    out += `<g transform="translate(480 692) scale(${sc}) translate(${n(-cx)} -678)">${spec.chair ? drawDirectorChair(spec.chair.x, spec.chair.y, spec.chair.scale) : ''}${scenes.keyBody(id, heroKey, 'hero', undefined, heroExtra)}</g>`;
    return out + '</svg>';
  }

  // ---------- shadow mode ----------
  function renderShadowFrame(id, o, prefix) {
    const anim = getAnimals();
    const isChibi = Boolean(o.isChibi);
    const flipX = Boolean(o.flipX);
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const heroSkin = resolveSkin(o) || rig.SKINS.hero;
    const shadowSkin = anim ? anim.smearSkin('shadow') : rig.SKINS.hero;
    const drawShadow = anim ? (pp, part) => anim.drawShadowCharacter(pp, charId, part) : undefined;
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    const cx = avgHipX(id);
    const ref = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: shadowSkin });
    const refKey = { ...ref.key, id: `${prefix}-shadow` };
    const refExtra = { heroInCloud: true, fitBox: { w: 680, h: 460, cx: 520, cy: 330 }, smear: ref.smear, heroTransform: ref.heroTransform, impact: ref.impact };
    if (drawShadow) refExtra.drawHero = drawShadow;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<defs><radialGradient id="${prefix}-wall" cx="0.3" cy="0.9" r="1.1">` +
      `<stop offset="0%" stop-color="#ffdf8e"/><stop offset="45%" stop-color="#fff3d2"/><stop offset="100%" stop-color="#f5dfa8"/>` +
      `</radialGradient><filter id="${prefix}-sh-sil" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0.14  0 0 0 0 0.20  0 0 0 0 0.26  0 0 0 0.84 0"/></filter></defs>`;
    out += `<rect x="0" y="0" width="960" height="720" fill="url(#${prefix}-wall)"/>` +
      `<rect x="0" y="610" width="960" height="110" fill="#e8cd94"/>` +
      `<line x1="0" y1="610" x2="960" y2="610" stroke="#c9a86c" stroke-width="4"/>`;
    // floor spotlight lamp bottom-left
    out += `<g transform="translate(96 650)"><ellipse cx="0" cy="14" rx="30" ry="8" fill="#263d4a"/>` +
      `<path d="M-16 12 L-10 -16 L10 -16 L16 12Z" fill="#374a57" stroke="#263d4a" stroke-width="3" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="-16" rx="11" ry="5" fill="#fff7c8" stroke="#f5b324" stroke-width="2"/>` +
      `<path d="M0 -20 L60 -200" stroke="#ffe87a" stroke-width="40" opacity="0.10" stroke-linecap="round"/></g>`;
    // giant wall shadow
    let shadowBody = scenes.cloudBodyOf(id, refKey, refExtra);
    if (flipX) shadowBody = `<g transform="translate(960 0) scale(-1 1)">${shadowBody}</g>`;
    out += `<g filter="url(#${prefix}-sh-sil)">${shadowBody}</g>`;
    // foreground player
    const pl = syncPlayerKey(id, o, prefix, heroSkin, cx, isChibi);
    if (pl.extra.theme === undefined) pl.extra.theme = charId;
    if (drawFriend) pl.extra.drawFriend = drawFriend;
    if (o.drawHero) pl.extra.drawHero = o.drawHero;
    const scp = flipX ? '-0.44 0.44' : '0.44';
    out += `<g transform="translate(296 672) scale(${scp}) translate(${n(-cx)} -678)">${scenes.keyBody(id, pl.key, 'hero', undefined, pl.extra)}</g>`;
    return out + '</svg>';
  }

  // ---------- mirror mode ----------
  function renderMirrorFrame(id, o, prefix) {
    const anim = getAnimals();
    const isChibi = Boolean(o.isChibi);
    const flipX = Boolean(o.flipX);
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const heroSkin = resolveSkin(o) || rig.SKINS.hero;
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    const cx = avgHipX(id);
    const ref = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: heroSkin });
    const refKey = { ...ref.key, id: `${prefix}-real` };
    const refExtra = { smear: ref.smear, heroTransform: ref.heroTransform, impact: ref.impact, theme: charId };
    if (drawFriend) refExtra.drawFriend = drawFriend;
    if (o.drawHero) refExtra.drawHero = o.drawHero;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<rect x="0" y="0" width="960" height="720" fill="#f7ecd8"/>` +
      `<rect x="0" y="620" width="960" height="100" fill="#e3cda4"/>` +
      `<line x1="0" y1="620" x2="960" y2="620" stroke="#c9a86c" stroke-width="4"/>`;
    // mirror frame + glass
    const clip = `${prefix}-glass`;
    out += `<defs><clipPath id="${clip}"><rect x="506" y="58" width="390" height="606" rx="12"/></clipPath></defs>`;
    out += `<rect x="492" y="44" width="418" height="634" rx="20" fill="#a9703f" stroke="#263d4a" stroke-width="6"/>` +
      `<rect x="500" y="52" width="402" height="618" rx="14" fill="#f5b324" stroke="#263d4a" stroke-width="3"/>` +
      `<rect x="506" y="58" width="390" height="606" rx="12" fill="#e8f8ff"/>`;
    // reflection inside glass
    const pl = syncPlayerKey(id, o, prefix, heroSkin, cx, isChibi);
    pl.extra.theme = charId;
    if (drawFriend) pl.extra.drawFriend = drawFriend;
    if (o.drawHero) pl.extra.drawHero = o.drawHero;
    const scr = flipX ? '0.62' : '-0.62 0.62';
    out += `<g clip-path="url(#${clip})">` +
      `<rect x="506" y="58" width="390" height="606" fill="#e8f8ff" opacity="0.4"/>` +
      `<g transform="translate(701 668) scale(${scr}) translate(${n(-cx)} -678)">${scenes.keyBody(id, pl.key, 'hero', undefined, pl.extra)}</g>` +
      `</g>`;
    // glass specular streaks
    out += `<g stroke="#ffffff" stroke-width="10" opacity="0.5" stroke-linecap="round">` +
      `<line x1="560" y1="120" x2="700" y2="330"/><line x1="600" y1="100" x2="720" y2="280" stroke-width="6"/></g>`;
    // mirror stand feet
    out += `<path d="M540 678 L520 712 M862 678 L882 712" stroke="#263d4a" stroke-width="10" stroke-linecap="round"/>`;
    // real character outside (left)
    const scl = flipX ? '-0.62 0.62' : '0.62';
    out += `<g transform="translate(255 668) scale(${scl}) translate(${n(-cx)} -678)">${scenes.keyBody(id, refKey, 'hero', undefined, refExtra)}</g>`;
    return out + '</svg>';
  }

  // ---------- robot mode ----------
  function renderRobotFrame(id, o, prefix) {
    const anim = getAnimals();
    const flipX = Boolean(o.flipX);
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    const cx = avgHipX(id);
    const holoSkin = anim ? anim.smearSkin('robot-holo') : rig.SKINS.hero;
    const physSkin = anim ? anim.smearSkin('robot-physical') : rig.SKINS.hero;
    const drawHolo = anim ? (pp, part) => anim.drawRobot(pp, part, 'holo') : undefined;
    const drawPhys = anim ? (pp, part) => anim.drawRobot(pp, part, 'physical') : undefined;
    const ref = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: holoSkin });
    const refKey = { ...ref.key, id: `${prefix}-holo` };
    const refExtra = { smear: ref.smear, heroTransform: ref.heroTransform, impact: ref.impact };
    if (drawHolo) refExtra.drawHero = drawHolo;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    out += `<defs><filter id="${prefix}-holo-f" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0.1 0 0 0 0.1  0.3 0.7 0.2 0 0.35  0.3 0.4 0.8 0 0.55  0 0 0 0.82 0"/></filter></defs>`;
    out += `<rect x="0" y="0" width="960" height="720" fill="#eef4f8"/>` +
      `<rect x="0" y="630" width="960" height="90" fill="#d5e2ea"/>` +
      `<line x1="0" y1="630" x2="960" y2="630" stroke="#b7c9d4" stroke-width="4"/>`;
    // blueprint grid left
    out += `<g stroke="#b9d9e8" stroke-width="1.4" opacity="0.7">` +
      [80, 140, 200, 260, 320, 380].map(x => `<line x1="${x}" y1="40" x2="${x}" y2="620"/>`).join('') +
      [100, 180, 260, 340, 420, 500, 580].map(y => `<line x1="30" y1="${y}" x2="430" y2="${y}"/>`).join('') +
      `</g>`;
    // emitter pad + light cone
    out += `<polygon points="200,640 350,640 430,300 120,300" fill="#36d6ff" opacity="0.10"/>` +
      `<polygon points="220,640 330,640 390,340 160,340" fill="#36d6ff" opacity="0.10"/>` +
      `<rect x="140" y="646" width="270" height="30" rx="14" fill="#374a57" stroke="#263d4a" stroke-width="4"/>` +
      `<ellipse cx="275" cy="650" rx="100" ry="10" fill="#36d6ff" opacity="0.35"/>` +
      `<circle cx="170" cy="661" r="5" fill="#3ee07a"/><circle cx="192" cy="661" r="5" fill="#f5b324"/>`;
    // hologram performer
    const sch = flipX ? '-0.6 0.6' : '0.6';
    out += `<g filter="url(#${prefix}-holo-f)"><g opacity="0.92"><g transform="translate(275 656) scale(${sch}) translate(${n(-cx)} -678)">${scenes.keyBody(id, refKey, 'hero', undefined, refExtra)}</g></g></g>`;
    // scanlines
    out += `<g stroke="#7ce8ff" stroke-width="1.6" opacity="0.35">` +
      [350, 400, 450, 500, 550, 600].map(y => `<line x1="150" y1="${y}" x2="400" y2="${y}"/>`).join('') + `</g>`;
    // physical robot player
    const pl = syncPlayerKey(id, o, prefix, physSkin, cx, false);
    if (drawPhys) pl.extra.drawHero = drawPhys;
    const stageState = o.stageState || 'stuck';
    if (!o.wrongVerb) {
      const head = rig.skeleton(pl.key.pose).head;
      if (stageState === 'stuck') {
        pl.extra.sweat = (pl.extra.sweat || '') + qMark(head.x + 44, head.y - 58, 1.2) +
          `<path d="M${n(head.x - 40)} ${n(head.y - 66)} l8 -8 M${n(head.x - 30)} ${n(head.y - 74)} l10 -4" stroke="#f5a324" stroke-width="3" stroke-linecap="round"/>`;
      } else if (stageState === 'synced') {
        pl.extra.sweat = `<g transform="translate(${n(head.x + 42)} ${n(head.y - 62)})"><circle r="11" fill="#3ee07a" stroke="#263d4a" stroke-width="3"/><path d="M-5 0 L-1 5 L6 -5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
      }
    }
    const scp = flipX ? '-0.66 0.66' : '0.66';
    out += `<g transform="translate(690 676) scale(${scp}) translate(${n(-cx)} -678)">${scenes.keyBody(id, pl.key, 'hero', undefined, pl.extra)}</g>`;
    return out + '</svg>';
  }

  // ---------- dojo mode ----------
  function renderDojoFrame(id, o, prefix) {
    const anim = getAnimals();
    const flipX = Boolean(o.flipX);
    const charId = charIdOf(o);
    const masterSkin = anim ? anim.smearSkin('dojo-master') : rig.SKINS.hero;
    const studentSkin = anim ? anim.smearSkin('dojo-student') : rig.SKINS.hero;
    const drawMaster = anim ? (pp, part) => anim.drawDojoMaster(pp, part) : undefined;
    const drawStudent = anim ? (pp, part) => anim.drawDojoStudent(pp, charId, part) : undefined;
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    const cx = avgHipX(id);
    const ref = sampleSnappyHero(id, syncP, { smear: o.smear, squash: o.squash, skin: masterSkin });
    const refKey = { ...ref.key, id: `${prefix}-master` };
    const refExtra = { smear: ref.smear, heroTransform: ref.heroTransform, impact: ref.impact };
    if (drawMaster) refExtra.drawHero = drawMaster;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    // shoji screens
    out += `<rect x="0" y="0" width="960" height="720" fill="#f5ead2"/>` +
      `<rect x="30" y="30" width="900" height="470" fill="#fff8e8" stroke="#8a6f4d" stroke-width="8"/>`;
    out += `<g stroke="#a8875e" stroke-width="5">` +
      [150, 270, 390, 510, 630, 750, 870].map(x => `<line x1="${x}" y1="30" x2="${x}" y2="500"/>`).join('') +
      [150, 270, 390].map(y => `<line x1="30" y1="${y}" x2="930" y2="${y}"/>`).join('') + `</g>`;
    // tatami floor
    out += `<rect x="0" y="500" width="960" height="220" fill="#dce0a8"/>` +
      `<line x1="0" y1="500" x2="960" y2="500" stroke="#4d7a58" stroke-width="6"/>` +
      `<line x1="0" y1="610" x2="960" y2="610" stroke="#4d7a58" stroke-width="3" opacity="0.5"/>`;
    // master platform
    out += `<rect x="52" y="610" width="378" height="56" rx="8" fill="#a9703f" stroke="#263d4a" stroke-width="5"/>` +
      `<rect x="52" y="610" width="378" height="14" rx="7" fill="#c99058" stroke="#263d4a" stroke-width="3"/>`;
    // master performer
    const scm = flipX ? '-0.68 0.68' : '0.68';
    out += `<g transform="translate(245 632) scale(${scm}) translate(${n(-cx)} -678)">${scenes.keyBody(id, refKey, 'hero', undefined, refExtra)}</g>`;
    // student performer
    const pl = syncPlayerKey(id, o, prefix, studentSkin, cx, charId !== 'hero');
    if (drawStudent) pl.extra.drawHero = drawStudent;
    const stageState = o.stageState || 'stuck';
    if (!o.wrongVerb && stageState === 'synced') {
      const head = rig.skeleton(pl.key.pose).head;
      pl.extra.sweat = flameSparks(head.x, head.y - 88, 1.1);
    }
    const scp = flipX ? '-0.68 0.68' : '0.68';
    out += `<g transform="translate(690 676) scale(${scp}) translate(${n(-cx)} -678)">${scenes.keyBody(id, pl.key, 'hero', undefined, pl.extra)}</g>`;
    return out + '</svg>';
  }
  // ---------- fever parade mode ----------
  function feverCheerPose(beat, slot) {
    const u = ((beat % 1) + 1) % 1;
    const side = (Math.floor(beat) + slot) % 2 === 0 ? 1 : -1;
    const dip = u < 0.25 ? Math.sin((u / 0.25) * PI) : 0;
    const hop = u >= 0.25 && u < 0.80 ? Math.sin(((u - 0.25) / 0.55) * PI) : 0;
    const land = u >= 0.80 ? Math.sin(((u - 0.80) / 0.20) * PI) : 0;
    const raise = hop - 0.55 * dip - 0.35 * land;
    const pose = rig.pose({
      x: 480, y: 480 + dip * 10 + land * 6 - hop * 26, scale: 1, ground: false,
      yaw: side * 10 * hop, lean: side * 6 * hop, rotation: 0,
      head: { tilt: side * 7 * hop, yaw: 0 },
      arms: {
        left: rig.arm(-108 - raise * 18 + side * 4 * hop, -22 + dip * 12 + land * 8 - hop * 8, 'open'),
        right: rig.arm(108 + raise * 18 + side * 4 * hop, 22 - dip * 12 - land * 8 + hop * 8, 'open')
      },
      legs: {
        left: rig.leg(-10 - hop * 7 - dip * 6, 4 + hop * 9 + dip * 12),
        right: rig.leg(10 + hop * 7 + dip * 6, -4 - hop * 9 - dip * 12)
      },
      face: { mood: 1, eyes: 'open', mouth: hop > 0.4 ? 'open' : 'auto' }
    });
    const sx = 1 + 0.07 * dip - 0.04 * hop + 0.08 * land;
    const sy = 1 - 0.07 * dip + 0.05 * hop - 0.08 * land;
    return { pose, heroTransform: pivotScaleTransform(pose, sx, sy) };
  }
  function feverStarPath(cx, cy, r) {
    let d = '';
    for (let a = 0; a < 10; a++) {
      const ang = -PI / 2 + a * PI / 5;
      const rr = a % 2 === 0 ? r : r * 0.45;
      d += (a ? 'L' : 'M') + `${n(cx + Math.cos(ang) * rr)} ${n(cy + Math.sin(ang) * rr)} `;
    }
    return d + 'Z';
  }
  function renderFeverFrame(fv, prefix) {
    const anim = getAnimals();
    const verbsArr = fv.verbs || [];
    const N = Math.max(2, Math.min(6, verbsArr.length || 3));
    const slotW = 880 / N;
    const SLOT_X = Array.from({ length: N }, (_, i) => 40 + slotW * (i + 0.5));
    const baseScale = Math.min(0.42, (slotW * 0.86) / 620);
    const padRx = Math.min(82, slotW * 0.34);
    const padRy = Math.max(10, padRx * 0.19);
    const OFF_LEFT = -140, OFF_RIGHT = 1100, SLOT_Y = 640;
    const beat = Number.isFinite(fv.beat) ? fv.beat : 0;
    const roster = fv.roster && fv.roster.length ? fv.roster : ['hero'];
    const verbs = verbsArr;
    const statuses = fv.statuses || [];
    const charAt = i => roster[((i % roster.length) + roster.length) % roster.length];
    const barIdx = Math.floor(beat / 4);
    const barBeat = ((beat % 4) + 4) % 4;
    const inSnap = barBeat < 0.5;
    const snapT = clamp(barBeat / 0.5);
    const actionP = clamp((barBeat - 0.5) / 3.5);
    const whip = t => {
      const x = clamp(t);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
    };
    const drawChar = charId => anim ? (pp, part) => anim.drawCharacter(pp, charId, part) : undefined;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="fever">`;
    out += `<defs><linearGradient id="${prefix}-fv-bg" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="#1b233a"/><stop offset="100%" stop-color="#293252"/></linearGradient></defs>`;
    out += `<rect x="0" y="0" width="960" height="720" fill="url(#${prefix}-fv-bg)"/>`;
    // beat-pulsing light floor panels
    out += `<rect x="0" y="635" width="960" height="85" fill="#20283f"/>` +
      `<line x1="0" y1="635" x2="960" y2="635" stroke="#3d4a70" stroke-width="4"/>`;
    for (let i = 0; i < 8; i++) {
      const px = 26 + i * 116;
      const ph = (((beat * 0.5 + i * 0.17) % 1) + 1) % 1;
      const op = 0.10 + 0.38 * Math.max(0, Math.sin(ph * PI * 2));
      const col = ['#ff7a59', '#ffe169', '#7be3ff', '#f5b324'][i % 4];
      out += `<rect x="${n(px)}" y="644" width="92" height="62" rx="10" fill="${col}" opacity="${n(op)}"/>`;
    }
    // station pads
    for (let i = 0; i < SLOT_X.length; i++) {
      const st = statuses[i] || 'pending';
      const x = SLOT_X[i];
      if (st === 'resolved') {
        out += `<ellipse cx="${x}" cy="650" rx="${n(padRx)}" ry="${n(padRy)}" fill="#9be8c8" opacity="0.55"/>` +
          `<ellipse cx="${x}" cy="650" rx="${n(padRx * 0.75)}" ry="${n(padRy * 0.7)}" fill="#c8f5e2" opacity="0.7"/>`;
      } else if (st === 'selected') {
        const glow = 0.5 + 0.3 * Math.sin(beat * PI * 2);
        out += `<ellipse cx="${x}" cy="650" rx="${n(padRx * 1.09)}" ry="${n(padRy * 1.2)}" fill="#7be3ff" opacity="${n(glow * 0.6)}"/>` +
          `<ellipse cx="${x}" cy="650" rx="${n(padRx * 0.93)}" ry="${n(padRy * 0.95)}" fill="#ffe169" opacity="0.85"/>` +
          `<ellipse cx="${x}" cy="650" rx="${n(padRx * 0.66)}" ry="${n(padRy * 0.62)}" fill="#fff3b0" opacity="0.9"/>`;
      } else {
        out += `<ellipse cx="${x}" cy="650" rx="${n(padRx)}" ry="${n(padRy)}" fill="#f5b324" opacity="0.5"/>` +
          `<ellipse cx="${x}" cy="650" rx="${n(padRx * 0.73)}" ry="${n(padRy * 0.7)}" fill="#ffe169" opacity="0.55"/>`;
      }
    }
    // station content
    for (let i = 0; i < SLOT_X.length; i++) {
      const verbId = verbs[i];
      if (!verbId || !kp.KEYFRAMES[verbId]) continue;
      const st = statuses[i] || 'pending';
      const crop = scenes.cloudBox(verbId);
      const cropCx = crop.x + crop.w / 2;
      const fitScale = Math.min(baseScale, (slotW * 0.88) / Math.max(crop.w, 1));
      const charId = charAt(barIdx - i);
      const drawFriend = friendDrawerOf(anim, charId);
      const dh = drawChar(charId);
      if (inSnap) {
        // pre-placed props & friend at k0, no performer yet
        if (st === 'resolved') continue;
        const k0 = kp.KEYFRAMES[verbId].keys[0];
        const key = { id: `${prefix}-fv${i}-props`, pose: k0.pose, friend: k0.friend || null, props: { ...(k0.props || {}) }, fx: [] };
        const extra = { drawHero: () => '', theme: charId };
        if (drawFriend) extra.drawFriend = drawFriend;
        out += `<g transform="${laneT(SLOT_X[i], SLOT_Y, fitScale, cropCx, false)}">${scenes.keyBody(verbId, key, 'hero', undefined, extra)}</g>`;
      } else if (st === 'resolved') {
        // star burst on pad + cheering character
        out += `<path d="${feverStarPath(SLOT_X[i], 588, 30)}" fill="#ffe169" stroke="#f5b324" stroke-width="3" stroke-linejoin="round"/>` +
          `<path d="${feverStarPath(SLOT_X[i] + 34, 564, 13)}" fill="#fff6e0" stroke="#f5b324" stroke-width="2" stroke-linejoin="round"/>` +
          `<path d="${feverStarPath(SLOT_X[i] - 36, 570, 10)}" fill="#7be3ff" stroke="#3aa7c4" stroke-width="2" stroke-linejoin="round"/>`;
        const cheer = feverCheerPose(beat, i);
        cheer.pose.x = cropCx;
        const key = { id: `${prefix}-fv${i}-cheer`, pose: cheer.pose, friend: null, props: {}, fx: [] };
        const extra = { bare: true, showGround: false, theme: charId, heroTransform: cheer.heroTransform };
        if (dh) extra.drawHero = dh;
        out += `<g transform="${laneT(SLOT_X[i], SLOT_Y, fitScale, cropCx, false)}">${scenes.keyBody(verbId, key, 'hero', undefined, extra)}</g>`;
      } else {
        // performer with props & friend
        const skin = anim ? anim.smearSkin(charId) : null;
        const snap = sampleSnappyHero(verbId, actionP, { smear: true, squash: true, skin });
        const heroKey = { ...snap.key, id: `${prefix}-fv${i}-hero` };
        const extra = { smear: snap.smear, heroTransform: snap.heroTransform, impact: snap.impact, theme: charId };
        if (dh) extra.drawHero = dh;
        if (drawFriend) extra.drawFriend = drawFriend;
        out += `<g transform="${laneT(SLOT_X[i], SLOT_Y, fitScale, cropCx, false)}">${scenes.keyBody(verbId, heroKey, 'hero', undefined, extra)}</g>`;
      }
    }
    // snap transitions: 4 moving characters with smear + ghosts
    if (inSnap && kp.KEYFRAMES.run) {
      const runKeys = kp.KEYFRAMES.run.keys;
      const moves = [{ from: OFF_LEFT, to: SLOT_X[0], co: 0 }];
      for (let mi = 0; mi < N - 1; mi++) moves.push({ from: SLOT_X[mi], to: SLOT_X[mi + 1], co: mi + 1 });
      moves.push({ from: SLOT_X[N - 1], to: OFF_RIGHT, co: N });
      const w = whip(snapT);
      moves.forEach((mv, j) => {
        const charId = charAt(barIdx - mv.co);
        const skin = anim ? anim.smearSkin(charId) : null;
        const tr = sampleTransition(runKeys[0].pose, runKeys[Math.min(1, runKeys.length - 1)].pose, snapT, skin, 1);
        const x = lerp(mv.from, mv.to, w);
        const px = rig.skeleton(tr.pose).hip.x;
        const key = { id: `${prefix}-fv-m${j}`, pose: tr.pose, friend: null, props: {}, fx: [] };
        const mkExtra = () => {
          const e = { bare: true, showGround: false, smear: tr.smear, impact: tr.impact, heroTransform: tr.heroTransform, theme: charId };
          const dh = drawChar(charId);
          if (dh) e.drawHero = dh;
          return e;
        };
        const span = mv.to - mv.from;
        [[2, 0.13], [1, 0.26]].forEach(([g, op]) => {
          const gx = x - span * 0.055 * g;
          const gkey = { ...key, id: `${prefix}-fv-m${j}-g${g}` };
          out += `<g transform="translate(${n(gx)} ${SLOT_Y}) scale(${n(baseScale)}) translate(${n(-px)} -678)" opacity="${op}">${scenes.keyBody('run', gkey, 'hero', undefined, mkExtra())}</g>`;
        });
        out += `<g transform="translate(${n(x)} ${SLOT_Y}) scale(${n(baseScale)}) translate(${n(-px)} -678)">${scenes.keyBody('run', key, 'hero', undefined, mkExtra())}</g>`;
      });
    }
    return out + '</svg>';
  }
  function renderFrame(id, options) {
    const o = options || {};
    const prefix = String(o.prefix || id).replace(/[^a-zA-Z0-9_-]/g, '-');
    if (o.mode === 'fever') return renderFeverFrame(o.fever || {}, prefix);
    if (o.mode === 'tv') return renderTvFrame(id, o, prefix);
    if (o.mode === 'stage') return renderStageFrame(id, o, prefix);
    if (o.mode === 'dream' || o.dream === true) return renderDreamFrame(id, o, prefix);
    if (o.mode === 'manga') return renderMangaFrame(id, o, prefix);
    if (o.mode === 'shadow') return renderShadowFrame(id, o, prefix);
    if (o.mode === 'mirror') return renderMirrorFrame(id, o, prefix);
    if (o.mode === 'robot') return renderRobotFrame(id, o, prefix);
    if (o.mode === 'dojo') return renderDojoFrame(id, o, prefix);
    const anim = getAnimals();
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const flipX = Boolean(o.flipX);
    let hero, extra;
    if (o.heroMode === 'snappy') {
      const snap = sampleSnappyHero(id, o.hero === undefined ? 0 : o.hero, {
        smear: o.smear, squash: o.squash, smearScale: o.smearScale,
        skin: resolveSkin(o)
      });
      hero = { ...snap.key, id: `${prefix}-hero` };
      extra = { smear: snap.smear, heroTransform: snap.heroTransform, impact: snap.impact };
      if (o.drawHero) extra.drawHero = o.drawHero;
    } else {
      hero = { ...sampleAction(id, o.hero === undefined ? 0 : o.hero), id: `${prefix}-hero` };
      if (o.drawHero) extra = { drawHero: o.drawHero };
    }
    if (charId !== 'hero') {
      if (!extra) extra = {};
      extra.theme = charId;
      if (drawFriend) extra.drawFriend = drawFriend;
    }
    const solo = o.layout === 'solo';
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    const heroInner = solo
      ? `<g transform="translate(67.2 108.6) scale(0.86)">${scenes.keyBody(id, hero, 'hero', undefined, extra)}</g>`
      : `<g transform="translate(259.2 384.1) scale(0.46)">${scenes.keyBody(id, hero, 'hero', undefined, extra)}</g>`;
    out += flipX ? `<g transform="translate(960 0) scale(-1 1)">${heroInner}</g>` : heroInner;
    const cloudOpacity = o.cloudOpacity === undefined ? 1 : o.cloudOpacity;
    const hasStep = o.cloudStep !== undefined && o.cloudStep !== null;
    const hasCloud = o.cloud !== null && o.cloud !== undefined;
    if ((hasStep || hasCloud) && cloudOpacity > 0) {
      const cloudKey = hasStep
        ? { ...sampleCloudStep(id, o.cloudStep), id: `${prefix}-cloud` }
        : { ...sampleAction(id, o.cloud), id: `${prefix}-cloud` };
      const actionOpacity = o.actionOpacity === undefined ? 1 : o.actionOpacity;
      const clip = `${prefix}-cloud-clip`;
      if (solo) {
        out += `<g opacity="${Number(cloudOpacity.toFixed(3))}">` +
          `<g transform="translate(-252 -31) scale(1.5)"><path d="${scenes.cloudShape()}" fill="#fff" stroke="#d68a74" stroke-width="5" stroke-linejoin="round"/></g>` +
          `<defs><clipPath id="${clip}"><path transform="translate(-252 -31) scale(1.5)" d="${scenes.cloudShape()}"/></clipPath></defs>` +
          `<g opacity="${Number(actionOpacity.toFixed(3))}" clip-path="url(#${clip})">${flipX ? `<g transform="translate(960 0) scale(-1 1)">${scenes.cloudBodyOf(id, cloudKey, charId !== 'hero' ? { theme: charId, drawFriend } : undefined)}</g>` : scenes.cloudBodyOf(id, cloudKey, charId !== 'hero' ? { theme: charId, drawFriend } : undefined)}</g>` +
          `<g><circle cx="462" cy="332" r="10" fill="#fff" stroke="#d68a74" stroke-width="4"/><circle cx="452" cy="350" r="6" fill="#fff" stroke="#d68a74" stroke-width="3"/></g></g>`;
      } else {
        out += `<g opacity="${Number(cloudOpacity.toFixed(3))}">` +
          `<g transform="${BIG_CLOUD_TRANSFORM}"><path d="${scenes.cloudShape()}" fill="#fff" stroke="#d68a74" stroke-width="3.6" stroke-linejoin="round"/></g>` +
          `<defs><clipPath id="${clip}"><path transform="${BIG_CLOUD_TRANSFORM}" d="${scenes.cloudShape()}"/></clipPath></defs>` +
          `<g opacity="${Number(actionOpacity.toFixed(3))}" clip-path="url(#${clip})">${flipX ? `<g transform="translate(960 0) scale(-1 1)">${scenes.cloudBodyOf(id, cloudKey, Object.assign({ fitBox: BIG_CLOUD_FIT }, charId !== 'hero' ? { theme: charId, drawFriend } : {}))}</g>` : scenes.cloudBodyOf(id, cloudKey, Object.assign({ fitBox: BIG_CLOUD_FIT }, charId !== 'hero' ? { theme: charId, drawFriend } : {}))}</g>` +
          `<g><circle cx="472" cy="466" r="11" fill="#fff" stroke="#d68a74" stroke-width="4"/><circle cx="464" cy="488" r="7" fill="#fff" stroke="#d68a74" stroke-width="3"/></g></g>`;
      }
    }
    return out + '</svg>';
  }
  const BIG_CLOUD_TRANSFORM = 'translate(-525.3 -65.5) scale(2.06 2.28)';
  const BIG_CLOUD_FIT = { w: 740, h: 365, cx: 480, cy: 232 };
  function star4(sx, sy, r, col) {
    return `<path d="M${n(sx)} ${n(sy - r)} L${n(sx + r * 0.28)} ${n(sy - r * 0.28)} L${n(sx + r)} ${n(sy)} L${n(sx + r * 0.28)} ${n(sy + r * 0.28)} L${n(sx)} ${n(sy + r)} L${n(sx - r * 0.28)} ${n(sy + r * 0.28)} L${n(sx - r)} ${n(sy)} L${n(sx - r * 0.28)} ${n(sy - r * 0.28)}Z" fill="${col}" opacity="0.9"/>`;
  }
  function buildSleepSet(anchorX, anchorY, quiltOpacity, isChibi, charId) {
    const qw = isChibi ? 320 : 296, qh = isChibi ? 389 : 401, yNeck = isChibi ? -124 : -140;
    const pillowW = isChibi ? 176 : 158, pillowH = isChibi ? 120 : 104;
    const yPillowTop = yNeck - (isChibi ? 114 : 98);
    const yQuiltBot = yNeck + qh;
    const bedW = qw + 56, bedX = -bedW / 2, bedY = yPillowTop - 36, bedH = (yQuiltBot - yPillowTop) + 62;
    const decor = buildQuiltDecor(-qw / 2, yNeck, qw, qh, 1, charId);
    const bed = `<rect x="${n(bedX)}" y="${n(bedY)}" width="${n(bedW)}" height="${n(bedH)}" rx="24" fill="#c9854a" stroke="#263d4a" stroke-width="6"/>` +
      `<rect x="${n(bedX)}" y="${n(bedY)}" width="${n(bedW)}" height="24" rx="11" fill="#b36f38" stroke="#263d4a" stroke-width="4.5"/>` +
      `<rect x="${n(bedX)}" y="${n(bedY + bedH - 18)}" width="${n(bedW)}" height="18" rx="8" fill="#b36f38" stroke="#263d4a" stroke-width="4.5"/>` +
      `<rect x="${n(bedX + 14)}" y="${n(bedY + 14)}" width="${n(bedW - 28)}" height="${n(bedH - 28)}" rx="16" fill="#fffdf6" stroke="#263d4a" stroke-width="3.5"/>`;
    const pillow = `<rect x="${n(-pillowW / 2)}" y="${n(yPillowTop)}" width="${n(pillowW)}" height="${n(pillowH)}" rx="26" fill="#fff6e8" stroke="#263d4a" stroke-width="4.5"/>` +
      `<path d="M${n(-pillowW / 2 + 18)} ${n(yPillowTop + pillowH * 0.32)} Q${n(-pillowW / 2 + 34)} ${n(yPillowTop + pillowH * 0.5)} ${n(-pillowW / 2 + 18)} ${n(yPillowTop + pillowH * 0.68)}" fill="none" stroke="#e8d9be" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${n(pillowW / 2 - 18)} ${n(yPillowTop + pillowH * 0.32)} Q${n(pillowW / 2 - 34)} ${n(yPillowTop + pillowH * 0.5)} ${n(pillowW / 2 - 18)} ${n(yPillowTop + pillowH * 0.68)}" fill="none" stroke="#e8d9be" stroke-width="3" stroke-linecap="round"/>`;
    const quilt = `<g opacity="${n(quiltOpacity)}">` +
      `<rect x="${n(-qw / 2)}" y="${n(yNeck)}" width="${n(qw)}" height="${n(qh)}" rx="20" fill="${decor.fill}" stroke="#263d4a" stroke-width="5"/>` +
      decor.inner +
      `<rect x="${n(-qw / 2 - 3)}" y="${n(yNeck - 2)}" width="${n(qw + 6)}" height="24" rx="10" fill="#fff6e8" stroke="#263d4a" stroke-width="4.5"/>` +
      `</g>`;
    const wrap = inner => `<g transform="translate(${n(anchorX)} ${n(anchorY)})">${inner}</g>`;
    return { bed: wrap(bed), pillow: wrap(pillow), quilt: wrap(quilt) };
  }
  function buildZzzAt(mx, my, sc0, phase) {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const p = (((phase || 0) + i / 3) % 1 + 1) % 1;
      const x = mx + (5 + 22 * p) * sc0 + Math.sin(p * Math.PI * 2) * 6 * sc0;
      const y = my - (10 + 72 * p) * sc0;
      const sc = (0.55 + 0.72 * p) * sc0;
      const op = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1;
      out += `<g transform="translate(${n(x)} ${n(y)}) scale(${n(sc)})" opacity="${n(op)}">` +
        `<path d="M-7 -8 H7 L-7 8 H7" fill="none" stroke="#fff9ee" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M-7 -8 H7 L-7 8 H7" fill="none" stroke="#263d4a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    return out;
  }
  function renderDreamFrame(id, o, prefix) {
    const heroProgress = o.hero === undefined ? 0 : o.hero;
    const isChibi = Boolean(o.isChibi);
    const flipX = Boolean(o.flipX);
    const qOp = o.wrongVerb ? 0.42 : o.quiltOpacity !== undefined ? o.quiltOpacity
      : heroProgress <= 0.001 ? 1
      : heroProgress >= 0.08 ? 0.42
      : 1 - (1 - 0.42) * (heroProgress / 0.08);
    let heroKey, smear = '', impact = '', heroTransform = '';
    if (heroProgress <= 0) {
      heroKey = { ...rawKey(kp.KEYFRAMES[id].keys[0]), id: `${prefix}-hero` };
    } else {
      const snap = sampleSnappyHero(id, heroProgress, {
        smear: o.smear, squash: o.squash,
        skin: o.smearSkin || resolveSkin(o)
      });
      heroKey = { ...snap.key, id: `${prefix}-hero` };
      smear = snap.smear; impact = snap.impact; heroTransform = snap.heroTransform;
    }
    let wrongSweat = '';
    if (o.wrongVerb) {
      const am = airMime(o, resolveSkin(o) || rig.SKINS.hero, rig.skeleton(kp.KEYFRAMES[id].keys[0].pose).hip.x, isChibi);
      heroKey = { ...am.key, id: `${prefix}-hero` };
      wrongSweat = am.sweat;
      heroTransform = am.heroTransform;
      smear = am.smear; impact = am.impact;
    }
    heroKey.pose = o.wrongVerb
      ? { ...heroKey.pose, face: { ...heroKey.pose.face, mood: 0, eyes: 'wide', mouth: 'o' } }
      : sleepPose(heroKey.pose);
    const sk0 = rig.skeleton(kp.KEYFRAMES[id].keys[0].pose);
    const anchorX = sk0.shoulder.x, anchorY = sk0.shoulder.y + 120;
    const anim = getAnimals();
    const charId = charIdOf(o);
    const drawFriend = friendDrawerOf(anim, charId);
    const set = buildSleepSet(anchorX, anchorY, qOp, isChibi, charId);
    const extra = {
      bare: true, smear, heroTransform, impact,
      bed: set.bed, pillow: set.pillow, quilt: set.quilt, theme: charId, sweat: wrongSweat
    };
    if (o.drawHero) extra.drawHero = o.drawHero;
    if (drawFriend) extra.drawFriend = drawFriend;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id}">`;
    const bedG = `<g transform="translate(480 592) scale(0.56) rotate(90) translate(${n(-anchorX)} ${n(-anchorY)})">${scenes.keyBody(id, heroKey, 'hero', undefined, extra)}</g>`;
    out += flipX ? `<g transform="translate(960 0) scale(-1 1)">${bedG}</g>` : bedG;
    const skH = rig.skeleton(heroKey.pose).head;
    const wx = flipX ? (480 - 0.56 * (-(skH.y - anchorY))) : (480 + 0.56 * (-(skH.y - anchorY)));
    const wy = 592 + 0.56 * (skH.x - anchorX);
    out += buildZzzAt(wx + (flipX ? -(isChibi ? 22 : 14) : (isChibi ? 22 : 14)), wy - 8, 0.72, o.zzzPhase);
    const cloudOpacity = o.cloudOpacity === undefined ? 1 : o.cloudOpacity;
    const hasDreamCloud = o.dreamCloud !== null && o.dreamCloud !== undefined;
    if (hasDreamCloud && cloudOpacity > 0) {
      const snap2 = sampleSnappyHero(id, o.dreamCloud, {
        smear: o.smear, squash: o.squash,
        skin: o.smearSkin || resolveSkin(o)
      });
      const cloudKey = { ...snap2.key, id: `${prefix}-cloud` };
      const clip = `${prefix}-cloud-clip`;
      const cloudExtra = { heroInCloud: true, fitBox: BIG_CLOUD_FIT, smear: snap2.smear, heroTransform: snap2.heroTransform, impact: snap2.impact, theme: charId };
      if (o.drawHero) cloudExtra.drawHero = o.drawHero;
      if (drawFriend) cloudExtra.drawFriend = drawFriend;
      out += `<g opacity="${Number(cloudOpacity.toFixed(3))}">` +
        `<g transform="${BIG_CLOUD_TRANSFORM}"><path d="${scenes.cloudShape()}" fill="#fff" stroke="#7a9cc6" stroke-width="3.6" stroke-linejoin="round"/></g>` +
        `<defs><clipPath id="${clip}"><path transform="${BIG_CLOUD_TRANSFORM}" d="${scenes.cloudShape()}"/></clipPath></defs>` +
        `<g clip-path="url(#${clip})">${flipX ? `<g transform="translate(960 0) scale(-1 1)">${scenes.cloudBodyOf(id, cloudKey, cloudExtra)}</g>` : scenes.cloudBodyOf(id, cloudKey, cloudExtra)}</g>` +
        `<g><circle cx="${flipX ? 394 : 566}" cy="464" r="11" fill="#fff" stroke="#7a9cc6" stroke-width="4"/><circle cx="${flipX ? 386 : 574}" cy="485" r="7" fill="#fff" stroke="#7a9cc6" stroke-width="3"/></g></g>`;
    }
    return out + '</svg>';
  }
  const api = { TIMING, normalizeKey, sampleAction, successTime, lastKeyTime, renderFrame, cloudKeyframes, sampleCloudStep, snappyKeys, snappyDuration, sampleSnappyHero, sampleTransition, tvWatchPose, buildTvFrame, buildSweat, sleepPose, buildQuilt, buildZzz, buildSleepSet, buildZzzAt, charIdOf, friendDrawerOf, buildQuiltDecor, hipBounceAmp, HIP_FULL_DISP, tvWatchX, tvStagedProps, buildStageSpotlights, buildWrongBadge, airMime, beatSchedule, sampleBeatHero, pivotScaleTransform, buildImpactSpark, mangaSitPose, feverCheerPose, startsAtK0, mangaStageSpec, drawDirectorChair };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
