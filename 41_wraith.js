let bolts=[];
const WR={band:[105,175],flee:92,prep:.75,cast:.36,recover:.9,cd:2.6,minDist:40,maxRange:240,first:1.7,hover:12};
const WR_BOLT={speed:100,turn:.7,cap:.96,track:.9,near:40,life:2.6,r:4,fan:.28,gap:.12};
const WRC=document.createElement('canvas');WRC.width=48;WRC.height=52;
const WRT=document.createElement('canvas');WRT.width=48;WRT.height=52;

const wraithCasters=()=>enemies.filter(o=>o.kind==='wraith'&&(o.state==='prep'||o.state==='cast')).length;
const wraithPrepTime=e=>WR.prep*e.diff.windup;
function clearBolts(owner){bolts=owner?bolts.filter(b=>b.owner!==owner):[]}

function wraithFrame(g,o){
  g.clearRect(0,0,48,52);
  g.globalCompositeOperation='source-over';
  const P=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const t=o.t,O='#0b0a12',lean=o.lean||0,arm=o.arm||0,orb=o.orb||0,hot=o.hot||0,dis=o.dis||0;
  const hy=dis*dis*30,hcx=20,hcy=15+hy;
  for(let i=0;i<52;i++){
    const a=i/52*6.2832+t*.15;
    if(Math.cos(a-2.2)>.9)continue;
    P(hot?'#d0606a':'#8a6878',hcx+Math.cos(a)*11.5,hcy+Math.sin(a)*11.5);
  }
  for(let k=0;k<4;k++){
    const a=k*1.5708+.4+t*.15,c=Math.cos(a),s=Math.sin(a);
    P(hot?'#e87a80':'#a07888',hcx+c*13,hcy+s*13);P('#8a6878',hcx+c*14,hcy+s*14);P('#6a4a58',hcx+c*15,hcy+s*15);
  }
  for(let x=8;x<=32;x++){
    const dx=(x-20)/12,adx=Math.abs(dx);
    const len=9+(1-adx)*6+Math.sin(x*1.9+t*3)*2.2+((x*7)%5)-2;
    const sx=x+lean*3;
    const bot=Math.min(51,34+Math.max(5,Math.round(len)));
    for(let y=34;y<=bot;y++){
      const k=(y-34)/(bot-34||1);
      let c=(x+y)%7===0?'#4a4358':'#3f3b4d';
      if(k>.45)c=k>.8?((x%3===0)?'#d94033':'#a52c35'):(k>.62?'#7a1b26':'#52303c');
      P(c,sx+(y-34)*lean*.12,y);
    }
    P(O,sx+(bot-34)*lean*.12,Math.min(51,bot+1));
  }
  for(let y=22;y<=34;y++){
    const hw=6+(y-22)*.5;
    P(O,20-hw-1,y,2*hw+3,1);
    P('#3f3b4d',20-hw,y,2*hw+1,1);
    P('#6b6578',20-hw,y,Math.max(1,hw*.5),1);
    P('#2a2635',20+hw*.45,y,Math.max(1,hw*.55),1);
  }
  P('#a52c35',12,34,3,1);P('#7a1b26',16,34,2,1);P('#a52c35',23,34,3,1);P('#7a1b26',28,34,2,1);
  P('#7a1b26',19,27,2,1);P('#a52c35',20,28,1,3);
  const hood=[3,5,6,7,7,8,8,8,8,8,8,8,8,8,8,8,8,7,7,7];
  hood.forEach((hw,i)=>{
    const y=6+i;
    P(O,20-hw-1,y,2*hw+3,1);
    P('#4a4358',20-hw,y,2*hw+1,1);
    P('#6b6578',20-hw,y,Math.max(2,Math.round(hw*.7)),1);
    P('#2a2635',20+hw-2,y,3,1);
    if(i<4)P('#7d768a',20-hw+1,y,Math.max(1,hw-3),1);
  });
  P('#a52c35',12,15,1,1);P('#7a1b26',28,17,1,1);P('#a52c35',13,22,1,1);
  const face=[3,4,5,5,5,5,5,5,4,4,3];
  face.forEach((hw,i)=>P('#07050a',20-hw,11+i,2*hw+1,1));
  const core=hot?'#ffd0c0':'#ff4a5a',halo=hot?'#c8343f':'#7a1b26';
  P(halo,19,13,3,1);P(halo,17,15,1,1);P(halo,23,15,1,1);P(halo,19,19,3,1);P(halo,20,12,1,1);
  P(core,20,13,1,7);P(core,18,15,5,1);
  if(hot)P('#ffffff',20,15,1,1);
  if(arm>0){
    const sx=27,sy=29,hx=sx+3+arm*6,hy2=sy-arm*5+(1-arm)*2;
    for(let i=0;i<=4;i++){
      const f=i/4,x=sx+(hx-sx)*f,y=sy+(hy2-sy)*f;
      P(O,x-1,y-1,4,4);P(i<3?'#4a4358':'#6b6578',x,y,2,2);
    }
    P(O,hx,hy2-1,3,3);P('#a8a0b4',hx+1,hy2,1,1);
    if(orb>0){
      const r=1+orb*3.6,cx=hx+3,cy=hy2+.5;
      for(let yy=-5;yy<=5;yy++)for(let xx=-5;xx<=5;xx++){
        const d=Math.sqrt(xx*xx+yy*yy);
        if(d<=r)P(d<r*.4?'#ffd0c0':d<r*.75?'#ff4a5a':'#a52c35',cx+xx,cy+yy);
        else if(d<=r+1.2&&((xx+yy)&1))P('#7a1b26',cx+xx,cy+yy);
      }
      for(let k=0;k<4;k++){const a=t*8+k*1.57;P('#ff7a6a',cx+Math.cos(a)*(r+2.5),cy+Math.sin(a)*(r+2.5))}
    }
  }
  if(dis>0){
    g.globalCompositeOperation='destination-out';
    for(let x=0;x<48;x++){
      const cut=52-dis*66+Math.sin(x*2.3)*4+((x*5)%4);
      g.fillStyle='#000';g.fillRect(x,Math.max(0,Math.round(cut)),1,52);
    }
    g.globalCompositeOperation='source-over';
  }
}

