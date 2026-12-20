const MAP_PHASES=['enter','fight','cleared','exit'];
const SEC_NAMES={0:'THE TRAINING HALL',1:'THE FORGOTTEN KINGDOM',2:'THE DEEPER RUINS',3:'THE ROYAL APPROACH'};
const rs=i=>run.rooms[i]||(run.rooms[i]={visited:false,cleared:false,used:false,lit:false});
const ruinsPlan=()=>run.plan[run.index];
const ruinsDone=i=>{const k=run.plan[i].kind;return !!rs(i).cleared||k==='fountain'||k==='witch'||k==='shrine'||k==='tutorial'};
const roomLabel=()=>ruinsPlan().label;
const hasDoor=(p,D)=>p.doors[D]!==null||!!p.virt[D];
const FACE={S:-Math.PI/2,N:Math.PI/2,W:0,E:Math.PI};

function makeRuinsRoom(p){
  const l=p.layout;
  return {seed:ROOMS[p.base].seed*7+p.id*13+3,name:p.name,tone:l.tone||ROOMS[p.base].tone,pillars:l.pillars,braziers:l.braziers,puddles:l.puddles,bones:l.bones,
    foes:p.foes,base:p.base,kind:p.kind,solid:(l.solid||[]).concat(ruinSolids(l)),walls:l.walls,rubble:l.rubble,bare:!!l.bare||p.doors.E!==null||p.doors.W!==null,
    idx:p.id,diff:p.diff,doors:p.doors,sec:p.sec};
}

function ruinsLocked(p,D){
  if(p.vrest)return D==='N'&&!run.vdoorOpen;
  if(rs(p.id).used)return false;
  if(p.kind==='tutorial')return D==='N'&&!(run.tut&&run.tut.open);
  if(p.kind==='gate')return D==='N';
  if(p.kind==='shrine'){const t=p.doors[D];return t!==null&&run.plan[t].kind==='reaper'}
  return false;
}
function ruinsDoorTarget(D){
  const p=ruinsPlan();
  if(p.virt[D]||p.doors[D]===null)return 0;
  if(ruinsLocked(p,D))return 0;
  const ph=run.phase;
  if(ph==='reaperintro')return 0;
  if(ph==='exit')return 1;
  if(ph==='enter')return ruinsDone(p.id)||D===run.entryDoor?1:0;
  if(ph==='fight'||ph==='bossintro'||ph==='cleared'||ph==='cards')return 0;
  return run.rdoor[D];
}
function ruinsDoorsUpdate(snap){
  for(const D of DIRS){
    const t=ruinsDoorTarget(D);
    run.rdoor[D]=snap?t:toward(run.rdoor[D],t,DT*2);
  }
}
function ruinsEnter(i,opts){
  const p=run.plan[i],from=opts&&opts.door||'S',e=ENTRY[from];
  rs(i).visited=true;
  run.entryDoor=from;run.entry=e;run.sealT=0;run.exitDoor=null;run.mapOpen=false;
  Object.assign(player,{x:e[0],y:e[1],aim:FACE[from]});
  run.banner={text:`ROOM ${p.label}`,sub:room.name,t:1.8};
  if(p.sec===2&&!run.sec2){run.sec2=true;run.banner={text:'THE DEEPER RUINS',sub:"Beneath the Watcher's vigil, the stair goes on.",big:true,t:2.6}}
  if(p.kind==='tutorial'){tutorialEnter();run.banner={text:'THE TRAINING HALL',sub:'Learn the way of the blade',big:true,t:2.6}}
  if(p.kind==='reaper'&&!rs(i).cleared)reaperEnter();
  if(p.kind==='boss'){run.fadeInLen=.9;run.banner={text:"THE WATCHER'S VIGIL",sub:'The stair descends into ash.',big:true,t:2.6}}
  if(p.kind==='reaper'){run.fadeInLen=.9;run.banner={text:'THE VEILED DAIS',sub:'The last vigil is behind you.',big:true,t:2.6}}
  if(ruinsDone(i)){run.phase='exit';run.t=0}
  ruinsDoorsUpdate(true);
}
function ruinsNext(){
  const t=ruinsPlan().doors[run.exitDoor];
  return t===null||t===undefined?run.index:t;
}
function ruinsInExit(D){
  if(D==='N')return player.y<=40&&Math.abs(player.x-GATE_X)<16;
  if(D==='S')return player.y>=258&&Math.abs(player.x-GATE_X)<16;
  if(D==='W')return player.x<=14&&Math.abs(player.y-DOOR_Y)<18;
  return player.x>=466&&Math.abs(player.y-DOOR_Y)<18;
}
function ruinsExitStep(){
  const p=ruinsPlan();
  if(run.t>.4){
    for(const D of DIRS)if(run.rdoor[D]>=1&&p.doors[D]!==null&&ruinsInExit(D)){run.phase='fadeout';run.t=0;run.exitDoor=D;const nk=run.plan[p.doors[D]].kind;run.fadeLen=nk==='boss'||nk==='reaper'?.9:.35;return}
  }
}
function ruinsReward(){
  const k=roomKind();
  return (k==='combat'||k==='elite'||k==='gate')&&rollCards().length>0;
}
function ruinsRoomCleared(){
  const i=run.index,kind=roomKind();
  run.stats.cleared++;rs(i).cleared=true;
  if(mods.wind){const got=healPlayer(1);if(got)number(player.x,player.y-26,'+1','#ff9a9a',true)}
  if(kind==='boss'){
    bossReward();
    run.phase='exit';run.t=0;
    run.banner={text:'THE WATCHER HAS FALLEN',sub:'The vigil is ended. The way deeper is open.',big:true,t:3};
    ring(player.x,player.y-8,46,'#e0b866',.6);burst(player.x,player.y-10,'#ffd682',16,70);play('pick',.3);
    return;
  }
  if(kind==='gate')shrineLight();
  run.phase='cleared';run.t=0;run.banner={text:'ROOM CLEARED',sub:'The hall falls silent',big:true,t:1.5};
  ring(player.x,player.y-8,46,'#e0b866',.55);burst(player.x,player.y-10,'#ffd682',14,70);play('pick',.3);
}
function ruinsAfterClear(){
  if(ruinsReward()){run.phase='cards';run.t=0;run.cards=rollCards();run.hover=-1}
  else{
    run.phase='exit';run.t=0;run.banner={text:'THE WAY IS OPEN',t:1.4};play('gate',.4);
    ring(player.x,player.y-8,30,'#e0b866',.5);
  }
}

