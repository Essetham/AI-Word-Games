
(function(){
'use strict';
/* ===== 词库（全部来自 official_wordlist.tsv） ===== */
const NOUNS=[
  {w:'boy',zh:'男孩',kind:'hero'},{w:'cat',zh:'猫',kind:'cat'},{w:'bear',zh:'熊',kind:'bear'},
  {w:'rabbit',zh:'兔子',kind:'bunny'},{w:'dog',zh:'狗',kind:'shiba'},{w:'frog',zh:'青蛙',kind:'frog'}
];
/* ===== 手持物：12 件，全部来自 official_wordlist.tsv ===== */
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
/* Level 3 的 hug 抱毛毯：一条折起来的软毛毯，用 held 机制抱在怀里 */
const BLANKET_HELD={w:'blanket',zh:'毛毯',main:['#ff9ab8','#d97c9b'],art:(a,b)=>`<g transform="translate(480 418)">
${R_(-46,-52,92,40,10,a,4)}
${R_(-46,-34,92,9,4,b,2,0)}
<path d="M-30 -50 q8 12 0 32 M0 -52 q8 14 0 34 M30 -50 q8 12 0 32" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<ellipse cx="-24" cy="-44" rx="10" ry="5" fill="#ffffff" opacity=".4"/>
</g>`};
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

/* ============================================================
   舞台（STAGES）：介词退出教学，位置只做舞台。
   每个动词落在有理由的场景物上；位置不显示、不朗读、不判定。
   ============================================================ */
const STAGES={
  bed:    {landmark:'in_bedroom',       layer:'back',  kind:'bed',    indoor:true},
  bench:  {landmark:'on_bench',         layer:'mid',   kind:'seat'},
  stool:  {landmark:'on_stool',         layer:'back',  kind:'seat'},
  tree:   {landmark:'under_tree',       layer:'back',  kind:'ground'},
  bush:   {landmark:'by_bush',          layer:'mid',   kind:'ground'},
  grass:  {landmark:'on_grass',         layer:'back',  kind:'ground'},
  soil:   {landmark:'soil_patch',       layer:'back',  kind:'ground', fixed:'soilPatch'},
  plaza:  {landmark:'on_plaza',         layer:'front', kind:'ground'},
  stairs: {landmark:'on_stairs',        layer:'mid',   kind:'ground'},
  door:   {landmark:'at_cafe_door',     layer:'back',  kind:'ground', fixed:'door'},
  easel:  {landmark:'by_easel',         layer:'back',  kind:'ground'},
  goal:   {landmark:'by_goal',          layer:'back',  kind:'ground'},
  sandbox:{landmark:'in_sandbox',       layer:'back',  kind:'ground'},
  pond:   {landmark:'in_pond',          layer:'back',  kind:'water'},
  sky:    {landmark:'in_sky',           layer:'back',  kind:'air'},
  party:  {landmark:'by_party_table',   layer:'back',  kind:'ground', fixed:'partyMic'},
  picnic: {landmark:'by_picnic',        layer:'back',  kind:'ground'},
  bike:   {landmark:'by_bike_rack',     layer:'back',  kind:'ground'},
  bus:    {landmark:'by_bus_stop',      layer:'back',  kind:'ground', fixed:'trafficLight'},
  fruit:  {landmark:'by_fruit_stall',   layer:'back',  kind:'ground'},
  lamp:   {landmark:'by_lamp',          layer:'mid',   kind:'ground'},
  house:  {landmark:'in_the_house',     layer:'back',  kind:'indoor', indoor:true},
  swing:  {landmark:'at_swing',         layer:'back',  kind:'seat',   fixed:'swing'}
};
/* 39 个动作的舞台绑定：剥离场景里已有的家具/环境道具，只留手持物与教学道具 */
const VERB_STAGE={
  'wake-up':{stages:['bed','bench']},
  look:  {stages:['tree','plaza','bus'],actor:'perchBird',actorState:'look'},
  see:   {stages:['bush']},
  watch: {stages:['house'],face:'right'},
  listen:{stages:['tree','party','bus'],actor:'perchBird',actorState:'sing'},
  sing:  {stages:['party']},
  play:  {stages:['swing']},
  draw:  {stages:['easel']},
  eat:   {stages:['stool','picnic','party']},
  drink: {stages:['stool','picnic','party']},
  sleep: {stages:['bed','bench']},
  wash:  {stages:['pond']},
  sit:   {stages:['bench','stool','picnic','grass']},
  stand: {stages:['bench','stool']},
  walk:  {stages:['plaza','grass','stairs']},
  run:   {stages:['plaza','grass']},
  jump:  {stages:['plaza','grass']},
  fly:   {stages:['sky']},
  go:    {stages:['plaza'],depth:-1},
  come:  {stages:['plaza'],depth:1},
  stop:  {stages:['bus']},
  find:  {stages:['bush','stairs']},
  give:  {stages:['plaza','party']},
  help:  {stages:['plaza','stairs']},
  clean: {stages:['plaza','stairs']},
  cut:   {stages:['easel','plaza']},
  dig:   {stages:['soil','grass']},
  ride:  {stages:['bike','plaza']},
  thank: {stages:['plaza','party']},
  kick:  {stages:['goal']},
  welcome:{stages:['door','fruit','party']},
  open:  {stages:['door']},
  close: {stages:['door']},
  roll:  {stages:['grass','plaza']},
  hug:   {stages:['plaza','party','tree']},
  kiss:  {stages:['bench','tree']},
  swim:  {stages:['pond']},
  lose:  {stages:['plaza','grass']},
  start: {stages:['bus']}
};
function stageFor(pose){
  const b=VERB_STAGE[pose];
  if(b&&b.stages)return b.stages[Math.floor(Math.random()*b.stages.length)];
  return Math.random()<.5?'grass':'plaza';
}
/* 环境道具剥离清单：场景里已有的东西不再随角色凭空出现。
   手持物/教学道具（burger/cup/butterfly/shovel/magnifier/bear/gift/balloon/light/pole/button…）保留。 */
const STRIP_PROPS={
  bed:1,blanket:1,clock:1,sun:1,moon:1,tv:1,sofa:1,table:1,chair:1,easel:1,canvas:1,
  sink:1,faucet:1,door:1,box:1,tree:1,pond:1,pool:1,radio:1,swing:1,bush:1,mat:1,
  cloud:1,bird:1,arcs:1,mic:1,car:1,skid:1,sight:1,stream:1,pole:1
};
function stripSceneProps(props,extra){
  if(!props)return props;
  const out={};
  Object.keys(props).forEach(k=>{
    if(STRIP_PROPS[k])return;
    if(extra&&extra[k])return;
    out[k]=props[k];
  });
  return out;
}
const AUDIENCES=[{kind:'cat'},{kind:'bunny'},{kind:'frog'},{kind:'shiba'}];

/* ===== DOM & 缩放 ===== */
const $=s=>document.querySelector(s);
const stage=$('#stage'),scene=$('#scene'),viewport=$('#viewport'),toastEl=$('#toast'),flash=$('#flash');
const cutCover=$('#cutCover');
function resize(){const s=Math.min(window.innerWidth/1024,window.innerHeight/768);stage.style.transform='scale('+s+')';}
window.addEventListener('resize',resize);resize();

/* ===== 音频：全部 WebAudio 实时合成，零外部资源 ===== */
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
  bpm: 63,
  mel: [
    72, 0, 76, 0, 79, 0, 76, 0,
    84, 0, 79, 0, 76, 0, 72, 0,
    71, 0, 74, 0, 79, 0, 74, 0,
    72, 0, 0, 0, 67, 0, 0, 0
  ],
  bass: [
    48, 0, 0, 0, 55, 0, 0, 0,
    43, 0, 0, 0, 50, 0, 0, 0,
    48, 0, 0, 0, 55, 0, 0, 0,
    41, 0, 0, 0, 43, 0, 0, 0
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
  const stepDur = 60 / BGM_ACTIVE.bpm / 2;
  while (bgmNext < audioCtx.currentTime + .18) {
    const t = bgmNext, i = bgmStep % BGM_ACTIVE.mel.length;
    const m = BGM_ACTIVE.mel[i];
    if (m) { pluck(MIDI(m), t, stepDur * 3.4, .055, 'sine'); pluck(MIDI(m + 12), t, stepDur * 2.4, .02, 'triangle'); }
    const b = BGM_ACTIVE.bass[bgmStep % BGM_ACTIVE.bass.length];
    if (b) pluck(MIDI(b), t, stepDur * 5.5, .07, 'sine');
    if (bgmStep % 8 === 0) noise(.09, .012, t - audioCtx.currentTime, 5200);
    bgmStep++; bgmNext += stepDur;
  }
}
const BGM_LEVEL = {
  bpm: 74,
  mel: [
    72, 0, 0, 76, 0, 0, 79, 0,
    76, 0, 72, 0, 0, 0, 67, 0,
    71, 0, 0, 74, 0, 0, 76, 0,
    72, 0, 0, 0, 0, 0, 0, 0
  ],
  bass: [
    48, 0, 0, 0, 0, 0, 55, 0,
    43, 0, 0, 0, 50, 0, 0, 0,
    41, 0, 0, 0, 0, 0, 43, 0,
    48, 0, 0, 0, 0, 0, 0, 0
  ]
};
let BGM_ACTIVE = BGM;
function startBGM() {
  initAudio(); if (!audioCtx || bgmPlaying) return;
  bgmPlaying = true; bgmStep = 0; bgmNext = audioCtx.currentTime + .1;
  musicGain.gain.cancelScheduledValues(audioCtx.currentTime);
  musicGain.gain.setValueAtTime(.0001, audioCtx.currentTime);
  musicGain.gain.exponentialRampToValueAtTime(.3, audioCtx.currentTime + 2.2);
  if (!bgmTimer) bgmTimer = setInterval(bgmSchedule, 60);
  bgmSchedule();
}
function duckBGM(down) {
  if (!audioCtx || !musicGain) return;
  musicGain.gain.setTargetAtTime(down ? .1 : .3, audioCtx.currentTime, .35);
}

const SFX = {
  focus() { beep(1480, .05, 'sine', .07); beep(2140, .06, 'sine', .05, .1); },
  shutter() { noise(.09, .18); noise(.07, .14, .12); beep(1500, .05, 'square', .05, 0, 600); },
  reload() { noise(.05, .1, 0, 900); beep(300, .07, 'square', .05, .02, 170); beep(540, .05, 'square', .04, .11); },
  correct() { [659, 880, 1175].forEach((f, i) => beep(f, .16, 'triangle', .11, i * .065)); beep(1568, .34, 'sine', .05, .2); },
  wrong() { beep(392, .18, 'triangle', .1, 0, 330); beep(294, .24, 'triangle', .09, .14, 240); },
  star() { [784, 988, 1319, 1568].forEach((f, i) => beep(f, .2, 'sine', .075, i * .07)); },
  btn() { beep(760, .07, 'square', .06, 0, 520); },
  cheer() { [523, 659, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .1, i * .09)); beep(1318, .4, 'sine', .06, .36); },
  sigh() { beep(420, .62, 'sine', .12, 0, 190); beep(300, .7, 'triangle', .05, .05, 150); },
  run() { [800, 700, 600, 500, 420, 340].forEach((f, i) => beep(f, .09, 'square', .06, i * .07)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1318].forEach((f, i) => beep(f, .3, 'triangle', .1, i * .16)); },
  level() { [392, 523, 659, 880].forEach((f, i) => beep(f, .25, 'triangle', .11, i * .11)); },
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

/* 道具 SVG 小助手 */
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

/* 双手捧物 */
const HOLD0=KP.build({ground:true,yaw:40,A:{left:[-35,55],right:[35,-55]},face:SMILE},
              {leftHand:{x:438,y:424},rightHand:{x:522,y:424}});
const HOLD1=KP.build({ground:true,yaw:40,lean:2,A:{left:[-35,55],right:[35,-55]},face:SMILE},
              {leftHand:{x:438,y:417},rightHand:{x:522,y:417}});
defClip('hold',1600,'easeInOut','feet',[[0,HOLD0],[.5,HOLD1],[1,HOLD0]]);

/* 坐姿/睡姿变体：看舞台种类，不看介词 */
function variantOf(verb,stage){
  const st=STAGES[stage]||{};
  const seat=st.kind==='seat'||stage==='stool'||stage==='bench';
  switch(verb){
    case 'sit': return seat?'sit_dangle':'sit_floor';
    case 'sleep':
      if(stage==='bed')return 'sleep';        // 床上用共享睡姿（躺）
      if(stage==='bench')return 'doze_dangle';
      return 'doze_floor';
    case 'eat': return seat?'eat_dangle':'eat_floor';
    case 'drink': return seat?'drink_dangle':'drink_floor';
    default: return verb;
  }
}
function sampleClip(c,t){
  const ks=c.keys;let i=0;
  while(i<ks.length-2&&t>ks[i+1].t)i++;
  const a=ks[i],b=ks[i+1],u=Math.max(0,Math.min(1,(t-a.t)/((b.t-a.t)||1)));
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
  none:{feet:[105,176],seat:[100,174],lie:[105,176],air:[105,90],water:[105,150]}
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
  const A=ANCH.none,a=A[c.support]||ANCH.none.feet;
  return {a,r:anchorRig(c,h.kind),s:BASE_S};
}
function comboTF(h,c){
  const P=comboParams(h,c);
  return `translate(${P.a[0]} ${P.a[1]}) scale(${f2(P.s)}) translate(${f2(-P.r.x)} ${f2(-P.r.y)})`;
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
const labelQ=[];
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
    cx0=b.x;cy0=b.y;lift=13*L.sc;
  }else{
    cx0=sk.head.x+(sk.shoulder.x-sk.head.x)*mix;
    cy0=sk.head.y+(sk.shoulder.y-sk.head.y)*mix;
    const top=(47+et+13)*pro.headS/60;
    lift=60*top*pose.scale*P.s*L.sc+8;
  }
  const hx=P.a[0]+P.s*(cx0-P.r.x), hy=P.a[1]+P.s*(cy0-P.r.y);
  const x=110+(hx-110)*L.sc, y=184.5+(hy-184.5)*L.sc;
  L.w=L.el.offsetWidth||L.w||0;
  const left=parseFloat(L.item.style.left)||0, top0=parseFloat(L.item.style.top)||0;
  L.q={stageX:left+x, topY:y-lift, stageY:top0+y-lift};
  labelQ.push(L);
}
function applyLabels(){
  if(!labelQ.length)return;
  const GAP=8,MIN=10,MAX=950,BH=38;
  const list=labelQ.slice().sort((a,b)=>a.q.stageX-b.q.stageX);
  list.forEach(L=>{const h=(L.w||0)/2;L.ty=L.q.topY;L.sy=L.q.stageY;L.cur=Math.max(MIN+h,Math.min(MAX-h,L.q.stageX));L.home=L.q.stageX;});
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<list.length;i++){
      const L=list[i],h=(L.w||0)/2;
      for(let j=i-1;j>=0;j--){
        const P=list[j],ph=(P.w||0)/2;
        if(Math.abs(L.sy-P.sy)>=BH)continue;
        if(L.cur-h<P.cur+ph+GAP)L.cur=Math.min(MAX-h,P.cur+ph+GAP+h);
      }
    }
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
    /* 气泡最多水平挪 70px，宁可往上叠也不飘到别人头上 */
    if(L.home!=null)L.cur=Math.max(L.home-70,Math.min(L.home+70,L.cur));
    L.el.style.left=(L.cur-left)+'px';
    L.el.style.top=L.ty+'px';
    L.el.style.transform='translate(-50%,-100%)'+(window.PlazaScene&&PlazaScene.isZoomed&&PlazaScene.isZoomed()?' scale(.42)':'');
    const tip=Math.max(12,Math.min(w-12,L.q.stageX-(L.cur-half)));
    L.el.style.setProperty('--tip',tip+'px');
  }
  labelQ.length=0;
}

