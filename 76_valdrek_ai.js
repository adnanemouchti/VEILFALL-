const VAL_NAME='KING VALDREK';
const VAL_LINES={
  so:'So...',
  silence:"You disturbed my silence, and stood before my throne thinking you're worthy of it.",
  death:'May death be the most peaceful thing you shall ever know.',
  kneel:'Me?... kneeling because of a being that never knew what strength meant.',
  end1:'So... this is how the reign ends.',
  end2:'All that power... and nothing remains.'
};

function valMusic(cue){try{if(typeof window.VEILFALL_MUSIC==='function')window.VEILFALL_MUSIC(cue)}catch(e){}}
function valSfx(n,v,gap){
  const V=run.val,g=gap===undefined?.1:gap;
  if(V){const last=V.sfx[n]||-99;if(time-last<g)return;V.sfx[n]=time}
  play(n,v);
}

function valNewState(){
  const done=!!rs(run.index).cleared;
  return {phase:1,lit:done?1:0,glow:0,rx:VAL_C.normal[0],ry:VAL_C.normal[1],dom:'normal',domT:0,domCD:VAL.domainCool*.45,domAlt:0,warnA:0,warnTo:null,warnT:0,
    boss:null,cam:{z:1,fx:240,fy:100},bars:0,line:null,barA:0,ac:{log:[],cd:0,pend:false,n:0},beam:null,snap:null,marks:[],pillars:[],slashFx:null,
    halved:false,sfx:{},out:0,drop:null,E:null,vic:done,title:0,titleText:'',titleSub:'',vtitle:0,stunT:0,kneelRel:false,tr:{},ambT:2,intro:{}};
}
function valV(){if(!run.val)run.val=valNewState();return run.val}

function valMakeBoss(){
  return {valdrek:true,state:'v',x:240,y:74,cy:14,r:12,k:{kb:0},hp:VAL.hp1,maxHp:VAL.hp1,ghost:VAL.hp1,flash:0,vis:1,face:1,aim:Math.PI/2,
    pose:'sit',pt:0,pd:1,walkPh:0,p2:false,ai:'idle',t:0,gap:1.8,tpCD:2,beamCD:VAL.beamCool*.55,snapCD:VAL.snapCool*.5,swings:0,hitDone:false,hitT:0,after:'none',mode:'near',dest:null,dead:false,beamHit:false};
}
function valSetPose(b,n,d){if(b.pose!==n){b.pose=n;b.pt=0}b.pd=d||1}
function valTick(b){b.pt+=DT;b.flash=Math.max(0,b.flash-DT);b.hitT=Math.max(0,b.hitT-DT)}
function valAim(b){return Math.atan2(player.y-9-(b.y-10),player.x-b.x)}
function valRadiiTick(){
  const V=run.val,t=V.dom==='compressed'?VAL_C.compressed:V.dom==='expanded'?VAL_C.expanded:VAL_C.normal;
  V.rx=toward(V.rx,t[0],62*DT);V.ry=toward(V.ry,t[1],30*DT);
}
function valBarTick(target){
  const V=run.val;V.barA=toward(V.barA,target,DT*1.6);
  const b=V.boss;if(!b)return;
  if(b.ghost<b.hp)b.ghost=b.hp;else b.ghost=toward(b.ghost,b.hp,b.maxHp*.3*DT);
}

function valClean(){
  const V=run.val;if(!V)return;
  V.beam=null;V.snap=null;V.marks.length=0;V.pillars.length=0;V.slashFx=null;V.warnT=0;V.warnA=0;V.dom='normal';V.domT=0;V.stunT=0;
  player.stun=0;
  if(V.boss){V.boss.hitDone=false}
}

function valOpenDoor(){
  if(run.vdoorOpen)return;
  run.vdoorOpen=true;run.openT=run.t;
  play('gate',.7);shake=Math.max(shake,3);ring(240,34,30,'#e0b866',.6);burst(240,36,'#e0b866',16,60);
  run.banner={text:'THE WAY OPENS',sub:'The royal hall lies beyond.',t:2.4};
}
function drawValDoorObject(o){
  const open=!!run.vdoorOpen;
  if(open)return;
  const p=.6+.4*Math.sin(time*3);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*p;ctx.drawImage(GLOW_RED,240-26,6,52,36);ctx.restore();
  ctx.globalAlpha=.8*p;px(ctx,'#e0b866',239,22,2,10);px(ctx,'#e0b866',235,26,10,2);ctx.globalAlpha=1;
}

function valBegin(){
  const V=valV();
  keys.clear();
  enemies=[];const b=valMakeBoss();enemies.push(b);V.boss=b;
  player.abuf=0;player.dbuf=0;player.stun=0;player.kneel=0;
  V.brief=!!run.valSeen;run.valSeen=true;
  run.phase='valintro';run.t=0;run.banner=null;run.fadeInLen=1.2;
  V.line=null;V.cam={z:1,fx:240,fy:100};V.intro={};
  valMusic('hall_enter');
  if(V.brief){V.lit=1;b.pose='idle';b.x=240;b.y=108;b.face=1;V.introLen=3.4}
  else{V.introLen=22.4;b.pose='sit';b.x=240;b.y=74}
  player.aim=-Math.PI/2;player.state='move';
}
function valLineSet(text,dur,cps){const V=run.val;V.line={text,t0:run.t,dur,cps:cps||26}}