function paintWall(g,x,y,w,h,seed){
  px(g,'rgba(0,0,0,.4)',x-1,y+h+4,w+3,3);
  px(g,'#0b0a12',x-1,y-1,w+2,h+6);
  px(g,'#2b3043',x,y+h,w,4);
  px(g,'#3b4054',x,y,w,h);
  px(g,'#565d76',x,y,w,1);
  px(g,'#1c1f2c',x,y+h+3,w,1);
  const long=Math.max(w,h);
  for(let i=6;i<long-2;i+=7+((i*5+seed)%4)){
    if(w>=h)px(g,'#2b3043',x+i,y+1,1,h-1);else px(g,'#2b3043',x+1,y+i,w-1,1);
  }
  for(let i=0;i<3;i++){
    const t=((seed*31+i*17)%97)/97;
    if(w>=h){px(g,'#0b0a12',x+Math.floor(t*(w-4)),y,3,2)}else{px(g,'#0b0a12',x,y+Math.floor(t*(h-4)),2,3)}
  }
}
function paintRubble(g,x,y,r,seed){
  px(g,'rgba(0,0,0,.4)',x-r,y+r*.5,r*2+2,3);
  const cols=['#2b3043','#3b4054','#4d536b','#666d88'];
  for(let i=0;i<6;i++){
    const a=(seed*7+i*53)%360*Math.PI/180,d=(i%3)*r*.35,sz=3+((seed+i*5)%4);
    const cx=x+Math.cos(a)*d-sz/2,cy=y+Math.sin(a)*d*.7-sz/2;
    px(g,'#0b0a12',cx-1,cy-1,sz+2,sz+2);px(g,cols[(i+seed)%4],cx,cy,sz,sz);px(g,'#666d88',cx,cy,sz,1);
  }
}
function paintRuins(g){
  let k=0;
  for(const [x,y,w,h] of room.walls||[])paintWall(g,x,y,w,h,room.seed+(k++)*13);
  for(const [x,y,r] of room.rubble||[])paintRubble(g,x,y,r,Math.floor(x*3+y*7));
}