function renderHost(h,now){
  const ov=h.over&&now<h.over.until?h.over:null;
  const c=ov?ov.clip:h.clip;
  if(!ov&&h.blend&&window.BlendEngine){
    const BE=BlendEngine;
    const up=h.blend.upper,low=h.blend.lower;
    const maxU=LV.lastKeyTime(up),maxL=low==='none'?0:LV.lastKeyTime(low);
    const durU=RHYTHM_DUR[h.blend.upperBase]||2400,durL=RHYTHM_DUR[h.blend.lowerBase]||2100;
    const phaseU=((now+h.phase)%durU)/durU;
    const tU=maxU*phaseU;
    const tL=low==='none'?0:(BE.isLoopAction(low)?maxL*(((now+h.phase*1.31)%durL)/durL):maxL);
    const res=BE.blendActions(up,tU,low,tL,{
      treadmill:true,showUpperProps:true,showLowerProps:true,showSceneProps:false,showFx:true
    });
    if(res.sampleU&&res.sampleU.props)res.sampleU={...res.sampleU,props:stripSceneProps(res.sampleU.props,h.stripExtra)};
    if(res.sampleL&&res.sampleL.props)res.sampleL={...res.sampleL,props:stripSceneProps(res.sampleL.props,h.stripExtra)};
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
    const frame={...raw,id:h.uid,pose,props:stripSceneProps(raw.props,h.stripExtra)};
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
  const d=c.deco?c.deco({sk,pose,t,props:stripSceneProps(s.props,h.stripExtra),ctx}):null;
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

const propLayer=(inner,cls)=>`<div class="prop ${cls}"><svg viewBox="0 0 200 170" width="200" height="170">${inner}</svg></div>`;
function comboHTML(){
  return `<div class="combo"><div class="critter"><svg viewBox="0 0 210 190" width="210" height="190"><g class="rigHost"></g></svg></div></div>`;
}

/* 常驻观众 */
const audHosts=AUDIENCES.map((a,i)=>fitHostIn(document.getElementById('aud'+(i+1)),a.kind,'idle',84,84));

/* ===== 360° 小镇广场场景 ===== */
window.PlazaScene.mount(scene);

function layerW(layer){return (PlazaScene.LAYER_W&&PlazaScene.LAYER_W[layer])||PlazaScene.PAN_W||3600;}
function layerCfg(layer){return (PlazaScene.LAYER_CFG&&PlazaScene.LAYER_CFG[layer])||PlazaScene.LAYER_CFG.back;}
function wrapWorldX(x,W){W=W||PlazaScene.PAN_W;return ((x%W)+W)%W;}
function wrapDx(a,b,W){W=W||PlazaScene.PAN_W;return ((a-b+W*1.5)%W)-W*.5;}
function layerDist(a,b,W){return Math.abs(wrapDx(a,b,W));}
function degOf(layer,x){return x/layerW(layer)*360;}
function degDist(a,b){return Math.abs(((a-b+540)%360)-180);}
function claimLayerX(layer,desired,taken){
  const W=layerW(layer);
  const minD=layer==='front'?260:(layer==='mid'?205:150);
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
/* 全局视觉近距判定：同层世界x<95 或跨层角度差<6.5° 就算叠人 */
function spotConflict(a,b){
  /* 镜头无关的叠人判定：同层环形世界x距离 / 跨层 360° 全景归一化角距 */
  if(!a||!b)return false;
  const MINL={back:160,mid:200,front:240};
  if(a.layer===b.layer){
    const W=layerW(a.layer);
    let d=Math.abs(a.worldX-b.worldX);d=Math.min(d,W-d);
    return d<(MINL[a.layer]||160);
  }
  const Wa=layerW(a.layer),Wb=layerW(b.layer);
  const anga=(((a.worldX%Wa)+Wa)%Wa)/Wa;
  const angb=(((b.worldX%Wb)+Wb)%Wb)/Wb;
  let dd=Math.abs(anga-angb);dd=Math.min(dd,1-dd);
  return dd*360<8.5;
}
function finishSpot(p,layer,desiredX,ay,taken,scaleK){
  const cfg=layerCfg(layer),W=layerW(layer);
  taken[layer]=taken[layer]||[];
  taken.degs=taken.degs||[];
  /* 跨层也要错开：全景里视觉重叠与否只看角度，不看层内 x */
  /* 绑死物体的舞台（画架/门/秋千/泥巴/派对桌）不许被抢位逻辑拖走 */
  const pin=p._lm&&p._lm.pin;
  let x=pin?wrapWorldX(desiredX,W):claimLayerX(layer,desiredX,taken[layer]);
  if(!pin&&taken.degs.some(d=>degDist(degOf(layer,x),d)<7.5)){
    const cand=[];
    for(let k=1;k<=24;k++)cand.push(k*45,-k*45);
    for(const off of cand){
      const x2=wrapWorldX(desiredX+off,W);
      if(!taken.degs.some(d=>degDist(degOf(layer,x2),d)<7.5)&&taken[layer].every(u=>layerDist(x2,u,W)>=150)){x=x2;break}
    }
  }
  /* 池塘 x1060-1560 是严格禁入区：挤位/错位 logic 也不许把后层角色放进去 */
  if(layer==='back'&&x>1060&&x<1560)x=(x<1310)?1045:1575;
  taken[layer].push(x);
  taken.degs.push(degOf(layer,x));
  p.spot={layer:layer,worldX:x,ax:x,ay:ay,s:cfg.scale*(scaleK||1),z:cfg.z,indoor:!!(p._lm&&p._lm.indoor)};
  p.worldX=x;
}
/* 舞台落点：landmark 池轮流发牌，卧室落点不 jitter（床面/房间很小） */
let spotTaken={back:[],mid:[],front:[],degs:[],occ:{}};
function resetSpotTaken(){spotTaken={back:[],mid:[],front:[],degs:[],occ:{}};}
/* 床面/凳面是独占资源：一个角色躺/坐了，别人不能再上同一张床/凳 */
function claimExclusiveSpot(landmark,arr){
  spotTaken.occ[landmark]=spotTaken.occ[landmark]||{};
  const free=[];
  for(let k=0;k<arr.length;k++)if(!spotTaken.occ[landmark][k])free.push(k);
  if(!free.length)return -1;
  const pick=free[Math.floor(Math.random()*free.length)];
  spotTaken.occ[landmark][pick]=true;
  return pick;
}
function assignSpots(placements){
  const taken=spotTaken;
  const pools={};
  placements.forEach(p=>{
    if(p.spot)return;
    let st=STAGES[p.stage]||STAGES.grass;
    let arr=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS[st.landmark])||[];
    if(arr.length){
      if(st.kind==='bed'||st.kind==='seat'){
        /* 独占床/凳：占满先试该动词的其他舞台（bed→bench），实在没有才退到草地/广场 */
        let idx=claimExclusiveSpot(st.landmark,arr);
        if(idx<0){
          const alts=((VERB_STAGE[p.pose]||{}).stages||[]).filter(s2=>s2!==p.stage);
          for(const s2 of alts){
            const st2=STAGES[s2];if(!st2)continue;
            const arr2=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS[st2.landmark])||[];
            if(st2.kind==='bed'||st2.kind==='seat'){
              const i2=claimExclusiveSpot(st2.landmark,arr2);
              if(i2>=0){p.stage=s2;st=st2;arr=arr2;idx=i2;break;}
            }else{p.stage=s2;st=st2;arr=arr2;break;}
          }
        }
        if(idx>=0){
          const a=arr[idx];
          const jitter=a.bedroom?(Math.random()-.5)*6:(Math.random()-.5)*20;
          p._lm={layer:a.layer,x:a.worldX+jitter,ay:a.ay,indoor:!!a.indoor,scaleK:a.scaleK||1,fixedX:!!a.bedroom};
        }else if(!(STAGES[p.stage].kind==='bed'||STAGES[p.stage].kind==='seat')){
          /* 已退到非独占舞台：走下面的普通池 */
        }else{
          p.stage=(st.kind==='bed')?'grass':'plaza';
          st=STAGES[p.stage];arr=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS[st.landmark])||[];
        }
      }
      if(!p._lm&&arr.length){
        if(!pools[p.stage])pools[p.stage]=shuffle(arr.slice());
        if(!pools[p.stage].length)pools[p.stage]=shuffle(arr.slice());
        const a=pools[p.stage].pop();
        const PIN_LM={by_easel:1,at_cafe_door:1,at_swing:1,soil_patch:1,by_party_table:1};
        const pinned=!!st.fixed||!!PIN_LM[st.landmark];
        const jitter=a.bedroom?(Math.random()-.5)*6:(pinned?(Math.random()-.5)*10:(Math.random()-.5)*44);
        p._lm={layer:a.layer,x:a.worldX+jitter,ay:a.ay,indoor:!!a.indoor,scaleK:a.scaleK||1,fixedX:!!a.bedroom,pin:pinned};
      }
    }
  });
  placements.forEach(p=>{
    if(p.spot||!p._lm)return;
    if(p._lm.fixedX){
      /* 卧室落点不参与抢位：床面/房间落点精确，x 不挪 */
      const cfg=layerCfg(p._lm.layer);
      p.spot={layer:p._lm.layer,worldX:wrapWorldX(p._lm.x,layerW(p._lm.layer)),ax:p._lm.x,ay:p._lm.ay,
        s:cfg.scale*p._lm.scaleK,z:cfg.z,indoor:true};
      p.worldX=p.spot.worldX;
      delete p._lm;
    }else{
      const sk=p._lm.scaleK;
      finishSpot(p,p._lm.layer,p._lm.x,p._lm.ay,taken,sk);
      delete p._lm;
    }
  });
  placements.forEach(p=>{delete p._lm;});
}
function rand(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

/* ===== 游戏状态 ===== */
let game={round:0,stageScore:0,total:0,perfect:0,target:null,items:[],
          state:'menu',attempts:0,hinted:false,recent:[],wrongs:[],
          gameMode:'practice',level:null,roundOrder:[],session:0};

/* ===== 360° 相机输入与 DOM 角色同步 ===== */
let dragState=null,lastDragEnd=-1000,inertiaDegPerSec=0,heldRotDir=0,rotBtnDownAt=0,lastCameraT=0;
const rotKeys=new Set();
function rotateInputAllowed(){
  if(window.PlazaScene&&PlazaScene.isZoomed&&PlazaScene.isZoomed())return false;   // 变焦进卧室时锁住拖动
  return game.state==='playing'||game.state==='menu'||game.state==='explore';
}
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
    /* walk/run/ride/swim/fly/roll 水平往返位移，转向时自动镜像翻转，限定在安全车道内 */
    if(p.mover){
      if(p.mover.x0==null)p.mover.x0=p.spot.ax;
      const W=layerW(p.spot.layer);
      const cyc=(now/1000*p.mover.speed/(2*p.mover.range))+p.mover.phase;
      const tri=Math.abs((cyc%2)-1)*2-1;   /* -1..1 三角波往返 */
      const off=tri*p.mover.range;
      const wx=wrapWorldX(p.mover.x0+off,W);
      p.spot.worldX=wx;p.worldX=wx;
      const sx2=PlazaScene.worldXToScreenX(wx,p.spot.layer);
      if(sx2<-160||sx2>PlazaScene.VIEW_W+160){
        p.el.style.display='none';p.visible=false;
      }else{
        p.el.style.display='';p.el.style.left=(sx2-110).toFixed(1)+'px';p.visible=true;
      }
      /* cyc%2<1 时段三角波递减（向左走），>=1 时段向右走；向左时镜像 */
      const goingLeft=(cyc%2)<1;
      const crit=p.el.querySelector('.critter');
      if(crit)crit.style.transform=goingLeft?'scaleX(-1)':'';
    }
    /* come/go 纵深走位：come 从远及近走来（渐大渐低），go 越走越远（渐小渐高） */
    if(p.depth&&p.visible){
      const ph=((now/5200)+p.depth.phase)%1;
      const f=p.depth.dir>0?ph:1-ph;
      const ay=p.spot.ay+(-26+f*52);
      p.el.style.top=(ay-184.5).toFixed(1)+'px';
      const sc=p.spot.s*(0.82+f*0.36);
      const cb=p.el.querySelector('.combo');
      if(cb)cb.style.transform='scale('+sc.toFixed(3)+')';
    }
    if(p.host)p.host.hiddenByCamera=!p.visible;
  }
}
viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(!rotateInputAllowed())return;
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
    if(!rotateInputAllowed())return;
    heldRotDir=dir;rotBtnDownAt=performance.now();btn.classList.add('holding');dismissDragHint();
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