function valFinishIntro(){
  const V=run.val,b=V.boss,p=player;
  V.line=null;V.lit=1;V.cam={z:1,fx:240,fy:100};V.kneelRel=false;p.kneel=0;p.stun=0;
  b.pose='idle';b.pt=0;b.x=240;b.y=108;b.face=1;b.vis=1;b.ai='wait';b.gap=1.8;b.t=0;
  p.abuf=0;p.dbuf=0;p.vx=0;p.vy=0;p.state='move';
  if(p.y<150){p.y=176;p.x=240}
  run.rdoor.S=0;
  V.title=2.8;V.titleText=VAL_NAME;V.titleSub='THE FALSE KING';
  run.phase='fight';run.t=0;run.fade=0;
  valMusic('phase1');
}

function valIntroUpdate(){
  const V=run.val,b=V.boss,p=player,t=run.t;
  run.fade=Math.max(0,run.fade-DT/(run.fadeInLen||.35));
  valTick(b);updateFx();valRadiiTick();
  V.bars=toward(V.bars,V.brief?0:1,DT*1.4);
  run.rdoor.S=toward(run.rdoor.S,0,DT*1.2);
  const I=V.intro;
  if(V.brief){
    if(p.y>176){p.y-=60*DT;p.vy=-60;p.walk+=DT}else{p.vy=0}
    if(t>.2&&!I.d){I.d=1;valSfx('gate',.5)}
    if(t>=V.introLen)valFinishIntro();
    return;
  }
  V.ambT-=DT;if(V.ambT<=0){V.ambT=4.5;valSfx('ash',.06,1)}
  if(t<2.6){
    if(p.y>176){p.y-=30*DT;p.vy=-30;p.walk+=DT;if(Math.floor(t*2.2)!==I.step){I.step=Math.floor(t*2.2);valSfx('thud',.16,.3)}}else{p.vy=0}
  }else p.vy=0;
  if(t>.5&&!I.door){I.door=1;valSfx('gate',.45)}
  const zt=clamp((t-2.8)/3.4,0,1),z=1+.5*(zt*zt*(3-2*zt)),zo=clamp((t-17.2)/2.4,0,1),zz=z-.5*(zo*zo*(3-2*zo));
  V.cam={z:Math.max(1,zz),fx:lerp(240,240,0),fy:lerp(130,100,clamp((t-2.8)/3.4,0,1))};
  if(t>=6.0&&!I.rise){I.rise=1;valSetPose(b,'rise',2.0);valSfx('thud',.45)}
  if(t>=8.0&&t<9.2){
    valSetPose(b,'walk',1);b.walkPh+=DT*1.2;b.y=toward(b.y,104,16*DT);
    if(Math.floor(t*2.4)!==I.bstep){I.bstep=Math.floor(t*2.4);valSfx('thud',.3,.3)}
  }else if(t>=9.2&&b.pose==='walk')valSetPose(b,'idle',1);
  if(t>=9.4&&!I.l1){I.l1=1;valLineSet(VAL_LINES.so,1.9,8)}
  if(t>=10.9&&!I.s1){I.s1=1;valSetPose(b,'snap',.6)}
  if(t>=11.5&&!I.s1b){
    I.s1b=1;valSfx('ui',.9,.2);valSfx('alert',.35,.2);
    p.kneel=1;p.state='move';p.vx=p.vy=0;
    ring(p.x,p.y-4,26,'#ff5a6a',.6);ring(p.x,p.y-4,14,'#ffd0d0',.4);burst(p.x,p.y-6,'#ff4455',16,70);shake=Math.max(shake,3);
  }
  if(t>=12.2&&!I.l2){I.l2=1;valSetPose(b,'idle',1);valLineSet(VAL_LINES.silence,5.2,19)}
  if(t>=17.6&&!I.s2){I.s2=1;valSetPose(b,'snap',.6)}
  if(t>=18.2&&!I.s2b){
    I.s2b=1;V.ign=run.t;valSfx('ui',.9,.2);valSfx('alert',.4,.2);shake=Math.max(shake,3);
    ring(240,60,40,'#ffb070',.7);
  }
  if(V.ign!==undefined){
    const k=t-V.ign;V.lit=clamp(k/2.6,0,1);
    for(let i=0;i<4;i++){if(k>i*.55&&!I['ig'+i]){I['ig'+i]=1;valSfx('ash',.5,.2)}}
    if(k>1.2&&!I.rel){I.rel=1;V.kneelRel=true}
  }
  if(V.kneelRel&&p.kneel>0)p.kneel=Math.max(0,p.kneel-DT*.7);
  if(t>=20.4&&!I.l3){I.l3=1;valSetPose(b,'idle',1);valLineSet(VAL_LINES.death,3.0,21)}
  if(t>=V.introLen-.6&&!I.fin){I.fin=1}
  if(t>=V.introLen)valFinishIntro();
}

