(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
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

  function registerFx(type, renderer) {
    FX[type] = renderer;
    return renderer;
  }
  function getFx(type) {
    return FX[type];
  }
  function listFx() {
    return Object.keys(FX);
  }
  function rendererFrom(registry, type) {
    if (!registry) return FX[type];
    if (typeof registry.get === 'function') return registry.get(type);
    return registry[type];
  }
  function fxSvgWithRegistry(list, joints, registry) {
    return (list || []).map(f => {
      const fn = rendererFrom(registry, f.type);
      if (!fn) return '';
      let x = f.x, y = f.y;
      if (f.of === 'friend' && joints.friend) { const j = joints.friend[f.joint]; x = j.x + (f.dx || 0); y = j.y + (f.dy || 0); }
      const body = fn({ x: x || 0, y: y || 0, a: f.a || 0, s: f.s || 1 });
      return f.o === undefined || f.o === 1 ? body : `<g opacity="${n(f.o)}">${body}</g>`;
    }).join('');
  }
  const api = { FX, fxSvg: fxSvgWithRegistry, registerFx, getFx, listFx };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.fx = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