/* ===== 存档 ===== */
const SAVE_KEY='ispy_master_save_v1';
function loadSave(){try{const o=JSON.parse(localStorage.getItem(SAVE_KEY));return o&&typeof o==='object'?{cleared:!!o.cleared,best:o.best|0}:{cleared:false,best:0};}catch(e){return {cleared:false,best:0};}}
function saveSave(o){try{localStorage.setItem(SAVE_KEY,JSON.stringify(o));}catch(e){}}

/* ============================================================
   关卡注册表：未来加关卡只需要加一条配置（场景选项 + 目标词表）
   ============================================================ */
const LEVELS={
  level3:{
    id:'level3',
    name:'Level 3 · 晚安卧室',
    subtitle:'Good Night',
    sceneOptions:{dayNightSplit:true},
    targets:[
      {word:'night',  zh:'夜晚', type:'scene'},
      {word:'moon',   zh:'月亮', type:'scene'},
      {word:'star',   zh:'星星', type:'scene'},
      {word:'bed',    zh:'床',   type:'scene'},
      {word:'pillow', zh:'枕头', type:'scene'},
      {word:'blanket',zh:'毛毯', type:'scene'},
      {word:'lamp',   zh:'台灯', type:'scene'},
      {word:'sleep',  zh:'睡觉', type:'verb',pose:'sleep', phrase:'sleep on bed', phraseZh:'在床上睡觉'},
      {word:'hug',    zh:'拥抱', type:'verb',pose:'hug'},
      {word:'kiss',   zh:'亲吻', type:'verb',pose:'kiss'}
    ]
  }
};
/* Level 3 卧室热点（world 坐标，对准咖啡馆二楼切开卧室里画好的床/枕头/毯子/台灯）。
   z 全部压在角色(z6)之下：点角色永远优先，点空白处的床/枕头/毯子/台灯才落到热点。 */