function valStep(){
  const V=run.val,b=V.boss,p=player;
  run.fade=Math.max(0,run.fade-DT/(run.fadeInLen||.35));
  V.bars=toward(V.bars,0,DT*1.4);
  if(V.cam.z>1)V.cam.z=toward(V.cam.z,1,DT*.8);
  V.lit=toward(V.lit,1,DT*.8);V.glow=toward(V.glow,0,DT*.5);
  V.title=Math.max(0,V.title-DT);
  V.ambT-=DT;if(V.ambT<=0){V.ambT=5;valSfx('ash',.05,1)}
  if(V.line&&run.t-V.line.t0>V.line.dur)V.line=null;
  V.ac.cd=Math.max(0,V.ac.cd-DT);
  valBarTick(1);
  if(!b||b.dead)return;
  const cd=b.p2?VAL.domainCool2:VAL.domainCool;
  if(V.warnT>0){
    V.warnT-=DT;V.warnA=1;
    if(V.warnT<=0){V.dom=V.warnTo;V.domT=VAL.domainDur;V.warnA=0;valSfx('slam',.5,.3);shake=Math.max(shake,2);ring(240,172,60,'#ff4455',.6)}
  }else if(V.dom!=='normal'){
    V.domT-=DT;
    if(V.domT<=0){V.dom='normal';V.domCD=cd;valSfx('windup',.3,.3)}
  }else{
    V.domCD-=DT;
    if(V.domCD<=0&&V.title<=0&&b.ai==='wait'&&p.stun<=0&&p.state!=='dead'){valDomainWarn(len(p.x-b.x,p.y-b.y)<135?'compressed':'expanded')}
  }
  valRadiiTick();
  const q=valProject(b.x,b.y,8);b.x=q[0];b.y=q[1];
  collide(p,-3,5,false);
  for(const m of V.marks)m.t+=DT;
  V.marks=V.marks.filter(m=>m.t<m.life);
  for(const m of V.pillars)m.t+=DT;
  V.pillars=V.pillars.filter(m=>m.t<m.life);
  if(V.slashFx){V.slashFx.t+=DT;if(V.slashFx.t>V.slashFx.life)V.slashFx=null}
}
function valDomainWarn(to,fast){
  const V=run.val;
  if(V.warnT>0||V.dom===to)return false;
  V.warnTo=to;V.warnT=fast?.5:VAL.domainWarn;V.warnA=1;
  valSfx('windup',.6,.3);
  if(V.title<=0)run.banner={text:"THE KING'S DOMAIN",sub:to==='compressed'?'The hall closes in.':'The hall opens wide.',t:1.6};
  return true;
}

function valLogDamage(n){
  const V=run.val,b=V.boss;
  V.ac.log.push([time,n]);
  let sum=0;
  V.ac.log=V.ac.log.filter(e=>time-e[0]<=VAL.acWindow);
  for(const e of V.ac.log)sum+=e[1];
  if(sum>=VAL.acThreshold&&V.ac.cd<=0&&b.hp>0){
    V.ac.cd=VAL.acCool;V.ac.log.length=0;V.ac.n++;V.ac.pend=true;V.ac.t=time;
    if(V.dom!=='expanded'){V.warnT=0;V.dom='expanded';V.domT=VAL.domainDur*.8;V.warnA=0;ring(240,172,70,'#ff4455',.6)}
    if(b.ai==='wait'||b.ai==='wind'){valTpStart(b,'none','away')}
  }
}

function hurtValdrek(e,n,px,py,finisher){
  const V=run.val;
  if(!V||e.dead||run.phase!=='fight'||e.vis<.5||e.ai==='tpgone'||e.ai==='trans')return false;
  const dealt=Math.min(n,e.hp);
  e.hp-=dealt;e.flash=.14;run.stats.damage+=dealt;
  const hm=len(px,py)||1;
  impact(e.x-px/hm*3,e.y-14,px/hm,py/hm,!!finisher||e.hp<=0,'#c8283a');
  if(e.ai==='wait'||e.ai==='recover')e.hitT=.16;
  if(e.hp<=0){e.hp=0;if(V.phase===1)valBeginTrans();else valBeginEnd();return true}
  valLogDamage(dealt);
  return false;
}

function valCanTp(b){return b.ai==='wait'||b.ai==='wind'||b.ai==='recover'}

function valPickDest(b,mode){
  const V=run.val,p=player,rx=V.rx-18,ry=V.ry-14;
  let best=null,bs=-1e9;
  for(let i=0;i<32;i++){
    const a=Math.random()*6.2832,rr=Math.sqrt(Math.random()),x=VAL_C.cx+Math.cos(a)*rx*rr,y=VAL_C.cy+Math.sin(a)*ry*rr,d=len(x-p.x,y-p.y);
    if(d<VAL.tpMinDist)continue;
    let s;
    if(mode==='near')s=-Math.abs(d-VAL.tpNear)+Math.random()*6;
    else s=d+Math.random()*4;
    if(s>bs){bs=s;best=[x,y]}
  }
  if(!best){
    const ox=VAL_C.cx-(p.x-VAL_C.cx),oy=VAL_C.cy-(p.y-VAL_C.cy);
    best=[ox,oy];
    if(len(ox-p.x,oy-p.y)<VAL.tpMinDist)best=[VAL_C.cx,VAL_C.cy-ry*.7];
  }
  const q=valProject(best[0],best[1],8);
  return q;
}

function valTpStart(b,after,mode){
  b.ai='tpprep';b.t=0;b.after=after;b.mode=mode;b.hitDone=false;
  valSetPose(b,'tpprep',VAL.tpPrep);
  valSfx('windup',.55,.2);
}

function valMove(b,tx,ty,speed){
  const dx=tx-b.x,dy=ty-b.y,d=len(dx,dy);
  if(d<1)return;
  const s=Math.min(speed*DT,d);
  b.x+=dx/d*s;b.y+=dy/d*s;
  if(Math.abs(dx)>2)b.face=dx>0?1:-1;
  b.walkPh+=DT*(speed>VAL.speed*1.4?1.5:1);
  const q=valProject(b.x,b.y,8);b.x=q[0];b.y=q[1];
}

function valSwordStart(b){
  b.ai='wind';b.t=0;b.hitDone=false;
  const w=b.p2?VAL.swWind2:VAL.swWind;
  valSetPose(b,'wind',w);b.windLen=w;
  valSfx('windup',.4,.2);
}