function doorArrows(cx,cy,dx,dy){
  const b=Math.floor(time*3)%2;ctx.fillStyle='#e0b866';
  for(let k=0;k<4;k++){
    if(dy)ctx.fillRect(cx-4+k,cy+dy*(k+b),1,2),ctx.fillRect(cx+3-k,cy+dy*(k+b),1,2);
    else ctx.fillRect(cx+dx*(k+b),cy-4+k,2,1),ctx.fillRect(cx+dx*(k+b),cy+3-k,2,1);
  }
}
function drawSideDoor(D,k){
  const x=D==='W'?0:464,y=DOOR_Y-22,w=16,h=44;
  ctx.fillStyle='#0b0a12';ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#2b3043';ctx.fillRect(x,y,w,3);ctx.fillRect(x,y+h-3,w,3);
  ctx.fillStyle='#565d76';ctx.fillRect(x,y,w,1);
  ctx.fillStyle='#161420';ctx.fillRect(x+(D==='W'?0:2),y+3,14,h-6);
  const barH=Math.round((h-6)*(1-clamp(k,0,1)));
  if(barH>0){
    ctx.fillStyle='#4a5068';
    for(let i=0;i<5;i++){const by=y+3+i*8;if(by<y+3+barH)ctx.fillRect(x,by,w,2)}
    ctx.fillStyle='#6a6f88';ctx.fillRect(x+(D==='W'?13:1),y+3,2,barH);
    ctx.fillStyle='#7a2430';ctx.fillRect(x+7,y+3+Math.floor(barH/2),2,2);
  }
  if(k>0){
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.28*k*(.8+.2*Math.sin(time*5));
    ctx.drawImage(GLOW_WARM,D==='W'?-20:444,DOOR_Y-34,56,68);
    ctx.restore();
  }
}
function drawRuinsGates(){
  if(valRoom()){valDrawDoors();return}
  const p=ruinsPlan(),d=run.rdoor;
  for(const D of DIRS){
    if(!hasDoor(p,D))continue;
    const k=d[D];
    if(D==='N'){
      if(k>0){
        ctx.save();ctx.globalCompositeOperation='lighter';
        const g=k*(.8+.2*Math.sin(time*5));
        ctx.globalAlpha=.3*g;ctx.drawImage(GLOW_WARM,GATE_X-46,0,92,64);
        ctx.globalAlpha=.1*g;ctx.drawImage(GLOW_WARM,GATE_X-34,40,68,84);
        ctx.restore();
      }
      ctx.drawImage(IMG.gateN,(k<=0?0:k<1?1:2)*48,0,48,44,GATE_X-24,0,48,44);
    }else if(D==='S')ctx.drawImage(IMG.gateS,(k>=1?1:0)*48,0,48,16,GATE_X-24,254,48,16);
    else drawSideDoor(D,k);
    if(run.phase==='exit'&&k>=1){
      if(D==='N')doorArrows(GATE_X,62,0,1);
      else if(D==='S')doorArrows(GATE_X,238,0,-1);
      else if(D==='W')doorArrows(30,DOOR_Y,1,0);
      else doorArrows(450,DOOR_Y,-1,0);
    }
  }
}

