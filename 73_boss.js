let boss=null,shades=[],waves=[];
const BOSS_HP=1100,ARENA={x0:30,x1:450,y0:70,y1:244};
const BOSS_PRE={crescent:3,judgment:5,advance:4,twin:5,tornado:9,wave:7,clones:12};
const BOSS_COL={real:'220,50,62',fake:'150,165,225'};
const BOSS_NAME='THE ASHEN WATCHER',BOSS_QUOTE='The last blade still bound to a forgotten oath.';
const BOSS_AUDIO={music:null,sfx:{telegraph:null,impact:null,phase:null,defeat:null}};

function swordImage(glow){
  const c=document.createElement('canvas');c.width=64;c.height=11;const g=c.getContext('2d'),o=DARK;
  px(g,o,0,3,3,5);px(g,'#8a6a3b',0,4,2,3);px(g,'#c49a52',0,4,1,1);
  px(g,o,3,4,6,3);px(g,'#3a2616',4,5,4,1);px(g,'#5a3d26',4,4,1,1);px(g,'#5a3d26',6,6,1,1);
  px(g,o,9,0,4,11);px(g,'#8a6a3b',10,1,2,9);px(g,'#c49a52',10,1,1,9);px(g,'#c49a52',10,1,2,1);px(g,'#c49a52',10,9,2,1);
  px(g,o,13,3,50,5);
  px(g,glow?'#d9a09a':'#aab0c4',13,4,48,3);px(g,glow?'#ffe3d0':'#d9deec',13,4,48,1);
  px(g,glow?'#c8343f':'#6e7690',13,6,48,1);
  px(g,o,61,4,3,3);px(g,glow?'#ffe3d0':'#d9deec',61,5,2,1);
  if(glow){px(g,'#ff5a4a',16,5,44,1);for(let x=18;x<58;x+=7)px(g,'#ffd0a0',x,5,2,1)}
  else{px(g,'#6e7690',16,5,40,1);for(let x=20;x<56;x+=9)px(g,'#8a2a34',x,6,3,1)}
  return c;
}
const BSWORD=swordImage(false),BSWORD_GLOW=swordImage(true);
const BKA=document.createElement('canvas');BKA.width=84;BKA.height=84;
const BKB=document.createElement('canvas');BKB.width=84;BKB.height=84;
const CRACKS=[[-7,-38,1,6],[-6,-32,2,1],[-4,-31,1,5],[3,-36,1,7],[4,-29,2,1],[-8,-24,1,4],[2,-24,1,5],[-5,-18,3,1],[-6,-12,1,6],[3,-13,1,6],[-8,-44,1,3],[5,-46,1,2]];

function knightBody(g,face,o){
  g.clearRect(0,0,84,84);
  g.save();g.translate(42,76);g.scale(face,1);g.imageSmoothingEnabled=false;
  const P=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const sway=Math.sin(o.t*3)*1.5,walk=o.moving?Math.sin(o.t*10):0,crouch=o.crouch||0,kneel=o.kneel||0;
  const dy=crouch*3+kneel*10;
  for(let r=0;r<36;r++){
    const y=-47+r+dy,k=r/36,xl=-18-k*4+sway*k*2.2-(o.moving?k*3:0),xr=-6-k*1.5+sway*k*.6;
    if(r>26&&(r*7+Math.floor(o.t*2))%5===0)continue;
    const edge=r>24&&(r%3===0)?2:0;
    P(r%6<3?'#7a1b26':'#651420',xl+edge,y,xr-xl-edge,1);
    P('#4a0d17',xl+edge,y,1,1);P('#a52c35',xr-2,y,1,1);
  }
  const lk=walk*3,l2=-walk*3,ly=dy*.5,O='#0b0a12';
  const leg=(x,lo)=>{
    P(O,x,-18+ly,6,19);P('#2a2c3a',x+1,-17+ly,4,8);P('#3f4254',x+1,-17+ly,1,8);
    P(O,x-1,-11+ly,8,5);P('#565a72',x,-10+ly,6,3);P('#7a8199',x+1,-10+ly,4,1);P('#2a2c3a',x,-8+ly,6,1);
    P('#2a2c3a',x+1,-6+ly,4,6);P('#3f4254',x+1,-6+ly,1,6);P('#16171f',x+1,-3+ly,4,1);P('#8a6a3b',x+1,-4+ly,4,1);
    const fy=Math.max(0,lo)*.4;
    P(O,x-1+lo*.4,fy,9,4);P('#2a2c3a',x+lo*.4,fy,7,3);P('#3f4254',x+5+lo*.4,1+fy,3,2);P('#565a72',x+lo*.4,fy,5,1);
  };
  leg(-8,lk);leg(1,l2);
  P(O,-11,-42+dy,22,25);P('#3f4254',-10,-41+dy,20,23);P('#5a5e74',-10,-41+dy,20,1);P('#2a2c3a',5,-40+dy,5,22);
  P('#565a72',-1,-40+dy,1,13);P('#2a2c3a',0,-40+dy,1,13);P('#4f5369',-9,-39+dy,6,1);P('#4f5369',-9,-34+dy,6,1);
  for(let i=0;i<3;i++){P('#565a72',-10,-28+i*2+dy,20,1);P('#2a2c3a',-10,-27+i*2+dy,20,1)}
  P('#8a6a3b',-10,-21+dy,20,2);P('#c49a52',-10,-21+dy,20,1);P(O,-2,-22+dy,4,4);P('#a52c35',-1,-21+dy,2,2);
  P(O,-3,-38+dy,7,9);P('#2a2c3a',-2,-37+dy,5,7);P('#c49a52',-2,-37+dy,5,1);
  P('#a52c35',-1,-34+dy,3,2);P('#c49a52',-1,-35+dy,1,1);P('#c49a52',1,-35+dy,1,1);P('#2a2c3a',0,-33+dy,1,2);
  P('#7a1b26',-8,-19+dy,3,5);P('#651420',-3,-19+dy,2,3);P('#7a1b26',3,-19+dy,3,4);
  const pauld=x=>{
    P(O,x,-46+dy,11,11);P('#4a4d62',x+1,-45+dy,9,9);P('#6a6e86',x+1,-45+dy,9,1);
    P('#2a2c3a',x+1,-41+dy,9,1);P('#2a2c3a',x+1,-38+dy,9,1);P('#565a72',x+1,-42+dy,9,1);
    P('#c49a52',x+2,-44+dy,1,1);P('#c49a52',x+8,-44+dy,1,1);
  };
  pauld(-16);pauld(6);
  P('#6a6e86',-13,-49+dy,2,3);P('#6a6e86',12,-49+dy,2,3);
  P(O,5,-35+dy,5,9);P('#3f4254',6,-34+dy,3,7);P('#565a72',6,-34+dy,1,7);
  P(O,7,-29+dy,7,6);P('#565a72',8,-28+dy,5,4);P('#7a8199',8,-28+dy,5,1);P('#8a6a3b',10,-26+dy,1,1);
  P(O,8,-24+dy,7,6);P('#2a2c3a',9,-23+dy,5,4);P('#565a72',9,-23+dy,5,1);P(O,10,-21+dy,1,2);P(O,12,-21+dy,1,2);
  P(O,-7,-58+dy,14,17);P('#3b3e50',-6,-57+dy,12,15);P('#565a72',-6,-57+dy,12,2);P('#6a6e86',-5,-57+dy,6,1);P('#2a2c3a',3,-56+dy,3,14);
  P('#4a4d62',-1,-56+dy,1,14);P('#2a2c3a',-6,-53+dy,12,1);
  P(O,-9,-63+dy,3,6);P('#2a2c3a',-8,-62+dy,1,5);P(O,6,-63+dy,3,6);P('#2a2c3a',7,-62+dy,1,5);
  const tail=Math.sin(o.t*4)*2;
  P('#a52c35',-2,-62+dy,4,5);P('#7a1b26',-6+tail,-60+dy,5,3);P('#7a1b26',-10+tail*1.5,-57+dy,5,3);
  P('#07050a',-5,-51+dy,10,3);
  const eye=o.eye||0;
  if(eye>0){P(eye>1?'#ff7a5a':'#ff4a3a',-4,-50+dy,8,1);P(eye>1?'#ffd0a0':'#ff8a6a',0,-50+dy,2,1);P('#7a1b26',-4,-49+dy,8,1)}
  else P('#7a2a30',-4,-50+dy,8,1);
  P('#2a2c3a',-5,-47+dy,10,1);P('#16171f',-4,-45+dy,1,2);P('#16171f',-1,-45+dy,1,2);P('#16171f',2,-45+dy,1,2);
  P('#4a4d62',-6,-43+dy,12,2);P('#a52c35',-6,-42+dy,12,1);P('#7a1b26',-8,-41+dy,5,4);
  if(o.cracks>0){
    g.globalAlpha=o.cracks;
    for(const [x,y,w,h] of CRACKS)P('#ff5a4a',x,y+dy,w,h);
    g.globalAlpha=1;
  }
  g.restore();
}
function newBoss(){
  const k={img:null,fw:0,offY:0,cy:16,r:16,body:14,hp:BOSS_HP,speed:74,dmg:1,range:0,kb:0,blood:'#c8534b',boss:true};
  return {kind:'watcher',boss:true,k,x:240,y:98,r:16,cy:16,hp:BOSS_HP,maxHp:BOSS_HP,ghost:BOSS_HP,diff:{speed:1,windup:1,hp:1},state:'b_idle',t:0,dx:0,dy:1,kx:0,ky:0,
    flash:0,show:0,recoil:0,rx:0,ry:0,flip:false,frame:0,anim:0,acool:1,struck:false,blocked:false,dead:0,orbit:1,
    phase:1,atk:null,last:'',used:{},warn:0,dashSp:0,read:{dodges:[],retreats:[],bursts:[],prev:'move',d0:0,cycleEnd:-9,farT:-9,lastHit:-9,cd:{pursuit:0,reversal:0,pressure:0},pressUntil:0},trans:0,glow:0,swA:1.2,swT:1.2,swHold:0,face:1,moving:false,crouch:0,kneel:0,fade:1,stuck:0,tx:240,ty:98,sinceHit:0};
}
const bossAlive=()=>boss&&boss.state!=='dead'&&boss.state!=='b_defeat';
const bossRest=b=>b.face>0?1.0:Math.PI-1.0;

