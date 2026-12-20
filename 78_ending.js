const END_CARD_LINES=['A kingdom built upon fear has finally found its silence.','King Valdrek is no more.','The throne stands empty.','And the journey... is over.'];
const END_CARD_AT=[4,7.4,10.8,14.2];
const END_LEN={card:24.5,credits:12.4};
const POST_ITEMS=[
  {id:'pmenu',label:'RETURN TO MAIN MENU',x:140,y:190,w:200,h:24},
  {id:'pj2',label:'BEGIN JOURNEY 2',x:140,y:220,w:200,h:24}
];
const easeIO=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

function valBeginEnd(){
  const V=run.val,b=V.boss;
  valClean();
  b.ai='dead';b.dead=true;b.hp=0;b.vis=1;b.noSword=false;b.noCrown=false;
  valSetPose(b,'hit',.4);
  run.phase='valend';run.t=0;V.line=null;V.ac.pend=false;V.vtitle=0;V.title=0;V.barA=V.barA||1;
  player.abuf=0;player.dbuf=0;player.vx=0;player.vy=0;player.state='move';
  player.aim=Math.atan2(b.y-player.y,b.x-player.x);
  V.E={stage:0,st:0,fresh:journeyUnlock(),flags:{},sel:0};
  V.drop={sword:null,crown:null};
  V.out=0;V.ambT=9999;V.flash=.8;
  valMusic('hush');
  valSfx('kill',.9,.1);valSfx('slam',.8,.1);shake=Math.max(shake,9);
  ring(b.x,b.y-14,54,'#ffd0d0',.8);ring(b.x,b.y-14,30,'#ff4455',.6);burst(b.x,b.y-16,'#ff4455',34,110);
}

function endDropTick(d){
  if(!d||d.landed)return;
  d.vz-=520*DT;d.z+=d.vz*DT;d.x+=d.vx*DT;d.y+=d.vy*DT;d.ang+=d.spin*DT;
  if(d.z<=0){
    d.z=0;
    if(d.bounce<2&&Math.abs(d.vz)>34){d.vz=-d.vz*.38;d.vx*=.5;d.vy*=.5;d.spin*=.35;d.bounce++;play(d.kind==='sword'?'slam':'pick',d.kind==='sword'?.4:.3)}
    else{d.landed=true;d.vz=0;d.vx=0;d.vy=0;d.spin=0;if(d.kind==='sword')d.ang=.35}
  }
}

function endCam(zoom,fx,fy){
  const V=run.val;V.cam={z:zoom,fx,fy};
}

