const VAL={
  hp1:800,hp2:900,
  swordDmg:1,beamDmg:2,
  swWind:.55,swWind2:.5,swActive:.16,swRecover:.64,swRecover2:.5,swReach:44,swArc:2.0,swStep:150,swGap:.6,
  tpNear:66,tpRecover:.75,tpRecover2:.5,tpCool:2.6,tpCool2:2,tpPrep:.55,tpGone:.35,tpMinDist:70,tpMaxFar:190,
  stun:5,stunMax:9,snapTell:1.0,snapLock:.35,snapRadius:30,snapCool:13,snapCool2:10,snapFollowDmg:1,snapFollowAt:3.3,
  beamCharge:1.5,beamLock:.34,beamActive:.3,beamHalfW:38,beamRecover:1.7,beamCharge2:1.25,beamRecover2:1.3,beamCool:9,beamCool2:6.5,beamFar:170,
  domainWarn:1.1,domainDur:6,domainCool:12,domainCool2:8,domainMove:1.4,
  acThreshold:300,acWindow:2.5,acCool:22,
  p2Speed:1.14,p2Recover:.78,
  speed:72,
  transHold:1.6,gap1:.5,gap2:.3,
  drainMin:0
};
const VAL_C={cx:240,cy:172,normal:[150,68],compressed:[84,38],expanded:[192,84]};
const VAL_TORCHES=[[44,118],[436,118],[44,170],[436,170],[44,222],[436,222],[104,52],[376,52],[196,238],[284,238],[142,92],[338,92]];
const VAL_THRONE=[240,58];
const valRoom=()=>ruinsOn()&&run.plan[run.index]&&run.plan[run.index].kind==='valdrek';
const valRest=()=>ruinsOn()&&run.plan[run.index]&&run.plan[run.index].vrest;

function valAppend(){
  if(run.valRestId!==undefined)return;
  const arena=Object.assign({},TPL.find(t=>t.id==='reaperarena').lay);
  const a=run.plan.length,b=a+1;
  const mk=(id,kind,name,label,doors,gx,gy,layout,extra)=>Object.assign({id,idx:id,sec:3,gx,gy,main:true,mi:id,doors,virt:{},ruins:true,kind,label,name,base:0,foes:[],diff:null,lore:[],layout},extra||{});
  run.plan.push(mk(a,'shrine','THE VEILED DAIS','R',{N:b,E:null,S:null,W:null},2,1,arena,{vrest:true}));
  run.plan.push(mk(b,'valdrek','THE ROYAL THRONE HALL','T',{N:null,E:null,S:a,W:null},2,0,{base:0,tone:[0,0,0,0],pillars:[],braziers:[],puddles:[],bones:[],bare:true}));
  run.valRestId=a;run.valHallId=b;
}
function valAfterReaper(){
  valAppend();
  const id=run.valRestId;
  rs(id).visited=true;rs(id).cleared=true;rs(id).used=true;rs(id).lit=true;
  run.checkpoint={idx:id};run.shrineLit=true;run.shrineAt=-9;run.vdoorOpen=false;
  loadRoom(id);
  Object.assign(player,{x:286,y:176,aim:Math.PI});
  run.phase='exit';run.t=0;run.fade=1;
  run.banner={text:'THE VEILED DAIS',sub:'The Reaper is gone. A door has opened beyond the bonfire.',t:3};
}

function valDoorObject(){return {id:'vdoor',kind:'vdoor',x:240,y:70,h:30,reach:20,py:40}}
const valDoorSpent=()=>!!run.vdoorOpen;

function valBoundsFor(){
  const V=run.val;
  if(!V)return VAL_C.normal;
  return [V.rx,V.ry];
}
function valProject(x,y,r){
  const [rx,ry]=valBoundsFor();
  const a=Math.max(8,rx-r),b=Math.max(8,ry-r),dx=x-VAL_C.cx,dy=y-VAL_C.cy,k=Math.sqrt(dx*dx/(a*a)+dy*dy/(b*b));
  if(k<=1)return [x,y];
  return [VAL_C.cx+dx/k,VAL_C.cy+dy/k];
}
const valClampOn=()=>valRoom()&&run.val&&run.phase==='fight';