function drawWraith(e){
  if(e.state==='dead'&&e.dead>1.2)return;
  const dis=e.state==='dead'?clamp(e.dead/1.0,0,1):0;
  const a=(e.state==='spawn'?clamp(e.t/.8,.1,1):1)*(e.state==='dead'?1-clamp((e.dead-.8)/.4,0,1):1);
  const H=WR.hover+Math.sin(e.anim*3)*2;
  const sw=22*(1-dis*.5);
  ctx.globalAlpha=a*.9;ctx.drawImage(IMG.shadow,e.x-sw/2,e.y-sw/6,sw,sw/3);ctx.globalAlpha=1;
  const total=wraithPrepTime(e);
  const o={t:e.anim,lean:e.lean||0,arm:0,orb:0,hot:0,dis};
  if(e.state==='prep'){const f=clamp(e.t/total,0,1);o.arm=clamp(f*2,0,1);o.orb=f;o.hot=f>.6?1:0}
  else if(e.state==='cast'){o.arm=1;o.orb=Math.max(0,1-e.t/.2);o.hot=1}
  else if(e.state==='recover'){o.arm=clamp(1-e.t/.5,0,1)}
  wraithFrame(WRC.getContext('2d'),o);
  let src=WRC;
  if(e.flash>.08){
    const g=WRT.getContext('2d');g.clearRect(0,0,48,52);g.drawImage(WRC,0,0);
    g.globalCompositeOperation='source-atop';g.globalAlpha=e.flash/.14;g.fillStyle='#fff';g.fillRect(0,0,48,52);
    g.globalCompositeOperation='source-over';g.globalAlpha=1;src=WRT;
  }
  const rec=e.recoil*e.recoil*3.5,tremble=e.state==='stagger'?(Math.floor(e.t*40)%2?1:-1):0;
  ctx.save();ctx.globalAlpha=a;
  ctx.translate(Math.round(e.x+e.rx*rec+tremble),Math.round(e.y-H+e.ry*rec*.5));
  if(e.flip)ctx.scale(-1,1);
  ctx.drawImage(src,-20,-50);
  ctx.restore();ctx.globalAlpha=1;
  if(e.state==='prep'||e.state==='cast'){
    const f=e.state==='prep'?clamp(e.t/total,0,1):1;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(.1+.22*f)*a;
    ctx.drawImage(GLOW_RED,e.x-26,e.y-H-52,52,52);ctx.restore();
  }
  const top=e.y-H-54;
  if(e.state==='alert'){ctx.fillStyle='#ffd959';ctx.fillRect(e.x-1,top-6,2,6);ctx.fillRect(e.x-1,top+2,2,2)}
  if(e.state!=='dead'&&e.show>0)drawEnemyBar(e,top);
}