const BEDROOM_HOTSPOTS=[
  {id:'bed',    word:'bed',    zh:'床',   worldX:372,ay:169,w:88,h:40,z:4},
  {id:'pillow', word:'pillow', zh:'枕头', worldX:348,ay:142,w:32,h:22,z:6},
  {id:'blanket',word:'blanket',zh:'毛毯', worldX:384,ay:160,w:50,h:28,z:5},
  {id:'lamp',   word:'lamp',   zh:'台灯', worldX:427,ay:159,w:26,h:50,z:5}
];
/* 房子热点：点击咖啡馆上层 → 运镜 zoom 进卧室（两种模式都有）。z 最低，绝不挡角色 */
const HOUSE_HOTSPOT={id:'house',word:'house',zh:'房子',worldX:385,ay:178,w:152,h:98,z:3};

/* ===== 自然搭配短语：sleep 在床上就说 sleep on bed ===== */
function phraseFor(p){
  if((p.pose==='sleep'||p.pose==='wake-up')&&p.stage==='bed')return p.pose==='sleep'?'sleep on bed':'wake up on bed';
  if(p.pose==='hug'&&p.held&&p.held.def===BLANKET_HELD)return 'hug blanket';
  return POSE_WORD[p.pose]||p.pose;
}
function phraseZhFor(p){
  const v=VERBS.find(x=>x.pose===p.pose);
  const base=(v&&v.zh)||p.pose;
  if((p.pose==='sleep'||p.pose==='wake-up')&&p.stage==='bed')return '在床上'+base;
  if(p.pose==='hug'&&p.held&&p.held.def===BLANKET_HELD)return '抱着毛毯';
  return base;
}
function itemEnLabel(p){return p.noun.w+' · '+phraseFor(p);}
function itemZhLabel(p){return p.noun.zh+' · '+phraseZhFor(p);}

