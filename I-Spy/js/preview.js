window.onerror = function (m, src, ln) { document.title = 'ERR ' + m + ' @' + ln; };
  window.addEventListener('unhandledrejection', function (e) { document.title = 'ERR ' + (e.reason && e.reason.message || e.reason); });


/* ===== 39 个全量动作逐帧预览台：直接使用上方 6 个 L0VerbGame 引擎块 ===== */
(function(){
'use strict';
const LV=window.L0VerbGame, KP=LV.keyposes, RG=LV.rig, SC=LV.scenes;
const f2=v=>(+v).toFixed(2);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const VERBS=[
 {id:'wake-up',word:'wake up',zh:'醒来'},{id:'look',word:'look',zh:'看'},{id:'see',word:'see',zh:'看见'},
 {id:'watch',word:'watch',zh:'观看'},{id:'listen',word:'listen',zh:'听'},{id:'sing',word:'sing',zh:'唱歌'},
 {id:'play',word:'play',zh:'玩'},{id:'draw',word:'draw',zh:'画画'},{id:'eat',word:'eat',zh:'吃'},
 {id:'drink',word:'drink',zh:'喝'},{id:'sleep',word:'sleep',zh:'睡觉'},{id:'wash',word:'wash',zh:'洗'},
 {id:'sit',word:'sit',zh:'坐'},{id:'stand',word:'stand',zh:'站'},{id:'walk',word:'walk',zh:'走'},
 {id:'run',word:'run',zh:'跑'},{id:'jump',word:'jump',zh:'跳'},{id:'fly',word:'fly',zh:'飞'},
 {id:'go',word:'go',zh:'去'},{id:'come',word:'come',zh:'来'},{id:'stop',word:'stop',zh:'停下'},
 {id:'find',word:'find',zh:'找到'},{id:'give',word:'give',zh:'给'},{id:'help',word:'help',zh:'帮助'},
 {id:'clean',word:'clean',zh:'打扫'},{id:'cut',word:'cut',zh:'剪'},{id:'dig',word:'dig',zh:'挖'},
 {id:'ride',word:'ride',zh:'骑'},{id:'thank',word:'thank',zh:'感谢'},{id:'kick',word:'kick',zh:'踢'},
 {id:'welcome',word:'welcome',zh:'欢迎'},{id:'open',word:'open',zh:'打开'},{id:'close',word:'close',zh:'关上'},
 {id:'roll',word:'roll',zh:'滚动'},{id:'hug',word:'hug',zh:'拥抱'},{id:'kiss',word:'kiss',zh:'亲吻'},
 {id:'swim',word:'swim',zh:'游泳'},{id:'lose',word:'lose',zh:'丢失'},{id:'start',word:'start',zh:'开始'}
];
const KINDS=[
 {id:'hero',zh:'男孩'},{id:'bear',zh:'熊'},{id:'bunny',zh:'兔'},{id:'cat',zh:'猫'},
 {id:'shiba',zh:'柴犬'},{id:'frog',zh:'青蛙'},{id:'bird',zh:'鸟'}
];
const SUPPORT={'wake-up':'lie',sleep:'lie',fly:'air',swim:'water'};
const DUR={run:1500,walk:2100,jump:1900,stop:1800,roll:2300,fly:2400,swim:2200};
const durOf=id=>DUR[id]||3000;
const supportOf=id=>SUPPORT[id]||'feet';
const metaOf=id=>{
  const kf=KP.KEYFRAMES[id], keys=kf.keys;
  return {id,keys,lastT:LV.lastKeyTime(id),dur:durOf(id),support:supportOf(id),
    hasFriend:keys.some(k=>!!k.friend),
    propKeys:[...new Set(keys.flatMap(k=>Object.keys(k.props||{})))],
    fxTypes:[...new Set(keys.flatMap(k=>(k.fx||[]).map(f=>f.type)))]};
};
const METAS=Object.fromEntries(VERBS.map(v=>[v.id,metaOf(v.id)]));
let curKind='hero', speed=1, playing=true;

/* 包围盒：英雄关节/头耳 + 朋友关节 + KEYFRAMES.cloud，保证互动道具/朋友/特效不被裁掉。 */
const boundsCache={};
function boundsOf(id,kind){
  const key=id+'|'+kind;
  if(boundsCache[key])return boundsCache[key];
  const meta=METAS[id], pro=LV.animals.propOf(kind||'hero'), et=LV.animals.earTopOf(kind||'hero');
  const hr=47*pro.headS+et, hw=55*pro.headS;
  const cloud=KP.KEYFRAMES[id].cloud;
  let x0=cloud.x,y0=cloud.y,x1=cloud.x+cloud.w,y1=cloud.y+cloud.h;
  const addSk=sk=>{
    ['head','shoulder','hip','leftHand','rightHand','leftFoot','rightFoot','leftElbow','rightElbow','leftKnee','rightKnee'].forEach(nm=>{
      const p=sk[nm];x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);
    });
    x0=Math.min(x0,sk.head.x-hw);x1=Math.max(x1,sk.head.x+hw);y0=Math.min(y0,sk.head.y-hr);
  };
  for(let i=0;i<=16;i++){
    const raw=LV.sampleAction(id,(i/16)*meta.lastT);
    addSk(RG.skeleton(raw.pose));
    if(raw.friend)addSk(RG.skeleton(raw.friend));
  }
  return (boundsCache[key]={x0:x0-24,y0:y0-12,x1:x1+24,y1:y1+6});
}
function fitTF(id,kind,W,H){
  const b=boundsOf(id,kind), bw=b.x1-b.x0, bh=b.y1-b.y0;
  const s=Math.min((W-5)/bw,(H-5)/bh);
  const tx=W/2-s*(b.x0+b.x1)/2, ty=H/2-s*(b.y0+b.y1)/2;
  return `translate(${f2(tx)} ${f2(ty)}) scale(${f2(s)})`;
}
function drawFrame(id,actionT,kind,uid){
  const raw=LV.sampleAction(id,actionT);
  const frame={...raw,id:uid,pose:{...raw.pose,face:{...raw.pose.face}}};
  const drawHero=(pp,part)=>LV.animals.drawCharacter(pp,kind,part,id);
  const drawFriend=(pp,part)=>LV.animals.drawFriend(pp,kind,part);
  const theme=['bunny','shiba','frog'].includes(kind)?kind:'hero';
  return SC.keyBody(id,frame,'hero',undefined,{drawHero,drawFriend,theme,hideGround:false});
}
function paintHost(g,id,actionT,kind,W,H,uid){
  g.innerHTML=drawFrame(id,actionT,kind,uid);
  g.setAttribute('transform',fitTF(id,kind,W,H));
}

/* ── 控制条 ─────────────────────────────────────────────── */
function chip(text,on,fn,title){
  const b=document.createElement('button');b.type='button';b.className='chip'+(on?' on':'');b.innerHTML=text;if(title)b.title=title;
  b.addEventListener('click',fn);return b;
}
const speciesBox=document.getElementById('species'), speedBox=document.getElementById('speeds');
KINDS.forEach(k=>{
  const b=chip(k.id+' '+k.zh,k.id===curKind,()=>{curKind=k.id;refreshAll();});
  b.dataset.kind=k.id;speciesBox.appendChild(b);
});
[.5,1,1.5].forEach(v=>{
  const b=chip(v+'×',v===1,()=>{speed=v;refreshSpeed();});
  b.dataset.speed=v;speedBox.appendChild(b);
});
const pauseBtn=chip('⏸ 暂停',false,()=>{playing=!playing;pauseBtn.innerHTML=playing?'⏸ 暂停':'▶ 播放';pauseBtn.classList.toggle('on',!playing);});
pauseBtn.id='pauseBtn';speedBox.appendChild(pauseBtn);
function refreshSpeed(){
  speedBox.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===speed));
}
document.getElementById('stats').innerHTML='<b>39</b> 个全量动作 · <b>8</b> 帧/条 · 含互动对象/朋友/特效';

