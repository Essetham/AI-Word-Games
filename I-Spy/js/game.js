
(function(){
'use strict';
/* ===== 词库（全部来自 official_wordlist.tsv） ===== */
const NOUNS=[
  {w:'boy',zh:'男孩',kind:'hero'},{w:'cat',zh:'猫',kind:'cat'},{w:'bear',zh:'熊',kind:'bear'},
  {w:'rabbit',zh:'兔子',kind:'bunny'},{w:'dog',zh:'狗',kind:'shiba'},{w:'frog',zh:'青蛙',kind:'frog'}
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
// 介词短语直接绑定 360° 小镇广场里的真实地标，不再给角色叠加临时家具道具
const PLACES=[
 {w:'under the tree',zh:'在树下',prop:'under_tree'},
 {w:'in front of the house',zh:'在房子前',prop:'in_front_of_house'},
 {w:'on the grass',zh:'在草地上',prop:'on_grass'},
 {w:'under the umbrella',zh:'在遮阳伞下',prop:'under_umbrella'},
 {w:'on the bench',zh:'在长椅上',prop:'on_bench'},
 {w:'on the stairs',zh:'在台阶上',prop:'on_stairs'},
 {w:'by the lamp',zh:'在路灯旁',prop:'by_lamp'},
 {w:'in the house',zh:'在房子里',prop:'in_the_house',indoor:true},
 {w:'on the stool',zh:'在圆凳上',prop:'on_stool'},
 {w:'on the plaza',zh:'在广场上',prop:'on_plaza'}
];
const GROUND_POSES=VERBS.map(v=>v.pose).filter(p=>p!=='fly'&&p!=='swim');
const PLACE_VERBS={};
PLACES.forEach(p=>{PLACE_VERBS[p.prop]=GROUND_POSES.slice();});
const INTERACTIVE_PROP={
 sleep:'bed',watch:'tv',wash:'sink',draw:'easel',listen:'radio',sit:'chair'
};
const OUTDOOR_STRIP_PROPS={
 bed:1,blanket:1,clock:1,tv:1,sofa:1,table:1,chair:1,easel:1,canvas:1,sink:1,faucet:1,
 door:1,box:1,tree:1,pond:1,pool:1,radio:1,swing:1,bush:1,stream:1,mat:1
};
function stripOutdoorSceneProps(props,indoor){
 if(indoor||!props)return props;
 const out={};
 Object.keys(props).forEach(k=>{if(!OUTDOOR_STRIP_PROPS[k])out[k]=props[k];});
 return out;
}
function placeByProp(prop){return PLACES.find(p=>p.prop===prop)||PLACES[0];}
function normalizePlaceFor(pose,place){
 const house=placeByProp('in_the_house'),bench=placeByProp('on_bench'),stool=placeByProp('on_stool');
 if(!place)place=bench;
 if(place.prop==='in_the_house')return place;
 if(pose==='sleep')return Math.random()<.42?house:bench;
 if(pose==='sit')return Math.random()<.5?bench:stool;
 if(pose==='watch')return Math.random()<.78?house:place;
 if((pose==='wash'||pose==='draw'||pose==='listen')&&Math.random()<.45)return house;
 return place;
}
const CAN_FLY={hero:1,bird:1}, CAN_SWIM={hero:1,frog:1};
/* 广场里没有天空/水面落点，因此 fly/swim 不进介词组合；其余地面动作在每个地标都合法。 */
function validCombo(kind,pose,prop){
  if(pose==='fly'||pose==='swim')return false;
  if(!PLACE_VERBS[prop])return false;
  return PLACE_VERBS[prop].indexOf(pose)>=0;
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
const stage=$('#stage'),scene=$('#scene'),viewport=$('#viewport'),toastEl=$('#toast'),flash=$('#flash');
const cutCover=$('#cutCover');
function resize(){const s=Math.min(window.innerWidth/1024,window.innerHeight/768);stage.style.transform='scale('+s+')';}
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
  const loopId=(window.BlendEngine&&BlendEngine.loopVariantOf(id))||id;
  CLIPS[id]={name:id,rhythm:true,rhythmId:loopId,dur,lastT:LV.lastKeyTime(loopId),cx:avgHipX(loopId),support,sk0:RG.skeleton(KP.KEYFRAMES[loopId].keys[0].pose),bounds:null};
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
  return fitHostIn(box,t.noun.kind,mode==='noun'?'idle':variantOf(t.verb.pose,'none'),W,H);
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
  const L=h.label;if(!L||(L.item&&L.item.style.display==='none'))return;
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
  const GAP=8,MIN=10,MAX=950,BH=38;            // BH：气泡高度，上下不交叠的就不用互相让位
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
  const indoor=h.world?!!h.indoor:true;
  if(!ov&&h.blend&&window.BlendEngine){
    const BE=BlendEngine;
    const up=h.blend.upper,low=h.blend.lower;
    const maxU=LV.lastKeyTime(up),maxL=low==='none'?0:LV.lastKeyTime(low);
    const durU=RHYTHM_DUR[h.blend.upperBase]||2400,durL=RHYTHM_DUR[h.blend.lowerBase]||2100;
    const phaseU=((now+h.phase)%durU)/durU;
    const tU=maxU*phaseU;
    const tL=low==='none'?0:(BE.isLoopAction(low)?maxL*(((now+h.phase*1.31)%durL)/durL):maxL);
    const res=BE.blendActions(up,tU,low,tL,{
      treadmill:true,showUpperProps:true,showLowerProps:true,showSceneProps:indoor,showFx:true
    });
    if(h.blend.lowerBase==='sit'&&res.sampleL&&res.sampleL.props){res.sampleL={...res.sampleL,props:{...res.sampleL.props}};delete res.sampleL.props.chair;}
    const pose={...res.pose,face:{...res.pose.face,...(h.face||{})}};
    res.pose=pose;
    const lp=BE.lowerPropsSvg(res,h.uid),upProps=BE.upperPropsSvg(res,h.uid);
    const shift=res.dxTread?` transform="translate(${f2(-res.dxTread)} 0)"`:'';
    const lowerBack=lp.back?`<g${shift}>${lp.back}</g>`:'',lowerFront=lp.front?`<g${shift}>${lp.front}</g>`:'';
    const body=LV.animals.drawCharacter(pose,h.kind,'all',h.blend.upper);
    let inner=lowerBack+(upProps.back||'')+body+lowerFront+(upProps.front||'')+BE.offsetUpperFx(res)+BE.lowerFxSvg(res);
    if(h.held)inner+=heldArt(h.held.def,h.held.colors);
    h.g.innerHTML=inner;
    const sk=RG.skeleton(pose);
    const anchorClip=h.blend.lowerBase==='sit'&&CLIPS.sit?CLIPS.sit:c;
    if(h.label)layoutLabel(h,sk,pose,anchorClip,phaseU);
    h.g.setAttribute('transform',h.fit?fitTF(h,anchorClip):comboTF(h,anchorClip));
    return;
  }
  if(c.rhythm){
    const cycle=((now+h.phase)%c.dur)/c.dur;
    const isLoop=window.BlendEngine&&BlendEngine.isLoopAction(c.rhythmId);
    const actionT=isLoop?cycle*c.lastT:(cycle<.78?(cycle/.78)*c.lastT:c.lastT);
    const raw=LV.sampleAction(c.rhythmId,actionT);
    const pose={...raw.pose,face:{...raw.pose.face,...(ov&&ov.face||{}),...(h.face||{})}};
    const frame={...raw,id:h.uid,pose,props:stripOutdoorSceneProps(raw.props,indoor)};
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
  const now=performance.now();
  updateCameraControls(now);
  syncItemsToCamera(now);
  if(ts-lastTick<33)return;lastTick=ts;
  for(let i=hostList.length-1;i>=0;i--){
    const h=hostList[i];
    if(!h.g.isConnected){hostList.splice(i,1);continue;}
    if(h.g.closest('.hidden')||h.hiddenByCamera)continue;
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
const propOf=p=>'none';
function comboHTML(prop){
  const art=PROP_ART[prop]||{};
  return `<div class="combo">${art.back?propLayer(art.back,'back'):''}<div class="critter"><svg viewBox="0 0 210 190" width="210" height="190"><g class="rigHost"></g></svg></div>${art.front?propLayer(art.front,'front'):''}</div>`;
}

/* 常驻观众：4 个宿主，随 cheer/sigh 切换剪辑 */
const audHosts=AUDIENCES.map((a,i)=>fitHostIn(document.getElementById('aud'+(i+1)),a.kind,'idle',84,84));

/* ===== 360° 小镇广场场景：SVG 剪纸拼贴背景，角色 DOM 仍叠在其上 ===== */
const depthZ=d=>4+Math.round(d*10);      // 远低近高：近处的元素压住远处的
window.PlazaScene.mount(scene);

/* ===== 360° 三层视差落点：同层同尺寸，远/中/近分别为 .56/.78/1 ===== */
function layerW(layer){return (PlazaScene.LAYER_W&&PlazaScene.LAYER_W[layer])||PlazaScene.PAN_W||3600;}
function layerCfg(layer){return (PlazaScene.LAYER_CFG&&PlazaScene.LAYER_CFG[layer])||PlazaScene.LAYER_CFG.back;}
function wrapWorldX(x,W){W=W||PlazaScene.PAN_W;return ((x%W)+W)%W;}
function wrapDx(a,b,W){W=W||PlazaScene.PAN_W;return ((a-b+W*1.5)%W)-W*.5;}
function layerDist(a,b,W){return Math.abs(wrapDx(a,b,W));}
function claimLayerX(layer,desired,taken){
  const W=layerW(layer);
  const minD=layer==='front'?224:(layer==='mid'?176:132);
  const offs=[0];
  for(let k=1;k<=14;k++){offs.push(k*42,-k*42);}
  for(const off of offs){
    const x=wrapWorldX(desired+off,W);
    if(taken.every(u=>layerDist(x,u,W)>=minD))return x;
  }
  for(let tries=0;tries<60;tries++){
    const x=Math.random()*W;
    if(taken.every(u=>layerDist(x,u,W)>=minD))return x;
  }
  return wrapWorldX(desired,W);
}
function finishSpot(p,layer,desiredX,ay,taken){
  const cfg=layerCfg(layer),W=layerW(layer);
  taken[layer]=taken[layer]||[];
  const x=claimLayerX(layer,desiredX,taken[layer]);
  taken[layer].push(x);
  p.spot={layer:layer,worldX:x,ax:x,ay:ay,s:cfg.scale,z:cfg.z,indoor:!!(p._lm&&p._lm.indoor)};
  p.worldX=x;
}
function needsSceneAnchor(p,mode){
  if(mode==='place'||mode==='full')return true;
  return p.pose==='sleep'||p.pose==='sit'||p.place.prop==='in_the_house'||p.place.prop==='on_stool';
}
/* 地标落点来自 PlazaScene.LANDMARKS；动作题里的 sleep/sit/watch 等互动动作也锚到长椅、圆凳或室内，
   其余角色均匀散布在远/中/近三层全景里。 */
function assignSpots(placements){
  const mode=modeOf(),taken={back:[],mid:[],front:[]};
  const pools={},reuse={};
  placements.forEach(p=>{
    if(!needsSceneAnchor(p,mode))return;
    const arr=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS[p.place.prop])||[];
    if(!arr.length)return;
    if(!pools[p.place.prop])pools[p.place.prop]=shuffle(arr.slice());
    if(!pools[p.place.prop].length){pools[p.place.prop]=shuffle(arr.slice());reuse[p.place.prop]=(reuse[p.place.prop]||0)+1;}
    const a=pools[p.place.prop].pop();
    const reused=(reuse[p.place.prop]||0)>0;
    const jitter=reused?(Math.random()-.5)*150:(Math.random()-.5)*28;
    p._lm={layer:a.layer,x:a.worldX+jitter,ay:a.ay,indoor:!!a.indoor};
  });
  placements.forEach(p=>{
    if(p._lm)finishSpot(p,p._lm.layer,p._lm.x,p._lm.ay,taken);
  });
  const rest=placements.filter(p=>!p.spot);
  if(mode==='place'||mode==='full'){
    rest.forEach(p=>{
      const layer=rand(['back','mid','front']),cfg=layerCfg(layer);
      finishSpot(p,layer,Math.random()*layerW(layer),cfg.y,taken);
    });
  }else{
    const order=shuffle(['back','mid','front']),groups={back:[],mid:[],front:[]};
    rest.forEach((p,i)=>groups[order[i%3]].push(p));
    Object.keys(groups).forEach(layer=>{
      const arr=shuffle(groups[layer]),W=layerW(layer),cfg=layerCfg(layer),n=arr.length;
      arr.forEach((p,k)=>{
        const slot=(k+.5)*W/Math.max(1,n);
        const jitter=(Math.random()-.5)*Math.min(130,W/Math.max(1,n)*.3);
        finishSpot(p,layer,slot+jitter,cfg.y,taken);
      });
    });
  }
  placements.forEach(p=>{delete p._lm;delete p._fallback;});
}
function rand(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* 连续 12 张；没有命数、没有倒计时，只有"拍对了几张"和"一次就拍对几张" */
let game={round:0,stageScore:0,total:0,perfect:0,target:null,items:[],
          state:'menu',attempts:0,hinted:false,recent:[],wrongs:[],
          gameMode:'challenge',pos:{noun:true,verb:false,prep:false},session:0};

/* ===== 360° 相机输入与 DOM 角色同步 ===== */
let dragState=null,lastDragEnd=-1000,inertiaDegPerSec=0,heldRotDir=0,rotBtnDownAt=0,lastCameraT=0;
const rotKeys=new Set();
function rotateInputAllowed(){return game.state==='playing'||game.state==='menu';}
function dismissDragHint(){const el=$('#dragHint');if(el)el.classList.add('used');}
function updateCameraControls(now){
  if(!window.PlazaScene)return;
  const dt=Math.min(.05,Math.max(0,(now-(lastCameraT||now))/1000));lastCameraT=now;
  let dir=heldRotDir;
  if(rotKeys.has('left'))dir-=1;
  if(rotKeys.has('right'))dir+=1;
  if(dir&&rotateInputAllowed()){
    PlazaScene.rotateBy(dir*76*dt);
    inertiaDegPerSec=0;
  }else if(inertiaDegPerSec){
    PlazaScene.rotateBy(inertiaDegPerSec*dt);
    inertiaDegPerSec*=Math.pow(.055,dt);
    if(Math.abs(inertiaDegPerSec)<2)inertiaDegPerSec=0;
  }
}
function syncItemsToCamera(now){
  if(!window.PlazaScene)return;
  PlazaScene.tick(now);
  const degEl=$('#vfDeg'),secEl=$('#vfSector');
  if(degEl)degEl.textContent=String(Math.round(PlazaScene.getYaw())%360).padStart(3,'0')+'°';
  if(secEl)secEl.textContent=PlazaScene.sectorLabel();
  for(const p of game.items){
    if(!p.spot||p.spot.worldX==null)continue;
    const sx=PlazaScene.worldXToScreenX(p.spot.worldX,p.spot.layer);
    if(sx<-160||sx>PlazaScene.VIEW_W+160){
      p.el.style.display='none';p.visible=false;
    }else{
      p.el.style.display='';p.el.style.left=(sx-110).toFixed(1)+'px';p.visible=true;
    }
    if(p.host)p.host.hiddenByCamera=!p.visible;
  }
}
/* 注意：这里刻意不使用 setPointerCapture()。
   一旦 viewport 捕获了指针，浏览器会把随后的 pointerup / click 重新定向到 #viewport，
   .item 上的 click 监听器就永远收不到事件，点选正确答案会变成"没反应"。
   改为在 window 上监听 move/up/cancel，拖动照样能在指针移出 viewport 后继续追踪。 */
viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  dragState={id:e.pointerId,startX:e.clientX,lastX:e.clientX,totalDx:0,lastT:performance.now(),vel:0};
  inertiaDegPerSec=0;viewport.classList.add('dragging');
});
window.addEventListener('pointermove',e=>{
  if(!dragState||e.pointerId!==dragState.id)return;
  const now=performance.now(),dx=e.clientX-dragState.lastX;
  dragState.lastX=e.clientX;dragState.totalDx=e.clientX-dragState.startX;
  const viewportScale=(viewport.getBoundingClientRect().width||PlazaScene.VIEW_W)/PlazaScene.VIEW_W;
  const deg=-(dx/Math.max(.2,viewportScale))/PlazaScene.PAN_W*360;
  PlazaScene.rotateBy(deg);
  if(Math.abs(dragState.totalDx)>6)dismissDragHint();
  const dt=Math.max(.008,(now-dragState.lastT)/1000);dragState.lastT=now;
  dragState.vel=dragState.vel*.55+(deg/dt)*.45;
});
function endViewportDrag(e){
  if(!dragState||e.pointerId!==dragState.id)return;
  if(Math.abs(dragState.totalDx)>6){
    lastDragEnd=performance.now();
    inertiaDegPerSec=Math.max(-170,Math.min(170,dragState.vel));
  }
  dragState=null;viewport.classList.remove('dragging');
}
window.addEventListener('pointerup',endViewportDrag);
window.addEventListener('pointercancel',endViewportDrag);
viewport.addEventListener('wheel',e=>{
  if(!rotateInputAllowed())return;
  e.preventDefault();
  const d=e.deltaX||e.deltaY;
  inertiaDegPerSec=0;
  PlazaScene.rotateBy(d/PlazaScene.PAN_W*360*.9);
  dismissDragHint();
},{passive:false});
function bindRotButton(sel,dir){
  const btn=$(sel);if(!btn)return;
  btn.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();
    heldRotDir=dir;rotBtnDownAt=performance.now();btn.classList.add('holding');dismissDragHint();
    /* 这里保留指针捕获：旋转按钮自身就是 click 目标，捕获不会像 #viewport 那样把
       click 抢走；而按住按钮拖到按钮外时还要靠 lostpointercapture 松开 heldRotDir。 */
    try{btn.setPointerCapture(e.pointerId);}catch(err){}
  });
  const release=e=>{
    if(heldRotDir===dir)heldRotDir=0;
    btn.classList.remove('holding');
  };
  btn.addEventListener('pointerup',release);btn.addEventListener('pointercancel',release);btn.addEventListener('lostpointercapture',release);
  btn.addEventListener('click',e=>{
    e.stopPropagation();
    if(performance.now()-rotBtnDownAt<280&&rotateInputAllowed())PlazaScene.rotateBy(35*dir);
  });
}
bindRotButton('#rotLeft',-1);bindRotButton('#rotRight',1);
document.addEventListener('keydown',e=>{
  if(!rotateInputAllowed())return;
  const k=String(e.key).toLowerCase();
  if(e.key==='ArrowLeft'||k==='a'){rotKeys.add('left');dismissDragHint();e.preventDefault();}
  if(e.key==='ArrowRight'||k==='d'){rotKeys.add('right');dismissDragHint();e.preventDefault();}
});
document.addEventListener('keyup',e=>{
  const k=String(e.key).toLowerCase();
  if(e.key==='ArrowLeft'||k==='a')rotKeys.delete('left');
  if(e.key==='ArrowRight'||k==='d')rotKeys.delete('right');
});
window.addEventListener('blur',()=>rotKeys.clear());

/* ============================================================
   单局生命周期（依据《L0 小游戏设计与提案规范》第五节）
   入口 → 12 张连续线索（认角色 / 看动作 / 找位置 / 全都拍）→ 结算 → 星星
   - 每张一条线索、12~18 个环绕广场的候选；不计时、不扣命，拍错只做教学反馈后原地再来
   - 结算只保留"完赛"一种：拍对数、一次就拍对、错过的词
   - 星星：只给首胜，重玩只记最好成绩
   ============================================================ */
const SAVE_KEY='ispy_master_save_v1';

function loadSave(){try{const o=JSON.parse(localStorage.getItem(SAVE_KEY));return o&&typeof o==='object'?{cleared:!!o.cleared,best:o.best|0}:{cleared:false,best:0};}catch(e){return {cleared:false,best:0};}}
function saveSave(o){try{localStorage.setItem(SAVE_KEY,JSON.stringify(o));}catch(e){}}
function modeOf(){
  if(game.gameMode!=='free')return ROUND_PLAN[game.round]||'full';
  const n=!!game.pos.noun,v=!!game.pos.verb,p=!!game.pos.prep;
  if(v&&p)return 'full';
  if(n&&v)return 'action';
  if(n&&p)return 'place';
  if(v)return 'action';
  if(p)return 'place';
  return 'noun';
}
function roundCount(){
  const mode=modeOf();
  return (mode==='noun'||mode==='item')?12+Math.floor(Math.random()*5):12+Math.floor(Math.random()*7);
}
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
    NOUNS.filter(n=>n.w!==t.noun.w).forEach(n=>add({noun:n,pose:t.verb.pose,place:t.place},'noun'));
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
function specMatches(o,t,mode){
  if(mode==='item')return !!(o.held&&o.held.def.w===t.item.w);
  if(o.noun.w!==t.noun.w)return false;
  if(mode==='noun')return true;
  if(mode!=='action'&&o.place.prop!==t.place.prop)return false;
  if(mode!=='place'&&o.pose!==t.verb.pose)return false;
  return true;
}
function placementKey(o){return o.noun.w+'|'+o.pose+'|'+o.place.prop+(o.held?'|'+o.held.def.w:'');}
function modeKey(o,mode){
  if(mode==='item')return o.held?o.held.def.w:placementKey(o);
  if(mode==='noun')return placementKey(o);
  if(mode==='action')return o.noun.w+'|'+o.pose;
  if(mode==='place')return o.noun.w+'|'+o.place.prop;
  return placementKey(o);
}
const UPPER_BLEND_POSES={eat:1,drink:1,sing:1,listen:1,look:1,watch:1,cut:1,draw:1};
function blendFor(p){
  if(!window.BlendEngine||!UPPER_BLEND_POSES[p.pose]||p.pose==='hold')return null;
  const seated=p.place.prop==='on_bench'||p.place.prop==='on_stool';
  let lowerBase='none';
  if(seated)lowerBase='sit';
  else if(p.place.prop==='in_the_house'&&(p.pose==='watch'||p.pose==='listen')&&Math.random()<.6)lowerBase='sit';
  else if(Math.random()<.38)lowerBase='walk';
  const upper=BlendEngine.loopVariantOf(p.pose)||p.pose;
  const lower=lowerBase==='none'?'none':(BlendEngine.loopVariantOf(lowerBase)||lowerBase);
  return {upper,lower,upperBase:p.pose,lowerBase,seated};
}
function renderRoundItems(placements,mode){
  assignSpots(placements);
  shuffle(placements).forEach((p,idx)=>{
    const sp=p.spot,el=document.createElement('div');
    el.className='item';
    el.dataset.idx=idx;el.dataset.pose=p.pose;el.dataset.layer=sp.layer;el.dataset.worldX=sp.worldX.toFixed(1);
    el.style.left=(PlazaScene.worldXToScreenX(sp.worldX,sp.layer)-110).toFixed(1)+'px';
    el.style.top=(sp.ay-184.5).toFixed(1)+'px';
    el.style.zIndex=sp.z;
    if(p.target)el.dataset.target='1';
    let label;
    if(mode==='item')label=p.held.def.w;
    else label=p.noun.w+(mode==='noun'||mode==='place'?'':' · '+POSE_WORD[p.pose])+(mode==='noun'||mode==='action'?'':' · '+p.place.w);
    el.innerHTML=comboHTML('none')+`<div class="bubble">${label}</div>`;
    const combo=el.querySelector('.combo');
    combo.style.transform='scale('+sp.s.toFixed(3)+')';combo.style.transformOrigin='50% 90%';
    scene.appendChild(el);
    const clip=mode==='item'?'hold':variantOf(p.pose,'none');
    p.el=el;p.host=makeHost(el.querySelector('.rigHost'),p.noun.kind,clip,'none',null,p.held||null);
    p.host.world=true;p.host.indoor=!!sp.indoor;p.host.blend=blendFor(p);
    p.host.label={el:el.querySelector('.bubble'),item:el,sc:sp.s,w:0};
    game.items.push(p);
    el.addEventListener('click',()=>onShoot(p));
  });
  game.targetItem=placements.find(p=>p.target);
}
function buildScene(count){
  if(modeOf()==='item')return buildItemScene(count);
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];
  const t=game.target,mode=modeOf(),placements=[];
  const target={noun:t.noun,pose:t.verb.pose,place:t.place,target:true};
  placements.push(target);
  const used={};used[modeKey(target,mode)]=1;
  const addOne=raw=>{
    const o={noun:raw.noun,pose:raw.pose,place:normalizePlaceFor(raw.pose,raw.place)};
    const k=modeKey(o,mode);
    if(used[k]||specMatches(o,t,mode)||!validCombo(o.noun.kind,o.pose,o.place.prop))return false;
    used[k]=1;placements.push(o);return true;
  };
  /* 先放 3~5 个“只差一项”的近干扰，再用大量随机合法组合拉开名词、动作、地标和图层多样性。 */
  const close=shuffle(diffVariants(t,mode).filter(o=>!specMatches(o,t,mode)));
  const closeNeed=Math.min(close.length,mode==='noun'?4:5);
  for(let i=0;i<closeNeed;i++)addOne(close[i]);
  const pool=shuffle(COMBOS.slice());
  const layerOfPlace=prop=>(((PlazaScene.LANDMARKS||{})[prop]||[])[0]||{}).layer;
  const represented=()=>new Set(placements.map(o=>layerOfPlace(o.place.prop)));
  for(const layer of ['back','mid','front']){
    if(placements.length>=count)break;
    if(represented().has(layer))continue;
    const c=pool.find(c=>{const o={noun:c.noun,pose:c.verb.pose,place:c.place};return layerOfPlace(c.place.prop)===layer&&!used[modeKey(o,mode)]&&!specMatches(o,t,mode);});
    if(c)addOne({noun:c.noun,pose:c.verb.pose,place:c.place});
  }
  let pass=0;
  while(placements.length<count&&pass<3){
    for(const c of pool){
      if(placements.length>=count)break;
      addOne({noun:c.noun,pose:c.verb.pose,place:c.place});
    }
    pass++;
  }
  placements.length=Math.min(placements.length,count);
  renderRoundItems(placements,mode);
}

/* item 题：12~16 个角色横跨三层，动物和手持物尽量多样；目标物品只出现一次。 */
function buildItemScene(count){
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];
  const t=game.target,placements=[];
  const useAlt=Math.random()<0.3;
  const colorsFor=(d,i)=>(useAlt&&i===0&&d.alt)?d.alt:d.main;
  placements.push({noun:rand(NOUNS.filter(n=>n.kind!=='bird')),pose:'hold',place:t.place,
    held:{def:t.item,colors:t.item.main},target:true});
  const itemPool=shuffle(HELD.filter(h=>h.w!==t.item.w));
  const animalPool=NOUNS.filter(n=>n.kind!=='bird');
  for(let i=0;placements.length<count;i++){
    const d=itemPool[i%itemPool.length];
    placements.push({noun:rand(animalPool),pose:'hold',place:rand(PLACES),
      held:{def:d,colors:colorsFor(d,i)},target:false});
  }
  renderRoundItems(placements,'item');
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
  if(game.gameMode==='free'){
    $('#levelInfo').innerHTML='自由模式 · 第 '+(game.round+1)+' 张<small>已拍对 '+game.stageScore+' 张</small>';
    $('#levelProgress .lab').textContent='连续练习';
    $('#dots').innerHTML='';
    return;
  }
  $('#levelInfo').innerHTML='挑战模式 · 第 '+(game.round+1)+' / '+ROUND_PLAN.length+' 张<small>已拍对 '+game.stageScore+' 张</small>';
  $('#levelProgress .lab').textContent='拍摄进度';
  $('#dots').innerHTML=Array.from({length:ROUND_PLAN.length},(_,i)=>'<div class="pdot '+(i<=game.round?'done':'')+'"></div>').join('');
}
/* 分站幕间横幅已取消；DOM 保留，函数留成安全空实现（不会被调用） */
function showBanner(n,cb){if(cb)cb();}