/* ===== 生成一个角色（DOM + 宿主 + 标签 + 点击） ===== */
function spawnPlacement(p,idx){
  const vb=VERB_STAGE[p.pose];
  if(vb&&vb.depth)p.depth={dir:vb.depth,phase:Math.random()};
  const MOVE={walk:34,run:88,ride:70,swim:26,fly:44,roll:52};
  if(MOVE[p.pose])p.mover={speed:MOVE[p.pose],phase:Math.random()*6.28,x0:null,range:p.pose==='run'?95:70};
  assignSpots([p]);
  const sp=p.spot,el=document.createElement('div');
  el.className='item'+(p.mirror?' mirrored':'');
  el.dataset.pose=p.pose;
  el.dataset.wx=p.spot.worldX;el.dataset.layer=sp.layer;
  el.style.left=(PlazaScene.worldXToScreenX(sp.worldX,sp.layer)-110).toFixed(1)+'px';
  el.style.top=(sp.ay-184.5).toFixed(1)+'px';
  el.style.zIndex=sp.z;
  const label=itemEnLabel(p);
  el.innerHTML=comboHTML()+`<div class="bubble">${label}</div>`+'<div class="hitbox"></div>';
  const combo=el.querySelector('.combo');
  combo.style.transform='scale('+sp.s.toFixed(3)+')';combo.style.transformOrigin='50% 90%';
  const hb=el.querySelector('.hitbox');
  const hbW=Math.round(124*sp.s),hbH=Math.round(160*sp.s);
  hb.style.left=(110-hbW/2)+'px';hb.style.top=(184.5-hbH-6*sp.s)+'px';
  hb.style.width=hbW+'px';hb.style.height=hbH+'px';
  scene.appendChild(el);
  const clip=variantOf(p.pose,p.stage);
  p.el=el;p.host=makeHost(el.querySelector('.rigHost'),p.noun.kind,clip,'none',null,p.held||null);
  p.host.world=true;p.host.indoor=!!sp.indoor;p.host.blend=blendFor(p);
  p.host.stripExtra=p.stripExtra||null;
  p.host.label={el:el.querySelector('.bubble'),item:el,sc:sp.s,w:0};
  game.items.push(p);
  el.addEventListener('click',()=>onItemClick(p));
  return p;
}
const UPPER_BLEND_POSES={eat:1,drink:1,sing:1,listen:1,look:1,watch:1,cut:1,draw:1};
function blendFor(p){
  if(!window.BlendEngine||!UPPER_BLEND_POSES[p.pose])return null;
  if(['eat','drink'].indexOf(p.pose)>=0)return null;   // eat/drink 用本地坐/站变体，不走 blend
  const st=STAGES[p.stage]||{};
  const seated=st.kind==='seat';
  let lowerBase='none';
  if(seated)lowerBase='sit';
  else if(Math.random()<.38)lowerBase='walk';
  const upper=BlendEngine.loopVariantOf(p.pose)||p.pose;
  const lower=lowerBase==='none'?'none':(BlendEngine.loopVariantOf(lowerBase)||lowerBase);
  return {upper,lower,upperBase:p.pose,lowerBase,seated};
}
function clearSceneItems(){
  document.querySelectorAll('#scene .item').forEach(e=>e.remove());
  game.items=[];game.targetItem=null;
  resetSpotTaken();
}
/* 按场上的 look / listen 角色驱动树上栖息鸟的状态 */
function updatePerchBird(){
  if(!window.PlazaScene||!PlazaScene.setActorState)return;
  const has=pose=>game.items.some(p=>p.pose===pose);
  PlazaScene.setActorState('perchBird',has('listen')?'sing':(has('look')?'look':'perch'));
}
/* open/close/start/stop 角色联动场景演员 */
function driveSceneActors(){
  if(!window.PlazaScene||!PlazaScene.setActorState)return;
  if(game.items.some(p=>p.pose==='open'))PlazaScene.setActorState('door','open');
  else if(game.items.some(p=>p.pose==='close'))PlazaScene.setActorState('door','closed');
}

/* ============================================================
   练习模式：自由探索，点点学单词；没有题面、没有答错
   ============================================================ */
/* 暂时禁用 wash/roll；swim 只有池塘舞台而池塘是纯装饰禁入区，一并禁用 */
const ACTIVE_VERBS=VERBS.filter(v=>!['wash','roll','swim'].includes(v.pose));

function buildPracticeScene(){
  clearSceneItems();
  /* 先选好对坐桌并划掉凳位，再 spawn 其他角色——保证没人抢这张桌的凳子 */
  const tablePairs=[[848,911],[156,213]];
  const tp=rand(tablePairs);
  const stoolLm=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS.on_stool)||[];
  spotTaken.occ['on_stool']=spotTaken.occ['on_stool']||{};
  stoolLm.forEach((s2,k2)=>{if(tp.indexOf(s2.worldX)>=0)spotTaken.occ['on_stool'][k2]=true;});
  const verbPool=shuffle(ACTIVE_VERBS.slice());
  const nouns=shuffle(NOUNS.slice());
  /* 一对同桌对坐：树下咖啡桌两条圆凳，一个镜像，桌沿压腿 */
  const pairNounA=rand(NOUNS),pairNounB=rand(NOUNS.filter(n=>n!==pairNounA));
  const vA=rand(['eat','drink','sit']);
  const a={noun:pairNounA,pose:vA,stage:'stool',_fixed:{layer:'back',worldX:tp[0],ay:344}};
  const b={noun:pairNounB,pose:vA,stage:'stool',mirror:true,_fixed:{layer:'back',worldX:tp[1],ay:344}};
  [a,b].forEach(p=>{
    const cfg=layerCfg('back');
    p.spot={layer:'back',worldX:p._fixed.worldX,ax:p._fixed.worldX,ay:344,s:cfg.scale,z:cfg.z,indoor:false};
    p.worldX=p._fixed.worldX;
    spawnPlacement(p,99);
  });
  /* 严格防叠：spawn 后若与任何已放置角色（含钉死舞台）视觉重叠，丢弃这个动词换下一个 */
  let placed=0;
  for(const v of verbPool){
    if(placed>=13)break;
    const noun=nouns[placed%nouns.length];
    const p={noun:noun,pose:v.pose,stage:stageFor(v.pose)};
    spawnPlacement(p,placed);
    const clash=game.items.some(q=>q!==p&&q.spot&&p.spot&&spotConflict(p.spot,q.spot));
    if(clash){
      if(p.el&&p.el.parentNode)p.el.parentNode.removeChild(p.el);
      if(p.host&&p.host.el&&p.host.el.parentNode)p.host.el.parentNode.removeChild(p.host.el);
      game.items=game.items.filter(q=>q!==p);
      if(p.host&&game.hosts)game.hosts=game.hosts.filter(h=>h!==p.host);
      continue;
    }
    placed++;
  }
  updatePerchBird();
  driveSceneActors();
}
function showLearn(en,zh){
  $('#lcWord').textContent=en;
  $('#lcZh').textContent=zh;
  speak(en);
}
function onItemClick(p){
  if(performance.now()-lastDragEnd<260)return;
  if(game.gameMode==='practice'){
    clearFocus();
    p.el.classList.add('focused');
    showBubble(p.el,true);
    showLearn(itemEnLabel(p),itemZhLabel(p));
    SFX.focus();
    /* 场景联动彩蛋：点 open/close 的角色门会开合，点 start 公交驶离 */
    if(p.pose==='open')PlazaScene.setActorState('door','open');
    if(p.pose==='close')PlazaScene.setActorState('door','closed');
    if(p.pose==='start')PlazaScene.driveBus();
    setTimeout(()=>{if(p.el)p.el.classList.remove('focused');showBubble(p.el,false);},2100);
    return;
  }
  onShoot(p);
}

