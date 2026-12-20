// Husk, Stalker and Brute. Shared sprite layout:
// 0-1 idle, 2-5 walk, 6-7 wind-up, 8 attack, 9 recover, 10 hurt, 11-14 death.
const KINDS={
  husk:{img:'husk',fw:32,offY:-12,cy:9,r:10,body:7,hp:115,speed:46,dmg:1,range:52,windup:.62,lock:.2,attack:.22,dash:215,recover:.85,pause:.5,kb:.9,blood:'#59a68c'},
  stalker:{img:'stalker',fw:32,offY:-12,cy:8,r:8,body:6,hp:65,speed:86,dmg:1,range:66,windup:.4,lock:.14,attack:.2,dash:275,recover:.42,pause:.55,kb:1,blood:'#9a90b4'},
  wraith:{img:null,fw:32,offY:0,cy:24,r:9,body:6,hp:55,speed:62,dmg:1,range:0,windup:.75,lock:0,attack:0,dash:0,recover:.9,pause:.5,kb:.9,blood:'#8a4a6a',ranged:true},
  brute:{img:'brute',fw:48,offY:-20,cy:16,r:16,body:11,hp:360,speed:28,dmg:2,range:58,windup:1.05,lock:.38,attack:.18,dash:0,recover:1.25,pause:.8,kb:.2,blood:'#7c9a90',reach:30,slam:38}
};
const DETECT=150,MAX_ATTACKERS=2;
let enemies=[];

function newEnemy(kind,x,y,diff){
  diff=journeyDiff(diff);
  const k=KINDS[kind],hp=Math.round(k.hp*diff.hp);
  return {kind,k,x,y,r:k.r,cy:k.cy,hp,maxHp:hp,diff,state:'spawn',t:0,dx:0,dy:1,kx:0,ky:0,flash:0,show:0,ghost:hp,recoil:0,rx:0,ry:0,flip:x>240,frame:0,anim:Math.random()*3,
    acool:rand(.2,.9),struck:false,blocked:false,orbit:Math.random()<.5?1:-1,orbitT:rand(.4,1),aggro:0,homeX:x,homeY:y,wx:0,wy:0,wt:rand(.3,1.2),dead:0};
}
const alive=()=>enemies.filter(e=>e.state!=='dead');
function nearestEnemy(x,y){let best=null,bd=1e9;for(const e of alive()){const d=len(e.x-x,e.y-y);if(d<bd){bd=d;best=e}}return best}
function enter(e,s){e.state=s;e.t=0}
const attacking=()=>enemies.filter(e=>e.state==='windup'||e.state==='attack').length;
const windupTime=e=>e.k.windup*e.diff.windup;

function hurtEnemy(e,n,px,py,finisher){
  if(e.valdrek)return hurtValdrek(e,n,px,py,finisher);
  if(e.boss)return hurtBoss(e,n,px,py,finisher);
  if(e.state==='dead')return false;
  const dealt=Math.min(n,e.hp);
  e.hp-=n;e.flash=.14;e.kx=px*e.k.kb;e.ky=py*e.k.kb;
  const hm=len(px,py)||1;e.rx=px/hm;e.ry=py/hm;e.recoil=1;e.show=3;
  impact(e.x-e.rx*3,e.y-e.cy,e.rx,e.ry,finisher||e.hp<=0,e.k.blood);
  run.stats.damage+=dealt;
  burst(e.x,e.y-e.cy,e.k.blood,finisher?14:8);number(e.x,e.y-e.cy*2-6,n,finisher?'#ffd682':'#ffeab3',finisher);
  hitFeel(e,finisher);
  if(e.hp<=0){
    enter(e,'dead');e.dead=0;run.stats.kills++;if(e.kind==='wraith')clearBolts(e);burst(e.x,e.y-e.cy,e.k.blood,26);deathFeel(e);
    return true;
  }
  // Stagger rules: the Stalker is fragile, the Husk holds a committed attack unless
  // it is a finisher, and the Brute only flinches to a finisher outside its attack.
  const committed=e.state==='windup'||e.state==='attack';
  let stun=0;
  if(e.kind==='stalker'&&e.state!=='attack')stun=finisher?.45:.26;
  if(e.kind==='husk'&&e.state!=='attack'&&(finisher||!committed))stun=finisher?.5:.3;
  if(e.kind==='brute'&&finisher&&!committed)stun=.3;
  if(e.kind==='wraith'&&e.state!=='cast')stun=finisher?.45:.3;
  if(stun){if(committed)e.acool=Math.max(e.acool,.35);enter(e,'stagger');e.stun=stun}
  else if(e.state==='idle'||e.state==='spawn')enter(e,'chase');
  return false;
}

function beginWindup(e,ox,oy,d){e.dx=ox/d;e.dy=oy/d;e.struck=false;play('windup',e.kind==='brute'?.6:.35);enter(e,'windup')}
const slamPoint=e=>[e.x+e.dx*e.k.reach,e.y+e.dy*e.k.reach];

