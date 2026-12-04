// node lab/check.cjs [verb...]  —— 按 lab/ANIMATION_RULES.md 的可量化规则检查 lab/index.html 里的动画
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..', 'Game');
global.L0VerbGame = {};
const rig = require(path.join(root, 'rig.js'));
const kp = require(path.join(root, 'keyposes.js'));
global.L0VerbGame.keyposes = kp; global.L0VerbGame.rig = rig;
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
global.window = global;
eval(html.split('<script>')[1].split('</script>')[0]);
const anim = require(path.join(root, 'animation.js'));
const GY = 669, N = 1800, FPS = 30;
const JOINTS = ['leftFoot', 'rightFoot', 'leftHand', 'rightHand', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow', 'head'];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(LAB.verbs);
let failed = false;
for (const id of ids) {
  const keys = LAB.verbs[id].keys, t0 = keys[0].t, t1 = keys[keys.length - 1].t;
  const at = t => rig.skeleton(anim.sampleAction(id, t).pose);
  let below = 0, slide = 0, prev = null;
  const steps = [];
  for (let i = 0; i <= N; i++) {
    const sk = at(t0 + (t1 - t0) * i / N);
    below = Math.max(below, sk.leftFoot.y - GY, sk.rightFoot.y - GY);
    if (prev) {
      steps.push(Object.fromEntries(JOINTS.map(j => [j, Math.hypot(sk[j].x - prev[j].x, sk[j].y - prev[j].y)])));
      for (const f of ['leftFoot', 'rightFoot']) if (sk[f].y >= GY - 2 && prev[f].y >= GY - 2) slide += Math.abs(sk[f].x - prev[f].x);
    }
    prev = sk;
  }
  // 跳变 = 某一步比前后各 3 步的平均值大 2.5 倍以上（且 >1px）；单纯动作快不算
  let jump = 0, spikes = 0;
  for (let i = 0; i < steps.length; i++) for (const j of JOINTS) {
    jump = Math.max(jump, steps[i][j]);
    const near = [-3, -2, -1, 1, 2, 3].map(d => steps[i + d]).filter(Boolean).map(s => s[j]);
    if (steps[i][j] > 1 && steps[i][j] > 2.5 * near.reduce((a, b) => a + b, 0) / near.length) spikes++;
  }
  let drift = 0;
  for (let k = 0; k + 1 < keys.length; k++) for (const f of ['leftFoot', 'rightFoot']) {
    const a = keys[k].pose.targets[f], b = keys[k + 1].pose.targets[f];
    if (!a || !b || Math.hypot(a.x - b.x, a.y - b.y) > 0.5) continue;
    for (let i = 0; i <= 100; i++) { const p = at(keys[k].t + (keys[k + 1].t - keys[k].t) * i / 100)[f]; drift = Math.max(drift, Math.hypot(p.x - a.x, p.y - a.y)); }
  }
  const frames = Math.round(LAB.durationMs / 1000 * FPS), hip = [];
  for (let f = 0; f <= frames; f++) hip.push(at(t0 + (t1 - t0) * f / frames).hip);
  const v = hip.slice(1).map((h, i) => Math.hypot(h.x - hip[i].x, h.y - hip[i].y));
  const eps = 1e-4 * (t1 - t0), spd = t => { const a = at(t - eps).hip, b = at(t + eps).hip; return Math.hypot(b.x - a.x, b.y - a.y) / (2 * eps) / (frames / (t1 - t0)); };
  const seams = keys.slice(1, -1).map(k => `${k.id} ${spd(k.t - 2 * eps).toFixed(1)}→${spd(k.t + 2 * eps).toFixed(1)}`);
  const ok = below <= 1.5 && drift <= 0.5 && spikes === 0 && slide <= 15;
  failed ||= !ok;
  console.log(`\n[${ok ? 'OK' : 'FAIL'}] ${id}  keys: ${keys.map(k => `${k.id}@${k.t.toFixed(3)}(${k.ease})`).join(' ')}`);
  console.log(`  脚穿地最大 ${below.toFixed(1)}px · 钉地脚漂移 ${drift.toFixed(2)}px · 贴地滑步累计 ${slide.toFixed(1)}px · 关节跳变 ${spikes} 处（单步最大位移 ${jump.toFixed(2)}px）`);
  console.log(`  关键帧两侧胯部速度(px/帧): ${seams.join(' | ')}`);
  console.log(`  胯部每帧位移: ${v.map(x => x.toFixed(1)).join(' ')}`);
}
process.exitCode = failed ? 1 : 0;
