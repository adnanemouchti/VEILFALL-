let DUNGEON_MODE='ruins';
ROOMS.forEach((r,i)=>{r.base=i});
const PLAYER_START=[240,246],EXIT_POINT=[240,54];
const rngOf=seed=>{let s=(Math.abs(Math.floor(seed))%2147483646)+1;for(let i=0;i<3;i++)s=(s*48271)%2147483647;return()=>(s=(s*48271)%2147483647)/2147483647};
const pickOf=(rnd,list)=>list[Math.floor(rnd()*list.length)];
const shuffleOf=(rnd,list)=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const SPECIAL_LAYOUTS={
  fountain:{base:2,name:'THE FORGOTTEN FOUNTAIN',tone:[70,120,140,.08],pillars:[[96,96],[384,96],[96,206],[384,206]],braziers:[[150,52],[330,52]],puddles:[[60,120,48,24],[372,150,48,24]],bones:[[420,224]],solid:[[240,136,19]],bare:true},
  witch:{base:1,name:'THE VEILED ONE',tone:[90,50,120,.07],pillars:[[384,100],[384,206]],braziers:[[150,52],[330,52]],puddles:[[300,170,56,28]],bones:[[330,90]],solid:[[96,148,15]],bare:true},
  gate:{base:3,name:'THE ASHEN GATE',tone:[140,50,40,.06],pillars:[[96,104],[384,104],[96,208],[384,208]],braziers:[[180,52],[300,52]],puddles:[[190,190,60,26]],bones:[[140,70],[340,230]],solid:[[240,150,14]],bare:false},
  boss:{base:4,name:"THE WATCHER'S VIGIL",tone:[120,25,35,.08],pillars:[],braziers:[[40,52],[130,52],[350,52],[440,52]],puddles:[],bones:[],solid:[],bare:true}
};

const RECIPES={
  t0:[['husk','husk'],['husk','stalker']],
  t1:[['husk','husk','stalker'],['stalker','stalker'],['husk','brute']],
  t2:[['stalker','stalker','husk'],['brute','husk'],['brute','stalker'],['husk','husk','stalker']],
  t3:[['brute','husk','stalker'],['brute','stalker','stalker'],['stalker','stalker','husk','husk']],
  gate:[['husk','stalker','stalker'],['brute','husk'],['husk','husk','stalker']],
  explore:[['husk'],['stalker']],
  d1:[['husk','stalker','stalker'],['brute','stalker'],['husk','husk','stalker']],
  d2:[['brute','husk','stalker'],['stalker','stalker','husk','husk'],['brute','stalker','stalker']],
  d3:[['brute','stalker','stalker'],['brute','husk','stalker']]
};
const COST={husk:1,stalker:1.3,brute:2.6,wraith:1.7};
const WRAITH_RECIPES={t2:[['wraith','husk','stalker'],['wraith','brute']],t3:[['wraith','brute','stalker'],['wraith','wraith','husk'],['wraith','stalker','stalker','husk']],gate:[['wraith','husk','stalker']],
  d1:[['wraith','husk','stalker'],['wraith','brute']],d2:[['wraith','stalker','stalker'],['wraith','wraith','husk'],['wraith','brute','husk']],d3:[['wraith','wraith','stalker'],['wraith','brute','stalker'],['wraith','wraith','brute']]};
const recipesFor=tier=>RECIPES[tier].concat(DUNGEON_MODE==='ruins'&&WRAITH_RECIPES[tier]||[]);
const BUDGET={t0:2.4,t1:4,t2:5,t3:6.2,gate:5,explore:1.4,d1:5.2,d2:6.2,d3:7};
const MAX_FOES=4,SPAWN_SAFE=140,SPAWN_GAP=52;
const WAVE_NOTE={husk:'ANOTHER STIRS',stalker:'SOMETHING HUNTS',brute:'THE WARDEN RISES',wraith:'A COLD EYE OPENS'};
const FOE_R={husk:10,stalker:8,brute:16,wraith:9};