/* ── 卡片 DOM ───────────────────────────────────────────── */
const cardsBox=document.getElementById('cards');
const players=[], strips=[];
function keyNear(meta,t,step){
  return Math.min(...meta.keys.map(k=>Math.abs(k.t-t)))<=step*.5+1e-6;
}
function propText(list){return list.length?list.map(esc).join('、'):'无';}
function buildCard(v,index){
  const meta=METAS[v.id], keys=meta.keys;
  const card=document.createElement('section');card.className='card';card.id='card-'+v.id;
  const tags=[
    `<span class="tag">${meta.support}</span>`,
    `<span class="tag">${meta.dur}ms</span>`,
    `<span class="tag">${keys.length} 关键帧</span>`,
    meta.hasFriend?'<span class="tag hot">双人互动</span>':''
  ].join('');
  const step=meta.lastT/7;
  const cells=[];
  for(let i=0;i<8;i++){
    const t=i*step, isKey=keyNear(meta,t,step);
    cells.push(`<figure class="cell${isKey?' key':''}" data-i="${i}"><svg viewBox="0 0 148 150" width="148" height="150"><g class="rigHost"></g></svg><figcaption>t = ${f2(t)}</figcaption></figure>`);
  }
  const notes=keys.map((k,i)=>`<li data-key="${i}"><b>${k.t.toFixed(2)}</b><span>${esc(k.label||k.id)}</span></li>`).join('');
  const times=keys.map(k=>k.t.toFixed(2)).join(' → ');
  const labels=keys.map(k=>esc(k.label||k.id)).join(' → ');
  card.innerHTML=`<header><h2><em>${esc(v.word)}</em><span>${esc(v.zh)}</span></h2><div class="tags">${tags}</div></header>`+
    `<div class="strip">${cells.join('')}</div>`+
    `<div class="row2"><div class="player"><svg viewBox="0 0 220 205" width="220" height="205"><g class="rigHost"></g></svg><div class="speedline">0 → ${meta.lastT.toFixed(2)} · 78% 播放 / 22% 定格</div><button class="replay" type="button" title="从头重播">↻</button></div>`+
    `<ol class="notes">${notes}</ol><div class="side"><p><b>props</b><span>${propText(meta.propKeys)}</span></p><p><b>friend</b><span>${meta.hasFriend?'有（互动伙伴）':'无'}</span></p><p><b>FX</b><span>${propText(meta.fxTypes)}</span></p><p class="thin"><b>keys</b>${times}</p><p class="thin"><b>动作</b>${labels}</p></div></div>`;
  cardsBox.appendChild(card);
  const cellHosts=[...card.querySelectorAll('.cell .rigHost')].map((g,i)=>({g,t:i*step}));
  strips.push({id:v.id,cells:cellHosts});
  const pg=card.querySelector('.player .rigHost');
  const pl={id:v.id,meta,card,g:pg,clock:(index*137)%meta.dur,visible:true,
    notes:[...card.querySelectorAll('.notes li')],active:-1};
  card.querySelector('.replay').addEventListener('click',()=>{pl.clock=0;drawPlayer(pl);});
  players.push(pl);
}
VERBS.forEach(buildCard);