/* ============================================================
   关卡模式：听词找目标（角色/动作 + 场景物热点）
   ============================================================ */
function setupLevelScene(level){
  clearSceneItems();
  PlazaScene.clearHotspots();
  PlazaScene.setSceneOptions(level.sceneOptions||{});
  if(level.id==='level3'){
    /* 卧室三人组：sleep 在床上（sleep on bed）、hug 抱毛毯、kiss 抱小熊 */
    const cast=[
      {noun:NOUNS.find(n=>n.w==='bear'),  pose:'sleep',stage:'bed', levelVerb:true},
      {noun:NOUNS.find(n=>n.w==='rabbit'),pose:'hug',  stage:'tree', levelVerb:true},
      {noun:NOUNS.find(n=>n.w==='cat'),   pose:'kiss', stage:'bench', levelVerb:true}
    ];
    /* 卧室里只有 bear 一只（sleep on bed）；hug/kiss 放到户外树下/长椅 */
    const lm=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS.in_bedroom)||[];
    const a=lm[0];
    if(a){
      const cfg=layerCfg('back');
      cast[0].spot={layer:'back',worldX:a.worldX,ax:a.worldX,ay:a.ay,s:cfg.scale*(a.scaleK||1),z:cfg.z,indoor:true};
      cast[0].worldX=a.worldX;
    }
    cast.forEach((p,i)=>spawnPlacement(p,i));
    /* 广场上五六个陪衬角色（不用关卡动词，保证关卡动词唯一） */
    const fillerPool=shuffle(ACTIVE_VERBS.filter(v=>['sleep','hug','kiss'].indexOf(v.pose)<0));
    const nouns=shuffle(NOUNS.slice());
    /* 和练习模式同款的严格防叠：陪衬角色与任何已放置角色（含关卡cast/桌对）冲突就换动词 */
    let fPlaced=0;
    for(const v of fillerPool){
      if(fPlaced>=6)break;
      const p={noun:nouns[fPlaced%nouns.length],pose:v.pose,stage:stageFor(v.pose)};
      spawnPlacement(p,20+fPlaced);
      const clash=game.items.some(q=>q!==p&&q.spot&&p.spot&&spotConflict(p.spot,q.spot));
      if(clash){
        if(p.el&&p.el.parentNode)p.el.parentNode.removeChild(p.el);
        if(p.host&&p.host.el&&p.host.el.parentNode)p.host.el.parentNode.removeChild(p.host.el);
        game.items=game.items.filter(q=>q!==p);
        if(p.host&&game.hosts)game.hosts=game.hosts.filter(h=>h!==p.host);
        continue;
      }
      fPlaced++;
    }
    /* 卧室热点 + 房子 zoom 热点 */
    BEDROOM_HOTSPOTS.forEach(h=>PlazaScene.addHotspot(h));
    PlazaScene.addHotspot(HOUSE_HOTSPOT);
  }
  updatePerchBird();
}
function setupPracticeHotspots(){
  PlazaScene.clearHotspots();
  /* 练习模式也可以 zoom 进卧室点床/枕头/毯子/台灯学单词 */
  BEDROOM_HOTSPOTS.forEach(h=>PlazaScene.addHotspot(h));
  PlazaScene.addHotspot(HOUSE_HOTSPOT);
}
/* 热点点击总入口：练习模式学单词；关卡模式判定 */
function onHotspot(id,a){
  if(performance.now()-lastDragEnd<260)return;
  if(id==='house'){
    zoomIntoBedroom();
    return;
  }
  if(id==='door'||id==='start')return;   // 门/按钮的联动已经在演员自己的 onClick 里做了
  if(game.gameMode==='practice'){
    const words={moon:['moon','月亮'],star:['star','星星'],night:['night','夜晚'],
      bed:['bed','床'],pillow:['pillow','枕头'],blanket:['blanket','毛毯'],lamp:['lamp','台灯']};
    const w=words[id]||[id,id];
    showLearn(w[0],w[1]);
    SFX.focus();
    return;
  }
  /* 关卡模式：场景物判定 */
  if(game.state!=='playing')return;
  const t=game.target;
  if(t&&t.type==='scene'&&t.word===id){
    hotspotSuccess(id);
  }else{
    hotspotWrong(id);
  }
}
function zoomIntoBedroom(){
  if(PlazaScene.isZoomed())return;
  PlazaScene.zoomToBedroom();
  SFX.focus();
  setTimeout(()=>{if(PlazaScene.isZoomed())$('#backToPlaza').classList.remove('hidden');},1550);
}
function zoomOutToPlaza(){
  PlazaScene.zoomReset();
  $('#backToPlaza').classList.add('hidden');
}
$('#backToPlaza').addEventListener('click',e=>{e.stopPropagation();SFX.btn();zoomOutToPlaza();});

