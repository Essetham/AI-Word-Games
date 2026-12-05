(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const rig = isNode ? require('../motion/rig.js') : root.ActionRepo.rig;
  const worldModels = isNode ? require('./worldModels.js') : root.ActionRepo.worldModels;
  const { SWING, DOOR, BIKE, pedal, swingGeometry, shovel, doorPanel, broom } = worldModels;
  const ACTION_PACK_VERSION = '1.0.0';
  function absArm(u, l, hand, lean, rotation, us, ls) {
    return rig.arm(u + lean + rotation, l - u, hand, us, ls);
  }
  function absLeg(u, l, rotation, us, ls) {
    return rig.leg(u + rotation, l - u, us, ls);
  }
  function pose(o = {}) {
    const { A = {}, G = {}, lean = 0, rotation = 0, ...rest } = o;
    const arms = {}, legs = {};
    for (const side of ['left', 'right']) {
      if (A[side]) { const [u, l, hand = 'open', us = 1, ls = 1] = A[side]; arms[side] = absArm(u, l, hand, lean, rotation, us, ls); }
      if (G[side]) { const [u, l, us = 1, ls = 1] = G[side]; legs[side] = absLeg(u, l, rotation, us, ls); }
    }
    return rig.pose({ ...rest, lean, rotation, arms, legs });
  }
  function build(o = {}, targets = {}) {
    const base = pose(o), sk = rig.skeleton(base), resolved = {};
    for (const [name, spec] of Object.entries(targets)) {
      resolved[name] = Array.isArray(spec) ? { x: sk[spec[0]].x + spec[1], y: sk[spec[0]].y + spec[2] } : spec;
    }
    return rig.pose({ ...base, targets: { ...base.targets, ...resolved } });
  }
  const GY = 669;
  const sin = d => Math.sin(d * Math.PI / 180);
  const reach = (u, l) => 88 * (sin(u) + sin(l));
  const wa = (a, b) => Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI;
  const gyFoot = x => ({ x, y: GY });
  const BOTH_FEET = ['leftFoot', 'rightFoot'];
  const RUN = { mood: 1, eyes: 'open', mouth: 'open' };
  // 用"胯部位置 + 脚的位置"摆姿势：feet 里的脚先按目标点解出膝盖，再转回角度；只有 pin 里的脚保留为钉地目标点
  function figure(o, feet, pin = []) {
    const base = { yaw: 90, ...o }, sk = rig.skeleton(build(base, feet)), G = { ...(o.G || {}) };
    for (const side of ['left', 'right']) if (feet[side + 'Foot']) G[side] = [wa(sk[side + 'Hip'], sk[side + 'Knee']), wa(sk[side + 'Knee'], sk[side + 'Foot'])];
    return build({ ...base, G }, Object.fromEntries(pin.map(nm => [nm, feet[nm]])));
  }
  // 规则 5：每段时长 ∝ 胯部位移；缓动段（easeIn/easeOut）平均速度减半，位移按 2 倍计
  function pace(keys, eases, metric = 'x') {
    const d = (a, b) => metric === 'x' ? Math.abs(a.x - b.x) : metric === 'y' ? Math.abs(a.y - b.y) : Math.hypot(a.x - b.x, a.y - b.y);
    const w = keys.map((k, i) => i ? d(k.pose, keys[i - 1].pose) * (eases[i - 1] === 'linear' ? 1 : 2) : 0);
    const sum = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    keys.forEach((k, i) => { acc += w[i]; k.t = 0.9 * acc / sum; k.ease = eases[i] || 'linear'; });
    return keys;
  }
  const timed = (keys, ts, eases) => keys.map((k, i) => Object.assign(k, { t: ts[i], ease: eases[i] || 'linear' }));
  const runPlanted = o => build({ ground: true, yaw: 90, ...o }, { rightFoot: ['rightFoot', 0, 0] });

  function swingPose(a, o = {}) {
    const g = swingGeometry(a);
    return pose({ x: g.pelvis.x, y: g.pelvis.y, yaw: 90, rotation: g.R, lean: o.lean || 0, G: o.G, face: o.face || {}, targets: { leftHand: g.hands[0], rightHand: g.hands[1] } });
  }

  const K = (id, label, t, p, extra = {}) => ({ id, label, t, pose: p, ...extra, friend: extra.friend || null, props: extra.props || {}, fx: extra.fx || [] });
  const SMILE = { mood: 1, eyes: 'open', mouth: 'auto' };
  const WORRY = { mood: 0, eyes: 'squint', mouth: 'auto' };
  const verb = (cloud, prepare, success, keys) => ({ cloud, prepare, success, keys });
  const loopVerb = (baseId, cloud, prepare, success, keys) => ({ cloud, prepare, success, keys, loop: true, loopOf: baseId });
  const FRIEND_WAVE = pose({ ground: true, x: 250, yaw: 60, A: { left: [-14, -22], right: [150, 170] } });
  const FRIEND_WAVE_RIGHT = pose({ ground: true, x: 710, yaw: -60, A: { left: [-150, -170], right: [14, 22] } });
  const FRIEND_BECKON = pose({ ground: true, x: 250, yaw: 60, A: { left: [-14, -22], right: [55, 165, 'palm'] } });
  const BECKON_FX = { type: 'curve', of: 'friend', joint: 'rightHand', dx: 34, dy: -24, a: 180, s: 0.9 };
  const KEYFRAMES = {
    'wake-up': verb({ x: 180, y: 150, w: 700, h: 360 }, 0, 2, [
      K('sleep-worried', '盖被熟睡，皱眉', 0, rig.pose({ x: 420, y: 538, rotation: -90, arms: { left: rig.arm(12, 0), right: rig.arm(-12, 0) }, legs: { left: rig.leg(0, 0), right: rig.leg(0, 0) }, face: WORRY }), { props: { bed: true, blanket: 'over', clock: 'quiet' } }),
      K('alarm-ring', '闹钟响，睁眼抬身', 0.3, rig.pose({ x: 430, y: 540, rotation: -60, arms: { left: rig.arm(40, 10), right: rig.arm(-30, -10) }, legs: { left: rig.leg(30, 0), right: rig.leg(30, 0) }, face: { mood: 1, eyes: 'wide', mouth: 'o' } }), { props: { bed: true, blanket: 'over', clock: 'ring', sun: true }, fx: [{ type: 'wave', x: 740, y: 470, a: 0 }, { type: 'wave', x: 740, y: 470, a: 0, s: 1.4 }] }),
      K('stretch', '坐起伸懒腰打哈欠', 0.62, rig.pose({ x: 420, y: 566, arms: { left: rig.arm(-165, 0), right: rig.arm(165, 0) }, legs: { left: rig.leg(90, 0), right: rig.leg(90, 0) }, face: { mood: 1, eyes: 'squint', mouth: 'yawn' } }), { props: { bed: true, blanket: 'legs', clock: 'quiet', sun: true } }),
      K('stand-stretch', '下床伸展，站在床边', 0.9, pose({ ground: true, x: 735, A: { left: [-165, -165], right: [165, 165] }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { bed: true, clock: 'quiet', sun: true } })
    ]),
    look: verb({ x: 260, y: 90, w: 680, h: 520 }, 0, 2, [
      K('scan', '左右张望', 0, pose({ ground: true, x: 400, head: { yaw: -18 }, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { tree: true, bird: 'sit' } }),
      K('turn-brow', '转向右侧，手抬到额头', 0.3, build({ ground: true, x: 400, yaw: 45, head: { yaw: 30 }, A: { left: [-12, -20] }, face: SMILE }, { rightHand: ['head', 16, -16] }), { props: { tree: true, bird: 'sit' } }),
      K('visor', '手掌搭眉，眯眼远望', 0.62, build({ ground: true, x: 400, yaw: 45, lean: 10, head: { yaw: 35 }, A: { left: [-12, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 18, -14] }), { props: { tree: true, bird: 'sit', sight: true } }),
      K('tiptoe', '踮脚继续远望', 0.9, build({ ground: 664, x: 400, yaw: 45, lean: 6, head: { yaw: 30 }, A: { left: [-12, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 16, -14] }), { props: { tree: true, bird: 'sit', sight: true } })
    ]),
    see: verb({ x: 260, y: 220, w: 640, h: 440 }, 0, 2, [
      K('walk-by', '正面走过，没注意', 0, pose({ ground: true, x: 420, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { bush: true, butterfly: 'hidden' } }),
      K('butterfly-out', '蝴蝶飞出，头转向', 0.3, pose({ ground: true, x: 420, head: { yaw: 50 }, A: { left: [-14, -22], right: [30, 50] }, face: { mood: 1, eyes: 'wide', mouth: 'auto' } }), { props: { bush: true, butterfly: 'out' } }),
      K('notice', '发现蝴蝶，眼睛睁大，指向', 0.6, pose({ ground: true, x: 420, lean: -6, head: { yaw: 40 }, A: { left: [-20, -30], right: [88, 90] }, face: { mood: 1, eyes: 'wide', mouth: 'o' } }), { props: { bush: true, butterfly: 'out' }, fx: [{ type: 'bang', x: 440, y: 245 }, { type: 'rays', x: 470, y: 330 }] }),
      K('gaze', '继续看向远处', 0.9, pose({ ground: true, x: 420, lean: 8, head: { yaw: 70 }, A: { left: [-14, -22], right: [60, 80] }, face: { mood: 1, eyes: 'wide', mouth: 'auto' } }), { props: { bush: true, butterfly: 'far' }, fx: [{ type: 'sparkle', x: 700, y: 260 }] })
    ]),
    watch: verb({ x: 330, y: 250, w: 600, h: 420 }, 0, 2, [
      K('sofa-off', '坐沙发握遥控器，电视黑屏', 0, pose({ x: 430, y: 572, yaw: 45, A: { left: [-118, -92, 'open', 0.53, 1], right: [70, 40] }, G: { left: [90, 0], right: [92, 0] }, face: WORRY }), { props: { sofa: true, tv: 'off', remote: 'lap' } }),
      K('press', '按遥控器，电视亮起', 0.3, pose({ x: 430, y: 572, yaw: 45, A: { left: [-118, -92, 'open', 0.53, 1], right: [80, 95] }, G: { left: [90, 0], right: [92, 0] }, face: SMILE }), { props: { sofa: true, tv: 'on', remote: 'hand' } }),
      K('watching', '后靠盯着屏幕，拿爆米花', 0.62, pose({ x: 430, y: 572, yaw: 45, lean: -8, A: { left: [-112, -92, 'open', 0.6, 1], right: [60, 110] }, G: { left: [90, 0], right: [92, 0] }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { sofa: true, tv: 'on', popcorn: 'hand' } }),
      K('lean-in', '前倾入迷看', 0.9, pose({ x: 430, y: 572, yaw: 45, lean: 16, A: { left: [-40, -50], right: [70, 100] }, G: { left: [90, 0], right: [92, 0] }, face: { mood: 1, eyes: 'wide', mouth: 'o' } }), { props: { sofa: true, tv: 'on', popcorn: 'hand' } })
    ]),
    listen: verb({ x: 320, y: 230, w: 580, h: 440 }, 0, 2, [
      K('stand-radio', '站在收音机旁，没反应', 0, pose({ ground: true, x: 460, yaw: 15, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { radio: 'off', table: true } }),
      K('tilt', '侧头，手抬向耳边', 0.3, build({ ground: true, x: 460, yaw: 15, head: { tilt: 8 }, A: { left: [-14, -22], right: [32, 125] }, face: SMILE }, { rightHand: ['head', 50, 26] }), { props: { radio: 'on', table: true }, fx: [{ type: 'note', x: 615, y: 448, a: -12, s: 0.72 }, { type: 'note', x: 580, y: 416, a: 10, s: 0.65 }] }),
      K('cup-ear', '手掌罩耳后，闭眼享受', 0.62, build({ ground: true, x: 460, yaw: 15, head: { tilt: 14 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-14, -22], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 620, y: 442, a: -10, s: 0.8 }, { type: 'note', x: 572, y: 396, a: 14, s: 0.75 }, { type: 'note', x: 536, y: 348, a: -8, s: 0.68 }] }),
      K('sway', '随音乐摇头', 0.9, build({ ground: true, x: 460, yaw: 15, lean: 4, head: { tilt: 20 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-22, -34], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 610, y: 432, a: 12, s: 0.82 }, { type: 'note', x: 562, y: 382, a: -10, s: 0.75 }, { type: 'note', x: 526, y: 332, a: 15, s: 0.7 }] })
    ]),
    sing: verb({ x: 300, y: 90, w: 620, h: 500 }, 0, 2, [
      K('mic-chest', '麦克风握在胸前，紧张', 0, build({ ground: true, x: 420, yaw: 45, face: WORRY, A: { left: [-14, -22] } }, { rightHand: { x: 452, y: 448 } }), { props: { mic: 'chest' } }),
      K('breath', '吸气挺胸，麦克风靠近嘴', 0.3, build({ ground: true, x: 420, yaw: 45, lean: -4, face: { mood: 1, eyes: 'open', mouth: 'o' }, A: { left: [-14, -22] } }, { rightHand: ['head', 24, 30] }), { props: { mic: 'mouth' } }),
      K('belt-out', '大声唱，头后仰，音符飞出', 0.62, build({ ground: true, x: 420, yaw: 45, lean: -8, head: { tilt: -14, yaw: 20 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-100, -100] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 640, y: 300 }, { type: 'note', x: 690, y: 240, a: 15 }, { type: 'note', x: 730, y: 320, a: -10 }] }),
      K('sway-sing', '摇摆继续唱', 0.9, build({ ground: true, x: 420, yaw: 45, lean: 6, head: { tilt: 10, yaw: 10 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-150, -160] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 650, y: 280, a: 10 }, { type: 'note', x: 710, y: 220, a: -10, s: 0.8 }] })
    ]),
    play: verb({ x: 470, y: 180, w: 420, h: 420 }, 0, 3, [
      K('hold-chain', '站在秋千旁握绳', 0, build({ ground: true, x: 460, yaw: 90, A: { left: [-14, -22] }, face: WORRY }, { rightHand: { x: 537, y: 420 } }), { props: { swing: { a: 0, empty: true } } }),
      K('sit-swing', '坐上秋千握绳', 0.3, swingPose(0, { lean: -14, G: { left: [90, 0], right: [90, 0] }, face: SMILE }), { props: { swing: { a: 0 } } }),
      K('back-swing', '向后荡，收腿后仰', 0.62, swingPose(-30, { lean: -10, G: { left: [60, -60], right: [62, -58] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } }), { props: { swing: { a: -30 } } }),
      K('forward-swing', '向前荡到高处，腿伸直', 0.9, swingPose(35, { lean: -10, G: { left: [95, 0], right: [95, 0] }, face: { mood: 1, eyes: 'wide', mouth: 'open' } }), { props: { swing: { a: 35 } }, fx: [{ type: 'speed', x: 780, y: 380, a: -20 }] })
    ]),
    draw: verb({ x: 300, y: 130, w: 600, h: 460 }, 0, 2, [
      K('scratch', '拿笔站在白纸前挠头', 0, build({ ground: true, x: 510, yaw: 45, face: WORRY, A: { left: [-14, -22] } }, { rightHand: ['head', 20, -6] }), { props: { easel: true, canvas: 0, pencil: 'hand' } }),
      K('touch', '笔尖触纸', 0.3, build({ ground: true, x: 510, yaw: 45, face: SMILE, A: { left: [-14, -22] } }, { rightHand: { x: 642, y: 398 } }), { props: { easel: true, canvas: 0, pencil: 'hand' } }),
      K('sweep', '大幅画弧，画出太阳和房子', 0.62, build({ ground: true, x: 510, yaw: 45, lean: 6, face: SMILE, A: { left: [-14, -22] } }, { rightHand: { x: 670, y: 400 } }), { props: { easel: true, canvas: 2, pencil: 'hand' } }),
      K('step-back', '后退欣赏', 0.9, pose({ ground: true, x: 470, yaw: 45, lean: -4, face: SMILE, A: { left: [-14, -22], right: [60, 80] } }), { props: { easel: true, canvas: 3, pencil: 'hand' }, fx: [{ type: 'sparkle', x: 760, y: 300 }] })
    ]),
    eat: verb({ x: 280, y: 180, w: 540, h: 420 }, 0, 2, [
      K('hold-burger', '双手捧汉堡，肚子咕咕叫', 0, build({ ground: true, x: 420, yaw: 45, face: WORRY }, { rightHand: { x: 448, y: 458 }, leftHand: { x: 418, y: 462 } }), { props: { burger: 'whole' }, fx: [{ type: 'wave', x: 380, y: 430, a: 0, s: 0.8 }] }),
      K('approach', '张嘴靠近', 0.3, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: 468, y: 384 }, leftHand: { x: 446, y: 390 } }), { props: { burger: 'whole' } }),
      K('bite', '一口咬下，有缺口和碎屑', 0.62, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'open' } }, { rightHand: { x: 466, y: 350 }, leftHand: { x: 444, y: 356 } }), { props: { burger: 'bite' }, fx: [{ type: 'crumb', x: 520, y: 360 }, { type: 'crumb', x: 530, y: 344 }, { type: 'crumb', x: 512, y: 384 }] }),
      K('chew', '鼓腮咀嚼', 0.9, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'chew' } }, { rightHand: { x: 462, y: 354 }, leftHand: { x: 440, y: 360 } }), { props: { burger: 'bite2' } })
    ]),
    drink: verb({ x: 300, y: 130, w: 520, h: 460 }, 0, 2, [
      K('thirsty', '握满杯，口渴流汗', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 0, eyes: 'squint', mouth: 'o' } }, { rightHand: { x: 446, y: 440 } }), { props: { cup: { tilt: 0, level: 1 } }, fx: [{ type: 'sweat', x: 490, y: 300 }] }),
      K('lip', '杯沿碰嘴', 0.3, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'o' } }, { rightHand: { x: 470, y: 352 } }), { props: { cup: { tilt: -16, level: 1 } } }),
      K('gulp', '仰头，杯子倾斜，液体流入口中', 0.62, build({ ground: true, x: 420, yaw: 45, lean: -6, head: { tilt: -28, yaw: 45 }, face: { mood: 1, eyes: 'closed', mouth: 'o' } }, { rightHand: { x: 470, y: 336 } }), { props: { cup: { tilt: -58, level: 0.55 }, stream: true }, fx: [{ type: 'arc', x: 470, y: 380, a: 0, s: 0.7 }] }),
      K('wipe', '手背擦嘴，杯子空了', 0.9, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'open' } }, { rightHand: { x: 454, y: 396 } }), { props: { cup: { tilt: 0, level: 0 } }, fx: [{ type: 'sparkle', x: 500, y: 300 }] })
    ]),
    sleep: verb({ x: 180, y: 230, w: 620, h: 360 }, 0, 2, [
      K('yawn-stand', '站在床边打哈欠揉眼', 0, build({ ground: true, x: 790, yaw: -90, face: { mood: 0, eyes: 'closed', mouth: 'yawn' } }, { rightHand: ['head', -8, 16] }), { props: { bed: true, moon: false } }),
      K('sit-edge', '坐在床沿，身体后仰靠向枕头，半闭眼', 0.3, build({ x: 470, y: 566, yaw: 90, lean: -45, G: { left: [90, 80], right: [88, 78] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: { x: 430, y: 574 } }), { props: { bed: true } }),
      K('sleep-side', '侧卧盖被，闭眼，有 Zzz 和月亮', 0.62, rig.pose({ x: 420, y: 538, rotation: -90, arms: { left: rig.arm(40, -70), right: rig.arm(10, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] })
    ]),
    'wash': verb({ x: 380, y: 230, w: 540, h: 400 }, 0, 2, [
      K('muddy', '举起沾泥的双手', 0, build({ ground: true, x: 520, yaw: 45, face: WORRY, A: { left: [-20, -150, 'palm'], right: [20, 150, 'palm'] } }, { leftHand: { x: 538, y: 406 }, rightHand: { x: 588, y: 398 } }), { props: { sink: true, faucet: false, dirt: true } }),
      K('faucet', '拧开水龙头，水流出', 0.3, build({ ground: true, x: 520, yaw: 45, face: SMILE }, { rightHand: { x: 572, y: 470 }, leftHand: { x: 546, y: 474 } }), { props: { sink: true, faucet: true, water: 'stream', dirt: true } }),
      K('scrub', '双手在水流下搓洗，泡泡多', 0.62, build({ ground: true, x: 520, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 604, y: 498 }, leftHand: { x: 580, y: 500 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 600, y: 470 }, { type: 'bubble', x: 620, y: 455, s: 0.7 }, { type: 'bubble', x: 582, y: 452, s: 0.8 }] }),
      K('dry', '双手在胸前甩水，水滴向两侧飞', 0.9, pose({ ground: true, x: 520, yaw: 45, face: SMILE, A: { left: [-15, -80], right: [15, 80] } }), { props: { sink: true, faucet: false, dirt: false, shake: true }, fx: [{ type: 'drop', x: 378, y: 440 }, { type: 'drop', x: 388, y: 476, s: 0.8 }, { type: 'drop', x: 664, y: 440 }, { type: 'drop', x: 654, y: 476, s: 0.8 }, { type: 'sparkle', x: 520, y: 300 }] })
    ]),
    sit: verb({ x: 320, y: 250, w: 560, h: 440 }, 0, 2, [
      K('tired-stand', '站在椅子前，很累', 0, pose({ ground: true, x: 655, yaw: 90, lean: 4, A: { left: [-10, -18], right: [10, 18] }, face: WORRY }), { props: { chair: true } }),
      K('squat', '屈膝，臀部后移，双臂前伸', 0.3, build({ x: 560, y: 548, yaw: 90, lean: 25, G: { left: [70, -5], right: [72, -3] }, A: { left: [80, 85], right: [78, 82] }, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { leftFoot: { x: 606, y: 669 }, rightFoot: { x: 616, y: 669 } }), { props: { chair: true } }),
      K('seated', '坐稳，手放膝上，松口气', 0.62, build({ x: 530, y: 580, yaw: 90, lean: -4, G: { left: [90, 0], right: [90, 0] }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { leftHand: { x: 600, y: 556 }, rightHand: { x: 612, y: 560 } }), { props: { chair: true } })
    ]),
    stand: verb({ x: 320, y: 250, w: 560, h: 440 }, 0, 3, [
      K('seated-tired', '坐在椅子上，很累', 0, build({ x: 530, y: 580, yaw: 90, lean: -4, G: { left: [90, 0], right: [90, 0] }, face: WORRY }, { leftHand: { x: 600, y: 556 }, rightHand: { x: 612, y: 560 } }), { props: { chair: true } }),
      K('lean-forward', '上身前倾，双手撑膝', 0.3, build({ x: 530, y: 575, yaw: 90, lean: 28, G: { left: [90, 0], right: [90, 0] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { leftHand: { x: 600, y: 556 }, rightHand: { x: 612, y: 560 } }), { props: { chair: true } }),
      K('half-up', '起身到一半，膝盖约 45 度，双手撑膝', 0.62, build({ x: 525, y: 540, yaw: 90, lean: 18, G: { left: [35, -10], right: [33, -12] }, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { leftFoot: { x: 560, y: 676 }, rightFoot: { x: 566, y: 676 }, leftHand: { x: 580, y: 556 }, rightHand: { x: 578, y: 552 } }), { props: { chair: true } }),
      K('stand-up', '站直挺胸，上升线', 0.9, pose({ ground: true, x: 470, yaw: 90, lean: -3, A: { left: [-8, -14], right: [8, 14] }, face: SMILE }), { props: { chair: true }, fx: [{ type: 'rise', x: 400, y: 490 }, { type: 'rise', x: 430, y: 470, s: 0.8 }, { type: 'rise', x: 370, y: 480, s: 0.8 }] })
    ]),
    walk: verb({ x: 170, y: 260, w: 560, h: 440 }, 0, 5, pace([
      K('stand', '站立', 0, figure({ x: 380, y: 495, A: { left: [4, 4], right: [8, 8] }, face: WORRY }, { leftFoot: gyFoot(380), rightFoot: gyFoot(386) }, BOTH_FEET), { props: {} }),
      K('lift', '后脚踩住，前脚抬起迈出（小幅）', 0, figure({ x: 405, y: 497, lean: 3, A: { left: [10, 18], right: [-6, -2] }, face: SMILE }, { leftFoot: gyFoot(380), rightFoot: { x: 422, y: 640 } }, BOTH_FEET), { props: {} }),
      K('contact', '前脚跟着地，后脚尖还在地上（双脚支撑）', 0, figure({ x: 435, y: 504, lean: 3, A: { left: [20, 35], right: [-20, -15] }, face: SMILE }, { leftFoot: gyFoot(380), rightFoot: gyFoot(490) }, BOTH_FEET), { props: {} }),
      K('passing', '前脚踩住，重心在正上方，后脚离地经过', 0, figure({ x: 490, y: 497, lean: 3, A: { left: [2, 10], right: [2, 8] }, face: SMILE }, { rightFoot: gyFoot(490), leftFoot: { x: 458, y: 638 } }, BOTH_FEET), { props: {} }),
      K('reach', '后脚摆到前方空中，准备落下', 0, figure({ x: 520, y: 500, lean: 3, A: { left: [-16, -10], right: [16, 28] }, face: SMILE }, { rightFoot: gyFoot(490), leftFoot: { x: 588, y: 652 } }, BOTH_FEET), { props: {} }),
      K('contact-2', '另一脚跟着地（双脚支撑）', 0, figure({ x: 545, y: 504, lean: 3, A: { left: [-20, -15], right: [20, 35] }, face: SMILE }, { rightFoot: gyFoot(490), leftFoot: gyFoot(600) }, BOTH_FEET), { props: {} })
    ], ['easeIn', 'linear', 'linear', 'linear', 'easeOut'])),
    run: verb({ x: 260, y: 200, w: 620, h: 440 }, 0, 5, pace([
      K('ready', '站立，准备起跑', 0, build({ ground: true, x: 280, yaw: 90, A: { left: [-20, -20], right: [20, 20] }, G: { left: [-2, 0], right: [2, 0] }, face: WORRY }, { leftFoot: ['leftFoot', 0, 0] }), { props: { speed: 0 } }),
      K('drive', '后脚最后一蹬（腿蹬直），前腿高抬膝冲出', 0, build({ ground: true, x: 270.8 - reach(-25, -30), yaw: 90, lean: 14, A: { left: [50, 125], right: [-50, -110] }, G: { left: [-25, -30], right: [70, 10] }, face: RUN }, { leftFoot: ['leftFoot', 0, 0] }), { props: { dust: true }, fx: [{ type: 'speed', x: 240, y: 450, s: 0.8 }] }),
      K('plant', '腾空后前脚大步着地，后脚已离地折起', 0, runPlanted({ x: 480 - reach(30, 18), lean: 14, A: { left: [55, 135], right: [-55, -120] }, G: { left: [-30, -80], right: [30, 18] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 310, y: 440 }, { type: 'speed', x: 290, y: 480, s: 0.8 }] }),
      K('support', '前脚不动，重心移到前脚正上方，后腿向前收', 0, runPlanted({ x: 480 - reach(22, -22), lean: 15, A: { left: [10, 80], right: [-15, -70] }, G: { left: [10, -80], right: [22, -22] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 370, y: 440 }] }),
      K('push-off', '身体越过前脚，前腿在身后蹬直，另一膝前顶', 0, runPlanted({ x: 480 - reach(-20, -26), lean: 15, A: { left: [-40, -110], right: [60, 140] }, G: { left: [60, -10], right: [-20, -26] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 430, y: 440 }, { type: 'dust', x: 470, y: 676, s: 0.8 }] }),
      K('flight', '蹬起离地腾空，前腿向后收', 0, pose({ x: 610, y: 490, yaw: 90, lean: 15, A: { left: [-50, -130], right: [60, 150] }, G: { left: [45, 10], right: [-25, -75] }, face: { mood: 1, eyes: 'wide', mouth: 'open' } }), { props: { dust: true }, fx: [{ type: 'speed', x: 490, y: 440 }, { type: 'speed', x: 460, y: 490, s: 0.8 }, { type: 'dust', x: 520, y: 676 }] })
    ], ['easeIn', 'linear', 'linear', 'linear', 'easeOut'])),
    jump: verb({ x: 300, y: 130, w: 540, h: 500 }, 0, 2, pace([
      K('crouch', '下蹲蓄力，双臂后摆', 0, figure({ x: 480, y: 530, yaw: 20, lean: 14, A: { left: [-60, -50], right: [60, 50] }, face: WORRY }, { leftFoot: gyFoot(465), rightFoot: gyFoot(495) }, BOTH_FEET), { props: { shadow: 1 } }),
      K('push-off', '蹬直双腿，脚尖还在地上，双臂上摆', 0, figure({ x: 480, y: 497, yaw: 20, lean: 4, A: { left: [120, 130], right: [120, 130] }, face: RUN }, { leftFoot: gyFoot(465), rightFoot: gyFoot(495) }, BOTH_FEET), { props: { shadow: 1 }, fx: [{ type: 'speed', x: 470, y: 600, a: 0 }] }),
      K('apex', '最高点，收腿，双臂上举', 0, pose({ x: 480, y: 340, yaw: 20, A: { left: [-165, -165], right: [165, 165] }, G: { left: [70, 20], right: [80, 20] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } }), { props: { shadow: 0.55 }, fx: [{ type: 'rise', x: 420, y: 560 }, { type: 'rise', x: 540, y: 560, s: 0.8 }] }),
      K('touchdown', '伸腿，脚尖刚碰地', 0, figure({ x: 480, y: 497, yaw: 20, lean: 2, A: { left: [-100, -110], right: [100, 110] }, face: RUN }, { leftFoot: gyFoot(465), rightFoot: gyFoot(495) }, BOTH_FEET), { props: { shadow: 0.9 } }),
      K('land', '屈膝缓冲落地', 0, figure({ x: 480, y: 535, yaw: 20, lean: 8, A: { left: [-40, -60], right: [60, 40] }, face: RUN }, { leftFoot: gyFoot(465), rightFoot: gyFoot(495) }, BOTH_FEET), { props: { shadow: 1 }, fx: [{ type: 'dust', x: 465, y: 676 }, { type: 'dust', x: 520, y: 676, s: 0.8 }] })
    ], ['easeIn', 'easeOut', 'easeIn', 'easeOut'], 'y')),
    fly: verb({ x: 230, y: 110, w: 680, h: 520 }, 0, 3, [
      K('cape-look', '披着披风站立，抬头望天', 0, pose({ ground: true, x: 420, head: { tilt: -14 }, A: { left: [-16, -24], right: [16, 24] }, face: WORRY }), { props: { cape: 'hang' } }),
      K('crouch', '下蹲蓄力', 0.3, pose({ ground: true, x: 420, torso: 0.9, A: { left: [-30, -40], right: [30, 40] }, G: { left: [-16, -4, 0.55, 1], right: [16, 4, 0.55, 1] }, face: { mood: 1, eyes: 'open', mouth: 'auto' } }), { props: { cape: 'hang' } }),
      K('takeoff', '起飞，一拳向上', 0.62, rig.pose({ x: 460, y: 430, rotation: 50, arms: { left: rig.arm(150, 0), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-6, 2), right: rig.leg(6, -2) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow' }, fx: [{ type: 'speed', x: 340, y: 480 }, { type: 'speed', x: 330, y: 520, s: 0.8 }] }),
      K('level-flight', '水平飞行，一拳在前，披风飘动', 0.9, rig.pose({ x: 500, y: 330, rotation: 88, arms: { left: rig.arm(170, 0), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-10, 0), right: rig.leg(10, 0) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 330 }, { type: 'speed', x: 350, y: 380, s: 0.8 }, { type: 'speed', x: 320, y: 280, s: 0.7 }] })
    ]),
    go: verb({ x: 40, y: 260, w: 740, h: 440 }, 0, 2, [
      K('backpack-ready', '背书包站在朋友身旁', 0, pose({ ground: true, x: 440, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { door: 'far-left', backpack: true }, friend: FRIEND_WAVE_RIGHT }),
      K('turn-wave', '转身向朋友挥手再见', 0.3, pose({ ground: true, x: 440, yaw: 35, A: { left: [-14, -22], right: [150, 170] }, face: SMILE }), { props: { door: 'far-left', backpack: true }, friend: FRIEND_WAVE_RIGHT, fx: [{ type: 'wave', of: 'friend', joint: 'leftHand', dx: -22, dy: -6, a: 180 }] }),
      K('walk-away', '背对镜头走向远方，身体变小', 0.62, pose({ ground: 560, x: 260, yaw: 180, scale: 0.5, A: { left: [-10, -15], right: [10, 15] }, G: { left: [6, 0], right: [-6, 0] } }), { props: { door: 'far-left', backpack: true }, friend: FRIEND_WAVE_RIGHT, fx: [{ type: 'arrow', x: 180, y: 470, a: 200 }] })
    ]),
    come: verb({ x: 180, y: 260, w: 740, h: 440 }, 0, 1, [
      K('far-away', '主角在远处，朋友招手，箭头指向朋友', 0, pose({ ground: 580, x: 770, scale: 0.5, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { door: 'far' }, friend: FRIEND_BECKON, fx: [{ type: 'arrow', x: 700, y: 470, a: 180 }, BECKON_FX] }),
      K('walk-toward', '正面朝镜头走来，迈步，逐渐变大', 0.3, pose({ ground: true, x: 590, scale: 0.9, A: { left: [-8, 25, 'open', 0.6, 0.8], right: [22, 14, 'open', 0.85, 0.9] }, G: { left: [4, 0], right: [10, -6, 0.6, 1] }, face: SMILE }), { props: { door: 'far' }, friend: FRIEND_BECKON, fx: [{ type: 'arrow', x: 460, y: 540, a: 180 }, BECKON_FX] }),
      K('arrive', '走到朋友身边', 0.62, pose({ ground: true, x: 380, A: { left: [-14, -22], right: [14, 22] }, face: SMILE }), { props: { door: 'far' }, friend: pose({ ground: true, x: 250, yaw: 60, A: { left: [-14, -22], right: [14, 22] } }) })
    ]),
    stop: verb({ x: 240, y: 180, w: 660, h: 460 }, 0, 2, timed([
      K('dash', '快跑冲来（已在跑动中）', 0, pose({ x: 300, y: 490, yaw: 90, lean: 15, A: { left: [55, 135], right: [-50, -110] }, G: { left: [-25, -75], right: [40, 5] }, face: WORRY }), { props: { light: 'green', pole: true } }),
      K('brake', '急刹：前脚远远蹬地，身体后仰', 0, figure({ x: 410, y: 515, lean: -18, A: { left: [-70, -70], right: [80, 90] }, face: { mood: 1, eyes: 'wide', mouth: 'o' } }, { rightFoot: { x: 490, y: GY }, leftFoot: { x: 350, y: 650 } }, ['rightFoot']), { props: { light: 'red', pole: true, skid: true }, fx: [{ type: 'dust', x: 420, y: 676 }, { type: 'dust', x: 375, y: 676, s: 0.8 }] }),
      K('absorb', '前脚钉住，屈膝缓冲减速到停，后脚收上来', 0, figure({ x: 455, y: 530, lean: -10, A: { left: [-40, -45], right: [75, 90] }, face: { mood: 1, eyes: 'wide', mouth: 'o' } }, { rightFoot: { x: 490, y: GY }, leftFoot: { x: 442, y: 640 } }, ['rightFoot']), { props: { light: 'red', pole: true, skid: true }, fx: [{ type: 'dust', x: 455, y: 676, s: 0.7 }] }),
      K('stopped', '双脚站稳，手臂前伸，掌心朝外', 0, figure({ x: 465, y: 497, lean: -3, A: { left: [-15, -20], right: [84, 100, 'palm'] }, face: SMILE }, { rightFoot: { x: 490, y: GY }, leftFoot: { x: 445, y: GY } }, ['rightFoot', 'leftFoot']), { props: { light: 'red', pole: true } })
    ], [0, 0.3, 0.55, 0.9], ['linear', 'easeOut', 'easeInOut'])),
    find: verb({ x: 300, y: 180, w: 640, h: 500 }, 0, 3, [
      K('search', '弯腰拿放大镜四处找', 0, build({ ground: true, x: 400, yaw: 45, lean: 25, head: { tilt: -10 }, G: { left: [6, -8], right: [6, -8] }, A: { left: [-40, -50] }, face: WORRY }, { rightHand: { x: 440, y: 606 } }), { props: { magnifier: 'ground', star: 'peek' } }),
      K('push-bush', '拨开灌木', 0.30, build({ ground: true, x: 470, yaw: 45, lean: 12, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { leftHand: { x: 560, y: 430 }, rightHand: { x: 530, y: 500 } }), { props: { magnifier: 'hand', bush: 'pushed', star: 'peek' } }),
      K('reach-bush', '伸手进灌木抓星星', 0.62, build({ ground: true, x: 500, yaw: 45, lean: 16, face: { mood: 1, eyes: 'wide', mouth: 'o' } }, { rightHand: { x: 642, y: 446 }, leftHand: { x: 548, y: 492 } }), { props: { bush: 'pushed', star: 'peek' }, fx: [{ type: 'sparkle', x: 668, y: 405, s: 0.8 }] }),
      K('raise-star', '高举找到的金色星星', 0.90, build({ ground: true, x: 470, yaw: 45, lean: -5, face: { mood: 1, eyes: 'open', mouth: 'open' }, A: { left: [-30, -40] } }, { rightHand: ['head', 20, -90] }), { props: { star: 'raised', bush: 'open' }, fx: [{ type: 'sparkle', x: 580, y: 210 }, { type: 'sparkle', x: 510, y: 200, s: 0.8 }, { type: 'sparkle', x: 620, y: 250, s: 0.7 }] })
    ]),
    give: verb({ x: 260, y: 220, w: 660, h: 440 }, 0, 2, [
      K('gift-behind', '礼物盒藏在身后', 0, pose({ ground: true, x: 420, yaw: 50, face: WORRY }), { props: { gift: 'back' }, friend: pose({ ground: true, x: 580, yaw: -50, face: SMILE }) }),
      K('gift-hip', '拿到身前', 0.3, build({ ground: true, x: 420, yaw: 50, face: SMILE }, { rightHand: { x: 452, y: 520 } }), { props: { gift: 'hand' }, friend: pose({ ground: true, x: 580, yaw: -50, face: SMILE }) }),
      K('hand-over', '双手递出礼物，朋友伸手来接', 0.62, build({ ground: true, x: 420, yaw: 50, face: SMILE }, { rightHand: { x: 494, y: 470 } }), { props: { gift: 'mid', at: [520, 470] }, friend: build({ ground: true, x: 580, yaw: -50, face: SMILE }, { leftHand: { x: 548, y: 470 } }) }),
      K('hug-gift', '朋友抱着礼物，出现心形', 0.9, build({ ground: true, x: 420, yaw: 50, face: SMILE, A: { left: [-14, -20], right: [14, 20] } }), { props: { gift: 'hug', at: [556, 450] }, friend: build({ ground: true, x: 580, yaw: -50, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { leftHand: { x: 530, y: 440 }, rightHand: { x: 560, y: 470 } }), fx: [{ type: 'heart', x: 640, y: 360 }, { type: 'heart', x: 670, y: 320, s: 0.8 }] })
    ]),
    help: verb({ x: 320, y: 230, w: 600, h: 460 }, 0, 2, [
      K('sad-friend', '朋友坐地哭，主角在旁边', 0, pose({ ground: true, x: 470, yaw: 45, face: WORRY }), { props: { tears: true }, friend: build({ x: 635, y: 658, yaw: -90, lean: 14, face: { mood: 0, eyes: 'squint', mouth: 'open' } }, { rightFoot: { x: 548, y: 669 }, leftFoot: { x: 492, y: 669 }, leftHand: { x: 682, y: 670 }, rightHand: ['head', -12, 10] }), fx: [{ type: 'tear', x: 622, y: 512 }, { type: 'sparkle', x: 640, y: 455 }, { type: 'sparkle', x: 660, y: 440, s: 0.8 }] }),
      K('reach', '主角弯腰伸手', 0.3, build({ ground: true, x: 520, yaw: 90, lean: 30, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: { x: 572, y: 528 } }), { props: { tears: true }, friend: build({ x: 635, y: 658, yaw: -90, lean: 8, face: { mood: 0, eyes: 'squint', mouth: 'open' } }, { rightFoot: { x: 548, y: 669 }, leftFoot: { x: 492, y: 669 }, leftHand: { x: 682, y: 670 }, rightHand: { x: 580, y: 545 } }), fx: [{ type: 'tear', x: 622, y: 512 }] }),
      K('pull', '两手相握，主角后仰用力拉', 0.62, build({ ground: true, x: 480, yaw: 90, lean: -15, A: { left: [-40, -30], right: [60, 70, 'fist'] }, G: { left: [-12, -4], right: [16, 6] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } }, { rightHand: { x: 534, y: 432 } }), { props: {}, friend: build({ x: 640, y: 596, yaw: -90, lean: -10, A: { left: [30, 20], right: [-60, -70, 'fist'] }, G: { left: [-75, 10], right: [-70, 15] }, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: 540, y: 436 }, leftFoot: { x: 614, y: 669 }, rightFoot: { x: 632, y: 669 } }), fx: [{ type: 'sweat', x: 430, y: 300 }] }),
      K('stood', '朋友站起，两人都笑', 0.9, build({ ground: true, x: 500, yaw: 30, face: SMILE, A: { left: [-14, -20], right: [14, 20] } }), { props: {}, friend: pose({ ground: true, x: 640, yaw: -20, face: SMILE, A: { left: [-14, -20], right: [14, 20] } }) })
    ]),
    clean: verb({ x: 300, y: 240, w: 600, h: 460 }, 0, 2, [
      K('ready-broom', '握扫帚面对脏地面', 0, build({ ground: true, x: 450, yaw: 60, lean: 6, face: WORRY }, broom(505, 419, 14)), { props: { broom: { x: 505, y: 419, a: 14 }, dirt: [{ x: 600, y: 660 }, { x: 640, y: 668 }] } }),
      K('back-swing', '扫帚后摆', 0.3, build({ ground: true, x: 450, yaw: 60, lean: 4, face: SMILE }, broom(496, 430, -22)), { props: { broom: { x: 496, y: 430, a: -22 }, dirt: [{ x: 600, y: 660 }, { x: 640, y: 668 }] } }),
      K('sweep', '扫灰尘成堆，地面闪亮', 0.62, build({ ground: true, x: 450, yaw: 60, lean: 12, face: { mood: 1, eyes: 'open', mouth: 'open' } }, broom(480, 444, 30)), { props: { broom: { x: 480, y: 444, a: 30 }, dirt: [{ x: 640, y: 662 }], sheen: true }, fx: [{ type: 'dust', x: 660, y: 660 }] })
    ]),
    cut: verb({ x: 260, y: 240, w: 600, h: 440 }, 0, 2, [
      K('paper-scissors', '一手伸出拿纸，一手拿剪刀', 0, build({ ground: true, x: 470, yaw: 60, lean: 10, face: WORRY }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 540, y: 470 } }), { props: { paper: 'whole', scissors: 'closed' } }),
      K('open-blades', '剪刀张开对准纸边', 0.3, build({ ground: true, x: 470, yaw: 60, lean: 10, face: SMILE }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 545, y: 435 } }), { props: { paper: 'whole', scissors: 'open' } }),
      K('cutting', '剪刀合到一半，纸被剪开', 0.62, build({ ground: true, x: 470, yaw: 60, lean: 10, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 590, y: 435 } }), { props: { paper: 'cut', scissors: 'half' } }),
      K('piece-falls', '剪下的纸片落下，手里留着另一半', 0.9, build({ ground: true, x: 470, yaw: 60, lean: 10, face: SMILE }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 600, y: 435 } }), { props: { paper: 'falling', scissors: 'closed' } })
    ]),
    dig: verb({ x: 300, y: 240, w: 620, h: 460 }, 0, 1, [
      K('shovel-up', '竖握铁锹', 0, build({ ground: true, x: 430, yaw: 90, face: WORRY }, { rightHand: { x: 470, y: 436 }, leftHand: { x: 470, y: 506 } }), { props: { shovel: { top: { x: 470, y: 436 }, a: 0 }, soil: { mound: true, hole: 0 } } }),
      K('foot-press', '一脚踩在锹面上，把锹压进土里', 0.3, build({ ground: true, x: 455, yaw: 90, lean: 25, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { rightHand: { x: 500, y: 430 }, leftHand: { x: 515, y: 499 }, rightFoot: { x: 542, y: 620 } }), { props: { shovel: { top: { x: 500, y: 430 }, a: 12 }, soil: { mound: true, hole: 0.4 } } }),
      K('lift-soil', '撬起一锹土', 0.62, build({ ground: true, x: 430, yaw: 90, lean: 4, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: 470, y: 400 }, leftHand: { x: 490, y: 452 } }), { props: { shovel: { top: { x: 470, y: 400 }, a: 28 }, soil: { mound: false, hole: 1, load: true } } }),
      K('toss', '把土甩到侧后方', 0.9, build({ ground: true, x: 430, yaw: 90, lean: -6, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: 470, y: 380 }, leftHand: { x: 420, y: 430 } }), { props: { shovel: { top: { x: 470, y: 380 }, a: -55 }, soil: { mound: false, hole: 1, fall: true } }, fx: [{ type: 'dust', x: 240, y: 470 }] })
    ]),
    ride: verb({ x: 280, y: 270, w: 420, h: 420 }, 0, 2, [
      K('beside-bike', '站在车旁扶车把', 0, build({ ground: true, x: 512, yaw: 90, lean: 10, face: WORRY }, { leftHand: { x: BIKE.grip.x, y: BIKE.grip.y }, rightHand: { x: BIKE.grip.x - 6, y: BIKE.grip.y + 2 } }), { props: { bikeFront: true, crank: 0 } }),
      K('mount', '坐上车座，一脚踩踏板，一脚撑地', 0.3, build({ x: BIKE.seat.x, y: BIKE.seat.y - 18, yaw: 90, lean: 18, G: { left: [60, -20], right: [40, -10] }, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { leftHand: { x: BIKE.grip.x, y: BIKE.grip.y }, rightHand: { x: BIKE.grip.x - 6, y: BIKE.grip.y + 2 }, leftFoot: pedal(-45, 1), rightFoot: { x: 498, y: 669 } }), { props: { crank: -45 } }),
      K('pedal', '坐在车座上骑行，一脚踩下', 0.62, build({ x: BIKE.seat.x, y: BIKE.seat.y - 18, yaw: 90, lean: 25, G: { left: [40, -20], right: [40, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } }, { leftHand: { x: BIKE.grip.x, y: BIKE.grip.y }, rightHand: { x: BIKE.grip.x - 6, y: BIKE.grip.y + 2 }, leftFoot: pedal(60, 1), rightFoot: pedal(60, -1) }), { props: { crank: 60 }, fx: [{ type: 'speed', x: 320, y: 560 }, { type: 'speed', x: 306, y: 604, s: 0.8 }] }),
      K('other-pedal', '换另一脚踩下', 0.9, build({ x: BIKE.seat.x, y: BIKE.seat.y - 18, yaw: 90, lean: 25, G: { left: [40, -20], right: [40, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } }, { leftHand: { x: BIKE.grip.x, y: BIKE.grip.y }, rightHand: { x: BIKE.grip.x - 6, y: BIKE.grip.y + 2 }, leftFoot: pedal(240, 1), rightFoot: pedal(240, -1) }), { props: { crank: 240, spin: 45 }, fx: [{ type: 'speed', x: 320, y: 560 }, { type: 'speed', x: 306, y: 604, s: 0.8 }] })
    ]),
    thank: verb({ x: 300, y: 230, w: 620, h: 460 }, 0, 2, [
      K('face-friend', '面向朋友站立', 0, pose({ ground: true, x: 430, yaw: 45, face: WORRY }), { friend: pose({ ground: true, x: 690, yaw: -45, face: SMILE }) }),
      K('clasp', '双手在胸前合十', 0.3, build({ ground: true, x: 430, yaw: 45, face: SMILE }, { rightHand: { x: 452, y: 432, weight: 1 }, leftHand: { x: 440, y: 434 } }), { friend: pose({ ground: true, x: 690, yaw: -45, face: SMILE }) }),
      K('bow', '合十鞠躬，心形飘向朋友', 0.62, build({ ground: true, x: 430, yaw: 45, lean: 28, head: { tilt: 10 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 470, y: 460 }, leftHand: { x: 458, y: 466 } }), { friend: pose({ ground: true, x: 690, yaw: -45, face: SMILE }), fx: [{ type: 'heart', x: 580, y: 330 }, { type: 'heart', x: 620, y: 290, s: 0.8 }] }),
      K('hand-on-chest', '起身，手放胸口微笑', 0.9, pose({ ground: true, x: 430, yaw: 45, A: { left: [-14, -22], right: [14, 22] }, face: SMILE }), { friend: pose({ ground: true, x: 690, yaw: -45, face: SMILE }) })
    ]),
    kick: verb({ x: 300, y: 200, w: 620, h: 500 }, 0, 2, [
      K('ready-kick', '站在球后', 0, pose({ ground: true, x: 460, yaw: 90, A: { left: [-30, -40], right: [30, 40] }, face: WORRY }), { props: { ball: { x: 560, y: 650 } } }),
      K('wind-up', '踢球腿后摆，手臂张开', 0.3, pose({ ground: true, x: 460, yaw: 90, A: { left: [70, 80], right: [-70, -70] }, G: { left: [0, 0], right: [-40, -60] }, face: SMILE }), { props: { ball: { x: 560, y: 650 } } }),
      K('contact', '脚背触球，冲击星', 0.62, build({ x: 460, y: 500, yaw: 90, lean: -6, A: { left: [60, 70], right: [-80, -80] }, G: { left: [-2, 0] }, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightFoot: { x: 548, y: 646 }, leftFoot: { x: 455, y: 676 } }), { props: { ball: { x: 560, y: 650 } }, fx: [{ type: 'impact', x: 540, y: 620 }] }),
      K('follow', '腿随势上扬，球飞出', 0.9, pose({ x: 458, y: 500, yaw: 90, lean: -10, A: { left: [60, 70], right: [-40, -60] }, G: { left: [-2, 0], right: [110, 110] }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { ball: { x: 740, y: 500, flying: true } }, fx: [{ type: 'speed', x: 650, y: 500 }, { type: 'speed', x: 640, y: 530, s: 0.8 }] })
    ]),
    welcome: verb({ x: 180, y: 210, w: 660, h: 470 }, 0, 2, [
      K('at-door', '站在门口，客人走近', 0, pose({ ground: true, x: 690, yaw: -90, A: { left: [-14, -22], right: [14, 22] }, face: WORRY }), { props: { door: 1, balloon: true }, friend: pose({ ground: true, x: 240, yaw: 90, A: { left: [8, 4, 'fist'], right: [-10, -16] }, face: SMILE }) }),
      K('step-open', '迈步向前，手臂张开', 0.3, pose({ ground: true, x: 665, yaw: -90, A: { left: [-105, -118, 'palm'], right: [55, 70, 'palm'] }, face: SMILE }), { props: { door: 1, balloon: true }, friend: pose({ ground: true, x: 275, yaw: 90, A: { left: [8, 4, 'fist'], right: [-10, -16] }, face: SMILE }) }),
      K('come-in', '一臂向屋内请进，一臂迎接，略微鞠躬', 0.62, build({ ground: true, x: 690, yaw: -90, lean: -12, face: { mood: 1, eyes: 'open', mouth: 'open' }, A: { left: [-118, -132, 'palm'], right: [70, 80, 'palm'] } }, { rightHand: { x: 760, y: 456 } }), { props: { door: 1, balloon: true }, friend: pose({ ground: true, x: 305, yaw: 90, A: { left: [8, 4, 'fist'], right: [150, 170] }, face: SMILE }), fx: [{ type: 'sparkle', x: 775, y: 330 }, { type: 'curve', x: 615, y: 420, a: 0, s: 0.8 }] })
    ]),
    open: verb({ x: 380, y: 200, w: 520, h: 480 }, 0, 2, [
      K('hand-handle', '站在关着的门前，手握门把', 0, build({ ground: true, x: 780, yaw: -90, face: WORRY }, { rightHand: { x: DOOR.free - 12, y: DOOR.middle } }), { props: { door: 0 } }),
      K('twist', '转动把手，扭动线', 0.3, build({ ground: true, x: 780, yaw: -90, face: SMILE }, { rightHand: { x: DOOR.free - 12, y: DOOR.middle } }), { props: { door: 0, twist: true } }),
      K('pull-open', '拉门，门板绕铰链转开，屋内射出光芒', 0.62, build({ ground: true, x: 780, yaw: -90, lean: -8, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: doorPanel(0.6).knob, y: DOOR.middle } }), { props: { door: 0.6 }, fx: [{ type: 'rays', x: 690, y: 420 }] })
    ]),
    close: verb({ x: 380, y: 200, w: 520, h: 480 }, 0, 1, [
      K('cold', '门大开，风吹进树叶，觉得冷', 0, pose({ ground: true, x: 790, yaw: -90, A: { left: [30, 40], right: [-30, -40] }, face: WORRY }), { props: { door: 1, wind: true } }),
      K('push-shut', '推门，门板转向闭合', 0.3, build({ ground: true, x: 790, yaw: -90, face: SMILE }, { rightHand: { x: 690, y: 470 } }), { props: { door: 0.5 }, fx: [{ type: 'arc', x: 660, y: 420, a: 0, s: 0.9 }] }),
      K('shut-clap', '门关上，拍拍手', 0.62, build({ ground: true, x: 790, yaw: -90, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 770, y: 440 }, leftHand: { x: 776, y: 446 } }), { props: { door: 0 }, fx: [{ type: 'impact', x: 740, y: 440, s: 0.7 }] })
    ]),
    roll: verb({ x: 320, y: 170, w: 640, h: 510 }, 0, 2, [
      K('mat-edge', '站在垫子边', 0, pose({ ground: 640, x: 535, yaw: 90, face: WORRY }), { props: { mat: true } }),
      K('crouch-hands', '深蹲，双手撑垫，下巴收', 0.22, build({ x: 525, y: 580, yaw: 90, lean: 60, G: { left: [80, -59], right: [82, -57] }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 635, y: 640 }, leftHand: { x: 630, y: 640 } }), { props: { mat: true } }),
      K('tuck-roll', '团身倒转，翻滚，旋转箭头', 0.45, build({ x: 600, y: 500, yaw: 90, rotation: 150, G: { left: [75, -37], right: [72, -35] }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 690, y: 520 }, leftHand: { x: 686, y: 526 } }), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] }),
      K('roll-through', '翻滚过半，继续向前旋转', 0.68, pose({ x: 655, y: 540, yaw: 90, rotation: 270, A: { left: [75, 110], right: [70, 105] }, G: { left: [85, -35], right: [80, -35] }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { mat: true }, fx: [{ type: 'speed', x: 560, y: 560, a: 15 }] }),
      K('back-up', '滚回蹲姿，手臂前伸', 0.90, build({ x: 700, y: 580, yaw: 90, rotation: 360, lean: 50, G: { left: [80, -59], right: [82, -57] }, face: SMILE }, { rightHand: { x: 790, y: 590 }, leftHand: { x: 786, y: 596 } }), { props: { mat: true } })
    ]),
    hug: verb({ x: 280, y: 200, w: 560, h: 460 }, 0, 2, [
      K('face-each', '面向朋友', 0, pose({ ground: true, x: 440, yaw: 70, face: WORRY }), { friend: pose({ ground: true, x: 600, yaw: -70, face: WORRY }) }),
      K('arms-open', '张开双臂，朝向对方', 0.3, pose({ ground: true, x: 380, yaw: 30, A: { left: [-120, -128], right: [120, 128] }, face: SMILE }), { friend: pose({ ground: true, x: 700, yaw: -30, A: { left: [-120, -128], right: [120, 128] }, face: SMILE }) }),
      K('embrace', '相拥，双臂环抱对方后背，心形', 0.62, build({ ground: true, x: 478, yaw: 70, lean: 10, layer: { rightArm: 'under' }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { leftHand: { x: 612, y: 420 }, rightHand: { x: 606, y: 462 } }), { friend: build({ ground: true, x: 590, yaw: -70, lean: -10, layer: { rightArm: 'over' }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 456, y: 424 }, leftHand: { x: 460, y: 466 } }), fx: [{ type: 'heart', x: 600, y: 280 }, { type: 'heart', x: 636, y: 250, s: 0.8 }] })
    ]),
    kiss: verb({ x: 360, y: 200, w: 580, h: 460 }, 0, 2, [
      K('hold-bear', '双手拿着泰迪熊，熊在胸前', 0, build({ ground: true, x: 440, yaw: 45, face: WORRY }, { rightHand: { x: 480, y: 462 }, leftHand: { x: 466, y: 470 } }), { props: { bear: { x: 500, y: 455 } } }),
      K('raise-bear', '举到脸旁，嘟嘴', 0.3, build({ ground: true, x: 440, yaw: 45, lean: 6, face: { mood: 1, eyes: 'closed', mouth: 'pucker' } }, { rightHand: { x: 520, y: 390 }, leftHand: { x: 500, y: 382 } }), { props: { bear: { x: 545, y: 385 } } }),
      K('kiss-cheek', '嘟嘴亲在熊的脸颊上，心形', 0.62, build({ ground: true, x: 420, yaw: 90, lean: 6, head: { tilt: 10 }, face: { mood: 1, eyes: 'closed', mouth: 'pucker' } }, { leftHand: { x: 470, y: 396 }, rightHand: { x: 508, y: 404 } }), { props: { bear: { x: 500, y: 354, blush: true } }, fx: [{ type: 'heart', x: 545, y: 270 }, { type: 'heart', x: 580, y: 238, s: 0.8 }] })
    ]),
    swim: verb({ x: 240, y: 180, w: 700, h: 480 }, 0, 3, [
      K('pool-edge', '戴泳镜站在池边', 0, pose({ ground: true, x: 410, yaw: 90, face: WORRY }), { props: { pool: true, goggles: true } }),
      K('enter-back', '向后跃入水中', 0.22, rig.pose({ x: 545, y: 515, yaw: -90, rotation: 40, arms: { left: rig.arm(-135, -15), right: rig.arm(-125, -20) }, legs: { left: rig.leg(18, -22), right: rig.leg(-12, -28) }, face: { mood: 1, eyes: 'wide', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 550, y: 606 }] }),
      K('back-glide', '仰泳：右臂高举出水，左臂划水，打水花', 0.45, rig.pose({ x: 665, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(-60, -25), right: rig.arm(100, 8) }, legs: { left: rig.leg(12, -8), right: rig.leg(-10, -4) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 540, y: 602 }, { type: 'splash', x: 515, y: 604, s: 0.7 }] }),
      K('back-stroke-2', '换左臂高举，右臂划水', 0.68, rig.pose({ x: 695, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(100, 8), right: rig.arm(-60, -25) }, legs: { left: rig.leg(-10, -4), right: rig.leg(12, -8) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 550, y: 602 }, { type: 'splash', x: 522, y: 604, s: 0.7 }] }),
      K('back-stroke-3', '右臂再次高举，开心微笑', 0.90, rig.pose({ x: 725, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(-60, -25), right: rig.arm(100, 8) }, legs: { left: rig.leg(14, -8), right: rig.leg(-12, -4) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 555, y: 602 }, { type: 'splash', x: 528, y: 604, s: 0.75 }] })
    ]),
    lose: verb({ x: 300, y: 200, w: 640, h: 480 }, 0, 2, [
      K('key-look', '拿着钥匙看着它', 0, pose({ ground: true, x: 400, yaw: 90, A: { left: [4, 4], right: [60, 80] }, face: WORRY }), { props: { backpack: true, key: 'hand' } }),
      K('whistle-walk', '开心边走边吹口哨，钥匙滑出', 0.3, pose({ ground: true, x: 430, yaw: 90, lean: 2, A: { left: [30, 40], right: [-30, -30] }, G: { left: [-14, -4], right: [18, 6] }, face: { mood: 1, eyes: 'closed', mouth: 'o' } }), { props: { backpack: true, key: 'slipping' }, fx: [{ type: 'note', x: 480, y: 290 }] }),
      K('key-on-ground', '钥匙落在身后，旁边有问号，继续走', 0.62, pose({ ground: true, x: 470, yaw: 90, lean: 2, A: { left: [30, 40], right: [-30, -30] }, G: { left: [28, 6], right: [-40, -60] }, face: { mood: 1, eyes: 'open', mouth: 'o' } }), { props: { backpack: true, key: 'ground' }, fx: [{ type: 'question', x: 320, y: 580 }] }),
      K('look-back', '回头发现手里和包都空了，尴尬笑', 0.9, pose({ ground: true, x: 470, yaw: 90, head: { yaw: -80 }, A: { left: [-40, -60, 'palm'], right: [40, 60, 'palm'] }, face: { mood: 1, eyes: 'wide', mouth: 'auto' } }), { props: { backpack: true, key: 'ground' }, fx: [{ type: 'question', x: 440, y: 230 }] })
    ]),
    start: verb({ x: 340, y: 200, w: 830, h: 460 }, 0, 2, [
      K('hover', '手指悬在按钮上方犹豫', 0, build({ ground: true, x: 490, yaw: 45, face: WORRY }, { rightHand: { x: 606, y: 462 } }), { props: { panel: true, button: 'up', car: 'parked', carX: 720 } }),
      K('press', '食指按下按钮，按钮下沉发光', 0.22, build({ ground: true, x: 490, yaw: 45, face: SMILE }, { rightHand: { x: 610, y: 500 } }), { props: { panel: true, button: 'down', car: 'parked', carX: 720 }, fx: [{ type: 'sparkle', x: 650, y: 470 }, { type: 'sparkle', x: 580, y: 470, s: 0.8 }] }),
      K('car-go', '玩具车启动，排气烟团，主角举拳', 0.45, build({ ground: true, x: 490, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'open' }, A: { right: [0, 0, 'fist'] } }, { rightHand: { x: 585, y: 280 } }), { props: { panel: true, button: 'up', car: 'driving', carX: 820 }, fx: [{ type: 'smoke', x: 740, y: 600 }, { type: 'smoke', x: 730, y: 590, s: 0.7 }, { type: 'speed', x: 750, y: 655 }] }),
      K('car-zoom', '小车加速向右冲，主角兴奋前倾', 0.68, build({ ground: true, x: 490, yaw: 45, lean: 6, face: { mood: 1, eyes: 'open', mouth: 'open' }, A: { right: [0, 0, 'fist'] } }, { rightHand: ['head', 90, -78] }), { props: { panel: true, button: 'up', car: 'driving', carX: 960 }, fx: [{ type: 'smoke', x: 840, y: 615 }, { type: 'smoke', x: 800, y: 605, s: 0.7 }, { type: 'speed', x: 840, y: 650 }] }),
      K('car-far', '小车远远冲出去，主角举拳欢呼目送', 0.90, build({ ground: true, x: 490, yaw: 45, lean: 8, head: { yaw: 20 }, face: { mood: 1, eyes: 'open', mouth: 'open' }, A: { right: [0, 0, 'fist'] } }, { rightHand: ['head', 100, -86] }), { props: { panel: true, button: 'up', car: 'driving', carX: 1110 }, fx: [{ type: 'smoke', x: 960, y: 615 }, { type: 'smoke', x: 910, y: 600, s: 0.7 }, { type: 'speed', x: 980, y: 648 }, { type: 'speed', x: 940, y: 625, s: 0.8 }] })
    ])
  };

  const copyLoopKey = (key, id, t, ease = 'linear', props = null) => ({
    ...key,
    id,
    t,
    ease,
    pose: {
      ...key.pose,
      head: { ...key.pose.head },
      face: { ...key.pose.face, mood: 1 },
      layer: { ...key.pose.layer },
      targets: { ...key.pose.targets },
      arms: { left: { ...key.pose.arms.left }, right: { ...key.pose.arms.right } },
      legs: { left: { ...key.pose.legs.left }, right: { ...key.pose.legs.right } }
    },
    props: { ...(key.props || {}), ...(props || {}) },
    fx: (key.fx || []).map(f => ({ ...f }))
  });
  const loopCycle = entries => entries.map(([key, id, props], i, list) => copyLoopKey(key, id, i / (list.length - 1), 'linear', props));
  const baseKeys = id => KEYFRAMES[id].keys;
  const rollTuck = r => pose({
    x: 630, y: 540, yaw: 90, rotation: r,
    A: { left: [75 + r, 110 + r], right: [70 + r, 105 + r] },
    G: { left: [85 + r, -35 + r], right: [80 + r, -35 + r] },
    face: { mood: 1, eyes: 'closed', mouth: 'auto' }
  });
  const rideCrank = deg => build(
    { x: BIKE.seat.x, y: BIKE.seat.y - 18, yaw: 90, lean: 25, G: { left: [40, -20], right: [40, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'open' } },
    { leftHand: { x: BIKE.grip.x, y: BIKE.grip.y }, rightHand: { x: BIKE.grip.x - 6, y: BIKE.grip.y + 2 }, leftFoot: pedal(deg, 1), rightFoot: pedal(deg, -1) }
  );
  const rideFx = [{ type: 'speed', x: 320, y: 560 }, { type: 'speed', x: 306, y: 604, s: 0.8 }];
  Object.assign(KEYFRAMES, {
    'look-loop': loopVerb('look', { x: 260, y: 90, w: 680, h: 520 }, 0, 2, timed([
      K('visor-center', '手掌搭眉，踮脚远望', 0, build({ ground: 664, x: 400, yaw: 45, lean: 6, head: { yaw: 30 }, A: { left: [-12, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 16, -14] }), { props: { tree: true, bird: 'sit', sight: true } }),
      K('scan-right', '落脚向右侧扫视', 0, build({ ground: true, x: 400, yaw: 45, lean: 10, head: { yaw: 42 }, A: { left: [-16, -24] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 18, -14] }), { props: { tree: true, bird: 'sit', sight: true } }),
      K('tiptoe-far', '再次踮脚极力远望', 0, build({ ground: 664, x: 400, yaw: 45, lean: 7, head: { yaw: 32 }, A: { left: [-12, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 16, -14] }), { props: { tree: true, bird: 'sit', sight: true } }),
      K('scan-left', '回落并转向左侧扫视', 0, build({ ground: true, x: 400, yaw: 45, lean: 2, head: { yaw: 18 }, A: { left: [-10, -18] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 18, -14] }), { props: { tree: true, bird: 'sit', sight: true } }),
      K('visor-return', '回到中央继续远望', 0, build({ ground: 664, x: 400, yaw: 45, lean: 6, head: { yaw: 30 }, A: { left: [-12, -20] }, face: { mood: 1, eyes: 'squint', mouth: 'auto' } }, { rightHand: ['head', 16, -14] }), { props: { tree: true, bird: 'sit', sight: true } })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'watch-loop': loopVerb('watch', { x: 330, y: 250, w: 600, h: 420 }, 0, 1, loopCycle([
      [baseKeys('watch')[2], 'settle-back'],
      [baseKeys('watch')[3], 'lean-in-tv'],
      [baseKeys('watch')[2], 'settle-back-return']
    ])),
    'listen-loop': loopVerb('listen', { x: 320, y: 230, w: 580, h: 440 }, 0, 2, timed([
      K('cup-ear-center', '罩住耳朵听收音机', 0, build({ ground: true, x: 460, yaw: 15, head: { tilt: 14 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-14, -22], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 620, y: 442, a: -10, s: 0.8 }, { type: 'note', x: 572, y: 396, a: 14, s: 0.75 }] }),
      K('sway-right-note', '身体随音符向右摇摆', 0, build({ ground: true, x: 460, yaw: 15, lean: 5, head: { tilt: 21 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-22, -34], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 610, y: 432, a: 12, s: 0.82 }, { type: 'note', x: 562, y: 382, a: -10, s: 0.75 }] }),
      K('cup-ear-mid', '回正中，头轻轻点拍', 0, build({ ground: true, x: 460, yaw: 15, head: { tilt: 14 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-14, -22], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 620, y: 442, a: -10, s: 0.8 }, { type: 'note', x: 572, y: 396, a: 14, s: 0.75 }] }),
      K('sway-left-note', '身体随音符向左摇摆', 0, build({ ground: true, x: 460, yaw: 15, lean: -5, head: { tilt: 8 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-8, -16], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 626, y: 438, a: -14, s: 0.8 }, { type: 'note', x: 578, y: 390, a: 10, s: 0.75 }] }),
      K('cup-ear-return', '回到罩耳倾听姿势', 0, build({ ground: true, x: 460, yaw: 15, head: { tilt: 14 }, face: { mood: 1, eyes: 'closed', mouth: 'auto' }, A: { left: [-14, -22], right: [120, -100, 'cup'] } }, { rightHand: ['head', 27, 2] }), { props: { radio: 'on', table: true, arcs: true }, fx: [{ type: 'note', x: 620, y: 442, a: -10, s: 0.8 }, { type: 'note', x: 572, y: 396, a: 14, s: 0.75 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'sing-loop': loopVerb('sing', { x: 300, y: 90, w: 620, h: 500 }, 0, 2, timed([
      K('belt-center', '麦克风近嘴，放声歌唱', 0, build({ ground: true, x: 420, yaw: 45, lean: -6, head: { tilt: -10, yaw: 20 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-110, -112] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 640, y: 300 }, { type: 'note', x: 690, y: 240, a: 15 }] }),
      K('sway-right-sing', '向右摇摆继续唱', 0, build({ ground: true, x: 420, yaw: 45, lean: 7, head: { tilt: 10, yaw: 10 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-150, -160] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 650, y: 280, a: 10 }, { type: 'note', x: 710, y: 220, a: -10, s: 0.8 }] }),
      K('belt-high', '仰头高歌，音符飞出', 0, build({ ground: true, x: 420, yaw: 45, lean: -8, head: { tilt: -14, yaw: 20 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-100, -100] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 640, y: 300 }, { type: 'note', x: 690, y: 240, a: 15 }, { type: 'note', x: 730, y: 320, a: -10 }] }),
      K('sway-left-sing', '向左摇摆继续唱', 0, build({ ground: true, x: 420, yaw: 45, lean: -12, head: { tilt: 8, yaw: 12 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-150, -160] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 650, y: 280, a: 10 }, { type: 'note', x: 710, y: 220, a: -10, s: 0.8 }] }),
      K('belt-return', '回到中央放声歌唱', 0, build({ ground: true, x: 420, yaw: 45, lean: -6, head: { tilt: -10, yaw: 20 }, face: { mood: 1, eyes: 'closed', mouth: 'open' }, A: { left: [-110, -112] } }, { rightHand: ['head', 30, 14] }), { props: { mic: 'mouth' }, fx: [{ type: 'note', x: 640, y: 300 }, { type: 'note', x: 690, y: 240, a: 15 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'play-loop': loopVerb('play', { x: 470, y: 180, w: 420, h: 420 }, 0, 2, loopCycle([
      [baseKeys('play')[2], 'back-high'],
      [baseKeys('play')[1], 'swing-center-back'],
      [baseKeys('play')[3], 'front-high'],
      [baseKeys('play')[1], 'swing-center-forward'],
      [baseKeys('play')[2], 'back-high-return']
    ])),
    'draw-loop': loopVerb('draw', { x: 300, y: 130, w: 600, h: 460 }, 0, 1, loopCycle([
      [baseKeys('draw')[1], 'stroke-left', { canvas: 2 }],
      [baseKeys('draw')[2], 'stroke-right', { canvas: 2 }],
      [baseKeys('draw')[1], 'stroke-left-return', { canvas: 2 }]
    ])),
    'eat-loop': loopVerb('eat', { x: 280, y: 180, w: 540, h: 420 }, 0, 2, timed([
      K('burger-low', '双手拿着汉堡稍放低', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'chew' } }, { rightHand: { x: 462, y: 392 }, leftHand: { x: 440, y: 398 } }), { props: { burger: 'bite' } }),
      K('burger-to-mouth', '把汉堡举向嘴边', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'open' } }, { rightHand: { x: 468, y: 384 }, leftHand: { x: 446, y: 390 } }), { props: { burger: 'bite' } }),
      K('burger-bite', '咬下一口，碎屑掉落', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'open' } }, { rightHand: { x: 466, y: 350 }, leftHand: { x: 444, y: 356 } }), { props: { burger: 'bite' }, fx: [{ type: 'crumb', x: 520, y: 360 }, { type: 'crumb', x: 530, y: 344 }, { type: 'crumb', x: 512, y: 384 }] }),
      K('burger-chew', '鼓腮咀嚼', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'chew' } }, { rightHand: { x: 462, y: 354 }, leftHand: { x: 440, y: 360 } }), { props: { burger: 'bite' } }),
      K('burger-low-return', '咽下后稍稍放低汉堡', 0, build({ ground: true, x: 420, yaw: 45, face: { mood: 1, eyes: 'open', mouth: 'chew' } }, { rightHand: { x: 462, y: 392 }, leftHand: { x: 440, y: 398 } }), { props: { burger: 'bite' } })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'drink-loop': loopVerb('drink', { x: 300, y: 130, w: 520, h: 460 }, 0, 2, loopCycle([
      [baseKeys('drink')[3], 'cup-low', { cup: { tilt: 0, level: 0.7 }, stream: false }],
      [baseKeys('drink')[1], 'cup-lips', { cup: { tilt: -16, level: 0.7 }, stream: false }],
      [baseKeys('drink')[2], 'sip-tilt', { cup: { tilt: -58, level: 0.7 }, stream: true }],
      [baseKeys('drink')[1], 'cup-lips-return', { cup: { tilt: -16, level: 0.7 }, stream: false }],
      [baseKeys('drink')[3], 'cup-low-return', { cup: { tilt: 0, level: 0.7 }, stream: false }]
    ])),
    'sleep-loop': loopVerb('sleep', { x: 180, y: 230, w: 620, h: 360 }, 0, 1, timed([
      K('breathe-in', '侧卧吸气', 0, rig.pose({ x: 420, y: 538, rotation: -90, arms: { left: rig.arm(40, -70), right: rig.arm(10, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] }),
      K('breathe-top', '胸口和头随吸气轻抬', 0, rig.pose({ x: 420, y: 537, rotation: -90, lean: -2, torso: 1.015, arms: { left: rig.arm(42, -70), right: rig.arm(12, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] }),
      K('breathe-mid', '缓缓呼气', 0, rig.pose({ x: 420, y: 538, rotation: -90, arms: { left: rig.arm(40, -70), right: rig.arm(10, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] }),
      K('breathe-low', '呼气放松下沉', 0, rig.pose({ x: 420, y: 539, rotation: -90, lean: 1, torso: 0.995, arms: { left: rig.arm(38, -70), right: rig.arm(8, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] }),
      K('breathe-return', '回到睡姿起点', 0, rig.pose({ x: 420, y: 538, rotation: -90, arms: { left: rig.arm(40, -70), right: rig.arm(10, 0) }, legs: { left: rig.leg(8, -12), right: rig.leg(4, -6) }, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }), { props: { bed: true, blanket: 'over', moon: true }, fx: [{ type: 'zzz', x: 260, y: 380 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'wash-loop': loopVerb('wash', { x: 380, y: 230, w: 540, h: 400 }, 0, 2, timed([
      K('scrub-center', '双手在水流下搓洗', 0, build({ ground: true, x: 520, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 604, y: 498 }, leftHand: { x: 580, y: 500 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 600, y: 470 }, { type: 'bubble', x: 620, y: 455, s: 0.7 }] }),
      K('scrub-right', '双手向右来回搓洗', 0, build({ ground: true, x: 520, yaw: 45, lean: 3, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 616, y: 492 }, leftHand: { x: 592, y: 494 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 610, y: 466 }, { type: 'bubble', x: 626, y: 450, s: 0.7 }] }),
      K('scrub-center-again', '回到水流正中', 0, build({ ground: true, x: 520, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 604, y: 498 }, leftHand: { x: 580, y: 500 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 600, y: 470 }, { type: 'bubble', x: 620, y: 455, s: 0.7 }] }),
      K('scrub-left', '双手向左来回搓洗', 0, build({ ground: true, x: 520, yaw: 45, lean: -3, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 592, y: 504 }, leftHand: { x: 568, y: 506 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 590, y: 474 }, { type: 'bubble', x: 610, y: 458, s: 0.7 }] }),
      K('scrub-return', '回到水流正中继续搓洗', 0, build({ ground: true, x: 520, yaw: 45, face: { mood: 1, eyes: 'closed', mouth: 'auto' } }, { rightHand: { x: 604, y: 498 }, leftHand: { x: 580, y: 500 } }), { props: { sink: true, faucet: true, water: 'stream', foam: true }, fx: [{ type: 'bubble', x: 600, y: 470 }, { type: 'bubble', x: 620, y: 455, s: 0.7 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'walk-loop': loopVerb('walk', { x: 170, y: 260, w: 560, h: 440 }, 0, 2, timed([
      K('right-contact', '右脚着地，左臂前摆', 0, pose({ x: 480, y: 504, yaw: 90, lean: 3, A: { left: [30, 55], right: [-25, -5] }, G: { left: [-28, -10, 1, 0.95], right: [25, 12, 1, 0.95] }, face: SMILE })),
      K('right-passing', '右腿支撑，左膝抬起', 0, pose({ x: 480, y: 496, yaw: 90, lean: 3, A: { left: [4, 16], right: [-4, 12] }, G: { left: [55, -50, 1, 0.95], right: [10, -15, 1, 0.95] }, face: SMILE })),
      K('left-contact', '左脚着地，右臂前摆', 0, pose({ x: 480, y: 504, yaw: 90, lean: 3, A: { left: [-25, -5], right: [30, 55] }, G: { left: [25, 12, 1, 0.95], right: [-28, -10, 1, 0.95] }, face: SMILE })),
      K('left-passing', '左腿支撑，右膝抬起', 0, pose({ x: 480, y: 496, yaw: 90, lean: 3, A: { left: [-4, 12], right: [4, 16] }, G: { left: [10, -15, 1, 0.95], right: [55, -50, 1, 0.95] }, face: SMILE })),
      K('right-contact-return', '右脚再次着地', 0, pose({ x: 480, y: 504, yaw: 90, lean: 3, A: { left: [30, 55], right: [-25, -5] }, G: { left: [-28, -10, 1, 0.95], right: [25, 12, 1, 0.95] }, face: SMILE }))
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'run-loop': loopVerb('run', { x: 260, y: 200, w: 620, h: 440 }, 0, 2, timed([
      K('right-plant', '右脚触地支撑', 0, pose({ x: 480, y: 500, yaw: 90, lean: 15, A: { left: [55, 135], right: [-55, -120] }, G: { left: [-30, -75], right: [25, 8] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 310, y: 440 }] }),
      K('right-push', '右脚蹬离，左膝高抬', 0, pose({ x: 480, y: 492, yaw: 90, lean: 15, A: { left: [20, 90], right: [-20, -80] }, G: { left: [55, -15], right: [-25, -35] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 370, y: 440 }, { type: 'dust', x: 470, y: 676, s: 0.8 }] }),
      K('flight-one', '双脚腾空，左膝前冲', 0, pose({ x: 480, y: 472, yaw: 90, lean: 15, A: { left: [-35, -105], right: [55, 140] }, G: { left: [65, -30], right: [-25, -90] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 430, y: 440 }] }),
      K('left-plant', '左脚触地支撑', 0, pose({ x: 480, y: 500, yaw: 90, lean: 15, A: { left: [-55, -120], right: [55, 135] }, G: { left: [25, 8], right: [-30, -75] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 310, y: 440 }] }),
      K('left-push', '左脚蹬离，右膝高抬', 0, pose({ x: 480, y: 492, yaw: 90, lean: 15, A: { left: [-20, -80], right: [20, 90] }, G: { left: [-25, -35], right: [55, -15] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 370, y: 440 }, { type: 'dust', x: 470, y: 676, s: 0.8 }] }),
      K('flight-two', '双脚腾空，右膝前冲', 0, pose({ x: 480, y: 472, yaw: 90, lean: 15, A: { left: [55, 140], right: [-35, -105] }, G: { left: [-25, -90], right: [65, -30] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 430, y: 440 }] }),
      K('right-plant-return', '右脚再次触地', 0, pose({ x: 480, y: 500, yaw: 90, lean: 15, A: { left: [55, 135], right: [-55, -120] }, G: { left: [-30, -75], right: [25, 8] }, face: RUN }), { props: { dust: true }, fx: [{ type: 'speed', x: 310, y: 440 }] })
    ], [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1], ['linear', 'linear', 'linear', 'linear', 'linear', 'linear'])),
    'jump-loop': loopVerb('jump', { x: 300, y: 130, w: 540, h: 500 }, 0, 2, [
      copyLoopKey(baseKeys('jump')[0], 'jump-crouch', 0, 'easeIn'),
      copyLoopKey(baseKeys('jump')[1], 'jump-push-off', 0.2, 'easeOut'),
      copyLoopKey(baseKeys('jump')[2], 'jump-apex', 0.45, 'easeIn'),
      copyLoopKey(baseKeys('jump')[3], 'jump-touchdown', 0.7, 'easeOut'),
      copyLoopKey(baseKeys('jump')[0], 'jump-crouch-return', 1, 'linear')
    ]),
    'fly-loop': loopVerb('fly', { x: 230, y: 110, w: 680, h: 520 }, 0, 2, timed([
      K('fly-level', '水平飞行', 0, rig.pose({ x: 480, y: 330, rotation: 88, arms: { left: rig.arm(170, 0), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-10, 0), right: rig.leg(10, 0) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 330 }, { type: 'speed', x: 350, y: 380, s: 0.8 }] }),
      K('fly-rise', '轻轻上浮，四肢微摆', 0, rig.pose({ x: 480, y: 314, rotation: 88, arms: { left: rig.arm(164, 4), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-14, 2), right: rig.leg(8, -2) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 314 }, { type: 'speed', x: 350, y: 364, s: 0.8 }] }),
      K('fly-level-mid', '回到平飞高度', 0, rig.pose({ x: 480, y: 330, rotation: 88, arms: { left: rig.arm(170, 0), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-10, 0), right: rig.leg(10, 0) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 330 }, { type: 'speed', x: 350, y: 380, s: 0.8 }] }),
      K('fly-dip', '轻轻下沉，四肢反向微摆', 0, rig.pose({ x: 480, y: 344, rotation: 88, arms: { left: rig.arm(176, -4), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-6, -2), right: rig.leg(12, 2) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 344 }, { type: 'speed', x: 350, y: 394, s: 0.8 }] }),
      K('fly-return', '回到平飞起点', 0, rig.pose({ x: 480, y: 330, rotation: 88, arms: { left: rig.arm(170, 0), right: rig.arm(175, 0, 'fist') }, legs: { left: rig.leg(-10, 0), right: rig.leg(10, 0) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { cape: 'flow', cloud: true }, fx: [{ type: 'speed', x: 330, y: 330 }, { type: 'speed', x: 350, y: 380, s: 0.8 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'clean-loop': loopVerb('clean', { x: 300, y: 240, w: 600, h: 460 }, 0, 2, timed([
      K('broom-back', '扫帚后摆', 0, build({ ground: true, x: 450, yaw: 60, lean: 4, face: SMILE }, broom(496, 430, -22)), { props: { broom: { x: 496, y: 430, a: -22 }, dirt: [{ x: 600, y: 660 }, { x: 640, y: 668 }] } }),
      K('broom-mid-forward', '扫帚向前扫', 0, build({ ground: true, x: 450, yaw: 60, lean: 8, face: SMILE }, broom(486, 437, 10)), { props: { broom: { x: 486, y: 437, a: 10 }, dirt: [{ x: 620, y: 662 }, { x: 640, y: 668 }] }, fx: [{ type: 'dust', x: 650, y: 660, s: 0.8 }] }),
      K('broom-front', '扫到前方', 0, build({ ground: true, x: 450, yaw: 60, lean: 12, face: { mood: 1, eyes: 'open', mouth: 'open' } }, broom(480, 444, 30)), { props: { broom: { x: 480, y: 444, a: 30 }, dirt: [{ x: 640, y: 662 }], sheen: true }, fx: [{ type: 'dust', x: 660, y: 660 }] }),
      K('broom-mid-back', '扫帚拉回', 0, build({ ground: true, x: 450, yaw: 60, lean: 8, face: SMILE }, broom(486, 437, 10)), { props: { broom: { x: 486, y: 437, a: 10 }, dirt: [{ x: 620, y: 662 }, { x: 640, y: 668 }] }, fx: [{ type: 'dust', x: 650, y: 660, s: 0.8 }] }),
      K('broom-back-return', '回到后摆起点', 0, build({ ground: true, x: 450, yaw: 60, lean: 4, face: SMILE }, broom(496, 430, -22)), { props: { broom: { x: 496, y: 430, a: -22 }, dirt: [{ x: 600, y: 660 }, { x: 640, y: 668 }] } })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'cut-loop': loopVerb('cut', { x: 260, y: 240, w: 600, h: 440 }, 0, 2, timed([
      K('snip-open-start', '剪刀张开起剪', 0, build({ ground: true, x: 470, yaw: 60, lean: 10, face: SMILE }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 545, y: 435 } }), { props: { paper: 'cut', scissors: 'open' } }),
      K('snip-half', '剪刀半合前进', 0, build({ ground: true, x: 470, yaw: 60, lean: 10, face: { mood: 1, eyes: 'open', mouth: 'auto' } }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 570, y: 435 } }), { props: { paper: 'cut', scissors: 'half' } }),
      K('snip-closed', '剪刀合拢剪断', 0, build({ ground: true, x: 470, yaw: 60, lean: 10, face: SMILE }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 595, y: 435 } }), { props: { paper: 'cut', scissors: 'closed' } }),
      K('snip-open-reset', '剪刀张开回到下一段', 0, build({ ground: true, x: 470, yaw: 60, lean: 10, face: SMILE }, { rightHand: { x: 575, y: 380 }, leftHand: { x: 545, y: 435 } }), { props: { paper: 'cut', scissors: 'open' } })
    ], [0, 0.34, 0.67, 1], ['linear', 'linear', 'linear'])),
    'dig-loop': loopVerb('dig', { x: 300, y: 240, w: 620, h: 460 }, 0, 2, [
      copyLoopKey(baseKeys('dig')[0], 'dig-shovel-up', 0),
      copyLoopKey(baseKeys('dig')[1], 'dig-foot-press', 0.25),
      copyLoopKey(baseKeys('dig')[2], 'dig-lift-soil', 0.55),
      copyLoopKey(baseKeys('dig')[3], 'dig-toss', 0.8),
      copyLoopKey(baseKeys('dig')[0], 'dig-shovel-up-return', 1)
    ]),
    'ride-loop': loopVerb('ride', { x: 280, y: 270, w: 420, h: 420 }, 0, 2, timed([
      K('crank-0', '曲柄 0 度', 0, rideCrank(0), { props: { crank: 0, spin: 0 }, fx: rideFx }),
      K('crank-90', '曲柄 90 度', 0, rideCrank(90), { props: { crank: 90, spin: 90 }, fx: rideFx }),
      K('crank-180', '曲柄 180 度', 0, rideCrank(180), { props: { crank: 180, spin: 180 }, fx: rideFx }),
      K('crank-270', '曲柄 270 度', 0, rideCrank(270), { props: { crank: 270, spin: 270 }, fx: rideFx }),
      K('crank-360', '曲柄 360 度', 0, rideCrank(360), { props: { crank: 360, spin: 360 }, fx: rideFx })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'roll-loop': loopVerb('roll', { x: 320, y: 170, w: 640, h: 510 }, 0, 2, timed([
      K('roll-0', '团身开始向前滚', 0, rollTuck(0), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] }),
      K('roll-90', '团身翻转四分之一圈', 0, rollTuck(90), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] }),
      K('roll-180', '团身倒转半圈', 0, rollTuck(180), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] }),
      K('roll-270', '团身翻转四分之三圈', 0, rollTuck(270), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] }),
      K('roll-360', '滚满一圈回到起点', 0, rollTuck(360), { props: { mat: true }, fx: [{ type: 'loop', x: 640, y: 530, s: 1 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear'])),
    'swim-loop': loopVerb('swim', { x: 240, y: 180, w: 700, h: 480 }, 0, 2, timed([
      K('right-recovery', '右臂出水，左臂划水', 0, rig.pose({ x: 680, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(-60, -25), right: rig.arm(100, 8) }, legs: { left: rig.leg(12, -8), right: rig.leg(-10, -4) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 540, y: 602 }, { type: 'splash', x: 515, y: 604, s: 0.7 }] }),
      K('right-pull', '右臂入水下划', 0, rig.pose({ x: 680, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(-25, -45), right: rig.arm(30, -20) }, legs: { left: rig.leg(-10, -4), right: rig.leg(12, -8) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 550, y: 602 }, { type: 'splash', x: 522, y: 604, s: 0.7 }] }),
      K('left-recovery', '左臂出水，右臂划水', 0, rig.pose({ x: 680, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(100, 8), right: rig.arm(-60, -25) }, legs: { left: rig.leg(12, -8), right: rig.leg(-10, -4) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 540, y: 602 }, { type: 'splash', x: 515, y: 604, s: 0.7 }] }),
      K('left-pull', '左臂入水下划', 0, rig.pose({ x: 680, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(30, -20), right: rig.arm(-25, -45) }, legs: { left: rig.leg(-10, -4), right: rig.leg(12, -8) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 550, y: 602 }, { type: 'splash', x: 522, y: 604, s: 0.7 }] }),
      K('right-recovery-return', '右臂再次出水', 0, rig.pose({ x: 680, y: 618, yaw: -90, rotation: 84, arms: { left: rig.arm(-60, -25), right: rig.arm(100, 8) }, legs: { left: rig.leg(12, -8), right: rig.leg(-10, -4) }, face: { mood: 1, eyes: 'open', mouth: 'open' } }), { props: { pool: true, goggles: true }, fx: [{ type: 'splash', x: 540, y: 602 }, { type: 'splash', x: 515, y: 604, s: 0.7 }] })
    ], [0, 0.25, 0.5, 0.75, 1], ['linear', 'linear', 'linear', 'linear']))
  });
  const LOOP_ACTIONS = Object.fromEntries(Object.entries(KEYFRAMES).filter(([, action]) => action.loop).map(([id, action]) => [action.loopOf, id]));

  const api = { KEYFRAMES, LOOP_ACTIONS, pose, build, absArm, absLeg, broom, swingGeometry, shovel, doorPanel, DOOR, SWING, BIKE, pedal, ACTION_PACK_VERSION };
  if (isNode) module.exports = api;
  else {
    const repo = root.ActionRepo = root.ActionRepo || {};
    repo.keyposes = api;
    repo.ACTION_PACK_VERSION = ACTION_PACK_VERSION;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
