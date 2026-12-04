(function (root) {
  'use strict';
  const PI = Math.PI;
  const BASE = Object.freeze({ torso: 120, upper: 72, fore: 68, thigh: 88, shin: 88, head: 28, neck: 50, shoulder: 34, hip: 16, shoe: 7 });
  const SCALE_RANGE = Object.freeze([0.25, 1.15]);
  const GROUND = 676;
  const STICK_WIDTH = 10;
  const rad = degrees => degrees * PI / 180;
  const point = (x, y) => ({ x, y });
  const n = value => Number(value.toFixed(2));
  const coords = p => `${n(p.x)} ${n(p.y)}`;
  const line = (a, b, width, color) => `<path d="M${coords(a)} L${coords(b)}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round"/>`;
  function rot(v, degrees) {
    const r = rad(degrees), c = Math.cos(r), s = Math.sin(r);
    return point(v.x * c - v.y * s, v.x * s + v.y * c);
  }
  function segment(start, length, angle) {
    const r = rad(angle);
    return point(start.x + Math.sin(r) * length, start.y + Math.cos(r) * length);
  }
  function solve(start, target, a, b, side) {
    const dx = target.x - start.x, dy = target.y - start.y;
    const distance = Math.hypot(dx, dy);
    const safe = Math.max(Math.abs(a - b) + 0.0001, Math.min(a + b - 0.0001, distance));
    const ux = distance ? dx / distance : 0, uy = distance ? dy / distance : 1;
    const along = (a * a - b * b + safe * safe) / (2 * safe);
    const across = Math.sqrt(Math.max(0, a * a - along * along)) * side;
    return [point(start.x + ux * along - uy * across, start.y + uy * along + ux * across), point(start.x + ux * safe, start.y + uy * safe)];
  }
  function arm(upper = 0, lower = 0, hand = 'open', upperScale = 1, lowerScale = 1) {
    return { upper: [upper, upperScale], lower: [lower, lowerScale], hand };
  }
  function leg(upper = 0, lower = 0, upperScale = 1, lowerScale = 1) {
    return { upper: [upper, upperScale], lower: [lower, lowerScale] };
  }
  function normalizeYaw(value) {
    const result = ((value % 360) + 540) % 360 - 180;
    return result === -180 ? 180 : result;
  }
  function layerOf(p, side) {
    if (p.layer[side]) return p.layer[side];
    const c = Math.cos(rad(p.yaw)), s = Math.sin(rad(p.yaw));
    if (c < 0) return 'back';
    return (side === 'left' ? s : -s) < -0.3 ? 'back' : 'front';
  }
  const worldAngle = (from, to) => Math.atan2(to.x - from.x, to.y - from.y) * 180 / PI;
  const jointRel = (start, mid, end) => normalizeYaw(worldAngle(mid, end) - worldAngle(start, mid));
  const JOINT_MAX = 165;
  function limitRel(rel, sigma, kind) {
    if (!sigma) return rel;
    const flip = kind === 'elbow' ? sigma * rel < 0 : sigma * rel > 0;
    let v = flip ? -rel : rel;
    if (kind === 'elbow' && sigma * v > JOINT_MAX) v = sigma * JOINT_MAX;
    if (kind === 'knee' && sigma * v < -JOINT_MAX) v = -sigma * JOINT_MAX;
    return v;
  }
  function jointViolation(rel, sigma, kind) {
    if (!sigma) return 0;
    const v = sigma * rel;
    return kind === 'elbow' ? Math.max(0, -v, v - JOINT_MAX) : Math.max(0, -JOINT_MAX - v, v);
  }
  function solveLimb(start, end, joint, target, a, b, sigma, kind, forced) {
    if (forced) return solve(start, target, a, b, forced);
    const dx = end.x - start.x, dy = end.y - start.y;
    const hint = Math.sign(-dy * (joint.x - start.x) + dx * (joint.y - start.y)) || 1;
    const hinted = solve(start, target, a, b, hint);
    if (!sigma) return hinted;
    const scored = [1, -1].map(side => {
      const pair = solve(start, target, a, b, side);
      return { pair, v: jointViolation(jointRel(start, pair[0], pair[1]), sigma, kind) };
    });
    const valid = scored.filter(item => item.v <= 0.5);
    if (valid.length === 2) return hinted;
    if (valid.length === 1) return valid[0].pair;
    return scored.reduce((best, item) => (item.v < best.v ? item : best)).pair;
  }
  function skeleton(p) {
    const k = p.scale, t = p.torso, R = p.rotation, U = p.rotation + p.lean;
    const c = Math.cos(rad(p.yaw)), s = Math.sin(rad(p.yaw)), tk = 0.42 + 0.58 * Math.abs(c);
    const sigma = Math.abs(s) >= 0.3 ? Math.sign(s) : 0;
    const at = (v, angle) => { const q = rot(v, angle); return point(p.x + k * q.x, p.y + k * q.y); };
    const hip = point(p.x, p.y);
    const shoulder = at(point(0, -BASE.torso * t), U);
    const head = at(point(0, -BASE.torso * t - BASE.neck), U);
    const anchors = {
      shoulder: { left: at(point(-BASE.shoulder * c, -BASE.torso * t), U), right: at(point(BASE.shoulder * c, -BASE.torso * t), U) },
      hip: { left: at(point(-BASE.hip * c, 0), R), right: at(point(BASE.hip * c, 0), R) }
    };
    const out = { hip, shoulder, head, headRadius: BASE.head * k, yaw: p.yaw, facing: s, cos: c, rotation: R, upper: U };
    out.torso = [
      at(point(-BASE.shoulder * tk, -BASE.torso * t), U), at(point(BASE.shoulder * tk, -BASE.torso * t), U),
      at(point(BASE.hip * tk, 0), R), at(point(-BASE.hip * tk, 0), R)
    ];
    out.bones = [{ from: hip, to: shoulder, base: BASE.torso, scale: t }];
    out.layers = { left: layerOf(p, 'left'), right: layerOf(p, 'right') };
    for (const side of ['left', 'right']) {
      const a = p.arms[side], upperLength = BASE.upper * a.upper[1] * k, lowerLength = BASE.fore * a.lower[1] * k;
      const shoulderAnchor = anchors.shoulder[side];
      const upperWorld = -U + a.upper[0];
      let elbow = segment(shoulderAnchor, upperLength, upperWorld);
      let hand = segment(elbow, lowerLength, upperWorld + limitRel(normalizeYaw(a.lower[0]), sigma, 'elbow'));
      const handTarget = p.targets[side + 'Hand'];
      if (handTarget) [elbow, hand] = solveLimb(shoulderAnchor, hand, elbow, handTarget, upperLength, lowerLength, sigma, 'elbow', p.ikSide && p.ikSide[side + 'Hand']);
      out[side + 'Shoulder'] = shoulderAnchor; out[side + 'Elbow'] = elbow; out[side + 'Hand'] = hand;
      out.bones.push({ from: shoulderAnchor, to: elbow, base: BASE.upper, scale: a.upper[1] }, { from: elbow, to: hand, base: BASE.fore, scale: a.lower[1] });
      const l = p.legs[side], thighLength = BASE.thigh * l.upper[1] * k, shinLength = BASE.shin * l.lower[1] * k;
      const hipAnchor = anchors.hip[side];
      const thighWorld = -R + l.upper[0];
      let knee = segment(hipAnchor, thighLength, thighWorld);
      let foot = segment(knee, shinLength, thighWorld + limitRel(normalizeYaw(l.lower[0]), sigma, 'knee'));
      const footTarget = p.targets[side + 'Foot'];
      if (footTarget) [knee, foot] = solveLimb(hipAnchor, foot, knee, footTarget, thighLength, shinLength, sigma, 'knee', p.ikSide && p.ikSide[side + 'Foot']);
      out[side + 'Hip'] = hipAnchor; out[side + 'Knee'] = knee; out[side + 'Foot'] = foot;
      out.bones.push({ from: hipAnchor, to: knee, base: BASE.thigh, scale: l.upper[1] }, { from: knee, to: foot, base: BASE.shin, scale: l.lower[1] });
    }
    return out;
  }
  function pose(options = {}) {
    const { arms = {}, legs = {}, head = {}, face = {}, targets = {}, layer = {}, ...rest } = options;
    const p = {
      x: 480, y: 500, scale: 1, yaw: 0, lean: 0, rotation: 0, torso: 1, ground: false,
      ...rest,
      head: { tilt: 0, yaw: 0, ...head },
      arms: { left: { ...arm(-14, -6), ...arms.left }, right: { ...arm(14, 6), ...arms.right } },
      legs: { left: { ...leg(-6, 2), ...legs.left }, right: { ...leg(6, -2), ...legs.right } },
      face: { mood: 1, eyes: 'open', mouth: 'auto', ...face },
      targets: { ...targets }, layer: { ...layer }
    };
    if (p.ground) {
      const ground = p.ground === true ? GROUND : p.ground, feet = skeleton(p);
      p.y += ground - (Math.max(feet.leftFoot.y, feet.rightFoot.y) + BASE.shoe * p.scale);
    }
    return p;
  }
  const SKINS = Object.freeze({
    hero: { ink: '#263d4a', torso: '#f17c68', torsoBack: '#d9654f', sleeve: '#f4a24f', sleeveBack: '#c9792e', flesh: '#ffd6b4', fleshBack: '#e7b592', legs: '#397b8c', legsBack: '#2b6171', shoe: '#263d4a', hair: '#263d4a', stick: false, friend: false },
    friend: { plainHead: true, ink: '#263d4a', torso: '#8fd3c4', torsoBack: '#6fb6a6', sleeve: '#5fa8c9', sleeveBack: '#4a8aab', flesh: '#f2c7a0', fleshBack: '#d9ab86', legs: '#4a5d8f', legsBack: '#3b4b75', shoe: '#4a3b33', hair: '#7a4a2e', stick: false, friend: true },
    stick: { ink: '#263d4a', stick: true, friend: false },
    'stick-friend': { plainHead: true, ink: '#6ca79e', stick: true, friend: true }
  });
  function dirOf(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
    return point(dx / d, dy / d);
  }
  function drawLimb(a, b, width, color, sk, k) {
    if (sk.stick) return line(a, b, STICK_WIDTH * k, sk.ink);
    return line(a, b, (width + 8) * k, sk.ink) + line(a, b, width * k, color);
  }
  function drawHand(hand, elbow, head, shape, sk, k) {
    const d = dirOf(elbow, hand), perp = point(-d.y, d.x), ink = sk.ink;
    const at = (base, along, across = 0) => point(base.x + d.x * along + perp.x * across, base.y + d.y * along + perp.y * across);
    if (sk.stick) {
      if (shape === 'point') return line(hand, at(hand, 20 * k), 6 * k, ink) + `<circle cx="${n(hand.x)}" cy="${n(hand.y)}" r="${n(6 * k)}" fill="${ink}"/>`;
      if (shape === 'palm') return line(at(hand, 0, -12 * k), at(hand, 0, 12 * k), 6 * k, ink);
      if (shape === 'cup') return cupArc(hand, head, 12 * k, ink, 5 * k);
      return `<circle cx="${n(hand.x)}" cy="${n(hand.y)}" r="${n(6 * k)}" fill="${ink}"/>`;
    }
    const body = `<circle cx="${n(hand.x)}" cy="${n(hand.y)}" r="${n(9 * k)}" fill="${sk.flesh}" stroke="${ink}" stroke-width="${n(3 * k)}"/>`;
    if (shape === 'fist') return body + line(at(hand, 4 * k, -6 * k), at(hand, 4 * k, 6 * k), 2.5 * k, ink);
    if (shape === 'point') return line(hand, at(hand, 16 * k), 9 * k, ink) + line(hand, at(hand, 16 * k), 5.5 * k, sk.flesh) + body;
    if (shape === 'palm') {
      const angle = Math.atan2(-d.x, d.y) * 180 / PI;
      return `<rect x="${n(-11 * k)}" y="${n(-9 * k)}" width="${n(22 * k)}" height="${n(18 * k)}" rx="${n(6 * k)}" fill="${sk.flesh}" stroke="${ink}" stroke-width="${n(3 * k)}" transform="translate(${coords(hand)}) rotate(${n(angle)})"/>`;
    }
    if (shape === 'cup') return cupArc(hand, head, 14 * k, ink, 4 * k) + body;
    return body;
  }
  function cupArc(hand, head, radius, ink, width) {
    const open = dirOf(hand, head);
    const pts = [];
    for (let a = 50; a <= 310; a += 20) {
      const v = rot(open, a);
      pts.push(point(hand.x + radius * v.x, hand.y + radius * v.y));
    }
    return `<path d="M${pts.map(coords).join(' L')}" fill="none" stroke="${ink}" stroke-width="${n(width)}" stroke-linecap="round"/>`;
  }
  function drawHead(p, sk, k, mood) {
    if (sk.plainHead) return `<circle r="28" fill="${sk.stick ? '#fff' : sk.flesh}" stroke="${sk.ink}" stroke-width="${sk.stick ? n(STICK_WIDTH * 0.8) : 5}"/>`;
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    const ink = sk.ink, open = 1 - mood, smile = mood;
    let out = '';
    if (!sk.stick) {
      out += `<circle r="28" fill="${back ? sk.hair : sk.flesh}" stroke="${ink}" stroke-width="5"/>`;
      if (!back) out += `<path d="M-25 -9 Q-27 -32 -5 -32 Q18 -34 27 -17 L24 -12 Q9 -16 3 -23 Q-6 -12 -25 -9Z" fill="${sk.hair}"/>`;
      if (profile) out += `<ellipse cx="${n(-14 * s)}" cy="-6" rx="12" ry="22" fill="${sk.hair}"/>`;
    } else {
      out += `<circle r="28" fill="#fff" stroke="${ink}" stroke-width="${n(STICK_WIDTH * 0.8)}"/>`;
    }
    if (back) return out;
    const eyeXs = profile ? [12 * s] : [sx - 10, sx + 10];
    const eye = x => {
      if (p.face.eyes === 'closed' || (p.blink || 0) > 0.5) return `<path d="M${n(x - 5)} -2 q5 5 10 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
      if (p.face.eyes === 'squint') return `<path d="M${n(x - 5)} -2 h10" fill="none" stroke="${ink}" stroke-width="3"/>`;
      return `<circle cx="${n(x)}" cy="-2" r="${p.face.eyes === 'wide' ? 4.2 : 2.7}" fill="${ink}"/>`;
    };
    out += eyeXs.map(eye).join('');
    if (profile) out += `<path d="M${n(26 * s)} -2 L${n(31 * s)} 5 L${n(25 * s)} 7" fill="none" stroke="${ink}" stroke-width="2.5"/>`;
    if (open > 0.01) out += `<path d="M${n(-16 + sx)} -9 l8 3 M${n(8 + sx)} -6 l8 -3" fill="none" stroke="${ink}" stroke-width="3" opacity="${n(open)}"/>`;
    const mx = profile ? 16 * s : sx, mouth = p.face.mouth;
    if (mouth === 'open' || mouth === 'yawn') out += `<ellipse cx="${n(mx)}" cy="12" rx="${mouth === 'yawn' ? 6 : 5}" ry="${mouth === 'yawn' ? 10 : 7}" fill="${ink}"/>`;
    else if (mouth === 'o') out += `<circle cx="${n(mx)}" cy="12" r="4" fill="none" stroke="${ink}" stroke-width="3"/>`;
    else if (mouth === 'pucker') out += `<circle cx="${n(mx + 4 * s)}" cy="12" r="3.2" fill="${ink}"/>`;
    else if (mouth === 'chew') out += `<circle cx="${n(-17)}" cy="8" r="7" fill="${sk.flesh || '#fff'}" stroke="${ink}" stroke-width="3"/><circle cx="17" cy="8" r="7" fill="${sk.flesh || '#fff'}" stroke="${ink}" stroke-width="3"/><path d="M${n(mx - 7)} 12 Q${n(mx)} 16 ${n(mx + 7)} 12" fill="none" stroke="${ink}" stroke-width="3"/>`;
    else {
      out += `<path d="M${n(mx - 9)} ${n(11 + 6 * open)} Q${n(mx)} ${n(21 - 12 * open)} ${n(mx + 10)} ${n(10 + 6 * open)}" fill="none" stroke="${ink}" stroke-width="3" opacity="${n(smile)}"/>`;
      out += `<path d="M${n(mx - 8)} 17 Q${n(mx)} 9 ${n(mx + 8)} 17" fill="none" stroke="${ink}" stroke-width="3" opacity="${n(open)}"/>`;
    }
    return out;
  }
  function footPose(p, s, side) {
    const k = p.scale;
    const ankle = s[side + 'Foot'], knee = s[side + 'Knee'];
    const front = Math.abs(s.facing) <= 0.3;
    const dir = front ? (side === 'left' ? -1 : 1) : (s.facing > 0 ? 1 : -1);
    // Grounded when sole (ankle.y + BASE.shoe * k) touches GROUND (within 4*k tolerance)
    const grounded = (ankle.y + BASE.shoe * k) >= GROUND - 4 * k;
    if (grounded) return { dir: front ? 1 : dir, rot: 0, fx: front ? 1 : dir, fy: 0, grounded: true, front };
    // Unit vector knee -> ankle (shin) and ankle -> knee (U)
    const shin = dirOf(knee, ankle);
    const U = point(-shin.x, -shin.y);
    // Exact 90° forward perpendicular to U in facing direction `dir`
    const F90 = dir > 0 ? point(-U.y, U.x) : point(U.y, -U.x);
    // Start from relaxed horizontal foot (dir, 0)
    let F = point(dir, 0);
    // Express F in the orthonormal anterior/plantar frame (F90, shin): a = anterior, b = plantar.
    // Angle from U stays strictly in [94°, 158°] (4°..68° of plantarflexion past F90).
    const a0 = F.x * F90.x + F.y * F90.y;
    const b0 = F.x * shin.x + F.y * shin.y;
    if (b0 < Math.sin(4 * PI / 180) || (a0 < 0 && b0 <= 0)) {
      // Dorsiflexed past 94°: clamp to 4° plantarflexion past F90
      const c = Math.cos(4 * PI / 180), sn = Math.sin(4 * PI / 180);
      F = point(F90.x * c + shin.x * sn, F90.y * c + shin.y * sn);
    } else if (a0 < Math.cos(68 * PI / 180)) {
      // Hyperextended backwards past the shin: clamp to 68° past F90 (158° from U, toes along the shin)
      const c = Math.cos(68 * PI / 180), sn = Math.sin(68 * PI / 180);
      F = point(F90.x * c + shin.x * sn, F90.y * c + shin.y * sn);
    }
    const rot = Math.atan2(dir * F.y, dir * F.x) * 180 / PI;
    return { dir, rot, fx: F.x, fy: F.y, grounded: false, front };
  }
  function drawFigure(p, skinName = 'hero', part = 'all') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    const sk = SKINS[skinName];
    if (!sk) throw new RangeError('Unknown skin');
    const k = p.scale, s = skeleton(p), mood = p.face.mood;
    const torsoColor = s.cos < 0 ? sk.torsoBack : sk.torso;
    const sleeveOf = side => s.layers[side] === 'back' ? sk.sleeveBack : sk.sleeve;
    const fleshOf = side => s.layers[side] === 'back' ? sk.fleshBack : sk.flesh;
    const legOf = side => s.layers[side] === 'back' ? sk.legsBack : sk.legs;
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const armUpperSvg = side => drawLimb(s[side + 'Shoulder'], s[side + 'Elbow'], 15, sleeveOf(side), sk, k);
    const armLowerSvg = side => drawLimb(s[side + 'Elbow'], s[side + 'Hand'], 12, fleshOf(side), sk, k) +
      drawHand(s[side + 'Hand'], s[side + 'Elbow'], s.head, p.arms[side].hand, sk, k);
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => drawLimb(s[side + 'Hip'], s[side + 'Knee'], 17, legOf(side), sk, k) + drawLimb(s[side + 'Knee'], s[side + 'Foot'], 15, legOf(side), sk, k);
    const shoeOf = side => {
      const ankle = s[side + 'Foot'];
      const fp = footPose(p, s, side);
      if (sk.stick) {
        if (fp.front) return '';
        return line(ankle, point(ankle.x + fp.fx * 14 * k, ankle.y + fp.fy * 14 * k), 6 * k, sk.ink);
      }
      if (fp.front && fp.grounded) return `<ellipse cx="${n(ankle.x + 5 * k)}" cy="${n(ankle.y + 2 * k)}" rx="${n(15 * k)}" ry="${n(7 * k)}" fill="${sk.shoe}"/>`;
      return `<ellipse cx="${n(ankle.x + fp.dir * 10 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(18 * k)}" ry="${n(8 * k)}" fill="${sk.shoe}"${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
    };
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    let torso;
    if (sk.stick) {
      torso = line(s.shoulder, s.hip, STICK_WIDTH * k, sk.ink);
    } else {
      const t = s.torso;
      torso = `<path d="M${coords(t[0])} Q${coords(point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2 - 6 * k))} ${coords(t[1])} L${coords(t[2])} Q${coords(point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2 + 6 * k))} ${coords(t[3])}Z" fill="${torsoColor}" stroke="${sk.ink}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>`;
    }
    const head = `<g transform="translate(${coords(s.head)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k)})">${drawHead(p, sk, k, mood)}</g>`;
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torso + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  const api = { BASE, SCALE_RANGE, GROUND, STICK_WIDTH, SKINS, arm, leg, pose, skeleton, drawFigure, footPose, normalizeYaw, segment, solve, rot, n, coords };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    const repo = root.ActionRepo = root.ActionRepo || {};
    repo.rig = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