/* ===== 关卡出题 ===== */
function levelTarget(){
  return game.roundOrder[game.round%game.roundOrder.length];
}
function clueEn(t){
  if(t.type==='scene')return t.word;
  return t.phrase||t.word;
}
function clueZh(t){
  if(t.type==='scene')return t.zh;
  return t.phraseZh||t.zh;
}
function renderRefLevel(t){
  $('#wNoun').textContent=t.word;$('#zNoun').textContent=t.zh;
  const isVerb=t.type==='verb';
  $('#colAct').style.display=isVerb?'flex':'none';
  $('#sep1').style.display='none';
  if(isVerb){
    const v=VERBS.find(x=>x.pose===t.pose);
    /* 有自然搭配短语时第二列显示短语（hug → hug blanket），否则藏掉避免重复 */
    if(t.phrase&&t.phrase!==t.word){
      $('#wAct').textContent=t.phrase;
      $('#zAct').textContent=t.phraseZh||t.zh;
    }else{
      $('#colAct').style.display='none';
    }
  }
  $('#poseIcon').innerHTML='';
  if(isVerb){
    const box=$('#poseIcon');
    box.innerHTML=`<svg width="76" height="76" viewBox="0 0 76 76" style="overflow:visible"><g class="rigHost"></g></svg>`;
    makeHost(box.querySelector('.rigHost'),'hero',variantOf(t.pose,'grass'),'none',{W:76,H:76});
  }else{
    $('#poseIcon').innerHTML=sceneIconSvg(t.word);
  }
}
/* 场景物参考图：剪纸风 inline SVG 小图标 */
function sceneIconSvg(word){
  const INK2='#3b2b25',RIM2='#fff8eb';
  const P=(d,f,sw)=>'<path d="'+d+'" fill="'+f+'" stroke="'+RIM2+'" stroke-width="'+((sw||3)+1.6)+'" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+INK2+'" stroke-width="'+(sw||3)+'" stroke-linejoin="round"/>';
  const RR=(x,y,w,h,rx,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+RIM2+'" stroke-width="4"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="none" stroke="'+INK2+'" stroke-width="2.2"/>';
  let inner='';
  if(word==='bed'){
    inner=RR(8,32,60,26,9,'#9ec4b6')+RR(12,22,20,14,6,'#fff8eb')+RR(30,34,36,20,6,'#ff9ab8')+RR(8,56,64,8,3,'#8a583b');
  }else if(word==='pillow'){
    inner=RR(14,22,48,32,14,'#fff8eb')+'<path d="M20 30Q38 24 56 30M20 44Q38 50 56 44" fill="none" stroke="#d8cbb2" stroke-width="2.4" stroke-linecap="round"/>';
  }else if(word==='blanket'){
    inner=RR(12,20,52,38,8,'#ff9ab8')+'<path d="M18 30H58M18 40H58M18 50H58" stroke="#d97c9b" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+RR(12,20,52,12,8,'#ffc2d6');
  }else if(word==='lamp'){
    inner=P('M28 14H48L54 34H22Z','#fff3ad',2.6)+RR(35,34,6,20,2,'#8a583b')+'<ellipse cx="38" cy="58" rx="14" ry="5" fill="#7a4b31" stroke="'+RIM2+'" stroke-width="3"/><ellipse cx="38" cy="58" rx="14" ry="5" fill="none" stroke="'+INK2+'" stroke-width="1.8"/>'+'<circle cx="38" cy="24" r="17" fill="rgba(255,240,170,.3)"/>';
  }else if(word==='moon'){
    inner='<circle cx="38" cy="36" r="24" fill="rgba(255,240,180,.35)"/>'+P('M44 12Q24 20 24 38Q24 56 44 62Q30 52 30 37Q30 22 44 12Z','#fdf3c8',2.6);
  }else if(word==='star'){
    inner=P('M38 10L44 30L64 30L48 43L54 63L38 51L22 63L28 43L12 30L32 30Z','#ffe047',2.6);
  }else if(word==='night'){
    inner='<rect x="8" y="8" width="60" height="56" rx="12" fill="#16254e" stroke="'+RIM2+'" stroke-width="4"/><rect x="8" y="8" width="60" height="56" rx="12" fill="none" stroke="'+INK2+'" stroke-width="2.2"/>'+P('M48 18Q34 24 34 38Q34 50 48 56Q40 48 40 37Q40 26 48 18Z','#fdf3c8',2)+P('M22 16L24 22L30 22L25 26L27 32L22 28L17 32L19 26L14 22L20 22Z','#ffe047',1.6)+P('M54 40L55 44L59 44L56 46L57 50L54 48L51 50L52 46L49 44L53 44Z','#ffe047',1.4);
  }else{
    inner='<circle cx="38" cy="38" r="24" fill="#ffd98a" stroke="'+INK2+'" stroke-width="2.5"/>';
  }
  return '<svg width="76" height="76" viewBox="0 0 76 76">'+inner+'</svg>';
}
function renderInstructionLevel(t){
  if(t.type==='scene'){
    $('#instruction').innerHTML='找到 <b>'+t.zh+'（'+t.word+'）</b>，它藏在场景里，拍下它！'+(['bed','pillow','blanket','lamp'].indexOf(t.word)>=0?'<br><small>💡 点房子 zoom 进卧室找找看</small>':'');
  }else{
    $('#instruction').innerHTML='找到正在 <b>'+clueZh(t)+'（'+clueEn(t)+'）</b> 的角色，拍下它！';
  }
}
function askLevel(){
  game.attempts=0;game.hinted=false;
  const t=game.target;
  renderRefLevel(t);renderInstructionLevel(t);
  scene.classList.remove('nounStage');
  game.state='playing';
  speakSeq([clueEn(t)]);
  SFX.focus();
}
function startLevel(levelId){
  const level=LEVELS[levelId];
  if(!level)return;
  game.session++;
  game.level=level;
  game.round=0;game.stageScore=0;game.total=0;game.perfect=0;
  game.wrongs=[];game.recent=[];game.attempts=0;game.hinted=false;
  game.roundOrder=shuffle(level.targets.slice());
  initAudio();BGM_ACTIVE=BGM_LEVEL;startBGM();duckBGM(false);
  $('#menu').classList.add('hidden');$('#result').classList.add('hidden');
  zoomOutToPlaza();
  setupLevelScene(level);
  updateProgress();
  toast('🌙 '+level.name,'good',1800);
  game.target=levelTarget();
  askLevel();
}
function startPractice(){
  game.session++;
  game.level=null;
  game.round=0;game.stageScore=0;game.total=0;game.perfect=0;
  game.wrongs=[];game.recent=[];
  initAudio();BGM_ACTIVE=BGM;startBGM();duckBGM(false);
  $('#menu').classList.add('hidden');$('#result').classList.add('hidden');
  zoomOutToPlaza();
  PlazaScene.setSceneOptions({dayNightSplit:false});
  buildPracticeScene();
  setupPracticeHotspots();
  game.state='explore';
  updateProgress();
  showLearn('I Spy','到处点一点，学单词');
}
function nextLevelRound(){
  if(game.round+1>=game.roundOrder.length)return settle();
  game.round++;
  updateProgress();
  game.target=levelTarget();
  askLevel();
}

/* ===== 进度 ===== */
function updateProgress(){
  if(game.gameMode==='practice'){
    $('#levelInfo').innerHTML='练习模式 · 自由探索<small>点角色 / 场景物学单词，🏠 点房子进卧室</small>';
    $('#levelProgress .lab').textContent='自由练习';
    $('#dots').innerHTML='';
    $('#shuffleBtn').classList.remove('hidden');
    $('#refCard').style.display='none';
    $('#learnCard').classList.remove('hidden');
    $('#instruction').innerHTML='';
    $('#hintBtn').style.display='none';
    return;
  }
  const total=game.roundOrder.length||10;
  $('#levelInfo').innerHTML=(game.level?game.level.name:'关卡模式')+' · 第 '+(game.round+1)+' / '+total+' 张<small>已拍对 '+game.stageScore+' 张</small>';
  $('#levelProgress .lab').textContent='拍摄进度';
  $('#dots').innerHTML=Array.from({length:total},(_,i)=>'<div class="pdot '+(i<=game.round?'done':'')+'"></div>').join('');
  $('#shuffleBtn').classList.add('hidden');
  $('#refCard').style.display='flex';
  $('#learnCard').classList.add('hidden');
  $('#hintBtn').style.display='';
}
function showBanner(n,cb){if(cb)cb();}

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
  if(window.PlazaScene&&PlazaScene.highlightHotspot){
    PlazaScene.hotspotActors().forEach(a=>PlazaScene.highlightHotspot(a.el.dataset.hs,false));
  }
}

