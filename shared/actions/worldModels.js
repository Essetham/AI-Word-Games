(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const rad = d => d * Math.PI / 180;
  const SWING = { pivot: { x: 540, y: 300 }, length: 285 };
  const DOOR = { hinge: 600, free: 740, top: 280, bottom: 676, middle: 478 };
  const BIKE = Object.freeze({ wheel: 48, crank: 22, rear: { x: 380, y: 628 }, front: { x: 600, y: 628 }, bb: { x: 480, y: 636 }, seat: { x: 452, y: 520 }, head: { x: 568, y: 516 }, stem: { x: 572, y: 492 }, grip: { x: 590, y: 494 } });
  const pedal = (deg, side) => ({ x: BIKE.bb.x + side * BIKE.crank * Math.cos(rad(deg)), y: BIKE.bb.y + side * BIKE.crank * Math.sin(rad(deg)) });

  function swingGeometry(a) {
    const P = SWING.pivot, L = SWING.length, R = -a;
    const seat = { x: P.x + L * Math.sin(rad(a)), y: P.y + L * Math.cos(rad(a)) };
    const pelvis = { x: seat.x + rig.rot({ x: 0, y: -12 }, R).x, y: seat.y + rig.rot({ x: 0, y: -12 }, R).y };
    const ropeEnd = side => { const v = rig.rot({ x: side * 3, y: 12 }, R); return { x: pelvis.x + v.x, y: pelvis.y + v.y }; };
    const hand = side => {
      const e = ropeEnd(side), dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy);
      return { x: P.x + dx / d * (L - 160), y: P.y + dy / d * (L - 160) };
    };
    return { pivot: P, pelvis, R, ropeEnds: [ropeEnd(-1), ropeEnd(1)], hands: [hand(-1), hand(1)] };
  }

  function shovel(top, a) {
    const r = rad(a), dir = { x: Math.sin(r), y: Math.cos(r) };
    return { top, hand2: { x: top.x + 70 * dir.x, y: top.y + 70 * dir.y }, blade: { x: top.x + 240 * dir.x, y: top.y + 240 * dir.y }, angle: a };
  }
  function doorPanel(p) {
    const free = DOOR.hinge + (DOOR.free - DOOR.hinge) * (1 - 0.6 * p);
    return { free, knob: free - 12, top: DOOR.middle - (DOOR.bottom - DOOR.top) / 2 * (1 + 0.25 * p), bottom: DOOR.middle + (DOOR.bottom - DOOR.top) / 2 * (1 + 0.25 * p) };
  }

  function broom(x, y, a) {
    const dir = { x: Math.sin(a * Math.PI / 180), y: Math.cos(a * Math.PI / 180) };
    return { rightHand: { x, y }, leftHand: { x: x + 55 * dir.x, y: y + 55 * dir.y } };
  }
  const api = { SWING, DOOR, BIKE, pedal, swingGeometry, shovel, doorPanel, broom };
  if (isNode) module.exports = api;
  else {
    const repo = root.ActionRepo = root.ActionRepo || {};
    repo.worldModels = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
