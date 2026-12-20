const RP_POS=[[132,218],[348,218],[84,164],[396,164]];
const RP_HP=44,RP_TIME=12,RP_RISE=1.1,RP_SINK=.8,RP_FULL=7;
const RP_TRIG=[240,176],RP_TRIG_R=34;
const RP_DIFF={speed:1,windup:1,hp:1};
const RP_SPAWNS=[[60,140],[420,140],[170,128],[310,128],[240,132],[46,198],[434,198],[170,172],[310,172],[240,188],[60,232],[420,232]];
const RP_ROUNDS=[
  {title:'THE FIRST SUMMONING',sub:'Foes you have already faced',
    variants:[[['husk',.2],['husk',.7],['wraith',4.5]],[['husk',.2],['stalker',.8],['husk',3],['wraith',5]],[['stalker',.2],['stalker',.8],['wraith',3.5],['husk',5.5]]]},
  {title:'THE SECOND SUMMONING',sub:'They come in pairs',
    variants:[[['stalker',.2],['stalker',.8],['husk',2],['wraith',6]],[['stalker',.2],['husk',.8],['wraith',2.8],['wraith',6.8]],[['stalker',.2],['stalker',.8],['husk',1.8],['wraith',3.5],['wraith',7]]]},
  {title:'THE THIRD SUMMONING',sub:'The veil gives up its heavy things',
    variants:[[['brute',.2],['husk',2],['wraith',6]],[['brute',.2],['stalker',2.5],['wraith',5],['husk',3.5]],[['brute',.2],['wraith',4],['wraith',7],['stalker',3]]]},
  {title:'THE FINAL SUMMONING',sub:'Everything you have slain returns',
    variants:[[['brute',.2],['wraith',4.5],['wraith',7.5]],[['brute',.2],['stalker',2.5],['wraith',4.5],['wraith',7.5]],[['brute',.2],['husk',2],['stalker',3],['wraith',5],['wraith',8]]]}
];
const RP_PORTAL=.9,RP_APART=52,RP_FAR=130;
const RP_END=9.2;
const reaperOn=()=>ruinsOn()&&run.plan[run.index].kind==='reaper';
const rpUp=p=>p.state==='weak'||p.state==='shown'||p.state==='regen';
const rpVariant=R=>Math.min(2,R.fails);
const rpTT=()=>run.phase==='reaperintro'?run.t*(RP_FULL/run.introLen):RP_FULL;