function wraithTelegraph(e){
  if(e.kind!=='wraith'||e.state!=='prep')return;
  const total=wraithPrepTime(e),f=clamp(e.t/total,0,1);
  if(f<.55)return;
  const base=Math.atan2(player.y-e.y,player.x-e.x),k=(f-.55)/.45;
  ctx.strokeStyle=`rgba(242,76,51,${.1+.28*k})`;ctx.lineWidth=1;ctx.setLineDash([3,4]);
  for(let i=0;i<3;i++){
    const a=base+(i-1)*WR_BOLT.fan;
    ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(a)*(40+60*k),e.y+Math.sin(a)*(40+60*k));ctx.stroke();
  }
  ctx.setLineDash([]);
}

function launchBolt(e,i){
  const a=Math.atan2(player.y-e.y,player.x-e.x)+(i-1)*WR_BOLT.fan;
  bolts.push({x:e.x+Math.cos(a)*8,y:e.y,a,age:0,turned:0,owner:e,dead:false,trail:[]});
  burst(e.x+Math.cos(a)*8,e.y-WR.hover-8,'#ff4a5a',6,50);play('lunge',.3);
}
function boltDie(b){b.dead=true;burst(b.x,b.y-14,'#ff7a6a',7,45)}
function wraithFxUpdate(){
  if(!bolts.length)return;
  for(const b of bolts){
    b.age+=DT;
    if(b.age<WR_BOLT.track){
      const dx=player.x-b.x,dy=player.y-b.y,d=len(dx,dy);
      if(d>WR_BOLT.near){
        const left=WR_BOLT.cap-b.turned,m=Math.min(WR_BOLT.turn*DT,left),st=clamp(angDiff(b.a,Math.atan2(dy,dx)),-m,m);
        b.a+=st;b.turned+=Math.abs(st);
      }
    }
    b.trail.push([b.x,b.y]);if(b.trail.length>7)b.trail.shift();
    b.x+=Math.cos(b.a)*WR_BOLT.speed*DT;b.y+=Math.sin(b.a)*WR_BOLT.speed*DT;
    if(player.state!=='dead'&&player.dinv<=0&&player.hinv<=0&&run.phase==='fight'&&len(b.x-player.x,b.y-player.y)<=WR_BOLT.r+5){
      if(hurtPlayer(1,Math.cos(b.a)*180,Math.sin(b.a)*180)){boltDie(b);continue}
    }
    if(b.age>WR_BOLT.life||b.x<10||b.x>470||b.y<40||b.y>258){boltDie(b);continue}
    for(const [sx,sy,sr] of solids())if(len(b.x-sx,b.y-sy)<sr+2){boltDie(b);break}
  }
  bolts=bolts.filter(b=>!b.dead);
}
function drawBolts(){
  for(const b of bolts){
    ctx.globalAlpha=.35;ctx.drawImage(IMG.shadow,b.x-5,b.y-1,10,3);ctx.globalAlpha=1;
    const n=b.trail.length;
    for(let i=0;i<n;i++){
      const [tx,ty]=b.trail[i],f=(i+1)/(n+1);
      ctx.globalAlpha=.55*f;ctx.fillStyle=f>.6?'#ff4a5a':'#7a1b26';
      ctx.fillRect(Math.round(tx-1),Math.round(ty-14-1),2,2);
    }
    ctx.globalAlpha=1;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.45;ctx.drawImage(GLOW_RED,b.x-9,b.y-14-9,18,18);ctx.restore();
    const x=Math.round(b.x),y=Math.round(b.y-14);
    ctx.fillStyle='#a52c35';ctx.fillRect(x-3,y-2,6,4);ctx.fillRect(x-2,y-3,4,6);
    ctx.fillStyle='#ff4a5a';ctx.fillRect(x-2,y-1,4,3);ctx.fillRect(x-1,y-2,2,5);
    ctx.fillStyle='#ffd0c0';ctx.fillRect(x-1,y-1,2,2);
  }
}

