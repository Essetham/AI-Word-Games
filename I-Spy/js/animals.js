
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('./rig.js') : root.L0VerbGame.rig;
  const PI = Math.PI;
  const n = rig.n, coords = rig.coords, normalizeYaw = rig.normalizeYaw;
  const rad = d => d * PI / 180;
  const point = (x, y) => ({ x, y });
  const INK = '#263d4a';

  const CHARACTERS = [
    { id: 'hero', name: '原版人物', en: 'hero' },
    { id: 'cat', name: '小猫', en: 'cat' },
    { id: 'bear', name: '小熊', en: 'bear' },
    { id: 'bunny', name: '蹦蹦兔', en: 'bunny' },
    { id: 'shiba', name: '柴柴君', en: 'shiba' },
    { id: 'frog', name: '呱呱蛙', en: 'frog' }
  ];

  const SPECIES = {
    cat: {
      fur: '#aab4c0', furBack: '#8d98a6', cream: '#f1f4f7',
      outfit: '#2d8c9e', outfitBack: '#226c7a', legs: '#aab4c0', legsBack: '#8d98a6',
      shoes: '#263d4a', cheek: '#f8a8b8', ears: 'pointed', tail: 'thin', snout: 'cat', stripes: '#76808e',
      prop: { headS: 0.90, torsoW: 0.93, torsoB: -4, limbW: 0.90 }      // 小头细身
    },
    bear: {
      fur: '#b47b4c', furBack: '#94613a', cream: '#f2d6b3',
      outfit: '#ef6247', outfitBack: '#c94d36', legs: '#b47b4c', legsBack: '#94613a',
      shoes: '#263d4a', cheek: '#f5a0a0', ears: 'round', tail: 'pom', snout: 'bear',
      prop: { headS: 1.10, torsoW: 1.18, torsoB: 14, limbW: 1.20 }      // 大头厚身，圆滚滚
    },
    bunny: {
      fur: '#fff6ea', furBack: '#e9dbc9', cream: '#fff6ea',
      outfit: '#f5b324', outfitBack: '#cf9416', legs: '#fff6ea', legsBack: '#e9dbc9',
      shoes: '#4c9ec4', cheek: '#f598a8', ears: 'tall', tail: 'cotton', snout: 'bunny',
      prop: { headS: 0.84, torsoW: 0.86, torsoB: -6, limbW: 0.84 }      // 小头长身，最瘦高
    },
    shiba: {
      fur: '#ebb04c', furBack: '#cf9334', cream: '#fff3dc',
      outfit: '#28b477', outfitBack: '#1e8f5c', legs: '#ebb04c', legsBack: '#cf9334',
      shoes: '#263d4a', cheek: '#f59a78', ears: 'pointed', tail: 'curl', snout: 'fox', bandana: '#ef6247', eyebrows: true,
      prop: { headS: 1.00, torsoW: 1.02, torsoB: 4, limbW: 1.04 }       // 标准比例
    },
    frog: {
      fur: '#68c96b', furBack: '#4da852', cream: '#d9f4b8',
      outfit: '#ef6247', outfitBack: '#c94d36', legs: '#68c96b', legsBack: '#4da852',
      shoes: '#f5b324', cheek: '#f598a8', ears: 'none', tail: 'none', snout: 'frog', stripe: '#f5b324',
      prop: { headS: 1.16, torsoW: 1.12, torsoB: 18, limbW: 1.14 }      // 大头矮胖
    },
    bird: {
      fur: '#7fc7e8', furBack: '#5aa9cf', cream: '#fff3d0',
      outfit: '#f5b324', outfitBack: '#cf9416', legs: '#f5b324', legsBack: '#c98a12',
      shoes: '#263d4a', cheek: '#f8a8b8', ears: 'none', tail: 'thin', snout: 'bird',
      prop: { headS: 1.00, torsoW: 1.00, torsoB: 0, limbW: 1.00 }       // 鸟另有一套画法
    }
  };
  /* 头身比参数：headS 头部整体缩放，torsoW 躯干宽窄，torsoB 肚子下延量，limbW 四肢粗细。
     只动粗细与头大小，骨长/关节一律不碰，所以站坐跑跳的落地与手脚接触都保持原样。 */
  const PROP_DFLT = { headS: 1, torsoW: 1, torsoB: 0, limbW: 1 };
  function propOf(kind) {
    const sp = SPECIES[kind];
    return (sp && sp.prop) ? Object.assign({}, PROP_DFLT, sp.prop) : PROP_DFLT;
  }
  /* 头顶比头圆再高出多少（局部坐标），供标签定位用 */
  function earTopOf(kind) {
    const sp = SPECIES[kind];
    if (!sp) return 0;
    if (sp.snout === 'frog') return 12;
    if (sp.ears === 'tall') return 45;
    if (sp.ears === 'pointed') return 25;
    if (sp.ears === 'round') return 10;
    return 0;
  }

  function line(a, b, width, color) {
    return `<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round"/>`;
  }
  function dirOf(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
    return point(dx / d, dy / d);
  }
  function drawLimb(a, b, width, color, k) {
    return line(a, b, (width + 8) * k, INK) + line(a, b, width * k, color);
  }
  function cupArc(hand, head, radius, width) {
    const open = dirOf(hand, head);
    const pts = [];
    for (let a = 50; a <= 310; a += 20) {
      const v = rig.rot(open, a);
      pts.push(point(hand.x + radius * v.x, hand.y + radius * v.y));
    }
    return `<path d="M${pts.map(coords).join(' L')}" fill="none" stroke="${INK}" stroke-width="${n(width)}" stroke-linecap="round"/>`;
  }
  function drawPaw(hand, elbow, head, shape, fur, k) {
    const d = dirOf(elbow, hand), perp = point(-d.y, d.x);
    const at = (base, along, across = 0) => point(base.x + d.x * along + perp.x * across, base.y + d.y * along + perp.y * across);
    const body = `<circle cx="${n(hand.x)}" cy="${n(hand.y)}" r="${n(12 * k)}" fill="${fur}" stroke="${INK}" stroke-width="${n(3.5 * k)}"/>`;
    if (shape === 'fist') return body + line(at(hand, 4 * k, -6 * k), at(hand, 4 * k, 6 * k), 2.5 * k, INK);
    if (shape === 'point') return line(hand, at(hand, 17 * k), 10 * k, INK) + line(hand, at(hand, 17 * k), 6 * k, fur) + body;
    if (shape === 'palm' || shape === 'open') {
      const angle = Math.atan2(-d.x, d.y) * 180 / PI;
      return `<rect x="${n(-12 * k)}" y="${n(-10 * k)}" width="${n(24 * k)}" height="${n(20 * k)}" rx="${n(8 * k)}" fill="${fur}" stroke="${INK}" stroke-width="${n(3.5 * k)}" transform="translate(${coords(hand)}) rotate(${n(angle)})"/>` +
        line(at(hand, 3 * k, -5 * k), at(hand, 8 * k, -5 * k), 2 * k, INK) + line(at(hand, 3 * k, 5 * k), at(hand, 8 * k, 5 * k), 2 * k, INK);
    }
    if (shape === 'cup') return cupArc(hand, head, 15 * k, 4 * k) + body;
    return body;
  }

  // ---------- head decorators (local coords, head radius ~46) ----------
  function earsSvg(sp, sx, s, back, k) {
    if (sp.ears === 'none') return '';
    const shift = back ? 0 : sx * 0.6;
    if (sp.ears === 'pointed') {
      const ear = (cx, flip) => {
        const tipX = cx + (flip ? -1 : 1) * 6;
        return `<path d="M${n(cx - 15 + shift)} -30 Q${n(cx - 16 + shift)} -66 ${n(tipX + shift)} -72 Q${n(cx + 14 + shift)} -62 ${n(cx + 15 + shift)} -30 Z" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
          `<path d="M${n(cx - 8 + shift)} -36 Q${n(cx - 8 + shift)} -56 ${n(tipX + 2 + shift)} -60 Q${n(cx + 8 + shift)} -54 ${n(cx + 8 + shift)} -36 Z" fill="${sp.cream}"/>` +
          `<path d="M${n(tipX - 5 + shift)} -71 Q${n(tipX + shift)} -73 ${n(tipX + 5 + shift)} -68 L${n(tipX + 1 + shift)} -58 Q${n(tipX - 2 + shift)} -62 ${n(tipX - 5 + shift)} -71Z" fill="${INK}" opacity="0.85"/>`;
      };
      return ear(-26, true) + ear(26, false);
    }
    if (sp.ears === 'round') {
      const ear = cx => sp.eyePatch
        ? `<circle cx="${n(cx + shift)}" cy="-40" r="${n(15)}" fill="${INK}"/>`
        : `<circle cx="${n(cx + shift)}" cy="-40" r="${n(15)}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}"/><circle cx="${n(cx + shift)}" cy="-40" r="${n(8)}" fill="${sp.cream}"/>`;
      return ear(-30) + ear(30);
    }
    if (sp.ears === 'tall') {
      const ear = (cx, bent) => {
        if (bent) return `<path d="M${n(cx - 8 + shift)} -32 Q${n(cx - 12 + shift)} -78 ${n(cx + 2 + shift)} -84 Q${n(cx + 20 + shift)} -80 ${n(cx + 16 + shift)} -62 Q${n(cx + 10 + shift)} -66 ${n(cx + 8 + shift)} -32 Z" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
          `<path d="M${n(cx + shift)} -40 Q${n(cx - 2 + shift)} -70 ${n(cx + 4 + shift)} -74" fill="none" stroke="${sp.cheek}" stroke-width="${n(5 * k)}" stroke-linecap="round"/>`;
        return `<path d="M${n(cx - 9 + shift)} -32 Q${n(cx - 10 + shift)} -86 ${n(cx + 1 + shift)} -88 Q${n(cx + 11 + shift)} -86 ${n(cx + 9 + shift)} -32 Z" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
          `<path d="M${n(cx + shift)} -40 Q${n(cx + shift)} -76 ${n(cx + 1 + shift)} -78" fill="none" stroke="${sp.cheek}" stroke-width="${n(5 * k)}" stroke-linecap="round"/>`;
      };
      return ear(-20, false) + ear(22, true);
    }
    return '';
  }
  function frogEyesSvg(sx, s, profile, back, k, faceEyes, blink) {
    if (back) return '';
    const positions = profile ? [14 * s] : [sx - 20, sx + 20];
    return positions.map(x => {
      const cy = -34;
      let inner;
      if (faceEyes === 'closed' || blink > 0.5) inner = `<path d="M${n(x - 6)} ${n(cy)} q6 6 12 0" fill="none" stroke="${INK}" stroke-width="3"/>`;
      else if (faceEyes === 'squint') inner = `<path d="M${n(x - 6)} ${n(cy)} h12" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
      else inner = `<circle cx="${n(x)}" cy="${n(cy)}" r="${faceEyes === 'wide' ? 6.5 : 5}" fill="${INK}"/><circle cx="${n(x + 1.8)}" cy="${n(cy - 1.8)}" r="2" fill="#fff"/>`;
      return `<circle cx="${n(x)}" cy="${n(cy)}" r="${n(13)}" fill="#fff" stroke="${INK}" stroke-width="${n(3.5 * k)}"/>` + inner;
    }).join('');
  }
  function faceSvg(p, sp, sx, s, profile, mood) {
    const ink = INK, open = 1 - mood, smile = mood;
    const eyesKind = p.face.eyes, blink = p.blink || 0;
    let out = '';
    if (sp.snout !== 'frog') {
      const eyeXs = profile ? [12 * s] : [sx - 15, sx + 15];
      if (sp.eyePatch) {
        out += eyeXs.map((x, i) => {
          const rot = (profile ? s : (i === 0 ? -1 : 1)) * 18;
          return `<ellipse cx="${n(x)}" cy="-6" rx="13.5" ry="10.5" fill="${ink}" transform="rotate(${n(rot)} ${n(x)} -6)"/>`;
        }).join('');
      }
      const eye = x => {
        if (eyesKind === 'closed' || blink > 0.5) return `<path d="M${n(x - 6)} -6 q6 6 12 0" fill="none" stroke="${sp.eyePatch ? '#fff' : ink}" stroke-width="3.2"/>`;
        if (eyesKind === 'squint') return `<path d="M${n(x - 6)} -6 h12" fill="none" stroke="${sp.eyePatch ? '#fff' : ink}" stroke-width="3.5"/>`;
        const r = eyesKind === 'wide' ? 5.4 : 4;
        if (sp.eyePatch) return `<circle cx="${n(x)}" cy="-6" r="${n(r + 1.2)}" fill="#fff"/><circle cx="${n(x)}" cy="-6" r="${n(r - 1)}" fill="${ink}"/><circle cx="${n(x + 1.6)}" cy="-7.6" r="1.8" fill="#fff"/>`;
        return `<circle cx="${n(x)}" cy="-6" r="${n(r)}" fill="${ink}"/><circle cx="${n(x + 1.6)}" cy="-7.6" r="1.6" fill="#fff"/>`;
      };
      out += eyeXs.map(eye).join('');
      if (open > 0.05) {
        if (profile) {
          out += `<path d="M${n(12 * s - 8)} -17 l13 ${3 * s * s}" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" opacity="${n(open)}"/>`;
        } else {
          out += `<path d="M${n(sx - 24)} -17 l13 5" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" opacity="${n(open)}"/>`;
          out += `<path d="M${n(sx + 11)} -12 l13 -5" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" opacity="${n(open)}"/>`;
        }
      }
    }
    if (sp.eyebrows) {
      const bx = profile ? [10 * s] : [sx - 15, sx + 15];
      out += bx.map(x => `<ellipse cx="${n(x)}" cy="-17" rx="6" ry="4.2" fill="${sp.cream}"/>`).join('');
    }
    if (sp.snout === 'fox') {
      const nx = profile ? 20 * s : sx;
      out += `<ellipse cx="${n(nx)}" cy="8" rx="${n(profile ? 15 : 17)}" ry="${n(11)}" fill="${sp.cream}"/>`;
      out += `<circle cx="${n(nx + (profile ? 8 * s : 0))}" cy="3" r="4" fill="${ink}"/>`;
    } else if (sp.snout === 'bear') {
      const nx = profile ? 18 * s : sx;
      out += `<ellipse cx="${n(nx)}" cy="9" rx="${n(profile ? 13 : 15)}" ry="${n(10)}" fill="${sp.cream}"/>`;
      out += `<ellipse cx="${n(nx + (profile ? 6 * s : 0))}" cy="4" rx="4.5" ry="3.5" fill="${ink}"/>`;
    } else if (sp.snout === 'cat') {
      const nx = profile ? 18 * s : sx;
      out += `<path d="M${n(nx - 4)} 4 h8 l-4 5 Z" fill="#f598a8" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`;
      if (!profile) [-1, 1].forEach(d => [0, 1, 2].forEach(i => {
        out += `<path d="M${n(sx + d * 7)} ${8 + i * 3} L${n(sx + d * 26)} ${n(4 + i * 5)}" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>`;
      }));
    } else if (sp.snout === 'bird') {
      const nx = profile ? 18 * s : sx;
      out += `<path d="M${n(nx - 9)} 3 L${n(nx + 11)} 8 L${n(nx - 9)} 13 Z" fill="#f5a623" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
      out += `<path d="M${n(nx + 5)} 8 h4" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
    } else if (sp.snout === 'bunny') {
      const nx = profile ? 18 * s : sx;
      out += `<path d="M${n(nx - 3)} 4 h6 l-3 5 Z" fill="${sp.cheek}" stroke="${ink}" stroke-width="1.5"/>`;
      out += `<path d="M${n(nx)} 9 v4 M${n(nx)} 13 q-4 4 -8 2 M${n(nx)} 13 q4 4 8 2" fill="none" stroke="${ink}" stroke-width="2.5"/>`;
      out += `<path d="M${n(nx - 26)} 6 h-12 M${n(nx - 26)} 12 l-12 4 M${n(nx + 26)} 6 h12 M${n(nx + 26)} 12 l12 4" fill="none" stroke="${ink}" stroke-width="1.6" opacity="0.7"/>`;
    }
    if (!profile && sp.snout !== 'frog') {
      out += `<ellipse cx="${n(sx - 26)}" cy="8" rx="7" ry="4.5" fill="${sp.cheek}" opacity="0.55"/>`;
      out += `<ellipse cx="${n(sx + 26)}" cy="8" rx="7" ry="4.5" fill="${sp.cheek}" opacity="0.55"/>`;
    }
    const mx = profile ? 16 * s : sx, mouth = p.face.mouth;
    const my = sp.snout === 'frog' ? 10 : (sp.snout === 'bunny' ? 18 : 16);
    if (mouth === 'open' || mouth === 'yawn') out += `<ellipse cx="${n(mx)}" cy="${n(my + 2)}" rx="${mouth === 'yawn' ? 7 : 5.5}" ry="${mouth === 'yawn' ? 11 : 8}" fill="${ink}"/>`;
    else if (mouth === 'o') out += `<circle cx="${n(mx)}" cy="${n(my + 2)}" r="4.5" fill="none" stroke="${ink}" stroke-width="3"/>`;
    else if (mouth === 'pucker') out += `<circle cx="${n(mx + 4 * s)}" cy="${n(my + 2)}" r="3.4" fill="${ink}"/>`;
    else if (mouth === 'chew') out += `<circle cx="${n(-24)}" cy="${n(my - 2)}" r="8" fill="${sp.fur}" stroke="${ink}" stroke-width="3"/><circle cx="24" cy="${n(my - 2)}" r="8" fill="${sp.fur}" stroke="${ink}" stroke-width="3"/><path d="M${n(mx - 7)} ${n(my + 2)} Q${n(mx)} ${n(my + 6)} ${n(mx + 7)} ${n(my + 2)}" fill="none" stroke="${ink}" stroke-width="3"/>`;
    else if (sp.snout === 'frog') {
      if (open > 0.01) out += `<path d="M${n(mx - 16)} ${n(my + 8)} Q${n(mx)} ${n(my - 6)} ${n(mx + 16)} ${n(my + 8)}" fill="none" stroke="${ink}" stroke-width="3.4" opacity="${n(open)}"/>`;
      out += `<path d="M${n(mx - 16)} ${n(my + 2)} Q${n(mx)} ${n(my + 12 + 4 * smile)} ${n(mx + 16)} ${n(my + 2)}" fill="none" stroke="${ink}" stroke-width="3.4" opacity="${n(Math.max(smile, 0.15))}"/>`;
    } else {
      if (open > 0.01) out += `<path d="M${n(mx - 8)} ${n(my + 5)} Q${n(mx)} ${n(my - 3)} ${n(mx + 8)} ${n(my + 5)}" fill="none" stroke="${ink}" stroke-width="3" opacity="${n(open)}"/>`;
      out += `<path d="M${n(mx - 8)} ${n(my)} Q${n(mx)} ${n(my + 7 + 3 * smile)} ${n(mx + 8)} ${n(my)}" fill="none" stroke="${ink}" stroke-width="3" opacity="${n(Math.max(smile, 0.15))}"/>`;
    }
    return out;
  }
  function drawChibiHead(p, sp, k, mood) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    let out = '';
    out += earsSvg(sp, sx, s, back, k);
    out += `<ellipse rx="55" ry="47" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4.5)}"/>`;
    if (sp.stripes && !back) out += [-14, 0, 14].map(x => `<path d="M${n(x + sx * 0.5)} -41 L${n(x * 0.8 + sx * 0.5)} -32" fill="none" stroke="${sp.stripes}" stroke-width="${n(4.5)}" stroke-linecap="round"/>`).join('');
    if (sp.snout === 'frog') {
      out += `<ellipse cx="0" cy="16" rx="34" ry="20" fill="${sp.cream}" opacity="0.85"/>`;
      if (!back) {
        out += `<ellipse cx="${n(sx - 24)}" cy="8" rx="8" ry="5" fill="${sp.cheek}" opacity="0.6"/>`;
        out += `<ellipse cx="${n(sx + 24)}" cy="8" rx="8" ry="5" fill="${sp.cheek}" opacity="0.6"/>`;
      }
    }
    if (back) {
      if (sp.ears === 'round') out += `<ellipse cx="0" cy="4" rx="30" ry="26" fill="${sp.fur}" opacity="0.4"/>`;
      return out;
    }
    if (sp.snout === 'frog') {
      out += frogEyesSvg(sx, s, profile, back, k, p.face.eyes, p.blink || 0);
      const openBrow = 1 - mood;
      if (openBrow > 0.05) {
        const positions = profile ? [14 * s] : [sx - 20, sx + 20];
        positions.forEach((x, i) => {
          const dir = profile ? 1 : (i === 0 ? 1 : -1);
          out += `<path d="M${n(x - 7)} ${n(-50 + (dir > 0 ? 0 : 3))} l12 ${n(4 * dir)}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" opacity="${n(openBrow)}"/>`;
        });
      }
    }
    out += faceSvg(p, sp, sx, s, profile, mood);
    return out;
  }
  function tailSvg(sp, hip, facing, k) {
    if (sp.tail === 'none' || sp.tail === 'pom' || sp.tail === 'cotton') return '';
    const dir = facing < 0 ? 1 : -1;
    const rootX = hip.x + dir * 26 * k, rootY = hip.y + 8 * k;
    const tipX = hip.x + dir * 70 * k, tipY = hip.y - 10 * k;
    if (sp.tail === 'bushy') {
      const d = `M${n(rootX)} ${n(rootY)} Q${n(hip.x + dir * 58 * k)} ${n(hip.y - 2 * k)} ${n(tipX)} ${n(tipY)} Q${n(hip.x + dir * 76 * k)} ${n(hip.y - 8 * k)} ${n(hip.x + dir * 62 * k)} ${n(hip.y + 14 * k)} Q${n(hip.x + dir * 42 * k)} ${n(hip.y + 18 * k)} ${n(rootX)} ${n(rootY)}Z`;
      return `<path d="${d}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
        `<circle cx="${n(tipX)}" cy="${n(tipY + 4 * k)}" r="${n(8 * k)}" fill="${sp.cream}"/>`;
    }
    if (sp.tail === 'curl') {
      const d = `M${n(rootX)} ${n(rootY)} Q${n(hip.x + dir * 70 * k)} ${n(hip.y + 6 * k)} ${n(hip.x + dir * 66 * k)} ${n(hip.y - 26 * k)} Q${n(hip.x + dir * 62 * k)} ${n(hip.y - 48 * k)} ${n(hip.x + dir * 44 * k)} ${n(hip.y - 44 * k)}`;
      return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(14 * k)}" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${sp.fur}" stroke-width="${n(8 * k)}" stroke-linecap="round"/>` +
        `<circle cx="${n(hip.x + dir * 44 * k)}" cy="${n(hip.y - 44 * k)}" r="${n(7 * k)}" fill="${sp.cream}" stroke="${INK}" stroke-width="${n(2 * k)}"/>`;
    }
    const d = `M${n(rootX)} ${n(rootY)} Q${n(hip.x + dir * 64 * k)} ${n(hip.y + 18 * k)} ${n(tipX)} ${n(tipY)}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(13 * k)}" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${sp.fur}" stroke-width="${n(8 * k)}" stroke-linecap="round"/>` +
      `<circle cx="${n(tipX)}" cy="${n(tipY)}" r="${n(7 * k)}" fill="${sp.cream}" stroke="${INK}" stroke-width="${n(2 * k)}"/>`;
  }
  function torsoSvg(sp, s, k, P) {
    P = P || PROP_DFLT;
    const torsoColor = s.cos < 0 ? sp.outfitBack : sp.outfit;
    const dir = dirOf(s.hip, s.shoulder), perp = point(-dir.y, dir.x);
    const wTop = (34 + 10 * Math.abs(s.cos)) * P.torsoW * k, wBot = (36 + 10 * Math.abs(s.cos)) * P.torsoW * k;
    const at = (base, along, across) => point(base.x + dir.x * along + perp.x * across, base.y + dir.y * along + perp.y * across);
    const len = Math.hypot(s.shoulder.x - s.hip.x, s.shoulder.y - s.hip.y);
    // plump capsule/pear torso: rounded top at shoulder, soft curved sides, round bottom at hip
    const topC = at(s.hip, len, 0), botC = at(s.hip, -P.torsoB * k, 0);
    const p1 = at(topC, -6 * k, -wTop), p2 = at(topC, -6 * k, wTop);
    const p3 = at(botC, 0, wBot), p4 = at(botC, 0, -wBot);
    const c1 = at(topC, len * 0.28, -wBot * 1.04), c2 = at(topC, len * 0.28, wBot * 1.04);
    const body = `<path d="M${coords(p1)} Q${coords(at(topC, -16 * k, 0))} ${coords(p2)} ` +
      `Q${coords(c2)} ${coords(p3)} ` +
      `Q${coords(at(botC, wBot * 0.62, 0))} ${coords(p4)} ` +
      `Q${coords(c1)} ${coords(p1)}Z" fill="${torsoColor}" stroke="${INK}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>`;
    const cx = (topC.x + botC.x) / 2, cy = (topC.y + botC.y) / 2;
    const w = wBot / k;
    let extra = '';
    if (s.cos >= 0) {
      extra += `<ellipse cx="${n(cx)}" cy="${n(cy + 14 * k)}" rx="${n(w * 0.58 * k)}" ry="${n(w * 0.68 * k)}" fill="${sp.cream}" opacity="0.95"/>`;
      if (sp.stripe) extra += line(at(topC, len * 0.3, -wTop * 0.85), at(topC, len * 0.3, wTop * 0.85), 6 * k, sp.stripe);
      if (sp.bandana) extra += `<path d="M${coords(at(topC, 2 * k, -wTop * 0.85))} L${coords(at(topC, 2 * k, wTop * 0.85))} L${coords(at(topC, 22 * k, 0))}Z" fill="${sp.bandana}" stroke="${INK}" stroke-width="${n(3 * k)}" stroke-linejoin="round"/>`;
      if (sp.eyePatch) {
        extra += line(at(topC, 6 * k, -wTop * 0.62), at(botC, -len * 0.24, -wBot * 0.34), 5 * k, INK);
        extra += line(at(topC, 6 * k, wTop * 0.62), at(botC, -len * 0.24, wBot * 0.34), 5 * k, INK);
        extra += `<circle cx="${n(at(botC, -len * 0.22, -wBot * 0.34).x)}" cy="${n(at(botC, -len * 0.22, -wBot * 0.34).y)}" r="${n(3.5 * k)}" fill="${INK}"/><circle cx="${n(at(botC, -len * 0.22, wBot * 0.34).x)}" cy="${n(at(botC, -len * 0.22, wBot * 0.34).y)}" r="${n(3.5 * k)}" fill="${INK}"/>`;
      }
      if (sp.ears === 'tall') {
        extra += `<circle cx="${n(at(topC, len * 0.34, -wTop * 0.4).x)}" cy="${n(at(topC, len * 0.34, -wTop * 0.4).y)}" r="${n(4 * k)}" fill="#fff" stroke="${INK}" stroke-width="${n(2 * k)}"/>`;
        extra += `<circle cx="${n(at(topC, len * 0.34, wTop * 0.4).x)}" cy="${n(at(topC, len * 0.34, wTop * 0.4).y)}" r="${n(4 * k)}" fill="#fff" stroke="${INK}" stroke-width="${n(2 * k)}"/>`;
      }
    }
    return body + extra;
  }
  /* ===== 小鸟：不套人形骨架 =====
     小鸡/麻雀式的萌系比例：头比身体还宽、蛋形小身子、短翅短尾、小短腿；
     姿势仍取同一套剪辑算出的世界坐标（髋部朝向、旋转、脚的位置），
     所以 stand / sit / sleep / eat / fly 的动作照样成立。 */
  function birdFigure(p, clip) {
    const sp = SPECIES.bird, k = p.scale, s = rig.skeleton(p);
    const U = s.upper, R = s.rotation;
    const ax = point(Math.sin(rad(U)), -Math.cos(rad(U)));      // 身体轴：臀 -> 头
    const fw = point(Math.cos(rad(U)), Math.sin(rad(U)));       // 直立时的朝向
    /* 骨架是给人形的（腿长 ~155），小鸟腿只有 54k，所以整只鸟要往下压到脚刚好落地；
       压多少 = 原脚到髋的距离 - 腿长，钳在合理范围里，避免 dangle / 躺姿被拉飞。 */
    const LEG_LEN = 72 * k;
    const footGY = (s.leftFoot.y + s.rightFoot.y) / 2;
    const shiftY = (String(clip || '') === 'fly' || Math.abs(Math.sin(rad(s.rotation))) > 0.55)
      ? 0
      : Math.max(-24 * k, Math.min(footGY - s.hip.y - LEG_LEN + 10 * k, 170 * k));
    const hip = point(s.hip.x, s.hip.y + shiftY);
    const at = (u, v) => point(hip.x + ax.x * u + fw.x * v, hip.y + ax.y * u + fw.y * v);
    const facing = s.facing, dir = facing >= 0 ? 1 : -1;
    const flat = Math.abs(Math.sin(rad(R)));                    // 0 直立，1 飞/躺
    const front = Math.abs(facing) < 0.35 && flat < 0.5;
    const flying = String(clip || '') === 'fly';       // 只有 fly 才张开翅膀
    const lying = flat > 0.55;                        // 躺下时收腿
    const eating = String(clip || '').indexOf('eat') === 0;
    const drinking = String(clip || '').indexOf('drink') === 0;
    const asleep = p.face.eyes === 'closed';
    const openMouth = ['open', 'chew', 'o'].indexOf(p.face.mouth) >= 0;

    /* 比例：整只鸟高约 174k（略低于人形 198k），头直径 68k ≈ 身宽的 0.72，头大身小才萌 */
    const bodyU = -6 * k, bodyRy = 58 * k, bodyRx = 44 * k, headR = 35 * k;
    const bodyC = at(bodyU, 0);
    const bodyBottom = bodyU - bodyRy;
    const headC = at(bodyU + bodyRy + headR * 0.58, dir * 5 * k);   // 头压在身体上，不画脖子
    const tilt = flying ? 30 : 0;                                 // 飞的姿势整体前倾（小一点更自然）
    /* 飞/躺时头保持竖直：喙朝前（飞）或沿身体朝前（躺），眼睛在喙上方 */
    const up = (flying || lying) ? point(0, -1) : ax;
    const bd = flying ? point(dir, 0) : (lying ? point(ax.x, ax.y) : (front ? point(0, 1) : point(fw.x * dir, fw.y * dir)));
    const perp = point(-bd.y, bd.x);
    const inkFig = (d, fill, w) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${n((w || 4.2) * k)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const P = pts => pts.map(q => `${n(q.x)} ${n(q.y)}`).join(' L');

    /* ---- 腿：肚子底下伸出的小短腿 + 三趾；飞/躺时收起 ---- */
    const legOf = side => {
      const raw = s[side + 'Foot'];
      const root = at(bodyBottom + 8 * k, (side === 'left' ? -1 : 1) * 13 * k);
      const ang = Math.atan2(raw.y - s.hip.y, raw.x - s.hip.x) || Math.PI / 2;
      const foot = point(root.x + Math.cos(ang) * LEG_LEN, root.y + Math.sin(ang) * LEG_LEN);
      const knee = point((root.x + foot.x) / 2 + Math.cos(ang + Math.PI / 2) * 3 * k,
        (root.y + foot.y) / 2 + Math.sin(ang + Math.PI / 2) * 3 * k);
      const back = s.layers[side] === 'back';
      const col = back ? sp.legsBack : sp.legs;
      const mid = point((root.x + foot.x) / 2 + (knee.x - (root.x + foot.x) / 2) * .3,
        (root.y + foot.y) / 2 + (knee.y - (root.y + foot.y) / 2) * .3);
      const d = `M${n(root.x)} ${n(root.y)} Q${n(mid.x)} ${n(mid.y)} ${n(foot.x)} ${n(foot.y)}`;
      let out = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(8.4 * k)}" stroke-linecap="round"/>` +
        `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(4.2 * k)}" stroke-linecap="round"/>`;
      [26, 0, -26].forEach(deg => {
        const a = rad(deg + (dir > 0 ? 90 : -90)) * dir;
        const toe = point(foot.x + Math.sin(a) * 12 * k, foot.y + Math.cos(a) * 12 * k * 0.36 + 2 * k);
        out += line(foot, toe, 5.6 * k, INK) + line(foot, toe, 2.4 * k, col);
      });
      return out;
    };
    const tuckOf = side => {
      const root = at(bodyBottom + 12 * k, (side === 'left' ? -1 : 1) * 11 * k);
      const tip = point(root.x - ax.x * 18 * k + (side === 'left' ? -1 : 1) * fw.x * 4 * k,
        root.y - ax.y * 18 * k + (side === 'left' ? -1 : 1) * fw.y * 4 * k);
      return line(root, tip, 6.4 * k, INK) + line(root, tip, 3 * k, sp.legsBack);
    };
    const legs = (flying || lying) ? tuckOf('left') + tuckOf('right') : legOf('left') + legOf('right');

    /* ---- 翅膀：小小一片贴着身侧；飞的时候向两侧展开并拍打 ---- */
    const armUp = (p.arms.left.upper[0] + p.arms.right.upper[0]) / 2;
    const flap = Math.max(-26, Math.min(26, (armUp - 168) * 1.4));
    const wingPath = (l, w) =>
      `M0 0 C${n(l * .32)} ${n(-w * 1.06)} ${n(l * .76)} ${n(-w * .92)} ${n(l)} ${n(-w * .08)}` +
      ` C${n(l * .9)} ${n(w * .14)} ${n(l * .8)} ${n(w * .28)} ${n(l * .68)} ${n(w * .36)}` +
      ` L${n(l * .48)} ${n(w * .46)} L${n(l * .32)} ${n(w * .4)} L${n(l * .18)} ${n(w * .48)}` +
      ` Q${n(l * .04)} ${n(w * .3)} 0 0 Z`;
    const wingOf = side => {
      const sideSign = side === 'left' ? -1 : 1;
      const root = at((flying ? 4 : 26) * k, sideSign * bodyRx * 0.86);
      let d;
      if (flying) {
        const base = point(sideSign * fw.x, sideSign * fw.y);
        const a = rad(sideSign * flap);
        d = point(base.x * Math.cos(a) - base.y * Math.sin(a), base.x * Math.sin(a) + base.y * Math.cos(a));
      } else {
        const bx = -ax.x * 0.96 - fw.x * dir * 0.16 + fw.x * sideSign * 0.2, by = -ax.y * 0.96 - fw.y * dir * 0.16 + fw.y * sideSign * 0.2;
        const bl = Math.hypot(bx, by) || 1;
        d = point(bx / bl, by / bl);
      }
      const len = flying ? 66 * k : 44 * k, wid = flying ? 25 * k : 15 * k;
      const ang = Math.atan2(d.y, d.x) * 180 / PI;
      return `<g transform="translate(${n(root.x)} ${n(root.y)}) rotate(${n(ang)})">` +
        inkFig(wingPath(len, wid), side === 'left' ? sp.furBack : sp.fur) +
        `<path d="M${n(len * .46)} ${n(wid * .32)} Q${n(len * .58)} ${n(wid * .1)} ${n(len * .74)} ${n(-wid * .04)}" fill="none" stroke="${INK}" stroke-width="${n(2 * k)}" stroke-linecap="round" opacity=".45"/>` +
        `<path d="M${n(len * .3)} ${n(wid * .36)} Q${n(len * .42)} ${n(wid * .12)} ${n(len * .56)} ${n(0)}" fill="none" stroke="${INK}" stroke-width="${n(1.8 * k)}" stroke-linecap="round" opacity=".34"/>` +
        `</g>`;
    };

    /* ---- 尾羽：三根小短羽，从身体后下方翘出去 ---- */
    const tailRoot = at(bodyBottom + 22 * k, 0);
    let td;
    if (flying) td = point(-ax.x, -ax.y);
    else {
      const bx = -fw.x * dir, by = -fw.y * dir;
      td = point(bx * 0.9 - ax.x * 0.3, by * 0.9 - ax.y * 0.3);
    }
    const tailLen = flying ? 30 * k : 24 * k;
    const tailSvg = [-19, 0, 19].map(deg => {
      const a = rad(deg), dx = td.x * Math.cos(a) - td.y * Math.sin(a), dy = td.x * Math.sin(a) + td.y * Math.cos(a);
      const tip = point(tailRoot.x + dx * tailLen, tailRoot.y + dy * tailLen);
      return line(tailRoot, tip, 11 * k, INK) + line(tailRoot, tip, 6.4 * k, sp.furBack);
    }).join('');

    /* ---- 身体：上窄下宽的蛋形，肚子一块奶油色 ---- */
    const bod = `M${n(-bodyRx)} ${n(bodyRy * .1)}` +
      ` C${n(-bodyRx)} ${n(-bodyRy * .82)} ${n(-bodyRx * .5)} ${n(-bodyRy)} 0 ${n(-bodyRy)}` +
      ` C${n(bodyRx * .5)} ${n(-bodyRy)} ${n(bodyRx)} ${n(-bodyRy * .82)} ${n(bodyRx)} ${n(bodyRy * .1)}` +
      ` C${n(bodyRx)} ${n(bodyRy * .84)} ${n(bodyRx * .52)} ${n(bodyRy * 1.02)} 0 ${n(bodyRy * 1.02)}` +
      ` C${n(-bodyRx * .52)} ${n(bodyRy * 1.02)} ${n(-bodyRx)} ${n(bodyRy * .84)} ${n(-bodyRx)} ${n(bodyRy * .1)} Z`;
    const body = `<g transform="translate(${n(bodyC.x)} ${n(bodyC.y)}) rotate(${n(U)})">` +
      `<path d="${bod}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4.2 * k)}" stroke-linejoin="round"/>` +
      `<ellipse cx="0" cy="${n(bodyRy * .3)}" rx="${n(bodyRx * .64)}" ry="${n(bodyRy * .58)}" fill="${sp.cream}"/>` +
      `</g>`;

    /* ---- 头：圆脑袋 + 大豆眼 + 小尖喙 + 腮红 + 三根呆毛 ---- */
    const eye = (c, r) => `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(r)}" fill="${INK}"/>` +
      `<circle cx="${n(c.x + r * .34)}" cy="${n(c.y - r * .36)}" r="${n(r * .36)}" fill="#fff"/>` +
      `<circle cx="${n(c.x - r * .3)}" cy="${n(c.y + r * .34)}" r="${n(r * .16)}" fill="#fff" opacity=".7"/>`;
    const closedEye = c => `<path d="M${n(c.x - 8 * k)} ${n(c.y)} Q${n(c.x)} ${n(c.y + 6.4 * k)} ${n(c.x + 8 * k)} ${n(c.y)}" fill="none" stroke="${INK}" stroke-width="${n(3.2 * k)}" stroke-linecap="round"/>`;
    let head = `<circle cx="${n(headC.x)}" cy="${n(headC.y)}" r="${n(headR)}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4.2 * k)}"/>`;
    head += `<ellipse cx="${n(headC.x + bd.x * 10 * k)}" cy="${n(headC.y + bd.y * 10 * k)}" rx="${n(headR * .52)}" ry="${n(headR * .42)}" fill="${sp.cream}"/>`;

    if (front) {
      const e1 = point(headC.x + fw.x * 14 * k + up.x * 3 * k, headC.y + fw.y * 14 * k + up.y * 3 * k);
      const e2 = point(headC.x - fw.x * 14 * k + up.x * 3 * k, headC.y - fw.y * 14 * k + up.y * 3 * k);
      head += asleep ? closedEye(e1) + closedEye(e2) : eye(e1, 8 * k) + eye(e2, 8 * k);
      head += `<circle cx="${n(headC.x - fw.x * 25 * k + up.x * -9 * k)}" cy="${n(headC.y - fw.y * 25 * k + up.y * -9 * k)}" r="${n(6.4 * k)}" fill="${sp.cheek}" opacity=".62"/>`;
      head += `<circle cx="${n(headC.x + fw.x * 25 * k + up.x * -9 * k)}" cy="${n(headC.y + fw.y * 25 * k + up.y * -9 * k)}" r="${n(6.4 * k)}" fill="${sp.cheek}" opacity=".62"/>`;
    } else {
      const e1 = point(headC.x + bd.x * 12 * k + up.x * 8 * k, headC.y + bd.y * 12 * k + up.y * 8 * k);
      head += asleep ? closedEye(e1) : eye(e1, 8.2 * k);
      head += `<circle cx="${n(headC.x - bd.x * 4 * k + up.x * -6 * k)}" cy="${n(headC.y - bd.y * 4 * k + up.y * -6 * k)}" r="${n(6.6 * k)}" fill="${sp.cheek}" opacity=".58"/>`;
    }

    /* 喙：小巧的三角 */
    const beakBase = point(headC.x + bd.x * headR * 0.7, headC.y + bd.y * headR * 0.7);
    if (front) {
      const p1 = point(beakBase.x + perp.x * 7.4 * k, beakBase.y + perp.y * 7.4 * k);
      const p2 = point(beakBase.x - perp.x * 7.4 * k, beakBase.y - perp.y * 7.4 * k);
      const tip = point(beakBase.x + bd.x * 9 * k, beakBase.y + bd.y * 9 * k);
      head += inkFig(`M${P([p1, tip, p2])} Z`, openMouth ? '#e0742a' : '#f7a92c', 2.6);
    } else {
      const w = 6.4 * k;
      const a1 = point(beakBase.x + up.x * w, beakBase.y + up.y * w);
      const a2 = point(beakBase.x - up.x * w, beakBase.y - up.y * w);
      const tip = point(headC.x + bd.x * (headR + 11 * k), headC.y + bd.y * (headR + 11 * k));
      head += inkFig(`M${P([a1, tip, a2])} Z`, '#f7a92c', 2.8);
      if (openMouth) {
        const lowTip = point(tip.x + up.x * -5.6 * k, tip.y + up.y * -5.6 * k);
        head += inkFig(`M${P([a2, lowTip, point(beakBase.x - up.x * 1.6 * k, beakBase.y - up.y * 1.6 * k)])} Z`, '#e0742a', 2.2);
      }
    }
    /* 呆毛：三根短羽毛 */
    const crestRoot = point(headC.x + up.x * headR * 0.86, headC.y + up.y * headR * 0.86);
    head += [-1, 0, 1].map(i => {
      const a = rad(i * 27), cx2 = -up.y, cy2 = up.x;
      const dx = up.x * Math.cos(a) + cx2 * Math.sin(a), dy = up.y * Math.cos(a) + cy2 * Math.sin(a);
      return line(crestRoot, point(crestRoot.x + dx * 11 * k, crestRoot.y + dy * 11 * k), 3.8 * k, INK);
    }).join('');

    /* 喝水：鸟没有手，杯子直接叼在喙边，靠 targets 的高度决定抬到多高 */
    if (drinking && !flying && !lying) {
      const rh = (p.targets && p.targets.rightHand) || null;
      const lift = rh ? Math.max(0, Math.min(1, (470 - rh.y) / 135)) : .6;
      /* 侧脸时杯子挂在喙尖外、杯身朝右下（或左下）；正脸时竖直挂在喙下方 */
      const cupAt = front
        ? point(headC.x + bd.x * (headR + 3 * k), headC.y + bd.y * (headR + 3 * k) + (1 - lift) * 8 * k)
        : point(headC.x + bd.x * (headR + 3 * k) + fw.x * dir * 3 * k, headC.y + bd.y * (headR + 3 * k) + fw.y * dir * 3 * k + (1 - lift) * 8 * k);
      const ang = front ? 8 : -66 * dir;
      head += `<g transform="translate(${n(cupAt.x)} ${n(cupAt.y)}) rotate(${n(ang)})">` +
        `<path d="M${n(-10 * k)} 0 L${n(10 * k)} 0 L${n(7 * k)} ${n(21 * k)} Q0 ${n(25 * k)} ${n(-7 * k)} ${n(21 * k)} Z" fill="#ffffff" stroke="${INK}" stroke-width="${n(3 * k)}" stroke-linejoin="round"/>` +
        `<path d="M${n(-7.4 * k)} ${n(7 * k)} L${n(7.4 * k)} ${n(7 * k)} L${n(6 * k)} ${n(18 * k)} Q0 ${n(21.4 * k)} ${n(-6 * k)} ${n(18 * k)} Z" fill="#ffb74d"/>` +
        `<path d="M${n(-10.4 * k)} ${n(-3.4 * k)} L${n(10.4 * k)} ${n(-3.4 * k)} L${n(10.4 * k)} 0 L${n(-10.4 * k)} 0 Z" fill="#fff6e0" stroke="${INK}" stroke-width="${n(2.6 * k)}" stroke-linejoin="round"/>` +
        `</g>`;
    }

    /* 吃东西：喙边一颗小浆果 */
    if (eating && !flying && !lying) {
      const bc = point(headC.x + bd.x * (headR + 12 * k), headC.y + bd.y * (headR + 12 * k) + 5 * k);
      head += `<circle cx="${n(bc.x)}" cy="${n(bc.y)}" r="${n(6.4 * k)}" fill="#e8555f" stroke="${INK}" stroke-width="${n(2.2 * k)}"/>` +
        `<path d="M${n(bc.x)} ${n(bc.y - 6.4 * k)} q${n(5.6 * k)} ${n(-5 * k)} ${n(8.8 * k)} ${n(-2.4 * k)}" fill="none" stroke="#3f8f4a" stroke-width="${n(2.4 * k)}" stroke-linecap="round"/>`;
    }

    const headUpright = tilt ? `<g transform="rotate(${n(-tilt)} ${n(headC.x)} ${n(headC.y)})">${head}</g>` : head;
    const inner = legs + tailSvg + wingOf('left') + body + wingOf('right') + headUpright;
    if (tilt) return `<g transform="rotate(${n(tilt)} ${n(hip.x)} ${n(hip.y)})">${inner}</g>`;
    return inner;
  }
  function drawCharacter(p, charId, part = 'all', clip = '') {
    if (charId === 'hero' || !SPECIES[charId]) return rig.drawFigure(p, 'hero', part);
    if (charId === 'bird') return (part === 'all' || part === 'body') ? birdFigure(p, clip) : '';
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    const sp = SPECIES[charId];
    const k = p.scale, s = rig.skeleton(p), mood = p.face.mood;
    const armFurOf = side => s.layers[side] === 'back' ? (sp.armFur ? '#1a2c36' : sp.furBack) : (sp.armFur || sp.fur);
    const legColorOf = side => s.layers[side] === 'back' ? sp.legsBack : sp.legs;
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const P = propOf(charId), LW = P.limbW;
    const seamless = (a, m, b, wU, wL, color) =>
      line(a, m, (wU * LW + 9) * k, INK) + line(m, b, (wL * LW + 9) * k, INK) +
      line(a, m, wU * LW * k, color) + line(m, b, wL * LW * k, color);
    const armUpperSvg = side => {
      const A = s[side + 'Shoulder'], M = s[side + 'Elbow'];
      return line(A, M, (22 * LW + 9) * k, INK) + line(A, M, 22 * LW * k, armFurOf(side));
    };
    const armLowerSvg = side => {
      const M = s[side + 'Elbow'], B = s[side + 'Hand'];
      return line(M, B, (20 * LW + 9) * k, INK) + line(M, B, 20 * LW * k, armFurOf(side)) +
        drawPaw(B, M, s.head, p.arms[side].hand, armFurOf(side), k * LW);
    };
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => seamless(s[side + 'Hip'], s[side + 'Knee'], s[side + 'Foot'], 25, 22, legColorOf(side));
    const shoeOf = side => {
      const ankle = s[side + 'Foot'];
      const fp = rig.footPose(p, s, side);
      if (fp.front && fp.grounded) return `<ellipse cx="${n(ankle.x + 5 * k)}" cy="${n(ankle.y + 2 * k)}" rx="${n(18 * LW * k)}" ry="${n(9.5 * LW * k)}" fill="${sp.shoes}" stroke="${INK}" stroke-width="${n(3 * k)}"/>`;
      return `<ellipse cx="${n(ankle.x + fp.dir * 10 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(21 * LW * k)}" ry="${n(10.5 * LW * k)}" fill="${sp.shoes}" stroke="${INK}" stroke-width="${n(3 * k)}"${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
    };
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    const headCenter = point(s.head.x + (s.shoulder.x - s.head.x) * 0.22, s.head.y + (s.shoulder.y - s.head.y) * 0.22);
    const head = `<g transform="translate(${coords(headCenter)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k * 0.98 * P.headS)})">${drawChibiHead(p, sp, k, mood)}</g>`;
    const tail = tailSvg(sp, s.hip, s.facing, k);
    const torsoBlock = s.cos < 0 ? torsoSvg(sp, s, k, P) + tail : tail + torsoSvg(sp, s, k, P);
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torsoBlock + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  function drawFriend(p, charId, part = 'all') { return rig.drawFigure(p, 'friend', part); }
  function smearSkin(charId) {
    if (charId === 'hero' || !SPECIES[charId]) return rig.SKINS.hero;
    const sp = SPECIES[charId];
    return { ink: INK, sleeve: sp.armFur || sp.fur, flesh: sp.armFur || sp.fur, legs: sp.legs };
  }
  function drawAvatarSvg(charId) {
    if (charId === 'hero') {
      return `<svg viewBox="-40 -40 80 80" width="64" height="64"><circle r="30" fill="#ffd6b4" stroke="${INK}" stroke-width="4"/><path d="M-27 -10 Q-29 -35 -5 -34 Q19 -36 29 -19 L26 -13 Q10 -18 3 -25 Q-7 -13 -27 -10Z" fill="${INK}"/><circle cx="-11" cy="-2" r="3" fill="${INK}"/><circle cx="11" cy="-2" r="3" fill="${INK}"/><path d="M-9 14 Q0 22 10 14" fill="none" stroke="${INK}" stroke-width="3.4"/></svg>`;
    }
    const sp = SPECIES[charId];
    const fakePose = { yaw: 0, head: { yaw: 0 }, face: { eyes: 'open', mouth: 'auto', mood: 1 }, blink: 0 };
    const head = drawChibiHead(fakePose, sp, 1, 1);
    return `<svg viewBox="-76 -96 152 152" width="64" height="64">${head}</svg>`;
  }
  const api = { CHARACTERS, drawCharacter, drawFriend, smearSkin, drawAvatarSvg, propOf, earTopOf };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, { animals: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);