function layoutSolids(l){
  return l.pillars.map(p=>[p[0],p[1]-3,11]).concat(l.braziers.map(p=>[p[0],p[1]-2,5]),l.solid||[],l.walls||l.rubble?ruinSolids(l):[]);
}
function walkableAt(l,x,y,r){
  if(x<18+r||x>462-r||y<44+r||y>255-r)return false;
  for(const [sx,sy,sr] of layoutSolids(l))if(len(x-sx,y-sy)<sr+r)return false;
  return true;
}
const reachCache=new Map();
function reachableCells(l){
  if(reachCache.has(l))return reachCache.get(l);
  const step=8,seen=new Set(),q=[],key=(x,y)=>x+','+y;
  let sx=PLAYER_START[0],sy=PLAYER_START[1]-4;
  if(!walkableAt(l,sx,sy,5)){reachCache.set(l,seen);return seen}
  q.push([sx,sy]);seen.add(key(sx,sy));
  while(q.length){
    const [x,y]=q.pop();
    for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step]]){
      const nx=x+dx,ny=y+dy,k=key(nx,ny);
      if(!seen.has(k)&&walkableAt(l,nx,ny,5)){seen.add(k);q.push([nx,ny])}
    }
  }
  reachCache.set(l,seen);
  return seen;
}
function exitReachable(l){
  const cells=reachableCells(l);
  for(const k of cells){const [x,y]=k.split(',').map(Number);if(y<=EXIT_POINT[1]+6&&Math.abs(x-EXIT_POINT[0])<=20)return true}
  return false;
}
function spawnCandidates(l,kind){
  const cells=reachableCells(l),r=FOE_R[kind],out=[];
  for(let y=72;y<=216;y+=12)for(let x=40;x<=440;x+=12){
    const cx=Math.round((x-PLAYER_START[0])/8)*8+PLAYER_START[0],cy=Math.round((y-(PLAYER_START[1]-4))/8)*8+(PLAYER_START[1]-4);
    if(!cells.has(cx+','+cy))continue;
    if(!walkableAt(l,x,y,r+6))continue;
    if(len(x-PLAYER_START[0],y-PLAYER_START[1])<SPAWN_SAFE)continue;
    out.push([x,y]);
  }
  return out;
}
function spawnValid(l,kind,x,y,others){
  if(!walkableAt(l,x,y,FOE_R[kind]+6)||len(x-PLAYER_START[0],y-PLAYER_START[1])<SPAWN_SAFE)return false;
  for(const o of others)if(len(x-o[0],y-o[1])<SPAWN_GAP)return false;
  return true;
}

function buildFoes(rnd,l,kinds){
  const placed=[],spots={};
  for(const kind of kinds){
    const all=spawnCandidates(l,kind),good=all.filter(c=>placed.every(o=>len(c[0]-o[0],c[1]-o[1])>=SPAWN_GAP));
    const pool=good.length?good:all;
    if(!pool.length)return null;
    const upper=pool.filter(c=>c[1]<170),c=pickOf(rnd,upper.length>3?upper:pool);
    placed.push(c);
  }
  const initial=[],waves=[];
  kinds.forEach((kind,i)=>{(kind==='brute'||initial.length>=2?waves:initial).push([kind,placed[i][0],placed[i][1]])});
  const foes=initial.map(f=>f.slice());
  waves.forEach((w,i)=>foes.push([w[0],w[1],w[2],w[0]==='brute'?6:5+3*i,initial.length>=2||w[0]==='brute'?1:0,WAVE_NOTE[w[0]]]));
  return foes;
}
function difficultyAt(idx,count){
  const t=clamp(idx/Math.max(1,count-2),0,1);
  return {speed:1+.13*t,windup:1-.11*t,hp:1+.15*t};
}
function recipeCost(r){return r.reduce((a,k)=>a+COST[k],0)}
function chooseRecipe(rnd,tier,prev,l){
  const options=recipesFor(tier).filter(r=>recipeCost(r)<=BUDGET[tier]&&r.length<=MAX_FOES&&r.filter(k=>k==='brute').length<=1);
  const fresh=options.filter(r=>r.join()!==prev);
  for(const r of shuffleOf(rnd,fresh.length?fresh:options)){
    const foes=buildFoes(rnd,l,r);
    if(foes)return {recipe:r,foes};
  }
  return null;
}
function layoutFor(base){return ROOMS[base]}