function valFloorPaint(g,rnd){
  px(g,'#07060b',0,0,480,270);
  for(let y=96;y<256;y+=16)for(let x=24;x<456;x+=16){
    const v=rnd(),sh=v<.18?'#312b38':v<.5?'#383240':'#3a3442';
    px(g,sh,x,y,16,16);
    px(g,'#26212d',x,y,16,1);px(g,'#26212d',x,y,1,16);
    if(v>.9){px(g,'#2a2531',x+3,y+4,6,1);px(g,'#2a2531',x+8,y+5,1,5)}
    if(v<.06)px(g,'#443c4c',x+2,y+2,5,1);
  }
}
function valCarpet(g,x0,y0,x1,y1){
  const w=x1-x0;
  px(g,'#08050a',x0-1,y0,w+2,y1-y0);
  px(g,'#5b1420',x0,y0,w,y1-y0);px(g,'#7a1b2b',x0+3,y0,w-6,y1-y0);
  px(g,'#8a6a3b',x0+1,y0,1,y1-y0);px(g,'#8a6a3b',x1-2,y0,1,y1-y0);
  px(g,'#c49a52',x0+3,y0,1,y1-y0);px(g,'#c49a52',x1-4,y0,1,y1-y0);
  for(let y=y0+6;y<y1;y+=18){px(g,'#c49a52',x0+w/2-1,y,2,6);px(g,'#8a6a3b',x0+w/2-3,y+2,6,2)}
}
function valPillar(g,x,y,h){
  px(g,'#08060c',x-8,y-h,16,h+3);
  px(g,'#4a4452',x-7,y-h,14,h);px(g,'#5d566a',x-7,y-h,3,h);px(g,'#2a2531',x+4,y-h,3,h);
  px(g,'#08060c',x-10,y-h-4,20,6);px(g,'#6a6276',x-9,y-h-3,18,4);px(g,'#c49a52',x-9,y-h-3,18,1);
  px(g,'#08060c',x-10,y-4,20,6);px(g,'#6a6276',x-9,y-3,18,4);px(g,'#8a6a3b',x-9,y,18,1);
}
function valBanner(g,x,y,w,h){
  px(g,'#08050a',x-1,y-1,w+2,h+2);
  px(g,'#5b1420',x,y,w,h);px(g,'#7a1b2b',x+2,y,w-4,h-3);
  px(g,'#c49a52',x,y,w,1);
  const cx=x+Math.floor(w/2);
  px(g,'#c49a52',cx,y+4,1,h-10);px(g,'#c49a52',cx-3,y+9,7,1);px(g,'#e0b866',cx-1,y+3,3,2);
  for(let i=0;i<w;i+=3)px(g,'#c49a52',x+i,y+h-3,1,3);
}
function valStatue(g,x,y){
  px(g,'#08060c',x-8,y-4,16,10);px(g,'#4a4452',x-7,y-3,14,8);px(g,'#6a6276',x-7,y-3,14,1);
  px(g,'#08060c',x-6,y-34,12,32);px(g,'#37323f',x-5,y-33,10,30);
  px(g,'#08060c',x-4,y-40,8,8);px(g,'#4d4756',x-3,y-39,6,6);px(g,'#c49a52',x-3,y-41,6,2);
  px(g,'#6a6276',x-5,y-33,2,28);px(g,'#9a93a6',x+3,y-26,1,18);px(g,'#c49a52',x+2,y-28,3,1);
}
function valBrazierBase(g,x,y){
  px(g,'#08060c',x-8,y-8,16,16);px(g,'#4a4452',x-7,y-7,14,14);px(g,'#6a6276',x-7,y-7,14,2);px(g,'#2a2531',x-7,y+4,14,3);
  px(g,'#08060c',x-6,y-14,12,8);px(g,'#6a5a3a',x-5,y-13,10,6);px(g,'#c49a52',x-5,y-13,10,1);px(g,'#241a14',x-3,y-12,6,3);
}
function valWindow(g,x,y){
  px(g,'#08050a',x-11,y-2,22,34);px(g,'#4a4452',x-10,y,20,32);
  px(g,'#3b0a14',x-8,y+3,16,28);px(g,'#7a1b2b',x-7,y+4,14,26);
  px(g,'#a52c35',x-5,y+6,10,22);px(g,'#08050a',x-1,y+3,2,28);px(g,'#08050a',x-8,y+14,16,1);px(g,'#08050a',x-8,y+22,16,1);
  px(g,'#c49a52',x-10,y,20,1);
}
function paintValdrekHall(g){
  let s=777;const rnd=()=>{s=(s*48271)%2147483647;return s/2147483647};
  valFloorPaint(g,rnd);
  px(g,'#06050a',0,0,480,96);
  px(g,'#201c26',0,40,480,6);
  for(let x=0;x<480;x+=32){px(g,'#2a2531',x,6,32,36);px(g,'#37323f',x,6,32,1);px(g,'#1a161f',x,6,1,36);px(g,'#1a161f',x,24,32,1)}
  for(let y=44;y<96;y+=8)for(let x=(y/8%2?0:8);x<480;x+=16){px(g,'#221d29',x,y,16,8);px(g,'#2d2735',x,y,15,1);px(g,'#15121a',x,y+7,16,1);px(g,'#15121a',x,y,1,8)}
  px(g,'#15121a',0,0,480,6);
  for(const x of [200,240,280])valWindow(g,x,6);
  px(g,'rgba(165,44,53,.12)',170,36,140,10);
  px(g,'#06050a',0,96,24,160);px(g,'#06050a',456,96,24,160);
  px(g,'#0a080e',0,250,480,20);
  for(let y=96;y<256;y+=16){px(g,'#2a2531',24,y,8,16);px(g,'#2a2531',448,y,8,16)}
  px(g,'#201c26',24,96,2,160);px(g,'#201c26',454,96,2,160);
  px(g,'#201c26',16,40,8,216);px(g,'#201c26',456,40,8,216);
  px(g,'#2a2531',16,40,2,216);px(g,'#2a2531',462,40,2,216);
  px(g,'#201c26',0,40,16,230);px(g,'#201c26',464,40,16,230);
  px(g,'#14111a',0,40,16,230);px(g,'#14111a',464,40,16,230);
  px(g,'#201c26',16,254,448,16);
  for(const y of [118,170,222]){
    valPillar(g,28,y+22,40);valPillar(g,452,y+22,40);
    valBanner(g,32,y-6,10,34);valBanner(g,438,y-6,10,34);
  }
  valStatue(g,36,92);valStatue(g,444,92);
  valStatue(g,36,250);valStatue(g,444,250);
  valCarpet(g,226,96,254,254);
  px(g,'#2a2531',130,38,220,58);
  px(g,'#383240',134,40,212,52);px(g,'#4a4452',134,40,212,2);px(g,'#c49a52',134,41,212,1);
  px(g,'#241f2c',134,86,212,6);
  valCarpet(g,226,44,254,92);
  px(g,'#c49a52',134,90,212,1);
  for(let i=0;i<5;i++){
    const y=88+i*3;
    px(g,'#08060c',170-i*4,y,140+i*8,3);px(g,i%2?'#4a4452':'#3a3442',171-i*4,y,138+i*8,2);
    px(g,'#5b1420',226,y,28,3);px(g,'#7a1b2b',229,y,22,2);
  }
  valBanner(g,148,8,16,52);valBanner(g,316,8,16,52);
  valBanner(g,108,14,14,38);valBanner(g,358,14,14,38);
  for(const x of [186,294]){
    px(g,'#08050a',x-1,32,2,9);
  }
  px(g,'#5b1420',176,10,128,4);px(g,'#7a1b2b',176,12,128,2);
  for(let i=0;i<8;i++){px(g,'#7a1b2b',178+i*16,12,12,6);px(g,'#5b1420',178+i*16,16,12,3);px(g,'#c49a52',177+i*16,10,1,10)}
  valBrazierBase(g,198,96);valBrazierBase(g,282,96);
  valBrazierBase(g,58,128);valBrazierBase(g,422,128);valBrazierBase(g,58,180);valBrazierBase(g,422,180);valBrazierBase(g,58,232);valBrazierBase(g,422,232);
  valBrazierBase(g,196,244);valBrazierBase(g,284,244);
  valCarpet(g,226,214,254,254);
  const gold='#c49a52',dgold='#8a6a3b';
  const ell=(rx,ry,col,step)=>{for(let a=0;a<6.3;a+=step)px(g,col,VAL_C.cx+Math.cos(a)*rx,VAL_C.cy+Math.sin(a)*ry,1,1)};
  ell(150,68,'#08050a',.006);ell(150,67,gold,.005);ell(148,66,dgold,.005);ell(120,54,dgold,.006);ell(92,42,gold,.007);ell(60,27,dgold,.01);ell(30,14,gold,.02);
  for(let x=VAL_C.cx-146;x<=VAL_C.cx+146;x+=1)px(g,dgold,x,VAL_C.cy,1,1);
  for(let y=VAL_C.cy-66;y<=VAL_C.cy+66;y+=1)px(g,dgold,VAL_C.cx,y,1,1);
  for(const [dx,dy] of [[0,-66],[0,66],[-150,0],[150,0]]){
    px(g,'#08050a',VAL_C.cx+dx-3,VAL_C.cy+dy-3,7,7);px(g,gold,VAL_C.cx+dx-2,VAL_C.cy+dy-2,5,5);px(g,'#7a1b2b',VAL_C.cx+dx-1,VAL_C.cy+dy-1,3,3);
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4;
    for(let t=8;t<30;t+=1)px(g,dgold,VAL_C.cx+Math.cos(a)*t*1.6,VAL_C.cy+Math.sin(a)*t*.76,1,1);
  }
  px(g,'#08050a',VAL_C.cx-5,VAL_C.cy-5,11,11);px(g,gold,VAL_C.cx-4,VAL_C.cy-4,9,9);px(g,'#7a1b2b',VAL_C.cx-2,VAL_C.cy-2,5,5);px(g,'#e0b866',VAL_C.cx-1,VAL_C.cy-1,3,3);
  for(let y=96;y<256;y+=1){if(rnd()<.015)px(g,'#1d1923',24+Math.floor(rnd()*430),y,2+Math.floor(rnd()*5),1)}
  px(g,'#08050a',212,240,56,20);
  valThroneArt(g);
  px(g,'#2a2531',208,236,64,4);px(g,'#4a4452',208,236,64,1);
  px(g,'#08050a',216,226,48,40);px(g,'#2a2531',218,228,44,38);
  px(g,'#4a4452',218,228,44,2);
}
function valDrawDoors(){
  const open=clamp(run.rdoor.S,0,1);
  const w=Math.round(18*(1-open));
  ctx.fillStyle='#08050a';ctx.fillRect(218,232,44,38);
  const wood=['#2b1d14','#3a281a','#4a3322'];
  const half=Math.round(21*(1-open*.92));
  for(const side of [-1,1]){
    const x=side<0?220:260-half;
    ctx.fillStyle=wood[0];ctx.fillRect(x,234,half,36);
    ctx.fillStyle=wood[1];ctx.fillRect(x+1,235,Math.max(0,half-2),34);
    ctx.fillStyle=wood[2];for(let k=0;k<half;k+=6)ctx.fillRect(x+k+1,235,1,34);
    ctx.fillStyle='#c49a52';ctx.fillRect(x,234,half,1);ctx.fillRect(x,246,half,1);ctx.fillRect(x,258,half,1);
  }
  if(w>8){ctx.fillStyle='#c49a52';ctx.fillRect(237,248,3,6);ctx.fillRect(243,248,3,6)}
  ctx.fillStyle='#c49a52';ctx.fillRect(216,230,48,2);ctx.fillStyle='#08050a';ctx.fillRect(216,232,2,38);ctx.fillRect(262,232,2,38);
  if(open>.05){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.12*open;ctx.fillStyle='#ffb070';ctx.fillRect(226,240,28,30);ctx.restore()}
}

