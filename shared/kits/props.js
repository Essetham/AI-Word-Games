(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const wm = isNode ? require('../actions/worldModels.js') : root.ActionRepo.worldModels;
  const fxKit = isNode ? require('./fx.js') : root.ActionRepo.fx;
  const FX = fxKit.FX;
  const INK = '#263d4a', n = rig.n;
  const BIG = 1.5;
  const P = (d, fill = 'none', stroke = INK, width = 5) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const R = (x, y, w, h, fill, stroke = INK, width = 5, rx = 6) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const C = (x, y, r, fill, stroke = 'none', width = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const E = (x, y, rx, ry, fill, stroke = 'none', width = 0, rotate = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" transform="rotate(${n(rotate)} ${n(x)} ${n(y)})"/>`;
  const G = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const T = (x, y, a = 0, s = 1) => `translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${n(s)})`;
  const heartPath = 'M0 6 C-14 -6 -8 -18 0 -8 C8 -18 14 -6 0 6Z';
  const sparklePath = 'M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z';
  function bear(x, y, scale, blush) {
    return G(T(x, y, 0, scale), `<g stroke="#634638" stroke-width="4"><circle cx="-19" cy="-24" r="9" fill="#dca567"/><circle cx="19" cy="-24" r="9" fill="#dca567"/><ellipse cy="12" rx="27" ry="32" fill="#dca567"/><circle cy="-12" r="23" fill="#eab978"/><circle cx="-8" cy="-16" r="2.5" fill="${INK}"/><circle cx="8" cy="-16" r="2.5" fill="${INK}"/><ellipse cy="-6" rx="8" ry="5" fill="#fff3de"/>${blush ? '<ellipse cx="-15" cy="-6" rx="7" ry="5" fill="#ff8f8a" stroke="none"/><ellipse cx="15" cy="-6" rx="7" ry="5" fill="#ff8f8a" stroke="none"/>' : ''}</g>`);
  }
  function burger(cx, cy, state, uid) {
    const { mask, attr, crumbs } = biteMask(state, uid);
    const body = `<path d="M-42 -4 Q-42 -40 0 -40 Q42 -40 42 -4Z" fill="#f2b064" stroke="${INK}" stroke-width="4"/>` +
      `<path d="M-44 -2 H44 Q48 4 44 8 H-44 Q-48 4 -44 -2Z" fill="#7acb6a" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="-42" y="8" width="84" height="12" rx="5" fill="#8b5a33" stroke="${INK}" stroke-width="3"/>` +
      `<path d="M-42 20 H42 Q42 34 26 34 H-26 Q-42 34 -42 20Z" fill="#f2b064" stroke="${INK}" stroke-width="4"/>`;
    return mask + G(T(cx, cy), `<g${attr}>${body}</g>${crumbs}`);
  }
  function cupAt(x, y, tilt, level) {
    const liquid = level > 0 ? `<path d="M-22 ${n(-30 + 60 * (1 - level))} H22 L18 ${n(30)} H-18 Z" fill="#4f9ee8"/>` : '';
    return G(T(x, y, tilt), `<path d="M-24 -32 H24 L18 32 H-18Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${liquid}<path d="M24 -18 q18 0 14 14 q-4 8 -14 8" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);
  }
  function giftBox(x, y) {
    return G(T(x, y), R(-35, -20, 70, 56, '#ef8f6a') + R(-35, -32, 70, 16, '#f8c36a') + P('M0 -32 V36', 'none', '#fff4df', 7) + C(-10, -40, 9, '#f8c36a', INK, 3) + C(10, -40, 9, '#f8c36a', INK, 3));
  }
  function ballAt(x, y, r, uid = 'd', rot = 0) {
    const rad = a => a * Math.PI / 180;
    const pt = (ang, d) => `${n(d * Math.sin(rad(ang)))} ${n(-d * Math.cos(rad(ang)))}`;
    const centerPent = [0, 72, 144, 216, 288].map(a => pt(a, r * 0.35)).join(' L');
    const seams = [0, 72, 144, 216, 288].map(a => `M${pt(a, r * 0.35)} L${pt(a, r * 0.78)}`).join(' ');
    const edgePatches = [0, 72, 144, 216, 288].map(a => {
      const pts = [a - 18, a, a + 18].map(b => pt(b, b === a ? r * 0.96 : r * 1.12)).join(' L');
      return `<path d="M${pts} Z" fill="${INK}"/>`;
    }).join('');
    return `<g transform="translate(${n(x)} ${n(y)})">` +
      `<defs><clipPath id="ball-${uid}"><circle cx="0" cy="0" r="${n(r)}"/></clipPath></defs>` +
      `<circle cx="0" cy="0" r="${n(r)}" fill="#ffffff"/>` +
      `<g clip-path="url(#ball-${uid})"><g transform="rotate(${n(rot)})">` +
      `<path d="M${n(r * 0.2)} ${n(r * 0.55)} A${n(r)} ${n(r)} 0 0 0 ${n(-r * 0.55)} ${n(r * 0.8)}" fill="#dfe8ee"/>` +
      `<circle cx="0" cy="0" r="${n(r * 1.02)}" fill="#dfe8ee" opacity="0.5" transform="translate(${n(r * 0.18)} ${n(r * 0.18)})"/>` +
      `<circle cx="0" cy="0" r="${n(r)}" fill="#ffffff" opacity="0"/>` +
      edgePatches +
      `<path d="${seams}" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
      `<path d="M${centerPent} Z" fill="${INK}"/>` +
      `</g></g>` +
      `<circle cx="0" cy="0" r="${n(r)}" fill="none" stroke="${INK}" stroke-width="3.8"/>` +
      `</g>`;
  }
  function micAt(x, y, a) {
    return G(T(x, y, a), P('M0 0 V50', 'none', '#56697a', 7) + C(0, -14, 14, '#9fb5c2', INK, 3));
  }
  function directorChairSide() {
    return `<g>${P('M486 676 L570 520 M570 676 L486 520', 'none', '#a97147', 9)}${P('M470 520 H590', 'none', '#a97147', 8)}${R(470, 578, 146, 24, '#2e3c46', INK, 4, 5)}${R(470, 578, 146, 8, '#ef6247', 'none', 0, 3)}${P('M460 676 V418 M482 676 V418', 'none', '#a97147', 8)}${R(456, 416, 26, 162, '#2e3c46', INK, 4, 6)}${R(456, 416, 26, 12, '#ef6247', 'none', 0, 4)}</g>`;
  }
  function chair() {
    return `<g>${R(470, 580, 150, 22, '#c97d4f')}${P('M478 602 V676 M612 602 V676', 'none', '#b9774e', 12)}${R(456, 400, 22, 200, '#c97d4f')}${R(456, 400, 44, 26, '#c97d4f')}</g>`;
  }
  function bed() {
    return `<g>${R(228, 540, 18, 100, '#c9854a', INK, 4, 5)}${R(706, 560, 16, 80, '#b36f38', INK, 4, 5)}${R(235, 600, 480, 40, '#fff4df')}${R(241, 575, 468, 26, '#a9d9d0')}${E(300, 562, 46, 12, '#fff')}${P('M268 556 q32 -8 64 0 M272 566 q28 6 56 0', 'none', '#e3d5c2', 2.5)}</g>`;
  }
  const QUILTS = {
    hero: { fill: '#8ec5e8', deep: '#6ea9d1' },
    panda: { fill: '#7bc683', deep: '#569c60' },
    bunny: { fill: '#f9b5c4', deep: '#e08a9e' },
    fox: { fill: '#f29b5a', deep: '#d47838' },
    shiba: { fill: '#f7d06b', deep: '#d9ad42' },
    frog: { fill: '#6ac4a8', deep: '#499e85' },
    sentai: { fill: '#e05a52', deep: '#b83c34' }
  };
  function quiltMotif(theme, x, y, s) {
    if (theme === 'panda') return G(T(x, y, 0, s), R(-3, -12, 6, 24, '#569c60', INK, 2, 2) + E(-8, -14, 7, 4, '#7bc683', INK, 2, -30) + E(8, -14, 7, 4, '#7bc683', INK, 2, 30));
    if (theme === 'bunny') return G(T(x, y, 0, s), `<path d="M0 -12 L7 10 L-7 10Z" fill="#f58231" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + P('M0 -12 l-5 -7 M0 -12 l1 -8 M0 -12 l6 -6', 'none', '#5db868', 3));
    if (theme === 'fox') return G(T(x, y, 0, s), E(0, 0, 6, 11, '#d47838', INK, 2.5, 35) + P('M4 -8 q6 -4 9 2', 'none', '#a85c28', 2));
    if (theme === 'shiba') return G(T(x, y, 0, s), C(0, 3, 6, '#d9ad42', INK, 2.5) + C(-6, -5, 2.6, '#d9ad42', INK, 2) + C(0, -8, 2.6, '#d9ad42', INK, 2) + C(6, -5, 2.6, '#d9ad42', INK, 2));
    if (theme === 'frog') return G(T(x, y, 0, s), `<path d="M-10 0 A10 10 0 1 1 10 0 L4 0 A4 4 0 1 0 -4 0Z" fill="#499e85" stroke="${INK}" stroke-width="2.5" transform="rotate(-12)"/>`);
    return G(T(x, y, 0, s), `<path d="M0 -11 L3 -3.5 L11 -3.5 L4.5 1.5 L7 10 L0 5 L-7 10 L-4.5 1.5 L-11 -3.5 L-3 -3.5Z" fill="#fff3b0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`);
  }
  function dreamQuilt(theme, x, w) {
    const q = QUILTS[theme] || QUILTS.hero;
    const top = 506, bot = 580;
    const drape = `<path d="M${x} ${top + 22} Q${x} ${top - 6} ${x + 26} ${top} L${x + w - 20} ${top} Q${x + w} ${top + 2} ${x + w} ${top + 24} L${x + w} ${bot} Q${x + w / 2} ${bot + 10} ${x} ${bot}Z" fill="${q.fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    const cuff = `<path d="M${x} ${top + 22} Q${x} ${top - 6} ${x + 26} ${top} L${x + w - 20} ${top} Q${x + w} ${top + 2} ${x + w} ${top + 24} L${x + w} ${top + 36} Q${x + w / 2} ${top + 26} ${x} ${top + 34}Z" fill="#fff6e8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const stitches = P(`M${x + 18} ${top + 52} H${x + w - 18} M${x + 18} ${top + 64} H${x + w - 18}`, 'none', q.deep, 2.5).replace(/stroke-width="2.5"/g, 'stroke-width="2.5" stroke-dasharray="7 6"');
    const motifs = [0.3, 0.62, 0.86].map((f, i) => quiltMotif(theme, x + w * f, top + 58 + (i % 2) * 8, 1)).join('');
    return drape + cuff + stitches + motifs;
  }
  function doorBodyAt(hingeX, p) {
    return `<g transform="translate(${n(hingeX - wm.DOOR.hinge)} 0)">${doorBody(p)}</g>`;
  }
  function doorBody(p) {
    const d = wm.doorPanel(p);
    const frame = R(wm.DOOR.hinge - 10, wm.DOOR.top - 10, wm.DOOR.free - wm.DOOR.hinge + 20, wm.DOOR.bottom - wm.DOOR.top + 10, '#c98e5e', INK, 4, 2);
    const opening = R(wm.DOOR.hinge, wm.DOOR.top, wm.DOOR.free - wm.DOOR.hinge, wm.DOOR.bottom - wm.DOOR.top, '#fff1b0', INK, 4, 0);
    const glow = p > 0 ? R(wm.DOOR.hinge + 6, wm.DOOR.top + 6, wm.DOOR.free - wm.DOOR.hinge - 12, 60, '#fff9d6', 'none', 0, 0) : '';
    const panelPts = [[wm.DOOR.hinge, wm.DOOR.top], [d.free, d.top], [d.free, d.bottom], [wm.DOOR.hinge, wm.DOOR.bottom]].map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
    const panel = `<polygon points="${panelPts}" fill="#8cc8c1" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    return frame + opening + glow + panel + C(d.knob, wm.DOOR.middle, 7, '#f5c955', INK, 3);
  }
  // ---------- themed prop art (Tier 1 & 2) ----------
  const BONE_PATH = 'M-20 -9 C-24 -22 -40 -18 -36 -6 C-34 -2 -32 0 -36 4 C-40 18 -24 22 -20 9 L20 9 C24 22 40 18 36 4 C32 0 34 -2 36 -6 C40 -18 24 -22 20 -9 Z';
  function biteMask(state, uid) {
    const bite = state === 'bite' || state === 'bite2';
    if (!bite) return { mask: '', attr: '', crumbs: '' };
    // 3 overlapping scalloped teeth-bite circles chomping the LEFT / TOP-LEFT (mouth side); bite2 much bigger
    const cs = state === 'bite'
      ? [[-26, -14, 22], [-14, -28, 16], [-30, 8, 16]]
      : [[-18, -10, 30], [-6, -26, 22], [-24, 14, 22]];
    const holes = cs.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/>`).join('');
    const crumbs = [[-34, -30, 2.6], [-40, -6, 2.2], [-26, 20, 2.4], [-44, -20, 1.8]]
      .map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#8b6a4a"/>`).join('') +
      `<path d="M-30 -26 q6 4 4 12 M-36 2 q8 2 10 10" fill="none" stroke="#634638" stroke-width="2.4" stroke-linecap="round"/>`;
    return {
      mask: `<defs><mask id="bite-${uid}"><rect x="-80" y="-80" width="160" height="160" fill="#fff"/>${holes}</mask></defs>`,
      attr: ` mask="url(#bite-${uid})"`,
      crumbs: `<g>${crumbs}</g>`
    };
  }
  function themedFood(theme, cx, cy, state, uid) {
    const { mask, attr, crumbs } = biteMask(state, uid);
    let body = '';
    if (theme === 'panda') {
      body = `<path d="M-16 30 Q-26 -6 -8 -38 Q-2 -48 4 -40 Q20 -14 16 30 Q0 40 -16 30Z" fill="#7bc670" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M-8 -38 Q-2 -48 4 -40 Q8 -34 10 -26 Q0 -30 -8 -38Z" fill="#d8f0a8" stroke="${INK}" stroke-width="3"/>` +
        P('M-16 8 Q0 2 14 6 M-18 20 Q0 14 15 18 M-12 -8 Q0 -12 12 -8', 'none', '#569c60', 3.5);
    } else if (theme === 'bunny') {
      body = `<path d="M-12 -22 Q-24 4 -10 32 Q0 42 10 32 Q24 4 12 -22 Q0 -32 -12 -22Z" fill="#f58231" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        P('M-12 -6 Q0 -11 12 -6 M-13 8 Q0 3 13 8 M-9 22 Q0 18 9 22', 'none', '#d96a1e', 3) +
        `<path d="M0 -26 Q-14 -40 -22 -46 M0 -26 Q0 -44 2 -50 M0 -26 Q12 -42 20 -48" fill="none" stroke="#5db868" stroke-width="6" stroke-linecap="round"/>`;
    } else if (theme === 'shiba') {
      body = `<g transform="rotate(-18) scale(1.05)"><path d="${BONE_PATH}" fill="#fff8eb" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        `<ellipse cx="0" cy="0" rx="14" ry="4" fill="#eadbc4" opacity="0.55"/></g>`;
    } else if (theme === 'fox') {
      body = `<ellipse cx="2" cy="2" rx="24" ry="28" fill="#d97838" stroke="${INK}" stroke-width="4" transform="rotate(-18 2 2)"/>` +
        E(-4, -6, 10, 14, '#f2a866', 'none', 0, -18) +
        `<path d="M14 22 L30 40" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M14 22 L30 40" fill="none" stroke="#fff8eb" stroke-width="7" stroke-linecap="round"/>` +
        C(31, 42, 6, '#fff8eb', INK, 3);
    } else if (theme === 'frog') {
      body = `<path d="M-32 14 Q0 40 32 14 L32 2 Q0 24 -32 2Z" fill="#4db05c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M-32 2 Q0 24 32 2 L30 -2 Q0 18 -30 -2Z" fill="#d9f4b8"/>` +
        `<path d="M-30 -2 Q0 -36 30 -2 Q0 18 -30 -2Z" fill="#ef5b5b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        [[-12, -6], [2, -12], [14, -4], [-2, 2]].map(([sx, sy]) => E(sx, sy, 2.4, 3.6, INK)).join('');
    }
    return mask + G(T(cx, cy), `<g${attr}>${body}</g>${crumbs}`);
  }
  function plushie(theme, x, y, scale, blush) {
    const cheeks = blush ? '<ellipse cx="-15" cy="-2" rx="7" ry="5" fill="#ff8f8a" stroke="none"/><ellipse cx="15" cy="-2" rx="7" ry="5" fill="#ff8f8a" stroke="none"/>' : '';
    const eyes = '<circle cx="-8" cy="-10" r="2.5" fill="#263d4a"/><circle cx="8" cy="-10" r="2.5" fill="#263d4a"/>';
    let body = '';
    if (theme === 'panda') {
      body = `<path d="M-16 32 Q-26 -2 -6 -34 Q0 -44 8 -34 Q24 -2 16 32 Q0 42 -16 32Z" fill="#8ed084" stroke="#634638" stroke-width="4" stroke-linejoin="round"/>` +
        P('M-14 6 Q0 0 14 4 M-15 18 Q0 12 15 16', 'none', '#569c60', 3) + eyes + cheeks;
    } else if (theme === 'bunny') {
      body = `<path d="M-12 -8 Q-24 12 -10 34 Q0 44 10 34 Q24 12 12 -8 Q0 -18 -12 -8Z" fill="#f59a4e" stroke="#634638" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M0 -12 Q-10 -26 -18 -30 M0 -12 Q2 -28 4 -32 M0 -12 Q10 -26 16 -30" fill="none" stroke="#5db868" stroke-width="6" stroke-linecap="round"/>` + eyes + cheeks;
    } else if (theme === 'shiba') {
      body = `<g transform="rotate(-18) scale(0.95)"><path d="${BONE_PATH}" fill="#fff3da" stroke="#634638" stroke-width="4" stroke-linejoin="round"/></g>` +
        `<path d="M-6 -26 l-12 -8 l2 12 Z M6 -26 l12 -8 l-2 12 Z" fill="#ff85a9" stroke="#634638" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-26" r="4" fill="#ee5b88" stroke="#634638" stroke-width="2"/>` + eyes + cheeks;
    } else if (theme === 'fox') {
      body = `<ellipse cx="0" cy="8" rx="22" ry="24" fill="#ffd66d" stroke="#634638" stroke-width="4"/>` +
        `<circle cx="0" cy="-14" r="15" fill="#ffd66d" stroke="#634638" stroke-width="4"/>` +
        `<path d="M-4 -12 L10 -9 L-4 -5Z" fill="#f58231" stroke="#634638" stroke-width="2" stroke-linejoin="round"/>` +
        E(-20, 6, 7, 11, '#f5c955', '#634638', 2.5, -20) + E(20, 6, 7, 11, '#f5c955', '#634638', 2.5, 20) + eyes + cheeks;
    } else if (theme === 'frog') {
      body = `<ellipse cx="0" cy="10" rx="24" ry="20" fill="#ffd66d" stroke="#634638" stroke-width="4"/>` +
        `<circle cx="6" cy="-12" r="14" fill="#ffd66d" stroke="#634638" stroke-width="4"/>` +
        `<path d="M12 -16 Q26 -14 24 -6 Q14 -4 10 -8Z" fill="#f58231" stroke="#634638" stroke-width="2.5" stroke-linejoin="round"/>` +
        P('M2 -26 q4 -8 8 -2', 'none', '#634638', 3) +
        '<circle cx="2" cy="-14" r="2.5" fill="#263d4a"/>' + cheeks;
    }
    return G(T(x, y, 0, scale), `<g>${body}</g>`);
  }
  function themedSwing(theme, P0, seatAt, ux, uy) {
    if (theme === 'panda') {
      const pole = x => P(`M${x} 676 V296`, 'none', INK, 15) + P(`M${x} 676 V296`, 'none', '#6fb37a', 10) +
        [640, 580, 520, 460, 400, 340].map(y => P(`M${x - 7} ${y} H${x + 7}`, 'none', '#569c60', 3)).join('');
      const leaves = E(508, 282, 16, 7, '#5db868', INK, 2, -25) + E(752, 278, 16, 7, '#5db868', INK, 2, 25);
      const beam = R(490, 288, 280, 16, '#6fb37a', INK, 4, 6);
      const rope = P(`M${n(P0.x)} ${n(P0.y)} L${n(seatAt.x)} ${n(seatAt.y)}`, 'none', '#8b6244', 5);
      const ang = Math.atan2(uy, ux) * 180 / Math.PI + 90;
      const ticks = [];
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 360;
        const rad = a * Math.PI / 180;
        const x1 = Math.cos(rad) * 38, y1 = Math.sin(rad) * 30;
        const x2 = Math.cos(rad) * 44, y2 = Math.sin(rad) * 36;
        ticks.push(`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="#7d91a0" stroke-width="3" stroke-linecap="round"/>`);
      }
      const tireBack = G(T(seatAt.x, seatAt.y, ang),
        E(0, 0, 42, 34, '#3d4c58', INK, 4.5) + ticks.join('') + E(0, 0, 22, 16, 'none', '#7d91a0', 3.5));
      const tireFront = G(T(seatAt.x, seatAt.y, ang),
        `<path d="M-38 8 Q0 30 38 8" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>` +
        `<path d="M-38 8 Q0 30 38 8" fill="none" stroke="#3d4c58" stroke-width="12" stroke-linecap="round"/>` +
        `<path d="M-30 12 Q0 26 30 12" fill="none" stroke="#7d91a0" stroke-width="3" stroke-linecap="round"/>`);
      return { back: pole(500) + pole(760) + leaves + beam + rope + tireBack, front: tireFront };
    }
    if (theme === 'frog') {
      const trunk = `<path d="M776 676 Q768 500 782 300" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M776 676 Q768 500 782 300" fill="none" stroke="#7c5f43" stroke-width="14" stroke-linecap="round"/>`;
      const branch = `<path d="M485 296 Q620 276 782 300" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M485 296 Q620 276 782 300" fill="none" stroke="#8a6f4d" stroke-width="10" stroke-linecap="round"/>`;
      const canopy = C(560, 262, 44, '#5db868', INK, 4) + C(640, 246, 52, '#6fc77a', INK, 4) + C(720, 262, 44, '#5db868', INK, 4);
      const vine = P(`M${n(P0.x)} ${n(P0.y)} L${n(seatAt.x)} ${n(seatAt.y)}`, 'none', '#5aa469', 5.5);
      const buds = [0.35, 0.65].map(f => C(P0.x + (seatAt.x - P0.x) * f + 5, P0.y + (seatAt.y - P0.y) * f, 4, '#8fd8a0', INK, 1.5)).join('');
      const pad = `<path d="M${n(seatAt.x - 30)} ${n(seatAt.y)} Q${n(seatAt.x)} ${n(seatAt.y - 16)} ${n(seatAt.x + 30)} ${n(seatAt.y)} Q${n(seatAt.x)} ${n(seatAt.y + 12)} ${n(seatAt.x - 30)} ${n(seatAt.y)}Z" fill="#5db868" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        P(`M${n(seatAt.x)} ${n(seatAt.y - 10)} L${n(seatAt.x)} ${n(seatAt.y + 6)} M${n(seatAt.x - 16)} ${n(seatAt.y - 6)} L${n(seatAt.x + 16)} ${n(seatAt.y - 6)}`, 'none', '#4a9e55', 2.5);
      return { back: trunk + branch + canopy + vine + buds + pad, front: '' };
    }
    // fox / bunny / shiba: tree trunk + branch + vine + wood plank
    const trunk = R(755, 292, 45, 384, '#8a6f4d', INK, 4, 10) + P('M768 340 V620 M786 330 V640', 'none', '#755a3c', 4);
    const crown = C(730, 268, 52, '#6fb37a', INK, 4) + C(792, 240, 58, '#7fc08a', INK, 4) + C(846, 278, 44, '#6fb37a', INK, 4);
    const branch = `<path d="M485 300 Q630 282 772 316" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M485 300 Q630 282 772 316" fill="none" stroke="#8a6f4d" stroke-width="11" stroke-linecap="round"/>`;
    const vine = P(`M${n(P0.x)} ${n(P0.y)} L${n(seatAt.x)} ${n(seatAt.y)}`, 'none', '#5aa469', 5.5);
    const leaflets = [0.3, 0.55, 0.8].map(f => E(P0.x + (seatAt.x - P0.x) * f + 4, P0.y + (seatAt.y - P0.y) * f, 6, 3.4, '#6fb37a', INK, 1.2, 30)).join('');
    const plank = P(`M${n(seatAt.x - 30 * uy)} ${n(seatAt.y + 30 * ux)} L${n(seatAt.x + 30 * uy)} ${n(seatAt.y - 30 * ux)}`, 'none', INK, 17) +
      P(`M${n(seatAt.x - 30 * uy)} ${n(seatAt.y + 30 * ux)} L${n(seatAt.x + 30 * uy)} ${n(seatAt.y - 30 * ux)}`, 'none', '#c9854a', 12);
    return { back: trunk + crown + branch + vine + leaflets + plank, front: '' };
  }
  function themedSeat(theme) {
    if (theme === 'panda') {
      const pole = (x1, y1, x2, y2, w) => P(`M${x1} ${y1} L${x2} ${y2}`, 'none', INK, w + 5) + P(`M${x1} ${y1} L${x2} ${y2}`, 'none', '#6fb37a', w);
      return `<g>${R(470, 580, 150, 22, '#7bc67c', INK, 4, 6)}` +
        pole(482, 602, 482, 676, 8) + pole(608, 602, 608, 676, 8) +
        pole(478, 580, 470, 420, 9) + R(452, 408, 60, 20, '#7bc67c', INK, 4, 8) +
        P('M474 470 H496 M472 520 H494', 'none', '#569c60', 3) +
        E(500, 414, 14, 6, '#5db868', INK, 2, -20) + `</g>`;
    }
    if (theme === 'frog') {
      return `<g>${P('M520 608 Q516 640 518 676 M580 608 Q584 640 582 676', 'none', '#4a9e55', 9)}` +
        E(545, 668, 60, 8, 'none', '#7fd1c8', 3) + E(545, 676, 84, 9, 'none', '#7fd1c8', 3) +
        `<path d="M470 584 Q545 556 620 584 Q612 608 545 610 Q478 608 470 584Z" fill="#5db868" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>` +
        P('M545 566 V604 M500 576 L520 600 M590 576 L570 600', 'none', '#4a9e55', 3) +
        `<path d="M600 560 q4 -16 12 -18 q8 2 6 16 q-8 8 -18 2Z" fill="#ff8fab" stroke="${INK}" stroke-width="3"/></g>`;
    }
    // fox / bunny / shiba: tree stump
    return `<g>${R(480, 580, 130, 96, '#a9703f', INK, 4, 10)}` +
      E(545, 580, 65, 14, '#c99058', INK, 4) +
      E(545, 580, 44, 9, 'none', '#8a5c32', 3) + E(545, 580, 24, 5, 'none', '#8a5c32', 2.5) +
      P('M496 604 V660 M520 606 V668 M576 606 V668 M596 604 V656', 'none', '#8a5c32', 3.5) +
      P('M610 580 q10 -20 22 -22', 'none', '#5db868', 5) + E(632, 556, 8, 4.5, '#5db868', INK, 1.5, -30) + `</g>`;
  }
  function themedCanvasArt(theme, level) {
    let out = '';
    if (theme === 'panda') {
      if (level >= 2) out += P('M680 460 V380 M680 420 h10 M680 400 h10', 'none', '#5db868', 6) + P('M720 460 V400', 'none', '#6fb37a', 5) + E(692, 384, 12, 5, '#5db868', INK, 2, -25) + E(712, 396, 11, 5, '#6fb37a', INK, 2, 20);
      if (level >= 3) out += `<path d="M655 462 q4 -16 12 -16 q10 0 12 16 q-12 8 -24 0Z" fill="#d8f0a8" stroke="#569c60" stroke-width="3"/>`;
    } else if (theme === 'bunny') {
      if (level >= 2) out += `<path d="M688 430 q-8 10 -3 26 q6 8 12 0 q7 -16 1 -26 q-6 -6 -10 0Z" fill="#f58231" stroke="${INK}" stroke-width="3"/>` + P('M692 428 q-4 -12 -10 -16 M694 428 q2 -12 8 -16', 'none', '#5db868', 4);
      if (level >= 3) out += P('M655 460 q6 -12 12 0 M715 462 q6 -12 12 0 M735 458 q6 -12 12 0', 'none', '#5db868', 3.5) + C(660, 400, 3, '#f5c955') + C(745, 380, 3, '#f5c955');
    } else if (theme === 'shiba') {
      if (level >= 2) out += `<g transform="translate(697 420) rotate(-18) scale(0.62)"><path d="${BONE_PATH}" fill="#fff8eb" stroke="${INK}" stroke-width="4"/></g>`;
      if (level >= 3) out += C(665, 445, 5, '#c9854a') + C(655, 455, 5, '#c9854a') + C(675, 455, 5, '#c9854a') + C(665, 462, 6, '#c9854a') + `<path d="M740 390 c-8 -8 -4 -16 0 -10 c4 -6 8 2 0 10Z" fill="#ef6f7e"/>`;
    } else if (theme === 'fox') {
      if (level >= 2) out += C(668, 368, 16, '#ffd66d', INK, 3) + `<path d="M700 430 L716 396 L732 430Z" fill="#4e9e5f" stroke="${INK}" stroke-width="3"/>` + `<path d="M722 430 L736 402 L750 430Z" fill="#5db868" stroke="${INK}" stroke-width="3"/>`;
      if (level >= 3) out += P('M650 452 q30 -18 100 -6', 'none', '#8a6f4d', 4) + P('M650 462 q40 -12 100 -4', 'none', '#a9703f', 3);
    } else if (theme === 'frog') {
      if (level >= 2) out += E(700, 430, 26, 10, '#5db868', INK, 3) + `<path d="M700 428 q-14 -4 -16 -18 q8 -2 12 4 q2 -10 10 -12 q6 6 2 14 q8 -4 12 2 q-6 12 -20 10Z" fill="#ff8fab" stroke="${INK}" stroke-width="3"/>`;
      if (level >= 3) out += P('M650 452 q10 -8 20 0 t20 0 t20 0 M660 462 q10 -8 20 0 t20 0', 'none', '#58bdd1', 3.5);
    }
    return out;
  }
  function themedBroom(theme, b, sel) {
    if (theme === 'panda') {
      return P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', INK, 13) +
        P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#6fb37a', 8) +
        [0.3, 0.6].map(f => C(b.x + (sel.blade.x - b.x) * f, b.y + (sel.blade.y - b.y) * f, 5.5, 'none', '#569c60', 2.5)).join('') +
        G(T(sel.blade.x, sel.blade.y, b.a), `<path d="M-12 -4 H12 L34 24 H-34Z" fill="#d9c47a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + P('M-22 8 L-26 24 M-11 10 L-13 24 M0 10 V24 M11 10 L13 24 M22 8 L26 24', 'none', '#b8a056', 3.5));
    }
    if (theme === 'frog') {
      return P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', INK, 12) +
        P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#4a9e55', 7) +
        G(T(sel.blade.x, sel.blade.y, b.a), `<path d="M-10 -4 H10 Q34 8 34 24 Q0 34 -34 24 Q-34 8 -10 -4Z" fill="#5db868" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + P('M0 2 V28 M-16 8 L-8 26 M16 8 L8 26', 'none', '#4a9e55', 3));
    }
    // fox / bunny / shiba: rustic twig broom
    return P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#a97147', 10) +
      G(T(sel.blade.x, sel.blade.y, b.a), `<path d="M-14 -6 H14 L32 26 H-32Z" fill="#c9975e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        P('M-22 10 V26 M-11 12 V26 M0 12 V26 M11 12 V26 M22 10 V26', 'none', '#8a6f4d', 4) +
        E(-14, 6, 7, 3.5, '#6fb37a', INK, 1.2, -20) + E(12, 4, 7, 3.5, '#7fc08a', INK, 1.2, 25) +
        P('M-14 -6 Q0 -12 14 -6', 'none', '#d94e34', 4));
  }
  function themedMat(theme) {
    if (theme === 'panda') {
      return R(500, 640, 320, 36, '#d9c47a', INK, 4, 6) +
        [530, 560, 590, 620, 650, 680, 710, 740, 770, 800].map(x => P(`M${x} 640 V676`, 'none', '#b8a056', 2.5)).join('') +
        P('M500 640 H820 M500 676 H820', 'none', '#569c60', 4);
    }
    if (theme === 'frog') {
      return R(500, 640, 320, 36, '#5db868', INK, 4, 8) +
        [545, 590, 635, 680, 725, 770].map(x => P(`M${n(x)} 642 L${n(x - 14)} 674 M${n(x)} 642 L${n(x + 14)} 674`, 'none', '#8fd8a0', 2.5)).join('');
    }
    return R(500, 640, 320, 36, '#7fc67a', INK, 4, 6) +
      [530, 570, 610, 650, 690, 730, 770, 800].map(x => P(`M${x} 676 q2 -12 6 -16 M${x + 6} 676 q4 -10 8 -12`, 'none', '#5aa469', 3)).join('') +
      C(560, 656, 4, '#fff', INK, 1.5) + C(700, 662, 4, '#fff', INK, 1.5) + C(630, 652, 4, '#ffd66d', INK, 1.5) + C(780, 656, 4, '#ffd66d', INK, 1.5);
  }
  function themedGiftBox(theme, x, y) {
    const wraps = {
      panda: ['#7bc683', '#f5b324'], bunny: ['#f9b5c4', '#f5d76e'], fox: ['#2d8c9e', '#f2853d'],
      shiba: ['#7ab6d9', '#ef6247'], frog: ['#f5d76e', '#5db868']
    };
    const [wrap, ribbon] = wraps[theme] || ['#ef8f6a', '#f8c36a'];
    return G(T(x, y), R(-35, -20, 70, 56, wrap) + R(-35, -32, 70, 16, ribbon) + P('M0 -32 V36', 'none', '#fff4df', 7) + C(-10, -40, 9, ribbon, INK, 3) + C(10, -40, 9, ribbon, INK, 3));
  }
  function themedCharm(theme) {
    if (theme === 'panda') return `<path d="M-4 12 Q-7 2 -2 -8 Q1 -12 4 -8 Q9 2 6 12 Q1 16 -4 12Z" fill="#7bc670" stroke="${INK}" stroke-width="2.5"/>`;
    if (theme === 'bunny') return `<path d="M-3 0 Q-7 8 -2 14 Q1 17 4 14 Q8 8 5 0 Q1 -3 -3 0Z" fill="#f58231" stroke="${INK}" stroke-width="2.5"/>` + P('M1 -2 q-2 -6 -5 -8 M2 -2 q2 -6 5 -7', 'none', '#5db868', 2.5);
    if (theme === 'shiba') return `<g transform="rotate(-18) scale(0.28)"><path d="${BONE_PATH}" fill="#fff8eb" stroke="${INK}" stroke-width="6"/></g>`;
    if (theme === 'fox') return C(0, 4, 8, '#f5b324', INK, 2.5) + P('M-3 0 q3 -5 6 0', 'none', INK, 2) + C(0, 8, 2.5, INK);
    if (theme === 'frog') return `<path d="M-7 8 L-7 0 L-3 4 L0 -2 L3 4 L7 0 L7 8Z" fill="#f5b324" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return '';
  }
  function themedTreasure(theme, x, y) {
    let body = '';
    if (theme === 'panda') body = `<path d="M-10 24 Q-16 0 -4 -22 Q0 -28 5 -22 Q15 0 10 24 Q0 30 -10 24Z" fill="#f5c955" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + P('M-9 6 Q0 2 9 5 M-8 14 Q0 10 9 13', 'none', '#d9ad42', 2.5);
    else if (theme === 'bunny') body = `<path d="M-7 -6 Q-14 8 -5 24 Q0 30 6 24 Q14 8 8 -6 Q0 -12 -7 -6Z" fill="#f5c955" stroke="${INK}" stroke-width="3.5"/>` + P('M0 -8 q-3 -10 -8 -13 M1 -8 q3 -10 8 -12', 'none', '#d9ad42', 3.5);
    else if (theme === 'shiba') body = `<g transform="rotate(-18) scale(0.72)"><path d="${BONE_PATH}" fill="#f5c955" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
    else if (theme === 'fox') body = E(0, 4, 13, 17, '#f5c955', INK, 3.5) + `<path d="M-8 -8 Q0 -20 8 -8 Q4 -12 0 -11 Q-4 -12 -8 -8Z" fill="#d9ad42" stroke="${INK}" stroke-width="2.5"/>` + P('M0 -14 v-6', 'none', INK, 3);
    else if (theme === 'frog') body = `<path d="M-16 12 L-16 -6 L-7 2 L0 -12 L7 2 L16 -6 L16 12Z" fill="#f5c955" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + C(0, 4, 4, '#ef6247', INK, 2);
    return G(T(x, y, 0, 1.3), body + C(0, 0, 30, 'none', '#fff3a0', 3));
  }
  function farOpenDoor(side) {
    // crisp open 3D door matching doorBody's visual language
    if (side === 'far-left') {
      return `<g>` +
        R(86, 446, 64, 116, '#c98e5e', INK, 3.5, 3) +
        R(94, 454, 48, 108, '#fff1b0', INK, 2.5, 2) +
        R(94, 454, 48, 26, '#fff9d6', 'none', 0, 0) +
        `<path d="M145 454 L116 434 L116 574 L145 562 Z" fill="#8cc8c1" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
        C(122, 504, 4, '#f5c955', INK, 2) +
        `</g>`;
    }
    return `<g>` +
      R(810, 446, 64, 116, '#c98e5e', INK, 3.5, 3) +
      R(818, 454, 48, 108, '#fff1b0', INK, 2.5, 2) +
      R(818, 454, 48, 26, '#fff9d6', 'none', 0, 0) +
      `<path d="M815 454 L844 434 L844 574 L815 562 Z" fill="#8cc8c1" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
      C(838, 504, 4, '#f5c955', INK, 2) +
      `</g>`;
  }

  function propRenderer0(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.bed) back += bed();
        if (p.sun) back += (id === 'sleep' || id === 'sleep-loop') ? P('M832 390 a46 46 0 1 0 0 92 a34 34 0 1 1 0 -92Z', '#fff3b0', INK, 4) : R(760, 360, 140, 150, '#dff3ff', INK, 5, 4) + C(830, 430, 34, '#ffd55f', INK, 3);
        if (p.clock) back += R(728, 500, 46, 46, '#fff8e8', INK, 4, 6) + C(751, 523, 15, '#fff', INK, 3) + P('M751 523 V512 M751 523 l8 4', 'none', INK, 3);
        if (p.clock === 'ring') back += P('M700 470 q-16 -12 -4 -28 M790 470 q16 -12 4 -28', 'none', '#ef6f56', 5);
        if (p.blanket === 'over') front += dreamQuilt(th || 'hero', 300, 340);
        if (p.blanket === 'legs') front += dreamQuilt(th || 'hero', 430, 214);
    } while (false);
    return { back, front };
  }

  function propRenderer1(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.tree) back += `<g>${R(800, 380, 20, 120, '#8b6244')}${C(810, 330, 56, '#6fb37a', INK, 4)}${C(765, 355, 40, '#7fc08a', INK, 4)}${C(852, 352, 40, '#7fc08a', INK, 4)}</g>`;
        if (p.bird === 'sit') back += `<g>${E(806, 292, 16, 11, '#ffd66d', INK, 3)}${C(822, 282, 9, '#ffd66d', INK, 3)}${P('M830 282 l10 2 -10 4', 'none', INK, 3)}</g>`;
        if (p.sight) front += P(`M${n(H.head.x + 22)} ${n(H.head.y - 4)} L806 292`, 'none', INK, 3).replace('stroke-width="3"', 'stroke-width="3" stroke-dasharray="7 9"');
    } while (false);
    return { back, front };
  }

  function propRenderer2(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.bush) back += `<g>${C(650, 500, 46, '#6fb37a', INK, 4)}${C(700, 480, 52, '#7fc08a', INK, 4)}${C(748, 510, 40, '#6fb37a', INK, 4)}</g>`;
        const wing = (x, y, s) => G(T(x, y, 0, s),
          E(-22, -10, 22, 17, '#ff9f6b', INK, 3, -28) + E(22, -10, 22, 17, '#ff9f6b', INK, 3, 28) +
          E(-15, 12, 13, 10, '#ffd66d', INK, 3, -30) + E(15, 12, 13, 10, '#ffd66d', INK, 3, 30) +
          C(-18, -12, 4.5, '#ffd66d') + C(18, -12, 4.5, '#ffd66d') +
          C(-26, -16, 2.2, '#fff', 'none', 0) + C(26, -16, 2.2, '#fff', 'none', 0) +
          C(-13, 12, 2.6, '#ff9f6b') + C(13, 12, 2.6, '#ff9f6b') +
          E(0, 2, 4.5, 15, INK) + C(0, -14, 4.5, INK) +
          P('M-2 -17 q-8 -9 -13 -10 M2 -17 q8 -9 13 -10', 'none', INK, 2.5) +
          C(-15, -27, 2, INK) + C(15, -27, 2, INK));
        if (p.butterfly === 'hidden') back += wing(700, 500, 0.6);
        if (p.butterfly === 'out') front += wing(700, 300, 1);
        if (p.butterfly === 'far') front += wing(764, 250, 0.7);
    } while (false);
    return { back, front };
  }

  function propRenderer3(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const on = p.tv === 'on';
        if (p.sofa || p.tv) back += `<g>${R(296, 440, 94, 130, '#e58f86', INK, 4, 14)}${R(300, 560, 220, 52, '#f0a8a0', INK, 4, 14)}${R(700, 320, 180, 124, '#2b3a48', INK, 4, 8)}${R(712, 332, 156, 96, on ? '#bfe9ff' : '#9fb5c2', 'none', 0, 4)}${R(770, 444, 50, 22, '#56697a')}</g>`;
        if (on) back += C(760, 380, 14, '#ef6f7e', INK, 3) + C(820, 400, 8, '#ffd66d', INK, 2);
        if (p.popcorn === 'hand') front += G(T(H.rightHand.x, H.rightHand.y), R(-22, -6, 44, 36, '#ef8f6a', INK, 3, 4) + C(-10, -12, 8, '#fff8e8', INK, 2) + C(4, -18, 8, '#fff8e8', INK, 2) + C(12, -8, 7, '#fff8e8', INK, 2));
        if (p.remote === 'lap') front += G(T(440, 565, -10), R(-7, -16, 14, 34, '#56697a', INK, 3, 3));
        if (p.remote === 'hand') front += G(T(H.rightHand.x, H.rightHand.y, 60), R(-7, -16, 14, 34, '#56697a', INK, 3, 3));
    } while (false);
    return { back, front };
  }

  function propRenderer4(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.table) back += `<g>${R(580, 548, 140, 14, '#c9975e')}${P('M596 562 V676 M704 562 V676', 'none', '#c9975e', 10)}</g>`;
        if (p.radio) back += `<g>${R(606, 486, 96, 66, '#ff8a65', INK, 4, 12)}${C(644, 519, 20, '#fff3de', INK, 3)}${R(676, 496, 20, 12, p.radio === 'on' ? '#5fd06a' : '#8fa1ab', INK, 2, 3)}</g>`;
        if (p.arcs) {
          const ear = { x: H.head.x + 26, y: H.head.y + 6 }, mid = { x: (ear.x + 600) / 2, y: 470 };
          front += FX.wave({ x: mid.x, y: mid.y, a: 180, s: 1.3 }) + FX.wave({ x: mid.x + 36, y: mid.y - 6, a: 180, s: 1.6 });
        }
    } while (false);
    return { back, front };
  }

  function propRenderer5(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.mic && p.micAt) {
          if (p.micAt.stand) front += P('M' + n(p.micAt.x - 18) + ' 676 H' + n(p.micAt.x + 18), 'none', '#56697a', 6);
          front += micAt(p.micAt.x, p.micAt.y, p.micAt.a);
        } else if (p.mic) front += micAt(H.rightHand.x, H.rightHand.y, p.mic === 'mouth' ? 20 : -10);
    } while (false);
    return { back, front };
  }

  function propRenderer6(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (!p.swing) break;
        const s = p.swing;
        const g = wm.swingGeometry(s.a);
        const P0 = wm.SWING.pivot;
        const seatAt = s.empty ? { x: P0.x, y: P0.y + wm.SWING.length } : { x: (g.ropeEnds[0].x + g.ropeEnds[1].x) / 2, y: (g.ropeEnds[0].y + g.ropeEnds[1].y) / 2 };
        const len = Math.hypot(seatAt.x - P0.x, seatAt.y - P0.y), ux = (seatAt.x - P0.x) / len, uy = (seatAt.y - P0.y) / len;
        if (th) {
          const sw = themedSwing(th, P0, seatAt, ux, uy);
          back += sw.back; front += sw.front;
          break;
        }
        back += `<g>${P('M500 676 V300 M760 676 V300', 'none', '#c97d4f', 10)}${R(490, 288, 280, 16, '#c97d4f')}</g>`;
        back += P(`M${n(P0.x)} ${n(P0.y)} L${n(seatAt.x)} ${n(seatAt.y)}`, 'none', '#8b6244', 5);
        back += P(`M${n(seatAt.x - 26 * uy)} ${n(seatAt.y + 26 * ux)} L${n(seatAt.x + 26 * uy)} ${n(seatAt.y - 26 * ux)}`, 'none', '#e9764f', 14);
    } while (false);
    return { back, front };
  }

  function propRenderer7(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.easel) back += `<g>${P('M700 470 L650 690 M700 470 L750 690 M660 600 H740', 'none', '#8b6244', 9)}${R(640, 320, 120, 150, '#fffaf0', INK, 5, 3)}</g>`;
        if (th) {
          if (p.canvas >= 2) back += themedCanvasArt(th, p.canvas);
        } else {
          if (p.canvas >= 2) back += `<g>${C(690, 380, 22, '#ffd66d', INK, 3)}${P('M650 440 L650 412 L690 412 L690 440 Z M650 412 L670 396 L690 412', 'none', '#397b8c', 4)}</g>`;
          if (p.canvas >= 3) back += P('M655 455 q20 -10 30 0 t30 0', 'none', '#f17868', 4);
        }
        if (p.pencil === 'hand') front += P(`M${n(p.pencilAt ? p.pencilAt.x : H.rightHand.x)} ${n(p.pencilAt ? p.pencilAt.y : H.rightHand.y)} l-22 -16`, 'none', '#397b8c', 9);
    } while (false);
    return { back, front };
  }

  function propRenderer8(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const mid = { x: (H.leftHand.x + H.rightHand.x) / 2, y: (H.leftHand.y + H.rightHand.y) / 2 };
        const fp = p.at || mid;
        if (p.burger) {
          if (p.at && p.at.plate) front += E(p.at.x, p.at.y + 24, 42, 10, '#fff8e8', INK, 3);
          front += th ? themedFood(th, fp.x, fp.y, p.burger, ctx.uid) : burger(fp.x, fp.y, p.burger, ctx.uid);
        }
    } while (false);
    return { back, front };
  }

  function propRenderer9(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.cup) front += p.cupAt ? cupAt(p.cupAt.x, p.cupAt.y, p.cup.tilt, p.cup.level) : cupAt(H.rightHand.x, H.rightHand.y, p.cup.tilt, p.cup.level);
        if (p.stream) {
          const lip = { x: H.rightHand.x - 32, y: H.rightHand.y - 4 }, mouth = { x: H.head.x + 24, y: H.head.y + 18 };
          front += P(`M${n(lip.x)} ${n(lip.y)} Q${n((lip.x + mouth.x) / 2)} ${n((lip.y + mouth.y) / 2 - 10)} ${n(mouth.x)} ${n(mouth.y)}`, 'none', '#4f9ee8', 8);
        }
    } while (false);
    return { back, front };
  }

  function propRenderer10(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.sink) back += `<g>${R(500, 500, 210, 64, '#dfe9ec', INK, 5, 8)}${R(490, 490, 230, 16, '#fff', INK, 4, 6)}${P('M620 490 V420 H600 M600 420 V440', 'none', '#9fb5c2', 10)}</g>`;
        if (p.water === 'stream') back += P('M600 442 V500', 'none', '#58bdd1', 9);
        if (p.foam) front += C(590, 512, 15, '#fff', INK, 3) + C(624, 522, 12, '#fff', INK, 3) + C(574, 524, 11, '#fff', INK, 3) + C(606, 536, 9, '#fff', INK, 2);
        if (p.dirt) front += [[-5, -4, 7], [5, 3, 6], [-2, 8, 5]].map(([dx, dy, r]) => C(H.leftHand.x + dx, H.leftHand.y + dy, r, '#8b6a4a') + C(H.rightHand.x - dx, H.rightHand.y + dy, r, '#8b6a4a')).join('');
        if (p.shake) front += '';
    } while (false);
    return { back, front };
  }

  function propRenderer11(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.chair) back += ctx.directorChair ? directorChairSide() : th ? themedSeat(th) : chair();
    } while (false);
    return { back, front };
  }

  function propRenderer12(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {

    } while (false);
    return { back, front };
  }

  function propRenderer13(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const s = p.shadow || 1;
        back += E(480, 678, 110 * s, 16 * s, '#c9a98a');
    } while (false);
    return { back, front };
  }

  function propRenderer14(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const S = H.shoulder, Hp = H.hip, capeFill = '#d94a3d';
        if (p.cape === 'hang') back += `<path d="M${n(S.x - 30)} ${n(S.y - 6)} L${n(S.x + 30)} ${n(S.y - 6)} L${n(Hp.x + 52)} ${n(Hp.y + 70)} Q${n(Hp.x)} ${n(Hp.y + 92)} ${n(Hp.x - 52)} ${n(Hp.y + 66)}Z" fill="${capeFill}" stroke="${INK}" stroke-width="4"/>`;
        else back += `<path d="M${n(S.x - 22)} ${n(S.y)} L${n(S.x + 22)} ${n(S.y + 4)} L${n(Hp.x + 12)} ${n(Hp.y + 6)} Q${n(Hp.x - 60)} ${n(Hp.y + 40)} ${n(Hp.x - 160)} ${n(Hp.y + 14)} Q${n(Hp.x - 80)} ${n(Hp.y - 30)} ${n(Hp.x - 14)} ${n(Hp.y - 6)}Z" fill="${capeFill}" stroke="${INK}" stroke-width="4"/>`;
        if (p.cloud) back += `<g>${C(480, 650, 46, '#fff', INK, 4)}${C(430, 660, 34, '#fff', INK, 4)}${C(530, 660, 34, '#fff', INK, 4)}${R(410, 646, 150, 32, '#fff', 'none', 0)}</g>`;
    } while (false);
    return { back, front };
  }

  function propRenderer15(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.door === 'far') back += farOpenDoor('far');
        if (p.door === 'far-left') back += farOpenDoor('far-left');
        if (p.backpack) {
          const bx = id === 'go' ? H.shoulder.x + 30 : H.shoulder.x - 30;
          const pkScale = H.headRadius / 28;
          const packSvg = R(-22, -28, 44, 60, '#ef8f6a', INK, 4, 10) + R(-14, -8, 28, 14, '#f8c36a', INK, 3, 4);
          back += p.packAt
            ? G(T(p.packAt.x, p.packAt.y), packSvg)
            : `<g transform="translate(${n(bx)} ${n(H.shoulder.y + 40)}) scale(${n(pkScale)})">${packSvg}</g>`;
        }
    } while (false);
    return { back, front };
  }

  function propRenderer16(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.pole) back += `<g>${R(826, 360, 12, 320, '#56697a', 'none', 0, 2)}${R(800, 250, 56, 110, '#2b3a48', INK, 4, 8)}${C(828, 278, 14, p.light === 'red' ? '#ff5b5b' : '#5a2a2a', INK, 2)}${C(828, 310, 14, '#5a4a20', INK, 2)}${C(828, 342, 14, p.light === 'green' ? '#5fd06a' : '#2a4a2a', INK, 2)}</g>`;
        if (p.skid) back += P('M330 680 H420 M300 690 H400', 'none', '#56697a', 5);
    } while (false);
    return { back, front };
  }

  function propRenderer17(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.bush) back += `<g>${C(650, 430, 42, '#6fb37a', INK, 4)}${C(700, 440, 46, '#7fc08a', INK, 4)}</g>`;
        if (p.star !== 'raised') {
          back += th
            ? G(T(672, 416, 0, 1.15), themedTreasure(th, 0, 0))
            : G(T(672, 416, 0, 1.15), `<path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8Z" fill="#ffd66d" stroke="${INK}" stroke-width="4"/>`);
          if (p.bush) back += C(676, 476, 44, '#6fb37a', INK, 4);
        }
        if (p.magnifier) front += p.magAt ? G(T(p.magAt.x, p.magAt.y, p.magAt.a), C(0, -26, 26, '#dff3ff', INK, 6) + P('M0 0 V50', 'none', '#8b6244', 9)) : G(T(H.rightHand.x, H.rightHand.y, 25), C(0, -26, 26, '#dff3ff', INK, 6) + P('M0 0 V50', 'none', '#8b6244', 9));
        if (p.star === 'raised') front += th
          ? themedTreasure(th, H.rightHand.x, H.rightHand.y - 30)
          : G(T(H.rightHand.x, H.rightHand.y - 30, 0, 1.3), `<path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8Z" fill="#ffd66d" stroke="${INK}" stroke-width="4"/>`);
    } while (false);
    return { back, front };
  }

  function propRenderer18(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const gb = th ? themedGiftBox.bind(null, th) : giftBox;
        if (p.giftAt) front += gb(p.giftAt.x, p.giftAt.y);
        else {
          if (p.gift === 'back') back += gb(H.hip.x - 36, H.hip.y - 10);
          if (p.gift === 'hand') front += gb(H.rightHand.x, H.rightHand.y + 4);
          if (p.gift === 'mid' || p.gift === 'hug') front += gb(p.at[0], p.at[1]);
        }
    } while (false);
    return { back, front };
  }

  function propRenderer19(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {

    } while (false);
    return { back, front };
  }

  function propRenderer20(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.broom) {
          const b = p.broom, sel = wm.shovel({ x: b.x, y: b.y }, b.a);
          if (th) front += themedBroom(th, b, sel);
          else {
            front += P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#a97147', 10);
            front += G(T(sel.blade.x, sel.blade.y, b.a), `<path d="M-14 -6 H14 L32 26 H-32Z" fill="#e9b573" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + P('M-22 10 V26 M-11 12 V26 M0 12 V26 M11 12 V26 M22 10 V26', 'none', '#c97d4f', 4));
          }
        }
        if (p.dirt) back += p.dirt.map(d => E(d.x, d.y, 18, 7, '#b58e69')).join('');
        if (p.sheen) front += P('M600 655 l20 -10 M630 668 l18 -8 M660 655 l16 -6', 'none', '#fff', 4);
    } while (false);
    return { back, front };
  }

  function propRenderer21(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const A = p.paperAt || H.rightHand, Rh = p.scissorsAt || H.leftHand, W = 110, top = 55, bottom = 45, cy = A.y + top;
        const open = p.scissors === 'open' ? 22 : p.scissors === 'half' ? 10 : 0;
        const r = open * Math.PI / 180;
        const sheet = (x, y, w, h, a = 0) => G(T(x, y, a), R(0, 0, w, h, '#fffdf7', INK, 4, 2));
        const dashed = (x1, x2) => x2 > x1 ? P(`M${n(x1)} ${n(cy)} H${n(x2)}`, 'none', INK, 2).replace('stroke-width="2"', 'stroke-width="2" stroke-dasharray="6 6"') : '';
        if (p.paper === 'whole') front += sheet(A.x, A.y, W, top + bottom) + dashed(A.x, A.x + W);
        if (p.paper === 'cut') {
          const cut = Math.min(A.x + W, Math.max(A.x, Rh.x + 52 * Math.cos(r)));
          front += sheet(A.x, A.y, W, top + bottom) + P(`M${n(A.x)} ${n(cy)} H${n(cut)}`, 'none', '#e9764f', 4) + dashed(cut, A.x + W);
        }
        if (p.paper === 'falling') front += sheet(A.x, A.y, W, top) + sheet(A.x + 50, 610, W, bottom, 22) + P(`M${n(A.x + 90)} ${n(cy + 30)} q-6 40 6 80 M${n(A.x + 130)} ${n(cy + 30)} q-6 40 6 80`, 'none', '#7a8c99', 4);
        const tipA = { x: Rh.x + 52 * Math.cos(r), y: Rh.y - 52 * Math.sin(r) }, tipB = { x: Rh.x + 52 * Math.cos(r), y: Rh.y + 52 * Math.sin(r) };
        const sr = Math.max(r, 14 * Math.PI / 180), csr = Math.cos(sr), ssr = Math.sin(sr);
        front += P(`M${n(Rh.x - 24 * csr)} ${n(Rh.y + 24 * ssr)} L${n(Rh.x)} ${n(Rh.y)}`, 'none', INK, 8) + P(`M${n(Rh.x)} ${n(Rh.y)} L${n(tipA.x)} ${n(tipA.y)}`, 'none', '#9fb5c2', 9);
        front += P(`M${n(Rh.x - 24 * csr)} ${n(Rh.y - 24 * ssr)} L${n(Rh.x)} ${n(Rh.y)}`, 'none', INK, 8) + P(`M${n(Rh.x)} ${n(Rh.y)} L${n(tipB.x)} ${n(tipB.y)}`, 'none', '#9fb5c2', 9);
        front += C(Rh.x - 34 * csr, Rh.y - 34 * ssr, 12, 'none', INK, 5) + C(Rh.x - 34 * csr, Rh.y + 34 * ssr, 12, 'none', INK, 5);
        front += C(Rh.x, Rh.y, 4, INK);
    } while (false);
    return { back, front };
  }

  function propRenderer22(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const s = p.shovel, soil = p.soil || {};
        if (soil.mound) back += E(560, 664, 60, 16, '#a87955', INK, 4);
        if (soil.hole) back += E(506, 672, 36 * soil.hole, 9 * soil.hole, '#4b3427');
        if (s) {
          const sel = wm.shovel(s.top, s.a);
          front += P(`M${n(s.top.x)} ${n(s.top.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#a97147', 10);
          front += G(T(sel.blade.x, sel.blade.y, -s.a), `<path d="M-22 -40 H22 L14 0 H-14Z" fill="#9aacad" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
          if (soil.load) front += E(sel.blade.x, sel.blade.y - 40, 36, 16, '#a87955', INK, 3, -s.a);
          if (soil.fall) front += E(sel.blade.x - 90, sel.blade.y - 40, 15, 11, '#a87955', INK, 2) + E(sel.blade.x - 150, sel.blade.y - 90, 12, 9, '#a87955', INK, 2) + E(sel.blade.x - 60, sel.blade.y - 120, 13, 9, '#a87955', INK, 2);
        }
    } while (false);
    return { back, front };
  }

  function propRenderer23(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const B = wm.BIKE, th = (p.crank || 0) * Math.PI / 180;
        const ped = s => ({ x: B.bb.x + s * B.crank * Math.cos(th), y: B.bb.y + s * B.crank * Math.sin(th) });
        const wheel = c => C(c.x, c.y, B.wheel, 'none', '#3c6570', 9) + G(T(c.x, c.y, p.spin || 0), P(`M${-B.wheel + 4} 0 H${B.wheel - 4} M0 ${-B.wheel + 4} V${B.wheel - 4} M-31 -31 L31 31 M-31 31 L31 -31`, 'none', '#9ab1af', 3)) + C(c.x, c.y, 6, '#3c6570');
        const frame = P(`M${B.rear.x} ${B.rear.y} L${B.bb.x} ${B.bb.y} L${B.seat.x} ${B.seat.y} Z M${B.seat.x} ${B.seat.y} L${B.head.x} ${B.head.y} L${B.bb.x} ${B.bb.y} M${B.head.x} ${B.head.y} L${B.front.x} ${B.front.y} M${B.head.x} ${B.head.y} L${B.stem.x} ${B.stem.y} L${B.grip.x + 8} ${B.grip.y}`, 'none', '#ed7866', 9);
        const saddle = P(`M${B.seat.x - 24} ${B.seat.y - 6} Q${B.seat.x - 4} ${B.seat.y - 16} ${B.seat.x + 22} ${B.seat.y - 8}`, 'none', INK, 10);
        const crank = P(`M${n(ped(1).x)} ${n(ped(1).y)} L${n(ped(-1).x)} ${n(ped(-1).y)}`, 'none', '#56697a', 6) + C(B.bb.x, B.bb.y, 10, '#56697a') + [1, -1].map(s => R(ped(s).x - 10, ped(s).y - 3, 20, 6, INK, INK, 1, 2)).join('');
        const bike = wheel(B.rear) + wheel(B.front) + frame + saddle + crank;
        if (p.bikeFront) front += bike; else back += bike;
    } while (false);
    return { back, front };
  }

  function propRenderer24(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if ('door' in p) back += doorBodyAt(430, p.door || 0);
        if (p.balloon) back += C(775, 250, 26, '#ef6f7e', INK, 4) + P('M775 276 Q765 320 775 370', 'none', INK, 3);
        if (Fj) {
          const h = Fj.leftHand;
          front += G(T(h.x, h.y + 46), R(-30, -30, 60, 52, '#e9b573', INK, 4, 6) + P('M-12 -30 Q0 -48 12 -30', 'none', INK, 4));
        }
    } while (false);
    return { back, front };
  }

  function propRenderer25(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if ('door' in p) back += doorBody(p.door || 0);
        if (p.door > 0 && p.door < 0.99 && id === 'open') back += P('M600 470 Q610 420 650 420', 'none', '#e9764f', 5);
        if (p.wind) front += P('M560 330 q40 -12 80 0 M540 360 q50 -10 90 2', 'none', '#9dbb8f', 6) + FX.leaf({ x: 560, y: 390, a: 20, s: 1 }) + FX.leaf({ x: 610, y: 440, a: -30, s: 1.1 });
    } while (false);
    return { back, front };
  }

  function propRenderer26(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.mat) back += th ? themedMat(th) : R(500, 640, 320, 36, '#ff9f6b', INK, 4, 6) + P('M520 640 V676 M780 640 V676', 'none', INK, 2);
    } while (false);
    return { back, front };
  }

  function propRenderer27(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.bear) front += th ? plushie(th, p.bear.x, p.bear.y, 1.4, p.bear.blush) : bear(p.bear.x, p.bear.y, 1.4, p.bear.blush);
    } while (false);
    return { back, front };
  }

  function propRenderer28(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.pool && th === 'frog') {
          back += `<path d="M460 606 H960 V720 H460Z" fill="#6cc5b8" opacity="0.55" stroke="none"/>`;
          front += E(830, 612, 34, 10, '#5db868', INK, 3) + E(890, 616, 26, 8, '#5db868', INK, 3) +
            `<path d="M872 600 q-10 -3 -12 -13 q6 -1 9 3 q1 -7 7 -9 q5 4 2 10 q6 -3 9 2 q-5 9 -15 7Z" fill="#ff8fab" stroke="${INK}" stroke-width="2.5"/>`;
          front += P('M460 606 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0', 'none', '#4a9e8c', 5);
        } else if (p.pool && th) {
          back += `<path d="M460 606 H960 V720 H460Z" fill="#7fd1d8" opacity="0.55" stroke="none"/>`;
          const ringCol = th === 'panda' ? '#7bc683' : th === 'bunny' ? '#f9b5c4' : th === 'fox' ? '#f29b5a' : '#f7d06b';
          front += G(T(895, 602), `<ellipse rx="24" ry="10" fill="${ringCol}" stroke="${INK}" stroke-width="3.5"/>` + E(0, 0, 11, 4.5, '#7fd1d8', INK, 2.5));
          front += P('M460 606 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0', 'none', '#66bfcb', 5);
        } else {
          if (p.pool) back += `<path d="M460 606 H960 V720 H460Z" fill="#8fd6e6" opacity="0.55" stroke="none"/>`;
          if (p.pool) front += P('M460 606 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0', 'none', '#66bfcb', 5);
        }
        if (p.goggles) front += p.gogglesAt ? R(p.gogglesAt.x, p.gogglesAt.y, 26, 14, 'rgba(255,255,255,0.7)', INK, 3, 6) : G(T(H.head.x, H.head.y, H.upper), R(-10, -14, 26, 14, 'rgba(255,255,255,0.7)', INK, 3, 6));
    } while (false);
    return { back, front };
  }

  function propRenderer29(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.backpack) back += p.packAt
          ? G(T(p.packAt.x, p.packAt.y), R(-22, -28, 44, 60, '#ef8f6a', INK, 4, 10))
          : G(T(H.shoulder.x - 30, H.shoulder.y + 40), R(-22, -28, 44, 60, '#ef8f6a', INK, 4, 10));
        if (p.key) {
          const kx = p.keyAt ? p.keyAt.x : p.key === 'hand' ? H.rightHand.x : p.key === 'slipping' ? 382 : 300;
          const ky = p.keyAt ? p.keyAt.y : p.key === 'hand' ? H.rightHand.y : p.key === 'slipping' ? 486 : 664;
          const angle = p.keyAt ? p.keyAt.a : p.key === 'hand' ? -30 : p.key === 'slipping' ? 40 : 90;
          front += G(T(kx, ky, angle, 2), C(0, -14, 12, 'none', '#f3cc61', 6) + P('M0 -2 V28 M0 16 h10 M0 24 h8', 'none', '#f3cc61', 5) + (th ? `<g transform="translate(10 6) scale(0.9)">${themedCharm(th)}</g>` : ''));
        }
    } while (false);
    return { back, front };
  }

  function propRenderer30(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        if (p.ball) front += ballAt(p.ball.x, p.ball.y, 28, ctx.uid, (p.ball.x - 560) * 1.5);
    } while (false);
    return { back, front };
  }

  function propRenderer31(p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    const id = ctx.id;
    const th = ctx.theme && ctx.theme !== 'hero' ? ctx.theme : null;
    let back = '', front = '';
    do {
        const dn = p.button === 'down', by = dn ? 506 : 486;
        back += `<g>${R(540, 500, 150, 116, '#ffd66d', INK, 5, 8)}${E(615, 500, 44, 10, '#f5c955', INK, 3)}</g>`;
        front += `<path d="M${n(585)} ${n(by)} A30 30 0 0 1 ${n(645)} ${n(by)} Z" fill="${dn ? '#3fae52' : '#5fd06a'}" stroke="${INK}" stroke-width="4"/>` + P(`M${n(606)} ${n(by - 22)} L${n(624)} ${n(by - 10)} L${n(606)} ${n(by + 2)}Z`, '#fff', 'none', 0);
        if (dn) front += C(615, by - 4, 40, 'none', '#fff3a0', 5);
        const x0 = p.carX !== undefined ? p.carX : (p.car === 'driving' ? 790 : 720);
        const wheelAng = (x0 - 720) * 1.4;
        const hub = wx => `<g transform="rotate(${n(wheelAng)} ${n(wx)} 6)"><line x1="${n(wx - 9)}" y1="6" x2="${n(wx + 9)}" y2="6" stroke="${INK}" stroke-width="2.5"/><line x1="${n(wx)}" y1="${n(6 - 9)}" x2="${n(wx)}" y2="${n(6 + 9)}" stroke="${INK}" stroke-width="2.5"/></g>`;
        front += G(T(x0, 640), R(-55, -30, 110, 34, '#ffd66d', INK, 4, 8) + R(-30, -54, 60, 26, '#f5c955', INK, 3, 8) + C(-34, 6, 14, '#4b6570', INK, 3) + C(34, 6, 14, '#4b6570', INK, 3) + hub(-34) + hub(34));
        if (p.car === 'driving') front += FX.smoke({ x: x0 - 80, y: 630, a: 0, s: 1 }) + FX.smoke({ x: x0 - 110, y: 616, a: 0, s: 0.7 }) + FX.speed({ x: x0 - 40, y: 600, a: 0, s: 1 });
    } while (false);
    return { back, front };
  }

  function resolveAnchor(spec, heroSk, friendSk) {
    const hero = heroSk || {};
    const friend = friendSk || null;
    if (spec && typeof spec === 'object' && spec.x !== undefined && spec.y !== undefined) return { x: spec.x, y: spec.y };
    let joint = spec, dx = 0, dy = 0, of = 'hero';
    if (spec && typeof spec === 'object') {
      joint = spec.joint;
      dx = spec.dx || 0;
      dy = spec.dy || 0;
      of = spec.of || 'hero';
    }
    const sk = of === 'friend' && friend ? friend : hero;
    if (joint === 'handsMid') {
      const l = sk.leftHand || { x: 0, y: 0 }, r = sk.rightHand || l;
      return { x: (l.x + r.x) / 2 + dx, y: (l.y + r.y) / 2 + dy };
    }
    if (joint === 'ground') {
      const hip = sk.hip || { x: 0 };
      return { x: hip.x + dx, y: 678 + dy };
    }
    const j = sk[joint] || sk.hip || { x: 0, y: 0 };
    return { x: j.x + dx, y: j.y + dy };
  }
  const lerp = (a, b, w) => a + (b - a) * w;
  const STAGING_CUES = {
    eat: [{ prop: 'at', from: { x: 600, y: 638 }, to: 'handsMid', extra: w => ({ plate: w < 0.25 }) }],
    drink: [{ prop: 'cupAt', from: { x: 600, y: 644 }, to: 'rightHand' }],
    sing: [{ prop: 'micAt', from: { x: 605, y: 626 }, to: 'rightHand', extra: w => ({ a: lerp(0, -10, w), stand: w < 0.25 }) }],
    draw: [{ prop: 'pencilAt', from: { x: 695, y: 472 }, to: 'rightHand' }],
    cut: [
      { prop: 'paperAt', from: { x: 515, y: 576 }, to: 'rightHand' },
      { prop: 'scissorsAt', from: { x: 695, y: 648 }, to: 'leftHand' },
      { extra: w => w < 0.5 ? { scissors: 'open' } : {} }
    ],
    find: [{ prop: 'magAt', from: { x: 575, y: 632 }, to: 'rightHand', extra: w => ({ a: lerp(45, 25, w) }) }],
    give: [{ prop: 'giftAt', from: { x: 320, y: 642 }, to: { joint: 'hip', dx: -36, dy: -10 } }],
    kiss: [{ prop: 'bear', from: { x: 595, y: 634 }, to: base => base.bear, when: base => base.bear, merge: true }],
    go: [{ prop: 'packAt', from: { x: 355, y: 646 }, to: { joint: 'shoulder', dx: 30, dy: 40 }, when: base => base.backpack }],
    lose: [
      { prop: 'packAt', from: { x: 585, y: 646 }, to: { joint: 'shoulder', dx: -30, dy: 40 }, when: base => base.backpack },
      { prop: 'keyAt', from: { x: 655, y: 656 }, to: 'rightHand', when: base => base.key === 'hand', extra: w => ({ a: lerp(75, -30, w) }) }
    ],
    swim: [{ prop: 'gogglesAt', from: { x: 482, y: 664 }, to: { joint: 'head', dx: -10, dy: -14 }, when: base => base.goggles }],
    wash: [{ extra: w => w < 0.5 ? { dirt: false } : {} }]
  };
  function stageProps(id, k0, snapT, overrides) {
    const base = { ...(k0.props || {}) };
    const k0Sk = rig.skeleton(k0.pose);
    const w = snapT <= 0 ? 0 : snapT >= 1 ? 1 : (snapT < 0.5 ? 4 * snapT * snapT * snapT : 1 - Math.pow(-2 * snapT + 2, 4) / 2);
    const table = overrides ? { ...STAGING_CUES, ...overrides } : STAGING_CUES;
    const rules0 = table[id];
    if (!rules0) return base;
    const rules = Array.isArray(rules0) ? rules0 : [rules0];
    const lerpPt = (a, b) => ({ x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w) });
    for (const rule of rules) {
      if (!rule || (rule.when && !rule.when(base, w))) continue;
      const extra = rule.extra ? rule.extra(w, base) : null;
      if (!rule.prop) {
        if (extra) Object.assign(base, extra);
        continue;
      }
      const from = resolveAnchor(typeof rule.from === 'function' ? rule.from(base) : rule.from, k0Sk, null);
      const toSpec = typeof rule.to === 'function' ? rule.to(base) : rule.to;
      const to = resolveAnchor(toSpec, k0Sk, null);
      const point = { ...lerpPt(from, to), ...(extra || {}) };
      base[rule.prop] = rule.merge ? { ...base[rule.prop], ...point } : point;
    }
    return base;
  }
  const PROP_RENDERERS = Object.create(null);
  function registerPropRenderer(id, fn) {
    PROP_RENDERERS[id] = fn;
    return fn;
  }
  function getPropRenderer(id) {
    return PROP_RENDERERS[id];
  }
  function listPropRenderers() {
    return Object.keys(PROP_RENDERERS);
  }
  function emptyProps() {
    return { back: '', front: '' };
  }
  function contextFor(id, ctx) {
    const c = ctx || {};
    return { ...c, id, resolveAnchor: spec => resolveAnchor(spec, c.hero, c.friend) };
  }
  function invokePropRenderer(fn, id, p, ctx) {
    if (typeof fn !== 'function') return emptyProps();
    const out = fn(p || {}, contextFor(id, ctx));
    return out || emptyProps();
  }
  function createPropKit(overrides, options) {
    const fallback = !options || options.fallbackToDefault !== false;
    const renderers = fallback ? { ...PROP_RENDERERS } : {};
    for (const [id, fn] of Object.entries(overrides || {})) {
      if (fn) renderers[id] = fn;
      else delete renderers[id];
    }
    return {
      renderers,
      register(id, fn) { renderers[id] = fn; return fn; },
      get(id) { return renderers[id]; },
      list() { return Object.keys(renderers); },
      propsFor(id, p, ctx) { return invokePropRenderer(renderers[id], id, p, ctx); }
    };
  }
  function propsFor(id, p, ctx) {
    const kit = ctx && ctx.propKit;
    if (kit) {
      if (typeof kit.propsFor === 'function') return kit.propsFor(id, p, ctx) || emptyProps();
      if (kit.renderers) return invokePropRenderer(kit.renderers[id], id, p, ctx);
      return emptyProps();
    }
    return invokePropRenderer(PROP_RENDERERS[id], id, p, ctx);
  }

  registerPropRenderer('wake-up', propRenderer0);
  registerPropRenderer('sleep', propRenderer0);
  registerPropRenderer('look', propRenderer1);
  registerPropRenderer('see', propRenderer2);
  registerPropRenderer('watch', propRenderer3);
  registerPropRenderer('listen', propRenderer4);
  registerPropRenderer('sing', propRenderer5);
  registerPropRenderer('play', propRenderer6);
  registerPropRenderer('draw', propRenderer7);
  registerPropRenderer('eat', propRenderer8);
  registerPropRenderer('drink', propRenderer9);
  registerPropRenderer('wash', propRenderer10);
  registerPropRenderer('sit', propRenderer11);
  registerPropRenderer('stand', propRenderer11);
  registerPropRenderer('walk', propRenderer12);
  registerPropRenderer('jump', propRenderer13);
  registerPropRenderer('fly', propRenderer14);
  registerPropRenderer('go', propRenderer15);
  registerPropRenderer('come', propRenderer15);
  registerPropRenderer('stop', propRenderer16);
  registerPropRenderer('find', propRenderer17);
  registerPropRenderer('give', propRenderer18);
  registerPropRenderer('help', propRenderer19);
  registerPropRenderer('clean', propRenderer20);
  registerPropRenderer('cut', propRenderer21);
  registerPropRenderer('dig', propRenderer22);
  registerPropRenderer('ride', propRenderer23);
  registerPropRenderer('welcome', propRenderer24);
  registerPropRenderer('open', propRenderer25);
  registerPropRenderer('close', propRenderer25);
  registerPropRenderer('roll', propRenderer26);
  registerPropRenderer('kiss', propRenderer27);
  registerPropRenderer('swim', propRenderer28);
  registerPropRenderer('lose', propRenderer29);
  registerPropRenderer('kick', propRenderer30);
  registerPropRenderer('start', propRenderer31);
  for (const emptyId of ['run', 'thank', 'hug']) registerPropRenderer(emptyId, () => emptyProps());
  for (const baseId of ['look', 'watch', 'listen', 'sing', 'play', 'draw', 'eat', 'drink', 'sleep', 'wash', 'walk', 'run', 'jump', 'fly', 'clean', 'cut', 'dig', 'ride', 'roll', 'swim']) {
    registerPropRenderer(`${baseId}-loop`, getPropRenderer(baseId));
  }

  const api = {
    resolveAnchor, STAGING_CUES, stageProps,
    PROP_RENDERERS, registerPropRenderer, getPropRenderer, listPropRenderers,
    createPropKit, propsFor,
    bear, burger, cupAt, giftBox, ballAt, micAt, directorChairSide, chair, bed,
    QUILTS, quiltMotif, dreamQuilt, doorBodyAt, doorBody, themedFood, plushie,
    themedSwing, themedSeat, themedCanvasArt, themedBroom, themedMat, themedGiftBox,
    themedCharm, themedTreasure, farOpenDoor
  };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.props = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
