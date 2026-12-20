const lerp=(a,b,t)=>a+(b-a)*t;
const VAL_COL={
  skin:'#d9c8c2',skinD:'#b49f9b',hair:'#e9e4f2',hairD:'#aaa3bd',hairR:'#f4c9d2',
  gold:'#d4a94e',goldD:'#8a6a3b',goldL:'#f0d28a',
  arm:'#2c2a33',armL:'#464253',armD:'#17151d',
  cape:'#7a1b2b',capeD:'#4a0f1a',capeL:'#a52c35',
  blade:'#c8283a',bladeL:'#ff6a70',bladeC:'#ffd8d8',eye:'#ff3040',gem:'#ff2a3a'
};
const VAL_POSES={sit:1,rise:1,idle:1,walk:1,run:1,wind:1,slash:1,recover:1,tpprep:1,snap:1,charge:1,fire:1,hit:1,kneel:1,reawake:1,dead:1,vanish:1};

function valSwordReady(b){return b.aim-1.0+Math.sin(time*2.2)*.05}

function valPose(b){
  const k=b.pose,t=b.pt,u=Math.min(1,t/Math.max(.001,b.pd||1));
  const P={low:0,legs:'stand',lean:0,sa:null,glow:0,snap:0,capeAmp:2,capeDrag:0,planted:false,head:0,arm:0};
  const rdy=valSwordReady(b);
  if(k==='sit'){P.low=7;P.legs='sit';P.planted=true;P.capeAmp=1}
  else if(k==='rise'){P.low=7*(1-u);P.legs=u<.5?'sit':'stand';P.planted=true;P.lean=-u}
  else if(k==='kneel'){P.low=10*Math.min(1,t/.5);P.legs='kneel';P.planted=true;P.head=2;P.capeAmp=1}
  else if(k==='reawake'){P.low=10*(1-u);P.legs=u<.55?'kneel':'stand';P.planted=true;P.glow=u;P.capeAmp=4;P.head=2*(1-u)}
  else if(k==='dead'){P.low=10;P.legs='kneel';P.planted=true;P.head=3;P.capeAmp=1;P.lean=-1}
  else if(k==='wind'){P.sa=lerp(b.aim-.3,b.aim-2.0,u);P.lean=-1;P.glow=.4+u*.4;P.capeDrag=-1}
  else if(k==='slash'){P.sa=lerp(b.aim-2.0,b.aim+1.4,Math.min(1,u*1.4));P.lean=2;P.glow=1;P.capeDrag=3}
  else if(k==='recover'){P.sa=lerp(b.aim+1.4,rdy,u);P.glow=.5*(1-u);P.capeDrag=1}
  else if(k==='tpprep'||k==='vanish'){P.sa=-1.57;P.glow=1;P.arm=1;P.capeAmp=5;P.lean=-1}
  else if(k==='snap'){P.sa=b.aim+1.1;P.snap=u;P.arm=1;P.capeAmp=3}
  else if(k==='charge'){P.sa=lerp(b.aim-1.6,b.aim-.15,Math.min(1,u*1.6));P.glow=.35+.65*u;P.capeAmp=6;P.lean=-1}
  else if(k==='fire'){P.sa=b.aim;P.glow=1;P.lean=2;P.capeDrag=3;P.capeAmp=6}
  else if(k==='hit'){P.sa=rdy;P.lean=-2;P.capeDrag=2}
  else{
    P.sa=rdy;P.glow=b.p2?.25:0;
    if(k==='idle'||k==='hit'){P.planted=true;P.capeAmp=2.5}
    if(k==='run'){P.lean=1;P.capeDrag=3;P.planted=false}else if(k==='walk'){P.capeDrag=1;P.planted=false}
  }
  if(b.p2){P.capeAmp+=2;P.glow=Math.max(P.glow,.35)}
  return P;
}