function updateEnemy(e){
  if(e.valdrek){updateValdrek(e);return}
  if(e.boss){updateBoss(e);return}
  if(e.kind==='wraith'){updateWraith(e);return}
  const k=e.k,p=player;
  e.flash=Math.max(0,e.flash-DT);e.anim+=DT;
  e.recoil=Math.max(0,e.recoil-DT*7);e.show=Math.max(0,e.show-DT);
  if(e.ghost>e.hp&&e.show<2.5)e.ghost=Math.max(e.hp,e.ghost-e.maxHp*.6*DT);
  if(e.state==='dead'){e.dead+=DT;return}
  let vx=0,vy=0;const px=e.x,py=e.y;
  const walk=rate=>2+Math.floor(e.anim*rate)%4,idle=()=>Math.floor(e.anim*2.5)%2;
  if(p.state==='dead'){e.frame=idle();return}
  e.t+=DT;e.acool=Math.max(0,e.acool-DT);e.aggro+=DT;
  const ox=p.x-e.x,oy=p.y-e.y,d=len(ox,oy)||1,speed=k.speed*e.diff.speed;
  const canAttack=e.acool<=0&&attacking()<MAX_ATTACKERS;
  switch(e.state){
    case 'spawn':e.frame=0;if(e.t>=.8){enter(e,'idle');e.aggro=0}break;
    case 'idle':
      e.wt-=DT;
      if(e.wt<=0){e.wt=rand(.8,2);e.wx=e.wy=0;if(Math.random()<.6){const a=Math.random()*7,gx=e.homeX+Math.cos(a)*22-e.x,gy=e.homeY+Math.sin(a)*22-e.y,g=len(gx,gy)||1;e.wx=gx/g;e.wy=gy/g}}
      if(e.wx||e.wy){e.flip=e.wx<0;e.frame=walk(3);vx=e.wx*16;vy=e.wy*16}else e.frame=idle();
      if(d<=DETECT*(jr()?1.25:1)||e.aggro>1.6){play('alert',.35);enter(e,'alert')}
      break;
    case 'alert':e.flip=ox<0;e.frame=0;if(e.t>=.4)enter(e,'chase');break;
    case 'chase':
      e.flip=ox<0;
      if(e.kind==='stalker'){
        // Rush in, circle, then pounce.
        e.frame=walk(12);
        if(d>80){const w=Math.sin(e.anim*7)*.45;vx=(ox/d-oy/d*w)*speed;vy=(oy/d+ox/d*w)*speed}
        else{
          const radial=(d-54)/30;
          vx=(-oy/d*e.orbit+ox/d*radial)*speed*.85;vy=(ox/d*e.orbit+oy/d*radial)*speed*.85;
          e.orbitT-=DT;
          if(e.blocked)e.orbit*=-1;
          if(e.orbitT<=0&&d<=k.range&&canAttack){e.orbitT=rand(.2,.7);beginWindup(e,ox,oy,d)}
        }
      }else{
        if(d<=k.range&&canAttack)beginWindup(e,ox,oy,d);
        else if(d>k.body+17){
          e.frame=walk(e.kind==='brute'?4:6);vx=ox/d*speed;vy=oy/d*speed;
          if(e.blocked){vx+=-oy/d*speed*.8*e.orbit;vy+=ox/d*speed*.8*e.orbit}
        }else e.frame=idle();
      }
      break;
    case 'windup':{
      const total=windupTime(e);
      e.frame=e.t<total*.45?6:7;
      if(e.t<total-k.lock){e.dx=ox/d;e.dy=oy/d;e.flip=ox<0}
      if(e.t>=total){
        enter(e,'attack');
        if(e.kind==='brute'){
          const [sx,sy]=slamPoint(e);
          ring(sx,sy,k.slam+4,'#ffb066');burst(sx,sy,'#9aa6c0',22,110);play('slam',.8);shake=Math.max(shake,4);
          if(len(p.x-sx,p.y-sy)<=k.slam+3)hurtPlayer(k.dmg,e.dx*260,e.dy*260);
        }else play('lunge',.45);
      }
      break;}
    case 'attack':
      e.frame=8;
      if(k.dash){vx=e.dx*k.dash*e.diff.speed;vy=e.dy*k.dash*e.diff.speed}
      if(e.t>=k.attack){e.acool=k.recover+k.pause*e.diff.windup*(e.diff.rest||1);enter(e,'recover')}
      break;
    case 'recover':e.frame=9;if(e.t>=k.recover)enter(e,e.kind==='stalker'?'retreat':'chase');break;
    case 'retreat':e.frame=walk(12);vx=-ox/d*speed*1.2;vy=-oy/d*speed*1.2;if(e.t>=.25||d>90)enter(e,'chase');break;
    case 'stagger':e.frame=10;if(e.t>=e.stun)enter(e,'chase');break;
  }
  // Step apart from the player and from each other. Touching is harmless.
  if(e.state!=='attack'){
    const space=k.body+8;
    if(d<space){vx-=ox/d*50;vy-=oy/d*50}
    for(const o of enemies){
      if(o===e||o.state==='dead')continue;
      const sx=e.x-o.x,sy=e.y-o.y,sd=len(sx,sy),m=(k.body+o.k.body)*1.5;
      if(sd<m&&sd>.1){vx+=sx/sd*40;vy+=sy/sd*40}
    }
  }
  e.x+=(vx+e.kx)*DT;e.y+=(vy+e.ky)*DT;
  e.blocked=collide(e,-4,k.body,false);
  vecToward(e,'kx','ky',0,0,800*DT);
  // Dash damage tests the whole path moved this step, so it cannot skip past the player.
  if(e.state==='attack'&&k.dash&&!e.struck&&segDist(p.x,p.y,px,py,e.x,e.y)<=k.body+10){
    e.struck=true; // one chance per attack, even if it was dodged
    hurtPlayer(k.dmg,e.dx*220,e.dy*220);
  }
}