function reaperFresh(){
  return {D:0,fails:0,stage:'wait',t:0,on:false,circle:0,eyes:false,timer:0,tick:0,heart:0,portals:[],queue:[],announced:false,
    pillars:RP_POS.map(([x,y])=>({x,y,hp:RP_HP,max:RP_HP,state:'hidden',vis:0,hitT:0,flash:0}))};
}
function reaperSolids(R){
  const base=room.solidBase||(room.solidBase=room.solid);
  room.solid=base.concat(R.pillars.filter(p=>rpUp(p)&&p.vis>.5).map(p=>[p.x,p.y-3,11]));
}
function reaperEnter(){
  run.reaper=reaperFresh();
  reaperSolids(run.reaper);
  run.reaperEndT=0;
}
function reaperWatch(){
  const R=run.reaper;
  if(R&&!R.on&&len(player.x-RP_TRIG[0],player.y-RP_TRIG[1])<RP_TRIG_R)beginReaper();
}
function beginReaper(){
  const R=run.reaper;
  play('gate',.7);shake=Math.max(shake,4);
  burst(player.x,player.y,'#8a7ab0',12,60);
  keys.clear();
  run.phase='reaperintro';run.t=0;
  run.introShort=!!run.reaperSeen;run.introLen=run.introShort?2.6:RP_FULL;
  R.on=true;R.stage='intro';R.t=0;
}
function skipReaperIntro(){
  if(run.phase==='reaperintro'&&run.t>.3&&run.t<run.introLen-.05)run.t=run.introLen-.05;
  else if(run.phase==='reaperend'&&run.t>.8&&run.t<RP_END-.05)run.t=RP_END-.05;
}
function reaperIntroUpdate(){
  const R=run.reaper,t=rpTT();
  updateFx();ruinsDoorsUpdate();
  R.heart+=DT;
  R.circle=clamp((t-1)/1.4,0,1);
  if(t>1&&!R.c1){R.c1=true;play('windup',.4);ring(240,176,60,'#8a7ab0',.8)}
  if(t>2&&!R.f1){R.f1=true;R.flash=1;ring(240,76,60,'#8a7ab0',.9);burst(240,76,'#8a7ab0',20,80);shake=Math.max(shake,3);play('slam',.55)}
  if(t>3.6&&!R.eyes){R.eyes=true;ring(240,72,44,'#b9a6ff',.7);shake=Math.max(shake,2);play('windup',.55)}
  for(let i=0;i<4;i++){
    const p=R.pillars[i];
    if(t>4.2+i*.45&&p.state==='hidden'){p.state='shown';ring(p.x,p.y-4,30,'#a88cff',.5);burst(p.x,p.y,'#3b4054',12,60);play('slam',.3);shake=Math.max(shake,2)}
  }
  if(R.flash>0)R.flash=Math.max(0,R.flash-DT*2.2);
  for(const p of R.pillars)if(rpUp(p))p.vis=Math.min(1,p.vis+DT/RP_RISE);
  reaperSolids(R);
  if(run.t>=run.introLen){
    for(const p of R.pillars)if(p.state==='hidden'){p.state='shown'}
    for(const p of R.pillars)if(rpUp(p))p.vis=1;
    R.circle=1;R.eyes=true;R.flash=0;
    run.phase='fight';run.t=0;run.reaperSeen=true;
    reaperGap(R);
    run.banner=null;
  }
}
function reaperGap(R){
  for(const p of R.pillars)if(p.state==='shown'||p.state==='regen')p.state='hidden';
  R.stage='gap';R.t=0;R.announced=false;
}
function reaperRoundBanner(R){
  const r=RP_ROUNDS[R.D];
  run.banner={text:`ROUND ${R.D+1} OF 4`,sub:r.title+' - '+(R.fails?'The Reaper is not finished with you':r.sub),t:2.2};
}
function reaperQueue(R){
  R.queue=RP_ROUNDS[R.D].variants[rpVariant(R)].map(([kind,at])=>({kind,at})).sort((a,b)=>a.at-b.at);
}
function reaperPickSpot(R,kind){
  const taken=R.portals.map(p=>[p.x,p.y]).concat(enemies.filter(e=>e.state!=='dead').map(e=>[e.x,e.y]));
  const wr=R.portals.filter(p=>p.kind==='wraith').map(p=>[p.x,p.y]).concat(enemies.filter(e=>e.state!=='dead'&&e.kind==='wraith').map(e=>[e.x,e.y]));
  let best=null,bd=-1;const good=[];
  for(const [x,y] of RP_SPAWNS){
    const dp=len(x-player.x,y-player.y);
    if(taken.some(t=>len(t[0]-x,t[1]-y)<RP_APART))continue;
    if(dp>bd){bd=dp;best=[x,y]}
    if(dp>=RP_FAR)good.push([x,y,dp]);
  }
  if(!good.length)return best||RP_SPAWNS[Math.floor(Math.random()*RP_SPAWNS.length)];
  if(kind==='wraith'){
    good.forEach(g=>{g[2]=wr.length?Math.min(...wr.map(w=>len(w[0]-g[0],w[1]-g[1]))):g[2]});
    good.sort((a,b)=>b[2]-a[2]);return good[Math.floor(Math.random()*Math.min(2,good.length))];
  }
  return good[Math.floor(Math.random()*good.length)];
}
function reaperFail(){
  const R=run.reaper,pl=R.pillars[R.D];
  R.fails++;
  pl.state='hidden';pl.hp=pl.max;pl.flash=0;pl.hitT=0;
  ring(pl.x,pl.y-20,34,'#8a7ab0',.6);burst(pl.x,pl.y-20,'#8a7ab0',14,70);play('block',.6);shake=Math.max(shake,3);
  let sub='No pillar had been shattered. Nothing was undone.';
  if(R.D>0){
    R.D--;
    const q=R.pillars[R.D];
    q.state='regen';q.hp=q.max;q.vis=0;q.flash=0;
    ring(q.x,q.y-20,40,'#a88cff',.7);burst(q.x,q.y,'#3b4054',16,70);play('windup',.5);
    sub=`Pillar ${R.D+1} is restored. Earlier pillars remain broken.`;
  }
  run.banner={text:'THE PILLAR HOLDS',sub,big:true,t:3};
  R.stage='fail';R.t=0;
}
function reaperStep(){
  const R=run.reaper;
  R.t+=DT;R.heart+=DT;
  for(const p of R.pillars){
    p.hitT=Math.max(0,p.hitT-DT);p.flash=Math.max(0,p.flash-DT*4);
    p.vis=rpUp(p)?Math.min(1,p.vis+DT/RP_RISE):Math.max(0,p.vis-DT/RP_SINK);
  }
  reaperSolids(R);
  if(R.stage==='gap'){
    if(!R.announced){R.announced=true;reaperRoundBanner(R)}
    if(R.t>=(R.D===0&&!R.fails?1.6:2.4)){R.stage='summon';R.t=0;R.announced=false;reaperQueue(R);play('windup',.35)}
    return;
  }
  if(R.stage==='summon'||R.stage==='fight'){
    while(R.queue.length&&R.t>=R.queue[0].at){
      const q=R.queue.shift();
      const [x,y]=reaperPickSpot(R,q.kind);
      R.portals.push({kind:q.kind,x,y,t:0});
      ring(x,y,22,'#8a7ab0',.5);play('alert',.3);
      if(q.kind==='brute')shake=Math.max(shake,2);
    }
    for(const p of R.portals)p.t+=DT;
    const ready=R.portals.filter(p=>p.t>=RP_PORTAL);
    for(const p of ready){
      R.portals.splice(R.portals.indexOf(p),1);
      enemies.push(newEnemy(p.kind,p.x,p.y,RP_DIFF));
      ring(p.x,p.y,30,'#b9a6ff',.5);burst(p.x,p.y,'#8a7ab0',14,60);
      if(p.kind==='brute'){shake=Math.max(shake,3);play('slam',.45)}else play('alert',.35);
    }
    if(!R.queue.length&&!R.portals.length&&R.stage==='summon')R.stage='fight';
    if(R.stage==='fight'&&!alive().length&&player.state!=='dead'){
      R.stage='rise';R.t=0;
      const pl=R.pillars[R.D];pl.state='weak';pl.vis=0;pl.hp=pl.max;
      run.banner={text:'A PILLAR RISES',sub:'Shatter it before the veil closes',big:true,t:2.4};
      ring(pl.x,pl.y-4,34,'#ffe29a',.7);play('pick',.4);
    }
    return;
  }
  if(R.stage==='rise'){
    const pl=R.pillars[R.D];
    if(pl.vis>=1){
      R.stage='timer';R.t=0;R.timer=RP_TIME;R.tick=Math.ceil(RP_TIME);
      ring(pl.x,pl.y-20,38,'#ffe29a',.7);burst(pl.x,pl.y-20,'#ffe29a',14,70);play('windup',.45);
    }
    return;
  }
  if(R.stage==='timer'){
    R.timer=Math.max(0,R.timer-DT);
    const c=Math.ceil(R.timer);
    if(c<R.tick){R.tick=c;if(c<=3&&c>0)play('alert',.35)}
    if(R.timer<=0)reaperFail();
    return;
  }
  if(R.stage==='won'){
    if(R.t>=1.8){
      if(R.D>=4){reaperBeginEnd();return}
      reaperGap(R);
    }
    return;
  }
  if(R.stage==='fail'){
    if(R.t>=3)reaperGap(R);
  }
}
function reaperStrike(p,c){
  const R=run.reaper;if(!R||R.stage!=='timer')return;
  for(const pl of R.pillars){
    if(pl.state!=='weak'||pl.vis<1||p.hitSet.has(pl))continue;
    if(!arcContains(p.x,p.y,p.dir,c.reach,c.arc*Math.PI/180,pl.x,pl.y-6,12))continue;
    p.hitSet.add(pl);
    const dmg=swingDamage(p.combo);
    pl.hp-=dmg;pl.flash=1;pl.hitT=.2;
    spark(pl.x-Math.cos(p.dir)*5,pl.y-14-Math.sin(p.dir)*5,p.dir,c.finisher?1.6:1.1);
    burst(pl.x,pl.y-14,'#ffe29a',c.finisher?12:7,70);number(pl.x,pl.y-46,dmg,c.finisher?'#ffd682':'#ffeab3',c.finisher);
    play('hit',.7);shake=Math.max(shake,c.finisher?3:1.6);freeze=Math.max(freeze,c.finisher?.09:.05);
    if(c.finisher)run.stats.finishers++;
    if(pl.hp<=0){
      pl.hp=0;pl.state='dead';R.D++;R.stage='won';R.t=0;
      reaperSolids(R);
      ring(pl.x,pl.y-14,48,'#ffe29a',.6);ring(pl.x,pl.y-14,28,'#ffffff',.4);burst(pl.x,pl.y-16,'#ffe29a',26,110);burst(pl.x,pl.y-10,'#3b4054',20,90);
      play('slam',.6);play('kill',.6);shake=Math.max(shake,6);freeze=Math.max(freeze,.14);
      run.banner={text:`PILLAR ${R.D} OF 4 SHATTERED`,t:1.8};
    }
  }
}
function reaperBeginEnd(){
  const R=run.reaper;
  R.stage='done';
  enemies=[];bolts=[];pending=[];
  run.phase='reaperend';run.t=0;keys.clear();
  rs(run.index).cleared=true;run.stats.cleared++;
  run.banner=null;
}
function reaperEndUpdate(){
  const t=run.t,R=run.reaper;
  updateFx();R.heart+=DT;
  if(t>1.6&&!R.e1){R.e1=true;ring(240,72,50,'#b9a6ff',.8);shake=Math.max(shake,3);play('windup',.6)}
  if(t>3.4&&!R.e2){R.e2=true;ring(240,72,70,'#ffffff',.9);shake=Math.max(shake,4);play('slam',.5)}
  if(t>3.4&&t<6.4&&Math.random()<.5)fx.push({type:'p',x:240+rand(-18,18),y:62+rand(-10,24),vx:rand(-10,10),vy:rand(-40,-14),life:.9,max:.9,color:Math.random()<.5?'#b9a6ff':'#e8dfff'});
  if(t>=RP_END){
    if(run.phase==='reaperend'){run.ending='reaper';valAfterReaper()}
  }
}
function reaperAlpha(){
  const R=run.reaper;
  if(!R||!R.on)return 0;
  if(run.phase==='reaperintro')return clamp((rpTT()-2)/1.6,0,1)*.85;
  if(run.phase==='reaperend'){
    const t=run.t;
    return t<3.4?.85:clamp(1-(t-3.4)/2.6,0,1)*.85;
  }
  return .85;
}
function reaperEyes(){
  const R=run.reaper;
  if(run.phase==='reaperend')return run.t>1.6?2:1;
  return R&&R.eyes?2:1;
}
function drawReaperFigure(cx,cy,a,eyes,t){
  if(a<=0)return;
  const bob=Math.sin(t*1.3)*2,y0=cy+bob,sway=Math.sin(t*.9)*1.5;
  ctx.save();ctx.globalAlpha=a;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.55;ctx.drawImage(GLOW_VIOLET,cx-70,y0-70,140,120);ctx.restore();
  const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(cx+x),Math.round(y0+y),w,h)};
  R(-23,-8,46,3,'#0c0816');
  for(let row=0;row<46;row++){
    const k=row/46,half=Math.round(11+k*13+Math.sin(row*.5+t*1.6)*1.2);
    const x=-half+Math.round(sway*k);
    R(x,-30+row,half*2,1,row%7===0?'#241a3a':'#171124');
    R(x,-30+row,2,1,'#3d2f63');R(x+half*2-2,-30+row,2,1,'#0c0816');
  }
  for(let i=0;i<8;i++){
    const hx=-24+i*6.2+Math.round(sway),len2=3+((i*5)%4)+Math.round(Math.sin(t*2+i)*1.4);
    R(hx,16,5,len2,'#171124');
  }
  R(-9,-46,18,18,'#171124');R(-11,-42,22,14,'#171124');R(-7,-48,14,3,'#241a3a');R(-9,-46,2,16,'#3d2f63');
  R(-6,-42,12,11,'#05030a');
  const ec=eyes>=2?'#ffe29a':'#b9a6ff';
  R(-4,-38,3,2,ec);R(1,-38,3,2,ec);
  if(eyes>=2){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.6;ctx.drawImage(GLOW_WARM,cx-14,y0-52,28,24);ctx.restore()}
  R(-6,-24,12,3,'#241a3a');
  R(15,-60,2,92,'#4a3d6b');R(16,-60,1,92,'#6a5a94');
  R(17,-64,4,3,'#cfc8e8');R(21,-66,5,3,'#cfc8e8');R(26,-65,5,3,'#e8dfff');R(30,-62,4,3,'#e8dfff');R(33,-58,3,4,'#cfc8e8');R(18,-62,12,1,'#8a7ab0');
  R(8,-20,8,3,'#cfc8e8');R(8,-16,3,5,'#cfc8e8');R(12,-23,4,2,'#e8dfff');
  R(-16,-14,8,3,'#cfc8e8');R(-16,-10,3,5,'#8a7ab0');
  ctx.restore();
}

