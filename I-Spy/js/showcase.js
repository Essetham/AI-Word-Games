/* 20-character panorama showcase — reuses the same paper-cut plaza, action pack,
   animal rigs and upper/lower-body BlendEngine as the I-Spy photo game. */
(function(){
'use strict';
const LV=window.L0VerbGame,KP=LV.keyposes,RG=LV.rig,SC=LV.scenes;
const BASE_S=0.38;
const f2=v=>(+v).toFixed(2);
const $=s=>document.querySelector(s);
const scene=$('#scene'),viewport=$('#viewport');

/* ---------- curated cast: 7 species × 20 distinct actions × 3 depth layers ---------- */
function firstLandmark(key,idx){
  const arr=(PlazaScene.LANDMARKS&&PlazaScene.LANDMARKS[key])||[];
  return arr[idx||0]||arr[0]||{layer:'back',worldX:480,ay:370};
}
function atLandmark(key,idx,patch){return Object.assign({},firstLandmark(key,idx),patch||{});}
const midX=x=>x*1.2,frontX=x=>x*1.5;
const CAST=[
  {kind:'cat',action:'wake-up',spot:atLandmark('on_balcony',0),strip:['window','sun','bed','blanket','clock'],words:['cat','wake up','up','house'],note:'二楼阳台醒来的小猫'},
  {kind:'bear',action:'sleep',spot:{layer:'back',worldX:374,ay:170,indoor:true},strip:['bed','blanket','clock','moon'],words:['bear','sleep','bed','in'],note:'小屋卧室里睡觉的小熊'},
  {kind:'hero',action:'eat',blend:{upperBase:'eat',lowerBase:'sit'},spot:atLandmark('on_stool',2),words:['boy','eat','sit','under','umbrella'],note:'遮阳伞下吃东西'},
  {kind:'bunny',action:'drink',blend:{upperBase:'drink',lowerBase:'sit'},spot:atLandmark('on_stool',3),words:['rabbit','drink','table','chair'],note:'咖啡桌旁喝饮料'},
  {kind:'shiba',action:'welcome',spot:{layer:'mid',worldX:midX(775),ay:440},words:['dog','welcome','apple','banana','shop'],note:'水果小吃摊前迎宾'},

  {kind:'frog',action:'swim',spot:atLandmark('in_pond',0),words:['frog','swim','water','in','fish','duck'],note:'池塘里游泳'},
  {kind:'bird',action:'fly',spot:atLandmark('in_sky',0),words:['bird','fly','sky','up','sun'],note:'池塘与樱花上空飞翔'},
  {kind:'hero',action:'dig',spot:atLandmark('in_sandbox',0),words:['boy','dig','sand','bucket','shell'],note:'沙坑里挖沙'},
  {kind:'cat',action:'wash',spot:{layer:'back',worldX:1138,ay:370},words:['cat','wash','water','wet','clean'],note:'池塘边洗洗刷刷'},
  {kind:'bunny',action:'listen',blend:{upperBase:'listen',lowerBase:'sit'},spot:atLandmark('on_bench',0),words:['rabbit','listen','sit','on','tree'],note:'樱花长椅上倾听'},

  {kind:'bear',action:'hug',spot:atLandmark('by_party_table',0),words:['bear','friend','hug','birthday','party','cake','balloon'],note:'派对桌旁拥抱朋友'},
  {kind:'hero',action:'draw',spot:atLandmark('by_easel',0),words:['boy','draw','desk','paper','pencil'],note:'画架旁画画'},
  {kind:'shiba',action:'kick',spot:atLandmark('by_goal',0),words:['dog','kick','football','ball','grass'],note:'球门前踢球'},
  {kind:'cat',action:'sing',blend:{upperBase:'sing',lowerBase:'walk'},spot:{layer:'mid',worldX:midX(2500),ay:440},words:['cat','sing','walk','happy'],note:'边走边唱歌'},
  {kind:'frog',action:'jump',spot:{layer:'front',worldX:frontX(2200),ay:522},words:['frog','jump','up','play','happy'],note:'近景广场跳起来'},

  {kind:'bear',action:'stop',spot:atLandmark('by_bus_stop',0),words:['bear','stop','stand','bus'],note:'公交站牌旁停下'},
  {kind:'hero',action:'ride',spot:{layer:'mid',worldX:midX(3450),ay:440},words:['boy','ride','bike','go','fast'],note:'车站旁骑自行车'},
  {kind:'shiba',action:'find',spot:atLandmark('on_stairs',3),words:['dog','find','look','bread','clock'],note:'面包屋台阶旁寻找'},
  {kind:'bunny',action:'run',spot:{layer:'front',worldX:frontX(3300),ay:522},words:['rabbit','run','fast','go','bus'],note:'近景追向巴士'},
  {kind:'cat',action:'roll',spot:{layer:'front',worldX:frontX(3550),ay:522},words:['cat','roll','ball','play','on'],note:'面包屋与咖啡屋交界处打滚'}
];

/* ---------- rhythm clips, lifted from the photo game's runtime ---------- */
const CLIPS={};
function avgHipX(id){
  const xs=KP.KEYFRAMES[id].keys.map(k=>RG.skeleton(k.pose).hip.x);
  return xs.reduce((a,b)=>a+b,0)/xs.length;
}
function defRhythmClip(id,dur,support){
  const loopId=(window.BlendEngine&&BlendEngine.loopVariantOf(id))||id;
  CLIPS[id]={name:id,rhythm:true,rhythmId:loopId,dur,lastT:LV.lastKeyTime(loopId),cx:avgHipX(loopId),support,sk0:RG.skeleton(KP.KEYFRAMES[loopId].keys[0].pose)};
}
const RHYTHM_SUPPORT={fly:'air',swim:'water',sleep:'lie','wake-up':'feet'};
const RHYTHM_DUR={run:1500,walk:2100,jump:1900,stop:1800,roll:2300,fly:2400,swim:2200,ride:1900};
const CLIP_IDS=[...new Set(CAST.flatMap(c=>[c.action,c.blend&&c.blend.upperBase,c.blend&&c.blend.lowerBase]).filter(Boolean))];
CLIP_IDS.forEach(id=>defRhythmClip(id,RHYTHM_DUR[id]||3000,RHYTHM_SUPPORT[id]||'feet'));

/* Outdoor props: strip only duplicate scene furniture / environmental pieces.
   Handheld and interaction props (burger, cup, shovel, ball, bike, pencil, foam,
   magnifier, microphone, balloons, cape, goggles, friends) stay with the action. */
const OUTDOOR_STRIP_PROPS={
  bed:1,blanket:1,clock:1,tv:1,sofa:1,table:1,chair:1,sink:1,faucet:1,
  door:1,box:1,tree:1,pond:1,pool:1,radio:1,swing:1,bush:1,stream:1,mat:1
};
function stripOutdoorSceneProps(props,indoor){
  if(indoor||!props)return props;
  const out={};
  Object.keys(props).forEach(k=>{if(!OUTDOOR_STRIP_PROPS[k])out[k]=props[k];});
  return out;
}

/* Local anchors inside the fixed 220×205 character card. This is the same contact-point
   algebra as the photo game: rig feet/hips are mapped to y≈176, then the card is scaled
   as a whole for its parallax layer. */
const ANCH={feet:[105,176],seat:[100,174],lie:[105,176],air:[105,90],water:[105,150]};
function anchorRig(c){
  if(c.rhythm)return {x:c.cx,y:c.support==='air'?460:c.support==='water'?618:c.support==='lie'?640:676};
  return {x:480,y:676};
}
function comboParams(h,c){
  return {a:ANCH[c.support]||ANCH.feet,r:anchorRig(c),s:BASE_S};
}
function comboTF(h,c){
  const P=comboParams(h,c);
  return 'translate('+P.a[0]+' '+P.a[1]+') scale('+f2(P.s)+') translate('+f2(-P.r.x)+' '+f2(-P.r.y)+')';
}

let uidSeq=0;
const hostList=[];
function makeHost(g,kind,clipName){
  const h={g,kind,clip:CLIPS[clipName],phase:Math.random()*4000,uid:'show'+(++uidSeq)};
  hostList.push(h);return h;
}
function loopTime(c,now,phase){
  const cycle=((now+phase)%c.dur)/c.dur;
  const isLoop=window.BlendEngine&&BlendEngine.isLoopAction(c.rhythmId);
  return isLoop?cycle*c.lastT:(cycle<.78?(cycle/.78)*c.lastT:c.lastT);
}
function renderBlend(h,now){
  const BE=BlendEngine;
  const upperBase=h.blend.upperBase,lowerBase=h.blend.lowerBase;
  const up=BE.loopVariantOf(upperBase)||upperBase;
  const low=lowerBase==='none'?'none':(BE.loopVariantOf(lowerBase)||lowerBase);
  const maxU=LV.lastKeyTime(up),maxL=low==='none'?0:LV.lastKeyTime(low);
  const durU=RHYTHM_DUR[upperBase]||2400,durL=RHYTHM_DUR[lowerBase]||2100;
  const phaseU=((now+h.phase)%durU)/durU;
  const tU=maxU*phaseU;
  const tL=low==='none'?0:(BE.isLoopAction(low)?maxL*(((now+h.phase*1.31)%durL)/durL):maxL);
  const res=BE.blendActions(up,tU,low,tL,{
    treadmill:true,showUpperProps:true,showLowerProps:true,showSceneProps:!!h.indoor,showFx:true
  });
  if(lowerBase==='sit'&&res.sampleL&&res.sampleL.props){
    res.sampleL={...res.sampleL,props:{...res.sampleL.props}};
    delete res.sampleL.props.chair;
  }
  const pose=res.pose;
  const lp=BE.lowerPropsSvg(res,h.uid),upProps=BE.upperPropsSvg(res,h.uid);
  const shift=res.dxTread?' transform="translate('+f2(-res.dxTread)+' 0)"':'';
  const lowerBack=lp.back?'<g'+shift+'>'+lp.back+'</g>':'',lowerFront=lp.front?'<g'+shift+'>'+lp.front+'</g>':'';
  const body=LV.animals.drawCharacter(pose,h.kind,'all',up);
  h.g.innerHTML=lowerBack+(upProps.back||'')+body+lowerFront+(upProps.front||'')+BE.offsetUpperFx(res)+BE.lowerFxSvg(res);
  const anchorClip=lowerBase==='sit'&&CLIPS.sit?CLIPS.sit:(CLIPS[lowerBase]||h.clip);
  h.g.setAttribute('transform',comboTF(h,anchorClip));
}
function renderHost(h,now){
  if(h.blend&&window.BlendEngine){renderBlend(h,now);return;}
  const c=h.clip;
  const actionT=loopTime(c,now,h.phase);
  const raw=LV.sampleAction(c.rhythmId,actionT);
  const pose=raw.pose;
  const props={...stripOutdoorSceneProps(raw.props,!!h.indoor)};
  if(h.strip)h.strip.forEach(k=>{delete props[k];});
  const frame={...raw,id:h.uid,pose,props};
  const drawHero=(pp,part)=>LV.animals.drawCharacter(pp,h.kind,part,c.name);
  const drawFriend=(pp,part)=>LV.animals.drawFriend(pp,h.kind,part);
  const theme=['bunny','shiba','frog'].includes(h.kind)?h.kind:'hero';
  h.g.innerHTML=SC.keyBody(c.rhythmId,frame,'hero',undefined,{drawHero,drawFriend,theme,hideGround:true});
  h.g.setAttribute('transform',comboTF(h,c));
}

/* ---------- DOM placement and word bubbles ---------- */
const items=[];
function comboHTML(){
  return '<div class="combo"><div class="critter"><svg viewBox="0 0 210 190" width="210" height="190"><g class="rigHost"></g></svg></div></div>';
}
function speak(text){
  try{
    if(!window.speechSynthesis)return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.rate=.82;u.pitch=1.12;u.volume=.95;
    speechSynthesis.speak(u);
  }catch(e){}
}
function buildCast(){
  window.PlazaScene.mount(scene);
  CAST.forEach((c,idx)=>{
    const sp=c.spot,cfg=PlazaScene.LAYER_CFG[sp.layer]||PlazaScene.LAYER_CFG.back;
    const el=document.createElement('div');
    el.className='item'+(sp.indoor?' indoor':'')+(sp.ay<250?' lowBubble':'');
    el.dataset.idx=idx;el.dataset.layer=sp.layer;el.dataset.action=c.action;el.dataset.kind=c.kind;
    el.style.left=(PlazaScene.worldXToScreenX(sp.worldX,sp.layer)-110).toFixed(1)+'px';
    el.style.top=(sp.ay-184.5).toFixed(1)+'px';
    el.style.zIndex=cfg.z;
    el.tabIndex=0;
    el.setAttribute('role','button');
    el.setAttribute('aria-label',c.note+'：'+c.words.join(', '));
    el.innerHTML=comboHTML()+'<div class="bubble">'+c.words.join(' · ')+'</div>';
    const combo=el.querySelector('.combo');
    combo.style.transform='scale('+cfg.scale.toFixed(3)+')';
    combo.style.transformOrigin='50% 90%';
    scene.appendChild(el);
    const host=makeHost(el.querySelector('.rigHost'),c.kind,c.action);
    host.world=true;host.indoor=!!sp.indoor;host.blend=null;host.strip=c.strip||null;
    if(c.blend&&window.BlendEngine){
      const upper=BlendEngine.loopVariantOf(c.blend.upperBase)||c.blend.upperBase;
      const lower=c.blend.lowerBase==='none'?'none':(BlendEngine.loopVariantOf(c.blend.lowerBase)||c.blend.lowerBase);
      host.blend={upper,lower,upperBase:c.blend.upperBase,lowerBase:c.blend.lowerBase};
    }
    const rec={def:c,spot:sp,el,host,visible:true};
    items.push(rec);
    const activate=()=>{
      el.classList.add('focused');
      clearTimeout(rec.focusTimer);
      rec.focusTimer=setTimeout(()=>el.classList.remove('focused'),1800);
      speak(c.words.join(' '));
    };
    el.addEventListener('click',e=>{e.stopPropagation();activate();});
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}});
  });
  const vocab=new Set();
  CAST.forEach(c=>c.words.forEach(w=>String(w).split(/\s+/).forEach(x=>vocab.add(x))));
  $('#coverageBadge').textContent='20 个角色 · 覆盖 '+vocab.size+' 个 L0 词汇';
}

