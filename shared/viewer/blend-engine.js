(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const repo = isNode ? {
    rig: require('../motion/rig.js'),
    sample: require('../motion/sample.js'),
    keyposes: require('../actions/keyframes.js'),
    props: require('../kits/props.js'),
    fx: require('../kits/fx.js')
  } : root.ActionRepo;
  const rig = repo.rig, sample = repo.sample, kp = repo.keyposes, propsKit = repo.props, fxKit = repo.fx;
const PI=Math.PI;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const worldAngle=(from,to)=>Math.atan2(to.x-from.x,to.y-from.y)*180/PI;
const UPPER_CORE=['eat','drink','sing','listen','look','see','cut','kiss','thank','start'];
const UPPER_SCENE=['draw','wash','clean','find','give','hug','welcome','open','close','help','lose','watch'];
const LOWER_CORE=['walk','run','jump','kick','stop','sit','stand','ride','go','come'];
const LOWER_FULL=['dig','play','fly','roll','swim','sleep','wake-up'];
const ZH={eat:'吃',drink:'喝',sing:'唱歌',listen:'听',look:'看',see:'看见',cut:'剪',kiss:'亲吻',thank:'感谢',start:'开始',draw:'画画',wash:'洗',clean:'打扫',find:'找到',give:'给',hug:'拥抱',welcome:'欢迎',open:'打开',close:'关上',help:'帮助',lose:'丢失',watch:'观看',walk:'走',run:'跑',jump:'跳',kick:'踢',stop:'停下',sit:'坐',stand:'站',ride:'骑',go:'去',come:'来',dig:'挖',play:'荡秋千',fly:'飞',roll:'滚动',swim:'游泳',sleep:'睡觉','wake-up':'醒来'};
const PURE_UPPER=['eat','drink','sing','cut','kiss','clean','give','lose'];
const SCENE_UPPER=['draw','find','watch','wash','listen','look','see','open','close','welcome','start'];
// 循环版动作按上半身/下半身归类；两半都可以直接选 walk-loop 这类无缝循环动作
const LOOP_UPPER=['look','watch','listen','sing','draw','eat','drink','wash','clean','cut'];
const LOOP_LOWER=['walk','run','jump','fly','ride','roll','swim','play','dig','sleep'];
function isLoopAction(id){return !!(kp.KEYFRAMES[id]&&kp.KEYFRAMES[id].loop);}
function baseVariantOf(id){return kp.KEYFRAMES[id]&&kp.KEYFRAMES[id].loopOf?kp.KEYFRAMES[id].loopOf:id;}
function loopVariantOf(id){if(isLoopAction(id))return id;return (kp.LOOP_ACTIONS&&kp.LOOP_ACTIONS[id])||null;}
function neutralSample(){return {id:'neutral',pose:rig.pose({ground:true}),friend:null,props:{},fx:[]};}
function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
function lastTime(id){const keys=kp.KEYFRAMES[id].keys;return keys[keys.length-1].t;}
function yawOf(poseL,poseU,effectiveYawU,upperId,mode){
 const dirL=Math.sin(poseL.yaw*PI/180);
 if(mode==='lower')return poseL.yaw;
 if(mode==='upper')return effectiveYawU;
 if(Math.abs(dirL)>=.3){
   const blended=poseL.yaw+rig.normalizeYaw(effectiveYawU-poseL.yaw)*.22;
   return Math.abs(Math.sin(blended*PI/180))>=.7?blended:poseL.yaw;
 }
 return upperId==='none'?poseL.yaw:effectiveYawU;
}
function blendActions(upperId,tU,lowerId,tL,opts){
 opts=Object.assign({autoMirror:true,lowerLeanWeight:.75,upperLeanWeight:.85,upperAmp:1,yawMode:'auto',treadmill:false,showUpperProps:true,showLowerProps:true,showSceneProps:false,showFx:true},opts||{});
 const sampleU=upperId==='none'?neutralSample():sample.sampleAction(upperId,tU);
 const sampleL=lowerId==='none'?neutralSample():sample.sampleAction(lowerId,tL);
 const poseU=sampleU.pose,poseL=sampleL.pose;
 const skU=rig.skeleton(poseU),skL=rig.skeleton(poseL);
 const dirU=Math.sin(poseU.yaw*PI/180),dirL=Math.sin(poseL.yaw*PI/180);
 const mirrorU=!!(opts.autoMirror&&Math.abs(dirU)>=.3&&Math.abs(dirL)>=.3&&Math.sign(dirU)!==Math.sign(dirL));
 const effectiveYawU=mirrorU?rig.normalizeYaw(-poseU.yaw):poseU.yaw;
 const yaw=yawOf(poseL,poseU,effectiveYawU,upperId,opts.yawMode);
 const effectiveLeanU=mirrorU?-poseU.lean:poseU.lean;
 const lean=clamp(poseL.lean*opts.lowerLeanWeight+effectiveLeanU*opts.upperLeanWeight,-38,45);
 let x=poseL.x,dxTread=0;
 if(opts.treadmill&&lowerId!=='none'){
   const keys=kp.KEYFRAMES[lowerId].keys;
   const baseX0=keys&&keys[0]&&keys[0].pose?keys[0].pose.x:480;
   dxTread=x-baseX0;x-=dxTread;
 }
 const targets={};
 for(const nm of ['leftFoot','rightFoot'])if(poseL.targets&&poseL.targets[nm])targets[nm]={x:poseL.targets[nm].x-dxTread,y:poseL.targets[nm].y};
 const ikSide={};
 if(poseL.ikSide)for(const nm of ['leftFoot','rightFoot'])if(poseL.ikSide[nm])ikSide[nm]=poseL.ikSide[nm];
 const blendedPose={
   x,y:poseL.y,scale:poseL.scale,yaw,lean,rotation:poseL.rotation,torso:poseL.torso,ground:false,
   head:{tilt:(mirrorU?-poseU.head.tilt:poseU.head.tilt)*opts.upperAmp,yaw:(mirrorU?-poseU.head.yaw:poseU.head.yaw)*opts.upperAmp},
   face:clone(upperId==='none'?poseL.face:poseU.face),
   arms:{left:clone(poseL.arms.left),right:clone(poseL.arms.right)},
   legs:{left:clone(poseL.legs.left),right:clone(poseL.legs.right)},
   targets,ikSide,layer:{}
 };
 for(const nm of ['leftLeg','rightLeg'])if(poseL.layer&&poseL.layer[nm])blendedPose.layer[nm]=poseL.layer[nm];
 let skB=rig.skeleton(blendedPose);
 for(const side of ['left','right']){
   const srcSide=mirrorU?(side==='left'?'right':'left'):side;
   const aw=worldAngle(skU[srcSide+'Shoulder'],skU[srcSide+'Elbow']);
   const al=worldAngle(skU[srcSide+'Elbow'],skU[srcSide+'Hand']);
   let upperRel=rig.normalizeYaw(aw+skU.upper),lowerRel=rig.normalizeYaw(al-aw);
   if(mirrorU){upperRel=-upperRel;lowerRel=-lowerRel;}
   const rest=side==='left'?[-14,-6]:[14,6],amp=opts.upperAmp;
   upperRel=rest[0]+rig.normalizeYaw(upperRel-rest[0])*amp;
   lowerRel=rest[1]+rig.normalizeYaw(lowerRel-rest[1])*amp;
   const srcArm=poseU.arms[srcSide];
   blendedPose.arms[side]={upper:[upperRel,srcArm.upper[1]],lower:[lowerRel,srcArm.lower[1]],hand:srcArm.hand};
   if(poseU.targets&&poseU.targets[srcSide+'Hand']&&amp>=.99){
     skB=rig.skeleton(blendedPose);
     const kU=poseU.scale||1,kB=blendedPose.scale||1;
     const rel=rig.rot({x:(skU[srcSide+'Hand'].x-skU.shoulder.x)/kU,y:(skU[srcSide+'Hand'].y-skU.shoulder.y)/kU},-skU.upper);
     if(mirrorU)rel.x=-rel.x;
     const mapped=rig.rot(rel,skB.upper);
     const rawTarget={x:skB.shoulder.x+kB*mapped.x,y:skB.shoulder.y+kB*mapped.y};
     const anchor=skB[side+'Shoulder'];
     const a=rig.BASE.upper*srcArm.upper[1]*kB,b=rig.BASE.fore*srcArm.lower[1]*kB;
     const dmin=Math.sqrt(a*a+b*b-2*a*b*Math.cos(15*PI/180)),dmax=a+b-.01;
     let dx=rawTarget.x-anchor.x,dy=rawTarget.y-anchor.y,d=Math.hypot(dx,dy);
     if(d<1e-9){dx=1;dy=0;d=1;}
     const rr=clamp(d,dmin,dmax);
     blendedPose.targets[side+'Hand']={x:anchor.x+dx/d*rr,y:anchor.y+dy/d*rr};
     if(poseU.ikSide&&poseU.ikSide[srcSide+'Hand'])blendedPose.ikSide[side+'Hand']=mirrorU?-poseU.ikSide[srcSide+'Hand']:poseU.ikSide[srcSide+'Hand'];
   }
   const armKey=side+'Arm',srcArmKey=srcSide+'Arm';
   if(poseU.layer&&poseU.layer[srcArmKey])blendedPose.layer[armKey]=poseU.layer[srcArmKey];
 }
 const finalSk=rig.skeleton(blendedPose);
 return {pose:blendedPose,sk:finalSk,sampleU,sampleL,skU,skL,mirrorU,effectiveYawU,yaw,lean,dxTread,opts,upperId,lowerId,tU,tL};
}
function remapUpperPoint(pt,skU,skB,kU,kB,mirrorU){
 const rel=rig.rot({x:(pt.x-skU.shoulder.x)/kU,y:(pt.y-skU.shoulder.y)/kU},-skU.upper);
 if(mirrorU)rel.x=-rel.x;
 const mapped=rig.rot(rel,skB.upper);
 return {x:skB.shoulder.x+kB*mapped.x,y:skB.shoulder.y+kB*mapped.y};
}
function remappedUpperProps(result){
 const src=clone(result.sampleU.props||{}),out={...src};
 if(!result.sampleU.pose||result.upperId==='none')return out;
 const kU=result.sampleU.pose.scale||1,kB=result.pose.scale||1;
 const map=p=>remapUpperPoint(p,result.skU,result.sk,kU,kB,result.mirrorU);
 if(src.bear&&typeof src.bear==='object')out.bear={...src.bear,...map(src.bear)};
 if(src.broom&&typeof src.broom==='object'){
   const q=map(src.broom);out.broom={...src.broom,...q,a:(src.broom.a||0)+(result.sk.upper-result.skU.upper)*(result.mirrorU?-1:1)};
   if(!result.opts.showSceneProps){delete out.dirt;delete out.sheen;}
 }
 if(Array.isArray(src.at)){
   const q=map({x:src.at[0],y:src.at[1]});out.at=[q.x,q.y];out.at.x=q.x;out.at.y=q.y;
 }else if(src.at&&typeof src.at==='object')out.at={...src.at,...map(src.at)};
 return out;
}
function unshiftedHeroSkeleton(result){
 if(!result.dxTread)return result.sk;
 const targets={};
 for(const [nm,pt] of Object.entries(result.pose.targets||{}))targets[nm]={...pt,x:pt.x+result.dxTread};
 return rig.skeleton({...result.pose,x:result.pose.x+result.dxTread,targets});
}
function lowerPropsSvg(result,uidPrefix){
 if(!result.opts.showLowerProps||result.lowerId==='none')return {back:'',front:''};
 const uid=(uidPrefix||'stage')+'-lo-'+result.lowerId;
 return propsKit.propsFor(result.lowerId,result.sampleL.props||{}, {hero:unshiftedHeroSkeleton(result),friend:null,uid,theme:'hero'});
}
function sceneHandheldSvg(id,p,H){
 const n=rig.n,ink='#263d4a';let front='';
 if(id==='draw'&&p.pencil==='hand')front+=`<path d="M${n(H.rightHand.x)} ${n(H.rightHand.y)} l-22 -16" fill="none" stroke="#397b8c" stroke-width="9" stroke-linecap="round"/>`;
 if(id==='find'){
   if(p.magnifier)front+=`<g transform="translate(${n(H.rightHand.x)} ${n(H.rightHand.y)}) rotate(25)"><circle cx="0" cy="-26" r="26" fill="#dff3ff" stroke="${ink}" stroke-width="6"/><path d="M0 0 V50" fill="none" stroke="#8b6244" stroke-width="9" stroke-linecap="round"/></g>`;
   if(p.star==='raised')front+=`<g transform="translate(${n(H.rightHand.x)} ${n(H.rightHand.y-30)}) scale(1.3)"><path d="M0 -26 L7 -8 L26 -8 L11 4 L17 24 L0 12 L-17 24 L-11 4 L-26 -8 L-7 -8Z" fill="#ffd66d" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/></g>`;
 }
 if(id==='watch'){
   if(p.popcorn==='hand')front+=`<g transform="translate(${n(H.rightHand.x)} ${n(H.rightHand.y)})"><rect x="-22" y="-6" width="44" height="36" rx="4" fill="#ef8f6a" stroke="${ink}" stroke-width="3"/><circle cx="-10" cy="-12" r="8" fill="#fff8e8" stroke="${ink}" stroke-width="2"/><circle cx="4" cy="-18" r="8" fill="#fff8e8" stroke="${ink}" stroke-width="2"/><circle cx="12" cy="-8" r="7" fill="#fff8e8" stroke="${ink}" stroke-width="2"/></g>`;
   if(p.remote==='hand')front+=`<g transform="translate(${n(H.rightHand.x)} ${n(H.rightHand.y)}) rotate(60)"><rect x="-7" y="-16" width="14" height="34" rx="3" fill="#56697a" stroke="${ink}" stroke-width="3"/></g>`;
 }
 if(id==='wash'){
   if(p.foam)for(const side of ['left','right'])front+=`<circle cx="${n(H[side+'Hand'].x)}" cy="${n(H[side+'Hand'].y)}" r="12" fill="#fff" stroke="${ink}" stroke-width="3" opacity=".92"/><circle cx="${n(H[side+'Hand'].x+10)}" cy="${n(H[side+'Hand'].y-9)}" r="7" fill="#fff" stroke="#7fd0ff" stroke-width="2"/>`;
   if(p.dirt)for(const side of ['left','right'])front+=`<circle cx="${n(H[side+'Hand'].x-4)}" cy="${n(H[side+'Hand'].y+2)}" r="6" fill="#8b6a4a"/><circle cx="${n(H[side+'Hand'].x+5)}" cy="${n(H[side+'Hand'].y-4)}" r="5" fill="#8b6a4a"/>`;
 }
 return {back:'',front};
}
function upperPropsSvg(result,uidPrefix){
 if(!result.opts.showUpperProps||result.upperId==='none')return {back:'',front:''};
 const props=remappedUpperProps(result);
 const uid=(uidPrefix||'stage')+'-up-'+result.upperId;
 const rendered=propsKit.propsFor(result.upperId,props,{hero:result.sk,friend:null,uid,theme:'hero'});
 const baseUpperId=baseVariantOf(result.upperId);
 if(PURE_UPPER.includes(baseUpperId)||result.opts.showSceneProps)return rendered;
 return sceneHandheldSvg(baseUpperId,props,result.sk);
}
function offsetUpperFx(result){
 if(!result.opts.showFx||result.upperId==='none')return '';
 const du={x:result.sk.head.x-result.skU.head.x,y:result.sk.head.y-result.skU.head.y};
 const list=(result.sampleU.fx||[]).map(f=>{
   const q={...f};
   if(Number.isFinite(q.x)&&Number.isFinite(q.y)){
     const localX=result.mirrorU?result.skU.head.x-q.x:q.x-result.skU.head.x;
     q.x=result.skU.head.x+localX+du.x;q.y=q.y+du.y;
     if(result.mirrorU)q.a=-(q.a||0);
   }
   return q;
 });
 return fxKit.fxSvg(list,{friend:null});
}
function lowerFxSvg(result){
 if(!result.opts.showFx||result.lowerId==='none')return '';
 const list=(result.sampleL.fx||[]).map(f=>({...f,x:Number.isFinite(f.x)?f.x-result.dxTread:f.x}));
 return fxKit.fxSvg(list,{friend:null});
}
function groundSvg(dx,on){
 if(!on)return '<path d="M120 678 H840" fill="none" stroke="#e7c9a6" stroke-width="5" stroke-linecap="round"/>';
 let out='<path d="M120 678 H840" fill="none" stroke="#e7c9a6" stroke-width="5" stroke-linecap="round"/>';
 const phase=-(dx%90);
 for(let x=phase;x<980;x+=90)out+=`<path d="M${rig.n(x)} 690 h44" fill="none" stroke="#cfb391" stroke-width="4" stroke-linecap="round" opacity=".65"/>`;
 return out;
}
function blendBody(result,skin,uidPrefix){
 skin=skin||'hero';
 uidPrefix=uidPrefix||'stage';
 const lp=lowerPropsSvg(result,uidPrefix),up=upperPropsSvg(result,uidPrefix);
 const shift=result.dxTread?` transform="translate(${rig.n(-result.dxTread)} 0)"`:'';
 const lowerBack=lp.back?`<g${shift}>${lp.back}</g>`:'',lowerFront=lp.front?`<g${shift}>${lp.front}</g>`:'';
 return groundSvg(result.dxTread,result.opts.treadmill)+lowerBack+(up.back||'')+rig.drawFigure(result.pose,skin,'all')+lowerFront+(up.front||'')+offsetUpperFx(result)+lowerFxSvg(result);
}
const api={UPPER_CORE,UPPER_SCENE,LOWER_CORE,LOWER_FULL,LOOP_UPPER,LOOP_LOWER,ZH,PURE_UPPER,SCENE_UPPER,neutralSample,lastTime,isLoopAction,baseVariantOf,loopVariantOf,blendActions,blendBody,remappedUpperProps,lowerPropsSvg,upperPropsSvg,offsetUpperFx,lowerFxSvg};
  if (isNode) module.exports = api;
  else root.BlendEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