function bossStrike(owner,o){
  const s=Object.assign({kind:'arc',owner,real:true,reach:60,arc:150,r:30,off:0,tele:.7,active:.12,dmg:1,lock:.16,follow:true,anchor:true,t:0,hit:false,fired:false,a0:null,a1:null,x:owner.x,y:owner.y,ang:0,cx:owner.x,cy:owner.y,hold:.35,col:null},o);
  s.ang=Math.atan2(player.y-owner.y,player.x-owner.x);
  waves.push(s);return s;
}
function strikeCenter(s){
  const o=s.owner;
  if(s.anchor){s.x=o.x;s.y=o.y}
  s.cx=s.x+(s.kind==='circle'?Math.cos(s.ang)*s.off:0);
  s.cy=s.y+(s.kind==='circle'?Math.sin(s.ang)*s.off:0);
}
function strikeHits(s){
  const px2=player.x,py2=player.y-4;
  if(s.kind==='arc')return arcContains(s.cx,s.cy,s.ang,s.reach,s.arc*Math.PI/180,px2,py2,5);
  if(s.kind==='circle')return len(px2-s.cx,py2-s.cy)<=s.r+5;
  if(s.kind==='ring')return Math.abs(len(px2-s.cx,py2-s.cy)-s.r)<=s.band+5;
  if(s.kind==='wave'){
    const nx=-Math.sin(s.ang),ny=Math.cos(s.ang);
    return segDist(px2,py2,s.cx-nx*s.half,s.cy-ny*s.half,s.cx+nx*s.half,s.cy+ny*s.half)<=s.thick+5;
  }
  return false;
}
function strikeDamage(s){
  const dx=player.x-s.cx,dy=player.y-s.cy,d=len(dx,dy)||1;
  hurtPlayer(s.dmg,dx/d*250,dy/d*250);
}
function updateStrike(s){
  const o=s.owner;
  s.t+=DT;
  if(s.kind==='ring'){
    s.r+=s.speed*DT;s.cx=s.x;s.cy=s.y;
    if(s.t>=s.delay&&!s.hit&&strikeHits(s)){s.hit=true;if(s.real)strikeDamage(s)}
    if(s.r>=s.max)s.done=true;
    return;
  }
  if(s.kind==='wave'){
    s.cx+=Math.cos(s.ang)*s.speed*DT;s.cy+=Math.sin(s.ang)*s.speed*DT;s.x=s.cx;s.y=s.cy;
    if(!s.hit&&strikeHits(s)){s.hit=true;strikeDamage(s)}
    if(s.cx<12||s.cx>468||s.cy<40||s.cy>262||s.t>3)s.done=true;
    if(Math.floor(s.t*30)!==Math.floor((s.t-DT)*30))fx.push({type:'m',x:s.cx+rand(-s.half,s.half)*Math.abs(Math.sin(s.ang))*.9,y:s.cy+rand(-s.half,s.half)*Math.abs(Math.cos(s.ang))*.9,vx:rand(-8,8),vy:-rand(10,28),life:.5,max:.5,c:'#ff7a4a'});
    return;
  }
  strikeCenter(s);
  if(s.t<s.tele){
    if(s.follow&&s.t<s.tele-s.lock){
      const want=Math.atan2(player.y-s.y-(s.kind==='circle'?0:0),player.x-s.x);
      s.ang+=angDiff(s.ang,want)*Math.min(1,DT*9);
    }
    if(s.a0!==null){
      const half=s.arc*Math.PI/360,pre=s.a0;
      o.swT=s.pre!==undefined?s.pre:pre;
    }
    return;
  }
  if(!s.fired){
    s.fired=true;
    if(s.quiet){}
    else if(s.kind==='circle'){
      ring(s.cx,s.cy,s.r+6,s.real?'#ffb066':'#aab4e0',.4);
      if(s.real){burst(s.cx,s.cy,'#ff7a4a',14,90);burst(s.cx,s.cy,'#9aa6c0',10,70);shake=Math.max(shake,s.dmg>1?5:3);play('slam',.7)}
    }else{
      if(s.real){play('swing3',.6);shake=Math.max(shake,1.5)}
    }
    if(s.real&&s.onFire)s.onFire(s);
  }
  const k=clamp((s.t-s.tele)/s.active,0,1);
  if(s.a0!==null){o.swT=s.a0+(s.a1-s.a0)*(1-(1-k)*(1-k));o.swA=o.swT}
  if(s.real&&!s.hit&&s.t<=s.tele+s.active&&strikeHits(s)){s.hit=true;strikeDamage(s)}
  if(s.t>=s.tele+s.active+.1){o.swHold=s.hold;s.done=true}
}
function clearBossHazards(){waves=[];shades=[]}
function bossFxUpdate(){
  for(const s of waves)updateStrike(s);
  waves=waves.filter(s=>!s.done);
  for(const h of shades){h.t+=DT;h.swA+=angDiff(h.swA,h.swT)*Math.min(1,DT*14)}
  shades=shades.filter(h=>h.t<h.life);
  if(boss&&bossAlive()&&boss.glow>.5&&Math.random()<DT*14)fx.push({type:'m',x:boss.x+rand(-14,14),y:boss.y-rand(0,48),vx:rand(-8,8),vy:-rand(14,34),life:rand(.7,1.3),max:1.3,c:Math.random()<.5?'#ff7a4a':'#5a5668'});
}