/* ---------- 360° camera: drag inertia, wheel, keys, buttons and sector jumps ---------- */
let dragState=null,inertiaDegPerSec=0,heldRotDir=0,rotBtnDownAt=0,lastCameraT=0;
const rotKeys=new Set();
function resize(){
  const s=Math.min(window.innerWidth/960,window.innerHeight/544);
  $('#stage').style.transform='scale('+s+')';
}
window.addEventListener('resize',resize);resize();
function dismissHint(){const el=$('#hint');if(el)el.classList.add('used');}
function updateCameraControls(now){
  const dt=Math.min(.05,Math.max(0,(now-(lastCameraT||now))/1000));lastCameraT=now;
  let dir=heldRotDir;
  if(rotKeys.has('left'))dir-=1;
  if(rotKeys.has('right'))dir+=1;
  if(dir){
    PlazaScene.rotateBy(dir*76*dt);
    inertiaDegPerSec=0;
  }else if(inertiaDegPerSec){
    PlazaScene.rotateBy(inertiaDegPerSec*dt);
    inertiaDegPerSec*=Math.pow(.055,dt);
    if(Math.abs(inertiaDegPerSec)<2)inertiaDegPerSec=0;
  }
}
function syncItemsToCamera(now){
  PlazaScene.tick(now);
  $('#deg').textContent=String(Math.round(PlazaScene.getYaw())%360).padStart(3,'0')+'°';
  const sector=PlazaScene.sectorLabel();
  $('#sectorName').textContent=sector;
  const cam=PlazaScene.getYaw()/360*PlazaScene.PAN_W;
  const active=cam<950?0:cam<1880?1:cam<2780?2:3;
  document.querySelectorAll('.sectorBtns button').forEach((b,i)=>b.classList.toggle('active',i===active));
  for(const it of items){
    const sx=PlazaScene.worldXToScreenX(it.spot.worldX,it.spot.layer);
    if(sx<-165||sx>PlazaScene.VIEW_W+165){
      it.el.style.display='none';it.visible=false;
    }else{
      it.el.style.display='';it.el.style.left=(sx-110).toFixed(1)+'px';it.visible=true;
    }
    it.host.hiddenByCamera=!it.visible;
  }
}
viewport.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.target.closest('#topBar')||e.target.closest('.rotBtn'))return;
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
  if(Math.abs(dragState.totalDx)>6)dismissHint();
  const dt=Math.max(.008,(now-dragState.lastT)/1000);dragState.lastT=now;
  dragState.vel=dragState.vel*.55+(deg/dt)*.45;
});
function endViewportDrag(e){
  if(!dragState||e.pointerId!==dragState.id)return;
  if(Math.abs(dragState.totalDx)>6)inertiaDegPerSec=Math.max(-170,Math.min(170,dragState.vel));
  dragState=null;viewport.classList.remove('dragging');
}
window.addEventListener('pointerup',endViewportDrag);
window.addEventListener('pointercancel',endViewportDrag);
viewport.addEventListener('wheel',e=>{
  e.preventDefault();
  const d=e.deltaX||e.deltaY;
  inertiaDegPerSec=0;
  PlazaScene.rotateBy(d/PlazaScene.PAN_W*360*.9);
  dismissHint();
},{passive:false});
function bindRotButton(sel,dir){
  const btn=$(sel);if(!btn)return;
  btn.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();
    heldRotDir=dir;rotBtnDownAt=performance.now();btn.classList.add('holding');dismissHint();
    try{btn.setPointerCapture(e.pointerId);}catch(err){}
  });
  const release=()=>{
    if(heldRotDir===dir)heldRotDir=0;
    btn.classList.remove('holding');
  };
  btn.addEventListener('pointerup',release);btn.addEventListener('pointercancel',release);btn.addEventListener('lostpointercapture',release);
  btn.addEventListener('click',e=>{
    e.stopPropagation();
    if(performance.now()-rotBtnDownAt<280)PlazaScene.rotateBy(35*dir);
  });
}
bindRotButton('#rotLeft',-1);bindRotButton('#rotRight',1);
document.addEventListener('keydown',e=>{
  const k=String(e.key).toLowerCase();
  if(e.key==='ArrowLeft'||k==='a'){rotKeys.add('left');dismissHint();e.preventDefault();}
  if(e.key==='ArrowRight'||k==='d'){rotKeys.add('right');dismissHint();e.preventDefault();}
});
document.addEventListener('keyup',e=>{
  const k=String(e.key).toLowerCase();
  if(e.key==='ArrowLeft'||k==='a')rotKeys.delete('left');
  if(e.key==='ArrowRight'||k==='d')rotKeys.delete('right');
});
window.addEventListener('blur',()=>rotKeys.clear());

const SECTOR_CENTERS=[475,1415,2330,3190];
document.querySelectorAll('.sectorBtns button').forEach((btn,i)=>{
  btn.addEventListener('click',e=>{
    e.stopPropagation();
    PlazaScene.panToWorldX(SECTOR_CENTERS[i],'back');
    dismissHint();
  });
});
$('#labelToggle').addEventListener('click',e=>{
  e.stopPropagation();
  const on=!document.body.classList.contains('showLabels');
  document.body.classList.toggle('showLabels',on);
  e.currentTarget.setAttribute('aria-pressed',String(on));
  e.currentTarget.textContent=on?'隐藏全部词签':'显示全部词签';
});

/* ---------- main loop ---------- */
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
    if(h.hiddenByCamera)continue;
    renderHost(h,now);
  }
}

buildCast();
PlazaScene.setYaw(47.5);
requestAnimationFrame(frameLoop);
})();
