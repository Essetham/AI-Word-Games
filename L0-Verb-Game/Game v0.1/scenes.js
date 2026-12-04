(function (root) {
  'use strict';
  const rig = typeof module !== 'undefined' && module.exports ? require('./rig.js') : root.L0VerbGame.rig;
  const kp = typeof module !== 'undefined' && module.exports ? require('./keyposes.js') : root.L0VerbGame.keyposes;
  const { KEYFRAMES } = kp;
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
  const FX = {
    speed: f => G(T(f.x, f.y, f.a, f.s), [-34, -10, 14].map((y, i) => P(`M${-20 - i * 4} ${y} H${-70 + i * 6}`, 'none', '#7a8c99', 5)).join('')),
    arc: f => G(T(f.x, f.y, f.a, f.s), P('M-42 4 Q0 -52 42 4', 'none', '#e9764f', 6) + P('M30 -6 L44 6 L26 12', 'none', '#e9764f', 6)),
    wave: f => G(T(f.x, f.y, f.a, f.s), [0, 16, 32].map(dx => P(`M${dx} -22 Q${dx + 14} 0 ${dx} 22`, 'none', '#e9764f', 6)).join('')),
    note: f => G(T(f.x, f.y, f.a, f.s * BIG), C(0, 0, 9, '#ed806e', INK, 3) + P('M9 0 V-34 L22 -30 V-4', 'none', INK, 4)),
    heart: f => G(T(f.x, f.y, f.a, f.s * BIG), `<path d="${heartPath}" fill="#ef6f7e" stroke="${INK}" stroke-width="2"/>`),
    sparkle: f => G(T(f.x, f.y, f.a, f.s), `<path d="${sparklePath}" fill="#f5c955" stroke="${INK}" stroke-width="2"/>`),
    zzz: f => G(T(f.x, f.y, f.a, f.s * BIG), [0, 22].map((dy, i) => P(`M${i * 18} ${dy} h16 l-16 16 h16`, 'none', '#5c9a9d', 5 - i)).join('')),
    bang: f => G(T(f.x, f.y, f.a, f.s * BIG), P('M0 -36 V-6', 'none', '#ef6f56', 11) + C(0, 6, 6, '#ef6f56')),
    question: f => G(T(f.x, f.y, f.a, f.s * BIG), P('M-10 -16 Q-10 -36 2 -36 Q14 -36 14 -22 Q14 -12 2 -6 V4', 'none', '#ef6f56', 8) + C(2, 16, 5, '#ef6f56')),
    impact: f => G(T(f.x, f.y, f.a, f.s), `<path d="M0 -30 L6 -10 L26 -14 L14 0 L30 10 L10 12 L8 30 L0 16 L-10 30 L-8 12 L-30 10 L-14 0 L-26 -14 L-6 -10Z" fill="#ffd66d" stroke="${INK}" stroke-width="3"/>`),
    rays: f => G(T(f.x, f.y, f.a, f.s), [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -26 V-44" transform="rotate(${a})" stroke="#f5c955" stroke-width="7" stroke-linecap="round"/>`).join('')),
    dust: f => G(T(f.x, f.y, f.a, f.s), C(-12, 2, 12, '#dcc7aa') + C(4, -4, 14, '#e4d2b8') + C(16, 4, 9, '#dcc7aa')),
    sweat: f => G(T(f.x, f.y, f.a, f.s), `<path d="M0 -12 Q9 0 0 8 Q-9 0 0 -12Z" fill="#7fd0ff" stroke="${INK}" stroke-width="2"/>`),
    smoke: f => G(T(f.x, f.y, f.a, f.s), C(0, 0, 14, '#c9d1d8') + C(14, -12, 10, '#d8dee3') + C(-10, -10, 9, '#dde3e7')),
    bubble: f => G(T(f.x, f.y, f.a, f.s), C(0, 0, 13, 'rgba(255,255,255,0.9)', '#7fd0ff', 3)),
    splash: f => G(T(f.x, f.y, f.a, f.s), P('M-16 0 q8 -18 16 0 q8 -18 16 0', 'none', '#66bfcb', 5) + C(-22, -10, 3, '#66bfcb') + C(24, -14, 3, '#66bfcb')),
    rise: f => G(T(f.x, f.y, f.a, f.s), [-10, 10].map(dx => P(`M${dx} 0 V-44`, 'none', '#7a8c99', 4)).join('')),
    tear: f => G(T(f.x, f.y, f.a, f.s), `<path d="M0 -10 Q7 0 0 7 Q-7 0 0 -10Z" fill="#7fd0ff" stroke="${INK}" stroke-width="2"/>`),
    drop: f => G(T(f.x, f.y, f.a, f.s), `<path d="M0 -9 Q7 2 0 7 Q-7 2 0 -9Z" fill="#7fd0ff" stroke="${INK}" stroke-width="2"/>`),
    crumb: f => G(T(f.x, f.y, f.a, f.s), C(0, 0, 5, '#e0a25a', INK, 1.5)),
    arrow: f => G(T(f.x, f.y, f.a, f.s), P('M-40 0 H28 M16 -11 L34 0 L16 11', 'none', '#e9764f', 7)),
    curve: f => G(T(f.x, f.y, f.a, f.s), P('M-30 10 Q0 -40 34 0', 'none', '#e9764f', 6) + P('M24 -10 L36 0 L22 6', 'none', '#e9764f', 6)),
    leaf: f => G(T(f.x, f.y, f.a, f.s), E(0, 0, 9, 5, '#6fb37a', INK, 2, 30)),
    loop: f => G(T(f.x, f.y, f.a, f.s), P('M-95 0 A95 95 0 1 1 60 -80', 'none', '#e9764f', 7) + P('M50 -92 L64 -80 L50 -66', 'none', '#e9764f', 7))
  };
  function fxSvg(list, joints) {
    return (list || []).map(f => {
      const fn = FX[f.type];
      if (!fn) return '';
      let x = f.x, y = f.y;
      if (f.of === 'friend' && joints.friend) { const j = joints.friend[f.joint]; x = j.x + (f.dx || 0); y = j.y + (f.dy || 0); }
      const body = fn({ x: x || 0, y: y || 0, a: f.a || 0, s: f.s || 1 });
      return f.o === undefined || f.o === 1 ? body : `<g opacity="${n(f.o)}">${body}</g>`;
    }).join('');
  }
  function bear(x, y, scale, blush) {
    return G(T(x, y, 0, scale), `<g stroke="#634638" stroke-width="4"><circle cx="-19" cy="-24" r="9" fill="#dca567"/><circle cx="19" cy="-24" r="9" fill="#dca567"/><ellipse cy="12" rx="27" ry="32" fill="#dca567"/><circle cy="-12" r="23" fill="#eab978"/><circle cx="-8" cy="-16" r="2.5" fill="${INK}"/><circle cx="8" cy="-16" r="2.5" fill="${INK}"/><ellipse cy="-6" rx="8" ry="5" fill="#fff3de"/>${blush ? '<ellipse cx="-15" cy="-6" rx="7" ry="5" fill="#ff8f8a" stroke="none"/><ellipse cx="15" cy="-6" rx="7" ry="5" fill="#ff8f8a" stroke="none"/>' : ''}</g>`);
  }
  function burger(cx, cy, state, uid) {
    const bite = state === 'bite' || state === 'bite2';
    const mask = bite ? `<defs><mask id="bite-${uid}"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/><circle cx="${state === 'bite' ? 36 : 40}" cy="-16" r="${state === 'bite' ? 18 : 14}" fill="#000"/></mask></defs>` : '';
    const attr = bite ? ` mask="url(#bite-${uid})"` : '';
    const body = `<path d="M-42 -4 Q-42 -40 0 -40 Q42 -40 42 -4Z" fill="#f2b064" stroke="${INK}" stroke-width="4"/>` +
      `<path d="M-44 -2 H44 Q48 4 44 8 H-44 Q-48 4 -44 -2Z" fill="#7acb6a" stroke="${INK}" stroke-width="3"/>` +
      `<rect x="-42" y="8" width="84" height="12" rx="5" fill="#8b5a33" stroke="${INK}" stroke-width="3"/>` +
      `<path d="M-42 20 H42 Q42 34 26 34 H-26 Q-42 34 -42 20Z" fill="#f2b064" stroke="${INK}" stroke-width="4"/>`;
    return mask + G(T(cx, cy), `<g${attr}>${body}</g>`) + (bite ? '' : '');
  }
  function cupAt(x, y, tilt, level) {
    const liquid = level > 0 ? `<path d="M-22 ${n(-30 + 60 * (1 - level))} H22 L18 ${n(30)} H-18 Z" fill="#4f9ee8"/>` : '';
    return G(T(x, y, tilt), `<path d="M-24 -32 H24 L18 32 H-18Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${liquid}<path d="M24 -18 q18 0 14 14 q-4 8 -14 8" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);
  }
  function giftBox(x, y) {
    return G(T(x, y), R(-35, -20, 70, 56, '#ef8f6a') + R(-35, -32, 70, 16, '#f8c36a') + P('M0 -32 V36', 'none', '#fff4df', 7) + C(-10, -40, 9, '#f8c36a', INK, 3) + C(10, -40, 9, '#f8c36a', INK, 3));
  }
  function ballAt(x, y, r) {
    const pent = [0, 72, 144, 216, 288].map(a => { const rad = a * Math.PI / 180; return `${n(x + r * 0.4 * Math.sin(rad))} ${n(y - r * 0.4 * Math.cos(rad))}`; }).join(' L');
    return C(x, y, r, '#fff5dd', INK, 4) + `<path d="M${pent} Z" fill="${INK}"/>` + P(`M${n(x)} ${n(y - r)} L${n(x)} ${n(y - r * 0.4)} M${n(x + r * 0.95)} ${n(y)} L${n(x + r * 0.4)} ${n(y)}`, 'none', INK, 3);
  }
  function micAt(x, y, a) {
    return G(T(x, y, a), P('M0 0 V50', 'none', '#56697a', 7) + C(0, -14, 14, '#9fb5c2', INK, 3));
  }
  function chair() {
    return `<g>${R(470, 580, 150, 22, '#c97d4f')}${P('M478 602 V676 M612 602 V676', 'none', '#b9774e', 12)}${R(456, 400, 22, 200, '#c97d4f')}${R(456, 400, 44, 26, '#c97d4f')}</g>`;
  }
  function bed() {
    return `<g>${R(235, 600, 480, 40, '#fff4df')}${R(241, 575, 468, 26, '#a9d9d0')}${E(300, 562, 46, 12, '#fff')}</g>`;
  }
  function doorBody(p) {
    const d = kp.doorPanel(p);
    const frame = R(kp.DOOR.hinge - 10, kp.DOOR.top - 10, kp.DOOR.free - kp.DOOR.hinge + 20, kp.DOOR.bottom - kp.DOOR.top + 10, '#c98e5e', INK, 4, 2);
    const opening = R(kp.DOOR.hinge, kp.DOOR.top, kp.DOOR.free - kp.DOOR.hinge, kp.DOOR.bottom - kp.DOOR.top, '#fff1b0', INK, 4, 0);
    const glow = p > 0 ? R(kp.DOOR.hinge + 6, kp.DOOR.top + 6, kp.DOOR.free - kp.DOOR.hinge - 12, 60, '#fff9d6', 'none', 0, 0) : '';
    const panelPts = [[kp.DOOR.hinge, kp.DOOR.top], [d.free, d.top], [d.free, d.bottom], [kp.DOOR.hinge, kp.DOOR.bottom]].map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
    const panel = `<polygon points="${panelPts}" fill="#8cc8c1" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    return frame + opening + glow + panel + C(d.knob, kp.DOOR.middle, 7, '#f5c955', INK, 3);
  }
  function propsFor(id, p, ctx) {
    const H = ctx.hero, Fj = ctx.friend || null;
    let back = '', front = '';
    switch (id) {
      case 'wake-up': case 'sleep': {
        back += bed();
        if (p.sun) back += id === 'sleep' ? P('M832 390 a46 46 0 1 0 0 92 a34 34 0 1 1 0 -92Z', '#fff3b0', INK, 4) : R(760, 360, 140, 150, '#dff3ff', INK, 5, 4) + C(830, 430, 34, '#ffd55f', INK, 3);
        if (p.clock) back += R(728, 500, 46, 46, '#fff8e8', INK, 4, 6) + C(751, 523, 15, '#fff', INK, 3) + P('M751 523 V512 M751 523 l8 4', 'none', INK, 3);
        if (p.clock === 'ring') back += P('M700 470 q-16 -12 -4 -28 M790 470 q16 -12 4 -28', 'none', '#ef6f56', 5);
        if (p.blanket === 'over') front += R(300, 512, 340, 60, '#f8c36a', INK, 5, 16);
        if (p.blanket === 'legs') front += R(430, 522, 214, 54, '#f8c36a', INK, 5, 16);
        break;
      }
      case 'look': {
        back += `<g>${R(800, 380, 20, 120, '#8b6244')}${C(810, 330, 56, '#6fb37a', INK, 4)}${C(765, 355, 40, '#7fc08a', INK, 4)}${C(852, 352, 40, '#7fc08a', INK, 4)}</g>`;
        if (p.bird === 'sit') back += `<g>${E(806, 292, 16, 11, '#ffd66d', INK, 3)}${C(822, 282, 9, '#ffd66d', INK, 3)}${P('M830 282 l10 2 -10 4', 'none', INK, 3)}</g>`;
        if (p.sight) front += P(`M${n(H.head.x + 22)} ${n(H.head.y - 4)} L806 292`, 'none', INK, 3).replace('stroke-width="3"', 'stroke-width="3" stroke-dasharray="7 9"');
        break;
      }
      case 'see': {
        back += `<g>${C(650, 500, 46, '#6fb37a', INK, 4)}${C(700, 480, 52, '#7fc08a', INK, 4)}${C(748, 510, 40, '#6fb37a', INK, 4)}</g>`;
        const wing = (x, y, s) => G(T(x, y, 0, s), E(-24, 0, 26, 20, '#ff9f6b', INK, 3, -25) + E(24, 0, 26, 20, '#ffd66d', INK, 3, 25) + P('M0 -14 V14', 'none', INK, 5));
        if (p.butterfly === 'hidden') back += wing(700, 500, 0.6);
        if (p.butterfly === 'out') front += wing(700, 300, 1);
        if (p.butterfly === 'far') front += wing(764, 250, 0.7);
        break;
      }
      case 'watch': {
        const on = p.tv === 'on';
        back += `<g>${R(296, 440, 94, 130, '#e58f86', INK, 4, 14)}${R(300, 560, 220, 52, '#f0a8a0', INK, 4, 14)}${R(700, 320, 180, 124, '#2b3a48', INK, 4, 8)}${R(712, 332, 156, 96, on ? '#bfe9ff' : '#9fb5c2', 'none', 0, 4)}${R(770, 444, 50, 22, '#56697a')}</g>`;
        if (on) back += C(760, 380, 14, '#ef6f7e', INK, 3) + C(820, 400, 8, '#ffd66d', INK, 2);
        if (p.popcorn === 'hand') front += G(T(H.rightHand.x, H.rightHand.y), R(-22, -6, 44, 36, '#ef8f6a', INK, 3, 4) + C(-10, -12, 8, '#fff8e8', INK, 2) + C(4, -18, 8, '#fff8e8', INK, 2) + C(12, -8, 7, '#fff8e8', INK, 2));
        if (p.remote === 'lap') front += G(T(440, 565, -10), R(-7, -16, 14, 34, '#56697a', INK, 3, 3));
        if (p.remote === 'hand') front += G(T(H.rightHand.x, H.rightHand.y, 60), R(-7, -16, 14, 34, '#56697a', INK, 3, 3));
        break;
      }
      case 'listen': {
        back += `<g>${R(580, 548, 140, 14, '#c9975e')}${P('M596 562 V676 M704 562 V676', 'none', '#c9975e', 10)}</g>`;
        back += `<g>${R(606, 486, 96, 66, '#ff8a65', INK, 4, 12)}${C(644, 519, 20, '#fff3de', INK, 3)}${R(676, 496, 20, 12, p.radio === 'on' ? '#5fd06a' : '#8fa1ab', INK, 2, 3)}</g>`;
        if (p.arcs) {
          const ear = { x: H.head.x + 26, y: H.head.y + 6 }, mid = { x: (ear.x + 600) / 2, y: 470 };
          front += FX.wave({ x: mid.x, y: mid.y, a: 180, s: 1.3 }) + FX.wave({ x: mid.x + 36, y: mid.y - 6, a: 180, s: 1.6 });
        }
        break;
      }
      case 'sing': {
        if (p.mic) front += micAt(H.rightHand.x, H.rightHand.y, p.mic === 'mouth' ? 20 : -10);
        break;
      }
      case 'play': {
        const s = p.swing || { a: 0 };
        const g = kp.swingGeometry(s.a);
        back += `<g>${P('M500 676 V300 M760 676 V300', 'none', '#c97d4f', 10)}${R(490, 288, 280, 16, '#c97d4f')}</g>`;
        const P0 = kp.SWING.pivot;
        const seatAt = s.empty ? { x: P0.x, y: P0.y + kp.SWING.length } : { x: (g.ropeEnds[0].x + g.ropeEnds[1].x) / 2, y: (g.ropeEnds[0].y + g.ropeEnds[1].y) / 2 };
        const len = Math.hypot(seatAt.x - P0.x, seatAt.y - P0.y), ux = (seatAt.x - P0.x) / len, uy = (seatAt.y - P0.y) / len;
        back += P(`M${n(P0.x)} ${n(P0.y)} L${n(seatAt.x)} ${n(seatAt.y)}`, 'none', '#8b6244', 5);
        back += P(`M${n(seatAt.x - 26 * uy)} ${n(seatAt.y + 26 * ux)} L${n(seatAt.x + 26 * uy)} ${n(seatAt.y - 26 * ux)}`, 'none', '#e9764f', 14);
        break;
      }
      case 'draw': {
        back += `<g>${P('M700 470 L650 690 M700 470 L750 690 M660 600 H740', 'none', '#8b6244', 9)}${R(640, 320, 120, 150, '#fffaf0', INK, 5, 3)}</g>`;
        if (p.canvas >= 2) back += `<g>${C(690, 380, 22, '#ffd66d', INK, 3)}${P('M650 440 L650 412 L690 412 L690 440 Z M650 412 L670 396 L690 412', 'none', '#397b8c', 4)}</g>`;
        if (p.canvas >= 3) back += P('M655 455 q20 -10 30 0 t30 0', 'none', '#f17868', 4);
        if (p.pencil === 'hand') front += P(`M${n(H.rightHand.x)} ${n(H.rightHand.y)} l-22 -16`, 'none', '#397b8c', 9);
        break;
      }
      case 'eat': {
        const mid = { x: (H.leftHand.x + H.rightHand.x) / 2, y: (H.leftHand.y + H.rightHand.y) / 2 };
        if (p.burger) front += burger(mid.x, mid.y, p.burger, ctx.uid);
        break;
      }
      case 'drink': {
        if (p.cup) front += cupAt(H.rightHand.x, H.rightHand.y, p.cup.tilt, p.cup.level);
        if (p.stream) {
          const lip = { x: H.rightHand.x - 26, y: H.rightHand.y - 20 }, mouth = { x: H.head.x + 26, y: H.head.y + 18 };
          front += P(`M${n(lip.x)} ${n(lip.y)} Q${n((lip.x + mouth.x) / 2)} ${n((lip.y + mouth.y) / 2 - 10)} ${n(mouth.x)} ${n(mouth.y)}`, 'none', '#4f9ee8', 8);
        }
        break;
      }
      case 'wash': {
        back += `<g>${R(500, 500, 210, 64, '#dfe9ec', INK, 5, 8)}${R(490, 490, 230, 16, '#fff', INK, 4, 6)}${P('M620 490 V420 H600 M600 420 V440', 'none', '#9fb5c2', 10)}</g>`;
        if (p.water === 'stream') back += P('M600 442 V500', 'none', '#58bdd1', 9);
        if (p.foam) front += C(590, 512, 15, '#fff', INK, 3) + C(624, 522, 12, '#fff', INK, 3) + C(574, 524, 11, '#fff', INK, 3) + C(606, 536, 9, '#fff', INK, 2);
        if (p.dirt) front += [[-5, -4, 7], [5, 3, 6], [-2, 8, 5]].map(([dx, dy, r]) => C(H.leftHand.x + dx, H.leftHand.y + dy, r, '#8b6a4a') + C(H.rightHand.x - dx, H.rightHand.y + dy, r, '#8b6a4a')).join('');
        if (p.shake) front += '';
        break;
      }
      case 'sit': case 'stand': {
        back += chair();
        break;
      }
      case 'walk': {
        back += (p.prints || []).map(pr => E(pr.x, pr.y, 10, 16, INK, 'none', 0)).join('');
        break;
      }
      case 'jump': {
        const s = p.shadow || 1;
        back += E(480, 678, 110 * s, 16 * s, '#c9a98a');
        break;
      }
      case 'fly': {
        const S = H.shoulder, Hp = H.hip, capeFill = '#d94a3d';
        if (p.cape === 'hang') back += `<path d="M${n(S.x - 30)} ${n(S.y - 6)} L${n(S.x + 30)} ${n(S.y - 6)} L${n(Hp.x + 52)} ${n(Hp.y + 70)} Q${n(Hp.x)} ${n(Hp.y + 92)} ${n(Hp.x - 52)} ${n(Hp.y + 66)}Z" fill="${capeFill}" stroke="${INK}" stroke-width="4"/>`;
        else back += `<path d="M${n(S.x - 22)} ${n(S.y)} L${n(S.x + 22)} ${n(S.y + 4)} L${n(Hp.x + 12)} ${n(Hp.y + 6)} Q${n(Hp.x - 60)} ${n(Hp.y + 40)} ${n(Hp.x - 160)} ${n(Hp.y + 14)} Q${n(Hp.x - 80)} ${n(Hp.y - 30)} ${n(Hp.x - 14)} ${n(Hp.y - 6)}Z" fill="${capeFill}" stroke="${INK}" stroke-width="4"/>`;
        if (p.cloud) back += `<g>${C(480, 650, 46, '#fff', INK, 4)}${C(430, 660, 34, '#fff', INK, 4)}${C(530, 660, 34, '#fff', INK, 4)}${R(410, 646, 150, 32, '#fff', 'none', 0)}</g>`;
        break;
      }
      case 'go': case 'come': {
        if (p.road) back += `<path d="M380 560 H580 L900 720 H60Z" fill="#ead7b8" stroke="none"/>`;
        if (p.door === 'far') back += R(830, 470, 36, 90, '#8cc8c1', INK, 4, 0) + C(860, 515, 3, INK);
        if (p.backpack) back += G(T(H.shoulder.x - 30, H.shoulder.y + 40, 0, H.hip.y > 0 ? 1 : 1), R(-22, -28, 44, 60, '#ef8f6a', INK, 4, 10) + R(-14, -8, 28, 14, '#f8c36a', INK, 3, 4));
        break;
      }
      case 'stop': {
        if (p.pole) back += `<g>${R(826, 360, 12, 320, '#56697a', 'none', 0, 2)}${R(800, 250, 56, 110, '#2b3a48', INK, 4, 8)}${C(828, 278, 14, p.light === 'red' ? '#ff5b5b' : '#5a2a2a', INK, 2)}${C(828, 310, 14, '#5a4a20', INK, 2)}${C(828, 342, 14, p.light === 'green' ? '#5fd06a' : '#2a4a2a', INK, 2)}</g>`;
        if (p.skid) back += P('M330 680 H420 M300 690 H400', 'none', '#56697a', 5);
        break;
      }
      case 'find': {
        back += `<g>${C(650, 430, 42, '#6fb37a', INK, 4)}${C(700, 440, 46, '#7fc08a', INK, 4)}${C(676, 490, 46, '#6fb37a', INK, 4)}</g>`;
        if (p.magnifier) front += G(T(H.rightHand.x, H.rightHand.y, 25), C(0, -26, 26, '#dff3ff', INK, 6) + P('M0 0 V50', 'none', '#8b6244', 9));
        if (p.star === 'raised') front += G(T(H.rightHand.x, H.rightHand.y - 30, 0, 1.3), `<path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8Z" fill="#ffd66d" stroke="${INK}" stroke-width="4"/>`);
        break;
      }
      case 'give': {
        if (p.gift === 'back') back += giftBox(H.hip.x - 36, H.hip.y - 10);
        if (p.gift === 'hand') front += giftBox(H.rightHand.x, H.rightHand.y + 4);
        if (p.gift === 'mid' || p.gift === 'hug') front += giftBox(p.at[0], p.at[1]);
        break;
      }
      case 'help': {
        break;
      }
      case 'clean': {
        if (p.broom) {
          const b = p.broom, sel = kp.shovel({ x: b.x, y: b.y }, b.a);
          front += P(`M${n(b.x)} ${n(b.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#a97147', 10);
          front += G(T(sel.blade.x, sel.blade.y, b.a), `<path d="M-14 -6 H14 L32 26 H-32Z" fill="#e9b573" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + P('M-22 10 V26 M-11 12 V26 M0 12 V26 M11 12 V26 M22 10 V26', 'none', '#c97d4f', 4));
        }
        if (p.dirt) back += p.dirt.map(d => E(d.x, d.y, 18, 7, '#b58e69')).join('');
        if (p.sheen) front += P('M600 655 l20 -10 M630 668 l18 -8 M660 655 l16 -6', 'none', '#fff', 4);
        break;
      }
      case 'cut': {
        const A = H.rightHand, Rh = H.leftHand, W = 110, top = 55, bottom = 45, cy = A.y + top;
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
        front += P(`M${n(Rh.x)} ${n(Rh.y)} L${n(tipA.x)} ${n(tipA.y)}`, 'none', '#9fb5c2', 9) + P(`M${n(Rh.x)} ${n(Rh.y)} L${n(tipB.x)} ${n(tipB.y)}`, 'none', '#9fb5c2', 9);
        front += C(Rh.x - 28, Rh.y - 14, 14, 'none', INK, 5) + C(Rh.x - 28, Rh.y + 14, 14, 'none', INK, 5);
        break;
      }
      case 'dig': {
        const s = p.shovel, soil = p.soil || {};
        if (soil.mound) back += E(560, 664, 60, 16, '#a87955', INK, 4);
        if (soil.hole) back += E(506, 672, 36 * soil.hole, 9 * soil.hole, '#4b3427');
        if (s) {
          const sel = kp.shovel(s.top, s.a);
          front += P(`M${n(s.top.x)} ${n(s.top.y)} L${n(sel.blade.x)} ${n(sel.blade.y)}`, 'none', '#a97147', 10);
          front += G(T(sel.blade.x, sel.blade.y, -s.a), `<path d="M-22 -40 H22 L14 0 H-14Z" fill="#9aacad" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
          if (soil.load) front += E(sel.blade.x, sel.blade.y - 40, 36, 16, '#a87955', INK, 3, -s.a);
          if (soil.fall) front += E(sel.blade.x - 90, sel.blade.y - 40, 15, 11, '#a87955', INK, 2) + E(sel.blade.x - 150, sel.blade.y - 90, 12, 9, '#a87955', INK, 2) + E(sel.blade.x - 60, sel.blade.y - 120, 13, 9, '#a87955', INK, 2);
        }
        break;
      }
      case 'ride': {
        const B = kp.BIKE, th = (p.crank || 0) * Math.PI / 180;
        const ped = s => ({ x: B.bb.x + s * B.crank * Math.cos(th), y: B.bb.y + s * B.crank * Math.sin(th) });
        const wheel = c => C(c.x, c.y, B.wheel, 'none', '#3c6570', 9) + G(T(c.x, c.y, p.spin || 0), P(`M${-B.wheel + 4} 0 H${B.wheel - 4} M0 ${-B.wheel + 4} V${B.wheel - 4} M-31 -31 L31 31 M-31 31 L31 -31`, 'none', '#9ab1af', 3)) + C(c.x, c.y, 6, '#3c6570');
        const frame = P(`M${B.rear.x} ${B.rear.y} L${B.bb.x} ${B.bb.y} L${B.seat.x} ${B.seat.y} Z M${B.seat.x} ${B.seat.y} L${B.head.x} ${B.head.y} L${B.bb.x} ${B.bb.y} M${B.head.x} ${B.head.y} L${B.front.x} ${B.front.y} M${B.head.x} ${B.head.y} L${B.stem.x} ${B.stem.y} L${B.grip.x + 8} ${B.grip.y}`, 'none', '#ed7866', 9);
        const saddle = P(`M${B.seat.x - 24} ${B.seat.y - 6} Q${B.seat.x - 4} ${B.seat.y - 16} ${B.seat.x + 22} ${B.seat.y - 8}`, 'none', INK, 10);
        const crank = P(`M${n(ped(1).x)} ${n(ped(1).y)} L${n(ped(-1).x)} ${n(ped(-1).y)}`, 'none', '#56697a', 6) + C(B.bb.x, B.bb.y, 10, '#56697a') + [1, -1].map(s => R(ped(s).x - 10, ped(s).y - 3, 20, 6, INK, INK, 1, 2)).join('');
        const bike = wheel(B.rear) + wheel(B.front) + frame + saddle + crank;
        if (p.bikeFront) front += bike; else back += bike;
        break;
      }
      case 'welcome': {
        back += doorBody(p.door || 0);
        if (p.balloon) back += C(770, 250, 26, '#ef6f7e', INK, 4) + P('M770 276 Q760 320 770 370', 'none', INK, 3);
        if (Fj) {
          const h = Fj.leftHand;
          front += G(T(h.x, h.y + 46), R(-30, -30, 60, 52, '#e9b573', INK, 4, 6) + P('M-12 -30 Q0 -48 12 -30', 'none', INK, 4));
        }
        break;
      }
      case 'open': case 'close': {
        back += doorBody(p.door || 0);
        if (p.door > 0 && p.door < 0.99 && id === 'open') back += P('M600 470 Q610 420 650 420', 'none', '#e9764f', 5);
        if (p.wind) front += P('M560 330 q40 -12 80 0 M540 360 q50 -10 90 2', 'none', '#9dbb8f', 6) + FX.leaf({ x: 560, y: 390, a: 20, s: 1 }) + FX.leaf({ x: 610, y: 440, a: -30, s: 1.1 });
        break;
      }
      case 'roll': {
        if (p.mat) back += R(500, 640, 320, 36, '#ff9f6b', INK, 4, 6) + P('M520 640 V676 M780 640 V676', 'none', INK, 2);
        break;
      }
      case 'kiss': {
        if (p.bear) front += bear(p.bear.x, p.bear.y, 1.4, p.bear.blush);
        break;
      }
      case 'swim': {
        if (p.pool) back += `<path d="M520 606 H960 V720 H520Z" fill="#8fd6e6" opacity="0.55" stroke="none"/>`;
        if (p.pool) front += P('M520 606 q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0', 'none', '#66bfcb', 5);
        if (p.goggles) front += R(H.head.x - 10, H.head.y - 14, 26, 14, 'rgba(255,255,255,0.7)', INK, 3, 6);
        break;
      }
      case 'lose': {
        if (p.backpack) back += G(T(H.shoulder.x - 30, H.shoulder.y + 40), R(-22, -28, 44, 60, '#ef8f6a', INK, 4, 10));
        if (p.key) {
          const kx = p.key === 'hand' ? H.rightHand.x : p.key === 'slipping' ? 382 : 300;
          const ky = p.key === 'hand' ? H.rightHand.y : p.key === 'slipping' ? 486 : 664;
          const angle = p.key === 'hand' ? -30 : p.key === 'slipping' ? 40 : 90;
          front += G(T(kx, ky, angle, 2), C(0, -14, 12, 'none', '#f3cc61', 6) + P('M0 -2 V28 M0 16 h10 M0 24 h8', 'none', '#f3cc61', 5));
        }
        break;
      }
      case 'kick': {
        if (p.ball) front += ballAt(p.ball.x, p.ball.y, 26);
        break;
      }
      case 'start': {
        const dn = p.button === 'down', by = dn ? 506 : 486;
        back += `<g>${R(540, 500, 150, 116, '#ffd66d', INK, 5, 8)}${E(615, 500, 44, 10, '#f5c955', INK, 3)}</g>`;
        front += `<path d="M${n(585)} ${n(by)} A30 30 0 0 1 ${n(645)} ${n(by)} Z" fill="${dn ? '#3fae52' : '#5fd06a'}" stroke="${INK}" stroke-width="4"/>` + P(`M${n(606)} ${n(by - 22)} L${n(624)} ${n(by - 10)} L${n(606)} ${n(by + 2)}Z`, '#fff', 'none', 0);
        if (dn) front += C(615, by - 4, 40, 'none', '#fff3a0', 5);
        const x0 = p.car === 'driving' ? 790 : 720;
        front += G(T(x0, 640), R(-55, -30, 110, 34, '#ffd66d', INK, 4, 8) + R(-30, -54, 60, 26, '#f5c955', INK, 3, 8) + C(-34, 6, 14, '#4b6570', INK, 3) + C(34, 6, 14, '#4b6570', INK, 3));
        if (p.car === 'driving') front += FX.smoke({ x: x0 - 80, y: 630, a: 0, s: 1 }) + FX.smoke({ x: x0 - 110, y: 616, a: 0, s: 0.7 }) + FX.speed({ x: x0 - 40, y: 600, a: 0, s: 1 });
        break;
      }
    }
    return { back, front };
  }
  function keyBody(id, key, mode, uid) {
    const skin = mode === 'stick' ? { hero: 'stick', friend: 'stick-friend' } : { hero: 'hero', friend: 'friend' };
    const heroS = rig.skeleton(key.pose);
    const friendS = key.friend ? rig.skeleton(key.friend) : null;
    const { back, front } = propsFor(id, key.props || {}, { hero: heroS, friend: friendS, uid: `${id}-${key.id}-${mode}` });
    const friendUnder = key.friend ? rig.drawFigure(key.friend, skin.friend, 'under') : '';
    const heroUnder = rig.drawFigure(key.pose, skin.hero, 'under');
    const friendBody = key.friend ? rig.drawFigure(key.friend, skin.friend, 'body') : '';
    const heroBody = rig.drawFigure(key.pose, skin.hero, 'body');
    const friendOver = key.friend ? rig.drawFigure(key.friend, skin.friend, 'over') : '';
    const heroOver = rig.drawFigure(key.pose, skin.hero, 'over');
    const joints = { friend: friendS };
    return ground() + back + friendUnder + heroUnder + friendBody + heroBody + friendOver + heroOver + front + fxSvg(key.fx, joints);
  }
  function ground() {
    return P('M120 678 H840', 'none', '#e7c9a6', 5);
  }
  function keySvg(id, index) {
    const key = KEYFRAMES[id].keys[index];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" role="img" aria-label="${id} ${key.id}">${keyBody(id, key, 'hero')}</svg>`;
  }
  function joints(sk) {
    return ['head', 'shoulder', 'hip', 'leftHand', 'rightHand', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'leftFoot', 'rightFoot'].map(name => sk[name]);
  }
  function cloudBox(id) {
    const v = KEYFRAMES[id];
    let x0 = v.cloud.x, y0 = v.cloud.y, x1 = v.cloud.x + v.cloud.w, y1 = v.cloud.y + v.cloud.h;
    for (const key of v.keys) {
      for (const sk of [rig.skeleton(key.pose), key.friend ? rig.skeleton(key.friend) : null].filter(Boolean)) {
        for (const q of joints(sk)) {
          x0 = Math.min(x0, q.x - 28 * key.pose.scale); x1 = Math.max(x1, q.x + 28 * key.pose.scale);
          y0 = Math.min(y0, q.y - 28 * key.pose.scale); y1 = Math.max(y1, q.y + 28 * key.pose.scale);
        }
      }
    }
    const m = 12;
    return { x: x0 - m, y: y0 - m, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m };
  }
  function cloudFit(id) {
    const crop = cloudBox(id);
    const f = Math.min(560 / crop.w, 250 / crop.h, 1.6);
    return { f, tx: 480 - f * (crop.x + crop.w / 2), ty: 165 - f * (crop.y + crop.h / 2) };
  }
  function cloudBodyOf(id, key) {
    const fit = cloudFit(id);
    return `<g transform="translate(${n(fit.tx)} ${n(fit.ty)}) scale(${n(fit.f)})">${keyBody(id, key, 'stick')}</g>`;
  }
  function cloudBody(id, index) {
    return cloudBodyOf(id, KEYFRAMES[id].keys[index]);
  }
  function cloudShape() {
    return 'M300 194 Q270 189 273 157 Q276 126 310 119 Q303 86 339 76 Q363 43 402 62 Q434 38 467 58 Q510 34 541 61 Q583 42 608 74 Q652 70 654 102 Q697 111 686 146 Q706 173 675 192 Q680 220 642 225 L329 225 Q301 222 300 194Z';
  }
  function mockupSvg(id) {
    const frames = typeof module !== 'undefined' && module.exports ? require('./animation.js') : root.L0VerbGame;
    const v = KEYFRAMES[id];
    return frames.renderFrame(id, { hero: v.keys[v.prepare].t, cloud: frames.successTime(id), prefix: `mock-${id}` });
  }
  const api = { propsFor, keyBody, keySvg, cloudBox, cloudFit, cloudBody, cloudBodyOf, mockupSvg, cloudShape, fxSvg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else Object.assign(root.L0VerbGame, { scenes: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);