function pickAttack(b){
  const d=len(player.x-b.x,player.y-b.y),opts=[];
  const ok=n=>!b.used[n]||time-b.used[n]>BOSS_PRE[n];
  const add=(n,w)=>{if(ok(n)&&n!==b.last)opts.push([n,w])};
  add('crescent',d<110?3:1);add('judgment',d>50?2.4:1);add('advance',d>100?4:.6);add('twin',d<100?3:.8);
  if(b.phase===2){add('tornado',d<130?3:1);add('wave',d>80?3:1);add('clones',2)}
  if(!opts.length){const all=b.phase===2?['crescent','judgment','advance','twin','tornado','wave','clones']:['crescent','judgment','advance','twin'];const rest=all.filter(n=>n!==b.last);return rest[Math.floor(Math.random()*rest.length)]}
  let tot=opts.reduce((a,x)=>a+x[1],0),r=Math.random()*tot;
  for(const [n,w] of opts){r-=w;if(r<=0)return n}
  return opts[0][0];
}
function faceTo(b){b.face=player.x>=b.x?1:-1;b.flip=b.face<0}
function aimAt(b){return Math.atan2(player.y-b.y,player.x-b.x)}
const SCALE=b=>b.phase===2?.88:1;
const REC=b=>b.phase===2?.8:1;

