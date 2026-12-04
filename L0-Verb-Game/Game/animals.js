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
    { id: 'fox', name: '小橘狐', en: 'fox' },
    { id: 'panda', name: '熊猫团子', en: 'panda' },
    { id: 'bunny', name: '蹦蹦兔', en: 'bunny' },
    { id: 'shiba', name: '柴柴君', en: 'shiba' },
    { id: 'frog', name: '呱呱蛙', en: 'frog' },
    { id: 'sentai', name: '假面英雄', en: 'sentai' }
  ];

  const SPECIES = {
    fox: {
      fur: '#f2853d', furBack: '#d46924', cream: '#fff2dc',
      outfit: '#2d8c9e', outfitBack: '#226c7a', legs: '#f2853d', legsBack: '#d46924',
      shoes: '#263d4a', cheek: '#f8a988', ears: 'pointed', tail: 'bushy', snout: 'fox'
    },
    panda: {
      fur: '#fffaf2', furBack: '#e8ddce', cream: '#fffaf2',
      outfit: '#ef6247', outfitBack: '#c94d36', legs: '#263d4a', legsBack: '#1a2c36',
      shoes: '#263d4a', cheek: '#f5a0a0', ears: 'round', tail: 'pom', snout: 'bear', armFur: '#263d4a', eyePatch: true
    },
    bunny: {
      fur: '#fff6ea', furBack: '#e9dbc9', cream: '#fff6ea',
      outfit: '#f5b324', outfitBack: '#cf9416', legs: '#fff6ea', legsBack: '#e9dbc9',
      shoes: '#4c9ec4', cheek: '#f598a8', ears: 'tall', tail: 'cotton', snout: 'bunny'
    },
    shiba: {
      fur: '#ebb04c', furBack: '#cf9334', cream: '#fff3dc',
      outfit: '#28b477', outfitBack: '#1e8f5c', legs: '#ebb04c', legsBack: '#cf9334',
      shoes: '#263d4a', cheek: '#f59a78', ears: 'pointed', tail: 'curl', snout: 'fox', bandana: '#ef6247', eyebrows: true
    },
    frog: {
      fur: '#68c96b', furBack: '#4da852', cream: '#d9f4b8',
      outfit: '#ef6247', outfitBack: '#c94d36', legs: '#68c96b', legsBack: '#4da852',
      shoes: '#f5b324', cheek: '#f598a8', ears: 'none', tail: 'none', snout: 'frog', stripe: '#f5b324'
    }
  };

  function line(a, b, width, color) {
    return `<line x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round"/>`;
  }
  function dirOf(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
    return point(dx / d, dy / d);
  }
  function drawLimb(a, b, width, color, k, ink) {
    return line(a, b, (width + 8) * k, ink || INK) + line(a, b, width * k, color);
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
      return `<circle cx="${n(-30 + shift)}" cy="-40" r="${n(15)}" fill="${INK}"/>` +
        `<circle cx="${n(30 + shift)}" cy="-40" r="${n(15)}" fill="${INK}"/>`;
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
    if (sp.ears !== 'none' && sp.snout !== 'frog') {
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
  function shoeRot(p, s, side) { return rig.footPose(p, s, side); }
  function drawChibiHead(p, sp, k, mood) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    let out = '';
    out += earsSvg(sp, sx, s, back, k);
    out += `<ellipse rx="55" ry="47" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4.5)}"/>`;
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
    if (sp.tail === 'none') return '';
    const dir = Math.abs(facing) < 0.3 ? 0 : facing > 0 ? -1 : 1;
    const bx = hip.x + dir * 20 * k, by = hip.y + 6 * k;
    if (sp.tail === 'bushy') {
      return `<path d="M${n(hip.x)} ${n(hip.y)} Q${n(bx + dir * 26 * k)} ${n(by - 6 * k)} ${n(bx + dir * 34 * k)} ${n(by - 30 * k)} Q${n(bx + dir * 44 * k)} ${n(by - 8 * k)} ${n(bx + dir * 30 * k)} ${n(by + 12 * k)} Q${n(bx + dir * 10 * k)} ${n(by + 16 * k)} ${n(hip.x)} ${n(hip.y + 10 * k)}Z" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
        `<circle cx="${n(bx + dir * 33 * k)}" cy="${n(by - 26 * k)}" r="${n(9 * k)}" fill="${sp.cream}"/>`;
    }
    if (sp.tail === 'pom') return `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(9 * k)}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(3 * k)}"/>`;
    if (sp.tail === 'cotton') return `<circle cx="${n(bx)}" cy="${n(by)}" r="${n(11 * k)}" fill="#fff" stroke="${INK}" stroke-width="${n(3.5 * k)}"/>`;
    if (sp.tail === 'curl') {
      return `<path d="M${n(hip.x)} ${n(hip.y)} q${n(dir * 22 * k)} ${n(-14 * k)} ${n(dir * 30 * k)} ${n(-34 * k)}" fill="none" stroke="${INK}" stroke-width="${n(15 * k)}" stroke-linecap="round"/>` +
        `<path d="M${n(hip.x)} ${n(hip.y)} q${n(dir * 22 * k)} ${n(-14 * k)} ${n(dir * 30 * k)} ${n(-34 * k)}" fill="none" stroke="${sp.fur}" stroke-width="${n(9 * k)}" stroke-linecap="round"/>` +
        `<circle cx="${n(hip.x + dir * 30 * k)}" cy="${n(hip.y - 34 * k)}" r="${n(7 * k)}" fill="${sp.cream}" stroke="${INK}" stroke-width="${n(2.5 * k)}"/>`;
    }
    return '';
  }
  function torsoSvg(sp, s, k) {
    const torsoColor = s.cos < 0 ? sp.outfitBack : sp.outfit;
    const dir = dirOf(s.hip, s.shoulder), perp = point(-dir.y, dir.x);
    const wTop = (34 + 10 * Math.abs(s.cos)) * k, wBot = (36 + 10 * Math.abs(s.cos)) * k;
    const at = (base, along, across) => point(base.x + dir.x * along + perp.x * across, base.y + dir.y * along + perp.y * across);
    const len = Math.hypot(s.shoulder.x - s.hip.x, s.shoulder.y - s.hip.y);
    // plump capsule/pear torso: rounded top at shoulder, soft curved sides, round bottom at hip
    const topC = at(s.hip, len, 0), botC = s.hip;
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
      if (sp.ears === 'round') {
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
  function chibiBody(p, sp, part, o) {
    o = o || {};
    const k = p.scale, s = rig.skeleton(p), mood = p.face.mood;
    const dftArm = side => s.layers[side] === 'back' ? (sp.armFur ? '#1a2c36' : sp.furBack) : (sp.armFur || sp.fur);
    const armUpperOf = o.armUpper || dftArm;
    const armLowerOf = o.armLower || dftArm;
    const pawFurOf = o.pawFur || dftArm;
    const dftLeg = side => s.layers[side] === 'back' ? sp.legsBack : sp.legs;
    const thighOf = o.thigh || dftLeg;
    const shinOf = o.shin || dftLeg;
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const armUpperSvg = side => {
      const A = s[side + 'Shoulder'], M = s[side + 'Elbow'];
      return line(A, M, 31 * k, INK) + line(A, M, 22 * k, armUpperOf(side));
    };
    const armLowerSvg = side => {
      const M = s[side + 'Elbow'], B = s[side + 'Hand'];
      return line(M, B, 29 * k, INK) + line(M, B, 20 * k, armLowerOf(side)) +
        drawPaw(B, M, s.head, p.arms[side].hand, pawFurOf(side), k);
    };
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => {
      const A = s[side + 'Hip'], M = s[side + 'Knee'], B = s[side + 'Foot'];
      return line(A, M, 34 * k, INK) + line(M, B, 31 * k, INK) +
        line(A, M, 25 * k, thighOf(side)) + line(M, B, 22 * k, shinOf(side));
    };
    const dftShoe = side => {
      const ankle = s[side + 'Foot'];
      const fp = shoeRot(p, s, side);
      if (fp.front && fp.grounded) return `<ellipse cx="${n(ankle.x + 5 * k)}" cy="${n(ankle.y + 2 * k)}" rx="${n(18 * k)}" ry="${n(9.5 * k)}" fill="${sp.shoes}" stroke="${INK}" stroke-width="${n(3 * k)}"/>`;
      return `<ellipse cx="${n(ankle.x + fp.dir * 10 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(21 * k)}" ry="${n(10.5 * k)}" fill="${sp.shoes}" stroke="${INK}" stroke-width="${n(3 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
    };
    const shoeOf = o.shoe || dftShoe;
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    const headCenter = point(s.head.x + (s.shoulder.x - s.head.x) * 0.22, s.head.y + (s.shoulder.y - s.head.y) * 0.22);
    const headInner = o.headInner ? o.headInner(p, sp, k, mood) : drawChibiHead(p, sp, k, mood);
    const head = `<g transform="translate(${coords(headCenter)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k * 0.98)})">${headInner}</g>`;
    const tail = o.tail === false ? '' : tailSvg(sp, s.hip, s.facing, k);
    const torso = o.torso ? o.torso(sp, s, k) : torsoSvg(sp, s, k);
    const torsoBlock = s.cos < 0 ? torso + tail : tail + torso;
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torsoBlock + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  function isChibi(charId) { return Boolean(SPECIES[charId]); }
  function drawCharacter(p, charId, part = 'all') {
    if (charId === 'sentai') return drawSentaiRanger(p, part, 'red');
    if (charId === 'hero' || !SPECIES[charId]) return rig.drawFigure(p, 'hero', part);
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    return chibiBody(p, SPECIES[charId], part);
  }
  function drawStar5(cx, cy, r, fill, stroke) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const ang = -PI / 2 + i * PI / 5;
      const rad0 = i % 2 === 0 ? r : r * 0.44;
      d += (i ? 'L' : 'M') + `${n(cx + Math.cos(ang) * rad0)} ${n(cy + Math.sin(ang) * rad0)} `;
    }
    return `<path d="${d}Z" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"` : ''}/>`;
  }
  function drawHumanHand(hand, elbow, head, shape, flesh, k) {
    const d = dirOf(elbow, hand), perp = point(-d.y, d.x);
    const at = (base, along, across = 0) => point(base.x + d.x * along + perp.x * across, base.y + d.y * along + perp.y * across);
    const body = `<circle cx="${n(hand.x)}" cy="${n(hand.y)}" r="${n(9 * k)}" fill="${flesh}" stroke="${INK}" stroke-width="${n(3 * k)}"/>`;
    if (shape === 'fist') return body + line(at(hand, 4 * k, -6 * k), at(hand, 4 * k, 6 * k), 2.5 * k, INK);
    if (shape === 'point') return line(hand, at(hand, 16 * k), 9 * k, INK) + line(hand, at(hand, 16 * k), 5.5 * k, flesh) + body;
    if (shape === 'palm') {
      const angle = Math.atan2(-d.x, d.y) * 180 / PI;
      return `<rect x="${n(-11 * k)}" y="${n(-9 * k)}" width="${n(22 * k)}" height="${n(18 * k)}" rx="${n(6 * k)}" fill="${flesh}" stroke="${INK}" stroke-width="${n(3 * k)}" transform="translate(${coords(hand)}) rotate(${n(angle)})"/>`;
    }
    if (shape === 'cup') return cupArc(hand, head, 14 * k, 4 * k) + body;
    return body;
  }
  function drawStarFace(p, mood) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    const hair = '#3c243b', flesh = '#ffd8bc', open = 1 - mood, smile = mood;
    let out = '';
    if (back) {
      out += `<circle r="30" fill="${hair}" stroke="${INK}" stroke-width="5"/>`;
      out += `<path d="M-26 6 Q-32 32 -16 44 Q0 50 16 44 Q32 32 26 6 Z" fill="${hair}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
      out += drawStar5(12, -16, 8, '#f5b324', INK);
      return out;
    }
    out += `<path d="M-28 0 Q-34 26 -20 42 Q0 46 20 42 Q34 26 28 0 Z" fill="${hair}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
    out += `<circle r="28" fill="${flesh}" stroke="${INK}" stroke-width="5"/>`;
    out += `<path d="M-27 -6 Q-28 -34 -2 -34 Q24 -34 28 -10 Q14 -20 4 -22 Q-4 -12 -18 -14 Q-22 -8 -27 -6Z" fill="${hair}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    if (profile) out += `<ellipse cx="${n(-16 * s)}" cy="0" rx="13" ry="24" fill="${hair}" stroke="${INK}" stroke-width="3.5"/>`;
    out += `<path d="M-12 -24 Q0 -29 12 -24" fill="none" stroke="#ff9bb5" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`;
    out += drawStar5(profile ? -8 * s : 19, -22, 8.5, '#f5b324', INK);
    const eyeXs = profile ? [12 * s] : [sx - 10, sx + 10];
    const eye = x => {
      if (p.face.eyes === 'closed' || (p.blink || 0) > 0.5) return `<path d="M${n(x - 5)} -2 q5 5 10 0" fill="none" stroke="${INK}" stroke-width="3"/>`;
      if (p.face.eyes === 'squint') return `<path d="M${n(x - 5)} -2 h10" fill="none" stroke="${INK}" stroke-width="3"/>`;
      const r = p.face.eyes === 'wide' ? 4.3 : 3.2;
      const lashDir = x >= sx ? 1 : -1;
      return `<circle cx="${n(x)}" cy="-2" r="${n(r)}" fill="${INK}"/><circle cx="${n(x + 1.1)}" cy="-3.2" r="1.2" fill="#fff"/>` +
        `<line x1="${n(x + lashDir * 3)}" y1="-4.5" x2="${n(x + lashDir * 7)}" y2="-7.5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    };
    out += eyeXs.map(eye).join('');
    if (!profile) {
      out += `<ellipse cx="${n(sx - 16)}" cy="6" rx="5.5" ry="3" fill="#ff9bb5" opacity="0.65"/>`;
      out += `<ellipse cx="${n(sx + 16)}" cy="6" rx="5.5" ry="3" fill="#ff9bb5" opacity="0.65"/>`;
    }
    if (open > 0.01) out += `<path d="M${n(-16 + sx)} -10 l8 3 M${n(8 + sx)} -7 l8 -3" fill="none" stroke="${INK}" stroke-width="2.8" opacity="${n(open)}"/>`;
    const mx = profile ? 16 * s : sx, mouth = p.face.mouth;
    if (mouth === 'open' || mouth === 'yawn') out += `<ellipse cx="${n(mx)}" cy="12" rx="${mouth === 'yawn' ? 6 : 5}" ry="${mouth === 'yawn' ? 9.5 : 7}" fill="#e65c7b" stroke="${INK}" stroke-width="2.5"/>`;
    else if (mouth === 'o') out += `<circle cx="${n(mx)}" cy="12" r="4" fill="none" stroke="${INK}" stroke-width="3"/>`;
    else if (mouth === 'pucker') out += `<circle cx="${n(mx + 4 * s)}" cy="12" r="3.2" fill="#e65c7b"/>`;
    else if (mouth === 'chew') out += `<circle cx="-17" cy="8" r="7" fill="${flesh}" stroke="${INK}" stroke-width="3"/><circle cx="17" cy="8" r="7" fill="${flesh}" stroke="${INK}" stroke-width="3"/><path d="M${n(mx - 7)} 12 Q${n(mx)} 16 ${n(mx + 7)} 12" fill="none" stroke="${INK}" stroke-width="3"/>`;
    else {
      out += `<path d="M${n(mx - 9)} ${n(11 + 6 * open)} Q${n(mx)} ${n(21 - 12 * open)} ${n(mx + 10)} ${n(10 + 6 * open)}" fill="none" stroke="${INK}" stroke-width="3" opacity="${n(smile)}"/>`;
      out += `<path d="M${n(mx - 8)} 17 Q${n(mx)} 9 ${n(mx + 8)} 17" fill="none" stroke="${INK}" stroke-width="3" opacity="${n(open)}"/>`;
    }
    return out;
  }
  function headBits(p) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    return { yT, sine, s, profile: Math.abs(yT) > 60, back: Math.abs(yT) > 110, sx: Math.abs(yT) > 110 ? 0 : 12 * sine };
  }
  function capsuleTorso(s, k, fill) {
    const dir = dirOf(s.hip, s.shoulder), perp = point(-dir.y, dir.x);
    const wTop = (34 + 10 * Math.abs(s.cos)) * k, wBot = (36 + 10 * Math.abs(s.cos)) * k;
    const at = (base, along, across) => point(base.x + dir.x * along + perp.x * across, base.y + dir.y * along + perp.y * across);
    const len = Math.hypot(s.shoulder.x - s.hip.x, s.shoulder.y - s.hip.y);
    const topC = at(s.hip, len, 0), botC = s.hip;
    const p1 = at(topC, -6 * k, -wTop), p2 = at(topC, -6 * k, wTop);
    const p3 = at(botC, 0, wBot), p4 = at(botC, 0, -wBot);
    const c1 = at(topC, len * 0.28, -wBot * 1.04), c2 = at(topC, len * 0.28, wBot * 1.04);
    const body = `<path d="M${coords(p1)} Q${coords(at(topC, -16 * k, 0))} ${coords(p2)} ` +
      `Q${coords(c2)} ${coords(p3)} ` +
      `Q${coords(at(botC, wBot * 0.62, 0))} ${coords(p4)} ` +
      `Q${coords(c1)} ${coords(p1)}Z" fill="${fill}" stroke="${INK}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>`;
    return { body, at, topC, botC, len, wTop, wBot, dir, perp };
  }
  function idolTorso(sp, s, k) {
    const fill = s.cos < 0 ? '#c7416b' : '#ee5b88';
    const c = capsuleTorso(s, k, fill);
    let extra = '';
    const cx = (c.topC.x + c.botC.x) / 2, cy = (c.topC.y + c.botC.y) / 2;
    if (s.cos >= 0) extra += drawStar5(cx, cy - 6 * k, 12 * k, '#f5b324', INK);
    const hipMid = c.botC, dirT = dirOf(s.shoulder, s.hip), perpT = point(-dirT.y, dirT.x);
    const skirtW = (52 + 16 * Math.abs(s.cos)) * k, skirtH = 26 * k;
    const sk1 = point(hipMid.x - perpT.x * skirtW * 0.5 - dirT.x * 4 * k, hipMid.y - perpT.y * skirtW * 0.5 - dirT.y * 4 * k);
    const sk2 = point(hipMid.x + perpT.x * skirtW * 0.5 - dirT.x * 4 * k, hipMid.y + perpT.y * skirtW * 0.5 - dirT.y * 4 * k);
    const sk3 = point(hipMid.x + dirT.x * skirtH + perpT.x * skirtW * 0.78, hipMid.y + dirT.y * skirtH + perpT.y * skirtW * 0.78);
    const sk4 = point(hipMid.x + dirT.x * skirtH - perpT.x * skirtW * 0.78, hipMid.y + dirT.y * skirtH - perpT.y * skirtW * 0.78);
    extra += `<path d="M${coords(sk1)} L${coords(sk2)} L${coords(sk3)} L${coords(sk4)}Z" fill="#ff85a9" stroke="${INK}" stroke-width="${n(4 * k)}" stroke-linejoin="round"/>` +
      `<path d="M${coords(sk4)} L${coords(sk3)}" fill="none" stroke="#f5b324" stroke-width="${n(3 * k)}" stroke-linecap="round"/>`;
    return c.body + extra;
  }
  function tuxTorsoAnimal(sp, s, k) {
    const fill = s.cos < 0 ? '#181f29' : '#232c38';
    const c = capsuleTorso(s, k, fill);
    let vest = '';
    if (s.cos >= -0.25) {
      const dirDown = dirOf(s.shoulder, s.hip);
      const rawPerp = point(-dirDown.y, dirDown.x);
      const rightV = rawPerp.x >= 0 ? rawPerp : point(-rawPerp.x, -rawPerp.y);
      const latShift = Math.abs(s.cos) < 0.35 ? (s.facing >= 0 ? 1 : -1) * c.wTop * 0.42 : 0;
      const collar = point(c.topC.x + dirDown.x * 16 * k + rightV.x * latShift, c.topC.y + dirDown.y * 16 * k + rightV.y * latShift);
      const vW = (13 + 7 * Math.abs(s.cos)) * k, vH = c.len * 0.56;
      const pL = point(collar.x - rightV.x * vW, collar.y - rightV.y * vW);
      const pR = point(collar.x + rightV.x * vW, collar.y + rightV.y * vW);
      const pB = point(collar.x + dirDown.x * vH, collar.y + dirDown.y * vH);
      vest += `<path d="M${coords(pL)} L${coords(pR)} L${coords(pB)}Z" fill="#fffdf8" stroke="${INK}" stroke-width="${n(2.5 * k)}" stroke-linejoin="round"/>`;
      const bw = 16 * k, bh = 8 * k;
      const bc = point(collar.x + dirDown.x * 6 * k, collar.y + dirDown.y * 6 * k);
      const b1 = point(bc.x - rightV.x * bw - dirDown.x * bh, bc.y - rightV.y * bw - dirDown.y * bh);
      const b2 = point(bc.x - rightV.x * bw + dirDown.x * bh, bc.y - rightV.y * bw + dirDown.y * bh);
      const b3 = point(bc.x + rightV.x * bw - dirDown.x * bh, bc.y + rightV.y * bw - dirDown.y * bh);
      const b4 = point(bc.x + rightV.x * bw + dirDown.x * bh, bc.y + rightV.y * bw + dirDown.y * bh);
      vest += `<path d="M${coords(bc)} L${coords(b1)} L${coords(b2)}Z M${coords(bc)} L${coords(b3)} L${coords(b4)}Z" fill="#ef6247" stroke="${INK}" stroke-width="${n(2.6 * k)}" stroke-linejoin="round"/>` +
        `<circle cx="${n(bc.x)}" cy="${n(bc.y)}" r="${n(4.8 * k)}" fill="#ef6247" stroke="${INK}" stroke-width="${n(2.2 * k)}"/>`;
    }
    return c.body + vest;
  }
  function idolGlamOverlay(p, sp) {
    const hb = headBits(p);
    if (hb.back) return idolHeadpiece(sp, hb);
    let out = '';
    const eyeXs = hb.profile ? [12 * hb.s] : [hb.sx - 15, hb.sx + 15];
    if (sp.snout !== 'frog') {
      out += eyeXs.map(x => {
        const lashDir = x >= hb.sx ? 1 : -1;
        return `<line x1="${n(x + lashDir * 4.5)}" y1="-9" x2="${n(x + lashDir * 8.5)}" y2="-13" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
      }).join('');
    }
    if (!hb.profile) {
      out += `<ellipse cx="${n(hb.sx - 26)}" cy="10" rx="8" ry="5" fill="#ff9bb5" opacity="0.6"/>`;
      out += `<ellipse cx="${n(hb.sx + 26)}" cy="10" rx="8" ry="5" fill="#ff9bb5" opacity="0.6"/>`;
    }
    return out + idolHeadpiece(sp, hb);
  }
  function idolHeadpiece(sp, hb) {
    const shx = hb.back ? 0 : hb.sx * 0.6;
    if (sp.ears === 'pointed' && sp.bandana) {
      return `<path d="M${n(-34 + shx)} -30 Q${n(-20 + shx)} -44 ${n(20 + shx)} -42 Q${n(34 + shx)} -40 ${n(38 + shx)} -28 L${n(30 + shx)} -24 Q${n(10 + shx)} -34 ${n(-12 + shx)} -34 Q${n(-26 + shx)} -32 ${n(-30 + shx)} -22Z" fill="#ef5b88" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        drawStar5(30 + shx, -34, 7.5, '#f5b324', INK);
    }
    if (sp.ears === 'pointed') {
      return drawStar5(24 + shx, -44, 8.5, '#f5b324', INK) +
        `<path d="M${n(30 + shx)} -38 l14 -8 l-3 12 Z M${n(30 + shx)} -38 l14 8 l-12 4 Z" fill="#ff85a9" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<circle cx="${n(30 + shx)}" cy="-38" r="4" fill="#ee5b88" stroke="${INK}" stroke-width="2"/>`;
    }
    if (sp.ears === 'round') {
      return `<path d="M${n(shx - 4)} -52 l-20 -14 l4 20 Z M${n(shx + 4)} -52 l20 -14 l-4 20 Z" fill="#ff85a9" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="${n(shx)}" cy="-52" r="6" fill="#f5b324" stroke="${INK}" stroke-width="2.5"/>`;
    }
    if (sp.ears === 'tall') {
      return `<path d="M${n(16 + shx)} -56 l16 -10 l-2 14 Z M${n(16 + shx)} -56 l18 4 l-12 8 Z" fill="#ff85a9" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
        drawStar5(14 + shx, -56, 6.5, '#f5b324', INK);
    }
    if (sp.snout === 'frog') {
      const cx0 = shx;
      return `<path d="M${n(cx0 - 16)} -62 L${n(cx0 - 16)} -76 L${n(cx0 - 8)} -68 L${n(cx0)} -80 L${n(cx0 + 8)} -68 L${n(cx0 + 16)} -76 L${n(cx0 + 16)} -62Z" fill="#f5b324" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="${n(cx0)}" cy="-66" r="4" fill="#ef6247" stroke="${INK}" stroke-width="2"/>`;
    }
    return '';
  }
  function blankHead(p, sp, k) {
    const hb = headBits(p);
    let out = earsSvg(sp, hb.sx, hb.s, hb.back, k);
    out += `<ellipse rx="55" ry="47" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(4.5)}"/>`;
    if (sp.snout === 'frog' && !hb.back) {
      const positions = hb.profile ? [14 * hb.s] : [hb.sx - 20, hb.sx + 20];
      out += positions.map(x => `<circle cx="${n(x)}" cy="-34" r="${n(13)}" fill="${sp.fur}" stroke="${INK}" stroke-width="${n(3.5 * k)}"/>`).join('');
    }
    return out;
  }
  const FRIEND_SPECIES = {
    fox: { fur: '#d7a684', furBack: '#be8d6b', cream: '#f2e7d8', outfit: '#7c9ea6', outfitBack: '#66858d', legs: '#d7a684', legsBack: '#be8d6b', shoes: '#4c5e69', cheek: '#e0b59a', ears: 'pointed', tail: 'bushy', snout: 'fox' },
    panda: { fur: '#e6dfd4', furBack: '#cfc6b8', cream: '#e6dfd4', outfit: '#7fa699', outfitBack: '#678b7f', legs: '#526470', legsBack: '#3e4d57', shoes: '#3e4d57', cheek: '#d8c8bc', ears: 'round', tail: 'pom', snout: 'bear', armFur: '#526470' },
    bunny: { fur: '#e6dde6', furBack: '#cfc4cf', cream: '#e6dde6', outfit: '#8ca9bf', outfitBack: '#738fa5', legs: '#e6dde6', legsBack: '#cfc4cf', shoes: '#62788a', cheek: '#d6b8c4', ears: 'tall', tail: 'cotton', snout: 'bunny' },
    shiba: { fur: '#d8bc84', furBack: '#bfa26b', cream: '#f2eadb', outfit: '#7c9bb0', outfitBack: '#648196', legs: '#d8bc84', legsBack: '#bfa26b', shoes: '#4c5e69', cheek: '#d8ac8c', ears: 'pointed', tail: 'curl', snout: 'fox', bandana: '#c2847a' },
    frog: { fur: '#8ebf94', furBack: '#75a57b', cream: '#d8e8cf', outfit: '#7d9fa8', outfitBack: '#66868f', legs: '#8ebf94', legsBack: '#75a57b', shoes: '#c7ae68', cheek: '#c4d8b8', ears: 'none', tail: 'none', snout: 'frog', stripe: '#c7ae68' }
  };
  function drawFriend(p, charId = 'hero', part = 'all') {
    if (!charId || charId === 'hero' || !FRIEND_SPECIES[charId]) return rig.drawFigure(p, 'friend', part);
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    return chibiBody(p, FRIEND_SPECIES[charId], part, { headInner: (pp, sp, k) => blankHead(pp, sp, k) });
  }
  function drawAnimalTvStar(p, part, charId) {
    const sp = SPECIES[charId];
    const suitOf = side => '#fff6ee';
    return chibiBody(p, sp, part, {
      armUpper: side => (rig.skeleton(p).layers[side] === 'back' ? '#c7416b' : '#ee5b88'),
      shin: suitOf,
      shoe: side => {
        const s = rig.skeleton(p), k = p.scale;
        const ankle = s[side + 'Foot'];
        const fp = shoeRot(p, s, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 8 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(18 * k)}" ry="${n(9 * k)}" fill="#fff6ee" stroke="${INK}" stroke-width="${n(3 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>` +
          `<ellipse cx="${n(ankle.x + fp.dir * 2 * k)}" cy="${n(ankle.y - 4 * k)}" rx="${n(12 * k)}" ry="${n(4.5 * k)}" fill="#ee5b88" stroke="${INK}" stroke-width="${n(2 * k)}"/>`;
      },
      torso: idolTorso,
      headInner: (pp, spp, k, mood) => drawChibiHead(pp, spp, k, mood) + idolGlamOverlay(pp, spp)
    });
  }
  function drawAnimalTuxedo(p, part, charId) {
    const sp = SPECIES[charId];
    return chibiBody(p, sp, part, {
      armUpper: side => (rig.skeleton(p).layers[side] === 'back' ? '#181f29' : '#232c38'),
      armLower: side => (rig.skeleton(p).layers[side] === 'back' ? '#181f29' : '#232c38'),
      thigh: side => (rig.skeleton(p).layers[side] === 'back' ? '#181f29' : '#232c38'),
      shin: side => (rig.skeleton(p).layers[side] === 'back' ? '#181f29' : '#232c38'),
      shoe: side => {
        const s = rig.skeleton(p), k = p.scale;
        const ankle = s[side + 'Foot'];
        const fp = shoeRot(p, s, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 9 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(18 * k)}" ry="${n(8.5 * k)}" fill="#151b24" stroke="${INK}" stroke-width="${n(2.5 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
      },
      torso: tuxTorsoAnimal
    });
  }
  function drawTvStar(p, part = 'all', charId = 'hero') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    if (charId && charId !== 'hero' && SPECIES[charId]) return drawAnimalTvStar(p, part, charId);
    const k = p.scale, s = rig.skeleton(p), mood = p.face.mood;
    const topC = s.cos < 0 ? '#c7416b' : '#ee5b88';
    const sleeveOf = side => s.layers[side] === 'back' ? '#c7416b' : '#ee5b88';
    const fleshOf = side => s.layers[side] === 'back' ? '#e6b898' : '#ffd8bc';
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const armUpperSvg = side => drawLimb(s[side + 'Shoulder'], s[side + 'Elbow'], 13, sleeveOf(side), k);
    const armLowerSvg = side => drawLimb(s[side + 'Elbow'], s[side + 'Hand'], 11, fleshOf(side), k) +
      drawHumanHand(s[side + 'Hand'], s[side + 'Elbow'], s.head, p.arms[side].hand, fleshOf(side), k);
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => drawLimb(s[side + 'Hip'], s[side + 'Knee'], 15, fleshOf(side), k) +
      drawLimb(s[side + 'Knee'], s[side + 'Foot'], 14, '#fff6ee', k);
    const shoeOf = side => {
      const ankle = s[side + 'Foot'];
      const fp = shoeRot(p, s, side);
      return `<ellipse cx="${n(ankle.x + fp.dir * 8 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(17 * k)}" ry="${n(8 * k)}" fill="#fff6ee" stroke="${INK}" stroke-width="${n(3 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>` +
        `<ellipse cx="${n(ankle.x + fp.dir * 2 * k)}" cy="${n(ankle.y - 3 * k)}" rx="${n(11 * k)}" ry="${n(4 * k)}" fill="#ee5b88"/>`;
    };
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    const t = s.torso;
    const cx = (t[0].x + t[1].x + t[2].x + t[3].x) / 4, cy = (t[0].y + t[1].y + t[2].y + t[3].y) / 4;
    const hipMid = point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2);
    const dirT = dirOf(s.shoulder, s.hip), perpT = point(-dirT.y, dirT.x);
    const skirtW = (34 + 14 * Math.abs(s.cos)) * k, skirtH = 34 * k;
    const skL1 = point(hipMid.x - perpT.x * (skirtW * 0.55), hipMid.y - perpT.y * (skirtW * 0.55) - dirT.y * 12 * k);
    const skR1 = point(hipMid.x + perpT.x * (skirtW * 0.55), hipMid.y + perpT.y * (skirtW * 0.55) - dirT.y * 12 * k);
    const skR2 = point(hipMid.x + dirT.x * skirtH + perpT.x * skirtW, hipMid.y + dirT.y * skirtH + perpT.y * skirtW);
    const skL2 = point(hipMid.x + dirT.x * skirtH - perpT.x * skirtW, hipMid.y + dirT.y * skirtH - perpT.y * skirtW);
    const skirt = `<path d="M${coords(skL1)} L${coords(skR1)} L${coords(skR2)} L${coords(skL2)}Z" fill="#ff85a9" stroke="${INK}" stroke-width="${n(4.5 * k)}" stroke-linejoin="round"/>`;
    const torso = `<path d="M${coords(t[0])} Q${coords(point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2 - 6 * k))} ${coords(t[1])} L${coords(t[2])} Q${coords(point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2 + 6 * k))} ${coords(t[3])}Z" fill="${topC}" stroke="${INK}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>` +
      (s.cos >= 0 ? drawStar5(cx, cy - 8 * k, 11 * k, '#f5b324', INK) : '') + skirt;
    const head = `<g transform="translate(${coords(s.head)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k)})">${drawStarFace(p, mood)}</g>`;
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torso + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  function drawTuxFace(p, mood) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    const hair = '#1c2430', flesh = '#ffd6b4', open = 1 - mood, smile = mood;
    let out = `<circle r="28" fill="${back ? hair : flesh}" stroke="${INK}" stroke-width="5"/>`;
    if (back) return out;
    out += `<path d="M-26 -8 Q-28 -33 -3 -33 Q22 -33 27 -12 Q12 -18 2 -23 Q-10 -15 -26 -8Z" fill="${hair}"/>`;
    if (profile) out += `<ellipse cx="${n(-14 * s)}" cy="-6" rx="12" ry="22" fill="${hair}"/>`;
    const eyeXs = profile ? [12 * s] : [sx - 10, sx + 10];
    const eye = x => {
      if (p.face.eyes === 'closed' || (p.blink || 0) > 0.5) return `<path d="M${n(x - 5)} -2 q5 5 10 0" fill="none" stroke="${INK}" stroke-width="3"/>`;
      if (p.face.eyes === 'squint') return `<path d="M${n(x - 5)} -2 h10" fill="none" stroke="${INK}" stroke-width="3"/>`;
      return `<circle cx="${n(x)}" cy="-2" r="${p.face.eyes === 'wide' ? 4.1 : 2.7}" fill="${INK}"/>`;
    };
    out += eyeXs.map(eye).join('');
    const mx = profile ? 16 * s : sx, mouth = p.face.mouth;
    if (mouth === 'open' || mouth === 'yawn') out += `<ellipse cx="${n(mx)}" cy="12" rx="5" ry="7" fill="${INK}"/>`;
    else if (mouth === 'o') out += `<circle cx="${n(mx)}" cy="12" r="4" fill="none" stroke="${INK}" stroke-width="3"/>`;
    else out += `<path d="M${n(mx - 8)} ${n(11 + 5 * open)} Q${n(mx)} ${n(19 - 9 * open)} ${n(mx + 9)} ${n(10 + 5 * open)}" fill="none" stroke="${INK}" stroke-width="3" opacity="${n(Math.max(smile, 0.35))}"/>`;
    return out;
  }
  function drawTuxedo(p, part = 'all', charId = 'hero') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    if (charId && charId !== 'hero' && SPECIES[charId]) return drawAnimalTuxedo(p, part, charId);
    const k = p.scale, s = rig.skeleton(p), mood = p.face.mood;
    const suit = s.cos < 0 ? '#181f29' : '#232c38';
    const sleeveOf = side => s.layers[side] === 'back' ? '#181f29' : '#232c38';
    const fleshOf = side => s.layers[side] === 'back' ? '#e7b592' : '#ffd6b4';
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const armUpperSvg = side => drawLimb(s[side + 'Shoulder'], s[side + 'Elbow'], 15, sleeveOf(side), k);
    const armLowerSvg = side => drawLimb(s[side + 'Elbow'], s[side + 'Hand'], 12, sleeveOf(side), k) +
      drawHumanHand(s[side + 'Hand'], s[side + 'Elbow'], s.head, p.arms[side].hand, fleshOf(side), k);
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => drawLimb(s[side + 'Hip'], s[side + 'Knee'], 17, sleeveOf(side), k) +
      drawLimb(s[side + 'Knee'], s[side + 'Foot'], 15, sleeveOf(side), k);
    const shoeOf = side => {
      const ankle = s[side + 'Foot'];
      const fp = shoeRot(p, s, side);
      return `<ellipse cx="${n(ankle.x + fp.dir * 9 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(18 * k)}" ry="${n(8 * k)}" fill="#151b24" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
    };
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    const t = s.torso;
    const topMid = point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2);
    const dirT = dirOf(s.shoulder, s.hip), perpT = point(-dirT.y, dirT.x);
    let vest = '';
    if (s.cos >= 0) {
      const vW = (11 + 6 * Math.abs(s.cos)) * k, vH = 54 * k;
      const pL = point(topMid.x - perpT.x * vW, topMid.y - perpT.y * vW);
      const pR = point(topMid.x + perpT.x * vW, topMid.y + perpT.y * vW);
      const pB = point(topMid.x + dirT.x * vH, topMid.y + dirT.y * vH);
      vest += `<path d="M${coords(pL)} L${coords(pR)} L${coords(pB)}Z" fill="#fffdf8" stroke="${INK}" stroke-width="${n(2.5 * k)}" stroke-linejoin="round"/>`;
      const bw = 16 * k, bh = 8 * k;
      const bc = point(topMid.x + dirT.x * 8 * k, topMid.y + dirT.y * 8 * k);
      const b1 = point(bc.x - perpT.x * bw - dirT.x * bh, bc.y - perpT.y * bw - dirT.y * bh);
      const b2 = point(bc.x - perpT.x * bw + dirT.x * bh, bc.y - perpT.y * bw + dirT.y * bh);
      const b3 = point(bc.x + perpT.x * bw - dirT.x * bh, bc.y + perpT.y * bw - dirT.y * bh);
      const b4 = point(bc.x + perpT.x * bw + dirT.x * bh, bc.y + perpT.y * bw + dirT.y * bh);
      vest += `<path d="M${coords(bc)} L${coords(b1)} L${coords(b2)}Z M${coords(bc)} L${coords(b3)} L${coords(b4)}Z" fill="#ef6247" stroke="${INK}" stroke-width="${n(2.6 * k)}" stroke-linejoin="round"/>` +
        `<circle cx="${n(bc.x)}" cy="${n(bc.y)}" r="${n(4.5 * k)}" fill="#ef6247" stroke="${INK}" stroke-width="${n(2.2 * k)}"/>`;
    }
    const torso = `<path d="M${coords(t[0])} Q${coords(point(topMid.x, topMid.y - 6 * k))} ${coords(t[1])} L${coords(t[2])} Q${coords(point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2 + 6 * k))} ${coords(t[3])}Z" fill="${suit}" stroke="${INK}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>` + vest;
    const head = `<g transform="translate(${coords(s.head)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k)})">${drawTuxFace(p, mood)}</g>`;
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torso + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  function drawHeadband(p, isChibi) {
    const k = p.scale, s = rig.skeleton(p);
    const yT = normalizeYaw(p.yaw + p.head.yaw), back = Math.abs(yT) > 110, dir = yT < -20 ? 1 : -1;
    const center = isChibi
      ? point(s.head.x + (s.shoulder.x - s.head.x) * 0.22, s.head.y + (s.shoulder.y - s.head.y) * 0.22)
      : s.head;
    const sc = isChibi ? k * 0.98 : k;
    const bw = isChibi ? 104 : 58, bh = isChibi ? 15 : 10, by = isChibi ? -22 : -14;
    if (back) {
      const ky = by + bh / 2;
      const tailL = `<path d="M-4 ${n(ky)} Q-20 ${n(ky + 10)} -34 ${n(ky + 26)} L-22 ${n(ky + 32)} Q-12 ${n(ky + 18)} 0 ${n(ky + 6)}Z" fill="#ef6247" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
      const tailR = `<path d="M4 ${n(ky)} Q20 ${n(ky + 10)} 34 ${n(ky + 26)} L22 ${n(ky + 32)} Q12 ${n(ky + 18)} 0 ${n(ky + 6)}Z" fill="#d94e34" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
      const bandBack = `<rect x="${n(-bw / 2)}" y="${n(by)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bh * 0.48)}" fill="#ef6247" stroke="${INK}" stroke-width="3.4"/>`;
      const knot = `<circle cx="0" cy="${n(ky)}" r="${n(isChibi ? 10 : 7)}" fill="#ef6247" stroke="${INK}" stroke-width="3.2"/>`;
      return `<g transform="translate(${coords(center)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(sc)})">${bandBack}${tailL}${tailR}${knot}</g>`;
    }
    const fy = isChibi ? -32 : -18;
    const tx = dir * (bw / 2 - 4);
    const tails = `<path d="M${n(tx)} ${n(fy + bh / 2)} Q${n(tx + dir * 22)} ${n(fy - 8)} ${n(tx + dir * 36)} ${n(fy - 2)} L${n(tx + dir * 28)} ${n(fy + 10)} Q${n(tx + dir * 16)} ${n(fy + 6)} ${n(tx)} ${n(fy + bh)}Z" fill="#ef6247" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M${n(tx)} ${n(fy + bh / 2 + 2)} Q${n(tx + dir * 20)} ${n(fy + 16)} ${n(tx + dir * 34)} ${n(fy + 24)} L${n(tx + dir * 22)} ${n(fy + 30)} Q${n(tx + dir * 12)} ${n(fy + 20)} ${n(tx)} ${n(fy + bh)}Z" fill="#d94e34" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    const band = `<rect x="${n(-bw / 2)}" y="${n(fy)}" width="${n(bw)}" height="${n(bh)}" rx="${n(bh * 0.48)}" fill="#ef6247" stroke="${INK}" stroke-width="3.4"/>` +
      `<rect x="${n(-bw * 0.16)}" y="${n(fy + 1)}" width="${n(bw * 0.32)}" height="${n(bh - 2)}" rx="${n(bh * 0.3)}" fill="#fff9ee"/>` +
      drawStar5(0, fy + bh / 2, isChibi ? 6 : 4.2, '#f5b324', INK);
    return `<g transform="translate(${coords(center)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(sc)})">${tails}${band}</g>`;
  }
  // ---------- generic humanoid body (shared layering with drawTuxedo/drawTvStar) ----------
  function humanoidBody(p, part, cfg) {
    const k = p.scale, s = rig.skeleton(p), mood = p.face.mood;
    const armLayer = side => p.layer[side + 'Arm'] || s.layers[side];
    const legLayer = side => p.layer[side + 'Leg'] || s.layers[side];
    const armUpperSvg = side => drawLimb(s[side + 'Shoulder'], s[side + 'Elbow'], cfg.armW1 || 15, cfg.armUpper(s, side), k, cfg.outline);
    const armLowerSvg = side => drawLimb(s[side + 'Elbow'], s[side + 'Hand'], cfg.armW2 || 12, cfg.armLower(s, side), k, cfg.outline) +
      (cfg.hand === false ? '' : drawHumanHand(s[side + 'Hand'], s[side + 'Elbow'], s.head, p.arms[side].hand, cfg.handColor(s, side), k));
    const armSvg = side => armUpperSvg(side) + armLowerSvg(side);
    const legSvg = side => drawLimb(s[side + 'Hip'], s[side + 'Knee'], cfg.legW1 || 17, cfg.thigh(s, side), k, cfg.outline) +
      drawLimb(s[side + 'Knee'], s[side + 'Foot'], cfg.legW2 || 15, cfg.shin(s, side), k, cfg.outline);
    const shoeOf = cfg.shoe(s, k);
    const armsIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armSvg).join('');
    const armsUpperIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armUpperSvg).join('');
    const armsLowerIn = layer => ['left', 'right'].filter(side => armLayer(side) === layer).map(armLowerSvg).join('');
    const legsIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(legSvg).join('');
    const shoesIn = layer => ['left', 'right'].filter(side => legLayer(side) === layer).map(shoeOf).join('');
    const bodyShoes = ['left', 'right'].filter(side => !['under', 'over'].includes(legLayer(side))).map(shoeOf).join('');
    const torso = cfg.torso(s, k, mood);
    const head = `<g transform="translate(${coords(s.head)}) rotate(${n(s.upper + p.head.tilt)}) scale(${n(k)})">${cfg.head(p, mood)}</g>`;
    const bodyPart = armsIn('back') + legsIn('back') + legsIn('front') + bodyShoes + torso + armsUpperIn('front') + head + armsLowerIn('front');
    const underPart = armsIn('under') + legsIn('under') + shoesIn('under');
    const overPart = armsIn('over') + legsIn('over') + shoesIn('over');
    if (part === 'under') return underPart;
    if (part === 'over') return overPart;
    if (part === 'body') return bodyPart;
    return underPart + bodyPart + overPart;
  }
  function quadTorso(s, k, fill, extra) {
    const t = s.torso;
    return `<path d="M${coords(t[0])} Q${coords(point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2 - 6 * k))} ${coords(t[1])} L${coords(t[2])} Q${coords(point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2 + 6 * k))} ${coords(t[3])}Z" fill="${fill}" stroke="${INK}" stroke-width="${n(5 * k)}" stroke-linejoin="round"/>` + (extra || '');
  }
  // ---------- sentai ranger ----------
  function sentaiHead(p, variant) {
    const mood = p.face.mood;
    const yT = normalizeYaw(p.yaw + p.head.yaw), back = Math.abs(yT) > 110;
    const red = variant === 'mono' ? '#ffffff' : '#d92626';
    const dark = '#1c2430';
    let out = `<circle r="28" fill="${red}" stroke="${INK}" stroke-width="5"/>`;
    if (back) return out;
    // wrap-around black visor
    out += `<path d="M-24 -8 Q-27 -20 -12 -24 L12 -24 Q27 -20 24 -8 Q20 2 0 2 Q-20 2 -24 -8Z" fill="${dark}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    // silver mouthpiece
    out += `<rect x="-13" y="8" width="26" height="12" rx="5" fill="${variant === 'mono' ? '#e4e8ec' : '#cfd8df'}" stroke="${INK}" stroke-width="2.5"/>` +
      `<line x1="-8" y1="12" x2="8" y2="12" stroke="${INK}" stroke-width="1.6"/><line x1="-8" y1="16" x2="8" y2="16" stroke="${INK}" stroke-width="1.6"/>`;
    // helmet shine
    out += `<path d="M-16 -22 Q-8 -27 2 -27" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.75"/>`;
    if (mood < 0.5) {
      // sad / stressed white reflections on visor
      out += `<path d="M-16 -14 q5 -5 10 -2" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M6 -16 q5 -3 10 2" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>` +
        `<path d="M-4 -8 l3 3 M-1 -8 l-3 3" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
    } else {
      // heroic diagonal glint
      out += `<path d="M-14 -18 L2 -6" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M-6 -20 L4 -12" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>`;
    }
    return out;
  }
  function sentaiTorso(variant) {
    return (s, k) => {
      const red = variant === 'mono' ? '#ffffff' : (s.cos < 0 ? '#b31b1b' : '#d92626');
      const t = s.torso;
      const topMid = point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2);
      const dirT = dirOf(s.shoulder, s.hip), perpT = point(-dirT.y, dirT.x);
      const at = (base, along, across) => point(base.x + dirT.x * along + perpT.x * across, base.y + dirT.y * along + perpT.y * across);
      let extra = '';
      if (s.cos >= -0.25) {
        // white diamond chest vest: zigzag diamond band across upper chest
        const dark = variant === 'mono' ? '#1c2430' : '#ffffff';
        const vestFill = variant === 'mono' ? '#e4e8ec' : '#ffffff';
        const vW = (15 + 7 * Math.abs(s.cos)) * k, vH = 34 * k;
        const c1 = at(topMid, 2 * k, -vW), c2 = at(topMid, 2 * k, vW), c3 = at(topMid, vH, 0);
        extra += `<path d="M${coords(c1)} L${coords(c2)} L${coords(c3)}Z" fill="${vestFill}" stroke="${INK}" stroke-width="${n(2.5 * k)}" stroke-linejoin="round"/>`;
        // zigzag diamonds
        for (let i = -1; i <= 1; i++) {
          const dc = at(topMid, 10 * k + Math.abs(i) * 3 * k, i * vW * 0.52);
          extra += `<path d="M${n(dc.x)} ${n(dc.y - 5 * k)} L${n(dc.x + 4 * k)} ${n(dc.y)} L${n(dc.x)} ${n(dc.y + 5 * k)} L${n(dc.x - 4 * k)} ${n(dc.y)}Z" fill="${variant === 'mono' ? '#1c2430' : '#d92626'}"/>`;
        }
        // white collar ring
        extra += `<path d="M${coords(at(topMid, -2 * k, -vW * 0.7))} Q${coords(at(topMid, -7 * k, 0))} ${coords(at(topMid, -2 * k, vW * 0.7))}" fill="none" stroke="${variant === 'mono' ? '#e4e8ec' : '#ffffff'}" stroke-width="${n(4 * k)}" stroke-linecap="round"/>`;
      }
      // utility belt with gold buckle at hip
      const hipMid = point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2);
      const b1 = at(hipMid, -4 * k, -30 * k), b2 = at(hipMid, -4 * k, 30 * k);
      extra += `<path d="M${coords(b1)} L${coords(b2)}" stroke="${variant === 'mono' ? '#e4e8ec' : '#ffffff'}" stroke-width="${n(9 * k)}" stroke-linecap="round"/>` +
        `<circle cx="${n(hipMid.x)}" cy="${n(hipMid.y - 4 * k)}" r="${n(6.5 * k)}" fill="${variant === 'mono' ? '#ffffff' : '#f5b324'}" stroke="${INK}" stroke-width="${n(2.2 * k)}"/>`;
      return quadTorso(s, k, red, extra);
    };
  }
  function drawSentaiRanger(p, part = 'all', variant = 'red') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    const mono = variant === 'mono';
    const suitF = mono ? '#ffffff' : '#d92626', suitB = mono ? '#e4e8ec' : '#b31b1b';
    return humanoidBody(p, part, {
      armUpper: (s, side) => s.layers[side] === 'back' ? suitB : suitF,
      armLower: (s, side) => s.layers[side] === 'back' ? suitB : suitF,
      handColor: () => mono ? '#e4e8ec' : '#ffffff',
      thigh: (s, side) => s.layers[side] === 'back' ? suitB : suitF,
      shin: () => mono ? '#e4e8ec' : '#ffffff',
      shoe: (s2, k) => side => {
        const ankle = s2[side + 'Foot'];
        const fp = shoeRot(p, s2, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 9 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(17 * k)}" ry="${n(8 * k)}" fill="${mono ? '#e4e8ec' : '#ffffff'}" stroke="${INK}" stroke-width="${n(3 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>` +
          `<path d="M${n(ankle.x - 5 * k)} ${n(ankle.y - 8 * k)} L${n(ankle.x)} ${n(ankle.y - 4 * k)} L${n(ankle.x + 5 * k)} ${n(ankle.y - 8 * k)}" fill="none" stroke="${mono ? '#1c2430' : '#d92626'}" stroke-width="${n(2.4 * k)}"/>`;
      },
      torso: sentaiTorso(variant),
      head: p2 => sentaiHead(p2, variant)
    });
  }

  // ---------- robot ----------
  function robotHead(p, variant) {
    const mood = p.face.mood;
    const holo = variant === 'holo';
    const shell = holo ? 'rgba(54, 214, 255, 0.22)' : '#9cbcc9';
    const edge = holo ? '#24c8f5' : INK;
    const happy = mood >= 0.5;
    const led = holo ? '#7ce8ff' : happy ? '#3ee07a' : '#f5b324';
    let out = `<rect x="-26" y="-30" width="52" height="56" rx="14" fill="${shell}" stroke="${edge}" stroke-width="4.5"/>`;
    // antenna
    out += `<line x1="0" y1="-30" x2="0" y2="-44" stroke="${edge}" stroke-width="3.5"/>` +
      `<circle cx="0" cy="-47" r="5" fill="${holo ? 'rgba(54,214,255,0.3)' : led}" stroke="${edge}" stroke-width="2.5"/>`;
    // visor screen
    out += `<rect x="-19" y="-20" width="38" height="24" rx="8" fill="${holo ? 'rgba(10,40,60,0.35)' : '#1c2430'}" stroke="${edge}" stroke-width="2.5"/>`;
    if (happy) {
      out += `<path d="M-13 -11 q4 -6 8 0 M5 -11 q4 -6 8 0" fill="none" stroke="${led}" stroke-width="3" stroke-linecap="round"/>`;
    } else {
      out += `<path d="M-13 -13 l7 7 M-6 -13 l-7 7 M6 -13 l7 7 M13 -13 l-7 7" stroke="${led}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    // mouth grill
    out += `<line x1="-10" y1="12" x2="10" y2="12" stroke="${edge}" stroke-width="2.4"/>` +
      `<line x1="-10" y1="17" x2="10" y2="17" stroke="${edge}" stroke-width="2.4" opacity="0.7"/>`;
    return out;
  }
  function robotTorso(variant) {
    return (s, k, mood) => {
      const holo = variant === 'holo';
      const moodlessFill = holo ? 'rgba(54, 214, 255, 0.22)' : (s.cos < 0 ? '#638ca1' : '#7ea8be');
      const t = s.torso;
      const cx = (t[0].x + t[1].x + t[2].x + t[3].x) / 4, cy = (t[0].y + t[1].y + t[2].y + t[3].y) / 4;
      let extra = '';
      if (s.cos >= -0.25) {
        // chest panel + indicator light (color set per-pose externally impossible; use neutral amber/mint blend -> use fill driven by torso closure)
        extra += `<rect x="${n(cx - 16 * k)}" y="${n(cy - 16 * k)}" width="${n(32 * k)}" height="${n(30 * k)}" rx="${n(6 * k)}" fill="${holo ? 'rgba(54,214,255,0.16)' : '#fff8e8'}" stroke="${holo ? '#24c8f5' : INK}" stroke-width="${n(2.5 * k)}"/>`;
        extra += `<circle data-role="chest-light" cx="${n(cx)}" cy="${n(cy - 6 * k)}" r="${n(5 * k)}" fill="${holo ? '#7ce8ff' : (mood !== undefined && mood < 0.5 ? '#f5b324' : '#3ee07a')}" stroke="${holo ? '#24c8f5' : INK}" stroke-width="${n(2 * k)}"/>`;
        extra += `<line x1="${n(cx - 10 * k)}" y1="${n(cy + 6 * k)}" x2="${n(cx + 10 * k)}" y2="${n(cy + 6 * k)}" stroke="${holo ? '#24c8f5' : INK}" stroke-width="${n(2 * k)}"/>`;
      }
      return quadTorso(s, k, moodlessFill, extra);
    };
  }
  function drawRobot(p, part = 'all', variant = 'physical') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    const holo = variant === 'holo';
    const segF = holo ? '#7ceeff' : '#9cbcc9';
    const segB = holo ? '#4fd8f5' : '#7ba3b5';
    const body = humanoidBody(p, part, {
      outline: holo ? '#19b5e6' : undefined,
      armUpper: (s, side) => s.layers[side] === 'back' ? segB : segF,
      armLower: (s, side) => s.layers[side] === 'back' ? segB : segF,
      handColor: () => segF,
      thigh: (s, side) => s.layers[side] === 'back' ? segB : segF,
      shin: (s, side) => s.layers[side] === 'back' ? segB : segF,
      shoe: (s2, k) => side => {
        const ankle = s2[side + 'Foot'];
        const fp = shoeRot(p, s2, side);
        return `<rect x="${n(ankle.x + fp.dir * 2 * k - 12 * k)}" y="${n(ankle.y - 6 * k)}" width="${n(24 * k)}" height="${n(12 * k)}" rx="${n(5 * k)}" fill="${holo ? 'rgba(54,214,255,0.25)' : '#374a57'}" stroke="${holo ? '#24c8f5' : INK}" stroke-width="${n(3 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
      },
      torso: robotTorso(variant),
      head: p2 => robotHead(p2, variant)
    });
    if (!holo) return body;
    // scanline shimmer overlay for hologram
    return `<g>${body}</g>`;
  }

  // ---------- dojo master ----------
  function dojoMasterHead(p) {
    const yT = normalizeYaw(p.yaw + p.head.yaw), sine = Math.sin(rad(yT)), s = yT >= 0 ? 1 : -1;
    const profile = Math.abs(yT) > 60, back = Math.abs(yT) > 110, sx = back ? 0 : 12 * sine;
    const flesh = '#ffd6b4';
    if (back) {
      return `<circle r="28" fill="${flesh}" stroke="${INK}" stroke-width="5"/>` +
        `<circle cx="0" cy="-26" r="7" fill="#fffdf8" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M-20 6 Q0 30 20 6 Q12 34 0 36 Q-12 34 -20 6Z" fill="#fffdf8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    }
    let out = `<circle r="28" fill="${flesh}" stroke="${INK}" stroke-width="5"/>`;
    // bald crown + topknot
    out += `<circle cx="0" cy="-27" r="7" fill="#fffdf8" stroke="${INK}" stroke-width="3"/>` +
      `<path d="M-22 -14 Q-24 -28 -4 -30 M22 -14 Q24 -28 4 -30" fill="none" stroke="#e5dfd4" stroke-width="4" stroke-linecap="round"/>`;
    // bushy white eyebrows
    const browXs = profile ? [10 * s] : [sx - 11, sx + 11];
    out += browXs.map(x => `<path d="M${n(x - 7)} -10 q7 -6 14 -1" fill="none" stroke="#fffdf8" stroke-width="5" stroke-linecap="round"/>`).join('');
    // serene eyes
    const eyeXs = profile ? [12 * s] : [sx - 10, sx + 10];
    out += eyeXs.map(x => `<path d="M${n(x - 4)} -1 q4 4 8 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`).join('');
    // long flowing white beard
    out += `<path d="M-16 6 Q-22 16 -14 24 Q-8 42 0 46 Q8 42 14 24 Q22 16 16 6 Q8 12 0 12 Q-8 12 -16 6Z" fill="#fffdf8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M0 14 V40 M-7 16 Q-6 28 -3 38 M7 16 Q6 28 3 38" fill="none" stroke="#e5dfd4" stroke-width="2" stroke-linecap="round"/>`;
    // calm smile above beard
    const mx = profile ? 14 * s : sx;
    out += `<path d="M${n(mx - 5)} 8 Q${n(mx)} 12 ${n(mx + 5)} 8" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    return out;
  }
  function giTorsoHuman(beltColor) {
    return (s, k) => {
      const fill = s.cos < 0 ? '#e5dfd4' : '#fffdf8';
      const t = s.torso;
      const topMid = point((t[0].x + t[1].x) / 2, (t[0].y + t[1].y) / 2);
      const dirT = dirOf(s.shoulder, s.hip), perpT = point(-dirT.y, dirT.x);
      const at = (base, along, across) => point(base.x + dirT.x * along + perpT.x * across, base.y + dirT.y * along + perpT.y * across);
      let extra = '';
      if (s.cos >= -0.25) {
        // overlapping V-collar lapels
        const vW = (13 + 6 * Math.abs(s.cos)) * k;
        const cL = at(topMid, 0, -vW), cR = at(topMid, 0, vW), cB = at(topMid, 34 * k, 0);
        extra += `<path d="M${coords(cL)} L${coords(at(topMid, 20 * k, 2 * k))} L${coords(at(topMid, -2 * k, vW * 0.4))}" fill="none" stroke="${INK}" stroke-width="${n(3 * k)}" stroke-linecap="round"/>` +
          `<path d="M${coords(cR)} L${coords(at(topMid, 26 * k, -2 * k))}" fill="none" stroke="${INK}" stroke-width="${n(3 * k)}" stroke-linecap="round"/>`;
      }
      // belt at hip with hanging tails
      const hipMid = point((t[2].x + t[3].x) / 2, (t[2].y + t[3].y) / 2);
      const b1 = at(hipMid, -2 * k, -30 * k), b2 = at(hipMid, -2 * k, 30 * k);
      extra += `<path d="M${coords(b1)} L${coords(b2)}" stroke="${beltColor}" stroke-width="${n(10 * k)}" stroke-linecap="round"/>`;
      if (s.cos >= -0.25) {
        extra += `<rect x="${n(hipMid.x - 7 * k)}" y="${n(hipMid.y - 9 * k)}" width="${n(14 * k)}" height="${n(10 * k)}" rx="${n(3 * k)}" fill="${beltColor}" stroke="${INK}" stroke-width="${n(2 * k)}"/>` +
          `<path d="M${n(hipMid.x - 3 * k)} ${n(hipMid.y + 1 * k)} L${n(hipMid.x - 5 * k)} ${n(hipMid.y + 22 * k)} M${n(hipMid.x + 3 * k)} ${n(hipMid.y + 1 * k)} L${n(hipMid.x + 6 * k)} ${n(hipMid.y + 20 * k)}" stroke="${beltColor}" stroke-width="${n(5 * k)}" stroke-linecap="round"/>`;
      }
      return quadTorso(s, k, fill, extra);
    };
  }
  function drawDojoMaster(p, part = 'all') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    return humanoidBody(p, part, {
      armUpper: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
      armLower: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
      handColor: (s, side) => s.layers[side] === 'back' ? '#e7b592' : '#ffd6b4',
      thigh: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
      shin: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
      shoe: (s2, k) => side => {
        const ankle = s2[side + 'Foot'];
        const fp = shoeRot(p, s2, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 8 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(15 * k)}" ry="${n(7 * k)}" fill="#ffd6b4" stroke="${INK}" stroke-width="${n(2.6 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
      },
      torso: giTorsoHuman('#1f2933'),
      head: p2 => dojoMasterHead(p2)
    });
  }

  // ---------- dojo student ----------
  function giTorsoAnimal(sp, s, k) {
    const fill = s.cos < 0 ? '#e3ddd2' : '#fffdf8';
    const c = capsuleTorso(s, k, fill);
    let extra = '';
    const dirDown = dirOf(s.shoulder, s.hip);
    const rawPerp = point(-dirDown.y, dirDown.x);
    const rightV = rawPerp.x >= 0 ? rawPerp : point(-rawPerp.x, -rawPerp.y);
    if (s.cos >= -0.25) {
      // V-lapel lines
      const collar = point(c.topC.x + dirDown.x * 14 * k, c.topC.y + dirDown.y * 14 * k);
      const vW = (12 + 6 * Math.abs(s.cos)) * k;
      const pL = point(collar.x - rightV.x * vW, collar.y - rightV.y * vW);
      const pR = point(collar.x + rightV.x * vW, collar.y + rightV.y * vW);
      const pB = point(collar.x + dirDown.x * 30 * k, collar.y + dirDown.y * 30 * k);
      extra += `<path d="M${coords(pL)} L${coords(pB)} M${coords(pR)} L${coords(point(pB.x + dirDown.x * 6 * k, pB.y + dirDown.y * 6 * k))}" fill="none" stroke="${INK}" stroke-width="${n(3 * k)}" stroke-linecap="round"/>`;
    }
    // white belt with knot tails at hip
    const hipC = c.botC;
    const bl = point(hipC.x - rightV.x * c.wBot * 0.9, hipC.y - rightV.y * c.wBot * 0.9);
    const br = point(hipC.x + rightV.x * c.wBot * 0.9, hipC.y + rightV.y * c.wBot * 0.9);
    extra += `<path d="M${coords(bl)} L${coords(br)}" stroke="#f5eeda" stroke-width="${n(11 * k)}" stroke-linecap="round"/>` +
      `<path d="M${coords(bl)} L${coords(br)}" stroke="${INK}" stroke-width="${n(1.6 * k)}" stroke-dasharray="${n(4 * k)} ${n(4 * k)}" opacity="0.5"/>`;
    if (s.cos >= -0.25) {
      extra += `<rect x="${n(hipC.x - 8 * k)}" y="${n(hipC.y - 8 * k)}" width="${n(16 * k)}" height="${n(12 * k)}" rx="${n(4 * k)}" fill="#f5eeda" stroke="${INK}" stroke-width="${n(2.4 * k)}"/>` +
        `<path d="M${n(hipC.x - 3 * k)} ${n(hipC.y + 4 * k)} L${n(hipC.x - 6 * k)} ${n(hipC.y + 24 * k)} M${n(hipC.x + 3 * k)} ${n(hipC.y + 4 * k)} L${n(hipC.x + 7 * k)} ${n(hipC.y + 22 * k)}" stroke="#f5eeda" stroke-width="${n(6 * k)}" stroke-linecap="round"/>`;
    }
    return c.body + extra;
  }
  function drawDojoStudent(p, charId = 'hero', part = 'all') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    if (!charId || charId === 'hero' || charId === 'sentai' || !SPECIES[charId]) {
      return humanoidBody(p, part, {
        armUpper: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
        armLower: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
        handColor: (s, side) => s.layers[side] === 'back' ? '#e7b592' : '#ffd6b4',
        thigh: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
        shin: (s, side) => s.layers[side] === 'back' ? '#e5dfd4' : '#fffdf8',
        shoe: (s2, k) => side => {
          const ankle = s2[side + 'Foot'];
          const fp = shoeRot(p, s2, side);
          return `<ellipse cx="${n(ankle.x + fp.dir * 8 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(15 * k)}" ry="${n(7 * k)}" fill="#fffdf8" stroke="${INK}" stroke-width="${n(2.6 * k)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
        },
        torso: giTorsoHuman('#f5eeda'),
        head: charId === 'sentai' ? (p2 => sentaiHead(p2, 'red')) : (p2 => drawTuxFace(p2, p2.face.mood))
      });
    }
    const sp = SPECIES[charId];
    return chibiBody(p, sp, part, {
      armUpper: () => '#fffdf8',
      armLower: side => (sp.armFur || sp.fur),
      pawFur: side => (sp.armFur || sp.fur),
      thigh: () => '#fffdf8',
      shin: () => '#fffdf8',
      torso: giTorsoAnimal,
      shoe: side => {
        const sk2 = rig.skeleton(p), k2 = p.scale;
        const ankle = sk2[side + 'Foot'];
        const fp = shoeRot(p, sk2, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 5 * k2)}" cy="${n(ankle.y + 2 * k2)}" rx="${n(17 * k2)}" ry="${n(9 * k2)}" fill="#fffdf8" stroke="${INK}" stroke-width="${n(3 * k2)}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
      }
    });
  }

  // ---------- shadow silhouette ----------
  const SHADOW_FILL = '#243442';
  function drawShadowCharacter(p, charId = 'hero', part = 'all') {
    if (!['all', 'body', 'under', 'over'].includes(part)) throw new RangeError('Unknown part');
    if (!charId || charId === 'hero' || !SPECIES[charId]) {
      return humanoidBody(p, part, {
        armUpper: () => SHADOW_FILL,
        armLower: () => SHADOW_FILL,
        handColor: () => SHADOW_FILL,
        thigh: () => SHADOW_FILL,
        shin: () => SHADOW_FILL,
        shoe: (s2, k) => side => {
          const ankle = s2[side + 'Foot'];
          const fp = shoeRot(p, s2, side);
          return `<ellipse cx="${n(ankle.x + fp.dir * 8 * k)}" cy="${n(ankle.y + 3 * k)}" rx="${n(16 * k)}" ry="${n(8 * k)}" fill="${SHADOW_FILL}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
        },
        torso: (s, k) => quadTorso(s, k, SHADOW_FILL),
        head: () => `<circle r="28" fill="${SHADOW_FILL}" stroke="${SHADOW_FILL}" stroke-width="5"/>` +
          `<path d="M-26 -8 Q-28 -33 -3 -33 Q22 -33 27 -12 Q12 -18 2 -23 Q-10 -15 -26 -8Z" fill="${SHADOW_FILL}"/>`
      });
    }
    const base = SPECIES[charId];
    const darkSp = Object.assign({}, base, {
      fur: SHADOW_FILL, furBack: SHADOW_FILL, cream: SHADOW_FILL, armFur: SHADOW_FILL,
      legs: SHADOW_FILL, legsBack: SHADOW_FILL, outfit: SHADOW_FILL, outfitBack: SHADOW_FILL,
      shoes: SHADOW_FILL, cheek: SHADOW_FILL, bandana: SHADOW_FILL, belly: SHADOW_FILL
    });
    return chibiBody(p, darkSp, part, {
      headInner: (pp, sp, k) => blankHead(pp, sp, k),
      shoe: side => {
        const sk2 = rig.skeleton(p), k2 = p.scale;
        const ankle = sk2[side + 'Foot'];
        const fp = shoeRot(p, sk2, side);
        return `<ellipse cx="${n(ankle.x + fp.dir * 5 * k2)}" cy="${n(ankle.y + 2 * k2)}" rx="${n(17 * k2)}" ry="${n(9 * k2)}" fill="${SHADOW_FILL}" ${Math.abs(fp.rot) > 0.1 ? ` transform="rotate(${n(fp.rot)} ${n(ankle.x)} ${n(ankle.y)})"` : ''}/>`;
      }
    });
  }

  function smearSkin(charId, theme) {
    if (charId === 'tv-star') {
      if (theme && SPECIES[theme]) return { ink: INK, sleeve: '#ee5b88', flesh: SPECIES[theme].armFur || SPECIES[theme].fur, legs: SPECIES[theme].legs };
      return { ink: INK, sleeve: '#ee5b88', flesh: '#ffd8bc', legs: '#ffd8bc' };
    }
    if (charId === 'tuxedo') {
      if (theme && SPECIES[theme]) return { ink: INK, sleeve: '#232c38', flesh: SPECIES[theme].armFur || SPECIES[theme].fur, legs: '#232c38' };
      return { ink: INK, sleeve: '#232c38', flesh: '#ffd6b4', legs: '#232c38' };
    }
    if (charId === 'sentai-red' || charId === 'sentai') return { ink: INK, sleeve: '#d92626', flesh: '#ffffff', legs: '#d92626' };
    if (charId === 'robot-physical') return { ink: INK, sleeve: '#9cbcc9', flesh: '#9cbcc9', legs: '#9cbcc9' };
    if (charId === 'robot-holo') return { ink: '#24c8f5', sleeve: 'rgba(54,214,255,0.5)', flesh: 'rgba(54,214,255,0.5)', legs: 'rgba(54,214,255,0.5)' };
    if (charId === 'dojo-master' || charId === 'dojo-student') return { ink: INK, sleeve: '#fffdf8', flesh: '#ffd6b4', legs: '#fffdf8' };
    if (charId === 'shadow') return { ink: '#243442', sleeve: '#243442', flesh: '#243442', legs: '#243442' };
    if (charId === 'hero' || !SPECIES[charId]) return rig.SKINS.hero;
    const sp = SPECIES[charId];
    return { ink: INK, sleeve: sp.armFur || sp.fur, flesh: sp.armFur || sp.fur, legs: sp.legs };
  }
  function drawAvatarSvg(charId) {
    if (charId === 'sentai') {
      const sentaiPose = { yaw: 0, head: { yaw: 0 }, face: { eyes: 'open', mouth: 'auto', mood: 1 }, blink: 0 };
      return `<svg viewBox="-40 -40 80 80" width="64" height="64">${sentaiHead(sentaiPose, 'red')}</svg>`;
    }
    if (charId === 'hero') {
      return `<svg viewBox="-40 -40 80 80" width="64" height="64"><circle r="30" fill="#ffd6b4" stroke="${INK}" stroke-width="4"/><path d="M-27 -10 Q-29 -35 -5 -34 Q19 -36 29 -19 L26 -13 Q10 -18 3 -25 Q-7 -13 -27 -10Z" fill="${INK}"/><circle cx="-11" cy="-2" r="3" fill="${INK}"/><circle cx="11" cy="-2" r="3" fill="${INK}"/><path d="M-9 14 Q0 22 10 14" fill="none" stroke="${INK}" stroke-width="3.4"/></svg>`;
    }
    const sp = SPECIES[charId];
    const fakePose = { yaw: 0, head: { yaw: 0 }, face: { eyes: 'open', mouth: 'auto', mood: 1 }, blink: 0 };
    const head = drawChibiHead(fakePose, sp, 1, 1);
    return `<svg viewBox="-76 -96 152 152" width="64" height="64">${head}</svg>`;
  }
  const api = { CHARACTERS, isChibi, drawCharacter, drawTvStar, drawTuxedo, drawHeadband, drawFriend, smearSkin, drawAvatarSvg, drawSentaiRanger, drawRobot, drawDojoMaster, drawDojoStudent, drawShadowCharacter };
  if (isNode) module.exports = api;
  else Object.assign(root.L0VerbGame = root.L0VerbGame || {}, { animals: api });
})(typeof globalThis !== 'undefined' ? globalThis : this);