function buildPlan(seed){
  const rnd=rngOf(seed),plan=[];
  const comb=(idx,kind,tier,base,lore)=>{
    const l=layoutFor(base),prev=plan.filter(p=>p.recipe).slice(-1)[0],res=chooseRecipe(rnd,tier,prev&&prev.recipe.join(),l);
    plan.push({idx,kind,tier,base,name:l.name,recipe:res.recipe,foes:res.foes,lore:lore||[],layout:l});
  };
  const special=(idx,kind)=>{
    const l=SPECIAL_LAYOUTS[kind];
    plan.push({idx,kind,tier:null,base:l.base,name:l.name,recipe:null,foes:[],lore:[],layout:l});
  };
  const freeBase=(avoid,allowed)=>pickOf(rnd,allowed.filter(b=>b!==avoid));
  const lastBase=()=>plan[plan.length-1].base;
  plan.push({idx:0,kind:'start',tier:null,base:0,name:ROOMS[0].name,recipe:['husk','husk'],foes:ROOMS[0].foes.map(f=>f.slice()),lore:['shrine','i1'],layout:ROOMS[0]});
  comb(1,'combat','t0',1,['i2']);
  special(2,'fountain');
  comb(3,'combat','t0',2,['i3']);
  special(4,'witch');
  comb(5,'combat','t1',freeBase(plan[3].base,[0,1,2,3]));
  comb(6,'explore','explore',freeBase(lastBase(),[0,1,2,3,4]));
  special(7,'fountain');
  comb(8,'combat','t2',freeBase(plan[5].base,[0,1,2,3]));
  const roll=rnd();
  if(roll<.5)special(9,'witch');
  else if(roll<.7)special(9,'fountain');
  else comb(9,'combat','t2',freeBase(plan[8].base,[0,1,2,3]));
  comb(10,'elite','t3',4,['i5']);
  {
    const l=SPECIAL_LAYOUTS.gate,res=chooseRecipe(rnd,'gate',plan[10].recipe.join(),l);
    plan.push({idx:11,kind:'gate',tier:'gate',base:3,name:l.name,recipe:res.recipe,foes:res.foes,lore:['i4'],layout:l});
  }
  special(12,'boss');
  plan.forEach(p=>{p.diff=difficultyAt(p.idx,plan.length)});
  return plan;
}
function classicPlan(){
  const lore=[['shrine','i1'],['i2'],['i3'],['i4'],['i5']];
  return ROOMS.map((r,i)=>({idx:i,kind:i===0?'start':'combat',tier:null,base:i,name:r.name,recipe:null,foes:r.foes,lore:lore[i],layout:r,diff:DIFFICULTY[i],classic:true}));
}
function makeRoom(p){
  if(p.ruins)return makeRuinsRoom(p);
  const l=p.layout;
  if(p.classic)return ROOMS[p.idx];
  return {seed:ROOMS[p.base].seed+p.idx*5,name:p.name,tone:l.tone||ROOMS[p.base].tone,pillars:l.pillars,braziers:l.braziers,puddles:l.puddles,bones:l.bones,
    foes:p.foes,base:p.base,kind:p.kind,solid:l.solid||[],bare:!!l.bare,idx:p.idx,diff:p.diff};
}
function validatePlan(plan){
  const bad=[],has=k=>plan.filter(p=>p.kind===k).length;
  if(plan.length!==13)bad.push('length '+plan.length);
  if(plan[0].kind!=='start')bad.push('first room is not the start');
  if(plan[11].kind!=='gate'||plan[12].kind!=='boss')bad.push('gate or boss misplaced');
  if(plan.filter(p=>p.kind==='fountain').length<2)bad.push('fewer than two fountains');
  if(has('fountain')>3)bad.push('more than three fountains');
  if(!has('witch'))bad.push('no witch');
  if(has('witch')>2)bad.push('more than two witches');
  for(let i=1;i<plan.length;i++)if(plan[i].kind==='fountain'&&plan[i-1].kind==='fountain')bad.push('adjacent fountains');
  for(const p of plan){
    const l=p.layout;
    if(!exitReachable(l))bad.push('room '+p.idx+' exit unreachable');
    if(p.kind==='fountain'||p.kind==='witch'||p.kind==='boss'){if(p.foes.length)bad.push('room '+p.idx+' has foes');continue}
    if(p.kind==='gate'&&!p.foes.length)bad.push('gate has no foes');
    if(p.idx>0&&p.idx<11&&p.kind!=='start'&&!p.foes.length)bad.push('room '+p.idx+' empty');
    if(p.foes.length>MAX_FOES)bad.push('room '+p.idx+' too many foes');
    if(p.foes.filter(f=>f[0]==='brute').length>1)bad.push('room '+p.idx+' two brutes');
    if(p.foes.filter(f=>f[0]==='wraith').length>2)bad.push('room '+p.idx+' too many wraiths');
    if(p.recipe&&recipeCost(p.recipe)>BUDGET[p.tier||'t0']+.01&&p.kind!=='start')bad.push('room '+p.idx+' over budget');
    const placed=[];
    for(const f of p.foes){
      if(!spawnValid(l,f[0],f[1],f[2],placed))bad.push('room '+p.idx+' bad spawn '+f[0]+' '+f[1]+','+f[2]);
      placed.push([f[1],f[2]]);
    }
  }
  return bad;
}