const ATTACKS={
  crescent:b=>{
    const s=SCALE(b),a=aimAt(b),T=.78*s,A=Math.PI*.5;
    const ev=[[0,()=>{const q=bossStrike(b,{kind:'arc',reach:66,arc:165,tele:T,active:.13,dmg:1,a0:a-A*.9,a1:a+A*.9,pre:a-A*.9-.5});q.col='real'}]];
    let end=T+.13+.85*REC(b);
    if(b.phase===2){ev.push([T+.2,()=>{const q=bossStrike(b,{kind:'arc',reach:58,arc:150,tele:.42,active:.11,dmg:1,a0:a+A*.8,a1:a-A*.8,pre:a+A*.8+.4});q.col='real'}]);end+=.75}
    return {end,ev};
  },
  judgment:b=>{
    const s=SCALE(b),T=1.0*s;
    const ev=[[0,()=>{bossStrike(b,{kind:'circle',r:35,off:44,tele:T,active:.13,dmg:2,lock:.3,anchor:true,a0:-1.57,a1:1.2,pre:-1.57,hold:1,onFire:q=>{
      if(b.phase===2)waves.push({kind:'ring',owner:b,real:true,x:q.cx,y:q.cy,r:q.r,max:92,speed:200,band:5,delay:.12,dmg:1,t:0,hit:false});
    }})}]];
    return {end:T+.13+1.15*REC(b)+(b.phase===2?.35:0),ev};
  },
  advance:b=>{
    const s=SCALE(b),a=aimAt(b),L=100,T=.5*s,dash=.26;
    const ev=[[0,()=>{b.crouch=1;b.adv={a,t:0,L,T};b.advLine={a,L,t:0,T}}],
      [T,()=>{b.crouch=0;b.dashT=dash;b.dashA=b.adv.a;play('lunge',.55)}],
      [T+dash,()=>{bossStrike(b,{kind:'arc',reach:52,arc:130,tele:.15,active:.11,dmg:1,lock:.05,follow:false,a0:b.dashA-1.0,a1:b.dashA+1.0,pre:b.dashA-1.2,col:'real'})}]];
    return {end:T+dash+.15+.11+.75*REC(b),ev};
  },
  twin:b=>{
    const s=SCALE(b),a=aimAt(b),T=.6*s;
    const ev=[[0,()=>{bossStrike(b,{kind:'arc',reach:58,arc:135,tele:T,active:.1,dmg:1,a0:a-1.1,a1:a+1.1,pre:a-1.35})}],
      [T+.1+.3,()=>{bossStrike(b,{kind:'arc',reach:62,arc:160,tele:.32,active:.1,dmg:1,lock:.06,a0:aimAt(b)+1.2,a1:aimAt(b)-1.2,pre:aimAt(b)+1.5,col:'gold'})}]];
    return {end:T+.1+.3+.32+.1+.9*REC(b),ev};
  },
  tornado:b=>{
    const s=SCALE(b),ev=[],R=46;
    const ring1=(t,d)=>[t,()=>{b.spin=1;bossStrike(b,{kind:'circle',r:R,off:0,tele:d,active:.12,dmg:1,lock:.05,follow:false,a0:0,a1:6.28})}];
    ev.push([0,()=>{b.moveSpeed=46}]);
    ev.push(ring1(0,.55*s));ev.push(ring1(.55*s+.12,.3*s));ev.push(ring1(.55*s+.12+.3*s+.12,.3*s));
    const t3=.55*s+.12+.3*s+.12+.3*s+.12;
    ev.push([t3,()=>{b.moveSpeed=0;bossStrike(b,{kind:'circle',r:76,off:0,tele:.62*s,active:.14,dmg:1,lock:.05,follow:false,anchor:false,onFire:q=>{ring(q.cx,q.cy,80,'#ff7a4a',.5);burst(q.cx,q.cy,'#ff7a4a',26,120)}})}]);
    return {end:t3+.62*s+.14+1.3*REC(b),ev};
  },
  pursuit:b=>{
    const d=len(player.x-b.x,player.y-b.y),a=aimAt(b),T=.62*SCALE(b),L=clamp(d-34,90,190),dash=.38;
    const ev=[[0,()=>{b.crouch=1;b.adv={a,t:0,L,T};b.advLine={a,L,t:0,T}}],
      [T,()=>{b.crouch=0;b.dashSp=L/dash;b.dashT=dash;b.dashA=b.adv.a;play('lunge',.55);bossStrike(b,{kind:'circle',r:22,off:0,tele:.001,active:dash,dmg:1,lock:0,follow:false,anchor:true,quiet:true})}]];
    return {end:T+dash+.9*REC(b),ev};
  },
  reversal:b=>({end:1.5,ev:[[0,()=>{b.warn=1;b.crouch=0;play('alert',.35)}]]}),
  wave:b=>{
    const s=SCALE(b),a=aimAt(b),T=.85*s;
    const ev=[[0,()=>{b.crouch=1;b.waveA=a;b.waveT=0}],
      [T,()=>{
        b.crouch=0;const ang=b.waveA;b.swT=ang;b.swA=ang;
        play('slam',.6);shake=Math.max(shake,3);
        waves.push({kind:'wave',owner:b,real:true,x:b.x+Math.cos(ang)*20,y:b.y+Math.sin(ang)*20,cx:b.x+Math.cos(ang)*20,cy:b.y+Math.sin(ang)*20,ang,speed:185,half:36,thick:5,dmg:1,t:0,hit:false});
        burst(b.x,b.y,'#ff7a4a',14,90);
      }]];
    return {end:T+.3+.9*REC(b),ev};
  },
  clones:b=>{
    const s=SCALE(b),T=.95*s,a=aimAt(b);
    const spots=[-1,1].map(sd=>{
      const nx=-Math.sin(a),ny=Math.cos(a);
      return [clamp(b.x+nx*sd*74-Math.cos(a)*10,ARENA.x0,ARENA.x1),clamp(b.y+ny*sd*74-Math.sin(a)*10,ARENA.y0,ARENA.y1)];
    });
    const ev=[[0,()=>{
      b.swT=aimAt(b)-1.5;
      play('alert',.5);
      for(const [x,y] of spots){
        const h={x,y,t:0,life:T+.13+.5,face:player.x>=x?1:-1,swA:0,swT:0,ghost:true,eye:0};
        shades.push(h);
        ring(x,y,22,'#aab4e0',.4);burst(x,y-20,'#aab4e0',8,40);
        const q=bossStrike(h,{kind:'arc',real:false,reach:66,arc:165,tele:T,active:.13,dmg:0,a0:a-1.4,a1:a+1.4,pre:a-1.6,anchor:true});
        q.col='fake';
      }
      bossStrike(b,{kind:'arc',reach:66,arc:165,tele:T,active:.13,dmg:1,a0:a-1.4,a1:a+1.4,pre:a-1.6,col:'real'});
    }]];
    return {end:T+.13+1.0*REC(b),ev};
  }
};
const PRESS_MUL=b=>time<b.read.pressUntil;
function bossRead(b){
  const r=b.read,p=player,now=time,d=len(p.x-b.x,p.y-b.y);
  if(d>95)r.farT=now;
  if(p.state==='dodge'&&r.prev!=='dodge'){
    r.dodges.push(now);
    if(now-r.cycleEnd>.8)r.d0=d;
  }
  if(r.prev==='dodge'&&p.state!=='dodge'){
    r.cycleEnd=now;
    if(d-r.d0>35&&d>95){
      if(r.retreats.length&&now-r.retreats[r.retreats.length-1]<1.2)r.retreats[r.retreats.length-1]=now;
      else r.retreats.push(now);
    }
  }
  r.prev=p.state;
  const keep=(a,w)=>{while(a.length&&now-a[0]>w)a.shift()};
  keep(r.dodges,10);keep(r.retreats,14);keep(r.bursts,16);
}
function bossNoteHit(b){
  const r=b.read,now=time;
  if(now-r.lastHit>.9&&now-r.farT<2.2)r.bursts.push(now);
  r.lastHit=now;
}
function reactive(b,d){
  const r=b.read,now=time;
  if(now>=r.pressUntil&&now>r.cd.pressure&&r.dodges.filter(t=>now-t<=6).length>=4&&now-r.lastHit>6){
    r.pressUntil=now+7;r.cd.pressure=now+24;r.dodges.length=0;
  }
  if(now>r.cd.pursuit&&r.retreats.length>=2&&d>100){
    r.cd.pursuit=now+13;r.retreats.length=0;return 'pursuit';
  }
  if(b.acool<=0&&now>r.cd.reversal&&r.bursts.length>=2&&d>70&&Math.random()<.7){
    r.cd.reversal=now+17;r.bursts.length=0;return 'reversal';
  }
  return null;
}
function reversalTick(b,a){
  if(a.struck||a.t<.4||a.t>1.15)return;
  if(len(player.x-b.x,player.y-b.y)>74)return;
  a.struck=true;b.warn=0;faceTo(b);
  const al=aimAt(b);
  bossStrike(b,{kind:'arc',reach:62,arc:150,tele:.26,active:.1,dmg:1,lock:.06,a0:al-1.0,a1:al+1.0,pre:al-1.3,col:'gold'});
  a.end=a.t+.26+.1+.7*REC(b);
}
function startAttack(b,name){
  const plan=ATTACKS[name](b);
  b.atk={name,t:0,end:plan.end,ev:plan.ev.slice().sort((x,y)=>x[0]-y[0]),i:0};
  b.state='b_atk';b.t=0;b.last=name;b.used[name]=time;b.moving=false;faceTo(b);
  play('windup',.5);
}
function endAttack(b){
  b.atk=null;b.crouch=0;b.spin=0;b.moveSpeed=0;b.dashT=0;b.dashSp=0;b.warn=0;b.adv=null;b.advLine=null;b.waveA=null;
  b.state='b_move';b.t=0;b.acool=(b.phase===2?rand(.3,.6):rand(.5,.9))*(PRESS_MUL(b)?.55:1);
}
function beginTransition(b){
  b.warn=0;b.dashSp=0;b.atk=null;b.crouch=0;b.spin=0;b.dashT=0;b.moveSpeed=0;b.adv=null;b.advLine=null;
  clearBossHazards();
  b.state='b_trans';b.t=0;b.phaseDone=true;
  play('death',.6);shake=Math.max(shake,4);
  run.banner={text:'THE UNBOUND',sub:'He sheds his restraint',t:2.2};
}
function beginDefeat(b){
  b.warn=0;b.dashSp=0;b.atk=null;b.crouch=0;b.spin=0;b.dashT=0;b.moveSpeed=0;clearBossHazards();
  b.state='b_defeat';b.t=0;b.hp=0;b.ghost=Math.max(b.ghost,0);
  play('death',.8);play('slam',.6);shake=Math.max(shake,6);freeze=.2;
  ring(b.x,b.y-20,60,'#ff7a4a',.8);burst(b.x,b.y-24,'#ff7a4a',30,130);burst(b.x,b.y-24,'#ffd682',16,90);
  run.banner={text:'THE ASHEN WATCHER HAS FALLEN',sub:'The oath is broken',big:false,t:3.2};
}
function hurtBoss(b,n,px2,py2,finisher){
  if(b.state==='b_defeat'||b.state==='dead'||b.state==='b_trans'||b.state==='b_idle')return false;
  const floorHp=b.phase===1?Math.ceil(b.maxHp*.5):0;
  const dealt=Math.max(0,Math.min(n,b.hp-floorHp));
  b.hp-=dealt;b.flash=.12;b.show=3;bossNoteHit(b);
  const hm=len(px2,py2)||1;b.rx=px2/hm;b.ry=py2/hm;
  run.stats.damage+=dealt;
  impact(b.x-b.rx*6,b.y-b.cy*1.6,b.rx,b.ry,finisher,b.k.blood);
  burst(b.x,b.y-24,b.phase===2?'#ff7a4a':'#c8534b',finisher?10:6);
  number(b.x,b.y-62,dealt||n,finisher?'#ffd682':'#ffeab3',finisher);
  play('thud',finisher?.5:.3);
  if(b.phase===1&&b.hp<=floorHp&&!b.phaseDone){beginTransition(b);return false}
  if(b.phase===2&&b.hp<=0){beginDefeat(b);return true}
  return false;
}
function updateBoss(b){
  b.flash=Math.max(0,b.flash-DT);b.anim+=DT;b.t+=DT;
  if(b.state!=='dead'&&b.state!=='b_defeat'&&b.state!=='b_trans'&&b.state!=='b_idle')bossRead(b);
  if(b.ghost>b.hp&&b.show<2.5)b.ghost=Math.max(b.hp,b.ghost-b.maxHp*.35*DT);
  b.show=Math.max(0,b.show-DT);
  b.swA+=angDiff(b.swA,b.swT)*Math.min(1,DT*(b.state==='b_atk'?16:8));
  if(b.swHold>0){b.swHold-=DT;if(b.swHold<=0&&b.state!=='b_trans'&&b.state!=='b_defeat'&&b.state!=='b_idle')b.swT=bossRest(b)}
  if(b.state==='dead'){b.dead+=DT;return}
  const crackTarget=b.phase===2?.95:b.state==='b_defeat'?1:.22;
  b.cracks=toward(b.cracks||0,crackTarget,DT*.8);
  b.eyeV=b.phase===2||b.state==='b_defeat'?2:1;
  b.glow=toward(b.glow,b.phase===2&&b.state!=='b_defeat'?1:0,DT*.7);
  if(player.state==='dead'&&b.state!=='b_defeat'){b.moving=false;if(b.state==='b_atk'){b.atk=null;clearBossHazards();b.state='b_move'}return}
  const p=player;
  switch(b.state){
    case 'b_idle':b.moving=false;break;
    case 'b_move':{
      faceTo(b);b.swT=bossRest(b);
      const dx=p.x-b.x,dy=p.y-b.y,d=len(dx,dy)||1,press=PRESS_MUL(b),sp=b.k.speed*(b.phase===2?1.12:1)*(press?1.25:1);
      b.acool-=DT*(press?1.4:1)*(jr()?1.12:1);
      const want=(b.phase===2?64:72)-(press?10:0);
      let vx=0,vy=0;
      if(d>want){vx=dx/d*sp;vy=dy/d*sp}else if(d<want-22){vx=-dx/d*sp*.6;vy=-dy/d*sp*.6}
      else{b.orbit*=b.t>.01&&Math.random()<DT*.4?-1:1;vx=-dy/d*sp*.35*b.orbit;vy=dx/d*sp*.35*b.orbit}
      b.moving=Math.abs(vx)+Math.abs(vy)>5;
      const ox=b.x,oy=b.y;
      b.x+=vx*DT;b.y+=vy*DT;
      collide(b,-4,b.k.body,false);
      b.x=clamp(b.x,ARENA.x0,ARENA.x1);b.y=clamp(b.y,ARENA.y0,ARENA.y1);
      if(b.moving&&len(b.x-ox,b.y-oy)<sp*DT*.3)b.stuck+=DT;else b.stuck=Math.max(0,b.stuck-DT);
      const rx=b.stuck>.9?null:reactive(b,d);
      if(rx){b.stuck=0;startAttack(b,rx)}
      else if(b.acool<=0||b.stuck>.9){const jam=b.stuck>.9;b.stuck=0;startAttack(b,jam?'advance':pickAttack(b))}
      break;}
    case 'b_atk':{
      const a=b.atk;a.t+=DT;
      while(a.i<a.ev.length&&a.t>=a.ev[a.i][0]){a.ev[a.i][1]();a.i++}
      if(a.name==='reversal')reversalTick(b,a);
      if(b.advLine){b.advLine.t+=DT;if(b.advLine.t<b.adv.T-.12){b.adv.a=aimAt(b);b.advLine.a=b.adv.a;b.swT=b.adv.a+.4}}
      if(b.dashT>0){
        b.dashT-=DT;const a2=b.dashA,sp=b.dashSp||100/.26;
        b.x+=Math.cos(a2)*sp*DT;b.y+=Math.sin(a2)*sp*DT;
        collide(b,-4,b.k.body,false);b.x=clamp(b.x,ARENA.x0,ARENA.x1);b.y=clamp(b.y,ARENA.y0,ARENA.y1);
        b.moving=true;if(b.dashT<=0){b.advLine=null;b.moving=false}
        if(Math.random()<.6)fx.push({type:'d',x:b.x+rand(-4,4),y:b.y+rand(-1,2),vx:-Math.cos(a2)*20,vy:-6,life:.35,max:.5});
      }
      if(b.moveSpeed){
        const dx=p.x-b.x,dy=p.y-b.y,d=len(dx,dy)||1;
        b.x+=dx/d*b.moveSpeed*DT;b.y+=dy/d*b.moveSpeed*DT;
        collide(b,-4,b.k.body,false);b.x=clamp(b.x,ARENA.x0,ARENA.x1);b.y=clamp(b.y,ARENA.y0,ARENA.y1);
        b.spinA=(b.spinA||0)+DT*14;
        if(Math.random()<.5)fx.push({type:'m',x:b.x+rand(-30,30),y:b.y+rand(-14,10),vx:rand(-10,10),vy:-rand(12,30),life:.6,max:.6,c:'#ff7a4a'});
      }
      if(b.spin&&b.atk.name==='tornado')b.swA=b.swT=(b.spinA||0);
      if(a.t>=a.end)endAttack(b);
      break;}
    case 'b_trans':{
      b.moving=false;const k=b.t/2.4;
      b.swT=-Math.PI/2+Math.sin(b.t*3)*.08;
      b.glow=Math.max(b.glow,k);b.cracks=Math.max(b.cracks,k);b.crouch=0;
      if(Math.random()<DT*40)fx.push({type:'m',x:rand(30,450),y:rand(120,250),vx:rand(-20,20),vy:-rand(20,60),life:rand(1,1.8),max:1.8,c:Math.random()<.5?'#5a5668':'#ff7a4a'});
      if(Math.random()<DT*30)fx.push({type:'m',x:b.x+rand(-12,12),y:b.y-rand(0,50),vx:rand(-10,10),vy:-rand(20,50),life:.8,max:.8,c:'#ffb066'});
      if(!b.ringed&&b.t>1.0){b.ringed=true;ring(b.x,b.y-20,150,'#ff7a4a',.9);ring(b.x,b.y-20,90,'#ffd682',.6);shake=Math.max(shake,5);play('slam',.7)}
      if(b.t>=2.4){b.phase=2;b.state='b_move';b.t=0;b.acool=.8;b.swT=bossRest(b);b.glow=1}
      break;}
    case 'b_defeat':{
      b.moving=false;b.kneel=Math.min(1,b.t/1.2);
      b.swT=Math.PI/2;b.crouch=0;
      if(Math.random()<DT*50)fx.push({type:'m',x:b.x+rand(-14,14),y:b.y-rand(0,56),vx:rand(-12,12),vy:-rand(20,60),life:rand(.8,1.5),max:1.5,c:Math.random()<.5?'#ff7a4a':'#5a5668'});
      if(b.t>1.4)b.fade=clamp(1-(b.t-1.4)/1.6,0,1);
      if(b.t>=3.2){b.state='dead';b.dead=0;b.fade=0}
      break;}
  }
}
function drawKnight(x,y,face,o,alpha,tintColor,tintAmt){
  knightBody(BKA.getContext('2d'),face,o);
  let src=BKA;
  if(tintAmt>0){
    const g=BKB.getContext('2d');g.clearRect(0,0,84,84);g.drawImage(BKA,0,0);
    g.globalCompositeOperation='source-atop';g.globalAlpha=Math.min(1,tintAmt);g.fillStyle=tintColor;g.fillRect(0,0,84,84);
    g.globalCompositeOperation='source-over';g.globalAlpha=1;src=BKB;
  }
  ctx.globalAlpha=alpha;ctx.drawImage(src,Math.round(x-42),Math.round(y-76));ctx.globalAlpha=1;
}
function drawKnightSword(o,x,y,alpha,glowing){
  const a=o.swA,big=o.spin?1.15:1,hx=x+o.face*9,hy=y-24+(o.kneel||0)*10+(o.crouch||0)*3;
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(Math.round(hx),Math.round(hy));ctx.rotate(a);ctx.scale(big,big);
  ctx.drawImage(glowing?BSWORD_GLOW:BSWORD,-3,-5);ctx.restore();
  if(glowing){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.34*alpha;ctx.translate(hx,hy);ctx.rotate(a);
    ctx.drawImage(GLOW_RED,8,-16,56,32);ctx.restore();
  }
}
function drawBoss(b){
  if(b.state==='dead')return;
  const sw=44;
  ctx.globalAlpha=b.fade;ctx.drawImage(IMG.shadow,b.x-sw/2,b.y-sw/6,sw,sw/3);ctx.globalAlpha=1;
  const o={t:b.anim,moving:b.moving,crouch:b.crouch,kneel:b.kneel,cracks:b.cracks||0,eye:b.eyeV||0};
  const behind=Math.sin(b.swA)<-.25;
  const glowing=b.glow>.4||b.warn>0;
  const shakeX=b.state==='b_trans'?(Math.floor(b.t*40)%2?1:-1)*(b.t/2.4)*1.5:0;
  const bx=b.x+shakeX;
  const flash=b.flash>0?b.flash/.12:0;
  if(behind)drawKnightSword(Object.assign({},b,{face:b.face}),bx,b.y,b.fade,glowing);
  drawKnight(bx,b.y,b.face,o,b.fade,b.state==='b_trans'?'#ff8a6a':'#ffffff',b.state==='b_trans'?.25*Math.abs(Math.sin(b.t*9)):flash*.8);
  if(!behind)drawKnightSword(Object.assign({},b,{face:b.face}),bx,b.y,b.fade,glowing);
  if(b.warn>0){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.16+.12*Math.sin(time*14))*b.fade;
    ctx.drawImage(GLOW_RED,bx-30,b.y-62,60,56);ctx.restore();
  }
  if(b.glow>.05){
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22*b.glow*(.8+.2*Math.sin(time*5))*b.fade;
    ctx.drawImage(GLOW_RED,bx-44,b.y-76,88,66);ctx.restore();
  }
}
function drawShade(h){
  const k=clamp(h.t/.35,0,1)*clamp((h.life-h.t)/.3,0,1);
  const o={t:h.t+3,moving:false,crouch:0,kneel:0,cracks:0,eye:0};
  const behind=Math.sin(h.swA)<-.25;
  const hh=Object.assign({},h,{face:h.face,kneel:0,crouch:0,spin:0});
  if(behind)drawKnightSword(hh,h.x,h.y,.5*k,false);
  drawKnight(h.x,h.y,h.face,o,.52*k,'#8a96d8',.5);
  if(!behind)drawKnightSword(hh,h.x,h.y,.5*k,false);
}
function drawStrikeShape(s,f,locked){
  const col=BOSS_COL[s.col==='gold'?'real':s.col||(s.real?'real':'fake')];
  const gold=s.col==='gold';
  ctx.fillStyle=gold?`rgba(255,190,90,${.1+.28*f})`:`rgba(${col},${.1+.26*f})`;
  ctx.strokeStyle=gold?(locked?'rgba(255,225,160,.95)':'rgba(255,190,90,.5)'):(locked?`rgba(${s.real?'255,170,150':'210,220,255'},.95)`:`rgba(${col},.5)`);
  ctx.lineWidth=1;
  if(s.kind==='arc'){
    for(const r of [s.reach,s.reach*f]){
      ctx.beginPath();ctx.moveTo(s.cx,s.cy);ctx.arc(s.cx,s.cy,r,s.ang-s.arc*Math.PI/360,s.ang+s.arc*Math.PI/360);ctx.closePath();ctx.fill();
      if(r===s.reach)ctx.stroke();
    }
  }else if(s.kind==='circle'){
    for(const r of [s.r,s.r*f]){ctx.beginPath();ctx.arc(s.cx,s.cy,r,0,7);ctx.fill();if(r===s.r)ctx.stroke()}
  }
}
function drawBossGround(){
  for(const s of waves){
    if(s.kind==='ring'){
      ctx.strokeStyle='rgba(255,122,74,.85)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.stroke();
      ctx.strokeStyle='rgba(255,220,160,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);ctx.stroke();
      continue;
    }
    if(s.kind==='wave'){
      const nx=-Math.sin(s.ang),ny=Math.cos(s.ang);
      for(let i=-6;i<=6;i++){
        const f=i/6,bx=s.cx+nx*s.half*f,by=s.cy+ny*s.half*f,h=8*(1-Math.abs(f)*.5)+Math.sin(time*18+i*2)*2;
        ctx.fillStyle=i%2?'#ff7a4a':'#d9402e';
        ctx.fillRect(Math.round(bx-Math.cos(s.ang)*h*.6),Math.round(by-Math.sin(s.ang)*h*.6-h*.5),3,Math.round(h));
        ctx.fillStyle='#ffd682';ctx.fillRect(Math.round(bx),Math.round(by-h*.3),2,Math.round(h*.4));
      }
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.3;ctx.drawImage(GLOW_RED,s.cx-48,s.cy-30,96,60);ctx.restore();
      continue;
    }
    if(s.t<s.tele){
      const f=clamp(s.t/s.tele,0,1),locked=s.t>=s.tele-s.lock;
      drawStrikeShape(s,f,locked);
    }else if(s.fired&&!s.quiet&&s.kind!=='ring'&&s.t<s.tele+s.active+.1){
      const k=(s.t-s.tele)/(s.active+.1);
      ctx.globalAlpha=1-k;
      const cr=s.real?'255,214,200':'200,210,255';
      if(s.kind==='arc'){
        ctx.strokeStyle=`rgba(${cr},.95)`;ctx.lineWidth=5;ctx.beginPath();ctx.arc(s.cx,s.cy,s.reach-3,s.ang-s.arc*Math.PI/360,s.ang+s.arc*Math.PI/360);ctx.stroke();
        ctx.strokeStyle=s.real?'rgba(230,50,60,.8)':'rgba(140,155,220,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.cx,s.cy,s.reach-1,s.ang-s.arc*Math.PI/360,s.ang+s.arc*Math.PI/360);ctx.stroke();
      }else{
        ctx.fillStyle=s.real?'rgba(255,140,90,.35)':'rgba(170,185,240,.25)';ctx.beginPath();ctx.arc(s.cx,s.cy,s.r,0,7);ctx.fill();
        ctx.strokeStyle=s.real?'rgba(255,214,160,.9)':'rgba(200,210,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.cx,s.cy,s.r,0,7);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
  }
  if(boss&&boss.advLine&&boss.state==='b_atk'&&boss.advLine.t<boss.adv.T){
    const l=boss.advLine,f=clamp(l.t/l.T,0,1),sx=-Math.sin(l.a)*8,sy=Math.cos(l.a)*8;
    ctx.fillStyle=`rgba(${BOSS_COL.real},${.1+.25*f})`;ctx.strokeStyle='rgba(255,150,130,.6)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(boss.x+sx,boss.y+sy);ctx.lineTo(boss.x+sx+Math.cos(l.a)*l.L,boss.y+sy+Math.sin(l.a)*l.L);
    ctx.lineTo(boss.x+Math.cos(l.a)*(l.L+10),boss.y+Math.sin(l.a)*(l.L+10));ctx.lineTo(boss.x-sx+Math.cos(l.a)*l.L,boss.y-sy+Math.sin(l.a)*l.L);ctx.lineTo(boss.x-sx,boss.y-sy);ctx.closePath();ctx.fill();ctx.stroke();
  }
  if(boss&&boss.state==='b_atk'&&boss.atk.name==='wave'&&boss.waveA!==null&&boss.waveA!==undefined&&boss.crouch){
    const f=clamp(boss.atk.t/(.85*SCALE(boss)),0,1),a=boss.waveA,nx=-Math.sin(a),ny=Math.cos(a),L=170,H=36;
    ctx.fillStyle=`rgba(${BOSS_COL.real},${.08+.2*f})`;ctx.strokeStyle='rgba(255,150,130,.55)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(boss.x+nx*H,boss.y+ny*H);ctx.lineTo(boss.x+nx*H+Math.cos(a)*L,boss.y+ny*H+Math.sin(a)*L);
    ctx.lineTo(boss.x-nx*H+Math.cos(a)*L,boss.y-ny*H+Math.sin(a)*L);ctx.lineTo(boss.x-nx*H,boss.y-ny*H);ctx.closePath();ctx.fill();ctx.stroke();
  }
}
function bossFxTop(){
  for(const s of waves){
    if(s.kind!=='circle'||!s.real||s.t>=s.tele)continue;
    const f=clamp(s.t/s.tele,0,1);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.25*f;ctx.drawImage(GLOW_RED,s.cx-s.r,s.cy-s.r*.75,s.r*2,s.r*1.5);ctx.restore();
  }
}
function beginBoss(){
  gates.southShut=true;play('gate',.7);shake=Math.max(shake,3);
  boss=newBoss();enemies=[boss];shades=[];waves=[];
  boss.swA=boss.swT=Math.PI/2;boss.face=1;
  run.phase='bossintro';run.t=0;run.introLen=run.bossIntro?1.4:5.6;run.introShort=!!run.bossIntro;
  keys.clear();
}
function skipBossIntro(){
  if(run.phase==='bossintro'&&run.t>.3&&run.t<run.introLen-.05)run.t=run.introLen-.05;
}
function bossIntroUpdate(){
  const t=run.t,b=boss;
  updateFx();bossFxUpdate();
  b.anim+=DT;
  b.cracks=.22;b.eyeV=t>2.2?2:1;
  if(!run.introShort){
    if(t<1.0)b.swT=Math.PI/2;
    else if(t<2.4){const k=(t-1.0)/1.4;b.swT=Math.PI/2-(Math.PI/2+Math.PI/2+.0)*(k*k*(3-2*k))*.5;b.swT=Math.PI/2-(Math.PI)*(k*k*(3-2*k))*.9}
    else b.swT=-Math.PI*.46+Math.sin(t*2)*.03;
    if(t>2.35&&!b.introFlash){b.introFlash=true;ring(b.x,b.y-24,40,'#ff7a4a',.6);burst(b.x,b.y-40,'#ff7a4a',14,70);play('windup',.7)}
  }else b.swT=-Math.PI*.46;
  b.swA+=angDiff(b.swA,b.swT)*Math.min(1,DT*8);
  b.face=player.x>=b.x?1:-1;
  if(t>=run.introLen){
    run.phase='fight';run.t=0;run.bossIntro=true;
    b.state='b_move';b.t=0;b.acool=1.1;b.swT=bossRest(b);b.introFlash=false;
    run.banner=null;
  }
}
function drawBossIntro(){
  const t=run.t,len2=run.introLen;
  if(run.introShort){
    const a=clamp(Math.min(t/.3,(len2-t)/.3),0,1);
    ctx.globalAlpha=a;text(BOSS_NAME,240,60,16,'#f0d28a');ctx.globalAlpha=1;
    return;
  }
  const bars=clamp(t/.6,0,1)*clamp((len2-t)/.4,0,1)*24;
  box('#05030a',0,0,W,bars);box('#05030a',0,H-bars,W,bars);
  const dim=clamp((t-.8)/.8,0,1)*clamp((len2-t)/.5,0,1);
  if(dim>0){
    const g=ctx.createRadialGradient(boss.x,boss.y-24,36,boss.x,boss.y-24,230);
    g.addColorStop(0,'rgba(0,0,5,0)');g.addColorStop(1,`rgba(0,0,5,${.62*dim})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  const ta=clamp((t-2.9)/.6,0,1)*clamp((len2-t)/.4,0,1);
  if(ta>0){
    ctx.globalAlpha=ta;
    spacedText(BOSS_NAME,240,186,22,5,'#e4dcc4',null,1);
    box('#8a6a3b',130,194,220,1);box('#a52c35',238,192,4,5);
    text(BOSS_QUOTE,240,212,10,'#d6b9a8');
    ctx.globalAlpha=1;
  }
  if(t>.8&&t<len2-.3)text(touchMode?'TAP TO SKIP':'ENTER TO SKIP',466,H-30+(bars<20?8:0),7,'#7c7a90','right');
}
function drawBossBar(){
  if(!boss||run.phase==='bossintro'||boss.state==='dead')return;
  const b=boss,x=90,w=300,y=244,h=7;
  const fade=b.state==='b_defeat'?clamp(1-(b.t-1.2)/1.2,0,1):1;
  ctx.globalAlpha=fade;
  text(BOSS_NAME,240,y-5,9,b.phase===2?'#f09a86':'#e4dcc4');
  box('#08070c',x-2,y-2,w+4,h+4);box('#3a3044',x-1,y-1,w+2,h+2);box('#16111c',x,y,w,h);
  const f=Math.max(0,Math.round(w*b.hp/b.maxHp)),g=Math.max(0,Math.round(w*b.ghost/b.maxHp));
  box('#e8dfc6',x,y,g,h);box(b.phase===2?'#d9402e':'#c8534b',x,y,f,h);box('rgba(255,255,255,.3)',x,y,f,1);
  box('#08070c',x+Math.round(w/2),y-2,1,h+4);box('#c49a52',x+Math.round(w/2),y-1,1,h+2);
  ctx.globalAlpha=1;
}
function bossReward(){
  if(run.rewarded)return;
  run.rewarded=true;run.remnant=true;
  player.maxHp++;player.hp=player.maxHp;
  ring(player.x,player.y-8,40,'#ffd682',.7);burst(player.x,player.y-10,'#ff8a8a',18,60);play('heal',.6);play('pick',.5);
}
function paintArena(g){
  for(let a=0;a<6.3;a+=.012){
    px(g,'rgba(160,30,44,.55)',240+Math.cos(a)*84,152+Math.sin(a)*52,1,1);
    px(g,'rgba(160,30,44,.35)',240+Math.cos(a)*90,152+Math.sin(a)*56,1,1);
    px(g,'rgba(110,100,120,.35)',240+Math.cos(a)*62,152+Math.sin(a)*38,1,1);
  }
  for(let i=0;i<8;i++){
    const a=i*.785+.39;
    px(g,'rgba(200,50,60,.55)',240+Math.cos(a)*84,152+Math.sin(a)*52,2,2);
    for(let r=64;r<84;r+=2)px(g,'rgba(160,30,44,.3)',240+Math.cos(a)*r*.98,152+Math.sin(a)*r*.62,1,1);
  }
  for(let i=0;i<5;i++){
    const a=i*1.2566-1.57;
    for(let t=0;t<=1;t+=.02){
      const a2=a+2.5133,x=240+Math.cos(a)*58*(1-t)+Math.cos(a2)*58*t,y=152+(Math.sin(a)*58*(1-t)+Math.sin(a2)*58*t)*.62;
      px(g,'rgba(160,30,44,.28)',x,y,1,1);
    }
  }
  for(const x of [150,330]){
    px(g,'#0b0a12',x-6,30,12,34);px(g,'#6e1b27',x-5,31,10,31);px(g,'#8f2432',x-4,31,2,31);px(g,'#4a1019',x+3,31,2,31);
    px(g,'#8a6a3b',x-5,31,10,2);px(g,'#6e1b27',x-5,62,4,4);px(g,'#6e1b27',x+1,62,4,4);px(g,'#c49a52',x-1,42,2,2);px(g,'#c49a52',x-2,44,4,1);px(g,'#c49a52',x-1,45,2,3);
  }
  for(const [x,y] of [[60,236],[420,236],[60,96],[420,96]]){
    px(g,'#0b0a12',x-2,y-6,5,9);px(g,'#cfc3a6',x-1,y-5,3,7);px(g,'#f1e8d0',x-1,y-5,1,7);
  }
}
