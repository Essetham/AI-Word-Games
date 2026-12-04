(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const kp = isNode ? require('../actions/keyframes.js') : root.ActionRepo.keyposes;
  const sample = isNode ? require('../motion/sample.js') : root.ActionRepo.sample;
  const { clamp, rawKey, sampleSnappyHero, sampleTransition, pivotScaleTransform } = sample;
  const PI = Math.PI;
  const n = v => rig.n(v);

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
  function stuckStateOf(id, k0, opts) {
    const o = opts || {};
    const phase = o.phase === undefined ? (o.sweatPhase || 0) : o.phase;
    const isChibi = Boolean(o.isChibi);
    const key = rawKey(k0);
    if (id === 'wake-up') {
      key.pose = { ...key.pose, face: { ...key.pose.face, mood: 0, eyes: 'closed', mouth: o.wakeMouth === undefined ? 'auto' : o.wakeMouth } };
      const skH = rig.skeleton(key.pose).head;
      const dx = o.zzzDx === undefined ? 16 : o.zzzDx;
      const dy = o.zzzDy === undefined ? -24 : o.zzzDy;
      const scale = o.zzzScale === undefined ? 0.85 : o.zzzScale;
      const phaseScale = o.zzzPhaseScale === undefined ? 0.5 : o.zzzPhaseScale;
      return {
        key, pose: key.pose,
        extra: {
          smear: '', impact: '', heroTransform: '',
          sweat: buildZzzAt(skH.x + dx, skH.y + dy, scale, phase * phaseScale)
        }
      };
    }
    key.pose = { ...key.pose, face: { ...key.pose.face, mood: 0, eyes: 'wide', mouth: 'o' } };
    const jitter = Math.sin(phase * PI * 22) * 2.2;
    return {
      key, pose: key.pose,
      extra: {
        smear: '', impact: '',
        heroTransform: Math.abs(jitter) > 0.1 ? `translate(${n(jitter)} 0)` : '',
        sweat: buildSweat(key.pose, phase, isChibi)
      }
    };
  }
  function watchStateOf(id, k0, opts) {
    const o = opts || {};
    const phase = o.phase === undefined ? (o.watchPhase || 0) : o.phase;
    if (id === 'wake-up') {
      const pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0, eyes: 'closed' } };
      const skH = rig.skeleton(pose).head;
      const dx = o.zzzDx === undefined ? 18 : o.zzzDx;
      const dy = o.zzzDy === undefined ? -24 : o.zzzDy;
      const scale = o.zzzScale === undefined ? 0.85 : o.zzzScale;
      const phaseScale = o.zzzPhaseScale === undefined ? 0.5 : o.zzzPhaseScale;
      return { pose, sweat: buildZzzAt(skH.x + dx, skH.y + dy, scale, phase * phaseScale) };
    }
    const isChibi = Boolean(o.isChibi);
    if (o.wait === 'k0') {
      const pose = { ...k0.pose, face: { ...k0.pose.face, mood: 0 } };
      const scale = o.sweatPhaseScale === undefined ? 1.4 : o.sweatPhaseScale;
      return { pose, sweat: buildSweat(pose, phase * scale, isChibi) };
    }
    const x = o.x === undefined ? 430 : o.x;
    const pose = o.poseFactory ? o.poseFactory(phase) : tvWatchPose(phase, x);
    if (o.sweatPhaseScale === undefined) return { pose, sweat: '' };
    return { pose, sweat: buildSweat(pose, phase * o.sweatPhaseScale, isChibi) };
  }
  function syncPlayerKey(id, o, prefix, heroSkin, baseX, isChibi) {
    const keys = kp.KEYFRAMES[id].keys;
    const stageState = o.stageState || 'stuck';
    const syncP = o.syncProgress === undefined ? 0 : o.syncProgress;
    if (o.wrongVerb) {
      const am = airMime(o, heroSkin, baseX, isChibi);
      return { key: { ...am.key, id: `${prefix}-player` }, extra: { bare: true, showGround: true, smear: am.smear, impact: am.impact, heroTransform: am.heroTransform, sweat: am.sweat } };
    }
    if (stageState === 'stuck') {
      const st = stuckStateOf(id, keys[0], { sweatPhase: o.sweatPhase, isChibi });
      return {
        key: { ...st.key, id: `${prefix}-player` },
        extra: st.extra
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

  const api = {
    quiltThemeOf, quiltMotif, buildQuiltDecor, star4,
    tvWatchPose, mangaSitPose, drawDirectorChair, sleepPose, feverCheerPose, feverStarPath,
    buildSweat, buildQuilt, buildZzz, buildSleepSet, buildZzzAt,
    buildWrongBadge, airMime, qMark, flameSparks,
    stuckStateOf, watchStateOf, syncPlayerKey
  };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.reactions = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
