/* 360° Town Square & Houses — self-contained paper-cutout SVG scene.
   Pure vector geometry: no <canvas>, no <image>, no bitmaps, no external assets,
   no network. Every sprite is a reusable <g> in <defs>; each parallax layer is one
   strip repeated twice so a full 360° turn wraps seamlessly. Per frame only five
   `transform` attributes (and 24 petal transforms) are touched — the DOM is built
   once in mount(). */
(function(){
'use strict';
const PAN_W=3600,VIEW_W=960,VIEW_H=544,SKY_W=1200,FAR_W=1800,BACK_W=3600,MID_W=4320,FRONT_W=5400;
/* 中层走道（墙脚）到近景地面之间的分界线。中层角色脚底在中层走道上（y=440），
   所以近景地面的上沿必须更低（448），否则前层布景会把中层的脚削掉。 */
const FLOOR_TOP=448;
const LAYER_W={back:BACK_W,mid:MID_W,front:FRONT_W};
/* z 是"角色与布景混排"的层号：布景后层 1 / 中层 8 / 近景地面 10 / 近景道具 13，
   角色 6 / 9 / 12 正好夹在中间 —— 中层角色因此会被前层布景挡住。 */
const LAYER_CFG={
  back:{w:BACK_W,scale:.56,y:374,z:6},
  mid:{w:MID_W,scale:.78,y:440,z:9},
  front:{w:FRONT_W,scale:1,y:522,z:12}
};
const LANDMARKS={
  under_tree:[1810,1975,2812,20,67].map(x=>({layer:'back',worldX:x,ay:372})),  /* 157/887 在咖啡桌对坐区内，禁放第3人 */
  in_front_of_house:[500,2500,3060].map(x=>({layer:'back',worldX:x,ay:376})),
  at_cafe_door:[{layer:'back',worldX:318,ay:372},{layer:'back',worldX:420,ay:372}],
  on_grass:[980,1810,2140,2665].map(x=>({layer:'back',worldX:x,ay:368})),
  soil_patch:[{layer:'back',worldX:985,ay:370},{layer:'back',worldX:1038,ay:370}],
  under_umbrella:[].map(x=>({layer:'back',worldX:x,ay:374})),  /* 全部位于对坐桌区，整体保留给桌边两人 */
  on_bench:[1956,3347,3626].map(x=>({layer:'mid',worldX:x,ay:422})),
  on_stairs:[894,1725,2850,3933].map(x=>({layer:'mid',worldX:x,ay:436})),
  by_lamp:[786,1115,1643,2249,2549,3029,3587,4223].map(x=>({layer:'mid',worldX:x,ay:440})),
  on_plaza:[350,1150,1950,2750,3550,4350,5150].map(x=>({layer:'front',worldX:x,ay:522})),
  in_the_house:[
    {layer:'back',worldX:369,ay:366,indoor:true},
    {layer:'back',worldX:2567,ay:350,indoor:true},
    {layer:'back',worldX:2938,ay:364,indoor:true}
  ],
  on_stool:[848,911,156,213].map(x=>({layer:'back',worldX:x,ay:344})),
  in_pond:[{layer:'back',worldX:1310,ay:352,water:true}],
  in_boat:[{layer:'back',worldX:1298,ay:346,water:true}],
  in_sandbox:[{layer:'back',worldX:1545,ay:342}],
  on_balcony:[{layer:'back',worldX:474,ay:198}],
  by_fruit_stall:[{layer:'back',worldX:748,ay:374}],
  by_party_table:[{layer:'back',worldX:2255,ay:370}],
  by_easel:[{layer:'back',worldX:2380,ay:370}],
  by_goal:[{layer:'back',worldX:2680,ay:368}],
  by_bus_stop:[{layer:'back',worldX:3254,ay:374}],  /* 红绿灯 x3312 左侧 58px，面向红灯停下 */
  in_sky:[{layer:'back',worldX:1310,ay:150,air:true},{layer:'back',worldX:2200,ay:142,air:true},{layer:'back',worldX:3180,ay:155,air:true}],
  /* 咖啡馆二楼切开的卧室：第一个落点在床面上（给 sleep / wake up），第二个在房间地板右侧 */
  in_bedroom:[
    {layer:'back',worldX:368,ay:152,indoor:true,bedroom:true,scaleK:.55},
    {layer:'back',worldX:402,ay:167,indoor:true,bedroom:true,scaleK:.5},
    {layer:'back',worldX:338,ay:168,indoor:true,bedroom:true,scaleK:.5}
  ],
  by_picnic:[{layer:'back',worldX:1065,ay:342}],
  by_bike_rack:[{layer:'back',worldX:3335,ay:356}],
  at_swing:[{layer:'back',worldX:2275,ay:336}],
  /* 中层护墙上的草丛（mid 层坐标，x 已按 MID_W 换算） */
  by_bush:[120,515,1173,1571,1985,3120].map(x=>({layer:'mid',worldX:x,ay:440}))
};
const INK='#3b2b25',RIM='#fff8eb',SHADOW='rgba(38,26,20,.18)';
let svg=null,mounted=false,yaw=60,panAnim=null;
let gSky=null,gFar=null,gBack=null,gMid=null,gFloor=null,gNear=null,gPetals=null,gBirds=null;
let gNight=null,glowEls=[];
let petals=[],petalEls=[],birds=[],birdEls=[],lastTick=0;

/* ---------- numbers & maths ---------- */
function mod(n,m){return((n%m)+m)%m;}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function camX(){return yaw/360*PAN_W;}
function normYaw(v){return mod(v,360);}
function n(v){return Math.round(v*100)/100;}
function nf(v){return Math.round(v*10000)/10000;}

/* ---------- path-data builders (1:1 port of the canvas Path2D helpers) ---------- */
function roundRectD(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  return 'M'+n(x+r)+' '+n(y)+'L'+n(x+w-r)+' '+n(y)+'Q'+n(x+w)+' '+n(y)+' '+n(x+w)+' '+n(y+r)
    +'L'+n(x+w)+' '+n(y+h-r)+'Q'+n(x+w)+' '+n(y+h)+' '+n(x+w-r)+' '+n(y+h)
    +'L'+n(x+r)+' '+n(y+h)+'Q'+n(x)+' '+n(y+h)+' '+n(x)+' '+n(y+h-r)
    +'L'+n(x)+' '+n(y+r)+'Q'+n(x)+' '+n(y)+' '+n(x+r)+' '+n(y)+'Z';
}
function ellipseD(cx,cy,rx,ry){
  return 'M'+n(cx-rx)+' '+n(cy)+'A'+n(rx)+' '+n(ry)+' 0 1 0 '+n(cx+rx)+' '+n(cy)
    +'A'+n(rx)+' '+n(ry)+' 0 1 0 '+n(cx-rx)+' '+n(cy)+'Z';
}
function polyD(pts){
  let d='M'+n(pts[0][0])+' '+n(pts[0][1]);
  for(let i=1;i<pts.length;i++)d+='L'+n(pts[i][0])+' '+n(pts[i][1]);
  return d+'Z';
}
function archD(x,y,w,h){
  const r=w/2;
  return 'M'+n(x)+' '+n(y+h)+'V'+n(y+r)+'Q'+n(x)+' '+n(y)+' '+n(x+r)+' '+n(y)
    +'Q'+n(x+w)+' '+n(y)+' '+n(x+w)+' '+n(y+r)+'V'+n(y+h)+'Z';
}
function lineD(x1,y1,x2,y2){return 'M'+n(x1)+' '+n(y1)+'L'+n(x2)+' '+n(y2);}
function quadD(x1,y1,cx,cy,x2,y2){return 'M'+n(x1)+' '+n(y1)+'Q'+n(cx)+' '+n(cy)+' '+n(x2)+' '+n(y2);}
/* sakura crown scallop maths — unchanged from the canvas build */
function scallopD(cx,cy,rx,ry,phase){
  const pts=[],N=28;
  for(let i=0;i<N;i++){
    const a=i/N*Math.PI*2-Math.PI/2;
    const rr=1+.105*Math.sin(a*5+phase)+.055*Math.sin(a*9+phase*1.7);
    pts.push([cx+Math.cos(a)*rx*rr,cy+Math.sin(a)*ry*rr]);
  }
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const m=mid(pts[N-1],pts[0]);
  let d='M'+n(m[0])+' '+n(m[1]);
  for(let i=0;i<N;i++){
    const p=pts[i],q=mid(p,pts[(i+1)%N]);
    d+='Q'+n(p[0])+' '+n(p[1])+' '+n(q[0])+' '+n(q[1]);
  }
  return d+'Z';
}

/* ---------- paper cut-out helper (string equivalent of paper(g,pathFn,fill,opt)) ----------
   opt: {shadow, ox, oy, rim, rimW, rimColor, ink, inkW}
   1 optional offset shadow path, 2 cream rim, 3 ink contour.
   No SVG filters — explicit shadow paths keep translation cheap. */
function pc(d,fill,opt){
  if(!d)return '';
  opt=opt||{};
  const ox=opt.ox==null?3:opt.ox,oy=opt.oy==null?5:opt.oy;
  let out='';
  if(opt.shadow)out+='<path d="'+d+'" fill="'+SHADOW+'" transform="translate('+ox+','+oy+')"/>';
  if(opt.rim!==false)out+='<path d="'+d+'" fill="'+fill+'" stroke="'+(opt.rimColor||RIM)+'" stroke-width="'+(opt.rimW==null?3.4:opt.rimW)+'" stroke-linejoin="round"/>';
  const inkW=opt.inkW==null?2.1:opt.inkW;
  out+='<path d="'+d+'" fill="'+fill+'"'+(inkW>0?' stroke="'+(opt.ink||INK)+'" stroke-width="'+inkW+'" stroke-linejoin="round"':'')+'/>';
  return out;
}
/* strokes-only helper (line()/radial grout) */
function strokePath(d,color,w,opacity){
  if(!d)return '';
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"'
    +(opacity==null?'':' stroke-opacity="'+opacity+'"')+'/>';
}

/* ---------- reusable sprites ---------- */
const SPR={
  pcSakura1:[250,310],pcSakura2:[250,310],pcSakura3:[250,310],pcSakura4:[250,310],
  pcBench:[220,112],pcLamp:[82,204],
  pcBush0:[180,82],pcBush1:[180,82],pcBush2:[180,82],
  pcCafe:[560,375],pcBakery:[510,340],pcCottage:[380,282],pcDeck:[400,292],
  pcCart:[205,142],pcSign:[105,116],pcUmbrella:[190,170],pcUmbrellaBY:[190,170],
  pcTableSet:[150,112],pcPicnic0:[180,88],pcPicnic1:[180,88],pcPicnic2:[180,88],
  pcFruitStall:[230,190],pcPond:[480,115],pcSandbox:[300,100],
  pcPartyTable:[300,190],pcEaselDesk:[190,190],pcGoal:[270,150],
  pcBusStop:[300,210],pcBus:[360,180],pcBikeRack:[190,140],
  pcPetal:[18,14]
};
function use(id,x,y,w,h){
  const s=SPR[id];
  const sx=w==null?1:w/s[0],sy=h==null?1:h/s[1];
  return '<use href="#'+id+'" transform="translate('+n(x)+' '+n(y)+') scale('+nf(sx)+' '+nf(sy)+')"/>';
}
function useWrapped(id,x,y,w,h,W){
  const ww=w==null?SPR[id][0]:w;
  let out=use(id,x,y,w,h);
  if(x+ww>W)out+=use(id,x-W,y,w,h);
  if(x<0)out+=use(id,x+W,y,w,h);
  return out;
}

function sakuraMarkup(seed){
  let o='';
  o+=pc(ellipseD(126,292,70,13),'rgba(55,69,39,.18)',{shadow:false,rim:false,inkW:0});
  o+=pc('M113 292C119 258 118 224 115 190C112 161 116 132 124 105L143 105C137 138 139 168 143 199C147 232 145 263 153 292Z','#8a583b',{shadow:1,inkW:2.4});
  o+=pc('M127 176Q94 151 72 121L82 112Q107 139 133 157Z','#6e432b',{shadow:1,inkW:1.8});
  o+=pc('M136 162Q166 141 188 112L198 121Q172 151 141 177Z','#7a4b31',{shadow:1,inkW:1.8});
  /* Three cohesive scalloped cutout layers: silhouette, nested middle layer, sunlit crown. */
  o+=pc(scallopD(126,104,108,79,seed*.7),'#ff9ab8',{shadow:1,inkW:2.2,rimW:3.5});
  o+=pc(scallopD(116,119,82,58,seed*.9+1.4),'#ffc2d6',{shadow:1,ink:'#d97c9b',inkW:1.15,rimColor:'#fff0f5',rimW:2.2,ox:2,oy:3});
  o+=pc(scallopD(103,74,57,34,seed*1.1+2.2),'#ffe4ee',{shadow:1,ink:'#e9a8bd',inkW:.9,rimColor:'#fff0f5',rimW:1.8,ox:1,oy:2});
  const a=[],b=[];
  for(let i=0;i<26;i++){
    const ang=(i*2.399+seed)%6.283,r=20+(i%7)*9;
    const x=126+Math.cos(ang)*r*1.15,y=102+Math.sin(ang)*r*.64;
    (i%3?a:b).push(ellipseD(x,y,3.7,2.35));
  }
  o+=pc(a.join(''),'#fff0f5',{shadow:false,rimW:.7,inkW:.28,ink:'#e9a8bd'});
  o+=pc(b.join(''),'#ffd0df',{shadow:false,rimW:.7,inkW:.28,ink:'#e9a8bd'});
  /* bark grain refinement and flared roots tucked beneath the blossom crown */
  o+=strokePath('M124 284Q118 242 124 202Q128 166 124 123M137 284Q132 244 137 204Q132 169 137 122','#5f3724',1.5,.62);
  o+=strokePath('M114 291Q101 287 94 296M151 291Q166 287 173 296','#6e432b',4,.9);
  return o;
}

function benchMarkup(){
  let o='';
  o+=pc(ellipseD(110,101,85,10),'rgba(45,50,35,.18)',{shadow:false,rim:false,inkW:0});
  const legs=[];
  [[45,63],[165,63]].forEach(p=>{legs.push(polyD([[p[0],p[1]],[p[0]+13,p[1]],[p[0]+7,101],[p[0]-5,101]]));});
  o+=pc(legs.join(''),'#26463a',{shadow:1,inkW:1.8});
  const s1=[],s2=[];
  for(let i=0;i<4;i++)(i%2?s1:s2).push(roundRectD(27,16+i*15,166,10,5));
  o+=pc(s2.join(''),'#c96e2c',{shadow:1,inkW:1.7});
  o+=pc(s1.join(''),'#e3863e',{shadow:1,inkW:1.7});
  o+=pc(roundRectD(31,72,158,10,5),'#e3863e',{shadow:1,inkW:1.7});
  /* cast iron armrest refinement, scrolled legs and slat bolts */
  o+=strokePath('M35 70Q20 58 28 41Q35 27 50 31M185 70Q200 58 192 41Q185 27 170 31','#213b32',5,.95);
  o+=strokePath('M45 96Q55 84 45 72M175 96Q165 84 175 72','#213b32',3.2,.9);
  const bolts=[];
  for(const x of [39,181])for(const y of [23,38,53,68])bolts.push(ellipseD(x,y,2.2,2.2));
  o+=pc(bolts.join(''),'#5a3624',{shadow:false,rimW:.4,inkW:.4});
  o+=strokePath(lineD(33,31,191,31)+lineD(33,76,191,76),'rgba(70,38,22,.35)',1.1,.8);
  return o;
}

function lampMarkup(){
  let o='';
  o+=pc(ellipseD(42,193,28,7),'rgba(42,45,34,.2)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(36,70,11,119,5),'#26463a',{shadow:1,inkW:1.9});
  o+=pc(polyD([[22,72],[60,72],[54,30],[28,30]]),'#26463a',{shadow:1,inkW:2});
  o+=pc(polyD([[29,66],[53,66],[49,38],[33,38]]),'#ffeaa4',{shadow:false,inkW:1.4,rimColor:'#fffbd0'});
  o+=pc(ellipseD(41,26,17,9),'#26463a',{shadow:1,inkW:1.8});
  o+=pc(ellipseD(41,17,8,8),'#26463a',{shadow:1,inkW:1.5});
  /* fluted lantern refinement: pedestal, tapered pole ribs, glowing bulb and finial */
  o+=pc(roundRectD(28,177,28,15,5),'#26463a',{shadow:1,inkW:1.5});
  o+=pc(roundRectD(31,165,22,14,5),'#31554a',{shadow:false,rimW:1,inkW:1});
  o+=strokePath(lineD(39,76,39,184)+lineD(44,76,44,184),'#182d27',1.1,.6);
  o+=strokePath(lineD(31,37,51,37)+lineD(28,30,54,30)+lineD(31,66,51,66),'#182d27',1.2,.8);
  o+=pc(ellipseD(41,51,7,12),'#fff2a6',{shadow:false,rimW:.8,inkW:.5});
  o+=strokePath('M41 17Q47 8 52 15','#26463a',2.2,.95);
  return o;
}

function bushMarkup(seed){
  const cols=['#3c7d3b','#529c44','#2f6e34'];
  const blobs=[[35,52,35,28],[73,40,42,34],[118,48,44,32],[150,56,29,23],[91,60,58,25]];
  let o='';
  blobs.forEach((b,i)=>{
    o+=pc(ellipseD(b[0],b[1],b[2],b[3]),cols[(i+seed)%3],{shadow:1,inkW:1.7,rimW:2.5,oy:3});
  });
  const wa=[],yb=[],cc=[];
  for(let i=0;i<11;i++){
    const x=22+((i*31+seed*13)%134),y=28+((i*17+seed*7)%38);
    const arr=i%2?wa:yb;
    for(let k=0;k<5;k++)arr.push(ellipseD(x+Math.cos(k*1.256)*4,y+Math.sin(k*1.256)*4,3.4,2.3));
    cc.push(ellipseD(x,y,2.2,2.2));
  }
  o+=pc(yb.join(''),'#ffe047',{shadow:false,rimW:.8,inkW:.45});
  o+=pc(wa.join(''),'#ffffff',{shadow:false,rimW:.8,inkW:.45});
  o+=pc(cc.join(''),'#f4a83d',{shadow:false,rimW:.5,inkW:.4});
  return o;
}

function umbrellaMarkup(blueYellow){
  let o='';
  o+=strokePath(lineD(96,58,96,158),'#7a5136',6);
  o+=pc(ellipseD(96,160,28,7),'rgba(52,52,34,.2)',{shadow:false,rim:false,inkW:0});
  const cols=blueYellow?['#3976c8','#f8fafc','#ffd84d','#f8fafc','#3976c8']:['#3976c8','#f8fafc','#3976c8','#f8fafc','#3976c8'];
  for(let i=0;i<5;i++){
    const x0=17+i*31.5;
    o+=pc('M95 15Q'+n(x0+15)+' 23 '+n(x0)+' 68Q'+n(x0+15)+' 59 '+n(x0+31)+' 68Q'+n(x0+19)+' 30 95 15Z',cols[i],{shadow:1,inkW:1.7});
  }
  o+=pc(ellipseD(95,13,7,7),'#f7d774',{shadow:1,inkW:1.4});
  /* umbrella rib refinement: rib seams, center finial and tiny scallop tips */
  for(let i=0;i<6;i++){
    const x=17+i*31.5;
    o+=strokePath(lineD(95,17,x,67),'rgba(59,43,37,.42)',1.25,.9);
    o+=pc(ellipseD(x,68,2.4,2.4),'#f7d774',{shadow:false,rimW:.4,inkW:.35});
  }
  o+=strokePath(lineD(96,20,96,55),'#6b4424',2.2,.9);
  o+=pc(ellipseD(95,9,4,4),'#fff0a8',{shadow:false,rimW:.5,inkW:.5});
  return o;
}

function tableSetMarkup(){
  let o='';
  o+=pc(ellipseD(75,103,57,8),'rgba(45,43,32,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(68,66,13,28,5),'#6c4b33',{shadow:1,inkW:1.6});
  o+=pc(ellipseD(75,62,48,13),'#2f6651',{shadow:1,inkW:2});
  o+=pc(ellipseD(75,58,45,10),'#3f8067',{shadow:false,inkW:1.2});
  const backs=[],seats=[];
  [[32,72],[116,72]].forEach(p=>{
    backs.push(roundRectD(p[0]-12,p[1]+9,24,22,8));
    seats.push(ellipseD(p[0],p[1]+10,18,8));
  });
  o+=pc(backs.join(''),'#a8784b',{shadow:1,inkW:1.5});
  o+=pc(seats.join(''),'#d7a260',{shadow:1,inkW:1.5});
  /* bistro pedestal refinement: curved chair backs, feet and table highlight */
  o+=strokePath('M20 84Q12 61 31 58M128 84Q136 61 117 58','#7a5136',4,.95);
  o+=strokePath(lineD(75,88,55,102)+lineD(75,88,95,102)+lineD(75,88,75,103),'#5b3b2b',3,.9);
  o+=strokePath(quadD(38,56,75,49,112,56),'rgba(255,248,235,.55)',2,.8);
  o+=pc(ellipseD(32,94,12,4),'#8a583b',{shadow:false,rimW:.6,inkW:.5});
  o+=pc(ellipseD(116,94,12,4),'#8a583b',{shadow:false,rimW:.6,inkW:.5});
  return o;
}

function cafeMarkup(){
  let o='';
  o+=pc(ellipseD(287,354,220,18),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(93,76,370,266,8),'#9ec4b6',{shadow:1,inkW:2.5});
  o+=pc(roundRectD(93,76,370,266,8),'rgba(134,176,161,.34)',{shadow:false,rim:false,inkW:0});
  const quoins=[];
  for(const x of [91,442])for(let y=91;y<330;y+=42)quoins.push(roundRectD(x,y,23,28,3));
  o+=pc(quoins.join(''),'#ece6da',{shadow:false,inkW:1.4});
  o+=pc(roundRectD(82,184,395,20,4),'#ece6da',{shadow:1,inkW:1.7});
  o+=pc(polyD([[66,82],[487,82],[454,39],[99,39]]),'#c86447',{shadow:1,inkW:2.3});
  let stripes='';
  for(let x=105;x<445;x+=34)stripes+=lineD(x,45,x+17,78);
  o+=strokePath(stripes,'#9c4936',3);
  o+=pc(roundRectD(67,77,420,15,6),'#a84f39',{shadow:1,inkW:1.8});
  /* ground-floor arched green door with transom */
  o+=pc(archD(127,223,78,112),'#21463a',{shadow:1,inkW:2.1});
  o+=pc(archD(133,229,66,104),'#173527',{shadow:false,rimW:.8,inkW:.7});
  o+=pc(roundRectD(116,334,100,12,5),'#dfd4c2',{shadow:1,inkW:1.3});
  /* service counter window and striped scalloped awning */
  o+=pc(roundRectD(242,229,174,87,8),'#5b4335',{shadow:1,inkW:2});
  o+=pc(roundRectD(251,238,156,58,4),'#f3d7a6',{shadow:false,inkW:1.2});
  o+=pc(roundRectD(251,286,156,13,4),'#8a583b',{shadow:false,inkW:1.2});
  o+=pc(roundRectD(282,256,32,27,4),'#38424a',{shadow:false,inkW:1});
  o+=pc(ellipseD(350,270,9,5),'#fff8eb',{shadow:false,rimW:.8,inkW:.6});
  o+=pc(ellipseD(374,270,9,5),'#fff8eb',{shadow:false,rimW:.8,inkW:.6});
  const awnA=[],awnB=[];
  for(let i=0;i<7;i++){
    const x=227+i*28;
    (i%2?awnA:awnB).push('M'+n(x)+' 202L'+n(x+28)+' 202L'+n(x+28)+' 233Q'+n(x+14)+' 244 '+n(x)+' 233Z');
  }
  o+=pc(awnB.join(''),'#3976c8',{shadow:1,inkW:1.4});
  o+=pc(awnA.join(''),'#f8fafc',{shadow:1,inkW:1.4});
  /* upper floor: a warm cut-away bedroom on the left, a curtained window on the right,
     with the original balcony rail kept in front as a real stand-on landmark */
  o+=pc(roundRectD(116,103,126,80,7),'#5b4335',{shadow:1,inkW:1.8});
  o+=pc(roundRectD(123,110,112,66,5),'#ffdca6',{shadow:false,rimW:1.4,inkW:1.1});
  o+=pc(roundRectD(123,164,112,12,4),'#b97945',{shadow:false,rimW:.8,inkW:.7});
  /* tiny bed, pillow and folded blanket inside the half-section room */
  o+=pc(roundRectD(132,143,67,24,7),'#9ec4b6',{shadow:1,inkW:1.2,oy:2});
  o+=pc(roundRectD(136,137,24,14,6),'#fff8eb',{shadow:false,rimW:.9,inkW:.7});
  o+=pc(roundRectD(157,145,42,22,5),'#ff9ab8',{shadow:false,rimW:.9,inkW:.7});
  o+=strokePath(lineD(160,151,196,151)+lineD(160,158,196,158),'#d97c9b',1.1,.8);
  o+=pc(roundRectD(132,166,72,8,3),'#8a583b',{shadow:false,rimW:.7,inkW:.6});
  /* bedside lamp and wall clock make the room readable even at plaza scale */
  o+=pc(roundRectD(210,140,9,25,3),'#8a583b',{shadow:false,rimW:.6,inkW:.5});
  o+=pc(polyD([[205,141],[224,141],[220,127],[209,127]]),'#fff3ad',{shadow:false,rimW:.8,inkW:.6});
  o+=pc(ellipseD(214,166,8,3),'#7a4b31',{shadow:false,rimW:.5,inkW:.4});
  o+=pc(ellipseD(177,121,10,10),'#fff8eb',{shadow:false,rimW:.8,inkW:.7});
  o+=strokePath(lineD(177,121,177,115)+lineD(177,121,182,124),'#5a4632',1.2);
  /* right upper window keeps the cafe facade calm and balanced */
  o+=pc(roundRectD(298,111,84,69,6),'#eaf8fb',{shadow:1,inkW:1.8});
  o+=strokePath(lineD(340,113,340,178)+lineD(302,145,378,145),'#6e918b',2);
  o+=pc(roundRectD(305,116,22,60,4),'#ffd9e5',{shadow:false,rimW:1,inkW:.8});
  o+=pc(roundRectD(353,116,22,60,4),'#ffd9e5',{shadow:false,rimW:1,inkW:.8});
  o+=pc(roundRectD(121,171,270,13,5),'#ece6da',{shadow:1,inkW:1.5});
  const bal=[];
  for(let x=137;x<382;x+=23)bal.push(roundRectD(x,168,8,42,4));
  o+=pc(bal.join(''),'#f8fafc',{shadow:false,inkW:1});
  o+=pc(roundRectD(123,203,266,10,5),'#f8fafc',{shadow:1,inkW:1.2});
  for(const x of [156,318]){
    o+=pc(roundRectD(x,187,62,20,5),'#8a583b',{shadow:1,inkW:1.2});
    const pa=[],pb=[];
    for(let i=0;i<5;i++)(i%2?pa:pb).push(ellipseD(x+9+i*11,185,5,4));
    o+=pc(pb.join(''),'#ffe047',{shadow:false,rimW:.7,inkW:.5});
    o+=pc(pa.join(''),'#ff96b6',{shadow:false,rimW:.7,inkW:.5});
  }
  /* cafe roof ridge refinement: chimney, tile courses, paneled open doorway and warm interior */
  o+=pc(roundRectD(333,24,34,58,5),'#b85d46',{shadow:1,inkW:1.7});
  o+=pc(roundRectD(327,18,46,12,4),'#8f4638',{shadow:1,inkW:1.5});
  o+=strokePath(lineD(101,41,452,41),'#8f4638',3.2,.8);
  let cafeTiles='';
  for(const yy of [52,63,74])for(let x=105;x<438;x+=38)cafeTiles+=quadD(x,yy,x+19,yy+5,x+38,yy);
  o+=strokePath(cafeTiles,'#a84f39',1.5,.72);
  o+=pc(archD(137,232,58,102),'#ffd58d',{shadow:false,rimW:1.2,inkW:1.1});
  o+=pc(polyD([[141,333],[192,333],[186,303],[148,303]]),'#b97945',{shadow:false,rimW:.7,inkW:.6});
  o+=strokePath(lineD(149,313,187,313)+lineD(145,324,191,324),'#7a4b31',1.2,.75);
  o+=pc(roundRectD(165,255,22,29,3),'#e9a75f',{shadow:false,rimW:.7,inkW:.6});
  o+=pc(ellipseD(176,247,9,6),'#fff3ad',{shadow:false,rimW:.6,inkW:.5});
  o+=strokePath('M229 236Q327 252 423 236','rgba(38,26,20,.25)',5,.55);
  o+=pc(roundRectD(286,253,24,30,4),'#26343c',{shadow:false,rimW:.8,inkW:.8});
  o+=pc(roundRectD(291,247,14,9,3),'#596a70',{shadow:false,rimW:.5,inkW:.5});
  o+=strokePath(lineD(310,268,329,268)+lineD(310,276,325,276),'#fff8eb',1.5);
  o+=pc(ellipseD(360,260,24,8),'rgba(255,248,235,.72)',{shadow:false,rimW:.8,inkW:.6});
  o+=pc(ellipseD(360,254,19,9),'#f7c46d',{shadow:false,rimW:.8,inkW:.6});
  o+=strokePath(lineD(142,111,142,180)+lineD(298,111,298,180)+lineD(121,171,391,171),'#b9ab98',1.2,.6);
  return o;
}

function bakeryMarkup(){
  let o='';
  o+=pc(ellipseD(250,322,190,16),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(86,105,330,211,8),'#f5e8cf',{shadow:1,inkW:2.4});
  o+=pc(polyD([[62,111],[249,25],[439,111]]),'#c95d44',{shadow:1,inkW:2.5});
  let stripes='';
  for(let x=112;x<395;x+=33)stripes+=lineD(x,94,249,38);
  o+=strokePath(stripes,'#9c4936',2.5);
  o+=pc(ellipseD(249,92,29,29),'#f8fafc',{shadow:1,inkW:2});
  o+=pc(ellipseD(249,92,22,22),'#fff4cf',{shadow:false,rimW:1.5,inkW:1.2});
  o+=strokePath(lineD(249,92,249,77)+lineD(249,92,261,97),'#5a4632',2);
  o+=pc(roundRectD(86,184,330,16,4),'#e7d4b7',{shadow:1,inkW:1.4});
  o+=pc(archD(116,225,70,88),'#875335',{shadow:1,inkW:2});
  o+=strokePath(lineD(151,227,151,312),'#5f3724',2);
  o+=pc(roundRectD(220,229,157,72,7),'#6b4a37',{shadow:1,inkW:2});
  o+=pc(roundRectD(229,238,139,47,4),'#ffe2a9',{shadow:false,inkW:1.1});
  const brA=[],brB=[],brL=[];
  for(let i=0;i<4;i++){
    (i%2?brA:brB).push(ellipseD(251+i*31,267,13,8));
    brL.push(lineD(244+i*31,263,258+i*31,263));
  }
  o+=pc(brB.join(''),'#b9783f',{shadow:false,rimW:1,inkW:.8});
  o+=pc(brA.join(''),'#d99b50',{shadow:false,rimW:1,inkW:.8});
  o+=strokePath(brL,'#fff0c6',1.4);
  const awnA=[],awnB=[];
  for(let i=0;i<6;i++){
    const x=205+i*31;
    (i%2?awnA:awnB).push('M'+n(x)+' 202L'+n(x+31)+' 202L'+n(x+31)+' 231Q'+n(x+15.5)+' 241 '+n(x)+' 231Z');
  }
  o+=pc(awnB.join(''),'#c9473f',{shadow:1,inkW:1.4});
  o+=pc(awnA.join(''),'#fff2dd',{shadow:1,inkW:1.4});
  for(const x of [126,283]){
    o+=pc(roundRectD(x,125,68,52,6),'#eaf8fb',{shadow:1,inkW:1.7});
    o+=strokePath(lineD(x+34,127,x+34,176),'#7e6f5d',2);
    o+=pc(roundRectD(x-4,172,76,15,5),'#8a583b',{shadow:1,inkW:1.1});
    const pa=[],pb=[];
    for(let i=0;i<4;i++)(i%2?pa:pb).push(ellipseD(x+9+i*17,171,5,4));
    o+=pc(pb.join(''),'#ffffff',{shadow:false,rimW:.7,inkW:.5});
    o+=pc(pa.join(''),'#ff96b6',{shadow:false,rimW:.7,inkW:.5});
  }
  /* bakery clock tick refinement, tile courses, cut-open door and stocked shop window */
  let roofRows='';
  for(const yy of [66,82,98])for(let x=112;x<392;x+=34)roofRows+=quadD(x,yy,x+17,yy+5,x+34,yy);
  o+=strokePath(roofRows,'#9c4936',1.5,.72);
  o+=strokePath(lineD(249,28,249,47),'#8f4638',3);
  let ticks='';
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x1=249+Math.cos(a)*18,y1=92+Math.sin(a)*18,x2=249+Math.cos(a)*21,y2=92+Math.sin(a)*21;
    ticks+=lineD(x1,y1,x2,y2);
  }
  o+=strokePath(ticks,'#5a4632',1.4);
  o+=pc(archD(124,234,54,79),'#ffd58d',{shadow:false,rimW:1.1,inkW:1});
  o+=pc(polyD([[129,313],[174,313],[169,286],[134,286]]),'#b97945',{shadow:false,rimW:.6,inkW:.5});
  o+=pc(polyD([[124,234],[143,243],[143,313],[124,313]]),'#74452e',{shadow:1,inkW:1.1});
  o+=strokePath(lineD(132,252,139,252)+lineD(132,274,139,274),'#4e2d1f',1.3);
  o+=pc(ellipseD(171,280,3.8,3.8),'#eac66f',{shadow:false,rimW:.7,inkW:.5});
  o+=strokePath(lineD(229,253,368,253)+lineD(229,270,368,270),'#8a583b',2);
  const croiss=[];
  for(let i=0;i<4;i++)croiss.push('M'+n(244+i*31)+' 251Q'+n(251+i*31)+' 244 '+n(258+i*31)+' 251Q'+n(251+i*31)+' 248 '+n(244+i*31)+' 251Z');
  o+=pc(croiss.join(''),'#e5a94f',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(roundRectD(82,306,338,14,4),'#d8c9b4',{shadow:1,inkW:1.2});
  o+=strokePath(lineD(96,312,404,312),'#9f8d76',1.2,.7);
  return o;
}

function cottageMarkup(){
  let o='';
  o+=pc(ellipseD(190,264,145,14),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(73,105,236,147,8),'#f2d58a',{shadow:1,inkW:2.2});
  o+=pc(polyD([[48,113],[190,35],[333,113]]),'#d16347',{shadow:1,inkW:2.4});
  o+=pc(roundRectD(251,40,28,55,4),'#b85d46',{shadow:1,inkW:1.7});
  const quoins=[];
  for(const x of [72,289])for(let y=119;y<239;y+=37)quoins.push(roundRectD(x,y,20,23,3));
  o+=pc(quoins.join(''),'#dfd4c2',{shadow:false,inkW:1.2});
  o+=pc(archD(162,176,59,73),'#875335',{shadow:1,inkW:1.9});
  for(const x of [103,247]){
    o+=pc(roundRectD(x,139,52,49,5),'#dff2f4',{shadow:1,inkW:1.6});
    o+=pc(roundRectD(x-15,139,13,50,3),'#4f8b58',{shadow:1,inkW:1.2});
    o+=pc(roundRectD(x+54,139,13,50,3),'#4f8b58',{shadow:1,inkW:1.2});
    o+=strokePath(lineD(x+26,141,x+26,187),'#7e6f5d',1.8);
  }
  /* cottage shutter refinement: chimney cap, louvers, hinges and a warm cut-open doorway */
  o+=pc(roundRectD(247,34,36,10,4),'#8f4638',{shadow:1,inkW:1.4});
  o+=strokePath(lineD(256,43,256,92)+lineD(267,43,267,92),'#8f4638',1.5,.7);
  let cotTiles='';
  for(const yy of [70,88,105])for(let x=89;x<300;x+=32)cotTiles+=quadD(x,yy,x+16,yy+4,x+32,yy);
  o+=strokePath(cotTiles,'#a84f39',1.3,.65);
  o+=pc(archD(169,184,45,65),'#ffd58d',{shadow:false,rimW:1,inkW:.9});
  o+=pc(polyD([[173,249],[211,249],[206,224],[178,224]]),'#a96d3f',{shadow:false,rimW:.5,inkW:.5});
  o+=pc(polyD([[169,184],[184,192],[184,249],[169,249]]),'#70432e',{shadow:1,inkW:1});
  o+=strokePath(lineD(174,202,181,202)+lineD(174,222,181,222),'#33231d',1.5);
  for(const x of [103,247]){
    let lou='';
    for(const yy of [147,157,167,177])lou+=lineD(x-13,yy,x-4,yy)+lineD(x+56,yy,x+65,yy);
    o+=strokePath(lou,'#315f3c',1.3,.85);
    o+=strokePath(lineD(x+26,141,x+26,187)+lineD(x+2,164,x+50,164),'#7e6f5d',1.4);
    o+=pc(roundRectD(x+8,146,15,13,2),'#f4b866',{shadow:false,rimW:.5,inkW:.4});
  }
  return o;
}

function deckMarkup(){
  let o='';
  o+=pc(ellipseD(204,280,150,13),'rgba(48,52,34,.18)',{shadow:false,rim:false,inkW:0});
  const posts=[];
  for(const x of [92,178,294])posts.push(roundRectD(x,149,18,124,5));
  o+=pc(posts.join(''),'#8f5d36',{shadow:1,inkW:1.8});
  o+=strokePath(lineD(100,260,190,158)+lineD(292,260,190,158),'#8f5d36',8);
  o+=pc(roundRectD(58,125,286,29,5),'#ab7546',{shadow:1,inkW:2.1});
  let planks='';
  for(let x=70;x<338;x+=32)planks+=lineD(x,128,x,151);
  o+=strokePath(planks,'#7b4c2d',2);
  const rp=[];
  for(let x=76;x<326;x+=38)rp.push(roundRectD(x,77,11,58,4));
  o+=pc(rp.join(''),'#8f5d36',{shadow:false,inkW:1.3});
  o+=pc(roundRectD(55,73,292,13,5),'#ab7546',{shadow:1,inkW:1.8});
  o+=pc(roundRectD(55,105,292,10,4),'#8f5d36',{shadow:false,inkW:1.3});
  const st=[];
  for(let i=0;i<7;i++)st.push(roundRectD(318+i*8,154+i*18,72,10,4));
  o+=pc(st.join(''),'#ab7546',{shadow:1,inkW:1.3});
  /* deck grain refinement: plank grain, braces and bolt heads */
  let grain='';
  for(let x=72;x<330;x+=31)grain+=quadD(x,137,x+13,134,x+27,139);
  o+=strokePath(grain,'rgba(80,45,25,.42)',1.1,.9);
  o+=strokePath(lineD(95,151,176,270)+lineD(294,151,205,270),'#6f4328',4,.65);
  const db=[];
  for(const x of [73,111,149,187,225,263,301])db.push(ellipseD(x,139,2,2));
  o+=pc(db.join(''),'#5f3724',{shadow:false,rimW:.3,inkW:.3});
  return o;
}

function cartMarkup(){
  let o='';
  o+=pc(ellipseD(101,130,78,10),'rgba(45,43,32,.17)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(45,58,114,50,10),'#4d91d6',{shadow:1,inkW:2});
  o+=pc(roundRectD(56,68,91,26,6),'#77b6e8',{shadow:false,inkW:1.2});
  const rims=[],hubs=[],spokes=[];
  for(const x of [67,143]){
    rims.push(ellipseD(x,111,22,22));
    hubs.push(ellipseD(x,111,13,13));
    for(let k=0;k<6;k++)spokes.push(lineD(x,111,x+Math.cos(k*Math.PI/3)*15,111+Math.sin(k*Math.PI/3)*15));
  }
  o+=pc(rims.join(''),'#5a3b2b',{shadow:1,inkW:1.8});
  o+=pc(hubs.join(''),'#e9d5a9',{shadow:false,rimW:1.2,inkW:1});
  o+=strokePath(spokes,'#7b5a3d',1.3);
  o+=strokePath(lineD(159,72,193,54),'#6b4424',5);
  /* cart bouquet refinement: flower buckets, bouquets and extra wheel hub detail */
  o+=pc(roundRectD(58,39,22,31,5),'#e9d5a9',{shadow:1,inkW:1.1});
  o+=pc(roundRectD(91,34,24,36,5),'#e9d5a9',{shadow:1,inkW:1.1});
  const petalsA=[],petalsB=[];
  for(let i=0;i<8;i++){
    const x=62+(i%4)*11,y=34+Math.floor(i/4)*8;
    (i%2?petalsA:petalsB).push(ellipseD(x,y,4,4));
  }
  o+=pc(petalsA.join(''),'#ff8fac',{shadow:false,rimW:.5,inkW:.4});
  o+=pc(petalsB.join(''),'#ffe047',{shadow:false,rimW:.5,inkW:.4});
  o+=strokePath(lineD(67,111,67,96)+lineD(143,111,143,96),'#4c3022',1.4,.8);
  return o;
}

function signMarkup(){
  /* cute wooden directional signpost: three little arrow boards with a birdhouse on top */
  let o='';
  o+=pc(ellipseD(52,110,30,5),'rgba(55,45,31,.18)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(47,18,10,92,4),'#8a583b',{shadow:1,inkW:1.6});
  o+=strokePath(lineD(52,24,52,106),'#6f4328',1.6,.7);
  /* arrow boards pointing left and right */
  o+=pc(polyD([[52,26],[18,26],[10,34],[18,42],[52,42]]),'#d99b50',{shadow:1,inkW:1.4});
  o+=pc(polyD([[52,48],[86,48],[94,56],[86,64],[52,64]]),'#e3c67e',{shadow:1,inkW:1.4});
  o+=pc(polyD([[52,70],[20,70],[12,78],[20,86],[52,86]]),'#c98a4e',{shadow:1,inkW:1.4});
  o+=strokePath(lineD(24,34,44,34)+lineD(60,56,80,56)+lineD(26,78,46,78),'#7a4b31',2.4,.85);
  /* little round birdhouse perched on top */
  o+=pc(ellipseD(52,12,13,11),'#e8957f',{shadow:1,inkW:1.4});
  o+=pc(ellipseD(52,13,4.5,4.5),'#5f3724',{shadow:false,rimW:.8,inkW:.6});
  o+=strokePath(lineD(52,18,52,21),'#5f3724',1.6,.9);
  o+=pc(polyD([[38,8],[52,-2],[66,8]]),'#c86447',{shadow:1,inkW:1.3});
  return o;
}

function picnicMarkup(seed){
  const cols=[['#e95143','#fff2d5','#f6c944'],['#3f8fd6','#fff2d5','#ef8f3c'],['#f6c944','#fff2d5','#e95143']][seed%3];
  let o='';
  /* flat perspective trapezoid lying on the grass: narrow far edge, wide near edge */
  o+=pc(polyD([[30,58],[150,50],[172,70],[12,80]]),cols[0],{shadow:1,inkW:1.7});
  for(let i=0;i<3;i++){
    o+=pc(polyD([[58+i*32,57],[72+i*32,56],[94+i*32,73],[80+i*32,74]]),cols[(i+1)%3],{shadow:false,rimW:1,inkW:.7});
  }
  o+=strokePath(lineD(24,66,160,58)+lineD(18,74,166,64),'rgba(255,248,235,.5)',1.6,.8);
  o+=pc(roundRectD(118,52,28,18,5),'#b97945',{shadow:1,inkW:1.1});
  o+=strokePath('M121 54Q132 40 143 54','#7a4b31',2.6);
  o+=strokePath(lineD(120,59,144,59)+lineD(120,64,144,64),'#8a583b',1.4,.8);
  return o;
}


function fruitStallMarkup(){
  let o='';
  o+=pc(ellipseD(116,176,96,12),'rgba(55,54,34,.17)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(34,64,13,105,5),'#8a583b',{shadow:1,inkW:1.5});
  o+=pc(roundRectD(183,64,13,105,5),'#8a583b',{shadow:1,inkW:1.5});
  const canopyA=[],canopyB=[],canopyC=[];
  for(let i=0;i<6;i++){
    const x=12+i*34;
    const d='M'+n(x)+' 30L'+n(x+34)+' 30L'+n(x+29)+' 72Q'+n(x+17)+' 82 '+n(x+5)+' 72Z';
    (i%3===0?canopyA:i%3===1?canopyB:canopyC).push(d);
  }
  o+=pc(canopyA.join(''),'#c86447',{shadow:1,inkW:1.4});
  o+=pc(canopyB.join(''),'#fff2dd',{shadow:1,inkW:1.4});
  o+=pc(canopyC.join(''),'#9ec4b6',{shadow:1,inkW:1.4});
  o+=pc(roundRectD(22,91,188,67,9),'#b97945',{shadow:1,inkW:1.9});
  o+=pc(roundRectD(29,98,174,18,5),'#e3c67e',{shadow:false,rimW:1,inkW:.8});
  o+=strokePath(lineD(31,126,201,126)+lineD(31,145,201,145),'#7a4b31',2,.75);
  /* left fruit crate: apple / banana / orange / pear / grape */
  o+=pc(polyD([[36,124],[91,124],[85,157],[42,157]]),'#8a583b',{shadow:1,inkW:1.2});
  o+=strokePath(lineD(43,134,86,134)+lineD(40,145,88,145),'#5f3724',1.2,.8);
  const apples=[],oranges=[],grapes=[];
  for(let i=0;i<3;i++)apples.push(ellipseD(48+i*12,119-(i%2)*4,6,6));
  for(let i=0;i<2;i++)oranges.push(ellipseD(55+i*14,129,6,6));
  for(let i=0;i<5;i++)grapes.push(ellipseD(77+(i%2)*6,116+Math.floor(i/2)*6,3.4,3.4));
  o+=pc(apples.join(''),'#d96355',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(oranges.join(''),'#ee9848',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(grapes.join(''),'#9273a8',{shadow:false,rimW:.5,inkW:.4});
  o+=pc('M58 111Q70 105 78 113Q67 116 58 111Z','#f2cc59',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(ellipseD(45,129,6,8),'#a8bd67',{shadow:false,rimW:.7,inkW:.5});
  /* right counter: cake, bread, milk, juice and ice cream */
  o+=pc(polyD([[112,127],[159,127],[153,157],[118,157]]),'#8a583b',{shadow:1,inkW:1.2});
  o+=pc(roundRectD(121,112,24,15,4),'#fff2dd',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(roundRectD(121,118,24,7,3),'#ff9ab8',{shadow:false,rimW:.4,inkW:.35});
  o+=pc(ellipseD(151,120,11,7),'#d99b50',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(roundRectD(166,106,13,24,3),'#f8fafc',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(polyD([[166,106],[179,106],[176,100],[169,100]]),'#7bc9e3',{shadow:false,rimW:.5,inkW:.4});
  o+=pc(roundRectD(185,110,11,20,3),'#f6c56f',{shadow:false,rimW:.7,inkW:.5});
  o+=strokePath(lineD(190,110,190,103),'#fff8eb',1.5);
  o+=pc(ellipseD(105,112,8,8),'#ffd0df',{shadow:false,rimW:.7,inkW:.5});
  o+=pc(polyD([[100,117],[110,117],[105,132]]),'#e3c67e',{shadow:false,rimW:.7,inkW:.5});
  /* neat hanging price tags and paper bunting */
  o+=strokePath(lineD(37,78,194,78),'#7a4b31',1.6);
  const flags=[];
  for(let i=0;i<6;i++)flags.push(polyD([[48+i*24,78],[60+i*24,78],[54+i*24,91]]));
  o+=pc(flags.join(''),'#fff2dd',{shadow:false,rimW:.6,inkW:.5});
  return o;
}

function pondMarkup(){
  let o='';
  o+=pc(ellipseD(240,65,226,47),'rgba(45,54,42,.16)',{shadow:false,rim:false,inkW:0});
  /* irregular stone shore, then a clear blue paper pond nested inside it */
  const stones=[];
  for(let i=0;i<18;i++){
    const a=i/18*Math.PI*2,x=240+Math.cos(a)*(218+(i%3)*4),y=61+Math.sin(a)*(43+(i%2)*3);
    stones.push(ellipseD(x,y,13+(i%3)*3,8+(i%2)*2));
  }
  o+=pc(stones.join(''),'#c9c3b8',{shadow:1,inkW:1.2,oy:2});
  o+=pc(ellipseD(240,58,211,42),'#7bc9e3',{shadow:1,ink:'#4e99b8',inkW:1.6,rimColor:'#e9fbff'});
  o+=pc(ellipseD(240,55,194,34),'#a8dff0',{shadow:false,rim:false,inkW:0});
  let waves='';
  for(const y of [45,59,73])waves+=quadD(75,y,142,y-9,207,y)+quadD(207,y,274,y+8,342,y)+quadD(342,y,388,y-6,430,y);
  o+=strokePath(waves,'#ffffff',3,.72);
  /* lily pads */
  o+=pc('M344 62Q364 51 382 62Q365 74 344 62ZM357 60L376 54L363 65Z','#65ad68',{shadow:false,rimW:.8,inkW:.6});
  o+=pc('M105 71Q123 61 140 70Q124 82 105 71ZM119 68L136 63L124 73Z','#78c744',{shadow:false,rimW:.8,inkW:.6});
  /* small wooden boat floating inside the pond */
  o+=pc('M188 52Q230 42 268 53L256 70Q222 78 196 68Z','#a86f45',{shadow:1,inkW:1.4});
  o+=pc('M202 53Q229 48 255 54L249 63Q224 68 205 62Z','#e3c67e',{shadow:false,rimW:.8,inkW:.6});
  o+=strokePath(lineD(224,47,218,29)+lineD(218,29,244,41),'#7a4b31',2.5);
  /* duck and a small fish jumping out of the water */
  o+=pc(ellipseD(319,55,15,9),'#fff8eb',{shadow:1,inkW:1,oy:2});
  o+=pc(ellipseD(330,47,8,8),'#fff8eb',{shadow:false,rimW:.8,inkW:.7});
  o+=pc(polyD([[337,47],[347,50],[337,53]]),'#f0a13f',{shadow:false,rimW:.5,inkW:.4});
  o+=pc(ellipseD(332,45,1.4,1.4),'#3b2b25',{shadow:false,rim:false,inkW:0});
  o+=pc('M137 39Q154 20 169 37Q155 44 137 39Z','#e8916f',{shadow:1,inkW:1.1});
  o+=pc(polyD([[137,39],[126,31],[129,45]]),'#d9725f',{shadow:false,rimW:.7,inkW:.5});
  o+=strokePath(quadD(145,28,153,21,164,25),'#ffffff',1.5,.8);
  return o;
}

function sandboxMarkup(){
  let o='';
  o+=pc(ellipseD(151,86,137,12),'rgba(55,45,31,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(polyD([[20,42],[276,34],[292,75],[35,88]]),'#a86f45',{shadow:1,inkW:1.8});
  o+=pc(polyD([[33,45],[266,39],[278,69],[43,80]]),'#e3c67e',{shadow:false,rimW:1.3,inkW:1});
  o+=pc('M48 67Q100 43 154 57Q206 39 265 61L274 70L45 79Z','#f3dfae',{shadow:false,rimW:1,inkW:.8});
  let rip='';
  for(let x=60;x<245;x+=42)rip+=quadD(x,66,x+17,61,x+36,66);
  o+=strokePath(rip,'#caa66e',1.4,.72);
  /* bucket and small shovel */
  o+=pc(polyD([[131,44],[165,44],[159,78],[137,78]]),'#c86447',{shadow:1,inkW:1.2});
  o+=pc(ellipseD(148,44,18,6),'#e8957f',{shadow:false,rimW:.8,inkW:.6});
  o+=strokePath(quadD(134,45,148,28,163,45),'#7a4b31',2.2);
  o+=strokePath(lineD(179,48,204,31),'#8a583b',4);
  o+=pc(ellipseD(207,29,8,5),'#9ec4b6',{shadow:false,rimW:.7,inkW:.5});
  /* shells */
  for(const sh of [[75,66,0],[226,64,-12],[105,73,10]]){
    o+=pc('M'+n(sh[0]-8)+' '+n(sh[1])+'Q'+n(sh[0])+' '+n(sh[1]-10)+' '+n(sh[0]+8)+' '+n(sh[1])+'Q'+n(sh[0])+' '+n(sh[1]+5)+' '+n(sh[0]-8)+' '+n(sh[1])+'Z','#fff2dd',{shadow:false,rimW:.7,inkW:.5});
    o+=strokePath(lineD(sh[0],sh[1]-7,sh[0],sh[1]+2)+lineD(sh[0]-4,sh[1]-4,sh[0]-2,sh[1]+2)+lineD(sh[0]+4,sh[1]-4,sh[0]+2,sh[1]+2),'#d9a98e',.9);
  }
  return o;
}

function partyTableMarkup(){
  let o='';
  o+=pc(ellipseD(151,174,125,13),'rgba(55,45,31,.16)',{shadow:false,rim:false,inkW:0});
  /* balloon bunch behind the table */
  o+=strokePath(lineD(57,102,76,40)+lineD(77,100,105,32)+lineD(91,105,126,51),'#8a583b',1.6,.8);
  o+=pc(ellipseD(73,34,20,25),'#ffb5cc',{shadow:1,inkW:1.2});
  o+=pc(ellipseD(105,26,22,27),'#fff0a8',{shadow:1,inkW:1.2});
  o+=pc(ellipseD(130,47,19,24),'#a8dff0',{shadow:1,inkW:1.2});
  /* paper bunting */
  o+=strokePath(quadD(18,54,142,82,281,48),'#8a583b',1.7,.8);
  const bun=[];
  for(let i=0;i<8;i++){
    const x=35+i*29,y=58+Math.sin(i*.7)*9;
    bun.push(polyD([[x,y],[x+18,y+2],[x+8,y+18]]));
  }
  o+=pc(bun.join(''),'#ff9ab8',{shadow:false,rimW:.7,inkW:.5});
  /* table legs and warm checked cloth */
  o+=pc(roundRectD(69,126,13,51,4),'#8a583b',{shadow:1,inkW:1.1});
  o+=pc(roundRectD(217,126,13,51,4),'#8a583b',{shadow:1,inkW:1.1});
  o+=pc('M48 82Q149 68 252 82L241 139Q150 153 59 139Z','#fff2dd',{shadow:1,inkW:1.7});
  let checks='';
  for(let x=78;x<235;x+=31)checks+=lineD(x,78,x-5,142);
  for(const y of [98,119])checks+=quadD(55,y,150,y+7,246,y-2);
  o+=strokePath(checks,'#e8957f',1.6,.55);
  /* tiered birthday cake */
  o+=pc(roundRectD(126,67,51,17,5),'#fff8eb',{shadow:1,inkW:1});
  o+=pc(roundRectD(132,51,39,17,5),'#ffd0df',{shadow:1,inkW:1});
  o+=pc(roundRectD(139,39,25,13,5),'#fff8eb',{shadow:1,inkW:1});
  o+=strokePath(lineD(146,38,146,29)+lineD(157,38,157,29),'#7bc9e3',2);
  o+=pc(ellipseD(146,27,3,4),'#ffe047',{shadow:false,rimW:.4,inkW:.3});
  o+=pc(ellipseD(157,27,3,4),'#ffe047',{shadow:false,rimW:.4,inkW:.3});
  /* ribbon gift boxes */
  o+=pc(roundRectD(79,91,31,25,4),'#9ec4b6',{shadow:1,inkW:1});
  o+=strokePath(lineD(94,91,94,116)+lineD(79,103,110,103),'#fff8eb',2.2);
  o+=pc(roundRectD(190,94,34,25,4),'#ff9ab8',{shadow:1,inkW:1});
  o+=strokePath(lineD(207,94,207,119)+lineD(190,106,224,106),'#fff8eb',2.2);
  return o;
}

function easelDeskMarkup(){
  /* 立式画架：A 字三条腿 + 白色画布，和 draw 动作里内嵌画架同款剪纸风 */
  let o='';
  o+=pc(ellipseD(80,148,62,8),'rgba(55,45,31,.15)',{shadow:false,rim:false,inkW:0});
  o+=strokePath(lineD(80,18,44,146)+lineD(80,18,116,146)+lineD(80,20,80,150),'#8a583b',7);
  o+=strokePath(lineD(52,108,108,108),'#8a583b',5);
  o+=pc(roundRectD(38,26,84,64,4),'#fffaf0',{shadow:1,inkW:2.2});
  o+=pc(ellipseD(66,44,10,10),'#ffd66d',{shadow:false,rimW:1,inkW:.9});
  o+=strokePath(quadD(52,72,66,58,80,72)+lineD(56,72,56,80)+lineD(76,72,76,80)+lineD(52,80,80,80),'#397b8c',2.6,.9);
  o+=strokePath('M48 84q10 -6 18 0t18 0t18 0','#f17868',2.6,.85);
  o+=pc(roundRectD(96,100,26,12,3),'#b97945',{shadow:1,inkW:1});
  o+=pc(ellipseD(102,106,2.6,2.6),'#e95143',{shadow:false,rim:false,inkW:0});
  o+=pc(ellipseD(110,106,2.6,2.6),'#3f8fd6',{shadow:false,rim:false,inkW:0});
  o+=pc(ellipseD(118,106,2.6,2.6),'#f6c944',{shadow:false,rim:false,inkW:0});
  return o;
}
function goalMarkup(){
  let o='';
  o+=pc(ellipseD(136,139,118,11),'rgba(55,69,39,.16)',{shadow:false,rim:false,inkW:0});
  o+=pc(roundRectD(28,29,12,108,5),'#f8fafc',{shadow:1,inkW:1.4});
  o+=pc(roundRectD(229,29,12,108,5),'#f8fafc',{shadow:1,inkW:1.4});
  o+=pc(roundRectD(28,26,213,13,6),'#f8fafc',{shadow:1,inkW:1.5});
  /* soft gray-green rear frame */
  o+=strokePath(lineD(39,38,15,132)+lineD(230,38,254,132)+lineD(15,132,254,132),'#6e918b',4,.72);
  let net='';
  for(let x=54;x<226;x+=24)net+=lineD(x,39,x-13,132);
  for(let x=44;x<240;x+=24)net+=lineD(x,39,x+13,132);
  for(const y of [57,78,99,120])net+=lineD(35,y,235,y);
  o+=strokePath(net,'#eaf8fb',1.3,.72);
  return o;
}

function busStopMarkup(){
  let o='';
  o+=pc(ellipseD(153,193,128,12),'rgba(55,45,31,.16)',{shadow:false,rim:false,inkW:0});
  /* glass rain canopy and slim posts */
  o+=strokePath(lineD(55,82,55,190)+lineD(245,82,245,190),'#6e918b',7);
  o+=pc(polyD([[35,81],[268,81],[241,47],[62,47]]),'#a8dff0',{shadow:1,ink:'#4e99b8',inkW:1.6,rimColor:'#e9fbff'});
  o+=pc(polyD([[50,76],[253,76],[235,53],[70,53]]),'rgba(255,255,255,.45)',{shadow:false,rim:false,inkW:0});
  /* bus sign */
  o+=pc(roundRectD(20,42,13,147,5),'#6e918b',{shadow:1,inkW:1.4});
  o+=pc(roundRectD(2,8,70,45,9),'#fff8eb',{shadow:1,inkW:1.7});
  o+='<text x="37" y="39" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-size="25" font-weight="900" fill="#c86447" stroke="#3b2b25" stroke-width=".55">BUS</text>';
  /* little bench */
  o+=pc(roundRectD(92,130,120,15,6),'#b97945',{shadow:1,inkW:1.2});
  o+=pc(roundRectD(100,106,104,15,6),'#e3c67e',{shadow:1,inkW:1.2});
  o+=strokePath(lineD(108,145,102,188)+lineD(196,145,202,188),'#7a4b31',5);
  /* timetable card */
  o+=pc(roundRectD(224,94,42,62,5),'#fff8eb',{shadow:1,inkW:1.1});
  o+=strokePath(lineD(232,109,258,109)+lineD(232,123,255,123)+lineD(232,137,251,137),'#7bc9e3',3,.85);
  return o;
}

function busMarkup(){
  let o='';
  o+=pc(ellipseD(181,161,151,13),'rgba(45,43,32,.18)',{shadow:false,rim:false,inkW:0});
  /* rounded retro two-tone town bus */
  o+=pc(roundRectD(25,47,310,91,25),'#9ec4b6',{shadow:1,inkW:2.2});
  o+=pc('M29 47H331Q343 70 335 96H25Q17 70 29 47Z','#fff8eb',{shadow:false,rimW:1.2,inkW:1});
  const wins=[];
  for(let i=0;i<5;i++)wins.push(roundRectD(48+i*49,58,38,30,7));
  o+=pc(wins.join(''),'#a8dff0',{shadow:false,rimW:1.3,inkW:1});
  o+=strokePath(lineD(28,96,334,96),'#6e918b',3,.8);
  o+=pc(roundRectD(278,103,45,26,6),'#c86447',{shadow:false,rimW:1,inkW:.8});
  /* door seam, lights and bumper */
  o+=strokePath(lineD(292,99,292,139)+lineD(292,112,326,112),'#3b2b25',1.7,.7);
  o+=pc(ellipseD(34,113,10,7),'#fff3ad',{shadow:false,rimW:.8,inkW:.6});
  o+=pc(ellipseD(327,114,8,6),'#d96355',{shadow:false,rimW:.8,inkW:.6});
  o+=pc(roundRectD(18,129,322,13,6),'#ece6da',{shadow:false,rimW:.9,inkW:.7});
  const tires=[],hubs=[];
  for(const x of [86,272]){
    tires.push(ellipseD(x,143,25,25));
    hubs.push(ellipseD(x,143,11,11));
  }
  o+=pc(tires.join(''),'#3b2b25',{shadow:1,inkW:1.4});
  o+=pc(hubs.join(''),'#e3c67e',{shadow:false,rimW:1,inkW:.8});
  o+=strokePath(lineD(55,41,112,41),'#8a583b',4);
  return o;
}

function bikeRackMarkup(){
  let o='';
  o+=pc(ellipseD(95,129,80,9),'rgba(45,43,32,.15)',{shadow:false,rim:false,inkW:0});
  /* simple U rack */
  o+=strokePath('M35 126V64Q35 43 56 43Q77 43 77 64V126M111 126V64Q111 43 132 43Q153 43 153 64V126','#6e918b',7);
  const bike=(x,col,sc)=>{
    let b='';
    const wheels=[];
    for(const wx of [x,x+64*sc])wheels.push(ellipseD(wx,108,18*sc,18*sc));
    b+=pc(wheels.join(''),'#f8fafc',{shadow:false,rimW:1.1,inkW:1});
    b+=strokePath(lineD(x,108,x+27*sc,75)+lineD(x+27*sc,75,x+64*sc,108)+lineD(x,108,x+42*sc,108)+lineD(x+42*sc,108,x+27*sc,75)+lineD(x+42*sc,108,x+64*sc,108),col,4);
    b+=strokePath(lineD(x+27*sc,75,x+22*sc,66)+lineD(x+18*sc,66,x+31*sc,66)+lineD(x+64*sc,108,x+58*sc,78)+lineD(x+58*sc,78,x+72*sc,72),'#3b2b25',3);
    return b;
  };
  o+=bike(34,'#c86447',.82);
  o+=bike(92,'#e3c67e',.72);
  return o;
}

const PETAL_D='M2 8Q5 0 13 3Q18 8 9 13Q4 13 2 8Z';

/* ---------- strips (one exact parallax period each) ---------- */
function skyStripMarkup(){
  const positions=[[80,78,1.0],[520,135,.72],[900,62,.9]];
  const blobs=[[0,0,58,30],[38,-18,48,36],[86,-6,52,32],[126,3,38,24],[30,14,76,25]];
  const opt={shadow:1,ink:'rgba(88,111,130,.32)',rimW:2.4,inkW:1.2,oy:3};
  let o='';
  positions.forEach(p=>{
    const cream=[],white=[];
    blobs.forEach((b,i)=>{
      (i%2?white:cream).push(ellipseD(p[0]+b[0]*p[2],p[1]+b[1]*p[2],b[2]*p[2],b[3]*p[2]));
    });
    o+=pc(cream.join(''),'#fff8ef',opt);
    o+=pc(white.join(''),'#ffffff',opt);
  });
  /* one gentle paper kite drifting between the clouds; it repeats with the 1200px sky period */
  o+='<g transform="translate(690 78) rotate(-8)">';
  o+=strokePath('M0 30Q-24 83 8 128Q30 159 12 191','rgba(89,105,118,.55)',1.8,.8);
  o+=pc(polyD([[0,-28],[31,0],[0,37],[-31,0]]),'#ff9ab8',{shadow:1,ink:'#9a6574',rimW:2,inkW:1.2,oy:2});
  o+=pc(polyD([[0,-28],[31,0],[0,0]]),'#fff0a8',{shadow:false,rimW:.8,inkW:.6});
  o+=strokePath(lineD(-31,0,31,0)+lineD(0,-28,0,37),'#c86447',1.5,.75);
  for(const t of [[-8,67,-10],[4,104,9],[13,141,-8]]){
    o+=pc(polyD([[t[0],t[1]],[t[0]+13,t[1]+4],[t[0]+3,t[1]+13]]),'#9ec4b6',{shadow:false,rimW:.7,inkW:.5});
    o+=pc(polyD([[t[0],t[1]],[t[0]-12,t[1]+5],[t[0]-2,t[1]+13]]),'#fff2dd',{shadow:false,rimW:.7,inkW:.5});
  }
  o+='</g>';
  return o;
}

function farStripMarkup(){
  let o='';
  const hills=[[-220,255,900,170,'#a9d99c'],[350,266,960,190,'#93d957'],[1080,247,980,180,'#a9d99c']];
  const hillOpt={shadow:1,ink:'rgba(82,128,72,.25)',rimColor:'rgba(255,248,235,.5)',rimW:2.2,inkW:1.2,ox:2,oy:2};
  hills.forEach(h=>{
    for(const off of [-FAR_W,0,FAR_W]){
      o+=pc(ellipseD(h[0]+off+h[2]/2,h[1]+h[3]*.72,h[2]/2,h[3]),h[4],hillOpt);
    }
  });
  const dots=[],stems=[];
  for(let x=120;x<FAR_W;x+=225){
    const y=247+((x*17)%31);
    dots.push(ellipseD(x,y,18,13));
    stems.push(lineD(x,y+8,x,y+24));
  }
  o+=pc(dots.join(''),'#ffb5cc',{shadow:false,rimW:1.4,inkW:.8});
  o+=strokePath(stems,'#8a583b',3);
  const roofs=[],bodies=[];
  for(let x=310;x<FAR_W;x+=450){
    roofs.push(polyD([[x-35,270],[x,244],[x+35,270]]));
    bodies.push(roundRectD(x-25,269,50,25,2));
  }
  o+=pc(roofs.join(''),'#c95d44',{shadow:false,rimW:1.2,inkW:.8});
  o+=pc(bodies.join(''),'#f5e8cf',{shadow:false,rimW:1,inkW:.7});
  /* distant paper-cut Easter eggs, deliberately quiet and airy */
  o+='<g opacity=".58">';
  /* tiny train on a far rail line */
  o+=strokePath(lineD(690,232,1015,224)+lineD(690,237,1015,229),'rgba(87,93,76,.55)',2,.8);
  for(let x=714;x<1000;x+=35)o+=strokePath(lineD(x,230,x+8,237),'rgba(87,93,76,.42)',1.2,.8);
  o+=pc(roundRectD(760,204,48,25,5),'#8ba083',{shadow:false,rimColor:'rgba(255,248,235,.55)',rimW:1.1,ink:'rgba(59,43,37,.42)',inkW:.7});
  o+=pc(roundRectD(813,209,42,20,4),'#b88770',{shadow:false,rimColor:'rgba(255,248,235,.55)',rimW:1,ink:'rgba(59,43,37,.38)',inkW:.65});
  o+=pc(roundRectD(860,207,43,22,4),'#8ba083',{shadow:false,rimColor:'rgba(255,248,235,.55)',rimW:1,ink:'rgba(59,43,37,.38)',inkW:.65});
  o+=pc(polyD([[760,204],[748,215],[760,229]]),'#758b70',{shadow:false,rimW:.8,inkW:.5});
  const trainW=[];
  for(const x of [772,796,825,847,873,895])trainW.push(ellipseD(x,229,4.5,4.5));
  o+=pc(trainW.join(''),'#5f6a5a',{shadow:false,rimW:.4,inkW:.35});
  o+=pc(ellipseD(782,191,8,6)+ellipseD(793,183,11,8)+ellipseD(808,176,14,9),'rgba(255,248,235,.72)',{shadow:false,rim:false,inkW:0});
  /* farm animals on the left hill */
  const farm='#6f8367';
  o+='<g fill="'+farm+'" stroke="rgba(255,248,235,.55)" stroke-width="1" stroke-linejoin="round">';
  o+='<path d="M405 231h31q7 0 9-7l8 2-3 9q3 2 2 7h-6l-2 12h-5l-1-10h-18l-2 10h-5l-2-12q-8-2-6-11z"/>';
  o+='<path d="M464 238q2-11 15-11q12 0 16 8l8 1-3 7q2 8-8 10h-19q-10-2-9-15zM474 253v9h4v-9zM489 253v9h4v-9z"/>';
  o+='<path d="M530 229h30l11-12 6 3-6 13q8 5 5 14l-8 1-4 12h-5l-2-10h-17l-3 10h-5l-2-13q-8-5 0-18z"/>';
  o+='</g>';
  /* zoo silhouettes on the right hill */
  const zoo='#76866f';
  o+='<g fill="'+zoo+'" stroke="rgba(255,248,235,.5)" stroke-width="1" stroke-linejoin="round">';
  o+='<path d="M1270 238q10-14 31-10q16 3 20 14l18 7-6 7h-17q-4 12-19 13h-25q-15-3-13-15l11-1zM1282 253v12h5v-11zM1312 253v12h5v-11z"/>';
  o+='<path d="M1398 258l7-49q1-8 8-8q6 0 7 7l-2 20 12 5-3 6-13-2-2 21h-5l-1-15h-5l1 15h-5zM1407 207q2-10 12-8q8 2 8 8q0 7-9 7z"/>';
  o+='</g>';
  o+='</g>';
  return o;
}

/* stone staircase — same helper as the canvas build */
function stairsMarkup(x,y,w,steps){
  const a=[],b=[];
  for(let i=0;i<steps;i++){
    const yy=y+i*13,ww=w-i*10,xx=x+i*5;
    (i%2?b:a).push(roundRectD(xx,yy,ww,14,3));
  }
  let o='';
  o+=pc(a.join(''),'#b8b3a8',{shadow:1,inkW:1.2,oy:2});
  o+=pc(b.join(''),'#d6d2c9',{shadow:1,inkW:1.2,oy:2});
  o+=pc(roundRectD(x-15,y-8,18,steps*13+18,5),'#c9c3b8',{shadow:1,inkW:1.3});
  o+=pc(roundRectD(x+w-3,y-8,18,steps*13+18,5),'#c9c3b8',{shadow:1,inkW:1.3});
  return o;
}

/* brick retaining wall with stair gaps (only the brick detail is skipped) */
function brickWallMarkup(x0,x1,gaps){
  const y=365,h=50;
  gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);
  let o='',cur=x0;
  const wallSeg=(a,b)=>{
    if(b-a<4)return;
    o+=pc(roundRectD(a,y,b-a,h,4),'#9b4f3d',{shadow:1,inkW:1.8});
    o+=pc(roundRectD(a-3,y-10,b-a+6,14,5),'#dfd4c2',{shadow:1,inkW:1.4});
  };
  gaps.forEach(gp=>{wallSeg(cur,gp[0]);cur=Math.max(cur,gp[1]);});
  wallSeg(cur,x1);
  for(let row=0;row<4;row++){
    const bh=11,yy=y+5+row*12,off=row%2?18:0;
    const a=[],b=[];
    for(let x=x0-30+off;x<x1;x+=36){
      if(gaps&&gaps.some(gp=>x+bh*2>gp[0]&&x<gp[1]))continue;
      (row%2?b:a).push(roundRectD(x+2,yy,31,bh,2));
    }
    o+=pc(a.join(''),'#9b4f3d',{shadow:false,rimW:.8,inkW:.7});
    o+=pc(b.join(''),'#853f30',{shadow:false,rimW:.8,inkW:.7});
  }
  return o;
}

function backStripMarkup(){
  let o='';
  /* continuous raised spring lawn */
  let lawn='M0 292';
  for(let x=0;x<PAN_W;x+=180)lawn+='Q'+n(x+90)+' '+n(268+Math.sin(x*.006)*12)+' '+n(x+180)+' 292';
  lawn+='L'+PAN_W+' 355L0 355Z';
  o+=pc(lawn,'#78c744',{shadow:1,ink:'rgba(77,126,55,.28)',rimW:2,inkW:1.2,oy:2});
  const tA=[],tB=[];
  for(let x=0;x<PAN_W;x+=90)(x%180?tB:tA).push(ellipseD(x+30,346+((x*13)%28),46,13));
  o+=pc(tA.join(''),'#5ea834',{shadow:false,rim:false,inkW:0});
  o+=pc(tB.join(''),'#93d957',{shadow:false,rim:false,inkW:0});

  /* Sector 1 (0..950) — sunny cafe house and little market */
  o+=pc('M210 326Q520 284 815 325L900 382L120 382Z','#e3c67e',{shadow:1,inkW:1.6});
  o+=use('pcCafe',170,-42,672,450);
  o+=use('pcUmbrella',805,183,140,125);
  o+=use('pcTableSet',824,263,110,82);
  o+=use('pcUmbrella',116,188,136,122);
  o+=use('pcTableSet',132,266,110,82);
  o+=use('pcFruitStall',675,240,150,128);
  o+=use('pcSakura1',42,78,230,285);
  o+=use('pcSakura2',792,93,190,235);

  /* Sector 2 (950..1880) — sakura pond and warm sandbox */
  o+=pc(ellipseD(1420,335,470,68),'#93d957',{shadow:false,rimW:1.4,inkW:.8});
  o+=use('pcSakura3',968,86,220,272);
  o+=use('pcSakura1',1698,80,225,278);
  o+=use('pcPicnic1',1004,270,126,61);
  o+=useWrapped('pcSign',1562,252,88,97,PAN_W);
  o+=use('pcPond',1080,294,460,110);
  o+=use('pcSandbox',1510,260,265,92);

  /* Sector 3 (1880..2780) — party lawn, easel corner and open goal field */
  o+=pc(ellipseD(2360,333,520,68),'#86cf54',{shadow:false,rimW:1.4,inkW:.8});
  o+=use('pcSakura2',1884,104,185,229);
  o+=use('pcDeck',1900,78,330,240);
  o+=use('pcCottage',2360,42,410,304);
  o+=use('pcPartyTable',1965,209,230,146);
  o+=use('pcEaselDesk',2320,190,155,155);
  o+=use('pcGoal',2565,207,235,131);
  o+=use('pcSakura1',2705,76,215,266);

  /* Sector 4 (2780..3600) — bakery townhouse, bus stop and bicycle corner */
  o+=use('pcSakura4',2705,108,175,216);
  o+=use('pcBakery',2760,-12,600,400);
  o+=use('pcBusStop',3305,158,235,165);
  /* 公交车不再是画死的布景：改成 scActor（见 actors.js 段），start 按钮按下后能真的驶离再绕回来 */
  o+=use('pcBikeRack',3265,250,145,106);
  /* exact wrap copies of the two cherry trees crossing the 0/3600 seam */
  o+=use('pcSakura3',3500,65,240,297);
  o+=use('pcSakura1',3565,102,205,254);
  o+=use('pcSakura3',-100,65,240,297);
  o+=use('pcSakura1',-35,102,205,254);

  /* warm glowing windows that fade in at night (opacity driven by updateNight) */
  o+='<g class="nightGlowW" pointer-events="none">'
    +'<rect class="nightGlow" x="528" y="92" width="100" height="82" rx="8" fill="rgba(255,202,106,.72)" opacity="0"/>'
    +'<rect class="nightGlow" x="2908" y="135" width="80" height="61" rx="8" fill="rgba(255,202,106,.72)" opacity="0"/>'
    +'<rect class="nightGlow" x="3093" y="135" width="80" height="61" rx="8" fill="rgba(255,202,106,.72)" opacity="0"/>'
    +'<rect class="nightGlow" x="2471" y="192" width="56" height="52" rx="7" fill="rgba(255,202,106,.72)" opacity="0"/>'
    +'<rect class="nightGlow" x="2626" y="192" width="56" height="52" rx="7" fill="rgba(255,202,106,.72)" opacity="0"/>'
    +'</g>';
  /* small lawn flowers throughout, denser near the party field but still quiet */
  const fw=[],fy=[],fc=[];
  for(let i=0;i<46;i++){
    const x=35+i*78,y=315+((i*19)%56);
    const arr=i%3?fw:fy;
    for(let k=0;k<5;k++)arr.push(ellipseD(x+Math.cos(k*1.256)*3.5,y+Math.sin(k*1.256)*3.5,3,2));
    fc.push(ellipseD(x,y,1.8,1.8));
  }
  o+=pc(fw.join(''),'#ffffff',{shadow:false,rimW:.5,inkW:.3});
  o+=pc(fy.join(''),'#ffe047',{shadow:false,rimW:.5,inkW:.3});
  o+=pc(fc.join(''),'#f4a83d',{shadow:false,rimW:.4,inkW:.3});
  return o;
}

function midStripMarkup(){
  let o='';
  const mx=x=>x*MID_W/PAN_W;
  const gaps=[[645,845],[1365,1510],[2305,2445],[3210,3345]].map(gp=>[mx(gp[0]),mx(gp[1])]);
  o+=brickWallMarkup(0,MID_W,gaps);
  gaps.forEach(gp=>{o+=stairsMarkup(gp[0]+8,376,gp[1]-gp[0]-16,4);});
  /* coping bushes sit just above the wall and remain crisp paper cutouts */
  const bushIds=['pcBush0','pcBush1','pcBush2'];
  const bushXs=[35,180,365,900,1080,1245,1590,1810,1985,2535,2745,2910,3445,3540];
  bushXs.forEach((x0,i)=>{
    const x=mx(x0),id=bushIds[i%3];
    o+=useWrapped(id,x,326,155,70,MID_W);
  });
  /* benches fully on the mid-ground walkway, clear of every scaled staircase gap */
  o+=useWrapped('pcBench',mx(1545),320,205,104,MID_W);
  o+=useWrapped('pcBench',mx(2710),320,190,96,MID_W);
  o+=useWrapped('pcBench',mx(2945),320,185,94,MID_W);
  const lamps=[626,900,1340,1845,2095,2495,2960,3490];
  lamps.forEach(x0=>{o+=useWrapped('pcLamp',mx(x0),266,70,174,MID_W);});
  /* 墙脚到近景地面之间是中层走道：中层角色就踩在这条带上，所以它必须画在中层角色之下 */
  o+='<rect x="0" y="415" width="'+MID_W+'" height="'+(FLOOR_TOP-415)+'" fill="url(#plazaGrad)"/>';
  o+=strokePath(lineD(0,415,MID_W,415),'#9c8973',2.2,.45);
  let wg='';
  for(const yy of [430,FLOOR_TOP-4])for(let x=0;x<MID_W;x+=270)wg+=quadD(x,yy,x+135,yy+5,x+270,yy);
  o+=strokePath(wg,'#9c8973',1.5,.45);
  return o;
}

/* 近景地面：从墙前走道的下沿一直铺到镜头，1.5× 视差。
   这一层画在中层角色之上，于是中层的脚会被近景地面的上沿/护边挡住。 */
function floorStripMarkup(){
  let o='';
  o+='<rect x="0" y="'+FLOOR_TOP+'" width="'+FRONT_W+'" height="'+(VIEW_H-FLOOR_TOP)+'" fill="url(#plazaGrad)"/>';
  /* terracotta border ring as a repeating scalloped brick band (the near kerb).
     它的上沿故意抬到中层角色脚线（440）之上，于是中层的脚会被这道近景护边挡住。 */
  o+=pc(roundRectD(-20,FLOOR_TOP-24,FRONT_W+40,46,12),'#b85d46',{shadow:1,inkW:1.8});
  const bA=[],bB=[];
  for(let x=0;x<FRONT_W;x+=45)(x%90?bA:bB).push(roundRectD(x+2,FLOOR_TOP-21,36,19,5));
  o+=pc(bA.join(''),'#b85d46',{shadow:false,rimW:.8,inkW:.7});
  o+=pc(bB.join(''),'#9c4936',{shadow:false,rimW:.8,inkW:.7});
  /* radial perspective lines fanning down toward the viewer; spacing divides FRONT_W exactly */
  let rad='';
  for(let x=0;x<FRONT_W;x+=120){
    const drift=((x/120)%2)*24;
    rad+=quadD(x+drift,FLOOR_TOP+29,x+drift+20,FLOOR_TOP+62,x+drift+48,VIEW_H);
  }
  o+=strokePath(rad,'#9c8973',2.1,.72);
  /* curved concentric grout arcs; 270px divides 5400 exactly, preserving the wrap */
  let grout='';
  for(const yy of [FLOOR_TOP+48,FLOOR_TOP+76]){
    for(let x=0;x<FRONT_W;x+=270)grout+=quadD(x,yy,x+135,yy+10,x+270,yy);
  }
  o+=strokePath(grout,'#9c8973',1.8,.55);
  /* individually cut paving stones near the foreground */
  const pvA=[],pvB=[];
  for(let row=0;row<2;row++)for(let x=(row%2)*45;x<FRONT_W;x+=90){
    (row?pvB:pvA).push(roundRectD(x+5,FLOOR_TOP+32+row*37,72,24,8));
  }
  o+=pc(pvA.join(''),'#e8d5b8',{shadow:false,rimW:.7,inkW:.45});
  o+=pc(pvB.join(''),'#dec5a2',{shadow:false,rimW:.7,inkW:.45});
  return o;
}

/* 近景道具：比近景地面更靠前（z 高于前层角色），会挡住中层角色的脚与前层角色的腿。
   故意做得窄，只切一条缝，不整个吞掉一个角色。 */
function nearStripMarkup(){
  let o='';
  /* low stone bollards hugging the bottom edge */
  for(let x=270;x<FRONT_W;x+=900){
    o+=pc(ellipseD(x,538,28,6),'rgba(60,49,35,.16)',{shadow:false,rim:false,inkW:0});
    o+=pc(roundRectD(x-13,508,26,29,8),'#c9c3b8',{shadow:1,inkW:1.2});
    o+=pc(ellipseD(x,508,17,7),'#dfd4c2',{shadow:1,inkW:1.1});
  }
  /* flower planters */
  for(let x=675;x<FRONT_W;x+=1350){
    o+=pc(roundRectD(x-45,519,90,22,8),'#a86f45',{shadow:1,inkW:1.3});
    const fa=[],fb=[];
    for(let i=0;i<5;i++)(i%2?fa:fb).push(ellipseD(x-30+i*15,513-(i%2)*5,6,5));
    o+=pc(fa.join(''),'#ffe047',{shadow:false,rimW:.7,inkW:.45});
    o+=pc(fb.join(''),'#ff96b6',{shadow:false,rimW:.7,inkW:.45});
    o+=strokePath(lineD(x-34,520,x-38,509)+lineD(x,520,x,506)+lineD(x+34,520,x+38,509),'#4f9e4e',2.2);
  }
  /* 细高的近景花丛：升到中层角色的脚线以上，真正挡住中层的脚 */
  for(let x=1080;x<FRONT_W;x+=1800){
    o+=pc(ellipseD(x,536,44,8),'rgba(48,40,30,.16)',{shadow:false,rim:false,inkW:0});
    o+=pc(roundRectD(x-42,512,84,26,9),'#a86f45',{shadow:1,inkW:1.4});
    o+=pc(ellipseD(x,513,36,7),'#7d5232',{shadow:false,inkW:1});
    const stems=[];
    for(let i=0;i<7;i++){
      const bx=x-32+i*11,top=418+((i*29)%26),lean=(i%2?9:-9);
      stems.push(quadD(bx,514,bx+lean,470,bx+lean*1.7,top));
    }
    o+=strokePath(stems,'#4f9e4e',4.2);
    const pa=[],pb=[],pc2=[];
    for(let i=0;i<7;i++){
      const bx=x-32+i*11,top=418+((i*29)%26),lean=(i%2?9:-9);
      const cx=bx+lean*1.7,cy=top;
      const arr=i%3===0?pa:(i%3===1?pb:pc2);
      for(let k=0;k<5;k++)arr.push(ellipseD(cx+Math.cos(k*1.256)*8,cy+Math.sin(k*1.256)*8,5.4,4.4));
      arr.push(ellipseD(cx,cy,3.2,3.2));
    }
    o+=pc(pa.join(''),'#ff96b6',{shadow:false,rimW:.8,inkW:.5});
    o+=pc(pb.join(''),'#ffe047',{shadow:false,rimW:.8,inkW:.5});
    o+=pc(pc2.join(''),'#fff8eb',{shadow:false,rimW:.8,inkW:.5});
    /* a couple of broad leaves so it reads as a plant, not a lollipop */
    o+=pc(polyD([[x-14,500],[x-40,472],[x-6,486]]),'#5caf65',{shadow:1,inkW:1.1});
    o+=pc(polyD([[x+12,498],[x+42,474],[x+4,484]]),'#4f9e4e',{shadow:1,inkW:1.1});
  }
  return o;
}

/* ---------- document assembly ----------
   场景拆成四个独立的 <svg>，各自带 z-index 叠放，角色 DOM 夹在中间：
     1  后层布景（天空/远山/建筑树木草坪）
     6  后层角色
     8  中层布景（砖墙/台阶/长椅/路灯/走道）
     9  中层角色
    10  近景地面
    12  前层角色
    13  近景道具
   这样每个角色都真正"属于自己那一层"的显示层级，中层角色会被前层布景挡住。
   精灵与条带都只定义一次（在第一个 svg 的 <defs> 里），其余 svg 用 <use> 跨 svg 引用。 */
function buildDefs(){
  const defs=[];
  defs.push('<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">'
    +'<stop offset="0" stop-color="#48a6ee"/><stop offset=".55" stop-color="#84d0f9"/><stop offset="1" stop-color="#d8f2ff"/></linearGradient>');
  defs.push('<linearGradient id="plazaGrad" gradientUnits="userSpaceOnUse" x1="0" y1="415" x2="0" y2="544">'
    +'<stop offset="0" stop-color="#e8d5b8"/><stop offset=".55" stop-color="#dec5a2"/><stop offset="1" stop-color="#d4b892"/></linearGradient>');
  /* soft sun halo — a radial gradient stands in for the old shadowBlur glow (no filters) */
  defs.push('<radialGradient id="sunGlow">'
    +'<stop offset="0" stop-color="#ffe57a" stop-opacity=".5"/>'
    +'<stop offset=".45" stop-color="#ffe57a" stop-opacity=".3"/>'
    +'<stop offset="1" stop-color="#ffe57a" stop-opacity="0"/></radialGradient>');
  defs.push('<clipPath id="cpSky"><rect x="0" y="0" width="'+SKY_W+'" height="'+VIEW_H+'"/></clipPath>');
  defs.push('<clipPath id="cpFar"><rect x="0" y="0" width="'+FAR_W+'" height="'+VIEW_H+'"/></clipPath>');
  defs.push('<clipPath id="cpBack"><rect x="0" y="0" width="'+BACK_W+'" height="'+VIEW_H+'"/></clipPath>');
  defs.push('<clipPath id="cpMid"><rect x="0" y="0" width="'+MID_W+'" height="'+VIEW_H+'"/></clipPath>');
  defs.push('<clipPath id="cpFront"><rect x="0" y="0" width="'+FRONT_W+'" height="'+VIEW_H+'"/></clipPath>');
  for(let s=1;s<=4;s++)defs.push('<g id="pcSakura'+s+'">'+sakuraMarkup(s)+'</g>');
  defs.push('<g id="pcBench">'+benchMarkup()+'</g>');
  defs.push('<g id="pcLamp">'+lampMarkup()+'</g>');
  for(let s=0;s<3;s++)defs.push('<g id="pcBush'+s+'">'+bushMarkup(s)+'</g>');
  defs.push('<g id="pcCafe">'+cafeMarkup()+'</g>');
  defs.push('<g id="pcBakery">'+bakeryMarkup()+'</g>');
  defs.push('<g id="pcCottage">'+cottageMarkup()+'</g>');
  defs.push('<g id="pcDeck">'+deckMarkup()+'</g>');
  defs.push('<g id="pcCart">'+cartMarkup()+'</g>');
  defs.push('<g id="pcSign">'+signMarkup()+'</g>');
  defs.push('<g id="pcUmbrella">'+umbrellaMarkup(false)+'</g>');
  defs.push('<g id="pcUmbrellaBY">'+umbrellaMarkup(true)+'</g>');
  defs.push('<g id="pcTableSet">'+tableSetMarkup()+'</g>');
  defs.push('<g id="pcFruitStall">'+fruitStallMarkup()+'</g>');
  defs.push('<g id="pcPond">'+pondMarkup()+'</g>');
  defs.push('<g id="pcSandbox">'+sandboxMarkup()+'</g>');
  defs.push('<g id="pcPartyTable">'+partyTableMarkup()+'</g>');
  defs.push('<g id="pcEaselDesk">'+easelDeskMarkup()+'</g>');
  defs.push('<g id="pcGoal">'+goalMarkup()+'</g>');
  defs.push('<g id="pcBusStop">'+busStopMarkup()+'</g>');
  defs.push('<g id="pcBus">'+busMarkup()+'</g>');
  defs.push('<g id="pcBikeRack">'+bikeRackMarkup()+'</g>');
  for(let s=0;s<3;s++)defs.push('<g id="pcPicnic'+s+'">'+picnicMarkup(s)+'</g>');
  defs.push('<g id="pcPetal"><path d="'+PETAL_D+'" fill="#ffb5cc" stroke="'+INK+'" stroke-width=".6" stroke-linejoin="round"/></g>');
  defs.push('<g id="pcSkyStrip" clip-path="url(#cpSky)">'+skyStripMarkup()+'</g>');
  defs.push('<g id="pcFarStrip" clip-path="url(#cpFar)">'+farStripMarkup()+'</g>');
  defs.push('<g id="pcWorldBack" clip-path="url(#cpBack)">'+backStripMarkup()+'</g>');
  defs.push('<g id="pcWorldMid" clip-path="url(#cpMid)">'+midStripMarkup()+'</g>');
  defs.push('<g id="pcWorldFloor" clip-path="url(#cpFront)">'+floorStripMarkup()+'</g>');
  defs.push('<g id="pcWorldNear" clip-path="url(#cpFront)">'+nearStripMarkup()+'</g>');
  return '<defs>'+defs.join('')+'</defs>';
}
function nightSkySvg(){
  /* one SKY_W-period tile of night sky: gradient, twinkling stars, glowing moon.
     tiled twice inside gNight so the 360 wrap stays seamless; stars/moon clickable. */
  const pos=[[90,52,1],[210,108,.8],[330,40,1.2],[470,86,.9],[590,50,1],[700,120,.75],[960,44,1.1],[1080,96,.85],[180,160,.7],[420,140,.8],[620,168,.7],[1010,150,.75],[760,86,.9],[860,180,.65],[260,186,.65],[540,120,.7]];
  let tile='';
  /* big soft clickable night-sky area (the word "night") */
  tile+='<rect class="ntSkyHs" data-hs="night" x="0" y="0" width="1200" height="212" fill="rgba(0,0,0,0)" pointer-events="auto" style="cursor:pointer"/>';
  pos.forEach((p,i)=>{
    const clickable=(i%4===0);
    if(clickable){
      tile+='<g class="ntClick" data-hs="star" pointer-events="auto" style="cursor:pointer" transform="translate('+p[0]+' '+p[1]+')">'
        +'<circle r="26" fill="rgba(0,0,0,0)"/>'
        +'<circle r="13" fill="rgba(255,243,168,.3)"/>'
        +'<path class="ntStarS" transform="scale('+(p[2]*1.5)+')" d="M0 -9L2.5 -2.5L9 0L2.5 2.5L0 9L-2.5 2.5L-9 0L-2.5 -2.5Z" fill="#fff3a8" stroke="#fff8eb" stroke-width="1"/>'
        +'</g>';
    }else{
      tile+='<path class="ntStarS" transform="translate('+p[0]+' '+p[1]+') scale('+(p[2]*1.3)+')" d="M0 -8L2.2 -2.2L8 0L2.2 2.2L0 8L-2.2 2.2L-8 0L-2.2 -2.2Z" fill="#fff8d0"/>';
    }
  });
  /* glowing crescent moon, clickable */
  tile+='<g class="ntMoonS ntClick" data-hs="moon" transform="translate(868 62)" pointer-events="auto" style="cursor:pointer">'
    +'<circle r="47" fill="rgba(255,240,180,.28)"/>'
    +'<circle r="30" fill="rgba(255,240,180,.35)"/>'
    +'<circle r="22" fill="#fdf3c8" stroke="#fff8eb" stroke-width="2.5"/>'
    +'<circle cx="8" cy="-5" r="19" fill="#e8d9a0" opacity=".45"/>'
    +'</g>';
  let o='<defs><linearGradient id="ntSkyGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="330">'
    +'<stop offset="0" stop-color="#0a1430" stop-opacity=".97"/>'
    +'<stop offset=".55" stop-color="#16254e" stop-opacity=".93"/>'
    +'<stop offset=".85" stop-color="#22365e" stop-opacity=".88"/>'
    +'<stop offset="1" stop-color="#2a3f74" stop-opacity=".6"/>'
    +'</linearGradient></defs>';
  /* 夜幕矩形加宽到两边永远移出视口（shift 范围 -1200..0，视口 960），
     配合 90° smoothstep 透明度过渡带，转动时昼夜柔和渐变、没有硬竖边 */
  o+='<rect x="-4200" y="0" width="8400" height="330" fill="url(#ntSkyGrad)" pointer-events="none"/>';
  o+='<g class="ntTile">'+tile+'</g><g class="ntTile" transform="translate(1200 0)">'+tile+'</g>';
  return o;
}

function buildBackSvg(){
  return buildDefs()
    +'<rect x="0" y="0" width="'+VIEW_W+'" height="'+VIEW_H+'" fill="url(#skyGrad)"/>'
    +'<circle cx="830" cy="70" r="88" fill="url(#sunGlow)"/>'
    +'<circle cx="830" cy="70" r="43" fill="#fff3a8" stroke="'+RIM+'" stroke-width="3"/>'
    +'<g id="gSky" transform="translate(0,0)"><use href="#pcSkyStrip"/><use href="#pcSkyStrip" x="'+SKY_W+'"/></g>'
    +'<g id="gNight" opacity="0">'+nightSkySvg()+'</g>'
    +'<g id="gFar" transform="translate(0,0)"><use href="#pcFarStrip"/><use href="#pcFarStrip" x="'+FAR_W+'"/></g>'
     +'<g id="gBirds"></g>'
    +'<g id="gBack" transform="translate(0,0)"><use href="#pcWorldBack"/><use href="#pcWorldBack" x="'+BACK_W+'"/></g>';
}
function buildStripSvg(stripId,groupId,period,extra){
  return '<g id="'+groupId+'" transform="translate(0,0)"><use href="#'+stripId+'"/><use href="#'+stripId+'" x="'+period+'"/></g>'
    +(extra||'');
}

/* ---------- per-frame layer shift ----------
   The old canvas code drew each strip at screen x = L - camX()*factor + VIEW_W/2,
   i.e. the world point camX() lands exactly at the centre of the viewport — the same
   mapping worldXToScreenX() gives the characters. So the strip translate must be
   (VIEW_W/2 - camX()*factor) folded into (-period, 0]; the two copies at x=0 and
   x=period then always cover the 960-wide viewport and the 360° wrap stays seamless. */
function shiftFor(period,factor){
  return mod(VIEW_W/2-camX()*factor,period)-period;
}
function draw(){
  if(!mounted)return;
  gSky.setAttribute('transform','translate('+n(shiftFor(SKY_W,1/3))+',0)');
  gFar.setAttribute('transform','translate('+n(shiftFor(FAR_W,1/2))+',0)');
  gBack.setAttribute('transform','translate('+n(shiftFor(BACK_W,1))+',0)');
  gMid.setAttribute('transform','translate('+n(shiftFor(MID_W,1.2))+',0)');
  /* 近景地面与近景道具同周期同倍率，必须完全对齐 */
  const frontShift='translate('+n(shiftFor(FRONT_W,1.5))+',0)';
  gFloor.setAttribute('transform',frontShift);
  gNear.setAttribute('transform',frontShift);
  for(let i=0;i<birds.length;i++){
    const b=birds[i],refs=birdEls[i];
    if(!refs)continue;
    const flip=b.vx<0?-1:1,flap=Math.sin(b.flap)*29;
    refs.root.setAttribute('transform','translate('+n(b.x)+' '+n(b.y)+') scale('+nf(flip*b.s)+' '+nf(b.s)+')');
    refs.left.setAttribute('transform','rotate('+n(-17-flap)+')');
    refs.right.setAttribute('transform','rotate('+n(17+flap)+')');
  }
  for(let i=0;i<petals.length;i++){
    const p=petals[i],el=petalEls[i];
    if(!el)continue;
    el.setAttribute('transform','translate('+n(p.x)+' '+n(p.y)+') rotate('+n(p.r*57.2957795)+') scale('+nf(p.s)+') translate(-9 -7)');
    el.setAttribute('opacity',p.o.toFixed(3));
  }
  for(const a of actors)positionActor(a);
  updateNight();
}

function seedBirds(){
  birds=[];birdEls=[];
  if(!gBirds)return;
  gBirds.innerHTML='';
  const NS='http://www.w3.org/2000/svg';
  for(let i=0;i<6;i++){
    const dir=i%2?-1:1;
    const b={x:Math.random()*VIEW_W,baseY:52+i*19+Math.random()*18,y:80,vx:dir*(24+Math.random()*25),
      phase:Math.random()*Math.PI*2,flap:Math.random()*Math.PI*2,s:.62+Math.random()*.42};
    birds.push(b);
    const el=document.createElementNS(NS,'g');
    el.setAttribute('class','skyBird');
    el.innerHTML='<ellipse cx="1" cy="4" rx="15" ry="8" fill="rgba(38,26,20,.12)" transform="translate(3 5)"/>'
      +'<path class="wingL" d="M-2 -1Q-18 -22 -36 -8Q-19 -3 -3 6Z" fill="#8fd0ee" stroke="'+RIM+'" stroke-width="2"/>'
      +'<path class="wingR" d="M2 -1Q18 -22 36 -8Q19 -3 3 6Z" fill="#6db9df" stroke="'+RIM+'" stroke-width="2"/>'
      +'<path d="M-14 1L-27 -5L-22 6Z" fill="#5a8fb8" stroke="'+INK+'" stroke-width="1"/>'
      +'<ellipse cx="0" cy="0" rx="15" ry="8" fill="#fff8eb" stroke="'+INK+'" stroke-width="1.4"/>'
      +'<circle cx="12" cy="-4" r="6.5" fill="#fff8eb" stroke="'+INK+'" stroke-width="1.2"/>'
      +'<path d="M18 -4L27 -1L18 2Z" fill="#f0a13f" stroke="'+INK+'" stroke-width=".8"/>'
      +'<circle cx="14" cy="-5" r="1.2" fill="'+INK+'"/>';
    gBirds.appendChild(el);
    birdEls.push({root:el,left:el.querySelector('.wingL'),right:el.querySelector('.wingR')});
  }
}
function seedPetals(){
  petals=[];petalEls=[];
  for(let i=0;i<24;i++)petals.push({x:Math.random()*VIEW_W,y:Math.random()*VIEW_H,
    vx:12+Math.random()*20,vy:8+Math.random()*15,r:Math.random()*Math.PI*2,
    vr:(Math.random()-.5)*2,s:.55+Math.random()*.55,o:.88});
  gPetals.innerHTML='';
  for(let i=0;i<petals.length;i++){
    const el=document.createElementNS('http://www.w3.org/2000/svg','use');
    el.setAttribute('href','#pcPetal');
    el.setAttribute('opacity','.88');
    gPetals.appendChild(el);petalEls.push(el);
  }
}

/* ============================================================
   场景演员（scActor）：固定在全景里的互动物 —— 可开合门、秋千、麦克风架、
   红绿灯、启动按钮、土坑、树上栖息鸟、公交车、桌沿遮挡。
   它们是 scene 里的绝对定位 DOM，每帧随镜头平移（与角色同一套 worldXToScreenX），
   状态用 dataset.state 驱动，视觉全部内联 SVG / CSS，零外部资源。
   ============================================================ */
const actors=[];
let sceneRoot=null,viewportEl=null,nightOverlay=null,nightPan=null,nightAmbient=null;
let hotspotHandler=null;
const sceneOpts={dayNightSplit:false};

function addActor(spec){
  const el=document.createElement('div');
  el.className='scActor'+(spec.cls?' '+spec.cls:'');
  el.id='actor_'+spec.id;
  el.innerHTML=spec.html||'';
  el.style.width=spec.w+'px';el.style.height=spec.h+'px';
  el.style.zIndex=spec.z==null?5:spec.z;
  sceneRoot.appendChild(el);
  const a={id:spec.id,layer:spec.layer||'back',worldX:spec.worldX,ay:spec.ay,w:spec.w,h:spec.h,
    scaleK:spec.scaleK||1,el:el,hotspot:!!spec.hotspot,tick:spec.tick||null,homeX:spec.worldX};
  if(spec.state)el.dataset.state=spec.state;
  if(spec.onClick){
    el.style.pointerEvents='auto';
    el.addEventListener('click',e=>{e.stopPropagation();spec.onClick(a);});
  }
  actors.push(a);
  positionActor(a);
  return a;
}
function removeActor(a){
  const i=actors.indexOf(a);
  if(i>=0)actors.splice(i,1);
  if(a.el.parentNode)a.el.parentNode.removeChild(a.el);
}
function getActor(id){return actors.find(a=>a.id===id)||null;}
function setActorState(id,state){const a=getActor(id);if(a)a.el.dataset.state=state;}
function positionActor(a){
  const cfg=LAYER_CFG[a.layer]||LAYER_CFG.back;
  const sx=worldXToScreenX(a.worldX,a.layer);
  if(sx<-280||sx>VIEW_W+280){a.el.style.display='none';return;}
  a.el.style.display='';
  const s=cfg.scale*a.scaleK;
  a.el.style.left=n(sx-a.w/2)+'px';
  a.el.style.top=n(a.ay-a.h)+'px';
  a.el.style.transform='scale('+nf(s)+')';
}

/* ---------- 固定互动物的剪纸 SVG（world 像素坐标系） ---------- */
function doorHtml(){
  return '<div class="doorLeaf"><svg viewBox="0 0 58 102" width="58" height="102" style="width:100%;height:100%">'
    +'<path d="M2 102V24Q2 3 29 3Q56 3 56 24V102Z" fill="#2f6048" stroke="'+RIM+'" stroke-width="3.4" stroke-linejoin="round"/>'
    +'<path d="M2 102V24Q2 3 29 3Q56 3 56 24V102Z" fill="none" stroke="'+INK+'" stroke-width="2"/>'
    +'<path d="M8 96V27Q8 10 29 10Q50 10 50 27V96Z" fill="#3b6e52" stroke="'+INK+'" stroke-width="1.4"/>'
    +'<rect x="14" y="20" width="30" height="24" rx="5" fill="#a9d7d3" stroke="'+INK+'" stroke-width="1.5"/>'
    +'<rect x="14" y="56" width="30" height="30" rx="5" fill="#2a5240" stroke="'+INK+'" stroke-width="1.3"/>'
    +'<circle cx="47" cy="52" r="3.8" fill="#eac66f" stroke="'+INK+'" stroke-width="1.2"/>'
    +'</svg></div>';
}
function swingHtml(){
  return '<svg viewBox="0 0 130 150" width="130" height="150">'
    +'<path d="M14 148L46 10M116 148L84 10M46 10L84 10" fill="none" stroke="'+RIM+'" stroke-width="9" stroke-linecap="round"/>'
    +'<path d="M14 148L46 10M116 148L84 10M46 10L84 10" fill="none" stroke="#a5744c" stroke-width="5" stroke-linecap="round"/>'
    +'<g class="swingSeat">'
    +'<path d="M56 12L52 92M74 12L78 92" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/>'
    +'<rect x="44" y="90" width="42" height="9" rx="4" fill="#e3863e" stroke="'+INK+'" stroke-width="2"/>'
    +'</g></svg>';
}
function micHtml(){
  return '<svg viewBox="0 0 36 92" width="36" height="92">'
    +'<ellipse cx="18" cy="88" rx="14" ry="4" fill="#5a4a3a" stroke="'+INK+'" stroke-width="1.5"/>'
    +'<path d="M18 86L18 24" stroke="#3a3f4a" stroke-width="4" stroke-linecap="round"/>'
    +'<circle cx="18" cy="16" r="10" fill="#4a5560" stroke="'+RIM+'" stroke-width="2.5"/>'
    +'<circle cx="18" cy="16" r="10" fill="none" stroke="'+INK+'" stroke-width="1.6"/>'
    +'<path d="M11 13h14M11 17h14M13 9h10" stroke="#c9d4dc" stroke-width="1.2" fill="none"/>'
    +'</svg>';
}
function trafficLightHtml(){
  return '<svg viewBox="0 0 34 96" width="34" height="96">'
    +'<path d="M17 96L17 40" stroke="#3a3f4a" stroke-width="5" stroke-linecap="round"/>'
    +'<rect x="6" y="2" width="22" height="42" rx="7" fill="#2f3844" stroke="'+RIM+'" stroke-width="2.5"/>'
    +'<rect x="6" y="2" width="22" height="42" rx="7" fill="none" stroke="'+INK+'" stroke-width="1.6"/>'
    +'<circle class="tlR" cx="17" cy="12" r="5.5" fill="#e2453c"/>'
    +'<circle class="tlY" cx="17" cy="23" r="5.5" fill="#7a6a3a"/>'
    +'<circle class="tlG" cx="17" cy="34" r="5.5" fill="#3a6a4a"/>'
    +'</svg>';
}
function startButtonHtml(){
  return '<svg viewBox="0 0 40 50" width="40" height="50">'
    +'<path d="M20 50L20 22" stroke="#5a4a3a" stroke-width="5" stroke-linecap="round"/>'
    +'<rect x="6" y="4" width="28" height="20" rx="6" fill="#f0d9a8" stroke="'+INK+'" stroke-width="2"/>'
    +'<circle cx="20" cy="14" r="7" fill="#e2453c" stroke="'+RIM+'" stroke-width="2.5"/>'
    +'<circle cx="20" cy="14" r="7" fill="none" stroke="'+INK+'" stroke-width="1.4"/>'
    +'</svg>';
}
function soilHtml(){
  return '<svg viewBox="0 0 96 34" width="96" height="34">'
    +'<ellipse cx="48" cy="26" rx="44" ry="7" fill="rgba(48,40,30,.18)"/>'
    +'<path d="M8 27Q14 10 34 12Q44 2 58 9Q80 6 88 27Z" fill="#7d5232" stroke="'+RIM+'" stroke-width="3" stroke-linejoin="round"/>'
    +'<path d="M8 27Q14 10 34 12Q44 2 58 9Q80 6 88 27Z" fill="none" stroke="'+INK+'" stroke-width="1.8"/>'
    +'<path d="M24 20q6-4 12 0M48 15q6-4 12 0M60 22q5-3 10 0" fill="none" stroke="#5f3724" stroke-width="2" stroke-linecap="round"/>'
    +'</svg>';
}
/* 树上栖息鸟：复用天空飞鸟的蓝白剪纸配色。perch 收翅 / look 转头 / sing 张嘴冒音符 */
function perchBirdHtml(){
  return '<div class="pbBody"><svg viewBox="0 0 64 54" width="64" height="54">'
    +'<path class="pbNotes" d="M50 6q3-5 6-1M56 2v8" fill="none" stroke="none"/>'
    +'<path d="M10 52q10 4 20 0" fill="none" stroke="#8a5a3b" stroke-width="4" stroke-linecap="round"/>'
    +'<path d="M20 46l-2 6M28 46l2 6" stroke="#f0a13f" stroke-width="2.5" stroke-linecap="round"/>'
    +'<ellipse cx="24" cy="36" rx="16" ry="11" fill="#fff8eb" stroke="'+INK+'" stroke-width="1.8"/>'
    +'<path d="M12 32Q4 36 8 44Q14 42 16 36Z" fill="#8fd0ee" stroke="'+INK+'" stroke-width="1.4"/>'
    +'<path d="M24 28q10 2 12 10q-8 4-16-2Z" fill="#6db9df" stroke="'+INK+'" stroke-width="1.4"/>'
    +'<g class="pbHead">'
    +'<circle cx="38" cy="22" r="10" fill="#fff8eb" stroke="'+INK+'" stroke-width="1.8"/>'
    +'<path d="M46 20l9 3-9 3z" fill="#f0a13f" stroke="'+INK+'" stroke-width="1"/>'
    +'<circle cx="40" cy="20" r="1.8" fill="'+INK+'"/>'
    +'<path class="pbBeakOpen" d="M46 23l8 5-9 1z" fill="#f0a13f" stroke="'+INK+'" stroke-width=".8"/>'
    +'</g></svg>'
    +'<span class="note n1">♪</span><span class="note n2">♫</span><span class="note n3">♪</span></div>';
}
function tableCoverHtml(){
  return '<svg viewBox="0 0 150 112" width="110" height="82" style="width:100%;height:100%">'
    +'<ellipse cx="75" cy="62" rx="48" ry="13" fill="#2f6651" stroke="'+RIM+'" stroke-width="3"/>'
    +'<ellipse cx="75" cy="62" rx="48" ry="13" fill="none" stroke="'+INK+'" stroke-width="1.8"/>'
    +'<ellipse cx="75" cy="58" rx="45" ry="10" fill="#3f8067" stroke="'+INK+'" stroke-width="1.2"/>'
    +'</svg>';
}
function busHtml(){
  return '<svg viewBox="0 0 360 180" width="215" height="108" style="width:100%;height:100%"><use href="#pcBus"/></svg>';
}

/* ---------- 公交驶离 / 绕回 ---------- */
let busDrive=null;
function driveBus(){
  if(busDrive)return;
  const bus=getActor('bus');
  if(!bus)return;
  busDrive={dist:0};
  setActorState('trafficLight','green');
}
function tickBus(dt){
  if(!busDrive)return;
  const bus=getActor('bus');
  if(!bus){busDrive=null;return;}
  busDrive.dist+=520*dt;
  bus.worldX=(bus.homeX+busDrive.dist)%PAN_W;
  if(busDrive.dist>=PAN_W){
    bus.worldX=bus.homeX;
    busDrive=null;
    setActorState('trafficLight','red');
  }
}

/* ---------- 固定演员一次性落位 ---------- */
function seedActors(){
  if(getActor('bus'))return;
  addActor({id:'bus',worldX:3452,ay:332,w:215,h:108,z:5,html:busHtml()});
  /* 咖啡馆大门：可开可合，盖在画好的门洞上；点击也能开合 */
  addActor({id:'door',worldX:369,ay:359,w:70,h:122,z:5,state:'closed',scaleK:1.74,html:doorHtml(),
    onClick:function(){toggleDoor();if(hotspotHandler)hotspotHandler('door',getActor('door'));}});
  /* 固定秋千：框不动，座板/绳子轻轻摆 */
  addActor({id:'swing',worldX:2275,ay:372,w:130,h:150,z:5,scaleK:1.25,html:swingHtml()});
  /* 派对桌固定麦克风架 */
  addActor({id:'partyMic',worldX:2282,ay:372,w:36,h:92,z:7,html:micHtml()});
  /* 公交站固定红绿灯 + 启动按钮 */
  addActor({id:'trafficLight',worldX:3312,ay:378,w:34,h:96,z:4,state:'red',html:trafficLightHtml()});
  addActor({id:'startButton',worldX:3380,ay:376,w:40,h:50,z:7,html:startButtonHtml(),
    onClick:function(){driveBus();if(hotspotHandler)hotspotHandler('start',getActor('startButton'));}});
  /* 草地土坑：dig 的舞台，绝不在广场/家里/沙坑 */
  addActor({id:'soilPatch',worldX:1010,ay:372,w:96,h:34,z:5,html:soilHtml()});
  /* 树上栖息鸟：look / listen 的互动对象 */
  addActor({id:'perchBird',worldX:162,ay:256,w:64,h:54,z:7,state:'perch',html:perchBirdHtml()});
  /* 树下两组咖啡桌的桌沿遮挡：压住对坐角色的腿 */
  addActor({id:'tableCover1',worldX:879,ay:346,w:110,h:82,z:7,scaleK:1.786,html:tableCoverHtml()});
  addActor({id:'tableCover2',worldX:187,ay:349,w:110,h:82,z:7,scaleK:1.786,html:tableCoverHtml()});
}
function toggleDoor(){
  const d=getActor('door');
  if(!d)return;
  setActorState('door',d.el.dataset.state==='open'?'closed':'open');
}

/* ---------- 场景热点：透明可点击层，随全景/卧室变焦同步 ---------- */
function addHotspot(spec){
  const layer=spec.layer||'back';
  const baseScale=(LAYER_CFG[layer]||LAYER_CFG.back).scale;
  const a=addActor({id:'hs_'+spec.id,layer:layer,worldX:spec.worldX,ay:spec.ay,
    w:spec.w,h:spec.h,z:spec.z==null?14:spec.z,scaleK:spec.scaleK||(1/baseScale),
    cls:'hotspot',hotspot:true,html:'<div class="hsRing"></div>'});
  a.el.dataset.hs=spec.id;
  a.el.style.pointerEvents='auto';
  a.hsWord=spec.word;a.hsZh=spec.zh;
  a.el.addEventListener('click',e=>{
    e.stopPropagation();
    if(hotspotHandler)hotspotHandler(spec.id,a);
  });
  return a;
}
function clearHotspots(){
  actors.filter(a=>a.hotspot).slice().forEach(removeActor);
}
function setHotspotHandler(fn){hotspotHandler=fn;}
function highlightHotspot(id,on){
  const a=getActor('hs_'+id);
  if(a)a.el.classList.toggle('hsHi',!!on);
}
function hotspotActors(){return actors.filter(a=>a.hotspot);}

/* ---------- 半昼半夜夜景 overlay（Level 3） ----------
   两层：z2 的夜空层（渐变/月亮/星星/热点，pointer 只开给热点），
   z14 的环境色罩（全景变暗变蓝）。透明度随镜头 yaw 平滑 crossfade。 */
function nightAmount(){
  if(!sceneOpts.dayNightSplit)return 0;
  const d=Math.abs(((yaw-37+540)%360)-180);
  if(d>=160)return 0;
  if(d<=70)return 1;
  const t=(d-70)/90;
  return 1-(t*t*(3-2*t));
}
function buildNightOverlay(){
  nightAmbient=document.createElement('div');
  nightAmbient.id='nightAmbient';
  const vp=sceneRoot||viewportEl;
  vp.appendChild(nightAmbient);
  if(!sceneOpts.dayNightSplit)nightAmbient.style.display='none';
}
function setSceneOptions(opts){
  Object.assign(sceneOpts,opts||{});
  if(nightAmbient)nightAmbient.style.display=sceneOpts.dayNightSplit?'':'none';
}
function updateNight(){
  const na=sceneOpts.dayNightSplit?nightAmount():0;
  if(gNight){
    gNight.setAttribute('opacity',na.toFixed(3));
    gNight.style.visibility=na<.02?'hidden':'visible';
    gNight.setAttribute('transform','translate('+n(shiftFor(SKY_W,1/3))+',0)');
  }
  if(glowEls&&glowEls.length)glowEls.forEach(el=>{el.setAttribute('opacity',(na*.95).toFixed(3));});
  if(nightAmbient){
    nightAmbient.style.display=sceneOpts.dayNightSplit?'':'none';
    /* 很轻的一层冷色环境光，保住夜晚氛围但房子/角色都清晰 */
    nightAmbient.style.opacity=(na*.15).toFixed(3);
    nightAmbient.style.visibility=na<.02?'hidden':'visible';
  }
  if(gBirds)gBirds.style.opacity=(1-na*.96).toFixed(3);
}

/* ---------- 卧室变焦运镜 ----------
   点房子 → 镜头先 pan 到咖啡馆，再整体 translate+scale 推近二楼卧室；
   所有角色/热点都是 scene 的子节点，跟随同一个 transform，点击依然准确。 */
let zoomed=false;
function isZoomed(){return zoomed;}
function zoomToBedroom(){
  if(zoomed)return;
  panToWorldX(368,'back');
  setTimeout(()=>{
    if(zoomed)return;
    zoomed=true;
    const Z=2.6,px=480,py=150;
    sceneRoot.style.transform='translate('+n(480-px*Z)+'px, '+n(272-py*Z)+'px) scale('+Z+')';
    sceneRoot.classList.add('zoomedIn');
  },1150);
}
function zoomReset(){
  if(!zoomed)return;
  zoomed=false;
  sceneRoot.style.transform='';
  sceneRoot.classList.remove('zoomedIn');
}

/* ---------- public state ---------- */
function tick(nowMs){
  if(!mounted)return;
  nowMs=nowMs||performance.now();
  const dt=Math.min(.05,(nowMs-(lastTick||nowMs))/1000);lastTick=nowMs;
  if(panAnim){
    const t=clamp((nowMs-panAnim.start)/panAnim.dur,0,1),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    yaw=normYaw(panAnim.from+panAnim.delta*e);
    if(t>=1)panAnim=null;
  }
  for(const p of petals){
    p.x+=(p.vx+Math.sin(nowMs*.001+p.r)*8)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
    if(p.x>VIEW_W+25){p.x=-25;p.y=30+Math.random()*300;}
    if(p.y>VIEW_H+20){p.y=-20;p.x=Math.random()*VIEW_W;}
  }
  const nightNow=sceneOpts.dayNightSplit?nightAmount():0;
  for(const b of birds){
    if(nightNow<.55)b.x+=b.vx*dt;
    b.flap+=(6.5+Math.abs(b.vx)*.045)*dt;
    b.y=b.baseY+Math.sin(nowMs*.0016+b.phase)*11;
    if(b.vx>0&&b.x>VIEW_W+45){b.x=-45;b.baseY=48+Math.random()*130;}
    if(b.vx<0&&b.x<-45){b.x=VIEW_W+45;b.baseY=48+Math.random()*130;}
  }
  tickBus(dt);
  draw();
}
function worldXToScreenX(wx,layer){
  const W=LAYER_W[layer||'back']||PAN_W,cx=yaw/360*W;
  let dx=wx-cx;dx=((dx+W*1.5)%W)-W*.5;
  return VIEW_W*.5+dx;
}
function panToWorldX(wx,layer){
  const W=LAYER_W[layer||'back']||PAN_W;
  const targetYaw=wx/W*360;
  const delta=((targetYaw-yaw+540)%360)-180;
  panAnim={from:yaw,delta:delta,start:performance.now(),dur:850+Math.min(700,Math.abs(delta)*5)};
}
function sectorLabel(){
  const x=camX();
  if(x<950)return '暖阳小屋与集市';
  if(x<1880)return '樱花池塘与沙坑';
  if(x<2780)return '派对草坪与球场';
  return '面包屋与公交站';
}
function mount(sceneEl){
  if(mounted)return svg;
  const NS='http://www.w3.org/2000/svg';
  function mk(id,inner){
    const el=document.createElementNS(NS,'svg');
    el.setAttribute('id',id);
    el.setAttribute('viewBox','0 0 '+VIEW_W+' '+VIEW_H);
    el.setAttribute('width',String(VIEW_W));
    el.setAttribute('height',String(VIEW_H));
    el.setAttribute('preserveAspectRatio','none');
    el.setAttribute('aria-hidden','true');
    el.innerHTML=inner;
    sceneEl.appendChild(el);
    return el;
  }
  svg=mk('plazaSvgBack',buildBackSvg());
  const svgMid=mk('plazaSvgMid',buildStripSvg('pcWorldMid','gMid',MID_W));
  const svgFloor=mk('plazaSvgFloor',buildStripSvg('pcWorldFloor','gFloor',FRONT_W));
  const svgNear=mk('plazaSvgNear',buildStripSvg('pcWorldNear','gNear',FRONT_W,'<g id="gPetals"></g>'));
  gSky=svg.querySelector('#gSky');
  gNight=svg.querySelector('#gNight');
  svg.querySelectorAll('#gNight [data-hs]').forEach(elm=>{
    elm.addEventListener('click',e=>{
      e.stopPropagation();
      if(hotspotHandler&&elm.dataset.hs)hotspotHandler(elm.dataset.hs,{el:elm,skyHs:true,hsWord:elm.dataset.hs});
    });
  });
  glowEls=svg.querySelectorAll('.nightGlow');
  gFar=svg.querySelector('#gFar');
  gBack=svg.querySelector('#gBack');
  gBirds=svg.querySelector('#gBirds');
  gMid=svgMid.querySelector('#gMid');
  gFloor=svgFloor.querySelector('#gFloor');
  gNear=svgNear.querySelector('#gNear');
  gPetals=svgNear.querySelector('#gPetals');
  sceneRoot=sceneEl;
  viewportEl=sceneEl.parentNode||sceneEl;
  seedPetals();seedBirds();
  seedActors();
  buildNightOverlay();
  mounted=true;draw();
  return svg;
}
window.PlazaScene={
  PAN_W:PAN_W,VIEW_W:VIEW_W,VIEW_H:VIEW_H,FLOOR_TOP:FLOOR_TOP,
  LAYER_W:LAYER_W,LAYER_CFG:LAYER_CFG,LANDMARKS:LANDMARKS,
  /* 四个叠放层的 svg，按 z 顺序；角色 DOM 夹在它们之间 */
  get svgs(){return svg?[svg,svg.parentNode.querySelector('#plazaSvgMid'),svg.parentNode.querySelector('#plazaSvgFloor'),svg.parentNode.querySelector('#plazaSvgNear')]:[];},
  mount:mount,
  setYaw:function(deg){yaw=normYaw(deg);panAnim=null;draw();},
  getYaw:function(){return normYaw(yaw);},
  rotateBy:function(deltaDeg){panAnim=null;yaw=normYaw(yaw+deltaDeg);},
  panToWorldX:panToWorldX,
  worldXToScreenX:worldXToScreenX,
  sectorLabel:sectorLabel,
  tick:tick,
  /* 场景演员 / 热点 / 夜景 / 卧室变焦 API（I-Spy 专用，shared 零改动） */
  setSceneOptions:setSceneOptions,
  addHotspot:addHotspot,
  clearHotspots:clearHotspots,
  setHotspotHandler:setHotspotHandler,
  highlightHotspot:highlightHotspot,
  hotspotActors:hotspotActors,
  getActor:getActor,
  setActorState:setActorState,
  toggleDoor:toggleDoor,
  driveBus:driveBus,
  zoomToBedroom:zoomToBedroom,
  zoomReset:zoomReset,
  isZoomed:isZoomed
};
})();