function renderStrip(st){
  st.cells.forEach((c,i)=>paintHost(c.g,st.id,c.t,curKind,148,150,'strip-'+st.id+'-'+i));
}
function renderAllStrips(){strips.forEach(renderStrip);}
function activeKeyIndex(meta,t){
  let at=0;
  for(let i=0;i<meta.keys.length;i++)if(t+1e-9>=meta.keys[i].t)at=i;
  return at;
}
function drawPlayer(pl){
  const u=pl.clock/pl.meta.dur;
  const actionT=u<.78?(u/.78)*pl.meta.lastT:pl.meta.lastT;
  paintHost(pl.g,pl.id,actionT,curKind,220,205,'player-'+pl.id);
  const at=activeKeyIndex(pl.meta,actionT);
  if(at!==pl.active){
    if(pl.active>=0&&pl.notes[pl.active])pl.notes[pl.active].classList.remove('on');
    if(pl.notes[at])pl.notes[at].classList.add('on');
    pl.active=at;
  }
}
function renderAllPlayers(){players.forEach(drawPlayer);}
function refreshAll(){
  speciesBox.querySelectorAll('[data-kind]').forEach(b=>b.classList.toggle('on',b.dataset.kind===curKind));
  renderAllStrips();
  renderAllPlayers();
}

/* 初始渲染：39 个播放器 + 312 个胶片格全部立即有内容。 */
renderAllStrips();
renderAllPlayers();

/* 39 个播放器按 30fps 节流；离屏卡片暂停，滚回视野后继续。 */
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      const idx=players.findIndex(p=>p.card===en.target.closest('.card'));
      if(idx>=0)players[idx].visible=en.isIntersecting;
    });
  },{rootMargin:'160px 0px'});
  players.forEach(p=>io.observe(p.card));
}
let lastPaint=performance.now();
function tick(ts){
  if(ts-lastPaint>=33){
    const delta=Math.min(100,Math.max(0,ts-lastPaint));
    lastPaint=ts;
    if(playing)players.forEach(pl=>{
      if(!pl.visible)return;
      pl.clock=(pl.clock+delta*speed)%pl.meta.dur;
      drawPlayer(pl);
    });
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
