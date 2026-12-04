
(function(){
'use strict';
/* ===== 词库（全部来自 official_wordlist.tsv） ===== */
const NOUNS=[
 {w:'boy',zh:'男孩',kind:'hero'},{w:'cat',zh:'猫',kind:'cat'},{w:'bear',zh:'熊',kind:'bear'},
 {w:'rabbit',zh:'兔子',kind:'bunny'},{w:'dog',zh:'狗',kind:'shiba'},{w:'frog',zh:'青蛙',kind:'frog'},
 {w:'bird',zh:'鸟',kind:'bird'}
];
/* ===== 手持物：12 件，全部来自 official_wordlist.tsv =====
   main 是孩子认知里的常识色；alt 只在「仍然认得出是什么」时才给（青苹果、蓝气球……）。
   一屏只掷一次骰子：约 30% 出现，且最多 1 件用 alt，其余一律 main，避免彩虹屏。 */
const HELD=[
 {w:'apple',zh:'苹果',main:['#e2453c','#4f9e4e'],alt:['#8cc152','#4f9e4e'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M0 -30 C 16 -54 44 -44 42 -16 C 40 8 20 16 0 10 C -20 16 -40 8 -42 -16 C -44 -44 -16 -54 0 -30 Z',a)}
${L_({x:1,y:-32},{x:4,y:-52},5,'#8a5a3b')}
${P_('M3 -48 Q 20 -62 32 -48 Q 18 -36 3 -48 Z',b,3)}
<ellipse cx="-17" cy="-22" rx="7" ry="11" fill="#ffffff" opacity=".45"/>
</g>`},
 {w:'banana',zh:'香蕉',main:['#f5c518','#8a5a3b'],alt:['#d6d34a','#8a5a3b'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M-40 -40 C -32 6 0 22 40 4 C 48 0 47 -13 39 -12 C 6 4 -20 -10 -28 -42 Z',a)}
<path d="M-32 -30 C -24 -2 0 8 30 -4" fill="none" stroke="#ffffff" stroke-width="3" opacity=".55" stroke-linecap="round"/>
${R_(-44,-46,12,12,b,3,3)}
${C_(40,-5,4,b,0)}
</g>`},
 {w:'ball',zh:'球',main:['#e2453c','#ffffff'],alt:['#3f8fd6','#ffffff'],art:(a,b)=>`<g transform="translate(480 418)">
${C_(0,-30,40,a,4)}
<path d="M-30 -50 Q 0 -74 30 -50 M-30 -10 Q 0 14 30 -10" fill="none" stroke="${b}" stroke-width="9" stroke-linecap="round"/>
${C_(0,-30,9,b,3)}
<ellipse cx="-15" cy="-46" rx="8" ry="5" fill="#ffffff" opacity=".5"/>
</g>`},
 {w:'balloon',zh:'气球',main:['#ef5a52','#8a6a52'],alt:['#4aa3e0','#8a6a52'],art:(a,b)=>`<g transform="translate(480 418)">
<ellipse cx="0" cy="-34" rx="32" ry="37" fill="${a}" stroke="${INK}" stroke-width="4"/>
${P_('M-8 3 L8 3 L0 12 Z',a,3)}
<path d="M0 12 Q 13 22 1 30" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="-12" cy="-48" rx="7" ry="12" fill="#ffffff" opacity=".5"/>
</g>`},
 {w:'cake',zh:'蛋糕',main:['#f7c9d4','#e8b96a'],alt:['#8a5a3b','#fff3e0'],art:(a,b)=>`<g transform="translate(480 418)">
${R_(-38,-20,76,38,b,6,4)}
${R_(-38,-6,76,7,a,2,0)}
${P_('M-40 -20 Q -30 -40 -20 -22 Q -10 -42 0 -22 Q 10 -42 20 -22 Q 30 -40 40 -20 Z',a,3)}
${C_(0,-40,7,'#e2453c',3)}
${R_(-44,18,88,6,'#ffffff',3,3)}
</g>`},
 {w:'cookie',zh:'饼干',main:['#d9a45b','#6b4424'],alt:['#8a5a3b','#4a2c18'],art:(a,b)=>`<g transform="translate(480 418)">
${C_(0,-30,40,a,4)}
${C_(-18,-46,5,b,0)}${C_(8,-50,5,b,0)}${C_(25,-34,5,b,0)}
${C_(-6,-24,5,b,0)}${C_(-27,-18,5,b,0)}${C_(14,-12,5,b,0)}
<circle cx="-15" cy="-44" r="2" fill="#ffffff" opacity=".45"/>
</g>`},
 {w:'candy',zh:'糖果',main:['#f48fb1','#fff3d0'],alt:['#8bd17c','#fff3d0'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M-24 -30 L-44 -48 L-39 -30 L-44 -12 Z',b,3)}
${P_('M24 -30 L44 -48 L39 -30 L44 -12 Z',b,3)}
${C_(0,-30,25,a,4)}
<path d="M-15 -44 L-4 -16 M-1 -45 L12 -17" fill="none" stroke="${b}" stroke-width="5" stroke-linecap="round" opacity=".95"/>
<ellipse cx="-9" cy="-40" rx="6" ry="4" fill="#ffffff" opacity=".55"/>
</g>`},
 {w:'ice cream',zh:'冰淇淋',main:['#f49bb5','#e8b96a'],alt:['#f6e6c8','#e8b96a'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M-24 -16 L24 -16 L0 14 Z',b,3)}
<path d="M-16 -8 L16 -8 M-9 0 L9 0 M-10 -16 L0 -6 M10 -16 L0 -6" fill="none" stroke="#a8794a" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
${C_(-13,-32,17,a,4)}${C_(13,-32,17,a,4)}${C_(0,-45,17,a,4)}
${C_(0,-61,7,'#e2453c',3)}
</g>`},
 {w:'kite',zh:'风筝',main:['#e2453c','#f5c518'],alt:['#3f8fd6','#7fd1a8'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M0 -72 L36 -30 L0 12 L-36 -30 Z',a,4)}
${P_('M0 -72 L36 -30 L0 12 Z',b,0)}
${L_({x:0,y:-72},{x:0,y:12},3)}${L_({x:-36,y:-30},{x:36,y:-30},3)}
<path d="M0 12 Q 12 22 0 30" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
${P_('M0 20 L10 14 L10 26 Z',b,2)}${P_('M0 26 L-10 20 L-10 32 Z',b,2)}
</g>`},
 {w:'flower',zh:'花',main:['#ff8fb1','#f5c518'],alt:['#f5c518','#ef8f3c'],art:(a,b)=>`<g transform="translate(480 418)">
${L_({x:0,y:-14},{x:0,y:12},5,'#4f9e4e')}
${P_('M0 0 Q 16 -6 22 6 Q 10 14 0 2 Z','#4f9e4e',3)}
<g transform="translate(0 -34)">
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3"/>
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3" transform="rotate(60)"/>
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3" transform="rotate(120)"/>
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3" transform="rotate(180)"/>
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3" transform="rotate(240)"/>
<ellipse cx="0" cy="-20" rx="12" ry="20" fill="${a}" stroke="${INK}" stroke-width="3" transform="rotate(300)"/>
${C_(0,0,13,b,3)}
</g>
</g>`},
 {w:'doll',zh:'玩偶',main:['#7a4a2b','#e2453c'],alt:['#e8c46a','#4a8fd0'],art:(a,b)=>`<g transform="translate(480 418)">
${P_('M-14 -26 L14 -26 L28 10 L-28 10 Z',b,4)}
${C_(0,-48,20,'#ffe1c4',3)}
${P_('M-22 -48 Q -25 -76 0 -76 Q 25 -76 22 -48 Q 14 -62 0 -60 Q -14 -62 -22 -48 Z',a,3)}
${C_(-7,-47,2.5,INK,0)}${C_(7,-47,2.5,INK,0)}
<path d="M-6 -40 Q 0 -35 6 -40" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
${L_({x:-14,y:-22},{x:-26,y:-6},6,'#ffe1c4')}${L_({x:14,y:-22},{x:26,y:-6},6,'#ffe1c4')}
</g>`},
 {w:'car',zh:'小汽车',main:['#e2453c','#cdeaf5'],alt:['#3f8fd6','#cdeaf5'],art:(a,b)=>`<g transform="translate(480 418)">
${R_(-42,-22,84,28,a,8,4)}
${P_('M-26 -22 L-16 -42 L18 -42 L30 -22 Z',a,4)}
${P_('M-20 -24 L-13 -38 L-3 -38 L-3 -24 Z',b,3)}
${P_('M3 -24 L3 -38 L15 -38 L22 -24 Z',b,3)}
${C_(-26,6,11,'#3a4a55',4)}${C_(-26,6,4,'#ffffff',0)}
${C_(26,6,11,'#3a4a55',4)}${C_(26,6,4,'#ffffff',0)}
${C_(38,-12,4,'#ffee9c',2)}
</g>`}
];
function heldArt(def,colors){return def.art(colors[0],colors[1]);}
const VERBS=[
 {w:'wake up',zh:'醒来',pose:'wake-up'},{w:'look',zh:'看',pose:'look'},{w:'see',zh:'看见',pose:'see'},
 {w:'watch',zh:'观看',pose:'watch'},{w:'listen',zh:'听',pose:'listen'},{w:'sing',zh:'唱歌',pose:'sing'},
 {w:'play',zh:'玩',pose:'play'},{w:'draw',zh:'画画',pose:'draw'},{w:'eat',zh:'吃',pose:'eat'},
 {w:'drink',zh:'喝',pose:'drink'},{w:'sleep',zh:'睡觉',pose:'sleep'},{w:'wash',zh:'洗',pose:'wash'},
 {w:'sit',zh:'坐',pose:'sit'},{w:'stand',zh:'站',pose:'stand'},{w:'walk',zh:'走',pose:'walk'},
 {w:'run',zh:'跑',pose:'run'},{w:'jump',zh:'跳',pose:'jump'},{w:'fly',zh:'飞',pose:'fly'},
 {w:'go',zh:'去',pose:'go'},{w:'come',zh:'来',pose:'come'},{w:'stop',zh:'停下',pose:'stop'},
 {w:'find',zh:'找到',pose:'find'},{w:'give',zh:'给',pose:'give'},{w:'help',zh:'帮助',pose:'help'},
 {w:'clean',zh:'打扫',pose:'clean'},{w:'cut',zh:'剪',pose:'cut'},{w:'dig',zh:'挖',pose:'dig'},
 {w:'ride',zh:'骑',pose:'ride'},{w:'thank',zh:'感谢',pose:'thank'},{w:'kick',zh:'踢',pose:'kick'},
 {w:'welcome',zh:'欢迎',pose:'welcome'},{w:'open',zh:'打开',pose:'open'},{w:'close',zh:'关上',pose:'close'},
 {w:'roll',zh:'滚动',pose:'roll'},{w:'hug',zh:'拥抱',pose:'hug'},{w:'kiss',zh:'亲吻',pose:'kiss'},
 {w:'swim',zh:'游泳',pose:'swim'},{w:'lose',zh:'丢失',pose:'lose'},{w:'start',zh:'开始',pose:'start'}
];
const POSE_WORD={};VERBS.forEach(v=>POSE_WORD[v.pose]=v.w);POSE_WORD.idle='stand';
// 介词短语按英语语法书写：表面用 on，容器/天空/水里用 in，下方用 under
const PLACES=[
 {w:'on the chair',zh:'在椅子上',prop:'chair',desc:'椅子上面'},
 {w:'in the box',zh:'在盒子里',prop:'box',desc:'盒子里面'},
 {w:'under the table',zh:'在桌子下',prop:'table',desc:'桌子下面'},
 {w:'on the bed',zh:'在床上',prop:'bed',desc:'床上面'},
 {w:'in the tree',zh:'在树上',prop:'tree',desc:'树里面'},
 {w:'in the sky',zh:'在天空中',prop:'sky',desc:'天空中'},
 {w:'in the water',zh:'在水里',prop:'water',desc:'河水里'},
 {w:'on the grass',zh:'在草地上',prop:'grass',desc:'草地上'}
];
const ALL_GRASS=VERBS.map(v=>v.pose);
const PLACE_VERBS={
 chair:['sit','stand','sleep','eat','drink','sing','listen','play','draw','look','watch'],
 box:['sit','stand','sleep','eat','drink','wash','open','close','play'],
 table:['sit','sleep','eat','drink','cut','draw','clean','play'],
 bed:['wake-up','sleep','sit','stand','jump','eat','drink','sing','listen','play'],
 tree:['sit','sleep','eat','look','watch','listen','sing'],
 sky:['fly'],
 water:['swim'],
 grass:ALL_GRASS.slice()
};
const CAN_FLY={hero:1,bird:1}, CAN_SWIM={hero:1,frog:1};
/* 鸟可以表演草地上全部通用动作；fly/swim 仍由上面的生态规则单独把关。 */
const BIRD_OK=ALL_GRASS.filter(p=>p!=='fly'&&p!=='swim');
function validCombo(kind,pose,prop){
  if(pose==='fly')return prop==='sky'&&!!CAN_FLY[kind];
  if(pose==='swim')return prop==='water'&&!!CAN_SWIM[kind];
  if(prop==='sky'||prop==='water')return false;
  if(kind==='bird'&&BIRD_OK.indexOf(pose)<0)return false;
  return (PLACE_VERBS[prop]||[]).indexOf(pose)>=0;
}
const COMBOS=[];
NOUNS.forEach(n=>VERBS.forEach(v=>PLACES.forEach(p=>{
  if(validCombo(n.kind,v.pose,p.prop))COMBOS.push({noun:n,verb:v,place:p});
})));
/* 连续 12 张线索：难度只靠"线索变长"递进 —— 不计时、不惩罚，拍错就再试一次 */
const ROUND_PLAN=['noun','noun','item','item','action','action','action','place','place','full','full','full'];
const AUDIENCES=[{kind:'cat'},{kind:'bunny'},{kind:'frog'},{kind:'shiba'}];

/* ===== DOM & 缩放 ===== */
const $=s=>document.querySelector(s);
const stage=$('#stage'),scene=$('#scene'),toastEl=$('#toast'),flash=$('#flash');
const cutCover=$('#cutCover');
function resize(){const s=Math.min(window.innerWidth/1280,window.innerHeight/720);stage.style.transform='scale('+s+')';}
window.addEventListener('resize',resize);resize();

/* ===== 音频：全部 WebAudio 实时合成，零外部资源 =====
   BGM 是一段轻快的“森林探案”小循环（木琴 + 低音 + 沙锤），
   音效全部围绕相机动作做（对焦、快门、过卷、闪光）＋ 教学反馈（答对/答错/给星）。 */
let audioCtx = null, masterGain = null, musicGain = null, soundOn = true;
let bgmTimer = null, bgmNext = 0, bgmStep = 0, bgmPlaying = false;

function initAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) {} } return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain(); masterGain.gain.value = .9; masterGain.connect(audioCtx.destination);
    musicGain = audioCtx.createGain(); musicGain.gain.value = .0001; musicGain.connect(masterGain);
  } catch (e) {}
}
function outNode() { return masterGain || (audioCtx && audioCtx.destination); }

function beep(f, d, type, v, delay, slide) {
  if (!audioCtx || !soundOn) return;
  const t = audioCtx.currentTime + (delay || 0), o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + d);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(.0002, v || .12), t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g); g.connect(outNode()); o.start(t); o.stop(t + d + .02);
}
function noise(d, v, delay, hp) {
  if (!audioCtx || !soundOn) return;
  const t = audioCtx.currentTime + (delay || 0), n = Math.floor(audioCtx.sampleRate * d);
  const buf = audioCtx.createBuffer(1, n, audioCtx.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const g = audioCtx.createGain(); g.gain.value = v || .15;
  const f = audioCtx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1800;
  src.connect(f); f.connect(g); g.connect(outNode()); src.start(t);
}

/* ---- BGM：4 小节八分音符循环，MIDI 音高 ---- */
const MIDI = m => 440 * Math.pow(2, (m - 69) / 12);
const BGM = {
  bpm: 108,
  mel: [
    72, 76, 79, 76, 84, 79, 76, 72,
    71, 74, 79, 74, 83, 79, 74, 71,
    72, 76, 79, 84, 83, 79, 76, 72,
    74, 79, 83, 86, 84, 79, 74, 79
  ],
  bass: [
    48, 0, 55, 0, 48, 0, 55, 0,
    43, 0, 50, 0, 43, 0, 50, 0,
    48, 0, 55, 0, 48, 0, 55, 0,
    41, 0, 48, 0, 43, 0, 50, 0
  ]
};
function pluck(freq, t, dur, vol, type) {
  if (!audioCtx) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type || 'triangle'; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .015);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + dur + .02);
}
function bgmSchedule() {
  if (!audioCtx || !bgmPlaying) return;
  const stepDur = 60 / BGM.bpm / 2;
  while (bgmNext < audioCtx.currentTime + .18) {
    const t = bgmNext, i = bgmStep % BGM.mel.length;
    const m = BGM.mel[i];
    if (m) { pluck(MIDI(m), t, stepDur * 1.7, .1, 'triangle'); pluck(MIDI(m + 12), t, stepDur * .9, .028, 'sine'); }
    const b = BGM.bass[bgmStep % BGM.bass.length];
    if (b) pluck(MIDI(b), t, stepDur * 2.8, .13, 'sine');
    if (bgmStep % 2 === 0) noise(.05, .022, t - audioCtx.currentTime, 6500);
    bgmStep++; bgmNext += stepDur;
  }
}
function startBGM() {
  initAudio(); if (!audioCtx || bgmPlaying) return;
  bgmPlaying = true; bgmStep = 0; bgmNext = audioCtx.currentTime + .1;
  musicGain.gain.cancelScheduledValues(audioCtx.currentTime);
  musicGain.gain.setValueAtTime(.0001, audioCtx.currentTime);
  musicGain.gain.exponentialRampToValueAtTime(.42, audioCtx.currentTime + 1.4);
  if (!bgmTimer) bgmTimer = setInterval(bgmSchedule, 60);
  bgmSchedule();
}
function duckBGM(down) {
  if (!audioCtx || !musicGain) return;
  musicGain.gain.setTargetAtTime(down ? .14 : .42, audioCtx.currentTime, .35);
}

const SFX = {
  /* 相机动作 */
  focus() { beep(1480, .05, 'sine', .07); beep(2140, .06, 'sine', .05, .1); },
  shutter() { noise(.09, .18); noise(.07, .14, .12); beep(1500, .05, 'square', .05, 0, 600); },
  reload() { noise(.05, .1, 0, 900); beep(300, .07, 'square', .05, .02, 170); beep(540, .05, 'square', .04, .11); },
  /* 教学反馈 */
  correct() { [659, 880, 1175].forEach((f, i) => beep(f, .16, 'triangle', .11, i * .065)); beep(1568, .34, 'sine', .05, .2); },
  wrong() { beep(392, .18, 'triangle', .1, 0, 330); beep(294, .24, 'triangle', .09, .14, 240); },
  star() { [784, 988, 1319, 1568].forEach((f, i) => beep(f, .2, 'sine', .075, i * .07)); },
  /* UI */
  btn() { beep(760, .07, 'square', .06, 0, 520); },
  /* 场景/流程 */
  cheer() { [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .1, i * .09)); beep(1318, .4, 'sine', .06, .36); },
  sigh() { beep(420, .62, 'sine', .12, 0, 190); beep(300, .7, 'triangle', .05, .05, 150); },
  run() { [800, 700, 600, 500, 420, 340].forEach((f, i) => beep(f, .09, 'square', .06, i * .07)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1318].forEach((f, i) => beep(f, .3, 'triangle', .1, i * .16)); },
  level() { [392, 523, 659, 880].forEach((f, i) => beep(f, .25, 'triangle', .11, i * .11)); },
  /* 森林里的小鸟叫（过场点缀） */
  bird() { beep(2400, .07, 'sine', .045, 0, 3100); beep(2300, .06, 'sine', .035, .1, 2900); }
};
function speak(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .85; u.pitch = 1.15; u.volume = 1; speechSynthesis.speak(u); } catch (e) {} }
function speakSeq(list) { try { if (!window.speechSynthesis || !list.length) return; speechSynthesis.cancel(); list.forEach(t => { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .82; u.pitch = 1.15; u.volume = 1; speechSynthesis.speak(u); }); } catch (e) {} }

/* ===== 角色：完整复用《节奏动作地狱》39 个动词动画（含道具 / 朋友 / FX） ===== */
const LV=window.L0VerbGame, KP=LV.keyposes, RG=LV.rig, SC=LV.scenes, EZ=LV.easing;
const BASE_S=0.38, SEAT_Y=500, SEAT_LEG={left:[90,-12],right:[90,16]}, FLOOR_LEG={left:[84,86],right:[86,84]};
const SMILE={mood:1,eyes:'open',mouth:'auto'}, DOZEF={mood:1,eyes:'closed',mouth:'o'};
const SIT_A={left:[10,60],right:[14,64]}, DOZE_A={left:[14,30],right:[18,34]};
const f2=v=>(+v).toFixed(2);
const gp=(o,lift)=>{const p=KP.pose({...o,ground:true});if(lift)p.y-=lift;return p;};
const legsSwing=a=>({left:[90,a?16:-12],right:[90,a?-12:16]});
const legsFloor=a=>({left:[84,a?92:80],right:[86,a?78:92]});
const sitDangle=a=>KP.pose({x:480,y:SEAT_Y,yaw:32,lean:-4,A:SIT_A,G:legsSwing(a),face:SMILE});
const sitFloor=a=>gp({x:480,yaw:32,lean:-4,A:SIT_A,G:legsFloor(a),face:SMILE});
const dozeDangle=a=>KP.pose({x:480,y:SEAT_Y,yaw:32,lean:8,A:DOZE_A,G:legsSwing(a),head:{tilt:a?24:18},face:DOZEF});
const dozeFloor=a=>gp({x:480,yaw:32,lean:8,A:DOZE_A,G:legsFloor(a),head:{tilt:a?24:18},face:DOZEF});
const idleP=(o)=>gp({x:480,yaw:0,A:{left:[-40,45],right:[40,-45]},face:SMILE,...o});
const CHEER_P=o=>gp({x:480,yaw:0,A:{left:[-165,-165],right:[165,165]},face:{mood:1,eyes:'open',mouth:'open'}},o);
const SAD_P=h=>gp({x:480,yaw:0,head:{tilt:h},torso:.97,A:{left:[-30,-40],right:[30,40]},face:{mood:0,eyes:'squint',mouth:'o'}});

/* 道具 SVG 小助手：HELD 的 12 件手持物仍在用，必须保留在作用域里。 */
const INK = '#263d4a';
const P_ = (d, f, sw = 4) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C_ = (x, y, r, f, sw = 0) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="${f}"${sw ? ` stroke="${INK}" stroke-width="${sw}"` : ''}/>`;
const R_ = (x, y, w, h, f, rx = 6, sw = 4) => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" rx="${rx}" fill="${f}" stroke="${INK}" stroke-width="${sw}"/>`;
const L_ = (a, b, sw, c = INK) => `<path d="M${f2(a.x)} ${f2(a.y)} L${f2(b.x)} ${f2(b.y)}" stroke="${c}" stroke-width="${f2(sw)}" stroke-linecap="round" fill="none"/>`;

const FX=list=>SC.fxSvg(list,{});
const zzzDeco=c=>({back:'',front:LV.buildZzz(c.pose,c.t,c.ctx.kind!=='hero')});
const eatDeco=c=>{
  if(c.ctx.kind==='bird')return {back:'',front:''};
  const m={x:(c.sk.leftHand.x+c.sk.rightHand.x)/2,y:(c.sk.leftHand.y+c.sk.rightHand.y)/2};
  const o=Math.max(0,1-Math.abs(c.t-.4)/.22);
  const crumbs=o>.02?FX([{type:'crumb',x:m.x+38,y:m.y-10,o},{type:'crumb',x:m.x+48,y:m.y-28,s:.8,o},{type:'crumb',x:m.x+24,y:m.y+12,o}]):'';
  return {back:'',front:SC.propsFor('eat',c.props,{hero:c.sk,uid:c.ctx.uid}).front+crumbs};
};
const drinkDeco=c=>{
  if(c.ctx.kind==='bird')return {back:'',front:''};
  return {back:'',front:SC.propsFor('drink',c.props,{hero:c.sk}).front};
};
const sadDeco=c=>({back:'',front:FX([{type:'sweat',x:c.sk.head.x+50,y:c.sk.head.y-34}])});

const CLIPS={};
function defClip(name,dur,ease,support,keys,deco,squash,draw){
  const ks=keys.map(([t,pose,props])=>({t,pose:LV.normalizePose(pose),props:props||{}}));
  CLIPS[name]={name,dur,ease,support,keys:ks,deco:deco||null,squash:squash||null,draw:draw||null,sk0:RG.skeleton(ks[0].pose),bounds:null};
}
function avgHipX(id){
  const xs=KP.KEYFRAMES[id].keys.map(k=>RG.skeleton(k.pose).hip.x);
  return xs.reduce((a,b)=>a+b,0)/xs.length;
}
function defRhythmClip(id,dur,support){
  CLIPS[id]={name:id,rhythm:true,rhythmId:id,dur,lastT:LV.lastKeyTime(id),cx:avgHipX(id),support,sk0:RG.skeleton(KP.KEYFRAMES[id].keys[0].pose),bounds:null};
}
const RHYTHM_SUPPORT={'fly':'air','swim':'water','sleep':'lie','wake-up':'lie'};
const RHYTHM_DUR={run:1500,walk:2100,jump:1900,stop:1800,roll:2300,fly:2400,swim:2200};
VERBS.forEach(v=>defRhythmClip(v.pose,RHYTHM_DUR[v.pose]||3000,RHYTHM_SUPPORT[v.pose]||'feet'));
CLIPS.wake=CLIPS['wake-up'];
window.RHYTHM_VERB_IDS=VERBS.map(v=>v.pose);
window.RHYTHM_ANIMS=VERBS.map(v=>{
  const kf=KP.KEYFRAMES[v.pose];
  return {id:v.pose,word:v.w,zh:v.zh,dur:CLIPS[v.pose].dur,lastT:CLIPS[v.pose].lastT,
    hasFriend:kf.keys.some(k=>!!k.friend),propKeys:[...new Set(kf.keys.flatMap(k=>Object.keys(k.props||{})))],keys:kf.keys};
});

/* I-Spy 自己仍需要的少量非节奏剪辑：平静待机、观众情绪、手持物，以及家具上的坐/睡/吃/喝。 */
defClip('idle',2400,'easeInOut','feet',[
  [0,idleP({})],
  [.5,idleP({A:{left:[-42,43],right:[42,-43]},head:{tilt:5},torso:1.02})],
  [1,idleP({})]
]);
defClip('sit_dangle',1600,'easeInOut','seat',[[0,sitDangle(0)],[.5,sitDangle(1)],[1,sitDangle(0)]]);
defClip('sit_floor',2000,'easeInOut','seat',[[0,sitFloor(0)],[.5,sitFloor(1)],[1,sitFloor(0)]]);
defClip('doze_dangle',2000,'easeInOut','seat',[[0,dozeDangle(0)],[.5,dozeDangle(1)],[1,dozeDangle(0)]],zzzDeco);
defClip('doze_floor',2000,'easeInOut','seat',[[0,dozeFloor(0)],[.5,dozeFloor(1)],[1,dozeFloor(0)]],zzzDeco);
function eatKeys(kind){
  const B=kind==='dangle'?{x:480,y:SEAT_Y,yaw:45,lean:-4,G:SEAT_LEG}:{ground:true,x:480,yaw:45,G:FLOOR_LEG};
  const ARMS=(u,lo)=>({left:[-u,-lo],right:[u,lo]});
  const APPR=ARMS(12,-172), BITE=ARMS(10,-176), CHEW=ARMS(15,-167);
  const P=(face,tilt,arms)=>KP.pose({...B,head:{tilt:tilt||0},face,A:arms||APPR});
  const app=P({mood:1,eyes:'open',mouth:'open'});
  return [
    [0,app,{burger:'bite'}],
    [.3,P({mood:1,eyes:'closed',mouth:'open'},2,BITE),{burger:'bite'}],
    [.6,P({mood:1,eyes:'closed',mouth:'chew'},0,CHEW),{burger:'bite'}],
    [.8,P({mood:1,eyes:'closed',mouth:'chew'},4,CHEW),{burger:'bite'}],
    [1,app,{burger:'bite'}]
  ];
}
function drinkKeys(kind){
  const B=kind==='dangle'?{x:480,y:SEAT_Y,yaw:45,lean:-4,G:SEAT_LEG}:{ground:true,x:480,yaw:45,G:FLOOR_LEG}, A={left:[-14,-22]};
  const P=(o,tg,cup,stream)=>[KP.build({...B,A,...o},{rightHand:['head',tg[0],tg[1]]}),{cup:{tilt:cup,level:.75},...(stream?{stream:true}:{})}];
  const lip=P({head:{tilt:0},face:{mood:1,eyes:'open',mouth:'o'}},[38,48],0,false);
  return [
    [0,...lip],
    [.35,...P({lean:-6,head:{tilt:-28},face:DOZEF},[40,44],-60,true)],
    [.6,...P({lean:-6,head:{tilt:-24},face:DOZEF},[40,45],-56,true)],
    [1,...lip]
  ];
}
defClip('eat_dangle',1600,'easeInOut','seat',eatKeys('dangle'),eatDeco);
defClip('eat_floor',1600,'easeInOut','seat',eatKeys('floor'),eatDeco);
defClip('drink_dangle',1800,'easeInOut','seat',drinkKeys('dangle'),drinkDeco);
defClip('drink_floor',1800,'easeInOut','seat',drinkKeys('floor'),drinkDeco);
defClip('cheer',900,'easeInOut','feet',[[0,CHEER_P(0)],[.5,CHEER_P(14)],[1,CHEER_P(0)]]);
defClip('sad',2000,'easeInOut','feet',[[0,SAD_P(12)],[.5,SAD_P(16)],[1,SAD_P(12)]],sadDeco);
function clipFor(kind,name){return CLIPS[name];}

/* 双手捧物：手停在 ±42，物品宽约 ±45，正好是「捧着」的样子。鸟没有手，item 题不选鸟。 */
const HOLD0=KP.build({ground:true,yaw:40,A:{left:[-35,55],right:[35,-55]},face:SMILE},
              {leftHand:{x:438,y:424},rightHand:{x:522,y:424}});
const HOLD1=KP.build({ground:true,yaw:40,lean:2,A:{left:[-35,55],right:[35,-55]},face:SMILE},
              {leftHand:{x:438,y:417},rightHand:{x:522,y:417}});
defClip('hold',1600,'easeInOut','feet',[[0,HOLD0],[.5,HOLD1],[1,HOLD0]]);


function variantOf(verb,prop){
  if(prop==='none'||prop==='grass'||prop==='sky'||prop==='water')return verb;
  const seat=prop==='chair'||prop==='tree', floor=prop==='box'||prop==='table'||prop==='bed';
  switch(verb){
    case 'sit': return seat?'sit_dangle':'sit_floor';
    case 'sleep': return seat?'doze_dangle':'doze_floor';
    case 'eat': return seat?'eat_dangle':'eat_floor';
    case 'drink': return seat?'drink_dangle':'drink_floor';
    default: return verb;
  }
}
function sampleClip(c,t){
  const ks=c.keys;let i=0;
  while(i<ks.length-2&&t>ks[i+1].t)i++;
  const a=ks[i],b=ks[i+1],u=Math.max(0,Math.min(1,(t-a.t)/((b.t-a.t)||1)));
  /* 端点直接取原关键帧并克隆：首尾逐字段深比较一致，且避免插值浮点噪声；
     renderHost 会改 face，所以必须克隆，不能把关键帧对象交出去。 */
  const clone=p=>JSON.parse(JSON.stringify(p));
  if(u===0)return {pose:clone(a.pose),props:clone(a.props),t};
  if(u===1)return {pose:clone(b.pose),props:clone(b.props),t};
  const w=c.ease==='linear'?u:EZ.easeInOut(u);
  return {pose:LV.blendPose(a.pose,b.pose,w,LV.constraintSplit(a.pose.yaw,b.pose.yaw),c.name+':'+i),props:LV.blendDeep(a.props,b.props,w),t};
}
function boundsOf(c,kind){
  const pro=LV.animals.propOf(kind||'hero'), et=LV.animals.earTopOf(kind||'hero');
  const hr=47*pro.headS+et, hw=55*pro.headS;
  const cacheKey=kind||'hero';
  c.boundsBy=c.boundsBy||{};
  if(c.boundsBy[cacheKey])return c.boundsBy[cacheKey];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  const addSk=(sk,scale)=>{
    ['head','shoulder','hip','leftHand','rightHand','leftFoot','rightFoot','leftElbow','rightElbow','leftKnee','rightKnee'].forEach(k=>{const p=sk[k];x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);});
    x0=Math.min(x0,sk.head.x-hw);x1=Math.max(x1,sk.head.x+hw);y0=Math.min(y0,sk.head.y-hr);
  };
  if(c.rhythm){
    const cloud=KP.KEYFRAMES[c.rhythmId].cloud;
    x0=Math.min(x0,cloud.x);y0=Math.min(y0,cloud.y);x1=Math.max(x1,cloud.x+cloud.w);y1=Math.max(y1,cloud.y+cloud.h);
    for(let i=0;i<=16;i++){
      const raw=LV.sampleAction(c.rhythmId,(i/16)*c.lastT);
      addSk(RG.skeleton(raw.pose),raw.pose.scale||1);
      if(raw.friend)addSk(RG.skeleton(raw.friend),raw.friend.scale||1);
    }
  }else{
    for(let i=0;i<=16;i++)addSk(RG.skeleton(sampleClip(c,i/16).pose),1);
  }
  if(c.support==='feet')y1=Math.max(y1,676);
  return (c.boundsBy[cacheKey]={x0:x0-24,y0:y0-12,x1:x1+24,y1:y1+6});
}
/* 落脚/坐点：rig 坐标中的参考点，对应道具上的接触点 */
const ANCH={
  none:{feet:[105,176],seat:[100,174],lie:[105,176],air:[105,90],water:[105,150]},
  grass:{feet:[105,154],seat:[98,152],lie:[108,154]},
  chair:{feet:[105,133],seat:[92,133]},
  bed:{feet:[112,112],seat:[78,112],lie:[118,112]},
  box:{feet:[105,128],seat:[100,124]},
  table:{feet:[105,186],seat:[100,185],lie:[105,186],scale:.8},
  tree:{feet:[118,110],seat:[112,110]},
  sky:{air:[105,58]},
  water:{water:[105,140]}
};
const PAD={seat:[10,14],lie:[30,38]};
function anchorRig(c,kind){
  if(c.rhythm)return {x:c.cx,y:c.support==='air'?460:c.support==='water'?618:c.support==='lie'?640:676};
  const sk=c.sk0,ch=kind==='hero'?0:1;
  switch(c.support){
    case 'seat': return {x:sk.hip.x,y:sk.hip.y+PAD.seat[ch]};
    case 'lie': return {x:sk.hip.x,y:sk.hip.y+PAD.lie[ch]};
    case 'air': return {x:(sk.hip.x+sk.shoulder.x)/2,y:(sk.hip.y+sk.shoulder.y)/2};
    case 'water': return {x:sk.hip.x,y:sk.hip.y};
    default: return {x:480,y:676};
  }
}
function comboParams(h,c){
  const A=ANCH[h.prop]||ANCH.none,a=A[c.support]||ANCH.none[c.support]||ANCH.none.feet;
  return {a,r:anchorRig(c,h.kind),s:BASE_S*(A.scale||1)};
}
function comboTF(h,c){
  const P=comboParams(h,c);
  return `translate(${P.a[0]} ${P.a[1]}) scale(${f2(P.s)}) translate(${f2(-P.r.x)} ${f2(-P.r.y)})`;
}
/* 预览/图标：目标在场景里的真实组合（道具 + 角色），viewBox 覆盖道具框与角色边界 */
function comboPreviewIn(box,kind,verb,prop,W,H){
  const c=clipFor(kind,variantOf(verb,prop)),P=comboParams({kind,prop},c),b=boundsOf(c,kind);
  let x0=5,y0=20,x1=205,y1=190;
  [[b.x0,b.y0],[b.x1,b.y0],[b.x0,b.y1],[b.x1,b.y1]].forEach(([x,y])=>{
    const X=P.a[0]+P.s*(x-P.r.x),Y=P.a[1]+P.s*(y-P.r.y);
    x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
  });
  const pad=8,art=PROP_ART[prop]||{};
  const layer=s=>`<svg x="5" y="20" width="200" height="170" viewBox="0 0 200 170" overflow="visible">${s}</svg>`;
  box.innerHTML=`<svg width="${W}" height="${H}" viewBox="${f2(x0-pad)} ${f2(y0-pad)} ${f2(x1-x0+2*pad)} ${f2(y1-y0+2*pad)}" preserveAspectRatio="xMidYMid meet" style="overflow:visible">`+
    (art.back?layer(art.back):'')+`<g class="rigHost"></g>`+(art.front?layer(art.front):'')+`</svg>`;
  return makeHost(box.querySelector('.rigHost'),kind,variantOf(verb,prop),prop,null);
}
function previewHost(box,t,mode,W,H){
  return (mode==='action')?fitHostIn(box,t.noun.kind,variantOf(t.verb.pose,'none'),W,H):(mode==='noun'?fitHostIn(box,t.noun.kind,'idle',W,H):comboPreviewIn(box,t.noun.kind,t.verb.pose,t.place.prop,W,H));
}
function fitTF(h,c){
  const b=boundsOf(c,h.kind),W=h.W,H=h.H,bw=b.x1-b.x0,bh=b.y1-b.y0,s=Math.min((W-6)/bw,(H-6)/bh);
  const air=c.support==='air'||c.support==='water';
  const tx=W/2-s*(b.x0+b.x1)/2, ty=air?H/2-s*(b.y0+b.y1)/2:H-3-s*b.y1;
  return `translate(${f2(tx)} ${f2(ty)}) scale(${f2(s)})`;
}

/* 渲染宿主：每个宿主是一个 <g class="rigHost">，每帧重画 */
let uidSeq=0;
const hostList=[];
function makeHost(g,kind,clipName,prop,fit,held){
  const h={g,kind,prop,clip:clipFor(kind,clipName),phase:Math.random()*4000,uid:'u'+(++uidSeq),fit:!!fit,W:fit?fit.W:0,H:fit?fit.H:0,face:null,over:null,held:held||null};
  hostList.push(h);return h;
}
function fitHostIn(box,kind,clipName,W,H){
  box.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:visible"><g class="rigHost"></g></svg>`;
  return makeHost(box.querySelector('.rigHost'),kind,clipName,'none',{W,H});
}
function setOverride(h,clipName,ms,face){h.over={clip:clipFor(h.kind,clipName),until:performance.now()+ms,face:face||null};}
/* 标签跟着角色的头走：用同一套 skeleton + combo 变换算出头部在 item 里的像素位置，
   贴边时夹在画面内，并让气泡下沿的小尖继续指着头 */
/* 标签跟着角色的头走：用同一套 skeleton + combo 变换算出头部中心的像素位置，
   高度按每个物种的头大小 + 耳尖算；贴边夹在画面内，并让下沿的小尖继续指着头。
   每帧先把所有标签的位置收集起来，最后统一排一次，避免两个标签叠在一起看不清。 */
const labelQ=[];
/* 小鸟不走人形骨架，头的位置得按 birdFigure 的真实画法算：
   髋 + 身体轴 × 52k 是头心，头圆半径 35k，呆毛再高 11k → 头顶约在头心上方 43k。 */
function birdHeadTop(sk,pose,clip){
  const k=pose.scale, U=sk.upper*Math.PI/180;
  const LEG=72*k, fg=(sk.leftFoot.y+sk.rightFoot.y)/2;
  const flat=Math.abs(Math.sin(sk.rotation*Math.PI/180))>0.55;
  const dy=(String(clip||'')==='fly'||flat)?0:Math.max(-24*k,Math.min(fg-sk.hip.y-LEG+10*k,170*k));
  const cx=sk.hip.x+Math.sin(U)*52*k, cy=sk.hip.y+dy-Math.cos(U)*52*k;
  return {x:cx,y:cy-43*k};
}
function layoutLabel(h,sk,pose,c,t){
  const L=h.label;if(!L)return;
  const P=comboParams(h,c);
  const pro=LV.animals.propOf(h.kind), et=LV.animals.earTopOf(h.kind);
  const mix=0.22;
  let cx0,cy0,lift;
  if(h.kind==='bird'){
    const b=birdHeadTop(sk,pose,c.name);
    cx0=b.x;cy0=b.y;lift=13*L.sc;                // cy0 已经是头顶（含呆毛），只留一点点缝
  }else{
    cx0=sk.head.x+(sk.shoulder.x-sk.head.x)*mix;
    cy0=sk.head.y+(sk.shoulder.y-sk.head.y)*mix;
    const top=(47+et+13)*pro.headS/60;
    lift=60*top*pose.scale*P.s*L.sc+8;
  }
  const hx=P.a[0]+P.s*(cx0-P.r.x), hy=P.a[1]+P.s*(cy0-P.r.y);
  const x=110+(hx-110)*L.sc, y=184.5+(hy-184.5)*L.sc;
  L.w=L.el.offsetWidth||L.w||0;            // 每帧量一次，字体换行变了也能跟上
  const left=parseFloat(L.item.style.left)||0, top0=parseFloat(L.item.style.top)||0;
  /* topY 是相对 item 的局部坐标（写 style.top 用），stageY 是换算到舞台的坐标（判断互相遮挡用） */
  L.q={stageX:left+x, topY:y-lift, stageY:top0+y-lift};
  labelQ.push(L);
}
function applyLabels(){
  if(!labelQ.length)return;
  const GAP=8,MIN=10,MAX=1190,BH=38;            // BH：气泡高度，上下不交叠的就不用互相让位
  const list=labelQ.slice().sort((a,b)=>a.q.stageX-b.q.stageX);
  list.forEach(L=>{const h=(L.w||0)/2;L.ty=L.q.topY;L.sy=L.q.stageY;L.cur=Math.max(MIN+h,Math.min(MAX-h,L.q.stageX));});
  for(let pass=0;pass<3;pass++){
    /* 只跟"上下真的会撞"的标签让位：高处和低处各占各的位置，
       不会被推到离自己角色很远的空位上，小尖也就始终指着自己的头。 */
    for(let i=0;i<list.length;i++){
      const L=list[i],h=(L.w||0)/2;
      for(let j=i-1;j>=0;j--){
        const P=list[j],ph=(P.w||0)/2;
        if(Math.abs(L.sy-P.sy)>=BH)continue;
        if(L.cur-h<P.cur+ph+GAP)L.cur=Math.min(MAX-h,P.cur+ph+GAP+h);
      }
    }
    /* 一排实在塞不下（重词标签多），把后一个抬到上一排，宁可高一点也不叠字 */
    let raised=0;
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const A=list[i],B=list[j],ha=(A.w||0)/2,hb=(B.w||0)/2;
      if(Math.abs(B.sy-A.sy)>=BH)continue;
      if(Math.abs(B.cur-A.cur)<ha+hb+GAP){B.sy=A.sy-BH;B.ty-=BH;raised++;}
    }
    if(!raised)break;
  }
  for(const L of labelQ){
    const w=L.w||0,half=w/2,left=parseFloat(L.item.style.left)||0;
    L.el.style.left=(L.cur-left)+'px';
    L.el.style.top=L.ty+'px';
    L.el.style.transform='translate(-50%,-100%)';
    const tip=Math.max(12,Math.min(w-12,L.q.stageX-(L.cur-half)));
    L.el.style.setProperty('--tip',tip+'px');
  }
  labelQ.length=0;
}

function renderHost(h,now){
  const ov=h.over&&now<h.over.until?h.over:null;
  const c=ov?ov.clip:h.clip;
  if(c.rhythm){
    const cycle=((now+h.phase)%c.dur)/c.dur;
    const actionT=cycle<.78?(cycle/.78)*c.lastT:c.lastT;
    const raw=LV.sampleAction(c.rhythmId,actionT);
    const pose={...raw.pose,face:{...raw.pose.face,...(ov&&ov.face||{}),...(h.face||{})}};
    const frame={...raw,id:h.uid,pose};
    const drawHero=(pp,part)=>LV.animals.drawCharacter(pp,h.kind,part,c.name);
    const drawFriend=(pp,part)=>LV.animals.drawFriend(pp,h.kind,part);
    const theme=['bunny','shiba','frog'].includes(h.kind)?h.kind:'hero';
    let inner=SC.keyBody(c.rhythmId,frame,'hero',undefined,{drawHero,drawFriend,theme,hideGround:true});
    if(h.held)inner+=heldArt(h.held.def,h.held.colors);
    h.g.innerHTML=inner;
    const sk=RG.skeleton(pose);
    if(h.label)layoutLabel(h,sk,pose,c,c.lastT?actionT/c.lastT:0);
    h.g.setAttribute('transform',h.fit?fitTF(h,c):comboTF(h,c));
    return;
  }
  const t=((now+h.phase)%c.dur)/c.dur;
  const s=sampleClip(c,t),pose=s.pose;
  pose.face={...pose.face,...(ov&&ov.face||{}),...(h.face||{})};
  const sk=RG.skeleton(pose),ctx={kind:h.kind,uid:h.uid,prop:h.prop};
  const d=c.deco?c.deco({sk,pose,t,props:s.props,ctx}):null;
  const art=c.draw?c.draw({sk,pose,t,props:s.props,ctx}):LV.animals.drawCharacter(pose,h.kind,'all',c.name);
  let inner=(d?d.back:'')+art+(d?d.front:'');
  if(h.held)inner+=heldArt(h.held.def,h.held.colors);
  if(c.squash){const q=c.squash(t);inner=`<g transform="translate(480 676) scale(${f2(q[0])} ${f2(q[1])}) translate(-480 -676)">${inner}</g>`;}
  h.g.innerHTML=inner;
  if(h.label)layoutLabel(h,sk,pose,c,t);
  h.g.setAttribute('transform',h.fit?fitTF(h,c):comboTF(h,c));
}
let lastTick=0;
function frameLoop(ts){
  requestAnimationFrame(frameLoop);
  if(ts-lastTick<33)return;lastTick=ts;
  const now=performance.now();
  for(let i=hostList.length-1;i>=0;i--){
    const h=hostList[i];
    if(!h.g.isConnected){hostList.splice(i,1);continue;}
    if(h.g.closest('.hidden'))continue;
    renderHost(h,now);
  }
  applyLabels();
}
requestAnimationFrame(frameLoop);

/* 道具：back 在角色后面，front 盖住角色的下半身 */
const PROP_ART={
 chair:{back:`<rect x="52" y="44" width="96" height="78" rx="10" fill="#d79a5b" stroke="#8b5e37" stroke-width="5"/><rect x="44" y="112" width="112" height="20" rx="6" fill="#e8ad6c" stroke="#8b5e37" stroke-width="5"/><rect x="52" y="130" width="14" height="36" fill="#a5744c"/><rect x="134" y="130" width="14" height="36" fill="#a5744c"/>`},
 table:{front:`<rect x="14" y="46" width="172" height="20" rx="7" fill="#e0b57e" stroke="#9a6d43" stroke-width="5"/><rect x="30" y="66" width="15" height="120" fill="#a5744c"/><rect x="155" y="66" width="15" height="120" fill="#a5744c"/>`},
 box:{back:`<path d="M38 76 L100 58 L162 76 L100 96 Z" fill="#f0c98a" stroke="#b8864b" stroke-width="4"/><path d="M48 76 L100 63 L152 76 L100 89 Z" fill="#6b4424"/>`,
      front:`<path d="M38 76 L100 96 L100 158 L38 132 Z" fill="#d9a869" stroke="#b8864b" stroke-width="4"/><path d="M162 76 L100 96 L100 158 L162 132 Z" fill="#e6b879" stroke="#b8864b" stroke-width="4"/>`},
 bed:{back:`<rect x="18" y="106" width="164" height="44" rx="8" fill="#f4e3cf" stroke="#b69275" stroke-width="4"/><rect x="18" y="90" width="164" height="18" rx="8" fill="#fff8ee" stroke="#b69275" stroke-width="4"/><rect x="24" y="62" width="26" height="50" rx="6" fill="#d9b08c" stroke="#b69275" stroke-width="3"/><rect x="30" y="150" width="12" height="18" fill="#9a6d43"/><rect x="158" y="150" width="12" height="18" fill="#9a6d43"/>`},
 tree:{back:`<rect x="90" y="80" width="20" height="86" rx="6" fill="#a5744c"/><circle cx="100" cy="64" r="48" fill="#4ea15a"/><circle cx="66" cy="78" r="30" fill="#5caf65"/><circle cx="134" cy="78" r="30" fill="#5caf65"/><rect x="100" y="92" width="72" height="12" rx="6" fill="#a5744c" stroke="#8b5e37" stroke-width="3"/>`},
 sky:{back:`<path d="M22 132 q12 -22 30 -6 q14 -24 34 -4 q18 -16 30 6 q16 -4 20 12 H20 q-8 -8 2 -8Z" fill="#fff" opacity=".95" stroke="#dbeaf2" stroke-width="3"/><path d="M112 82 q10 -16 24 -4 q12 -16 26 2 q12 -2 14 10 H110 q-6 -6 2 -8Z" fill="#fff" opacity=".85"/>`},
 water:{back:`<ellipse cx="100" cy="126" rx="88" ry="34" fill="#7fd1ea" stroke="#cdeef8" stroke-width="5"/>`,
      front:`<path d="M12 126 Q100 116 188 126 Q190 150 170 152 Q100 166 30 152 Q10 150 12 126Z" fill="#7fd1ea" opacity=".55"/><path d="M22 124 q18 -8 36 0 t36 0 t36 0 t36 0" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>`},
 /* 草地：在真实草地上不能画成一块亮绿圆饼（像煎饼/水洼），改成"柔和落地阴影 + 一小丛细草" */
 grass:{back:`<ellipse cx="100" cy="132" rx="74" ry="18" fill="#2f6b39" opacity=".16"/><ellipse cx="100" cy="130" rx="44" ry="10" fill="#2f6b39" opacity=".12"/>`,
      front:`<path d="M46 131 q-3 -13 -9 -19 M62 132 q2 -16 7 -22 M78 132 q-2 -18 -3 -26 M96 132 q3 -20 9 -28 M114 132 q2 -14 8 -20 M132 131 q-2 -16 -7 -22 M150 132 q3 -12 8 -18" fill="none" stroke="#4f9e4e" stroke-width="4" stroke-linecap="round"/>`}
};
const propLayer=(inner,cls)=>`<div class="prop ${cls}"><svg viewBox="0 0 200 170" width="200" height="170">${inner}</svg></div>`;
const propOf=p=>{const m=modeOf();return (m==='action'||m==='noun'||m==='item')?'none':p.place.prop;};
function comboHTML(prop){
  const art=PROP_ART[prop]||{};
  return `<div class="combo">${art.back?propLayer(art.back,'back'):''}<div class="critter"><svg viewBox="0 0 210 190" width="210" height="190"><g class="rigHost"></g></svg></div>${art.front?propLayer(art.front,'front'):''}</div>`;
}

/* 常驻观众：4 个宿主，随 cheer/sigh 切换剪辑 */
const audHosts=AUDIENCES.map((a,i)=>fitHostIn(document.getElementById('aud'+(i+1)),a.kind,'idle',84,84));

/* ===== 单场景生成：答案和干扰项全部同屏 =====
   场景不是一块舞台布景，而是一片有纵深的草地：地平线在 y≈300，
   草地一直铺到画面下缘，花草按深度分远近、分大小、分浓淡。 */
const SCENE_H=506;
/* 远 → 近四档绿色，用来给草叶/花朵上色（远处偏冷偏淡，近处饱和） */
const DEPTH_GREEN=[['#d9efce','#c3e4b8'],['#a9d99c','#82c47e'],['#7fc273','#57a95a'],['#57a552','#3a8a42']];
const depthPair=d=>DEPTH_GREEN[Math.min(3,Math.max(0,Math.floor(d*4)))];
const depthZ=d=>4+Math.round(d*10);      // 远低近高：近处的元素压住远处的

/* 草叶：单片叶子，摆动角度写在 --lean 里，动画在此基础上左右摇 */
function bladeHTML(x,y,d,h,w){
  const c=depthPair(d);
  /* 远景（d<.3）的摇摆只有 2~3px，看不出来，索性不动：省掉一大批动画层 */
  const still=d<.3?' still':'';
  return '<i class="blade'+still+'" style="left:'+x.toFixed(1)+'px;bottom:'+(SCENE_H-y).toFixed(1)+'px;height:'+h.toFixed(1)+'px;width:'+w.toFixed(1)+'px;'
    +'background:linear-gradient('+c[0]+','+c[1]+');--lean:'+(Math.random()*18-9).toFixed(1)+'deg;'
    +'animation-duration:'+(2+Math.random()*3).toFixed(2)+'s;animation-delay:-'+(Math.random()*4).toFixed(2)+'s;z-index:'+depthZ(d)+'"></i>';
}
/* 小花点：3~5 朵 3px 的小花挤在一起，只用一个 div + 四个径向渐变圆点，不走 flowerSVG */
const DOTS_COLOR=[['#fff8e0','#ffe9a8'],['#ffe3ef','#ffc2dc'],['#fffdf6','#e8f4ff'],['#ffe9b0','#ffd07a']];
function flowerDotsHTML(x,y,d){
  const s=.5+.9*d, pw=(20*s).toFixed(1), ph=(15*s).toFixed(1);
  const c=DOTS_COLOR[Math.floor(Math.random()*DOTS_COLOR.length)];
  const dot=(px,py,r,col)=>'radial-gradient(circle '+r+'px at '+px+'% '+py+'%,'+col+' 99%,rgba(0,0,0,0) 100%) no-repeat';
  return '<i class="flowerDots" style="left:'+x.toFixed(1)+'px;bottom:'+(SCENE_H-y).toFixed(1)+'px;width:'+pw+'px;height:'+ph+'px;'
    +'background:'+dot(26,62,3,c[0])+','+dot(64,44,3,c[1])+','+dot(44,22,2.5,c[0])+','+dot(80,72,2.5,c[1])+';'
    +'--lean:'+(Math.random()*8-4).toFixed(1)+'deg;animation-duration:'+(3+Math.random()*3).toFixed(2)+'s;'
    +'animation-delay:-'+(Math.random()*5).toFixed(2)+'s;z-index:'+depthZ(d)+'"></i>';
}
/* 花：两种花型（雏菊 / 郁金香），花瓣是实体形状不是几个点 */
function flowerSVG(type,petal,core){
  if(type===0){
    let p='';
    for(let i=0;i<6;i++)p+='<ellipse cx="20" cy="10" rx="5.2" ry="8.6" transform="rotate('+(i*60)+' 20 20)" fill="'+petal+'"/>';
    return '<svg viewBox="0 0 40 40" width="40" height="40" overflow="visible"><path d="M20 22 L20 39" stroke="#4b9b52" stroke-width="2.4" stroke-linecap="round" fill="none"/>'+p+'<circle cx="20" cy="20" r="4.6" fill="'+core+'"/></svg>';
  }
  return '<svg viewBox="0 0 40 40" width="40" height="40" overflow="visible"><path d="M20 24 L20 39" stroke="#4b9b52" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
    +'<path d="M20 27 q-11 -4 -9 -16 q9 -2 11 10Z" fill="'+petal+'"/>'
    +'<path d="M20 27 q11 -4 9 -16 q-9 -2 -11 10Z" fill="'+petal+'"/>'
    +'<path d="M20 28 q-5 -8 -3 -17 q7 0 3 17Z" fill="'+core+'"/></svg>';
}
const FLOWER_SKIN=[[['#fffdf6','#ffd45e'],['#ffe3ef','#ffb3d1'],['#e8f4ff','#8fc7ef']],
                   [['#ffd0dc','#ffe27a'],['#ffc46b','#ff8f5a'],['#d9c2ff','#b48cf2']]];
function flowerHTML(x,y,d){
  const s=.45+.95*d;                                  // 远小近大
  const skin=FLOWER_SKIN[Math.random()<.5?0:1][Math.floor(Math.random()*3)];
  const px=(40*s).toFixed(1);
  return '<div class="flower" style="left:'+x.toFixed(1)+'px;bottom:'+(SCENE_H-y).toFixed(1)+'px;width:'+px+'px;height:'+px+'px;'
    +'animation-duration:'+(3+Math.random()*3).toFixed(2)+'s;animation-delay:-'+(Math.random()*5).toFixed(2)+'s;'
    +'--lean:'+(Math.random()*8-4).toFixed(1)+'deg;z-index:'+depthZ(d)+'">'+flowerSVG(Math.random()<.55?0:1,skin[0],skin[1])+'</div>';
}
/* 树：分层树冠（多团叠加 + 左上亮面 + 底部暗面）、变径树干、根下柔影椭球
   树干用填充路径而不是等宽 stroke：根部外扩、往上收细，才不会像一根插着的棍子；
   枝干端点全部落在树冠轮廓内部，避免"露在树冠外的枝杈残端"变成三脚架。 */
function treeHTML(x,baseY,s,tag){
  const id='tg'+tag;
  /* 最下面两团抬到 y≤150、半径 ≥46：圆润地包住树干顶端，树冠底边不再是直线 */
  const crown=[[120,110,72],[73,130,52],[168,128,50],[101,68,46],[154,74,42],[62,150,48],[178,148,46]];
  const blobs=crown.map(b=>'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="url(#'+id+'a)"/>').join('');
  const shade=[[122,168,44],[84,176,34],[164,172,32]].map(b=>'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="#2c723d" opacity=".4"/>').join('');
  const shine=[[97,84,34],[128,58,26],[68,114,24]].map(b=>'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="url(#'+id+'b)" opacity=".8"/>').join('');
  /* 树冠顶缘一圈亮边：太阳在右上，光从右上来 */
  const rim=[[120,44,44],[152,58,30]].map(b=>'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="#cdf0b6" opacity=".55"/>').join('');
  const TRUNK='M104 312 C 108 292 111 278 111 262 C 111 240 109 212 112 192 C 115 172 116 160 114 148 L 126 148 C 124 160 126 174 129 192 C 133 214 131 240 131 262 C 131 280 134 296 139 312 Z';
  return '<svg class="tree" viewBox="0 0 240 320" width="240" height="320" style="left:'+x+'px;bottom:'+(SCENE_H-8-baseY)+'px;transform:scale('+s+');transform-origin:50% 100%">'
    +'<defs>'
    +'<radialGradient id="'+id+'a" cx="36%" cy="24%" r="80%"><stop offset="0" stop-color="#b2e69a"/><stop offset="42%" stop-color="#5cb066"/><stop offset="100%" stop-color="#1f6b39"/></radialGradient>'
    +'<radialGradient id="'+id+'b" cx="32%" cy="20%" r="78%"><stop offset="0" stop-color="#d3f3b6"/><stop offset="55%" stop-color="#7ccd78"/><stop offset="100%" stop-color="#3b8a49"/></radialGradient>'
    +'<linearGradient id="'+id+'t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4426"/><stop offset="42%" stop-color="#b98252"/><stop offset="100%" stop-color="#5f3b22"/></linearGradient>'
    +'</defs>'
    +'<ellipse cx="120" cy="311" rx="96" ry="18" fill="#2e6b3a" opacity=".1"/>'
    +'<ellipse cx="120" cy="310" rx="52" ry="9" fill="#2e6b3a" opacity=".1"/>'
    +'<g class="swayTree">'
    +'<path d="'+TRUNK+'" fill="url(#'+id+'t)"/>'
    +'<path d="M107 310 C 111 288 112 276 112 260 C 112 238 110 212 113 192 C 115 174 116 160 115 149" stroke="rgba(58,34,16,.45)" stroke-width="3" fill="none" stroke-linecap="round"/>'
    +'<path d="M117 178 Q 98 156 86 132 M123 168 Q 144 150 156 128" stroke="url(#'+id+'t)" stroke-width="8" fill="none" stroke-linecap="round"/>'
    +blobs+shade+shine+rim
    +'</g></svg>';
}
function buildScenery(){
  const out=['<div class="sky"></div><div class="sun"></div>',
    '<div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>',
    '<div class="hill h1"></div><div class="hill h2"></div><div class="hill h3"></div>'];
  /* 草地本体：顶边是一条柔和曲线（不是硬直线），远处偏冷偏浅带雾感 */
  out.push('<svg class="groundSvg" viewBox="0 0 1200 218"><defs>'
    +'<linearGradient id="grGrad" x1="0" y1="0" x2="0" y2="1">'
    +'<stop offset="0" stop-color="#a8d99a"/><stop offset=".35" stop-color="#8ccd83"/><stop offset="1" stop-color="#488f4e"/>'
    +'</linearGradient>'
    +'<linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">'
    +'<stop offset="0" stop-color="#6cbd68"/><stop offset="1" stop-color="#26632f"/>'
    +'</linearGradient></defs>'
    +'<path d="M0 18 Q160 2 330 16 Q500 30 660 12 Q840 -4 1010 14 Q1110 24 1200 10 L1200 218 L0 218 Z" fill="url(#grGrad)"/></svg>');
  out.push(treeHTML(56,374,1.04,'a'));
  out.push(treeHTML(482,320,.72,'b'));
  out.push(treeHTML(954,354,.94,'c'));
  /* 草叶：一丛 3~4 片，丛与丛之间随机撒满整片草地。
     d 用 pow(.72) 往近处偏一点：近景密、远景稀（远景还更淡），既"铺满"又不糊。 */
  for(let c=0;c<72;c++){
    const d=Math.pow(Math.random(),.72), y=306+196*Math.pow(d,.8), x=Math.random()*1200;
    const n=3+Math.floor(Math.random()*2);
    for(let i=0;i<n;i++){
      const bd=Math.min(1,Math.max(0,d+(Math.random()*.08-.04)));
      out.push(bladeHTML(x+Math.random()*22-11,y+Math.random()*8-4,bd,(10+26*bd)*(.7+Math.random()*.6),2+2.2*bd));
    }
  }
  for(let i=0;i<46;i++){
    const d=Math.pow(Math.random(),.72);
    out.push(flowerHTML(10+Math.random()*1180,310+190*Math.pow(d,.85),d));
  }
  /* 12 处小花点：填满中段纯绿的地方，比一朵朵画花便宜得多 */
  for(let i=0;i<12;i++){
    const d=Math.pow(Math.random(),.7);
    out.push(flowerDotsHTML(16+Math.random()*1170,318+180*Math.pow(d,.85),d));
  }
  /* 中景遮挡层：少量中等高度的草，让最远的角色被草稍微挡住一点（克制，不挡脸） */
  for(let i=0;i<5;i++){
    const x=90+i*250+Math.random()*50, y=404+Math.random()*42, h=20+Math.random()*10;
    for(let k=0;k<3;k++){
      out.push('<i class="blade" style="left:'+(x+k*6-6).toFixed(1)+'px;bottom:'+(SCENE_H-y-(k%2)*3).toFixed(1)+'px;height:'+(h-k*3).toFixed(1)+'px;width:'+(4.2+Math.random()*.8).toFixed(1)+'px;'
        +'background:linear-gradient(#78c06f,#3f8f45);--lean:'+(Math.random()*22-11).toFixed(1)+'deg;'
        +'animation-duration:'+(3.4+Math.random()*1.6).toFixed(2)+'s;animation-delay:-'+(Math.random()*3).toFixed(2)+'s;z-index:9"></i>');
    }
  }
  /* 前景框景：更高的草叶与大叶片压住画面下缘，制造"站在草丛里"的纵深 */
  for(let i=0;i<24;i++){
    out.push('<i class="blade" style="left:'+(i*52+Math.random()*26-8).toFixed(1)+'px;bottom:'+(Math.random()*12-7).toFixed(1)+'px;height:'+(50+Math.random()*34).toFixed(1)+'px;width:'+(6+Math.random()*3).toFixed(1)+'px;'
      +'background:linear-gradient(#53a656,#245f2d);--lean:'+(Math.random()*26-13).toFixed(1)+'deg;'
      +'animation-duration:'+(3.6+Math.random()*2.2).toFixed(2)+'s;animation-delay:-'+(Math.random()*4).toFixed(2)+'s;z-index:12"></i>');
  }
  /* 两片入画的小叶只压角，不许进画面中心（大了会变成"绿色小船"，还会挡住椅子上的角色） */
  out.push('<svg class="fgLeaf" viewBox="0 0 220 130" width="190" height="112" style="left:-70px;bottom:-46px;transform:rotate(-13deg);opacity:.95;z-index:12">'
    +'<path d="M6 126 C 30 52 86 14 214 6 C 190 78 138 122 6 126 Z" fill="url(#leafGrad)"/>'
    +'<path d="M14 120 C 70 96 142 60 206 14" stroke="rgba(255,255,255,.16)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
  out.push('<svg class="fgLeaf" viewBox="0 0 220 130" width="190" height="112" style="right:-78px;bottom:-46px;transform:rotate(12deg) scaleX(-1);opacity:.95;z-index:12">'
    +'<path d="M6 126 C 30 52 86 14 214 6 C 190 78 138 122 6 126 Z" fill="url(#leafGrad)"/>'
    +'<path d="M14 120 C 70 96 142 60 206 14" stroke="rgba(255,255,255,.16)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>');
  /* 雾带压在草地上缘，把远处草和远山分开 */
  out.push('<div class="fogBand"></div>');
  return out.join('');
}
scene.innerHTML=buildScenery();

/* ===== 深度场：d∈[0,1] 决定落点、大小与遮挡层级 =====
   脚底 336（最远）→ 500（最近）；越近横向越宽，形成透视收敛；
   缩放 0.46 → 1.08；z-index 4..14（远低近高，近的遮远的）。 */
function depthSpot(d){
  const s=.46+.62*d, ay=336+164*d;
  const lo=70+130*(1-d), hi=1130-130*(1-d);
  let ax=lo+Math.random()*(hi-lo);
  /* 道具/角色最宽到盒子两边，太贴边会被取景框切掉，往里收一点 */
  const pad=112*s+6;
  ax=Math.max(pad,Math.min(1200-pad,ax));
  return {ax:ax,ay:ay,s:s,d:d,z:depthZ(d)};
}
/* 天空带：只有 fly（语义上只可能是鸟），层级压在云之上、草地之下。
   注意 ay 是"盒子锚点"而不是鸟的身体：鸟的画法把身体锚在盒子局部 y=58 处
   （ANCH.sky.air），所以要用"身体中心"反推 ay，否则近处的大鸟会飞出画面顶部。 */
function skySpot(d){
  const s=.30+.32*d;
  const bodyY=76+118*d;                       // 鸟身中心：远高近低，始终在地平线之上
  /* d→1 时反推出来的 ay 是 300.07，会踩出天空带外沿，夹到 299 */
  return {ax:0,ay:Math.min(299,bodyY+184.5-126.5*s),s:s,d:d,z:1+Math.round(d*2)};
}
/* 视觉包围盒：只看锚点距离会把「坐在椅子上的猫」和「盒子里的猫」摞成罗汉，
   因为床/盒子/椅子本身就有 90~130px 高。所以按矩形相交判定，
   每边内缩 8px 当容差（相邻但不真正相压是允许的）。 */
function itemBox(sp,hf){
  const w=105*sp.s, h=(hf||205)*sp.s;
  return {x0:sp.ax-w+8, x1:sp.ax+w-8, y0:sp.ay-h+8, y1:sp.ay-8};
}
function boxOverlap(a,b){
  const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0);
  const h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);
  return (w>0&&h>0)?w*h:0;
}
function groundOverlap(spots,hf){
  let sum=0;
  for(let i=0;i<spots.length;i++){
    const a=itemBox(spots[i],hf[i]);
    for(let j=i+1;j<spots.length;j++)sum+=boxOverlap(a,itemBox(spots[j],hf[j]));
  }
  return sum;
}
/* 兜底：把角色沿横向整段铺开、缝隙均分 —— 一定能放下，不会叠。
   横向顺序打散（不按深度排），否则大小单调递增会变成"排队"，反而更假。 */
function packGround(spots){
  const idx=shuffle(spots.map((sp,i)=>i));
  const total=idx.reduce((m,i)=>m+210*spots[i].s,0);
  const gap=Math.max(12,(1200-40-total)/Math.max(1,idx.length));
  let x=20+gap/2;
  idx.forEach(i=>{
    const w=210*spots[i].s, pad=112*spots[i].s+6;
    spots[i].ax=Math.max(pad,Math.min(1200-pad,x+w/2));
    x+=w+gap;
  });
  return spots;
}
/* 分层抽样：把 [0,1] 等分成 n 段各取一个 d 再打散。
   各自独立随机会出现"5 个人挤在同一条深度带、大小几乎一样"像排队的情况；
   分层之后必然有人远、有人近，近大远小一眼可见。拒绝采样与兜底逻辑不变。 */
function stratify(n){
  const out=[];
  for(let i=0;i<n;i++)out.push((i+Math.random())/n);
  return shuffle(out);
}
/* 草地角色：拒绝采样保证包围盒互不相交；实在抽不出来时挑重叠面积最小的一轮，再硬铺开 */
function spreadGround(n,hf){
  let best=null,bestSum=Infinity;
  for(let tries=0;tries<400;tries++){
    const ds=stratify(n),spots=[];
    for(let i=0;i<n;i++)spots.push(depthSpot(ds[i]));
    const sum=groundOverlap(spots,hf);
    if(sum===0)return spots;
    if(sum<bestSum){bestSum=sum;best=spots;}
  }
  return packGround(best);
}
function assignSpots(placements){
  const grounded=[],flies=[];
  placements.forEach(p=>(p.pose==='fly'?flies:grounded).push(p));
  /* 躺姿（sleep_lie）只占 150 高，其余按 205 保守估 */
  const hf=grounded.map(p=>{
    const c=clipFor(p.noun?p.noun.kind:'hero',variantOf(p.pose,propOf(p)));
    return c&&c.support==='lie'?150:205;
  });
  const gs=spreadGround(grounded.length,hf);
  grounded.forEach((p,i)=>{p.spot=gs[i];});
  /* 两只鸟横向分开，别叠在一起 */
  const bands=[[80,530],[670,1120]];
  flies.forEach((p,i)=>{
    const sp=skySpot(Math.random());
    const band=bands[Math.min(i,bands.length-1)];
    sp.ax=band[0]+Math.random()*(band[1]-band[0]);
    p.spot=sp;
  });
}
function rand(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* 连续 12 张；没有命数、没有倒计时，只有"拍对了几张"和"一次就拍对几张" */
let game={round:0,stageScore:0,total:0,perfect:0,target:null,items:[],
          state:'menu',attempts:0,hinted:false,recent:[],wrongs:[]};

/* ============================================================
   单局生命周期（依据《L0 小游戏设计与提案规范》第五节）
   入口 → 12 张连续线索（认角色 / 看动作 / 找位置 / 全都拍）→ 结算 → 星星
   - 每张一条线索、一组同屏 5 个候选；不计时、不扣命，拍错只做教学反馈后原地再来
   - 结算只保留"完赛"一种：拍对数、一次就拍对、错过的词
   - 星星：只给首胜，重玩只记最好成绩
   ============================================================ */
const SAVE_KEY='ispy_master_save_v1';

function loadSave(){try{const o=JSON.parse(localStorage.getItem(SAVE_KEY));return o&&typeof o==='object'?{cleared:!!o.cleared,best:o.best|0}:{cleared:false,best:0};}catch(e){return {cleared:false,best:0};}}
function saveSave(o){try{localStorage.setItem(SAVE_KEY,JSON.stringify(o));}catch(e){}}
function modeOf(){return ROUND_PLAN[game.round]||'full';}
function clueEn(t,mode){
  if(mode==='item')return t.item.w;
  if(mode==='noun')return t.noun.w;
  if(mode==='action')return t.noun.w+' '+t.verb.w;
  if(mode==='place')return t.noun.w+' '+t.place.w;
  return t.noun.w+' '+t.verb.w+' '+t.place.w;
}
const PROG={'wake-up':'waking up',look:'looking',see:'seeing',watch:'watching',listen:'listening',sing:'singing',play:'playing',draw:'drawing',eat:'eating',drink:'drinking',sleep:'sleeping',wash:'washing',sit:'sitting',stand:'standing',walk:'walking',run:'running',jump:'jumping',fly:'flying',go:'going',come:'coming',stop:'stopping',find:'finding',give:'giving',help:'helping',clean:'cleaning',cut:'cutting',dig:'digging',ride:'riding',thank:'thanking',kick:'kicking',welcome:'welcoming',open:'opening',close:'closing',roll:'rolling',hug:'hugging',kiss:'kissing',swim:'swimming',lose:'losing',start:'starting',wake:'waking up'};
function clueZh(t,mode){
  if(mode==='item')return t.item.zh;
  if(mode==='noun')return t.noun.zh;
  if(mode==='action')return t.noun.zh+'在'+t.verb.zh;
  if(mode==='place')return t.noun.zh+'在'+t.place.zh.replace(/^在/,'');
  return t.noun.zh+'在'+t.place.zh.replace(/^在/,'')+'，正在'+t.verb.zh;
}

/* ---- 场景：答案与干扰项同屏，每个干扰项只与目标差一项 ---- */
function diffVariants(t,mode){
  const out=[],seen={};
  const key=o=>o.noun.w+'|'+o.pose+'|'+o.place.prop;
  const add=(o,cat)=>{
    if(o.noun.w===t.noun.w&&o.pose===t.verb.pose&&o.place.prop===t.place.prop)return;
    if(seen[key(o)])return;
    if(!validCombo(o.noun.kind,o.pose,o.place.prop))return;
    seen[key(o)]=1;o.cat=cat;out.push(o);
  };
  // 名词关（练习）：同一个姿势，只换是谁
  if(mode==='noun'){
    NOUNS.filter(n=>n.w!==t.noun.w).forEach(n=>add({noun:n,pose:'stand',place:t.place},'noun'));
    return out;
  }
  // 差「做什么」：谁与哪里都不变
  if(mode!=='place')VERBS.map(v=>v.pose).filter(p=>p!==t.verb.pose).forEach(p=>{
    if(validCombo(t.noun.kind,p,t.place.prop))add({noun:t.noun,pose:p,place:t.place},'verb');
  });
  // 差「在哪里」：谁与做什么都不变
  if(mode!=='action')PLACES.filter(p=>p.prop!==t.place.prop).forEach(p=>{
    if(validCombo(t.noun.kind,t.verb.pose,p.prop))add({noun:t.noun,pose:t.verb.pose,place:p},'place');
  });
  // 差「谁」：动作与位置都不变
  NOUNS.filter(n=>n.w!==t.noun.w).forEach(n=>{
    if(validCombo(n.kind,t.verb.pose,t.place.prop))add({noun:n,pose:t.verb.pose,place:t.place},'noun');
  });
  return out;
}
function buildScene(count){
  if(modeOf()==='item')return buildItemScene(count);
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];
  const t=game.target,mode=modeOf(),placements=[];
  placements.push({noun:t.noun,pose:t.verb.pose,place:t.place,target:true});
  /* 干扰项按“换动作 / 换位置 / 换谁”三类轮流取，避免整屏都是同一种动物 */
  const pool=diffVariants(t,mode),byCat={verb:[],place:[],noun:[]};
  pool.forEach(o=>{if(byCat[o.cat])byCat[o.cat].push(o);});
  Object.keys(byCat).forEach(k=>shuffle(byCat[k]));
  /* 天空只留两只鸟：多出来的飞行动作一律不取（同一题里飞=鸟） */
  const flyCount=()=>placements.filter(p=>p.pose==='fly').length;
  const catOrder=(mode==='noun')?['noun']:['verb','place','noun'];
  for(let i=0;placements.length<count&&i<count*4;i++){
    const arr=byCat[catOrder[i%catOrder.length]];
    while(arr&&arr.length){
      const o=arr.shift();
      if(o.pose==='fly'&&flyCount()>=2)continue;
      placements.push(o);break;
    }
  }
  const used={};
  placements.forEach(p=>{used[p.noun.w+'|'+p.pose+'|'+p.place.prop]=1;});
  if(placements.length<count){
    // 补位也只准「恰好差一项」：差两项会让题目变简单，绝不放宽
    const allowVerb=(mode==='action'||mode==='full'),allowPlace=(mode==='place'||mode==='full');
    const rest=COMBOS.map(c=>{
      const o={noun:c.noun,pose:c.verb.pose,place:c.place};
      const dn=o.noun.w!==t.noun.w,dv=o.pose!==t.verb.pose,dp=o.place.prop!==t.place.prop;
      const d=(dn?1:0)+(dv?1:0)+(dp?1:0);
      const ok=(dn&&!dv&&!dp)||(dv&&allowVerb&&!dn&&!dp)||(dp&&allowPlace&&!dn&&!dv);
      return {o,d,ok};
    }).filter(x=>x.ok&&x.d===1).sort((a,b)=>a.d-b.d);
    let i=0;
    while(placements.length<count&&i<rest.length){
      const o=rest[i++].o,k=o.noun.w+'|'+o.pose+'|'+o.place.prop;
      if(used[k])continue;
      if(o.pose==='fly'&&flyCount()>=2)continue;
      used[k]=1;placements.push(o);
    }
  }
  /* 布点：目标与干扰项走同一套规则（同样随机、同样避让），不许把答案摆得特别显眼或特别隐蔽 */
  assignSpots(placements);
  shuffle(placements).forEach((p,idx)=>{
    const sp=p.spot,el=document.createElement('div');
    el.className='item';
    el.dataset.idx=idx;el.dataset.pose=p.pose;
    /* .combo 的 transform-origin 是 50% 90%（局部 110 / 184.5）。缩放不会挪动这个原点，
       所以把盒子左上角放在 (ax-110, ay-184.5)，锚点就精确落在 (ax, ay) 上。 */
    el.style.left=(sp.ax-110).toFixed(1)+'px';el.style.top=(sp.ay-184.5).toFixed(1)+'px';
    el.style.zIndex=sp.z;
    /* 答案标记只放在 dataset 里（测试/无障碍用），气泡文案不带星号，免得 hover 就露答案 */
    if(p.target)el.dataset.target='1';
    const label=p.noun.w+(mode==='noun'||mode==='place'?'':' · '+POSE_WORD[p.pose])+(mode==='noun'||mode==='action'?'':' · '+p.place.w);
    el.innerHTML=comboHTML(propOf(p))+`<div class="bubble">${label}</div>`;
    const combo=el.querySelector('.combo');
    combo.style.transform='scale('+sp.s.toFixed(3)+')';combo.style.transformOrigin='50% 90%';
    scene.appendChild(el);
    p.el=el;p.host=makeHost(el.querySelector('.rigHost'),p.noun.kind,mode==='noun'?'idle':variantOf(p.pose,propOf(p)),propOf(p),null);
    p.host.label={el:el.querySelector('.bubble'),item:el,sc:sp.s,w:0};
    game.items.push(p);
    el.addEventListener('click',()=>onShoot(p));
  });
  game.targetItem=placements.find(p=>p.target);
}

/* item 题：同一只动物，5 件互不相同的物品；整屏只掷一次骰子决定偶发变色。 */
function buildItemScene(count){
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];
  const t=game.target,placements=[];
  const defs=[t.item].concat(shuffle(HELD.filter(h=>h.w!==t.item.w)).slice(0,count-1));
  const useAlt=Math.random()<0.3,altAt=useAlt?Math.floor(Math.random()*defs.length):-1;
  const palette=defs.map((d,i)=>(i===altAt&&d.alt)?d.alt:d.main);
  defs.forEach((d,i)=>placements.push({noun:t.noun,pose:'hold',place:t.place,
    held:{def:d,colors:palette[i]},target:d.w===t.item.w}));
  assignSpots(placements);
  shuffle(placements).forEach((p,idx)=>{
    const sp=p.spot,el=document.createElement('div');
    el.className='item';
    el.dataset.idx=idx;el.dataset.pose='hold';
    el.style.left=(sp.ax-110).toFixed(1)+'px';el.style.top=(sp.ay-184.5).toFixed(1)+'px';
    el.style.zIndex=sp.z;
    if(p.target)el.dataset.target='1';
    const label=p.held.def.w;
    el.innerHTML=comboHTML('none')+`<div class="bubble">${label}</div>`;
    const combo=el.querySelector('.combo');
    combo.style.transform='scale('+sp.s.toFixed(3)+')';combo.style.transformOrigin='50% 90%';
    scene.appendChild(el);
    p.el=el;p.host=makeHost(el.querySelector('.rigHost'),p.noun.kind,'hold','none',null,p.held);
    p.host.label={el:el.querySelector('.bubble'),item:el,sc:sp.s,w:0};
    game.items.push(p);
    el.addEventListener('click',()=>onShoot(p));
  });
  game.targetItem=placements.find(p=>p.target);
}

/* ---- 反馈 ---- */
function toast(text,type,ms){toastEl.textContent=text;toastEl.className='show'+(type?' '+type:'');clearTimeout(toastEl._t);toastEl._t=setTimeout(()=>toastEl.className='',ms||1700);}
function audience(mode){
  const cheer=mode==='cheer';
  audHosts.forEach((h,i)=>{const el=document.getElementById('aud'+(i+1));h.clip=CLIPS[cheer?'cheer':'sad'];el.classList.toggle('cheer',cheer);el.classList.toggle('sigh',!cheer);});
  setTimeout(()=>{audHosts.forEach(h=>{h.clip=CLIPS.idle;});document.querySelectorAll('.aud').forEach(e=>e.classList.remove('cheer','sigh'));},cheer?1900:1000);
}
function stars(){for(let i=0;i<14;i++){const s=document.createElement('div');s.className='spark';s.style.left=(180+Math.random()*920)+'px';s.style.top=(170+Math.random()*260)+'px';s.style.animationDelay=(Math.random()*.25)+'s';s.textContent=rand(['⭐','✨','🌟']);$('#viewfinder').appendChild(s);setTimeout(()=>s.remove(),1600);}}
function doFlash(){flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');}
function showBubble(el,on){const b=el&&el.querySelector('.bubble');if(b)b.style.opacity=on?'1':'';}
function clearFocus(){
  document.querySelectorAll('#scene .item').forEach(e=>{
    e.classList.remove('focused','hint','shake','pop');
    showBubble(e,false);
  });
}

/* ---- 参考卡与题面 ---- */
function renderRef(t,mode){
  if(mode==='item'){
    $('#wNoun').textContent=t.item.w;$('#zNoun').textContent=t.item.zh;
    $('#colPlace').style.display='none';$('#colAct').style.display='none';
    $('#sep1').style.display='none';$('#sep2').style.display='none';
    $('#poseIcon').innerHTML=`<svg width="80" height="80" viewBox="380 318 200 200" style="overflow:visible">${heldArt(t.item,t.item.main)}</svg>`;
    return;
  }
  $('#wNoun').textContent=t.noun.w;$('#zNoun').textContent=t.noun.zh;
  const noMod=mode==='action'||mode==='noun';
  $('#colPlace').style.display=noMod?'none':'flex';
  $('#sep1').style.display=noMod?'none':'block';
  $('#sep2').style.display=mode==='full'?'block':'none';
  $('#colAct').style.display=(mode==='place'||mode==='noun')?'none':'flex';
  $('#wAct').textContent=t.verb.w;$('#zAct').textContent=t.verb.zh;
  if(mode!=='action'){$('#wPlace').textContent=t.place.w;$('#zPlace').textContent=t.place.zh;}
  previewHost($('#poseIcon'),t,mode,80,80);
}
function renderInstruction(t,mode){
  if(mode==='item'){$('#instruction').innerHTML='找到 <b>'+t.item.w+'（'+t.item.zh+'）</b>，谁手里拿着它？拍下它！';return;}
  let ins='找到 <b>'+t.noun.zh+'（'+t.noun.w+'）</b>';
  if(mode==='noun'){$('#instruction').innerHTML=ins+'，就在画面里，拍下它！';return;}
  if(mode!=='action')ins+=' 在 <b>'+t.place.w+'（'+t.place.zh+'）</b>';
  if(mode!=='place')ins+='，正在 <b>'+t.verb.zh+'（'+t.verb.w+'）</b>';
  $('#instruction').innerHTML=ins+'，就在画面里，拍下它！';
}

/* ===== 进度与幕间 ===== */
function updateProgress(){
  $('#levelInfo').innerHTML='第 '+(game.round+1)+' / '+ROUND_PLAN.length+' 张';
  $('#levelProgress .lab').textContent='拍照进度';
  $('#dots').innerHTML=Array.from({length:ROUND_PLAN.length},(_,i)=>'<div class="pdot '+(i<=game.round?'done':'')+'"></div>').join('');
}
/* 分站幕间横幅已取消；DOM 保留，函数留成安全空实现（不会被调用） */
function showBanner(n,cb){if(cb)cb();}

/* ===== 出题 ===== */
function makeTarget(c){
  game.recent.push(c.noun.w+'|'+c.verb.w+'|'+c.place.prop);
  if(game.recent.length>10)game.recent.shift();
  return {noun:c.noun,verb:c.verb,place:c.place};
}
/* 抽题时保证“只差一项”的干扰项够用：frog swim 只有 water 一个合法位置，
   放在找位置那站就会凑不满，所以先把候选按可用干扰项数筛一遍。 */
/* item 题的答案：一件物品 + 同一种非鸟类动物；最近出过的物品不重复。 */
function makeItemTarget(){
  const kinds=NOUNS.filter(n=>n.kind!=='bird');
  let pool=HELD.filter(h=>game.recent.indexOf('item|'+h.w)<0);
  if(!pool.length)pool=HELD;
  const item=rand(pool),noun=rand(kinds);
  game.recent.push('item|'+item.w);if(game.recent.length>10)game.recent.shift();
  return {noun:noun,verb:VERBS.find(v=>v.pose==='stand'),place:PLACES.find(p=>p.prop==='grass'),item:item};
}
function pickTarget(){
  const mode=modeOf();
  if(mode==='item')return makeItemTarget();
  const placeCount=pose=>PLACES.filter(p=>(PLACE_VERBS[p.prop]||[]).indexOf(pose)>=0).length;
  let pool=COMBOS.filter(c=>validCombo(c.noun.kind,c.verb.pose,c.place.prop));
  if(mode==='action')pool=pool.filter(c=>['fly','swim'].indexOf(c.verb.pose)<0);
  /* 认角色那张只换"是谁"：目标自己也用站姿，和干扰项完全同款，全靠认动物 */
  if(mode==='noun')pool=pool.filter(c=>c.verb.pose==='stand');
  /* 找位置：只出"该动作在 ≥3 个地点都合法"的题，否则凑不满只差地点的干扰项 */
  if(mode==='place')pool=pool.filter(c=>placeCount(c.verb.pose)>=3);
  /* 任何题型都要求同屏能凑满 5 个"恰好差一项"的候选；凑不满的题直接不出，
     绝不靠"差两项"的补位把题变简单。 */
  pool=pool.filter(c=>diffVariants({noun:c.noun,verb:c.verb,place:c.place},mode).length>=4);
  const fresh=pool.filter(c=>game.recent.indexOf(c.noun.w+'|'+c.verb.w+'|'+c.place.prop)<0);
  if(fresh.length)pool=fresh;
  return makeTarget(rand(pool));
}

/* ===== 一张接一张：出题 → 立刻读词 → 马上开找（没有遮罩、没有停留） ===== */
function ask(){
  game.attempts=0;game.hinted=false;
  const t=game.target,mode=modeOf();
  renderRef(t,mode);renderInstruction(t,mode);
  /* 认角色那张考"听到 bear → 认出 bear 这个词"，所以那张五个词标签常显 */
  scene.classList.toggle('nounStage',mode==='noun'||mode==='item');
  buildScene(5);
  game.state='playing';
  speakSeq([clueEn(t,mode)]);   // 题目阶段必须听到词：这是"先听再找"的教学前提
  SFX.focus();
}

/* ===== 开局 / 下一张 ===== */
/* 结算/回菜单时清场：否则鼠标停在最后拍的角色上，item 会带着词标签浮在卡片之上；
   顺便把上一局的残留清干净。hostList 每帧会自己剔除已断开的宿主，不用手清。 */
function clearSceneItems(){
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];game.targetItem=null;
}
function startGame(){
  game.round=0;game.stageScore=0;game.total=0;game.perfect=0;
  game.wrongs=[];game.recent=[];game.attempts=0;game.hinted=false;
  initAudio();startBGM();duckBGM(false);
  $('#menu').classList.add('hidden');$('#result').classList.add('hidden');
  /* 参考卡先清空静态占位（bear / on the chair / sleep），等 renderRef() 按当前题重新填。 */
  ['#wNoun','#zNoun','#wPlace','#zPlace','#wAct','#zAct','#instruction'].forEach(sel=>{
    const el=$(sel);if(el)el.textContent='';
  });
  ['#colPlace','#colAct','#sep1','#sep2'].forEach(sel=>{const el=$(sel);if(el)el.style.display='none';});
  $('#poseIcon').innerHTML='';
  updateProgress();
  game.target=pickTarget();ask();
}
function nextRound(){
  if(game.round+1>=ROUND_PLAN.length)return settle();
  game.round++;
  updateProgress();
  game.target=pickTarget();
  ask();
}

/* ===== 判定 ===== */
function matches(item){
  const t=game.target,mode=modeOf();
  if(mode==='item')return !!(item.held&&item.held.def.w===t.item.w);
  if(item.noun.w!==t.noun.w)return false;
  if(mode==='noun')return true;
  if(mode!=='action'&&item.place.prop!==t.place.prop)return false;
  if(mode!=='place'&&item.pose!==t.verb.pose)return false;
  return true;
}
function onShoot(item){if(game.state!=='playing')return;if(matches(item))success();else wrong(item);}

function success(){
  game.state='feedback';doFlash();SFX.shutter();SFX.correct();
  const mode=modeOf(),t=game.target;
  audience('cheer');stars();game.targetItem.el.classList.add('pop','focused');
  /* 只记两件事：一共拍对几张、"一次就拍对"几张（拍错再拍到的不算） */
  game.stageScore++;game.total++;
  if(game.attempts===0)game.perfect++;
  updateProgress();
  const said=clueEn(t,mode);
  toast('📸 咔嚓！','good',900);
  setTimeout(()=>{SFX.cheer();toast('🔊 '+said,'',1350);speakSeq([said,'Nice shot!']);},240);
  setTimeout(()=>{cutCover.classList.remove('go');void cutCover.offsetWidth;cutCover.classList.add('go');SFX.shutter();},2550);
  setTimeout(()=>{clearFocus();nextRound();},2870);
}

/* 拍错的教学三段式：错在哪 → 正确是什么 → 下一步（不扣命、不换题、不重建场景） */
function diffHint(item,t,mode){
  if(mode==='item')return item.held?('That is '+item.held.def.w+' · 那是'+item.held.def.zh):'Not this one · 再看看';
  if(item.noun.w!==t.noun.w)return 'That is '+item.noun.w+' · 那是'+item.noun.zh;
  if(mode!=='place'&&item.pose!==t.verb.pose){
    const v=VERBS.find(x=>x.pose===item.pose);
    return 'He is '+(PROG[item.pose]||item.pose)+' · 它在'+((v&&v.zh)||item.pose);
  }
  if(mode!=='action'&&item.place.prop!==t.place.prop)return 'He is '+item.place.w+' · 它在'+item.place.zh.replace(/^在/,'');
  return 'Not this one · 再看看';
}
function wrong(item){
  if(game.state!=='playing')return;
  game.state='feedback';
  const t=game.target,mode=modeOf();
  game.attempts++;SFX.shutter();setTimeout(()=>{SFX.wrong();audience('sigh');},150);
  // 1) 错在哪：把拍错的那只亮出来说清楚
  item.el.classList.add('shake','focused');showBubble(item.el,true);
  const what=diffHint(item,t,mode);
  toast('❌ '+what,'bad',1500);speak(what);
  // 2) 正确是什么：高亮目标并朗读正确线索
  setTimeout(()=>{
    item.el.classList.remove('shake','focused');showBubble(item.el,false);   // 第二阶段只留正确答案亮着
    if(game.targetItem){game.targetItem.el.classList.add('hint','focused');showBubble(game.targetItem.el,true);}
    toast('✅ '+clueZh(t,mode)+' · '+clueEn(t,mode),'',1900);speakSeq([clueEn(t,mode)]);
  },1150);
  // 3) 下一步：收掉高亮，回到同一题继续找
  setTimeout(()=>{
    clearFocus();
    game.wrongs.push(clueEn(t,mode));
    game.state='playing';
  },2600);
}
function useHint(){
  if(game.state!=='playing'||game.hinted)return;
  game.hinted=true;game.targetItem.el.classList.add('hint','focused');
  toast('💡 看闪烁的角色！就是它','',2000);speak('Look at the shining one!');
}

/* ===== 结算：只有"拍完全场"一种结果 ===== */
function settle(){
  game.state='over';
  clearSceneItems();
  const save=loadSave();
  duckBGM(true);
  SFX.win();stars();setTimeout(()=>SFX.star(),520);
  const first=!save.cleared;
  save.cleared=true;
  save.best=Math.max(save.best||0,game.perfect);saveSave(save);
  $('#resTitle').textContent='太棒了！';
  $('#champion').textContent='🏆 摄影大师 · 一共拍对 '+game.total+' 张';
  $('#starRow').innerHTML='<div class="bigStar on">⭐</div><div class="starCap">'+(first?'得到 1 颗星':('最好成绩 '+save.best+' 张一次拍对'))+'</div>';
  const wrongs=[...new Set(game.wrongs)].slice(-6);   // 错词去重后回放
  $('#resultList').innerHTML=
    '<div class="resRow win"><span class="rk">📸</span><span>一共拍对</span><span class="sc">'+game.total+' 张</span></div>'+
    '<div class="resRow"><span class="rk">🎯</span><span>一次就拍对</span><span class="sc">'+game.perfect+' 张</span></div>'+
    (wrongs.length?'<div class="resRow"><span class="rk">🔊</span><span>再听一遍<small>'+wrongs.join(' · ')+'</small></span></div>':'');
  $('#result').classList.remove('hidden');
}

/* ===== 启动与按钮 ===== */
function backToMenu(){
  game.state='menu';
  clearSceneItems();
  $('#result').classList.add('hidden');$('#menu').classList.remove('hidden');duckBGM(false);
  $('#dots').innerHTML='';
  audience('cheer');
}
$('#startBtn').addEventListener('click',()=>{SFX.btn();startGame();});
$('#againBtn').addEventListener('click',()=>{SFX.btn();startGame();});
$('#homeBtn').addEventListener('click',()=>{SFX.btn();backToMenu();});
$('#hintBtn').addEventListener('click',()=>{SFX.btn();useHint();});
/* ===== 音频解锁与静音开关 ===== */
function unlockAudio(){
  initAudio();
  if(!bgmPlaying)startBGM();
  const b=$('#soundBtn');
  if(b)b.classList.toggle('off',!soundOn);
}
document.addEventListener('pointerdown',unlockAudio,{once:true});
document.addEventListener('keydown',unlockAudio,{once:true});
const soundBtn=$('#soundBtn');
if(soundBtn){
  soundBtn.addEventListener('click',e=>{
    e.stopPropagation();
    initAudio();
    soundOn=!soundOn;
    if(masterGain&&audioCtx)masterGain.gain.setTargetAtTime(soundOn?.9:0,audioCtx.currentTime,.04);
    soundBtn.textContent=soundOn?'🔊':'🔇';
    soundBtn.title=soundOn?'声音：开':'声音：关';
    soundBtn.classList.toggle('off',!soundOn);
  });
}

document.addEventListener('keydown',e=>{
  if(game.state!=='playing')return;
  if(e.key==='h'||e.key==='H'){useHint();return;}
  if(e.key>='1'&&e.key<='5'){const it=game.items[+e.key-1];if(it)onShoot(it);}
});
audience('cheer');
})();