function valEndUpdate(){
  const V=run.val,b=V.boss,E=V.E;
  if(!E){valEnterStage(1);return}
  if(E.stage>=1){endStageUpdate();return}
  const t=run.t,F=E.flags;
  run.fade=t<27?Math.max(0,run.fade-DT/(run.fadeInLen||.35)):clamp((t-27)/1.8,0,1);
  if(t<.2)return;
  valTick(b);updateFx();valRadiiTick();
  V.flash=Math.max(0,V.flash-DT*1.4);
  if(!F.sw&&t>=.3){
    F.sw=1;b.noSword=true;b.p2=false;
    V.drop.sword={kind:'sword',x:b.x+8,y:b.y+2,z:20,vx:62,vy:14,vz:150,ang:-.6,spin:11,bounce:0,landed:false};
    valSfx('alert',.5,.1);shake=Math.max(shake,4);
  }
  if(!F.kn&&t>=1.0){F.kn=1;valSetPose(b,'kneel',.5)}
  if(!F.cr&&t>=1.3){
    F.cr=1;b.noCrown=true;
    V.drop.crown={kind:'crown',x:b.x-3,y:b.y+3,z:40,vx:-14,vy:6,vz:40,ang:0,spin:0,bounce:0,landed:false};
  }
  endDropTick(V.drop.sword);endDropTick(V.drop.crown);
  V.bars=toward(V.bars,1,DT*1.4);
  V.glow=toward(V.glow,0,DT*.6);V.warnT=0;V.beam=null;V.snap=null;
  valBarTick(t>.8?0:1);
  const bx=clamp(b.x,126,354),by=clamp(b.y-14,80,190);
  if(t>=1.6&&t<13.6){const k=easeIO(clamp((t-1.6)/1.8,0,1));endCam(1+1.1*k,240+(bx-240)*k,135+(by-135)*k)}
  else if(t>=13.6){const k=easeIO(clamp((t-13.6)/6,0,1));endCam(2.1-1.1*k,bx+(240-bx)*k,by+(135-by)*k)}
  if(!F.l1&&t>=3.6){F.l1=1;valLineSet(VAL_LINES.end1,3.6,18)}
  if(!F.l2&&t>=7.8){F.l2=1;valLineSet(VAL_LINES.end2,4,18)}
  if(t>=12.4){
    if(!F.van){F.van=1;ring(b.x,b.y-14,36,'#c8343e',.9);valSfx('alert',.35,.1)}
    b.vis=clamp(1-(t-12.4)/2.6,0,1);
    if(b.vis>0)for(let i=0;i<3;i++)fx.push({type:'p',x:b.x+rand(-9,9),y:b.y-rand(4,34),vx:rand(-10,10),vy:rand(-46,-14),life:1.1,max:1.1,color:Math.random()<.6?'#c8343e':'#ff6a70'});
  }
  if(t>=15){
    V.out=clamp((t-15)/9,0,1);
    for(let i=0;i<VAL_TORCHES.length;i++){
      if(!F['t'+i]&&valLit(i)<=0){F['t'+i]=1;const T=VAL_TORCHES[i];burst(T[0],T[1]-12,'#6a6574',7,28)}
    }
  }
  if(t>=28.8)valEnterStage(1);
}

function valEnterStage(n){
  const V=run.val,E=V.E||(V.E={stage:0,st:0,fresh:false,flags:{},sel:0});
  if(n>=1&&E.stage===0){
    V.vic=true;V.line=null;V.dom='normal';V.rx=VAL_C.normal[0];V.ry=VAL_C.normal[1];V.cam={z:1,fx:240,fy:135};
    V.barA=0;V.bars=0;V.vtitle=0;V.out=1;V.flash=0;
    const b=V.boss;if(b){b.vis=0;b.noSword=true;b.noCrown=true}
    enemies=[];
    rs(run.index).cleared=true;run.valDone=true;run.ending='valdrek';
    player.abuf=0;player.dbuf=0;player.stun=0;player.kneel=0;run.banner=null;
    valMusic('ending');
  }
  if(n===3)valMusic('victory');
  E.stage=n;E.st=0;E.sel=0;run.fade=0;
}

function endStageUpdate(){
  const V=run.val,E=V.E;
  E.st+=DT;
  if(E.stage===1&&E.st>=END_LEN.card)valEnterStage(2);
  else if(E.stage===2&&E.st>=END_LEN.credits)valEnterStage(3);
}

function valSkip(){
  const V=run.val;if(!V)return;
  if(run.phase==='valintro'){if(run.t>.3)valFinishIntro();return}
  if(run.phase==='valtrans'){
    if(run.t<.3)return;
    if(!V.halved){valHalveHp();if(run.phase!=='valtrans')return}
    valFinishTrans();return;
  }
  const E=V.E;if(!E)return;
  if(E.stage===0){if(run.t>.8)valEnterStage(1)}
  else if(E.stage===1||E.stage===2){if(E.st>.5)valEnterStage(E.stage+1)}
}