function drawValSwordAt(hx,hy,ang,glow,len){
  ctx.save();ctx.translate(hx,hy);ctx.rotate(ang);
  ctx.fillStyle='#14090d';ctx.fillRect(-4,-2.5,len+6,5);
  ctx.fillStyle=VAL_COL.blade;ctx.fillRect(0,-1.5,len,3);
  ctx.fillStyle=VAL_COL.bladeL;ctx.fillRect(0,-1.5,len,1);
  ctx.fillStyle=VAL_COL.bladeC;ctx.fillRect(2,-.5,len-4,1);
  ctx.fillStyle=VAL_COL.gold;ctx.fillRect(-1,-4,2,8);
  ctx.fillStyle=VAL_COL.goldD;ctx.fillRect(-5,-1,4,2);
  ctx.fillStyle=VAL_COL.gem;ctx.fillRect(-6,-1,2,2);
  if(glow>0){
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=glow*.55;
    ctx.fillStyle='#ff2a3a';ctx.fillRect(-1,-3.5,len+3,7);
    ctx.globalAlpha=glow*.35;ctx.fillStyle='#ff9a9a';ctx.fillRect(1,-5,len-1,10);
  }
  ctx.restore();
}

function valLimb(x0,y0,x1,y1,w,c,c2){
  const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/1.5));
  for(let i=0;i<=n;i++){
    const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
    ctx.fillStyle=c;ctx.fillRect(Math.round(x-w/2),Math.round(y-w/2),w,w);
  }
  if(c2){ctx.fillStyle=c2;ctx.fillRect(Math.round(x0-w/2),Math.round(y0-w/2),w,1)}
}