/* ===== 出题 ===== */
function makeTarget(c){
  game.recent.push(c.noun.w+'|'+c.verb.w+'|'+c.place.prop);
  if(game.recent.length>10)game.recent.shift();
  return {noun:c.noun,verb:c.verb,place:normalizePlaceFor(c.verb.pose,c.place)};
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
  return {noun:noun,verb:VERBS.find(v=>v.pose==='stand'),place:PLACES.find(p=>p.prop==='on_grass'),item:item};
}
function pickTarget(){
  const mode=modeOf();
  if(mode==='item')return makeItemTarget();
  const placeCount=pose=>PLACES.filter(p=>(PLACE_VERBS[p.prop]||[]).indexOf(pose)>=0).length;
  let pool=COMBOS.filter(c=>validCombo(c.noun.kind,c.verb.pose,c.place.prop));
  if(mode==='action')pool=pool.filter(c=>['fly','swim'].indexOf(c.verb.pose)<0);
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
  buildScene(roundCount());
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
  game.session++;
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
  if(game.gameMode!=='free'&&game.round+1>=ROUND_PLAN.length)return settle();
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
function onShoot(item){
  if(performance.now()-lastDragEnd<260)return;   // 拖动旋转后的 click 不是拍照
  if(game.state!=='playing')return;
  if(matches(item))success();else wrong(item);
}

function success(){
  const session=game.session;
  game.state='feedback';doFlash();SFX.shutter();SFX.correct();
  const mode=modeOf(),t=game.target;
  audience('cheer');stars();game.targetItem.el.classList.add('pop','focused');
  /* 只记两件事：一共拍对几张、"一次就拍对"几张（拍错再拍到的不算） */
  game.stageScore++;game.total++;
  if(game.attempts===0)game.perfect++;
  updateProgress();
  const said=clueEn(t,mode);
  toast('📸 咔嚓！','good',900);
  setTimeout(()=>{if(game.session!==session)return;SFX.cheer();toast('🔊 '+said,'',1350);speakSeq([said,'Nice shot!']);},240);
  setTimeout(()=>{if(game.session!==session)return;cutCover.classList.remove('go');void cutCover.offsetWidth;cutCover.classList.add('go');SFX.shutter();},2550);
  setTimeout(()=>{if(game.session!==session)return;clearFocus();nextRound();},2870);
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
  const session=game.session;
  game.state='feedback';
  const t=game.target,mode=modeOf();
  game.attempts++;SFX.shutter();setTimeout(()=>{SFX.wrong();audience('sigh');},150);
  // 1) 错在哪：把拍错的那只亮出来说清楚
  item.el.classList.add('shake','focused');showBubble(item.el,true);
  const what=diffHint(item,t,mode);
  toast('❌ '+what,'bad',1500);speak(what);
  // 2) 正确是什么：高亮目标并朗读正确线索
  setTimeout(()=>{
    if(game.session!==session)return;
    item.el.classList.remove('shake','focused');showBubble(item.el,false);   // 第二阶段只留正确答案亮着
    if(game.targetItem){inertiaDegPerSec=0;PlazaScene.panToWorldX(game.targetItem.spot.worldX,game.targetItem.spot.layer);game.targetItem.el.classList.add('hint','focused');showBubble(game.targetItem.el,true);}
    toast('✅ '+clueZh(t,mode)+' · '+clueEn(t,mode),'',1900);speakSeq([clueEn(t,mode)]);
  },1150);
  // 3) 下一步：收掉高亮，回到同一题继续找
  setTimeout(()=>{
    if(game.session!==session)return;
    clearFocus();
    game.wrongs.push(clueEn(t,mode));
    game.state='playing';
  },2600);
}
function useHint(){
  if(game.state!=='playing'||game.hinted)return;
  game.hinted=true;inertiaDegPerSec=0;PlazaScene.panToWorldX(game.targetItem.spot.worldX,game.targetItem.spot.layer);game.targetItem.el.classList.add('hint','focused');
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
  game.session++;
  game.state='menu';
  clearSceneItems();
  $('#result').classList.add('hidden');$('#menu').classList.remove('hidden');duckBGM(false);
  $('#dots').innerHTML='';
  audience('cheer');
}
function posCount(){return (game.pos.noun?1:0)+(game.pos.verb?1:0)+(game.pos.prep?1:0);}
function updateModeUI(){
  $('#modeChallenge').classList.toggle('sel',game.gameMode==='challenge');
  $('#modeFree').classList.toggle('sel',game.gameMode==='free');
  document.querySelectorAll('.posChip').forEach(ch=>{
    ch.classList.toggle('sel',!!game.pos[ch.dataset.pos]);
  });
}
$('#modeChallenge').addEventListener('click',()=>{SFX.btn();game.gameMode='challenge';updateModeUI();});
$('#modeFree').addEventListener('click',()=>{SFX.btn();game.gameMode='free';updateModeUI();});
document.querySelectorAll('.posChip').forEach(ch=>{
  ch.addEventListener('click',()=>{
    if(game.gameMode!=='free')game.gameMode='free';
    const key=ch.dataset.pos;
    if(game.pos[key]&&posCount()<=1){toast('至少选择 1 种词性','bad',1100);return;}
    game.pos[key]=!game.pos[key];SFX.btn();updateModeUI();
  });
});
updateModeUI();
$('#menuBtn').addEventListener('click',()=>{SFX.btn();backToMenu();});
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
  if(e.key>='1'&&e.key<='5'){
    const visible=game.items.filter(p=>p.visible).sort((a,b)=>PlazaScene.worldXToScreenX(a.spot.worldX,a.spot.layer)-PlazaScene.worldXToScreenX(b.spot.worldX,b.spot.layer));
    const it=visible[+e.key-1];if(it)onShoot(it);
  }
});
audience('cheer');
})();