function endingKey(code){
  const V=run.val;if(!V||!V.E)return;
  const E=V.E;
  if(E.stage===3){
    if(code==='ArrowUp'||code==='ArrowDown'){E.sel=1-E.sel;play('ui',.3)}
    else if(code==='Enter'||code==='Space')endingActivate(E.sel);
  }else if(E.stage===4){
    if(code==='ArrowUp'||code==='ArrowDown'){E.sel=1-E.sel;play('ui',.3)}
    else if(code==='Enter'||code==='Space')endingActivate(E.sel+10);
    else if(code==='Escape'){E.stage=3;E.sel=1;play('ui',.3)}
  }
}
function endingActivate(i){
  const V=run.val,E=V.E;
  play('ui',.4);
  if(i===0){toMenu()}
  else if(i===1){E.stage=4;E.sel=0}
  else if(i===10){journeyStartRun(2)}
  else if(i===11){E.stage=3;E.sel=1}
}
function endingItems(){
  const E=run.val.E;
  return E.stage===3?POST_ITEMS:JC_ITEMS;
}
function endingAt(){
  const L=endingItems();
  for(let i=0;i<L.length;i++){const it=L[i];if(mouse.x>=it.x&&mouse.x<=it.x+it.w&&mouse.y>=it.y&&mouse.y<=it.y+it.h)return i}
  return -1;
}
function endingHover(){
  const V=run.val,E=V.E,i=endingAt();
  cv.style.cursor=i>=0?'pointer':'';
  if(i>=0&&i!==E.sel){E.sel=i;play('ui',.2)}
}
function endingPointer(){
  const V=run.val,E=V.E,i=endingAt();
  if(i<0)return;
  E.sel=i;
  endingActivate(E.stage===3?i:i+10);
}

function drawValCrownProp(x,y,landed){
  const C=VAL_COL;
  if(landed){
    ctx.fillStyle=C.goldD;ctx.fillRect(x-6,y-2,12,3);
    ctx.fillStyle=C.gold;ctx.fillRect(x-6,y-3,12,2);ctx.fillStyle=C.goldL;ctx.fillRect(x-6,y-3,12,1);
    ctx.fillStyle=C.gold;ctx.fillRect(x-5,y-5,2,2);ctx.fillRect(x+3,y-5,2,2);ctx.fillRect(x-1,y-6,2,3);
    ctx.fillStyle=C.gem;ctx.fillRect(x-1,y-3,2,2);
  }else{
    ctx.fillStyle=C.goldD;ctx.fillRect(x-5,y-3,10,3);
    ctx.fillStyle=C.gold;ctx.fillRect(x-5,y-4,10,3);ctx.fillStyle=C.goldL;ctx.fillRect(x-5,y-4,10,1);
    ctx.fillStyle=C.gold;ctx.fillRect(x-5,y-7,2,3);ctx.fillRect(x+3,y-7,2,3);ctx.fillRect(x-1,y-8,2,4);
    ctx.fillStyle=C.gem;ctx.fillRect(x-1,y-5,2,2);
  }
}
function drawValDrops(){
  const V=run.val;if(!V||!V.drop)return;
  for(const d of [V.drop.sword,V.drop.crown]){
    if(!d)continue;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(Math.round(d.x),Math.round(d.y+1),d.kind==='sword'?13:6,3,0,0,7);ctx.fill();
    const x=Math.round(d.x),y=Math.round(d.y-d.z);
    if(d.kind==='sword')drawValSwordAt(x,y,d.ang,d.landed?.14+.06*Math.sin(time*2):0,28);
    else{
      drawValCrownProp(x,y,d.landed);
      if(d.landed){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25+.2*Math.sin(time*2.4);ctx.fillStyle='#ffe29a';ctx.fillRect(x-1,y-6,2,2);ctx.restore()}
    }
  }
}