function drawValSprite(b,x,y,alpha,mini){
  const P=valPose(b),f=b.face||1,ph=b.walkPh||0,C=VAL_COL;
  x=Math.round(x);y=Math.round(y);
  const low=P.low,lean=P.lean*f;
  const moving=b.pose==='walk'||b.pose==='run',stride=b.pose==='run'?1.6:1,sw=Math.sin(ph*8)*3*stride;
  const R=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+(f>0?dx:-dx-w),y+dy+low,w,h)};
  const RU=(c,dx,dy,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+Math.round(lean*((-dy-13)/20))+(f>0?dx:-dx-w),y+dy+low,w,h)};
  ctx.save();ctx.globalAlpha=alpha;
  if(!mini){ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(x,y+1,12,3.5,0,0,7);ctx.fill()}
  if(b.p2&&!mini){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let i=0;i<16;i++){
      const tt=(time*1.1+i*.31)%1,ax=x+Math.sin(i*4.1+time*2)*11*(1-tt*.4),ay=y-4-tt*50;
      ctx.globalAlpha=alpha*(1-tt)*.85;ctx.fillStyle=i%3?'#ff3a3a':'#ff9a5a';ctx.fillRect(Math.round(ax),Math.round(ay),i%2?2:1,i%2?3:2);
    }
    ctx.globalAlpha=alpha*.3;ctx.drawImage(GLOW_RED,x-30,y-54,60,58);
    ctx.restore();
  }
  const capeTop=-30,capeLen=P.legs==='stand'?30:22;
  for(let k=0;k<capeLen;k++){
    const kk=k/capeLen,sway=Math.sin(time*3+k*.22)*P.capeAmp*kk,drag=-(P.capeDrag+(moving?2:0))*kk*3-lean*(1-kk)*.6;
    const wd=Math.round(17+k*.5),ox=Math.round(drag+sway-wd/2);
    const row=capeTop+k;
    ctx.fillStyle=C.capeD;ctx.fillRect(x+ox-1,y+row+low*(1-kk),wd+2,1);
    ctx.fillStyle=kk>.8?C.capeL:C.cape;ctx.fillRect(x+ox,y+row+low*(1-kk),wd,1);
    for(let fx=3;fx<wd-2;fx+=5){ctx.fillStyle=C.capeD;ctx.fillRect(x+ox+fx,y+row+low*(1-kk),1,1)}
    ctx.fillStyle=C.capeL;ctx.fillRect(x+ox,y+row+low*(1-kk),1,1);ctx.fillRect(x+ox+wd-1,y+row+low*(1-kk),1,1);
    if(k>=capeLen-2){ctx.fillStyle=C.gold;ctx.fillRect(x+ox,y+row+low*(1-kk),wd,1)}
  }
  if(P.legs==='stand'){
    const l1=moving?Math.max(0,sw):0,l2=moving?Math.max(0,-sw):0;
    R(C.armD,-6,-14,5,12);R(C.arm,-5,-14,4,11);R(C.armL,-5,-14,1,11);R(C.gold,-6,-9,5,1);R(C.armD,-7,-3-l2,7,3);R(C.gold,-7,-3-l2,7,1);
    R(C.armD,1,-14,5,12);R(C.arm,2,-14,4,11);R(C.armL,2,-14,1,11);R(C.gold,1,-9,5,1);R(C.armD,0,-3-l1,7,3);R(C.gold,0,-3-l1,7,1);
    R('#08060a',-7,-l2,7,1);R('#08060a',0,-l1,7,1);
  }else if(P.legs==='sit'){
    R(C.armD,-6,-10,12,4);R(C.arm,-5,-10,10,3);R(C.armD,3,-7,8,4);R(C.armD,-6,-7,8,4);R(C.gold,10,-7,1,4);R(C.gold,-6,-7,1,4);
  }else{
    R(C.armD,-7,-5,10,5);R(C.arm,-6,-5,9,3);R(C.gold,-7,-1,10,1);R(C.armD,3,-11,4,7);R(C.arm,4,-11,3,6);
  }
  RU(C.armD,-8,-19,16,7);RU(C.arm,-7,-19,14,6);RU(C.gold,-7,-19,14,1);RU(C.goldD,-7,-13,14,1);
  RU(C.armD,-8,-30,16,12);RU(C.arm,-7,-30,14,11);RU(C.armL,-7,-29,4,10);RU(C.armD,4,-30,3,11);
  for(let i=0;i<6;i++){RU(C.gold,-6+i,-29+i,1,1);RU(C.gold,5-i,-29+i,1,1)}
  RU(C.gold,-7,-30,14,1);RU(C.goldD,-1,-24,2,8);
  RU(C.gold,-3,-24,6,5);RU(C.armD,-2,-23,4,3);RU(C.gem,-1,-23,2,2);RU(C.goldL,-1,-23,1,1);
  RU(C.gold,-7,-14,14,2);RU(C.goldL,-1,-14,2,2);
  for(let i=-5;i<=5;i+=2){RU(C.armD,i,-32+(Math.abs(i)%4?0:1),2,3);RU(C.fur,i,-31+(Math.abs(i)%4?0:1),2,2)}
  RU(C.fur,-8,-30,16,2);RU('#6a6574',-7,-31,14,1);
  RU(C.armD,-13,-33,7,8);RU(C.arm,-12,-33,6,6);RU(C.gold,-12,-33,6,1);RU(C.gold,-13,-28,7,1);RU(C.goldD,-11,-31,1,3);RU(C.armD,-14,-35,3,3);RU(C.gold,-14,-35,3,1);
  RU(C.armD,6,-33,7,8);RU(C.arm,7,-33,6,6);RU(C.gold,7,-33,6,1);RU(C.gold,6,-28,7,1);RU(C.goldD,10,-31,1,3);RU(C.armD,11,-35,3,3);RU(C.gold,11,-35,3,1);
  const hy=-41+(P.head>0?P.head:0);
  RU(b.p2?'#d8a8b8':C.hairD,-6,hy+3,12,11);
  RU(C.hair,-5,hy+2,10,3);
  RU(C.skin,-4,hy+5,8,8);RU(C.skinD,-4,hy+12,8,1);RU(C.skinD,0,hy+9,1,2);
  RU(C.hair,-5,hy+4,10,2);RU(C.hair,-5,hy+4,2,9);RU(C.hair,3,hy+4,2,9);
  RU(C.hairD,-5,hy+7,1,6);RU(C.hairD,4,hy+7,1,6);
  RU('#2a1620',-3,hy+7,3,1);RU('#2a1620',1,hy+7,3,1);
  RU(C.eye,-3,hy+8,2,2);RU(C.eye,1,hy+8,2,2);RU('#ffd0d0',-3,hy+8,1,1);RU('#ffd0d0',1,hy+8,1,1);
  RU(C.gem,1,hy+10,1,2);
  RU(C.hair,-7,hy+10,3,17);RU(C.hair,4,hy+10,3,17);
  RU(C.hairD,-7,hy+12,1,14);RU(C.hairD,6,hy+12,1,14);RU(C.hairD,-5,hy+14,1,11);RU(C.hairD,4,hy+14,1,11);
  RU(C.hair,-8,hy+24,2,4);RU(C.hair,6,hy+24,2,4);RU(C.hair,-6,hy+26,2,3);RU(C.hair,4,hy+26,2,3);
  if(!b.noCrown){
  RU(C.goldD,-5,hy+1,10,3);RU(C.gold,-5,hy,10,3);RU(C.goldL,-5,hy,10,1);
  RU(C.gold,-5,hy-3,2,3);RU(C.gold,3,hy-3,2,3);RU(C.gold,-1,hy-5,2,5);RU(C.goldL,-1,hy-5,2,1);RU(C.gem,-1,hy-2,2,2);
  RU(C.goldD,-5,hy+2,10,1);
  }
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*(b.p2?.5:.22);ctx.fillStyle='#ff2030';
  ctx.fillRect(x+(f>0?-3:1)+Math.round(lean*.8),y+hy+low+8,4,2);ctx.restore();
  const shx=x+Math.round(lean*.6)+(f>0?7:-7),shy=y-26+low;
  if(P.planted){
    const hx=x+(f>0?9:-9)+Math.round(lean*.5),hyy=y-19+low;
    valLimb(shx,shy,hx,hyy,3,C.arm,C.gold);
    if(!b.noSword)drawValSwordAt(hx,hyy+1,Math.PI/2,P.glow,30);
    ctx.fillStyle=C.armD;ctx.fillRect(hx-2,hyy-2,4,4);ctx.fillStyle=C.gold;ctx.fillRect(hx-2,hyy-2,4,1);
  }else if(P.sa!==null){
    const sa=P.sa,hx=shx+Math.cos(sa)*7,hyy=shy+Math.sin(sa)*7;
    valLimb(shx,shy,hx,hyy,3,C.arm,C.gold);
    if(!b.noSword)drawValSwordAt(hx,hyy,sa,P.glow,b.p2?31:29);
    ctx.fillStyle=C.armD;ctx.fillRect(Math.round(hx-2),Math.round(hyy-2),4,4);ctx.fillStyle=C.gold;ctx.fillRect(Math.round(hx-2),Math.round(hyy-2),4,1);
  }
  const ox2=x+Math.round(lean*.6)+(f>0?-7:7),oy2=y-26+low;
  if(P.snap>0||P.arm){
    const hx=ox2+(f>0?-3:3),hyy=oy2-6-(P.arm?4:0);
    valLimb(ox2,oy2,hx,hyy,3,C.arm,C.gold);
    ctx.fillStyle=C.skin;ctx.fillRect(hx-2,hyy-3,4,4);
    if(P.snap>.35){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*Math.min(1,(P.snap-.35)*5);ctx.fillStyle='#ffd0d0';ctx.fillRect(hx-4,hyy-5,8,8);ctx.restore()}
  }else{
    valLimb(ox2,oy2,ox2+(f>0?-1:1),oy2+9,3,C.arm,C.gold);ctx.fillStyle=C.armD;ctx.fillRect(ox2+(f>0?-3:-1),oy2+8,4,4);
  }
  if(b.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*.55*(b.flash/.14);ctx.fillStyle='#ffffff';ctx.fillRect(x-12,y-46+low,24,46-low);ctx.restore()}
  ctx.restore();
}