// Ground warnings are drawn under every actor.
function drawTelegraphs(){
  drawBossGround();
  for(const e of enemies){
    wraithTelegraph(e);
    if(e.state!=='windup')continue;
    const k=e.k,total=windupTime(e),f=clamp(e.t/total,0,1),locked=e.t>=total-k.lock;
    ctx.fillStyle=`rgba(242,76,51,${.1+.25*f})`;ctx.strokeStyle=locked?'rgba(255,170,125,.95)':'rgba(242,100,70,.4)';ctx.lineWidth=1;
    if(e.kind==='brute'){
      const [x,y]=slamPoint(e),R=k.slam;
      ctx.beginPath();ctx.ellipse(x,y,R,R,0,0,7);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.ellipse(x,y,R*f,R*f,0,0,7);ctx.fill();
    }else{
      const L=k.dash*e.diff.speed*k.attack,sx=-e.dy*6,sy=e.dx*6;
      ctx.beginPath();ctx.moveTo(e.x+sx,e.y+sy);ctx.lineTo(e.x+sx*.7+e.dx*L,e.y+sy*.7+e.dy*L);ctx.lineTo(e.x+e.dx*(L+7),e.y+e.dy*(L+7));
      ctx.lineTo(e.x-sx*.7+e.dx*L,e.y-sy*.7+e.dy*L);ctx.lineTo(e.x-sx,e.y-sy);ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
}
function drawEnemy(e){
  if(e.valdrek){drawValdrek(e);return}
  if(e.boss){drawBoss(e);return}
  if(e.kind==='wraith'){drawWraith(e);return}
  const k=e.k;
  if(e.state==='dead'&&e.dead>1)return;
  const alpha=e.state==='dead'?1-clamp((e.dead-.7)/.3,0,1):e.state==='spawn'?clamp(e.t/.8,.1,1):1;
  const sw=k.body*3.4;
  ctx.globalAlpha=alpha;ctx.drawImage(IMG.shadow,e.x-sw/2,e.y-sw/6,sw,sw/3);ctx.globalAlpha=1;
  const jitter=e.state==='windup'?Math.sin(e.t*60)*.8:0;
  const frame=e.state==='dead'?11+Math.min(3,Math.floor(e.dead/.45*4)):e.frame;
  const rec=e.recoil*e.recoil*3.5,tremble=e.state==='stagger'?(Math.floor(e.t*40)%2?1:-1):0;
  sprite(IMG[k.img],frame,k.fw,e.x+jitter+e.rx*rec+tremble,e.y+e.ry*rec*.5,k.offY,e.flip,e.flash>.08?'#fff':'#ffb4a4',e.flash/.14,alpha);
  const top=e.y-(e.kind==='brute'?42:28);
  if(e.state==='alert'){ctx.fillStyle='#ffd959';ctx.fillRect(e.x-1,top-6,2,6);ctx.fillRect(e.x-1,top+2,2,2)}
  if(e.state!=='dead'&&e.show>0)drawEnemyBar(e,top);
}
function drawEnemyBar(e,top){
  const w=Math.round(e.k.body*2.6),x=Math.round(e.x-w/2),y=Math.round(top),f=Math.max(1,Math.ceil(w*e.hp/e.maxHp)),g=Math.ceil(w*e.ghost/e.maxHp);
  ctx.globalAlpha=clamp(e.show/.5,0,1);
  ctx.fillStyle='#0d0a14';ctx.fillRect(x-1,y-1,w+2,5);
  ctx.fillStyle='#2b2030';ctx.fillRect(x,y,w,3);
  ctx.fillStyle='#e8dfc6';ctx.fillRect(x,y,g,3);
  ctx.fillStyle=e.hp/e.maxHp>.3?'#c8534b':'#ff8060';ctx.fillRect(x,y,f,3);
  ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x,y,f,1);
  if(e.kind==='brute'){ctx.fillStyle='#0d0a14';for(let i=1;i<4;i++)ctx.fillRect(x+Math.round(w*i/4),y,1,3)}
  ctx.globalAlpha=1;
}