function drawReaperCircle(R){
  const k=R.circle;if(k<=0)return;
  const pulse=.8+.2*Math.sin(time*2);
  ctx.save();ctx.lineWidth=1;
  const rings=[[118,64,'120,96,190',.5],[124,68,'120,96,190',.3],[74,40,'180,166,230',.3]];
  for(const [rx,ry,c,a] of rings){
    ctx.strokeStyle=`rgba(${c},${a*k*pulse})`;ctx.beginPath();ctx.ellipse(240,176,rx*(.4+.6*k),ry*(.4+.6*k),0,0,7);ctx.stroke();
  }
  ctx.fillStyle=`rgba(200,184,255,${.5*k*pulse})`;
  for(let i=0;i<8;i++){const a=i*.785+.39+time*.15;ctx.fillRect(Math.round(240+Math.cos(a)*74*k),Math.round(176+Math.sin(a)*40*k),2,2)}
  ctx.fillStyle=`rgba(200,184,255,${.4*k})`;ctx.fillRect(238,172,5,1);ctx.fillRect(240,170,1,12);
  for(const p of R.pillars){
    if(p.state==='dead'||!rpUp(p))continue;
    ctx.strokeStyle=`rgba(160,140,230,${.5*p.vis})`;ctx.beginPath();ctx.ellipse(p.x,p.y+2,18,8,0,0,7);ctx.stroke();
  }
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25*k*pulse;ctx.drawImage(GLOW_VIOLET,160,128,160,96);
  ctx.restore();
}
function rpTendril(x1,y1,x2,y2,col,amp,seed){
  ctx.save();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x1,y1);
  const n=10;
  for(let s=1;s<=n;s++){
    const k=s/n,jx=Math.sin(time*(amp>2.5?9:3)+seed*2+s*1.7)*amp*Math.sin(k*Math.PI),jy=Math.cos(time*2.4+s+seed)*1.5*Math.sin(k*Math.PI);
    ctx.lineTo(x1+(x2-x1)*k+jx,y1+(y2-y1)*k+jy);
  }
  ctx.stroke();ctx.restore();
}
function drawReaperBack(){
  if(!reaperOn()||!run.reaper)return;
  const R=run.reaper;
  drawReaperCircle(R);
  const a=reaperAlpha();
  if(a<=0)return;
  const veil=ctx.createLinearGradient(0,44,0,100);veil.addColorStop(0,'rgba(10,6,22,0)');veil.addColorStop(1,`rgba(40,24,80,${.25*a/.85})`);
  ctx.fillStyle=veil;ctx.fillRect(16,44,448,56);
  for(let i=0;i<16;i++){
    const x=(i*31+time*8*(1+i%3*.3))%448+16,y=48+((i*17+time*(6+i%4*2))%44);
    ctx.globalAlpha=(.25+.2*Math.sin(time*2+i))*a/.85;ctx.fillStyle='#b9a6ff';ctx.fillRect(Math.round(x),Math.round(y),1,1);
  }
  ctx.globalAlpha=1;
  drawReaperFigure(240,76,a,reaperEyes(),R.heart);
  if(run.phase==='reaperend'&&run.t>3.4){
    const k=clamp((run.t-3.4)/2.6,0,1);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-k)*.5;ctx.drawImage(GLOW_WARM,170,10,140,100);ctx.restore();
  }
  if(run.phase==='reaperend')return;
  R.pillars.forEach((p,i)=>{
    if(!rpUp(p)||p.vis<=.2)return;
    const weak=p.state==='weak';
    rpTendril(240+(i%2?1:-1)*8,84,p.x,p.y-42,weak?'rgba(255,226,154,.55)':'rgba(138,122,176,.32)',weak?3:2.2,i);
  });
  for(const q of R.portals)rpTendril(240,84,q.x,q.y-6,'rgba(138,122,176,.28)',2,q.x*.01);
  ctx.globalAlpha=1;
}
function drawRPillar(p,i){
  const x=p.x,y=p.y,R=run.reaper;
  if(p.state==='dead'){
    px(ctx,'rgba(0,0,0,.4)',x-13,y+1,26,4);
    const cols=['#2b3043','#3b4054','#4d536b','#666d88'];
    for(let k=0;k<7;k++){
      const dx=((k*37)%22)-11,dy=((k*13)%6)-3,sz=3+k%3;
      px(ctx,'#0b0a12',x+dx-1,y+dy-1,sz+2,sz+2);px(ctx,cols[k%4],x+dx,y+dy,sz,sz);
    }
    return;
  }
  if(p.vis<=.01)return;
  const weak=p.state==='weak',full=p.vis>=1;
  const flash=p.flash,shake2=p.hitT>0?(Math.random()*2-1):0;
  const bx=Math.round(x-8+shake2),off=Math.round((1-p.vis)*52);
  ctx.globalAlpha=Math.min(1,p.vis*2);px(ctx,'rgba(0,0,0,.45)',x-12,y,24,4);ctx.globalAlpha=1;
  ctx.save();ctx.beginPath();ctx.rect(x-34,y-90,68,92);ctx.clip();ctx.translate(0,off);
  px(ctx,'#0b0a12',bx-4,y-6,24,8);px(ctx,'#3b4054',bx-3,y-5,22,6);px(ctx,'#565d76',bx-3,y-5,22,1);
  px(ctx,'#0b0a12',bx-1,y-42,18,38);
  px(ctx,flash>0?'#6a7090':'#3b4054',bx,y-41,16,36);
  px(ctx,'#565d76',bx,y-41,2,36);px(ctx,'#2b3043',bx+13,y-41,3,36);
  px(ctx,'#0b0a12',bx-3,y-48,22,7);px(ctx,'#4d536b',bx-2,y-47,20,5);px(ctx,'#666d88',bx-2,y-47,20,1);
  const cr=weak?1-p.hp/p.max:0;
  const rune=weak?'#ffe29a':'#8a7ab0';
  const pulse=weak?.6+.4*Math.sin(time*7):.55+.15*Math.sin(time*2+i);
  ctx.globalAlpha=pulse;
  px(ctx,rune,bx+6,y-36,4,2);px(ctx,rune,bx+4,y-30,8,2);px(ctx,rune,bx+7,y-26,2,6);px(ctx,rune,bx+4,y-18,8,2);px(ctx,rune,bx+6,y-14,4,2);
  ctx.globalAlpha=1;
  if(cr>.2)px(ctx,'#0b0a12',bx+3,y-38,1,12);
  if(cr>.45){px(ctx,'#0b0a12',bx+10,y-30,1,14);px(ctx,'#0b0a12',bx+4,y-24,5,1)}
  if(cr>.7){px(ctx,'#0b0a12',bx+2,y-18,1,14);px(ctx,'#0b0a12',bx+11,y-40,1,10)}
  if(flash>0){ctx.globalAlpha=flash*.5;px(ctx,'#ffffff',bx,y-41,16,36);ctx.globalAlpha=1}
  ctx.restore();
  if(weak){
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=(.5+.25*Math.sin(time*6))*p.vis;ctx.drawImage(GLOW_WARM,x-30,y-62,60,60);
    ctx.restore();
  }else{
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.18+.06*Math.sin(time*2+i))*p.vis;ctx.drawImage(GLOW_VIOLET,x-24,y-56,48,52);ctx.restore();
  }
  if(weak&&full&&R.stage==='timer'){
    const b=Math.floor(time*4)%2;
    ctx.fillStyle='#ffe29a';
    for(let k=0;k<4;k++){ctx.fillRect(x-4+k,y-64-b+k,1,2);ctx.fillRect(x+3-k,y-64-b+k,1,2)}
    const w=Math.round(24*clamp(p.hp/p.max,0,1));
    px(ctx,'#08070c',x-14,y+6,28,5);px(ctx,'#3a3044',x-13,y+7,26,3);px(ctx,'#16111c',x-12,y+8,24,1);px(ctx,'#ffe29a',x-12,y+8,w,1);px(ctx,'#e0b866',x-12,y+7,w,1);
    const low=R.timer<=3;
    text(String(Math.ceil(R.timer)),x,y-72-b,low?12:10,low&&Math.floor(time*6)%2?'#ff7a7a':'#ffe29a');
  }
}
function drawReaperPortals(){
  if(!reaperOn()||!run.reaper)return;
  for(const p of run.reaper.portals){
    const k=clamp(p.t/RP_PORTAL,0,1);
    ctx.save();
    ctx.globalAlpha=.25+.5*k;ctx.strokeStyle='#b9a6ff';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(p.x,p.y,20*k+4,10*k+2,0,0,7);ctx.stroke();
    ctx.globalAlpha=.18+.3*k;ctx.fillStyle='#1a1030';ctx.beginPath();ctx.ellipse(p.x,p.y,16*k+2,8*k+1,0,0,7);ctx.fill();
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4*k;ctx.drawImage(GLOW_VIOLET,p.x-26,p.y-26,52,40);
    ctx.restore();
    ctx.globalAlpha=.4+.6*k;
    const col=p.kind==='wraith'?'#9fd8ff':p.kind==='brute'?'#ff9a7a':p.kind==='stalker'?'#ffd682':'#d9d4c2';
    for(let i=0;i<4;i++){const a=time*3+i*1.57;px(ctx,col,p.x+Math.cos(a)*14*(1-k*.4),p.y-4-k*10+Math.sin(a)*6,1,1)}
    ctx.globalAlpha=1;
  }
}
function drawReaperHud(){
  if(!reaperOn()||!run.reaper)return;
  const R=run.reaper;
  if(!R.on||run.phase==='reaperend'||run.phase==='reaperintro'&&!run.introShort)return;
  text('THE GRAND REAPER',240,12,8,'#b9a6ff');
  for(let i=0;i<4;i++){
    const x=222+i*12,dead=R.pillars[i].state==='dead',weak=R.pillars[i].state==='weak';
    px(ctx,'#0d0a14',x-1,19,10,10);
    px(ctx,dead?'#ffe29a':weak?(Math.floor(time*4)%2?'#ffe29a':'#8a7ab0'):'#37405a',x,20,8,8);
    if(dead){px(ctx,'#0d0a14',x+2,22,4,4)}
  }
  if(R.stage==='rise'||R.stage==='timer'){
    const k=R.stage==='timer'?clamp(R.timer/RP_TIME,0,1):1,low=R.stage==='timer'&&R.timer<=3;
    ctx.globalAlpha=.65+.35*Math.sin(time*4);
    text(R.stage==='timer'?(touchMode?'TAP TO STRIKE THE GLOWING PILLAR':'STRIKE THE GLOWING PILLAR'):'THE PILLAR RISES',240,233,9,'#ffe29a');
    ctx.globalAlpha=1;
    px(ctx,'#08070c',178,238,124,7);px(ctx,'#3a3044',179,239,122,5);
    const col=low?(Math.floor(time*6)%2?'#ff7a7a':'#c2453a'):'#ffe29a';
    px(ctx,col,180,240,Math.round(120*k),3);
    if(R.stage==='timer')text(R.timer.toFixed(1)+'s',240,257,8,low?'#ff9a9a':'#d6cdb8');
  }
}
function drawReaperIntro(){
  const t=rpTT(),len2=RP_FULL,R=run.reaper;
  const bars=clamp(t/.6,0,1)*clamp((len2-t)/.4,0,1)*24;
  box('#05030a',0,0,W,bars);box('#05030a',0,H-bars,W,bars);
  const dim=clamp((t-.5)/.8,0,1)*clamp((len2-t)/.5,0,1);
  if(dim>0){
    const g=ctx.createRadialGradient(240,76,40,240,76,240);
    g.addColorStop(0,'rgba(0,0,5,0)');g.addColorStop(1,`rgba(0,0,8,${.6*dim})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  if(R&&R.flash>0){ctx.fillStyle=`rgba(225,215,255,${R.flash*.5})`;ctx.fillRect(0,0,W,H)}
  const ta=clamp((t-5.4)/.6,0,1)*clamp((len2-t)/.4,0,1);
  if(ta>0){
    ctx.globalAlpha=ta;
    spacedText('THE GRAND REAPER',240,168,20,4,'#e4dcf4',null,1);
    box('#6a5a94',130,176,220,1);box('#b9a6ff',238,174,4,5);
    text('He does not fight. He remembers what you have slain.',240,192,9,'#cbbfe6');
    text('Defeat each summoning. Shatter the pillar before the veil closes.',240,206,8,'#ffe29a');
    ctx.globalAlpha=1;
  }
  if(run.t>.8&&run.t<run.introLen-.3)text(touchMode?'TAP TO SKIP':'ENTER TO SKIP',466,H-30+(bars<20?8:0),7,'#7c7a90','right');
}
function drawReaperEnd(){
  const t=run.t,len2=RP_END;
  const bars=clamp(t/.6,0,1)*clamp((len2-t)/.5,0,1)*24;
  box('#05030a',0,0,W,bars);box('#05030a',0,H-bars,W,bars);
  const fl=t>3.4&&t<4.2?(1-(t-3.4)/.8)*.55:0;
  if(fl>0){ctx.fillStyle=`rgba(255,250,235,${fl})`;ctx.fillRect(0,0,W,H)}
  const ta=clamp((t-5.4)/.8,0,1)*clamp((len2-t)/.6,0,1);
  if(ta>0){
    ctx.globalAlpha=ta;
    spacedText('THE GRAND REAPER IS GONE',240,176,16,3,'#f0e6c8',null,1);
    box('#8a6a3b',140,184,200,1);box('#e0b866',238,182,4,5);
    text('Four pillars broken. The vigil is over.',240,202,9,'#d6cdb8');
    ctx.globalAlpha=1;
  }
  if(t>.8&&t<len2-.3)text(touchMode?'TAP TO SKIP':'ENTER TO SKIP',466,H-30+(bars<20?8:0),7,'#7c7a90','right');
}

function paintReaperArena(g){
  for(let i=0;i<26;i++){
    const x=24+((i*47)%430),y=48+((i*29)%42);
    px(g,i%3?'rgba(138,122,176,.35)':'rgba(200,184,255,.5)',x,y,1,1);
  }
  for(let a=0;a<6.3;a+=.02){
    px(g,'rgba(100,80,160,.22)',240+Math.cos(a)*150,70+Math.sin(a)*18,1,1);
    px(g,'rgba(100,80,160,.16)',240+Math.cos(a)*118,70+Math.sin(a)*13,1,1);
  }
  for(const [x,y] of [[60,236],[420,236],[44,160],[436,160]]){
    px(g,'#0b0a12',x-2,y-6,5,9);px(g,'#cfc3c6',x-1,y-5,3,7);px(g,'#f1e8f0',x-1,y-5,1,7);
  }
}