function valChoose(b,d){
  const V=run.val,p=player;
  if(V.ac.pend&&valCanTp(b)){V.ac.pend=false;valTpStart(b,'none','away');return}
  if(V.ac.pend&&time-V.ac.t>5)V.ac.pend=false;
  if(b.beamCD<=0&&V.dom!=='compressed'&&V.warnT<=0){b.swings=0;valTpStart(b,'beam','far');return}
  if(b.snapCD<=0&&d<175&&p.state!=='dead'){b.swings=0;valSnapStart(b);return}
  if(b.tpCD<=0&&(d<46||b.swings>=2||Math.random()<.22)){b.swings=0;valTpStart(b,Math.random()<.6?'sword':'none','near');return}
  if(d<=VAL.swReach+14){valSwordStart(b);return}
  b.gap=0;
}

function valSnapStart(b){
  const V=run.val,p=player;
  b.ai='snaptell';b.t=0;valSetPose(b,'snap',VAL.snapTell);
  V.snap={x:p.x,y:p.y,t:0,locked:false,tell:VAL.snapTell,fired:false};
  valSfx('alert',.5,.2);
}

function updateValdrek(b){
  const V=run.val,p=player;
  if(!V||b.dead)return;
  if(run.phase!=='fight'){valClean();return}
  valTick(b);
  const sp=b.p2?VAL.p2Speed:1,pace=b.p2?VAL.p2Recover:1;
  b.tpCD=Math.max(0,b.tpCD-DT);b.beamCD=Math.max(0,b.beamCD-DT);b.snapCD=Math.max(0,b.snapCD-DT);
  if(p.state==='dead'){valClean();return}
  const d=len(p.x-b.x,p.y-b.y);
  b.t+=DT;
  switch(b.ai){
    case 'idle':case 'wait':{
      b.ai='wait';
      if(Math.abs(p.x-b.x)>2)b.face=p.x>b.x?1:-1;
      b.aim=valAim(b);
      const reach=VAL.swReach+10;
      if(d>reach){
        const run2=d>150;
        valMove(b,p.x,p.y,VAL.speed*sp*(run2?1.7:1));
        valSetPose(b,run2?'run':'walk',1);
      }else valSetPose(b,'idle',1);
      if(b.hitT>0&&b.pose==='idle')valSetPose(b,'hit',.2);
      b.gap-=DT*(jr()?1.2:1);
      if(b.gap<=0)valChoose(b,d);
      break}
    case 'wind':{
      if(b.t<b.windLen-.14){b.aim=valAim(b);if(Math.abs(p.x-b.x)>2)b.face=p.x>b.x?1:-1}
      b.pd=b.windLen;
      if(b.t>=b.windLen){b.ai='slash';b.t=0;valSetPose(b,'slash',VAL.swActive);b.slashA=b.aim;b.hitDone=false;
        V.slashFx={x:b.x,y:b.y-12,a:b.aim,t:0,life:.28};valSfx(b.swings%2?'swing2':'swing',.6,.05)}
      break}
    case 'slash':{
      b.pd=VAL.swActive;
      if(typeof b.slashA!=='number')b.slashA=b.aim;
      valMove(b,b.x+Math.cos(b.slashA)*30,b.y+Math.sin(b.slashA)*30,VAL.swStep);
      if(!b.hitDone){
        const ox=b.x,oy=b.y-10,dx=p.x-ox,dy=p.y-9-oy,dist=len(dx,dy);
        if(dist<=VAL.swReach+6&&Math.abs(angDiff(b.slashA,Math.atan2(dy,dx)))<VAL.swArc/2){
          if(hurtPlayer(VAL.swordDmg,Math.cos(b.slashA)*140,Math.sin(b.slashA)*140)){b.hitDone=true;valSfx('hit',.7,.1)}
        }
      }
      if(b.t>=VAL.swActive){b.ai='recover';b.t=0;b.swings++;valSetPose(b,'recover',(b.p2?VAL.swRecover2:VAL.swRecover))}
      break}
    case 'recover':{
      const rl=b.p2?VAL.swRecover2:VAL.swRecover;
      b.pd=rl;
      if(b.t>=rl){
        if(b.p2&&b.swings<2&&d<VAL.swReach+22&&p.state!=='dead'){valSwordStart(b)}
        else{b.ai='wait';b.gap=(b.p2?VAL.gap2:VAL.gap1);if(b.swings>=2&&!b.p2)b.swings=2}
      }
      break}
    case 'tpprep':{
      b.pd=VAL.tpPrep;
      if(Math.floor(b.t*40)!==b.lastFx){b.lastFx=Math.floor(b.t*40);
        const a=Math.random()*6.28,r=18;fx.push({type:'p',x:b.x+Math.cos(a)*r,y:b.y-14+Math.sin(a)*r*.7,vx:-Math.cos(a)*40,vy:-Math.sin(a)*30-10,life:.35,max:.35,color:Math.random()<.5?'#ff3a4a':'#ffb0b0'})}
      if(b.t>=VAL.tpPrep){
        b.ai='tpgone';b.t=0;b.vis=0;
        b.dest=valPickDest(b,b.mode);
        V.marks.push({x:b.x,y:b.y,t:0,life:VAL.tpGone+1.1});
        V.pillars.push({x:b.dest[0],y:b.dest[1],t:0,life:VAL.tpGone+.25});
        ring(b.x,b.y-14,22,'#ff3a4a',.4);burst(b.x,b.y-14,'#ff3a4a',18,80);
        valSfx('dodge',.6,.1);
      }
      break}
    case 'tpgone':{
      b.vis=0;
      if(b.t>=VAL.tpGone){
        b.x=b.dest[0];b.y=b.dest[1];b.ai='tpin';b.t=0;b.face=p.x>b.x?1:-1;
        ring(b.x,b.y-14,26,'#ff3a4a',.4);burst(b.x,b.y-14,'#ff6a6a',16,80);
        valSetPose(b,'idle',1);valSfx('lunge',.5,.1);
      }
      break}
    case 'tpin':{
      b.vis=clamp(b.t/.22,0,1);b.aim=valAim(b);
      if(b.t>=.22){
        b.vis=1;b.tpCD=b.p2?VAL.tpCool2:VAL.tpCool;
        if(b.after==='beam'){b.ai='charge';b.t=0;b.beamHit=false;const cl=b.p2?VAL.beamCharge2:VAL.beamCharge;b.chargeLen=cl;valSetPose(b,'charge',cl);
          V.beam={ang:valBeamAng(b),state:'track',t:0,end:null};valSfx('windup',.8,.1)}
        else if(b.after==='sword'&&len(p.x-b.x,p.y-b.y)<VAL.swReach+60){b.ai='wait';b.gap=.25}
        else{b.ai='wait';b.gap=(b.p2?VAL.tpRecover2:VAL.tpRecover)}
      }
      break}
    case 'charge':{
      const B=V.beam,lockAt=b.chargeLen-VAL.beamLock;
      b.pd=b.chargeLen;
      if(b.t<lockAt){
        const target=valBeamAng(b),df=angDiff(B.ang,target);
        B.ang+=clamp(df,-3.2*DT,3.2*DT);B.state='track';
        if(Math.abs(p.x-b.x)>2)b.face=p.x>b.x?1:-1;
      }else{
        if(B.state!=='lock'){B.state='lock';valSfx('alert',.8,.1)}
      }
      b.aim=B.ang;B.t=b.t;
      if(Math.floor(b.t*30)!==b.lastFx){b.lastFx=Math.floor(b.t*30);
        const a=Math.random()*6.28,r=24;fx.push({type:'p',x:b.x+Math.cos(a)*r,y:b.y-26+Math.sin(a)*r*.6,vx:-Math.cos(a)*50,vy:-Math.sin(a)*40-8,life:.3,max:.3,color:'#ff4a5a'})}
      if(b.t>=b.chargeLen){
        b.ai='fire';b.t=0;B.state='fire';B.t=0;valSetPose(b,'fire',VAL.beamActive);
        B.end=valBeamEnd(b,B.ang);
        valSfx('slam',.9,.1);valSfx('lunge',.5,.1);shake=Math.max(shake,6);
        ring(b.x,b.y-10,30,'#ff4a5a',.4);
      }
      break}
    case 'fire':{
      const B=V.beam;
      B.t=b.t;b.aim=B.ang;
      if(!b.beamHit){
        const ox=b.x,oy=b.y-10,dx=p.x-ox,dy=p.y-8-oy,ca=Math.cos(B.ang),sa=Math.sin(B.ang),along=dx*ca+dy*sa,perp=Math.abs(-dx*sa+dy*ca);
        if(along>0&&perp<VAL.beamHalfW){
          if(hurtPlayer(VAL.beamDmg,ca*160,sa*160)){b.beamHit=true;ring(p.x,p.y-8,18,'#ff4a5a',.35)}
        }
      }
      if(Math.floor(b.t*60)%3===0){
        const k=Math.random()*(B.end?len(B.end[0]-b.x,B.end[1]-b.y):300);
        fx.push({type:'p',x:b.x+Math.cos(B.ang)*k+rand(-6,6),y:b.y-10+Math.sin(B.ang)*k+rand(-6,6),vx:rand(-20,20),vy:rand(-40,-10),life:.3,max:.3,color:Math.random()<.5?'#ff3a4a':'#ffd0d0'});
      }
      if(b.t>=VAL.beamActive){
        if(B.end){ring(B.end[0],B.end[1],26,'#ff4a5a',.4);burst(B.end[0],B.end[1],'#ff6a6a',20,90);shake=Math.max(shake,3)}
        V.beam=null;b.ai='brecover';b.t=0;valSetPose(b,'recover',b.p2?VAL.beamRecover2:VAL.beamRecover);
        b.beamCD=b.p2?VAL.beamCool2:VAL.beamCool;
      }
      break}
    case 'brecover':{
      const rl=b.p2?VAL.beamRecover2:VAL.beamRecover;
      b.pd=rl;
      if(b.t>=rl){b.ai='wait';b.gap=.5}
      break}
    case 'snaptell':{
      const S=V.snap;
      S.t=b.t;
      if(Math.abs(p.x-b.x)>2)b.face=p.x>b.x?1:-1;
      b.aim=valAim(b);
      if(b.t<S.tell-VAL.snapLock){S.x=p.x;S.y=p.y}else if(!S.locked){S.locked=true;valSfx('windup',.5,.1)}
      if(b.t>=S.tell){
        valSfx('ui',.9,.2);ring(S.x,S.y-4,VAL.snapRadius,'#ff5a6a',.5);
        if(len(p.x-S.x,p.y-S.y)<VAL.snapRadius&&p.dinv<=0&&p.state!=='dead'){
          p.stun=VAL.stun;p.state='move';p.vx=p.vy=0;p.abuf=0;p.dbuf=0;p.chain=0;p.combo=0;V.stunT=0;
          burst(p.x,p.y-8,'#ff4455',18,70);shake=Math.max(shake,3);valSfx('alert',.6,.1);
          b.ai='stunpress';b.t=0;valSetPose(b,'idle',1);b.snapCD=b.p2?VAL.snapCool2:VAL.snapCool;
        }else{
          V.snap=null;b.ai='wait';b.gap=b.p2?VAL.gap2:VAL.gap1;b.snapCD=b.p2?VAL.snapCool2:VAL.snapCool;
        }
      }
      break}
    case 'stunpress':{
      V.stunT+=DT;
      if(Math.abs(p.x-b.x)>2)b.face=p.x>b.x?1:-1;
      b.aim=valAim(b);
      if(p.stun<=0){V.snap=null;b.ai='wait';b.gap=b.p2?VAL.gap2:VAL.gap1;break}
      const lead=VAL.snapFollowAt-(b.p2?VAL.swWind2:VAL.swWind);
      if(V.stunT<lead){
        if(d>VAL.swReach-8){valMove(b,p.x,p.y,VAL.speed*sp);valSetPose(b,'walk',1)}else valSetPose(b,'idle',1);
      }else{valSwordStart(b);b.swings=0}
      break}
  }
  if(b.hitT>0&&(b.ai==='wait')&&b.pose==='idle')b.pose='hit';
}

