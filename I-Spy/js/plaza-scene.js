/* 360° Town Square & Houses — self-contained paper-cutout canvas scene.
   No external assets or network dependencies. */
(function(){
'use strict';
const PAN_W=3600,VIEW_W=1200,VIEW_H=506,SKY_W=1200,FAR_W=1800;
const INK='#3b2b25',RIM='#fff8eb';
let canvas=null,ctx=null,mounted=false,yaw=60,panAnim=null;
let skyClouds=null,farLayer=null,backLayer=null,frontLayer=null,grain=null,grainPattern=null,petalSprite=null;
let petals=[],lastTick=0;

function mod(n,m){return((n%m)+m)%m;}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function camX(){return yaw/360*PAN_W;}
function normYaw(v){return mod(v,360);}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function roundRectPath(g,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
  g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);
  g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
function ellipsePath(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
function polyPath(g,pts){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();}
function archPath(g,x,y,w,h){
  const r=w/2;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h);g.closePath();
}
function paper(g,pathFn,fill,opt){
  opt=opt||{};
  g.save();
  g.shadowColor=opt.shadow===false?'rgba(0,0,0,0)':'rgba(38,26,20,.22)';
  g.shadowBlur=opt.blur==null?5:opt.blur;g.shadowOffsetX=opt.ox==null?3:opt.ox;g.shadowOffsetY=opt.oy==null?5:opt.oy;
  pathFn(g);g.fillStyle=fill;g.fill();
  g.shadowColor='rgba(0,0,0,0)';
  if(opt.rim!==false){pathFn(g);g.lineWidth=opt.rimW||3.4;g.strokeStyle=opt.rimColor||RIM;g.stroke();}
  pathFn(g);g.lineWidth=opt.inkW||2.1;g.strokeStyle=opt.ink||INK;g.stroke();
  g.restore();
}
function line(g,x1,y1,x2,y2,color,w){
  g.save();g.strokeStyle=color;g.lineWidth=w||2;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.restore();
}
function buildGrain(){
  grain=makeCanvas(64,64);const g=grain.getContext('2d');
  g.clearRect(0,0,64,64);
  for(let i=0;i<260;i++){
    const a=.025+Math.random()*.045;
    g.fillStyle=Math.random()<.55?`rgba(83,57,37,${a})`:`rgba(255,255,240,${a*.9})`;
    const x=Math.random()*64,y=Math.random()*64;
    if(Math.random()<.72)g.fillRect(x,y,.8+Math.random()*1.7,.55+Math.random()*1.2);
    else{g.save();g.translate(x,y);g.rotate(Math.random()*Math.PI);g.fillRect(-2,-.35,4+Math.random()*5,.7);g.restore();}
  }
}
function grainize(c,alpha){
  const g=c.getContext('2d');g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=alpha==null?.055:alpha;
  g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,c.width,c.height);g.restore();
}
function sprite(w,h,draw,scale){
  scale=scale||2;const c=makeCanvas(Math.ceil(w*scale),Math.ceil(h*scale));const g=c.getContext('2d');
  g.scale(scale,scale);draw(g,w,h);grainize(c,.06);c._w=w;c._h=h;return c;
}
function drawSprite(g,sp,x,y,w,h){g.drawImage(sp,x,y,w==null?sp._w:w,h==null?sp._h:h);}
function scallopCloud(g,x,y,s){
  const blobs=[[0,0,58,30],[38,-18,48,36],[86,-6,52,32],[126,3,38,24],[30,14,76,25]];
  blobs.forEach((b,i)=>paper(g,gg=>ellipsePath(gg,x+b[0]*s,y+b[1]*s,b[2]*s,b[3]*s),i%2?'#ffffff':'#fff8ef',{ink:'rgba(88,111,130,.32)',rimW:2.4,inkW:1.2,blur:4,oy:3}));
}
function makeSakura(seed){
  return sprite(250,310,(g)=>{
    paper(g,gg=>ellipsePath(gg,126,292,70,13),'rgba(55,69,39,.18)',{shadow:false,rim:false,inkW:0});
    const trunk='M113 292 C119 258 118 224 115 190 C112 161 116 132 124 105 L143 105 C137 138 139 168 143 199 C147 232 145 263 153 292 Z';
    paper(g,gg=>{gg.beginPath();gg.moveTo(113,292);gg.bezierCurveTo(119,258,118,224,115,190);gg.bezierCurveTo(112,161,116,132,124,105);gg.lineTo(143,105);gg.bezierCurveTo(137,138,139,168,143,199);gg.bezierCurveTo(147,232,145,263,153,292);gg.closePath();},'#8a583b',{inkW:2.4});
    paper(g,gg=>{gg.beginPath();gg.moveTo(127,176);gg.quadraticCurveTo(94,151,72,121);gg.lineTo(82,112);gg.quadraticCurveTo(107,139,133,157);gg.closePath();},'#6e432b',{inkW:1.8,blur:3});
    paper(g,gg=>{gg.beginPath();gg.moveTo(136,162);gg.quadraticCurveTo(166,141,188,112);gg.lineTo(198,121);gg.quadraticCurveTo(172,151,141,177);gg.closePath();},'#7a4b31',{inkW:1.8,blur:3});
    const scallopPath=(gg,cx,cy,rx,ry,phase)=>{
      const pts=[],N=28;
      for(let i=0;i<N;i++){
        const a=i/N*Math.PI*2-Math.PI/2;
        const rr=1+.105*Math.sin(a*5+phase)+.055*Math.sin(a*9+phase*1.7);
        pts.push([cx+Math.cos(a)*rx*rr,cy+Math.sin(a)*ry*rr]);
      }
      const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
      gg.beginPath();
      let m=mid(pts[N-1],pts[0]);gg.moveTo(m[0],m[1]);
      for(let i=0;i<N;i++){
        const p=pts[i],n=pts[(i+1)%N],q=mid(p,n);
        gg.quadraticCurveTo(p[0],p[1],q[0],q[1]);
      }
      gg.closePath();
    };
    /* Three cohesive scalloped cutout layers: one silhouette, one nested middle layer,
       one sunlit crown highlight — no balloon-like internal ellipses. */
    paper(g,gg=>scallopPath(gg,126,104,108,79,seed*.7),'#ff9ab8',{inkW:2.2,rimW:3.5,blur:6});
    paper(g,gg=>scallopPath(gg,116,119,82,58,seed*.9+1.4),'#ffc2d6',{ink:'#d97c9b',inkW:1.15,rimColor:'#fff0f5',rimW:2.2,blur:3,ox:2,oy:3});
    paper(g,gg=>scallopPath(gg,103,74,57,34,seed*1.1+2.2),'#ffe4ee',{ink:'#e9a8bd',inkW:.9,rimColor:'#fff0f5',rimW:1.8,blur:2,ox:1,oy:2});
    for(let i=0;i<26;i++){
      const ang=(i*2.399+seed)%6.283,r=20+(i%7)*9;
      const x=126+Math.cos(ang)*r*1.15,y=102+Math.sin(ang)*r*.64;
      paper(g,gg=>ellipsePath(gg,x,y,3.7,2.35),i%3?'#fff0f5':'#ffd0df',{shadow:false,rimW:.7,inkW:.28,ink:'#e9a8bd'});
    }
  });
}
function makeBench(){
  return sprite(220,112,(g)=>{
    paper(g,gg=>ellipsePath(gg,110,101,85,10),'rgba(45,50,35,.18)',{shadow:false,rim:false,inkW:0});
    g.fillStyle='#26463a';
    [[45,63],[165,63]].forEach(p=>{
      paper(g,gg=>{gg.beginPath();gg.moveTo(p[0],p[1]);gg.lineTo(p[0]+13,p[1]);gg.lineTo(p[0]+7,101);gg.lineTo(p[0]-5,101);gg.closePath();},'#26463a',{inkW:1.8,blur:3});
    });
    for(let i=0;i<4;i++)paper(g,gg=>roundRectPath(gg,27,16+i*15,166,10,5),i%2?'#e3863e':'#c96e2c',{inkW:1.7,blur:3,oy:3});
    paper(g,gg=>roundRectPath(gg,31,72,158,10,5),'#e3863e',{inkW:1.7,blur:3,oy:3});
  });
}
function makeLamp(){
  return sprite(82,204,(g)=>{
    paper(g,gg=>ellipsePath(gg,42,193,28,7),'rgba(42,45,34,.2)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,36,70,11,119,5),'#26463a',{inkW:1.9,blur:3});
    paper(g,gg=>{gg.beginPath();gg.moveTo(22,72);gg.lineTo(60,72);gg.lineTo(54,30);gg.lineTo(28,30);gg.closePath();},'#26463a',{inkW:2,blur:3});
    paper(g,gg=>{gg.beginPath();gg.moveTo(29,66);gg.lineTo(53,66);gg.lineTo(49,38);gg.lineTo(33,38);gg.closePath();},'#ffeaa4',{inkW:1.4,rimColor:'#fffbd0',shadow:false});
    paper(g,gg=>ellipsePath(gg,41,26,17,9),'#26463a',{inkW:1.8,blur:2});
    paper(g,gg=>ellipsePath(gg,41,17,8,8),'#26463a',{inkW:1.5,blur:2});
  });
}
function makeBush(seed){
  return sprite(180,82,(g)=>{
    const cols=['#3c7d3b','#529c44','#2f6e34'];
    const blobs=[[35,52,35,28],[73,40,42,34],[118,48,44,32],[150,56,29,23],[91,60,58,25]];
    blobs.forEach((b,i)=>paper(g,gg=>ellipsePath(gg,b[0],b[1],b[2],b[3]),cols[(i+seed)%3],{inkW:1.7,rimW:2.5,blur:4,oy:3}));
    for(let i=0;i<11;i++){
      const x=22+((i*31+seed*13)%134),y=28+((i*17+seed*7)%38);
      const col=i%2?'#ffffff':'#ffe047';
      for(let k=0;k<5;k++)paper(g,gg=>ellipsePath(gg,x+Math.cos(k*1.256)*4,y+Math.sin(k*1.256)*4,3.4,2.3),col,{shadow:false,rimW:.8,inkW:.45});
      paper(g,gg=>ellipsePath(gg,x,y,2.2,2.2),'#f4a83d',{shadow:false,rimW:.5,inkW:.4});
    }
  });
}
function makeUmbrella(blueYellow){
  return sprite(190,170,(g)=>{
    line(g,96,58,96,158,'#7a5136',6);
    paper(g,gg=>ellipsePath(gg,96,160,28,7),'rgba(52,52,34,.2)',{shadow:false,rim:false,inkW:0});
    const cols=blueYellow?['#3976c8','#f8fafc','#ffd84d','#f8fafc','#3976c8']:['#3976c8','#f8fafc','#3976c8','#f8fafc','#3976c8'];
    for(let i=0;i<5;i++){
      const x0=17+i*31.5;
      paper(g,gg=>{gg.beginPath();gg.moveTo(95,15);gg.quadraticCurveTo(x0+15,23,x0,68);gg.quadraticCurveTo(x0+15,59,x0+31,68);gg.quadraticCurveTo(x0+19,30,95,15);gg.closePath();},cols[i],{inkW:1.7,blur:4});
    }
    paper(g,gg=>ellipsePath(gg,95,13,7,7),'#f7d774',{inkW:1.4,blur:2});
  });
}
function makeTableSet(){
  return sprite(150,112,(g)=>{
    paper(g,gg=>ellipsePath(gg,75,103,57,8),'rgba(45,43,32,.16)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,68,49,13,45,5),'#6c4b33',{inkW:1.6,blur:2});
    paper(g,gg=>ellipsePath(gg,75,45,48,13),'#2f6651',{inkW:2,blur:4});
    paper(g,gg=>ellipsePath(gg,75,41,45,10),'#3f8067',{inkW:1.2,shadow:false});
    [[32,72],[116,72]].forEach(p=>{
      paper(g,gg=>roundRectPath(gg,p[0]-12,p[1]+9,24,22,8),'#a8784b',{inkW:1.5,blur:2});
      paper(g,gg=>ellipsePath(gg,p[0],p[1]+10,18,8),'#d7a260',{inkW:1.5,blur:2});
    });
  });
}
function makeCafe(){
  return sprite(560,375,(g)=>{
    paper(g,gg=>ellipsePath(gg,287,354,220,18),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,93,76,370,266,8),'#9ec4b6',{inkW:2.5,blur:7});
    paper(g,gg=>roundRectPath(gg,93,76,370,266,8),'rgba(134,176,161,.34)',{shadow:false,rim:false,inkW:0});
    for(const x of [91,442])for(let y=91;y<330;y+=42)paper(g,gg=>roundRectPath(gg,x,y,23,28,3),'#ece6da',{inkW:1.4,blur:2});
    paper(g,gg=>roundRectPath(gg,82,184,395,20,4),'#ece6da',{inkW:1.7,blur:3});
    paper(g,gg=>{gg.beginPath();gg.moveTo(66,82);gg.lineTo(487,82);gg.lineTo(454,39);gg.lineTo(99,39);gg.closePath();},'#c86447',{inkW:2.3,blur:5});
    for(let x=105;x<445;x+=34)line(g,x,45,x+17,78,'#9c4936',3);
    paper(g,gg=>roundRectPath(gg,67,77,420,15,6),'#a84f39',{inkW:1.8,blur:3});
    // ground-floor arched green door with transom
    paper(g,gg=>archPath(gg,127,223,78,112),'#3b6e52',{inkW:2.1,blur:4});
    paper(g,gg=>archPath(gg,140,232,52,29),'#a9d7d3',{inkW:1.2,shadow:false});
    line(g,166,224,166,333,'#214633',2);
    paper(g,gg=>ellipsePath(gg,190,291,4.5,4.5),'#eac66f',{shadow:false,rimW:1,inkW:.8});
    paper(g,gg=>roundRectPath(gg,116,334,100,12,5),'#dfd4c2',{inkW:1.3,blur:2});
    // service counter window and striped scalloped awning
    paper(g,gg=>roundRectPath(gg,242,229,174,87,8),'#5b4335',{inkW:2,blur:4});
    paper(g,gg=>roundRectPath(gg,251,238,156,58,4),'#f3d7a6',{inkW:1.2,shadow:false});
    paper(g,gg=>roundRectPath(gg,251,286,156,13,4),'#8a583b',{inkW:1.2,shadow:false});
    paper(g,gg=>roundRectPath(gg,282,256,32,27,4),'#38424a',{inkW:1,shadow:false});
    paper(g,gg=>ellipsePath(gg,350,270,9,5),'#fff8eb',{shadow:false,rimW:.8,inkW:.6});
    paper(g,gg=>ellipsePath(gg,374,270,9,5),'#fff8eb',{shadow:false,rimW:.8,inkW:.6});
    for(let i=0;i<7;i++){
      const x=227+i*28;
      paper(g,gg=>{gg.beginPath();gg.moveTo(x,202);gg.lineTo(x+28,202);gg.lineTo(x+28,233);gg.quadraticCurveTo(x+14,244,x,233);gg.closePath();},i%2?'#f8fafc':'#3976c8',{inkW:1.4,blur:3});
    }
    // upper windows, curtain and balcony
    for(const x of [142,298]){
      paper(g,gg=>roundRectPath(gg,x,111,84,69,6),'#eaf8fb',{inkW:1.8,blur:3});
      line(g,x+42,113,x+42,178,'#6e918b',2);line(g,x+4,145,x+80,145,'#6e918b',2);
      paper(g,gg=>roundRectPath(gg,x+7,116,22,60,4),'#ffd9e5',{shadow:false,rimW:1,inkW:.8});
      paper(g,gg=>roundRectPath(gg,x+55,116,22,60,4),'#ffd9e5',{shadow:false,rimW:1,inkW:.8});
    }
    paper(g,gg=>roundRectPath(gg,121,171,270,13,5),'#ece6da',{inkW:1.5,blur:3});
    for(let x=137;x<382;x+=23)paper(g,gg=>roundRectPath(gg,x,168,8,42,4),'#f8fafc',{inkW:1,blur:2});
    paper(g,gg=>roundRectPath(gg,123,203,266,10,5),'#f8fafc',{inkW:1.2,blur:2});
    for(const x of [156,318]){
      paper(g,gg=>roundRectPath(gg,x,187,62,20,5),'#8a583b',{inkW:1.2,blur:2});
      for(let i=0;i<5;i++)paper(g,gg=>ellipsePath(gg,x+9+i*11,185,5,4),i%2?'#ff96b6':'#ffe047',{shadow:false,rimW:.7,inkW:.5});
    }
  });
}
function makeBakery(){
  return sprite(510,340,(g)=>{
    paper(g,gg=>ellipsePath(gg,250,322,190,16),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,86,105,330,211,8),'#f5e8cf',{inkW:2.4,blur:7});
    paper(g,gg=>{gg.beginPath();gg.moveTo(62,111);gg.lineTo(249,25);gg.lineTo(439,111);gg.closePath();},'#c95d44',{inkW:2.5,blur:6});
    for(let x=112;x<395;x+=33)line(g,x,94,249,38,'#9c4936',2.5);
    paper(g,gg=>ellipsePath(gg,249,92,29,29),'#f8fafc',{inkW:2,blur:3});
    paper(g,gg=>ellipsePath(gg,249,92,22,22),'#fff4cf',{shadow:false,rimW:1.5,inkW:1.2});
    line(g,249,92,249,77,'#5a4632',2);line(g,249,92,261,97,'#5a4632',2);
    paper(g,gg=>roundRectPath(gg,86,184,330,16,4),'#e7d4b7',{inkW:1.4,blur:2});
    paper(g,gg=>archPath(gg,116,225,70,88),'#875335',{inkW:2,blur:4});
    line(g,151,227,151,312,'#5f3724',2);
    paper(g,gg=>roundRectPath(gg,220,229,157,72,7),'#6b4a37',{inkW:2,blur:4});
    paper(g,gg=>roundRectPath(gg,229,238,139,47,4),'#ffe2a9',{inkW:1.1,shadow:false});
    for(let i=0;i<4;i++){
      paper(g,gg=>ellipsePath(gg,251+i*31,267,13,8),i%2?'#d99b50':'#b9783f',{shadow:false,rimW:1,inkW:.8});
      line(g,244+i*31,263,258+i*31,263,'#fff0c6',1.4);
    }
    for(let i=0;i<6;i++){
      const x=205+i*31;
      paper(g,gg=>{gg.beginPath();gg.moveTo(x,202);gg.lineTo(x+31,202);gg.lineTo(x+31,231);gg.quadraticCurveTo(x+15.5,241,x,231);gg.closePath();},i%2?'#fff2dd':'#c9473f',{inkW:1.4,blur:3});
    }
    for(const x of [126,283]){
      paper(g,gg=>roundRectPath(gg,x,125,68,52,6),'#eaf8fb',{inkW:1.7,blur:3});
      line(g,x+34,127,x+34,176,'#7e6f5d',2);
      paper(g,gg=>roundRectPath(gg,x-4,172,76,15,5),'#8a583b',{inkW:1.1,blur:2});
      for(let i=0;i<4;i++)paper(g,gg=>ellipsePath(gg,x+9+i*17,171,5,4),i%2?'#ff96b6':'#ffffff',{shadow:false,rimW:.7,inkW:.5});
    }
  });
}
function makeCottage(){
  return sprite(380,282,(g)=>{
    paper(g,gg=>ellipsePath(gg,190,264,145,14),'rgba(55,54,34,.16)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,73,105,236,147,8),'#f2d58a',{inkW:2.2,blur:6});
    paper(g,gg=>{gg.beginPath();gg.moveTo(48,113);gg.lineTo(190,35);gg.lineTo(333,113);gg.closePath();},'#d16347',{inkW:2.4,blur:5});
    paper(g,gg=>roundRectPath(gg,251,40,28,55,4),'#b85d46',{inkW:1.7,blur:3});
    for(const x of [72,289])for(let y=119;y<239;y+=37)paper(g,gg=>roundRectPath(gg,x,y,20,23,3),'#dfd4c2',{inkW:1.2,blur:2});
    paper(g,gg=>archPath(gg,162,176,59,73),'#875335',{inkW:1.9,blur:4});
    for(const x of [103,247]){
      paper(g,gg=>roundRectPath(gg,x,139,52,49,5),'#dff2f4',{inkW:1.6,blur:3});
      paper(g,gg=>roundRectPath(gg,x-15,139,13,50,3),'#4f8b58',{inkW:1.2,blur:2});
      paper(g,gg=>roundRectPath(gg,x+54,139,13,50,3),'#4f8b58',{inkW:1.2,blur:2});
      line(g,x+26,141,x+26,187,'#7e6f5d',1.8);
    }
  });
}
function makeDeck(){
  return sprite(400,292,(g)=>{
    paper(g,gg=>ellipsePath(gg,204,280,150,13),'rgba(48,52,34,.18)',{shadow:false,rim:false,inkW:0});
    for(const x of [92,178,294])paper(g,gg=>roundRectPath(gg,x,149,18,124,5),'#8f5d36',{inkW:1.8,blur:3});
    line(g,100,260,190,158,'#8f5d36',8);line(g,292,260,190,158,'#8f5d36',8);
    paper(g,gg=>roundRectPath(gg,58,125,286,29,5),'#ab7546',{inkW:2.1,blur:4});
    for(let x=70;x<338;x+=32)line(g,x,128,x,151,'#7b4c2d',2);
    for(let x=76;x<326;x+=38)paper(g,gg=>roundRectPath(gg,x,77,11,58,4),'#8f5d36',{inkW:1.3,blur:2});
    paper(g,gg=>roundRectPath(gg,55,73,292,13,5),'#ab7546',{inkW:1.8,blur:3});
    paper(g,gg=>roundRectPath(gg,55,105,292,10,4),'#8f5d36',{inkW:1.3,blur:2});
    for(let i=0;i<7;i++)paper(g,gg=>roundRectPath(gg,318+i*8,154+i*18,72,10,4),'#ab7546',{inkW:1.3,blur:2});
  });
}
function makeCart(){
  return sprite(205,142,(g)=>{
    paper(g,gg=>ellipsePath(gg,101,130,78,10),'rgba(45,43,32,.17)',{shadow:false,rim:false,inkW:0});
    paper(g,gg=>roundRectPath(gg,45,58,114,50,10),'#4d91d6',{inkW:2,blur:4});
    paper(g,gg=>roundRectPath(gg,56,68,91,26,6),'#77b6e8',{inkW:1.2,shadow:false});
    for(const x of [67,143]){
      paper(g,gg=>ellipsePath(gg,x,111,22,22),'#5a3b2b',{inkW:1.8,blur:3});
      paper(g,gg=>ellipsePath(gg,x,111,13,13),'#e9d5a9',{shadow:false,rimW:1.2,inkW:1});
      for(let k=0;k<6;k++)line(g,x,111,x+Math.cos(k*Math.PI/3)*15,111+Math.sin(k*Math.PI/3)*15,'#7b5a3d',1.3);
    }
    line(g,159,72,193,54,'#6b4424',5);
  });
}
function makeSign(){
  return sprite(105,116,(g)=>{
    paper(g,gg=>{gg.beginPath();gg.moveTo(17,106);gg.lineTo(52,12);gg.lineTo(88,106);gg.lineTo(67,106);gg.lineTo(52,51);gg.lineTo(38,106);gg.closePath();},'#8a583b',{inkW:1.8,blur:3});
    paper(g,gg=>roundRectPath(gg,29,31,47,55,5),'#32443d',{inkW:1.5,blur:2});
    line(g,37,45,68,45,'#fff8eb',2);line(g,37,57,64,57,'#fff8eb',2);line(g,37,69,69,69,'#fff8eb',2);
    paper(g,gg=>ellipsePath(gg,52,26,7,7),'#ffe047',{shadow:false,rimW:.8,inkW:.6});
  });
}
function makePicnic(seed){
  return sprite(180,88,(g)=>{
    const cols=[['#e95143','#fff2d5','#f6c944'],['#3f8fd6','#fff2d5','#ef8f3c'],['#f6c944','#fff2d5','#e95143']][seed%3];
    paper(g,gg=>{gg.beginPath();gg.moveTo(18,32);gg.lineTo(151,15);gg.lineTo(169,69);gg.lineTo(36,82);gg.closePath();},cols[0],{inkW:1.7,blur:3});
    for(let i=0;i<3;i++){
      paper(g,gg=>{gg.beginPath();gg.moveTo(31+i*43,29-i*3);gg.lineTo(47+i*43,27-i*3);gg.lineTo(65+i*43,76-i*2);gg.lineTo(49+i*43,78-i*2);gg.closePath();},cols[(i+1)%3],{shadow:false,rimW:1,inkW:.7});
    }
    paper(g,gg=>ellipsePath(gg,127,41,16,9),'#d84d3f',{inkW:1.1,blur:2});
    paper(g,gg=>roundRectPath(gg,120,40,15,20,6),'#fff8eb',{inkW:1,blur:2});
  });
}
function makePetal(){
  return sprite(18,14,(g)=>{
    paper(g,gg=>{gg.beginPath();gg.moveTo(2,8);gg.quadraticCurveTo(5,0,13,3);gg.quadraticCurveTo(18,8,9,13);gg.quadraticCurveTo(4,13,2,8);gg.closePath();},'#ffb5cc',{shadow:false,rimW:1,inkW:.6});
  },2);
}
function bakeClouds(){
  skyClouds=makeCanvas(SKY_W,VIEW_H);const g=skyClouds.getContext('2d');
  const positions=[[80,78,1.0],[520,135,.72],[900,62,.9]];
  positions.forEach(p=>{
    for(const off of [-SKY_W,0,SKY_W])scallopCloud(g,p[0]+off,p[1],p[2]);
  });
  grainize(skyClouds,.025);
}
function bakeFar(){
  farLayer=makeCanvas(FAR_W,VIEW_H);const g=farLayer.getContext('2d');
  const hills=[
    [-220,255,900,170,'#a9d99c'],[350,266,960,190,'#93d957'],[1080,247,980,180,'#a9d99c']
  ];
  const drawHill=(h,off)=>paper(g,gg=>ellipsePath(gg,h[0]+off+h[2]/2,h[1]+h[3]*.72,h[2]/2,h[3]),h[4],{ink:'rgba(82,128,72,.25)',rimColor:'rgba(255,248,235,.5)',rimW:2.2,inkW:1.2,blur:2,oy:2});
  hills.forEach(h=>{for(const off of [-FAR_W,0,FAR_W])drawHill(h,off);});
  for(let x=120;x<FAR_W;x+=225){
    const y=247+((x*17)%31);
    for(const off of [-FAR_W,0,FAR_W]){
      paper(g,gg=>ellipsePath(gg,x+off,y,18,13),'#ffb5cc',{shadow:false,rimW:1.4,inkW:.8});
      line(g,x+off,y+8,x+off,y+24,'#8a583b',3);
    }
  }
  for(let x=310;x<FAR_W;x+=450){
    for(const off of [-FAR_W,0,FAR_W]){
      paper(g,gg=>{gg.beginPath();gg.moveTo(x+off-35,270);gg.lineTo(x+off,244);gg.lineTo(x+off+35,270);gg.closePath();},'#c95d44',{shadow:false,rimW:1.2,inkW:.8});
      paper(g,gg=>roundRectPath(gg,x+off-25,269,50,25,2),'#f5e8cf',{shadow:false,rimW:1,inkW:.7});
    }
  }
  grainize(farLayer,.04);
}
function drawStairs(g,x,y,w,steps){
  for(let i=0;i<steps;i++){
    const yy=y+i*13,ww=w-i*10,xx=x+i*5;
    paper(g,gg=>roundRectPath(gg,xx,yy,ww,14,3),i%2?'#d6d2c9':'#b8b3a8',{inkW:1.2,blur:2,oy:2});
  }
  paper(g,gg=>roundRectPath(gg,x-15,y-8,18,steps*13+18,5),'#c9c3b8',{inkW:1.3,blur:2});
  paper(g,gg=>roundRectPath(gg,x+w-3,y-8,18,steps*13+18,5),'#c9c3b8',{inkW:1.3,blur:2});
}
function drawBrickWall(g,x0,x1,gaps){
  const y=338,h=57;
  paper(g,gg=>roundRectPath(gg,x0,y,x1-x0,h,4),'#9b4f3d',{inkW:1.8,blur:4});
  paper(g,gg=>roundRectPath(gg,x0-3,y-10,x1-x0+6,14,5),'#dfd4c2',{inkW:1.4,blur:3});
  for(let row=0;row<4;row++){
    const bh=12,yy=y+5+row*13,off=row%2?18:0;
    for(let x=x0-30+off;x<x1;x+=36){
      if(gaps&&gaps.some(gp=>x+bh*2>gp[0]&&x<gp[1]))continue;
      paper(g,gg=>roundRectPath(gg,x+2,yy,31,bh,2),row%2?'#853f30':'#9b4f3d',{shadow:false,rimW:.8,inkW:.7});
    }
  }
}
function bakeBack(){
  backLayer=makeCanvas(PAN_W,VIEW_H);const g=backLayer.getContext('2d');
  const sak1=makeSakura(1),sak2=makeSakura(2),sak3=makeSakura(3),sak4=makeSakura(4);
  const cafe=makeCafe(),bakery=makeBakery(),cottage=makeCottage(),deck=makeDeck(),cart=makeCart(),sign=makeSign();
  const umb=makeUmbrella(false),umbBY=makeUmbrella(true),table=makeTableSet(),pic1=makePicnic(0),pic2=makePicnic(1),pic3=makePicnic(2);
  // continuous raised spring lawn and sector-specific ground shapes
  paper(g,gg=>{gg.beginPath();gg.moveTo(0,292);for(let x=0;x<PAN_W;x+=180)gg.quadraticCurveTo(x+90,268+Math.sin(x*.006)*12,x+180,292);gg.lineTo(PAN_W,355);gg.lineTo(0,355);gg.closePath();},'#78c744',{ink:'rgba(77,126,55,.28)',rimW:2,inkW:1.2,blur:2,oy:2});
  for(let x=0;x<PAN_W;x+=90){
    paper(g,gg=>ellipsePath(gg,x+30,346+((x*13)%28),46,13),x%180?'#93d957':'#5ea834',{shadow:false,rim:false,inkW:0});
  }
  // cafe patio sandy courtyard
  paper(g,gg=>{gg.beginPath();gg.moveTo(210,326);gg.quadraticCurveTo(520,284,815,325);gg.lineTo(900,408);gg.lineTo(120,408);gg.closePath();},'#e3c67e',{inkW:1.6,blur:3});
  // Sector 1 cafe house, stairs, patio seating
  drawSprite(g,cafe,235,18);
  drawStairs(g,656,320,170,6);
  drawSprite(g,umb,725,178,150,134);drawSprite(g,table,752,260,112,84);
  drawSprite(g,umb,116,188,136,122);drawSprite(g,table,132,266,110,82);
  drawSprite(g,sign,505,244,88,97);
  drawSprite(g,sak1,42,78,230,285);drawSprite(g,sak2,792,93,190,235);
  // Sector 2 sakura park and picnic lawn
  paper(g,gg=>ellipsePath(gg,1510,335,520,74),'#93d957',{shadow:false,rimW:1.4,inkW:.8});
  drawSprite(g,sak3,1205,82,225,278);drawSprite(g,sak1,1450,48,255,315);drawSprite(g,sak2,1692,98,205,253);drawSprite(g,sak4,1125,145,165,205);
  drawSprite(g,pic1,1260,262,145,70);drawSprite(g,pic2,1535,256,154,75);drawSprite(g,pic3,1745,268,132,64);
  drawStairs(g,1375,326,120,5);
  // Sector 3 wooden deck, cart, honey cottage
  paper(g,gg=>ellipsePath(gg,2370,332,470,66),'#86cf54',{shadow:false,rimW:1.4,inkW:.8});
  drawSprite(g,deck,2075,78,360,263);
  drawSprite(g,cottage,2432,85,330,244);
  drawSprite(g,cart,2170,232,170,118);
  drawSprite(g,umbBY,2248,155,125,112);
  drawSprite(g,sak2,1972,105,205,254);drawSprite(g,sak1,2635,78,230,285);
  drawStairs(g,2316,325,116,5);
  // Sector 4 bakery townhouse and bridge of trees into sector 1
  drawSprite(g,bakery,3018,30,455,303);
  drawSprite(g,sak4,2875,96,205,254);drawSprite(g,sak3,3410,65,240,297);drawSprite(g,sak1,3548,102,205,254);
  /* exact wrap copies of the two trees crossing the 0/3600 seam */
  drawSprite(g,sak3,-190,65,240,297);drawSprite(g,sak1,-52,102,205,254);
  drawSprite(g,pic2,2845,268,136,66);
  // small lawn flowers throughout
  for(let i=0;i<40;i++){
    const x=35+i*90,y=315+((i*19)%56),col=i%3?'#ffffff':'#ffe047';
    for(let k=0;k<5;k++)paper(g,gg=>ellipsePath(gg,x+Math.cos(k*1.256)*3.5,y+Math.sin(k*1.256)*3.5,3,2),col,{shadow:false,rimW:.5,inkW:.3});
    paper(g,gg=>ellipsePath(gg,x,y,1.8,1.8),'#f4a83d',{shadow:false,rimW:.4,inkW:.3});
  }
  grainize(backLayer,.055);
}
function bakeFront(){
  frontLayer=makeCanvas(PAN_W,VIEW_H);const g=frontLayer.getContext('2d');
  const bench=makeBench(),lamp=makeLamp(),bush1=makeBush(0),bush2=makeBush(1),bush3=makeBush(2);
  // gaps around stone stairs
  const gaps=[[645,845],[1365,1510],[2305,2445],[3210,3345]];
  drawBrickWall(g,0,PAN_W,gaps);
  // clear stair gaps visually with stone steps reaching plaza
  gaps.forEach(gp=>drawStairs(g,gp[0]+8,350,gp[1]-gp[0]-16,4));
  // bushes along coping, denser near sectors
  const bushXs=[35,180,365,900,1080,1245,1590,1810,1985,2535,2745,2910,3445,3540];
  bushXs.forEach((x,i)=>{
    const sp=[bush1,bush2,bush3][i%3];
    drawSprite(g,sp,x,300,155,70);
    if(x+155>PAN_W)drawSprite(g,sp,x-PAN_W,300,155,70);
  });
  // plaza floor first: benches and lamp feet sit on top of the stones rather than being sliced by the border
  const grad=g.createLinearGradient(0,386,0,506);grad.addColorStop(0,'#e8d5b8');grad.addColorStop(.55,'#dec5a2');grad.addColorStop(1,'#d4b892');
  g.fillStyle=grad;g.fillRect(0,392,PAN_W,114);
  // terracotta curved border ring represented as repeating scalloped brick band
  paper(g,gg=>roundRectPath(gg,-20,383,PAN_W+40,27,10),'#b85d46',{inkW:1.8,blur:3});
  for(let x=0;x<PAN_W;x+=45){
    paper(g,gg=>roundRectPath(gg,x+2,386,36,19,5),x%90?'#b85d46':'#9c4936',{shadow:false,rimW:.8,inkW:.7});
  }
  // radial perspective lines fanning down toward viewer, repeated seamlessly
  for(let x=-100;x<PAN_W+100;x+=100){
    const drift=((x/100)%2)*22;
    g.save();g.strokeStyle='#9c8973';g.globalAlpha=.72;g.lineWidth=2.1;g.beginPath();
    g.moveTo(x+drift,410);g.quadraticCurveTo(x+drift+18,452,x+drift+42,506);g.stroke();g.restore();
  }
  // curved concentric grout arcs across the strip; 240px is an exact divisor of PAN_W
  for(const yy of [426,452,480]){
    g.save();g.strokeStyle='#9c8973';g.globalAlpha=.55;g.lineWidth=1.8;g.beginPath();
    for(let x=0;x<PAN_W;x+=240){
      g.moveTo(x,yy);g.quadraticCurveTo(x+120,yy+9,x+240,yy);
    }
    g.stroke();g.restore();
  }
  // subtle individually cut paving stones near foreground
  for(let row=0;row<2;row++)for(let x=(row%2)*45;x<PAN_W;x+=90){
    paper(g,gg=>roundRectPath(gg,x+5,438+row*35,72,24,8),row?'#dec5a2':'#e8d5b8',{shadow:false,rimW:.7,inkW:.45});
  }
  // benches sit fully on the plaza stones, clear of every staircase gap
  drawSprite(g,bench,1545,320,205,104);
  drawSprite(g,bench,2710,320,190,96);
  drawSprite(g,bench,2945,320,185,94);
  const lamps=[626,900,1340,1845,2095,2495,2960,3490];
  lamps.forEach(x=>drawSprite(g,lamp,x,165,70,174));
  grainize(frontLayer,.065);
}
function bake(){
  buildGrain();grainPattern=ctx.createPattern(grain,'repeat');petalSprite=makePetal();bakeClouds();bakeFar();bakeBack();bakeFront();
  petals=[];
  for(let i=0;i<24;i++)petals.push({x:Math.random()*VIEW_W,y:Math.random()*VIEW_H,vx:12+Math.random()*20,vy:8+Math.random()*15,r:Math.random()*Math.PI*2,vr:(Math.random()-.5)*2,s:.55+Math.random()*.55});
}
function drawWrapped(img,factor){
  /* The baked strip itself is one exact parallax period. Because camX()*factor
     advances by exactly img.width over a full 360° turn, yaw 0/360 joins cleanly. */
  const period=img.width,center=camX()*factor,left=center-VIEW_W/2;
  const start=Math.floor(left/period)*period-period;
  for(let wx=start;wx<left+VIEW_W+period;wx+=period){
    ctx.drawImage(img,wx-left,0);
  }
}
function drawSky(){
  const gr=ctx.createLinearGradient(0,0,0,VIEW_H);
  gr.addColorStop(0,'#48a6ee');gr.addColorStop(.55,'#84d0f9');gr.addColorStop(1,'#d8f2ff');
  ctx.fillStyle=gr;ctx.fillRect(0,0,VIEW_W,VIEW_H);
  if(grainPattern){ctx.save();ctx.globalAlpha=.028;ctx.fillStyle=grainPattern;ctx.fillRect(0,0,VIEW_W,VIEW_H);ctx.restore();}
  ctx.save();
  ctx.shadowColor='rgba(255,229,122,.55)';ctx.shadowBlur=28;
  ctx.fillStyle='#fff3a8';ctx.beginPath();ctx.arc(1015,70,43,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle=RIM;ctx.lineWidth=3;ctx.stroke();
  ctx.restore();
  drawWrapped(skyClouds,1/3);
}
function draw(now){
  drawSky();
  drawWrapped(farLayer,.5);
  drawWrapped(backLayer,1);
  drawWrapped(frontLayer,1);
  for(const p of petals){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.scale(p.s,p.s);
    ctx.globalAlpha=.88;ctx.drawImage(petalSprite,-9,-7);ctx.restore();
  }
}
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
  draw(nowMs);
}
function worldXToScreenX(wx){
  let dx=wx-camX();dx=((dx+PAN_W*1.5)%PAN_W)-PAN_W*.5;
  return VIEW_W*.5+dx;
}
function panToWorldX(wx){
  const targetYaw=wx/PAN_W*360;
  const delta=((targetYaw-yaw+540)%360)-180;
  panAnim={from:yaw,delta:delta,start:performance.now(),dur:850+Math.min(700,Math.abs(delta)*5)};
}
function sectorLabel(){
  const x=camX();
  if(x>=2850||x<150)return '面包屋小巷';
  if(x<1050)return '咖啡屋广场';
  if(x<1950)return '樱花长椅';
  return '木质观景台';
}
function mount(sceneEl){
  if(mounted)return canvas;
  canvas=document.createElement('canvas');canvas.id='plazaCanvas';canvas.width=VIEW_W;canvas.height=VIEW_H;
  canvas.setAttribute('aria-hidden','true');
  sceneEl.insertBefore(canvas,sceneEl.firstChild);
  ctx=canvas.getContext('2d');
  bake();mounted=true;draw(performance.now());
  return canvas;
}
window.PlazaScene={
  PAN_W:PAN_W,VIEW_W:VIEW_W,VIEW_H:VIEW_H,
  mount:mount,
  setYaw:function(deg){yaw=normYaw(deg);panAnim=null;},
  getYaw:function(){return normYaw(yaw);},
  rotateBy:function(deltaDeg){panAnim=null;yaw=normYaw(yaw+deltaDeg);},
  panToWorldX:panToWorldX,
  worldXToScreenX:worldXToScreenX,
  sectorLabel:sectorLabel,
  tick:tick
};
})();