function wraithSteer(e,ox,oy,d,speed){
  const nx=ox/d,ny=oy/d;let vx=0,vy=0;
  if(d<WR.flee){
    const tx=-ny*e.orbit,ty=nx*e.orbit;
    vx=(-nx*.8+tx*.6)*speed*1.15;vy=(-ny*.8+ty*.6)*speed*1.15;
  }else if(d>WR.band[1]){vx=nx*speed*.8;vy=ny*speed*.8}
  else{
    e.orbitT-=DT;if(e.orbitT<=0){e.orbit*=-1;e.orbitT=rand(1.2,2.6)}
    const radial=clamp((d-140)/40,-1,1)*.4;
    vx=(-ny*e.orbit*.5+nx*radial)*speed*.6;vy=(nx*e.orbit*.5+ny*radial)*speed*.6;
  }
  const m=46;
  if(e.x<18+m)vx+=(18+m-e.x)/m*speed;
  if(e.x>462-m)vx-=(e.x-(462-m))/m*speed;
  if(e.y<44+m)vy+=(44+m-e.y)/m*speed;
  if(e.y>255-m)vy-=(e.y-(255-m))/m*speed;
  const l=len(vx,vy),cap=speed*1.2;
  if(l>cap){vx*=cap/l;vy*=cap/l}
  return [vx,vy];
}
function updateWraith(e){
  const k=e.k,p=player;
  e.flash=Math.max(0,e.flash-DT);e.anim+=DT;
  e.recoil=Math.max(0,e.recoil-DT*7);e.show=Math.max(0,e.show-DT);
  if(e.ghost>e.hp&&e.show<2.5)e.ghost=Math.max(e.hp,e.ghost-e.maxHp*.6*DT);
  if(e.state==='dead'){
    e.dead+=DT;
    if(e.dead<1&&Math.random()<DT*30)fx.push({type:'m',x:e.x+rand(-8,8),y:e.y-rand(10,40),vx:rand(-8,8),vy:-rand(16,36),life:.9,max:.9,c:Math.random()<.5?'#a52c35':'#5a5568'});
    return;
  }
  if(p.state==='dead')return;
  e.t+=DT;e.acool=Math.max(0,e.acool-DT);e.aggro+=DT;
  const ox=p.x-e.x,oy=p.y-e.y,d=len(ox,oy)||1,speed=k.speed*e.diff.speed;
  let vx=0,vy=0;
  switch(e.state){
    case 'spawn':if(e.t>=.8){enter(e,'idle');e.aggro=0;e.acool=WR.first}break;
    case 'idle':
      e.wt-=DT;
      if(e.wt<=0){e.wt=rand(.8,2);e.wx=e.wy=0;if(Math.random()<.6){const a=Math.random()*7,gx=e.homeX+Math.cos(a)*22-e.x,gy=e.homeY+Math.sin(a)*22-e.y,g=len(gx,gy)||1;e.wx=gx/g;e.wy=gy/g}}
      vx=e.wx*14;vy=e.wy*14;
      if(d<=DETECT+70||e.aggro>1.6){play('alert',.3);enter(e,'alert')}
      break;
    case 'alert':e.flip=ox<0;if(e.t>=.4)enter(e,'drift');break;
    case 'drift':
      e.flip=ox<0;
      [vx,vy]=wraithSteer(e,ox,oy,d,speed);
      if(e.blocked)e.orbit*=-1;
      if(e.acool<=0&&e.t>.5&&d>=WR.minDist&&d<=WR.maxRange&&wraithCasters()===0){play('windup',.35);enter(e,'prep')}
      break;
    case 'prep':
      e.flip=ox<0;vx=-ox/d*speed*.12;vy=-oy/d*speed*.12;
      if(e.t>=wraithPrepTime(e)){enter(e,'cast');e.fired=0}
      break;
    case 'cast':
      while(e.fired<3&&e.t>=e.fired*WR_BOLT.gap){launchBolt(e,e.fired);e.fired++}
      if(e.t>=WR.cast){e.acool=WR.cd+rand(0,.8);enter(e,'recover')}
      break;
    case 'recover':
      vx=-ox/d*speed*.3;vy=-oy/d*speed*.3;
      if(e.t>=WR.recover)enter(e,'drift');
      break;
    case 'stagger':if(e.t>=e.stun)enter(e,'drift');break;
  }
  if(e.state!=='cast'){
    for(const o of enemies){
      if(o===e||o.state==='dead')continue;
      const sx=e.x-o.x,sy=e.y-o.y,sd=len(sx,sy),m=(k.body+o.k.body)*1.5;
      if(sd<m&&sd>.1){vx+=sx/sd*40;vy+=sy/sd*40}
    }
  }
  e.x+=(vx+e.kx)*DT;e.y+=(vy+e.ky)*DT;
  e.blocked=collide(e,-4,k.body,false);
  vecToward(e,'kx','ky',0,0,800*DT);
  e.lean=toward(e.lean||0,clamp(-vx/60,-1,1)*(e.flip?-1:1),DT*6);
}