function toggleMap(){
  if(!ruinsOn())return;
  if(run.mapOpen){run.mapOpen=false;return}
  if(MAP_PHASES.includes(run.phase)&&!paused&&player.state!=='dead')run.mapOpen=true;
}
function mapModel(){
  const sec=ruinsPlan().sec,W5=5,H5=sec===1?4:3,byId=Object.fromEntries(run.plan.map(n=>[n.id,n]));
  const pos=n=>[240+(n.gx-(W5-1)/2)*72,142+(n.gy-(H5-1)/2)*46];
  const rooms=[],links=[],fog=[],fogAt=new Set();
  for(const n of run.plan){
    if(n.sec!==sec||!rs(n.id).visited)continue;
    const [x,y]=pos(n);
    rooms.push({id:n.id,label:n.label,x,y,cur:n.id===run.index,state:ruinsDone(n.id)?'cleared':'open',kind:n.kind});
    for(const D of DIRS){
      const t=n.doors[D];if(t===null)continue;
      const o=byId[t];if(o.sec!==n.sec)continue;
      const vis=rs(o.id).visited;
      if(vis&&o.id<n.id)continue;
      const [ox,oy]=pos(o);
      if(!vis){const k=ox+','+oy;if(!fogAt.has(k)){fogAt.add(k);fog.push({x:ox,y:oy})}}
      links.push({a:n.id,b:vis?o.id:null,full:vis,x1:x,y1:y,x2:vis?ox:x+(ox-x)*.5,y2:vis?oy:y+(oy-y)*.5});
    }
  }
  if(sec===0){fog.push({x:240,y:96});links.push({a:run.index,b:null,full:false,x1:240,y1:128,x2:240,y2:110})}
  return {sec,rooms,links,fog};
}
let fogSprite=null;
function fogSpr(){
  if(fogSprite)return fogSprite;
  fogSprite=document.createElement('canvas');fogSprite.width=96;fogSprite.height=56;
  const g=fogSprite.getContext('2d'),r=g.createRadialGradient(48,28,2,48,28,46);
  r.addColorStop(0,'rgba(150,140,190,.55)');r.addColorStop(.5,'rgba(120,110,160,.25)');r.addColorStop(1,'rgba(100,90,140,0)');
  g.fillStyle=r;g.fillRect(0,0,96,56);
  return fogSprite;
}
function mapFog(x,y,w,h,alpha,t0){
  const spr=fogSpr();
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  const n=w>100?6:2;
  for(let i=0;i<n;i++){
    const sp=3+(i%4)*1.6,fx=x+((i*61+time*sp*(i%2?1:-1))%(w+96)+(w+96))%(w+96)-48,fy=y+((i*37)%Math.max(1,h-20))+Math.sin(time*.4+i+t0)*4;
    ctx.globalAlpha=alpha*(.7+.3*Math.sin(time*.6+i*1.3));
    ctx.drawImage(spr,Math.round(fx-24),Math.round(fy-10));
  }
  ctx.restore();
}
const KIND_MARK={fountain:'#5fc8d8',witch:'#b58cff',shrine:'#ff9a6a',gate:'#ff9a6a',boss:'#d9402e',reaper:'#b9a6ff',elite:'#e0b866'};
function drawRuinsMap(){
  const m=mapModel();
  ctx.fillStyle='rgba(8,5,13,.94)';ctx.fillRect(0,0,W,H);
  mapFog(24,40,432,190,.26,0);
  text(SEC_NAMES[m.sec],240,28,10,'#c9a85e');
  ctx.lineWidth=2;
  for(const l of m.links){
    ctx.strokeStyle=l.full?'#7d8299':'#3b3f56';
    ctx.beginPath();ctx.moveTo(l.x1,l.y1);ctx.lineTo(l.x2,l.y2);ctx.stroke();
  }
  for(const f of m.fog){
    ctx.fillStyle='#0a0810';ctx.fillRect(f.x-23,f.y-14,46,28);
    ctx.fillStyle='#14112a';ctx.fillRect(f.x-21,f.y-12,42,24);
    mapFog(f.x-21,f.y-12,42,24,.11,f.x);
    ctx.fillStyle='#2a2745';for(let k=0;k<46;k+=4){ctx.fillRect(f.x-23+k,f.y-14,2,1);ctx.fillRect(f.x-23+k,f.y+13,2,1)}
    ctx.globalAlpha=.35+.2*Math.sin(time*1.5+f.x);text('?',f.x,f.y-4,9,'#8a86a8');ctx.globalAlpha=1;
  }
  for(const r of m.rooms){
    const {x,y,cur}=r,done=r.state==='cleared';
    ctx.fillStyle='#0d0a14';ctx.fillRect(x-23,y-14,46,28);
    ctx.fillStyle=cur?'#8a6a3b':done?'#5f8f70':'#b0883a';ctx.fillRect(x-22,y-13,44,26);
    ctx.fillStyle=cur?'#3a2c1a':done?'#18271f':'#2e2412';ctx.fillRect(x-20,y-11,40,22);
    text(r.label,x,y-5,8,cur?'#f0d28a':done?'#c9ead2':'#e8cf94');
    const mk=KIND_MARK[r.kind];
    if(mk){ctx.fillStyle='#0d0a14';ctx.fillRect(x-19,y+4,7,7);ctx.fillStyle=mk;ctx.fillRect(x-18,y+5,5,5)}
    if(done){
      ctx.fillStyle='#8fe0a8';
      ctx.fillRect(x+9,y+7,2,2);ctx.fillRect(x+11,y+5,2,2);ctx.fillRect(x+13,y+3,2,2);ctx.fillRect(x+15,y+1,2,2);ctx.fillRect(x+7,y+5,2,2);
    }else{
      ctx.fillStyle=Math.floor(time*2)%2?'#ffd682':'#c9a85e';ctx.fillRect(x+12,y+1,2,5);ctx.fillRect(x+12,y+8,2,2);
    }
    if(cur){ctx.fillStyle=Math.floor(time*3)%2?'#ffd682':'#d4464e';ctx.fillRect(x-2,y+5,4,4)}
  }
  ctx.fillStyle='#5f8f70';ctx.fillRect(112,236,8,6);text('CLEARED',124,239,7,'#9ab8a4','left');
  ctx.fillStyle='#b0883a';ctx.fillRect(184,236,8,6);text('INCOMPLETE',196,239,7,'#c9b078','left');
  ctx.fillStyle='#2a2745';ctx.fillRect(272,236,8,6);text('UNEXPLORED',284,239,7,'#8a86a8','left');
  text(touchMode?'TAP TO CLOSE':`${bindNames('map').join(' OR ')} TO CLOSE`,240,250,8,'#6c6678');
}