function valBeamAng(b){return Math.atan2(player.y-8-(b.y-10),player.x-b.x)}
function valBeamEnd(b,ang){
  const V=run.val,ca=Math.cos(ang),sa=Math.sin(ang);
  let x=b.x,y=b.y-10;
  for(let i=0;i<120;i++){
    const nx=x+ca*6,ny=y+sa*6,k=Math.pow((nx-VAL_C.cx)/(VAL_C.expanded[0]+10),2)+Math.pow((ny+10-VAL_C.cy)/(VAL_C.expanded[1]+8),2);
    if(k>1)break;
    x=nx;y=ny;
  }
  return [x,y];
}

function valPlayerHold(p){
  const V=run.val;
  for(const k of ['cool','dinv','hinv','acool','pose'])p[k]=Math.max(0,p[k]-DT);
  p.abuf=0;p.dbuf=0;p.vx=0;p.vy=0;p.kx=0;p.ky=0;p.chain=0;p.combo=0;
  if(p.state!=='dead')p.state='move';
  if(p.stun>0){
    p.stun-=DT;
    if(p.stun<=0){p.stun=0;ring(p.x,p.y-6,30,'#ffd0d0',.5);burst(p.x,p.y-8,'#ff8a8a',16,80);play('dodge',.5);p.hinv=Math.max(p.hinv,.45)}
  }
  if(p.kneel>0&&run.phase==='fight')p.kneel=0;
  p.walk+=DT;
}