/* ===== 关卡判定 ===== */
function targetChar(){
  const t=game.target;
  if(!t||t.type!=='verb')return null;
  return game.items.find(p=>p.levelVerb&&p.pose===t.pose)||null;
}
function matches(item){
  const t=game.target;
  if(!t||t.type!=='verb')return false;
  return item.pose===t.pose&&!!item.levelVerb;
}
function onShoot(item){
  if(game.state!=='playing')return;
  if(matches(item))success();else wrong(item);
}
function success(){
  const session=game.session;
  game.state='feedback';doFlash();SFX.shutter();SFX.correct();
  const t=game.target;
  audience('cheer');stars();
  const it=targetChar();
  if(it&&it.el)it.el.classList.add('pop','focused');
  game.stageScore++;game.total++;
  if(game.attempts===0)game.perfect++;
  updateProgress();
  const said=clueEn(t);
  toast('📸 咔嚓！','good',900);
  setTimeout(()=>{if(game.session!==session)return;SFX.cheer();toast('🔊 '+said,'',1350);speakSeq([said,'Nice shot!']);},240);
  setTimeout(()=>{if(game.session!==session)return;cutCover.classList.remove('go');void cutCover.offsetWidth;cutCover.classList.add('go');SFX.shutter();},2550);
  setTimeout(()=>{if(game.session!==session)return;clearFocus();nextLevelRound();},2870);
}
function hotspotSuccess(id){
  const session=game.session;
  game.state='feedback';doFlash();SFX.shutter();SFX.correct();
  const t=game.target;
  audience('cheer');stars();
  PlazaScene.highlightHotspot(id,true);
  game.stageScore++;game.total++;
  if(game.attempts===0)game.perfect++;
  updateProgress();
  const said=clueEn(t);
  toast('📸 咔嚓！','good',900);
  setTimeout(()=>{if(game.session!==session)return;SFX.cheer();toast('🔊 '+said,'',1350);speakSeq([said,'Nice shot!']);},240);
  setTimeout(()=>{if(game.session!==session)return;cutCover.classList.remove('go');void cutCover.offsetWidth;cutCover.classList.add('go');SFX.shutter();},2550);
  setTimeout(()=>{if(game.session!==session)return;clearFocus();nextLevelRound();},2870);
}
function hotspotWrong(id){
  if(game.state!=='playing')return;
  game.attempts++;
  SFX.shutter();setTimeout(()=>{SFX.wrong();audience('sigh');},150);
  const t=game.target;
  toast('❌ That is '+id+' · 那是别的，再找找','bad',1500);
  speak('That is '+id);
  setTimeout(()=>{
    if(game.state==='playing'&&t)toast('✅ '+clueZh(t)+' · '+clueEn(t),'',1600);
  },1300);
}
function diffHint(item,t){
  if(item.noun.w&&item.pose){
    const v=VERBS.find(x=>x.pose===item.pose);
    return 'That is '+item.noun.w+' '+(PROG[item.pose]||item.pose)+' · 那是'+item.noun.zh+'在'+((v&&v.zh)||'');
  }
  return 'Not this one · 再看看';
}
const PROG={'wake-up':'waking up',look:'looking',see:'seeing',watch:'watching',listen:'listening',sing:'singing',play:'playing',draw:'drawing',eat:'eating',drink:'drinking',sleep:'sleeping',wash:'washing',sit:'sitting',stand:'standing',walk:'walking',run:'running',jump:'jumping',fly:'flying',go:'going',come:'coming',stop:'stopping',find:'finding',give:'giving',help:'helping',clean:'cleaning',cut:'cutting',dig:'digging',ride:'riding',thank:'thanking',kick:'kicking',welcome:'welcoming',open:'opening',close:'closing',roll:'rolling',hug:'hugging',kiss:'kissing',swim:'swimming',lose:'losing',start:'starting',wake:'waking up'};
function wrong(item){
  if(game.state!=='playing')return;
  const session=game.session;
  game.state='feedback';
  const t=game.target;
  game.attempts++;SFX.shutter();setTimeout(()=>{SFX.wrong();audience('sigh');},150);
  item.el.classList.add('shake','focused');showBubble(item.el,true);
  const what=diffHint(item,t);
  toast('❌ '+what,'bad',1500);speak(what);
  setTimeout(()=>{
    if(game.session!==session)return;
    item.el.classList.remove('shake','focused');showBubble(item.el,false);
    /* 高亮正确目标：动词题 pan 到角色；场景题 pan/zoom 到热点 */
    if(t.type==='verb'){
      const it=targetChar();
      if(it){inertiaDegPerSec=0;
        if(it.spot.indoor)zoomIntoBedroom();
        else PlazaScene.panToWorldX(it.spot.worldX,it.spot.layer);
        it.el.classList.add('hint','focused');showBubble(it.el,true);}
    }else{
      guideToSceneTarget(t);
    }
    toast('✅ '+clueZh(t)+' · '+clueEn(t),'',1900);speakSeq([clueEn(t)]);
  },1150);
  setTimeout(()=>{
    if(game.session!==session)return;
    clearFocus();
    game.wrongs.push(clueEn(t));
    game.state='playing';
  },2600);
}
function guideToSceneTarget(t){
  inertiaDegPerSec=0;
  if(['bed','pillow','blanket','lamp'].indexOf(t.word)>=0){
    zoomIntoBedroom();
    setTimeout(()=>PlazaScene.highlightHotspot(t.word,true),1200);
  }else{
    /* 月亮/星星/夜晚：转到夜景最浓的方向（咖啡馆扇区 yaw≈37） */
    PlazaScene.panToWorldX(368,'back');
  }
}
function useHint(){
  if(game.state!=='playing'||game.hinted)return;
  game.hinted=true;
  const t=game.target;
  if(t.type==='verb'){
    const it=targetChar();
    if(it){inertiaDegPerSec=0;
      if(it.spot.indoor)zoomIntoBedroom();
      else PlazaScene.panToWorldX(it.spot.worldX,it.spot.layer);
      it.el.classList.add('hint','focused');}
    toast('💡 看闪烁的角色！就是它','',2000);speak('Look at the shining one!');
  }else{
    guideToSceneTarget(t);
    toast('💡 看闪烁的地方！就是那儿','',2000);speak('Look at the shining spot!');
  }
}

/* ===== 结算 ===== */
function settle(){
  game.state='over';
  zoomOutToPlaza();
  const save=loadSave();
  duckBGM(true);
  SFX.win();stars();setTimeout(()=>SFX.star(),520);
  const first=!save.cleared;
  save.cleared=true;
  save.best=Math.max(save.best||0,game.perfect);saveSave(save);
  $('#resTitle').textContent='太棒了！';
  $('#champion').textContent='🏆 摄影大师 · 一共拍对 '+game.total+' 张';
  $('#starRow').innerHTML='<div class="bigStar on">⭐</div><div class="starCap">'+(first?'得到 1 颗星':('最好成绩 '+save.best+' 张一次拍对'))+'</div>';
  const wrongs=[...new Set(game.wrongs)].slice(-6);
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
  zoomOutToPlaza();
  clearSceneItems();
  PlazaScene.clearHotspots();
  PlazaScene.setSceneOptions({dayNightSplit:false});
  $('#result').classList.add('hidden');$('#menu').classList.remove('hidden');duckBGM(false);
  $('#dots').innerHTML='';
  audience('cheer');
}
function updateModeUI(){
  $('#modePractice').classList.toggle('sel',game.gameMode==='practice');
  $('#modeLevel').classList.toggle('sel',game.gameMode==='level');
  $('#levelRow').style.display=game.gameMode==='level'?'flex':'none';
}
$('#modePractice').addEventListener('click',()=>{SFX.btn();game.gameMode='practice';updateModeUI();});
$('#modeLevel').addEventListener('click',()=>{SFX.btn();game.gameMode='level';updateModeUI();});
document.querySelectorAll('.lvPick').forEach(ch=>{
  ch.addEventListener('click',()=>{
    if(ch.disabled)return;
    document.querySelectorAll('.lvPick').forEach(c=>c.classList.remove('sel'));
    ch.classList.add('sel');SFX.btn();
  });
});
updateModeUI();
$('#menuBtn').addEventListener('click',()=>{SFX.btn();backToMenu();});
$('#startBtn').addEventListener('click',()=>{
  SFX.btn();
  if(game.gameMode==='level'){
    const sel=document.querySelector('.lvPick.sel');
    startLevel(sel?sel.dataset.level:'level3');
  }else{
    startPractice();
  }
});
$('#againBtn').addEventListener('click',()=>{
  SFX.btn();
  if(game.gameMode==='level'&&game.level)startLevel(game.level.id);else startPractice();
});
$('#homeBtn').addEventListener('click',()=>{SFX.btn();backToMenu();});
$('#hintBtn').addEventListener('click',()=>{SFX.btn();useHint();});
$('#shuffleBtn').addEventListener('click',()=>{
  SFX.btn();
  if(game.gameMode!=='practice')return;
  buildPracticeScene();
  toast('🔀 换了一批新动作！','good',1200);
});
/* 热点事件统一走这里 */
PlazaScene.setHotspotHandler(onHotspot);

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