function endGold(x0,y,w){box('#8a6a3b',x0,y,w,1);box('#a52c35',x0+(w>>1)-2,y-2,4,5)}
function drawEndingScreens(){
  if(run.phase!=='valend'||!run.val||!run.val.E)return;
  const V=run.val,E=V.E;
  if(E.stage===0){
    if(V.flash>0){ctx.fillStyle=`rgba(255,240,236,${clamp(V.flash,0,1)})`;ctx.fillRect(0,0,W,H)}
    return;
  }
  ctx.fillStyle='#050308';ctx.fillRect(0,0,W,H);
  const tt=E.st;
  if(E.stage===1){
    const ga=clamp((END_LEN.card-tt)/1.2,0,1);
    ctx.globalAlpha=ga;
    const ta=clamp((tt-1)/1.6,0,1);
    if(ta>0){ctx.globalAlpha=ga*ta;spacedText('THE LAST KING',240,76,24,6,'#e4dcc4','#5a1620',1);endGold(150,88,180)}
    END_CARD_LINES.forEach((s,i)=>{
      const a=clamp((tt-END_CARD_AT[i])/1.3,0,1);
      if(a>0){ctx.globalAlpha=ga*a;text(s,240,122+i*20,10,i===3?'#d6b868':'#cfc6ad')}
    });
    const ea=clamp((tt-18.5)/1.8,0,1);
    if(ea>0){ctx.globalAlpha=ga*ea;spacedText('VEILFALL \u2014 THE END',240,230,15,4,'#d4a94e',null,1)}
    ctx.globalAlpha=1;
  }else if(E.stage===2){
    const cards=[
      ()=>{spacedText('VEILFALL',240,128,24,6,'#e4dcc4','#5a1620',1);endGold(150,140,180);text('A dark-fantasy action roguelike',240,162,9,'#8d889c')},
      ()=>{text('CREATED BY',240,118,8,'#8d889c');spacedText('DarkKnight',240,152,22,3,'#e4dcc4','#5a1620',1);endGold(170,164,140)},
      ()=>{spacedText('THANK YOU FOR PLAYING',240,140,13,4,'#d4a94e',null,1)}
    ];
    const per=END_LEN.credits/3,i=Math.min(2,Math.floor(tt/per)),k=tt-i*per;
    ctx.globalAlpha=clamp(Math.min(k/.9,(per-k)/.9),0,1);
    cards[i]();ctx.globalAlpha=1;
  }else{
    drawPostGame(E);
  }
  if(E.stage<=2&&tt>.5)text(touchMode?'TAP TO SKIP':'ENTER TO SKIP',466,H-10,7,'#5f5a70','right');
}

function drawPostGame(E){
  const g=ctx.createRadialGradient(240,120,20,240,120,300);
  g.addColorStop(0,'#150c14');g.addColorStop(1,'#050308');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let i=0;i<22;i++){
    const ph=((time/(5+i%4)+i*.173)%1),x=40+((i*97)%400)+Math.sin(time*.6+i)*6,y=250-ph*230;
    ctx.globalAlpha=(1-ph)*.55;ctx.fillStyle=i%3?'#a52c35':'#d6b868';ctx.fillRect(Math.round(x),Math.round(y),1,1);
  }
  ctx.globalAlpha=1;
  if(E.stage===4){drawJourneyConfirm(E.sel);return}
  spacedText(`JOURNEY ${run.journey} COMPLETE`,240,44,15,4,'#d4a94e',null,1);
  endGold(150,54,180);
  text(E.fresh?'JOURNEY 2 HAS BEEN UNLOCKED':'The kingdom remembers.',240,74,9,E.fresh?'#d6b868':'#8d889c');
  const s=run.stats;
  const rows=[['Time',clock(s.time)],['Enemies slain',s.kills],['Damage dealt',s.damage],['Finishers landed',s.finishers],['Fragments lost',s.lost]];
  rows.forEach(([a,b],i)=>{text(a,170,100+i*12,9,'#8d8aa0','left');text(String(b),310,100+i*12,9,'#d9d4c2','right')});
  const names=UPGRADES.filter(u=>run.taken[u.id]).map(u=>u.name+(run.taken[u.id]>1?` x${run.taken[u.id]}`:''));
  if(run.remnant)names.push("Watcher's Remnant");
  wrap(names.length?names.join(', '):'No upgrades',360,8).slice(0,2).forEach((l,i)=>text(l,240,170+i*10,8,'#e0b866'));
  POST_ITEMS.forEach((it,i)=>jrow(it,E.sel===i));
  text(touchMode?'Tap an option':`${inputName(bound('up')[0])} / ${inputName(bound('down')[0])} or arrows  |  Enter to choose`,240,262,8,'#7c7a90');
}