function valDrawKneel(p){
  const face=Math.cos(p.aim),flip=face<0;
  ctx.drawImage(IMG.shadow,p.x-9,p.y-4.5);
  const k=p.kneel>0?Math.min(1,p.kneel):0,off=p.kneel>0?Math.round(4*k):0;
  const pulse=.6+.4*Math.sin(time*8);
  ctx.save();
  sprite(IMG.body,14,32,p.x,p.y+off,-11,flip,'#ff5a6a',p.stun>0?.3+.15*pulse:.28*k,1);
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=`rgba(255,70,90,${.5+.3*pulse})`;ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(p.x,p.y-1,13,5,0,0,7);ctx.stroke();
  ctx.beginPath();ctx.ellipse(p.x,p.y-1,9,3.5,0,0,7);ctx.stroke();
  ctx.restore();
  if(p.stun>0&&VAL.stun>0){
    const f=clamp(p.stun/VAL.stun,0,1);
    box('#08070c',p.x-11,p.y-34,22,4);box('#a52c35',p.x-10,p.y-33,Math.round(20*f),2);
  }
}

function valBeginTrans(){
  const V=run.val,b=V.boss;
  valClean();
  b.ai='trans';b.t=0;b.vis=1;b.hp=0;valSetPose(b,'kneel',.5);
  b.hitT=0;V.ac.pend=false;V.ac.log.length=0;
  run.phase='valtrans';run.t=0;V.halved=false;V.tr={};V.line=null;V.kneelRel=false;
  player.abuf=0;player.dbuf=0;player.vx=0;player.vy=0;player.state='move';player.stun=0;
  V.title=0;
  valSfx('kill',.8,.1);valSfx('slam',.7,.1);shake=Math.max(shake,5);freeze=.12;
  ring(b.x,b.y-14,40,'#ffd0d0',.6);burst(b.x,b.y-18,'#ff4455',24,90);
  valMusic('transition');
}

function valHalveHp(){
  const V=run.val,p=player;
  if(V.halved)return;
  V.halved=true;
  if(p.state==='dead')return;
  const before=p.hp,after=Math.floor(before/2),lost=before-after;
  p.hp=after;run.stats.lost+=lost;
  burst(p.x,p.y-9,'#d94033',14);number(p.x,p.y-22,lost,'#ff7366',true);redFlash=.5;shake=Math.max(shake,4);
  valSfx('hurt',.7,.1);valSfx('ash',.6,.1);
  ring(p.x,p.y-8,26,'#ff3a4a',.5);
  if(after<=0){
    p.hp=0;p.state='dead';p.dead=0;p.echoT=0;p.stun=0;p.kneel=0;
    burst(p.x,p.y-9,'#a63333',24);play('death',.7);endRun(false);
  }
}

function valApplyPhase2(){
  const V=run.val,b=V.boss;
  b.p2=true;V.phase=2;V.glow=1;b.maxHp=VAL.hp2;
}

function valFinishTrans(){
  const V=run.val,b=V.boss,p=player;
  valApplyPhase2();
  b.hp=b.maxHp;b.ghost=b.maxHp;
  V.line=null;V.kneelRel=false;V.cam={z:1,fx:240,fy:100};
  b.pose='idle';b.pt=0;b.ai='wait';b.t=0;b.gap=1.6;b.vis=1;b.hitDone=false;
  b.tpCD=1.2;b.beamCD=VAL.beamCool2*.6;b.snapCD=VAL.snapCool2*.5;b.swings=0;
  V.domCD=VAL.domainCool2*.4;V.dom='normal';V.domT=0;V.warnT=0;
  p.abuf=0;p.dbuf=0;p.vx=0;p.vy=0;p.stun=0;p.kneel=0;if(p.state!=='dead')p.state='move';
  V.title=2.8;V.titleText=VAL_NAME;V.titleSub='THE BROKEN CROWN';
  run.phase='fight';run.t=0;
  valMusic('phase2');
}