const VAL_LIGHT=document.createElement('canvas');VAL_LIGHT.width=480;VAL_LIGHT.height=270;
const vlc=VAL_LIGHT.getContext('2d');
const VAL_OUT_ORDER=[3,9,0,6,11,2,8,5,1,10,4,7];
function valLit(i){
  const V=run.val;
  if(!V)return 0;
  const d=V.lit,ex=V.out>0?1-clamp((V.out*1.6-VAL_OUT_ORDER[i]*.05)/.45,0,1):1;
  if(d>=1)return ex;
  const T=VAL_TORCHES[i],dist=len(T[0]-VAL_THRONE[0],T[1]-VAL_THRONE[1]);
  return clamp(d*2.2-dist/330,0,1)*ex;
}
function valFlame(x,y,k,hue){
  const f=Math.floor(time*10+x*.7)%3,h=5+f+Math.round(k*3);
  ctx.fillStyle=hue?'#ff3a3a':'#ff8a2a';ctx.fillRect(x-3,y-h,6,h);
  ctx.fillStyle=hue?'#ff7a6a':'#ffc24a';ctx.fillRect(x-2,y-h+2,4,h-2);
  ctx.fillStyle=hue?'#ffd0c0':'#fff0a0';ctx.fillRect(x-1,y-h+4,2,Math.max(1,h-5));
}
function drawValHallFx(){
  const V=run.val;if(!V)return;
  const p2=V.phase===2&&!V.vic;
  for(let i=0;i<VAL_TORCHES.length;i++){
    const k=valLit(i);if(k<=0)continue;
    const [x,y]=VAL_TORCHES[i];
    ctx.save();ctx.globalAlpha=k;valFlame(x,y-12+(y>230?0:0),k,p2);ctx.restore();
  }
  const kk=V.lit;
  if(kk>0){
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.16*kk*(p2?1.3:1)*(1-(V.out||0));ctx.drawImage(p2?GLOW_RED:GLOW_WARM,160,0,160,110);
    ctx.restore();
  }
}
function drawValLighting(){
  const V=run.val;if(!V)return;
  const p2=V.phase===2&&!V.vic,amb=lerp(lerp(.9,p2?.38:.5,V.lit),.94,V.out||0);
  vlc.globalCompositeOperation='source-over';vlc.clearRect(0,0,480,270);
  vlc.fillStyle=`rgba(3,2,8,${amb})`;vlc.fillRect(0,0,480,270);
  vlc.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const g=vlc.createRadialGradient(x,y,r*.1,x,y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');vlc.fillStyle=g;vlc.fillRect(x-r,y-r,r*2,r*2)};
  hole(player.x,player.y-8,76,.7);
  hole(VAL_THRONE[0],VAL_THRONE[1]+6,70,.55*(1-V.lit*.4));
  for(let i=0;i<VAL_TORCHES.length;i++){const k=valLit(i);if(k>0){const T=VAL_TORCHES[i];hole(T[0],T[1]-10,54+8*Math.sin(time*7+i),.6*k)}}
  if(V.boss&&V.boss.vis>.2)hole(V.boss.x,V.boss.y-16,52,.4*V.boss.vis);
  vlc.globalCompositeOperation='source-over';
  ctx.drawImage(VAL_LIGHT,0,0);
  if(p2||V.glow>0){
    ctx.fillStyle=`rgba(120,8,24,${(p2?.14:.14*V.glow)*(.85+.15*Math.sin(time*3))})`;ctx.fillRect(0,0,480,270);
  }
}
function drawValDomain(){
  const V=run.val;if(!V||run.phase==='valintro')return;
  const rx=V.rx,ry=V.ry,warn=V.warnA||0,dm=V.dom!=='normal';
  ctx.save();
  if(dm||warn>0){
    ctx.fillStyle=`rgba(70,0,16,${.34*(dm?1:0)})`;
    ctx.beginPath();ctx.rect(18,44,444,211);ctx.ellipse(VAL_C.cx,VAL_C.cy,rx,ry,0,0,Math.PI*2,true);ctx.fill('evenodd');
  }
  const a=dm?.9:.28;
  ctx.strokeStyle=`rgba(${dm?'255,70,80':'196,154,82'},${a*(.7+.3*Math.sin(time*6))})`;ctx.lineWidth=dm?2:1;
  ctx.beginPath();ctx.ellipse(VAL_C.cx,VAL_C.cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
  if(dm){
    ctx.strokeStyle='rgba(255,120,120,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(VAL_C.cx,VAL_C.cy,rx-4,ry-3,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='rgba(255,90,100,.8)';
    for(let i=0;i<24;i++){const ang=i/24*6.2832+time*.4;ctx.fillRect(Math.round(VAL_C.cx+Math.cos(ang)*(rx+3)),Math.round(VAL_C.cy+Math.sin(ang)*(ry+2)),2,2)}
  }
  if(warn>0){
    const tg=V.warnTo==='compressed'?VAL_C.compressed:VAL_C.expanded;
    ctx.strokeStyle=`rgba(255,200,120,${.4+.5*Math.sin(time*14)*.5+.3})`;ctx.setLineDash([4,3]);ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(VAL_C.cx,VAL_C.cy,tg[0],tg[1],0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.restore();
}

function valThroneArt(g){
  px(g,'#08050a',221,24,38,50);
  px(g,'#8a6a3b',223,26,34,46);
  px(g,'#2a1018',225,30,30,42);px(g,'#7a1b2b',228,33,24,36);px(g,'#a52c35',230,35,20,30);
  for(let y=38;y<66;y+=6)for(let x=232;x<250;x+=6)px(g,'#d4a94e',x,y,1,1);
  px(g,'#d4a94e',225,24,4,8);px(g,'#d4a94e',236,18,8,10);px(g,'#f0d28a',239,20,2,5);px(g,'#d4a94e',251,24,4,8);
  px(g,'#08050a',217,56,8,22);px(g,'#8a6a3b',218,57,6,20);px(g,'#d4a94e',218,57,6,2);
  px(g,'#08050a',255,56,8,22);px(g,'#8a6a3b',256,57,6,20);px(g,'#d4a94e',256,57,6,2);
  px(g,'#08050a',224,72,32,8);px(g,'#5b1420',225,72,30,5);px(g,'#d4a94e',225,76,30,2);
}

function paintVrestRoom(g){
  for(const [x,y] of [[60,236],[420,236],[44,120],[436,120],[44,200],[436,200]]){
    px(g,'#0b0a12',x-2,y-6,5,9);px(g,'#cfc3c6',x-1,y-5,3,7);px(g,'#f1e8f0',x-1,y-5,1,7);
  }
  for(let a=0;a<6.3;a+=.02){px(g,'rgba(120,96,170,.16)',240+Math.cos(a)*120,166+Math.sin(a)*52,1,1);px(g,'rgba(120,96,170,.12)',240+Math.cos(a)*84,166+Math.sin(a)*36,1,1)}
}
