(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const kp = isNode ? require('../actions/keyframes.js') : root.ActionRepo.keyposes;
  const propsKit = isNode ? require('./props.js') : root.ActionRepo.props;
  const fxKit = isNode ? require('./fx.js') : root.ActionRepo.fx;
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
  function keyBody(id, key, mode, uid, extra) {
    const skin = mode === 'stick' ? { hero: 'stick', friend: 'stick-friend' } : { hero: 'hero', friend: 'friend' };
    const heroS = rig.skeleton(key.pose);
    const friendS = key.friend ? rig.skeleton(key.friend) : null;
    const theme = mode === 'hero' && extra && extra.theme ? extra.theme : 'hero';
    const { back, front } = propsKit.propsFor(id, key.props || {}, { hero: heroS, friend: friendS, uid: `${id}-${key.id}-${mode}`, theme, directorChair: !!(extra && extra.directorChair), propKit: extra && extra.propKit });
    const drawHero = extra && typeof extra.drawHero === 'function' ? extra.drawHero : (pp, part) => rig.drawFigure(pp, skin.hero, part);
    const drawFriend = mode === 'hero' && extra && typeof extra.drawFriend === 'function' ? extra.drawFriend : (pp, part) => rig.drawFigure(pp, skin.friend, part);
    const friendUnder = key.friend ? drawFriend(key.friend, 'under') : '';
    const heroUnder = drawHero(key.pose, 'under');
    const friendBody = key.friend ? drawFriend(key.friend, 'body') : '';
    const heroBody = drawHero(key.pose, 'body');
    const friendOver = key.friend ? drawFriend(key.friend, 'over') : '';
    const heroOver = drawHero(key.pose, 'over');
    const joints = { friend: friendS };
    const fx = fxKit.fxSvg(key.fx, joints, extra && extra.fxRegistry);
    const g = (extra && extra.hideGround) ? '' : ground();
    if (!extra || mode !== 'hero') return g + back + friendUnder + heroUnder + friendBody + heroBody + friendOver + heroOver + front + fx;
    const wrap = content => (extra.heroTransform && content ? `<g transform="${extra.heroTransform}">${content}</g>` : content);
    const acc = extra.headAccessory || '';
    if (extra.bare) {
      return (extra.showGround ? ground() : '') + (extra.bed || '') + (extra.pillow || '') + (extra.smear || '') + wrap(heroUnder) + wrap(heroBody) + wrap(heroOver + acc) + (extra.quilt || '') + (extra.impact || '') + (extra.sweat || '');
    }
    return g + back + friendUnder + (extra.smear || '') + wrap(heroUnder) + friendBody + wrap(heroBody) + friendOver + wrap(heroOver + acc) + front + fx + (extra.impact || '') + (extra.sweat || '');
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
  function cloudFit(id, fitBox) {
    const box = fitBox || { w: 560, h: 250, cx: 480, cy: 165 };
    const crop = cloudBox(id);
    const f = Math.min(box.w / crop.w, box.h / crop.h, 1.85);
    return { f, tx: box.cx - f * (crop.x + crop.w / 2), ty: box.cy - f * (crop.y + crop.h / 2) };
  }
  function cloudBodyOf(id, key, extra) {
    const fit = cloudFit(id, extra && extra.fitBox);
    const body = extra && extra.heroInCloud ? keyBody(id, key, 'hero', undefined, extra) : keyBody(id, key, 'stick');
    return `<g transform="translate(${n(fit.tx)} ${n(fit.ty)}) scale(${n(fit.f)})">${body}</g>`;
  }
  function cloudBody(id, index) {
    return cloudBodyOf(id, KEYFRAMES[id].keys[index]);
  }
  function cloudShape() {
    return 'M300 194 Q270 189 273 157 Q276 126 310 119 Q303 86 339 76 Q363 43 402 62 Q434 38 467 58 Q510 34 541 61 Q583 42 608 74 Q652 70 654 102 Q697 111 686 146 Q706 173 675 192 Q680 220 642 225 L329 225 Q301 222 300 194Z';
  }
  const api = {
    propsFor: propsKit.propsFor, fxSvg: fxKit.fxSvg,
    keyBody, keySvg, cloudBox, cloudFit, cloudBody, cloudBodyOf, cloudShape, ground
  };
  if (isNode) module.exports = api;
  else {
    root.ActionRepo = root.ActionRepo || {};
    root.ActionRepo.composer = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