function valTransUpdate(){
  const V=run.val,b=V.boss,p=player,t=run.t,T=V.tr;
  run.fade=Math.max(0,run.fade-DT/(run.fadeInLen||.35));
  valTick(b);updateFx();valRadiiTick();
  V.bars=toward(V.bars,1,DT*1.4);
  V.lit=toward(V.lit,t<7.4?.3:1,DT*.6);
  V.ambT-=DT;
  if(t>.4&&!T.ti){T.ti=1;V.title=2.4;V.titleText="THE KING'S PRIDE BREAKS";V.titleSub=''}
  V.title=Math.max(0,V.title-DT);
  if(t>1.4&&!T.l1){T.l1=1;valLineSet(VAL_LINES.kneel,6.2,22)}
  if(t>8.4&&!T.rw){
    T.rw=1;valApplyPhase2();valSetPose(b,'reawake',1.6);V.line=null;
    valSfx('slam',.9,.1);valSfx('alert',.5,.1);shake=Math.max(shake,6);
    ring(b.x,b.y-14,50,'#ff3a4a',.7);ring(b.x,b.y-14,30,'#ffd0d0',.5);burst(b.x,b.y-18,'#ff3a4a',30,110);
    V.title=2.6;V.titleText='THE BROKEN CROWN';V.titleSub='';
  }
  if(T.rw&&Math.floor(t*30)!==T.fx){T.fx=Math.floor(t*30);fx.push({type:'p',x:b.x+rand(-12,12),y:b.y-4,vx:rand(-10,10),vy:rand(-60,-20),life:.6,max:.6,color:Math.random()<.5?'#ff3a4a':'#ff9a5a'})}
  if(t>9.4&&!T.hp){T.hp=1;valHalveHp();if(run.phase!=='valtrans')return}
  if(T.hp){b.hp=Math.round(VAL.hp2*clamp((t-10)/1.1,0,1));b.maxHp=VAL.hp2;b.ghost=b.hp}
  valBarTick(1);
  if(t>=12.0)valFinishTrans();
}

function drawValdrek(b){
  if(b.vis<=0)return;
  drawValSprite(b,b.x,b.y,b.vis);
}

function valCamBegin(){
  if(!valRoom())return;
  const V=run.val;if(!V)return;
  const c=V.cam;
  if(c.z<=1.001)return;
  ctx.translate(240,135);ctx.scale(c.z,c.z);ctx.translate(-c.fx,-c.fy);
}
function valCamEnd(){}

function drawValFloorFx(){
  const V=valV();
  drawValDomain();
  ctx.save();
  for(const m of V.marks){
    const k=m.t/m.life,a=(1-k)*.8;
    ctx.globalAlpha=a;ctx.strokeStyle='#ff3a4a';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(m.x,m.y,10+k*8,4+k*3,0,0,7);ctx.stroke();
    ctx.fillStyle='#ff8a8a';ctx.fillRect(Math.round(m.x-1),Math.round(m.y-5),2,10);ctx.fillRect(Math.round(m.x-5),Math.round(m.y-1),10,2);
  }
  ctx.restore();
  const S=V.snap;
  if(S){
    const lock=S.locked,r=VAL.snapRadius*(lock?1:1+.4*(1-clamp(S.t/(S.tell-VAL.snapLock),0,1))),a=lock?.9:.55;
    ctx.save();ctx.globalAlpha=a*(lock?(.7+.3*Math.sin(time*30)):1);ctx.strokeStyle='#ff3a4a';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(S.x,S.y,r,r*.5,0,0,7);ctx.stroke();
    ctx.fillStyle='#ff6a7a';ctx.fillRect(Math.round(S.x-r-3),Math.round(S.y),6,1);ctx.fillRect(Math.round(S.x+r-3),Math.round(S.y),6,1);ctx.fillRect(Math.round(S.x),Math.round(S.y-r*.5-3),1,6);ctx.fillRect(Math.round(S.x),Math.round(S.y+r*.5-3),1,6);
    ctx.restore();
  }
  const B=V.beam,b=V.boss;
  if(B&&b&&B.state!=='fire'){
    const ox=b.x,oy=b.y-10,len2=B.end?len(B.end[0]-ox,B.end[1]-oy):420,lock=B.state==='lock';
    ctx.save();ctx.translate(ox,oy);ctx.rotate(B.ang);
    if(lock){
      const bl=.55+.45*Math.sin(time*40);
      ctx.fillStyle=`rgba(255,40,60,${.14*bl})`;ctx.fillRect(0,-VAL.beamHalfW,420,VAL.beamHalfW*2);
      ctx.fillStyle=`rgba(255,120,130,${.85*bl})`;ctx.fillRect(0,-VAL.beamHalfW,420,1);ctx.fillRect(0,VAL.beamHalfW-1,420,1);
    }else{
      const a=clamp(b.t/.6,0,1)*.35;
      ctx.fillStyle=`rgba(255,60,80,${a})`;ctx.fillRect(0,-1,420,1);
    }
    ctx.restore();
  }
}

function drawValTop(){
  const V=run.val;if(!V)return;
  const b=V.boss;
  ctx.save();ctx.globalCompositeOperation='lighter';
  const B=V.beam;
  if(B&&B.state==='fire'&&b){
    const ox=b.x,oy=b.y-10,L=B.end?len(B.end[0]-ox,B.end[1]-oy):420,k=clamp(B.t/VAL.beamActive,0,1),w=VAL.beamHalfW*(k<.15?k/.15:k>.8?(1-k)/.2:1),pulse=.85+.15*Math.sin(time*50);
    ctx.save();ctx.translate(ox,oy);ctx.rotate(B.ang);
    ctx.fillStyle=`rgba(220,20,50,${.35*pulse})`;ctx.fillRect(0,-w,L,w*2);
    ctx.fillStyle=`rgba(255,70,90,${.55*pulse})`;ctx.fillRect(0,-w*.62,L,w*1.24);
    ctx.fillStyle=`rgba(255,170,170,${.8*pulse})`;ctx.fillRect(0,-w*.3,L,w*.6);
    ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(0,-w*.12,L,w*.24);
    ctx.fillStyle='rgba(255,120,130,.9)';ctx.fillRect(0,-w,L,1);ctx.fillRect(0,w-1,L,1);
    ctx.restore();
  }
  const S=V.slashFx;
  if(S){
    const k=S.t/S.life,a0=S.a-1.1,a1=a0+2.2*Math.min(1,k*2.2),al=1-k;
    ctx.lineCap='butt';
    for(let i=0;i<3;i++){
      ctx.globalAlpha=al*(i===0?.9:i===1?.55:.3);ctx.strokeStyle=i===0?'#ffd8d8':i===1?'#ff4a5a':'#a5182a';ctx.lineWidth=4-i*1.2;
      ctx.beginPath();ctx.arc(S.x,S.y,VAL.swReach-4+i*3,a0,a1);ctx.stroke();
    }
  }
  for(const m of V.pillars){
    const k=m.t/m.life,w=3+Math.sin(k*3.14)*5,h=70*Math.min(1,k*3);
    ctx.globalAlpha=Math.sin(Math.min(1,k)*3.14)*.9;ctx.fillStyle='#ff3a4a';ctx.fillRect(Math.round(m.x-w),Math.round(m.y-h),Math.round(w*2),Math.round(h));
    ctx.fillStyle='#ffd0d0';ctx.fillRect(Math.round(m.x-1),Math.round(m.y-h),2,Math.round(h));
    ctx.globalAlpha=.5;ctx.drawImage(GLOW_RED,m.x-20,m.y-14,40,20);
  }
  ctx.restore();
}

function drawValBar(){
  const V=run.val;
  if(!V||!V.boss||!valRoom()||V.barA<=.01)return;
  const b=V.boss,x=90,w=300,y=244,h=7;
  ctx.globalAlpha=V.barA;
  text(VAL_NAME,240,y-5,9,b.p2?'#f09a86':'#e4dcc4');
  box('#08070c',x-2,y-2,w+4,h+4);box('#3a3044',x-1,y-1,w+2,h+2);box('#16111c',x,y,w,h);
  const f=Math.max(0,Math.round(w*b.hp/b.maxHp)),g=Math.max(0,Math.round(w*b.ghost/b.maxHp));
  box('#e8dfc6',x,y,g,h);box(b.p2?'#d9402e':'#c8534b',x,y,f,h);box('rgba(255,255,255,.3)',x,y,f,1);
  ctx.globalAlpha=1;
}

function valWrap(s,maxW){
  ctx.font='600 9px Georgia,serif';
  const words=s.split(' '),lines=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}
  if(cur)lines.push(cur);
  return lines;
}
function drawValOverlay(){
  const V=run.val;if(!V)return;
  const bars=V.bars*24;
  if(bars>.5){box('#05030a',0,0,W,bars);box('#05030a',0,H-bars,W,bars)}
  const L=V.line;
  if(L){
    const el=run.t-L.t0;
    if(el>=0&&el<=L.dur){
      const a=clamp(Math.min(el/.25,(L.dur-el)/.35),0,1),lines=valWrap(L.text,380),n=Math.floor(el*L.cps);
      let left=n;
      ctx.globalAlpha=a;
      const h=14+lines.length*12,y0=H-24-h-4;
      box('rgba(8,5,13,.72)',40,y0,400,h);box('#8a6a3b',40,y0,400,1);
      text(VAL_NAME,52,y0+9,7,'#d4a94e','left');
      lines.forEach((ln,i)=>{const sh=ln.slice(0,Math.max(0,left));left-=ln.length+1;if(sh)text(sh,52,y0+21+i*12,9,'#e4dcc4','left')});
      ctx.globalAlpha=1;
    }
  }
  if(V.title>0){
    const a=clamp(Math.min((2.8-V.title)/.4,V.title/.5),0,1);
    ctx.globalAlpha=a;
    spacedText(V.titleText,240,74,V.titleText.length>14?15:22,V.titleText.length>14?3:5,'#e4dcc4',null,1);
    if(V.titleSub){box('#8a6a3b',150,82,180,1);box('#a52c35',238,80,4,5);text(V.titleSub,240,98,9,'#d6b9a8')}
    ctx.globalAlpha=1;
  }
  if(V.vtitle>0){
    const a=clamp(Math.min((3.6-V.vtitle)/.5,V.vtitle/.6),0,1);
    ctx.globalAlpha=a;
    spacedText('KING VALDREK DEFEATED',240,120,18,4,'#f0d28a',null,1);
    box('#8a6a3b',130,130,220,1);
    ctx.globalAlpha=1;
  }
  if((run.phase==='valintro'&&!V.brief||run.phase==='valtrans'||run.phase==='valend')&&run.t>.8)text(touchMode?'TAP TO SKIP':'ENTER TO SKIP',466,H-30+(bars<20?8:0),7,'#7c7a90','right');
}
