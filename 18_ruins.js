const DOOR_Y=150;
const DIRS=['N','E','S','W'];
const OPP={N:'S',S:'N',E:'W',W:'E'};
const DV={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
const ENTRY={N:[240,62],S:[240,246],W:[32,150],E:[448,150]};
const RUINS_SAFE=[140,120,100,84];
const ruinsOn=()=>DUNGEON_MODE==='ruins';
const doorKey=s=>DIRS.filter(d=>s.includes(d)).sort().join('');

const WC=new WeakMap(),RSL=new WeakMap();
function wallChain(l){
  if(WC.has(l))return WC.get(l);
  const out=[];
  for(const [x,y,w,h] of l.walls||[]){
    const d=Math.min(w,h),r=d/2+2,long=Math.max(w,h),n=Math.max(1,Math.ceil((long-d)/(r*.8)));
    for(let i=0;i<=n;i++){
      const t=d/2+(long-d)*i/n;
      out.push(w>=h?[x+t,y+h/2+1,r]:[x+w/2,y+t+1,r]);
    }
  }
  WC.set(l,out);return out;
}
function ruinSolids(l){if(!RSL.has(l))RSL.set(l,wallChain(l).concat(l.rubble||[]));return RSL.get(l)}

const TPL=[
  {id:'gallery',lay:ROOMS[1],n:['THE SPLIT GALLERY','THE SUNDERED GALLERY'],roles:['combat','explore'],ok:'ENSW'},
  {id:'court',lay:ROOMS[2],n:["THE HUNTERS' COURT",'THE HOLLOW COURT'],roles:['combat','explore'],ok:'ENSW'},
  {id:'wardens',lay:ROOMS[3],n:["THE WARDEN'S REACH",'THE IRON REACH'],roles:['combat','explore'],ok:'ENSW'},
  {id:'throne',lay:ROOMS[4],n:['THE DROWNED DAIS','THE ASHEN DAIS'],roles:['combat','explore'],ok:'ENSW'},
  {id:'collapse',n:['THE COLLAPSED CHAMBER','THE FALLEN STAIR'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:2,tone:[60,55,70,.06],pillars:[[120,100],[360,200]],braziers:[[150,52],[330,52]],puddles:[[60,196,48,24],[330,70,56,28]],bones:[[262,92],[152,222]],
      rubble:[[196,118,9],[212,126,7],[300,172,10],[285,180,7],[108,192,8],[382,112,9],[372,122,6]]}},
  {id:'crossroads',n:['THE CROSSROADS HALL','THE FIVEFOLD HALL'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:0,tone:[40,60,80,.05],pillars:[],braziers:[[196,52],[284,52]],puddles:[[212,128,56,28]],bones:[[90,210],[380,90]],
      walls:[[108,84,62,12],[310,84,62,12],[108,200,62,12],[310,200,62,12]]}},
  {id:'ancient',n:['THE ANCIENT HALL','THE LONG DARK'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:1,tone:[50,50,90,.06],pillars:[[96,96],[176,96],[304,96],[384,96],[96,206],[176,206],[304,206],[384,206]],braziers:[[60,52],[420,52]],puddles:[[200,170,80,30]],bones:[[240,120]]}},
  {id:'narrow',n:['THE NARROW PASSAGE','THE STRAITS OF ASH'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:3,tone:[110,60,40,.05],pillars:[],braziers:[[210,52],[270,52]],puddles:[[214,180,52,24]],bones:[[236,104]],
      walls:[[170,58,16,66],[170,176,16,64],[294,58,16,66],[294,176,16,64]]}},
  {id:'broken',n:['THE BROKEN ARENA','THE SHATTERED RING'],roles:['combat'],ok:'ENSW',
    lay:{base:4,tone:[120,30,50,.07],pillars:[],braziers:[[40,52],[440,52]],puddles:[[200,110,80,40]],bones:[[240,150],[90,60],[400,230]],
      walls:[[104,84,56,12],[104,84,12,38],[320,84,56,12],[364,84,12,38],[104,204,56,12],[104,178,12,38],[320,204,56,12],[364,178,12,38]]}},
  {id:'cistern',n:['THE DROWNED CISTERN','THE BLACK CISTERN'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:0,tone:[30,80,95,.09],pillars:[[150,104],[330,104],[150,200],[330,200]],braziers:[[110,52],[370,52]],puddles:[[60,110,100,50],[320,160,100,50],[200,200,80,30]],bones:[[260,70]],
      walls:[[196,126,12,44],[272,126,12,44]]}},
  {id:'archive',n:['THE ASHEN ARCHIVE','THE BURNED STACKS'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:2,tone:[90,60,40,.07],pillars:[],braziers:[[90,52],[390,52]],puddles:[],bones:[[420,124],[60,180]],
      walls:[[66,92,112,12],[302,92,112,12],[66,196,112,12],[302,196,112,12]]}},
  {id:'ossuary',n:['THE OSSUARY','THE BONE GALLERY'],roles:['combat','explore'],ok:'ENSW',
    lay:{base:1,tone:[80,70,60,.06],pillars:[[240,104]],braziers:[[70,52],[410,52]],puddles:[],bones:[[110,90],[150,200],[330,90],[370,210],[300,160],[180,130]],
      rubble:[[110,96,8],[124,104,6],[150,206,8],[330,96,7],[370,216,8],[356,208,6],[170,170,7],[310,128,7]]}},
  {id:'fountain',lay:SPECIAL_LAYOUTS.fountain,n:['THE FORGOTTEN FOUNTAIN','THE FORGOTTEN FOUNTAIN'],roles:['fountain'],ok:'ENSW'},
  {id:'witch',lay:SPECIAL_LAYOUTS.witch,n:['THE VEILED ONE','THE VEILED ONE'],roles:['witch'],ok:'ENSW'},
  {id:'gate',lay:SPECIAL_LAYOUTS.gate,n:['THE ASHEN GATE','THE ASHEN GATE'],roles:['gate'],ok:'ENSW'},
  {id:'vigil',lay:SPECIAL_LAYOUTS.boss,n:["THE WATCHER'S VIGIL","THE WATCHER'S VIGIL"],roles:['boss'],ok:'NS'},
  {id:'sanctuary',n:['THE LAST VIGIL','THE LAST VIGIL'],roles:['shrine'],ok:'ENSW',
    lay:{base:3,name:'THE LAST VIGIL',tone:[140,50,60,.06],pillars:[[96,100],[384,100],[96,206],[384,206]],braziers:[[150,52],[330,52],[180,236],[300,236]],puddles:[[190,190,60,26]],bones:[[70,70],[410,230]],solid:[[240,150,14]],bare:true}},
  {id:'reaperarena',n:['THE VEILED DAIS','THE VEILED DAIS'],roles:['reaper'],ok:'ESW',
    lay:{base:4,name:'THE VEILED DAIS',tone:[70,40,120,.1],pillars:[],braziers:[[60,112],[420,112]],puddles:[],bones:[],bare:true,
      reaper:true}}
];
TPL.forEach(t=>{t.lay.name=t.lay.name||t.n[0]});
const TPL_BY_ID=Object.fromEntries(TPL.map(t=>[t.id,t]));

const rReach=new Map();
function ruinsReach(l,ds){
  let m=rReach.get(l);if(!m){m=new Map();rReach.set(l,m)}
  if(m.has(ds))return m.get(ds);
  const ents=ds.split('').map(d=>ENTRY[d]),seen=new Set(),k=(x,y)=>x+','+y,res={cells:seen,ok:false};
  if(ents.length&&ents.every(e=>walkableAt(l,e[0],e[1],5))){
    const q=[ents[0]];seen.add(k(ents[0][0],ents[0][1]));
    while(q.length){
      const [x,y]=q.pop();
      for(const [dx,dy] of [[8,0],[-8,0],[0,8],[0,-8]]){
        const nx=x+dx,ny=y+dy,kk=k(nx,ny);
        if(!seen.has(kk)&&walkableAt(l,nx,ny,5)){seen.add(kk);q.push([nx,ny])}
      }
    }
    res.ok=ents.every(e=>seen.has(k(e[0],e[1])));
  }
  m.set(ds,res);return res;
}
const fits=(t,ds)=>[...ds].every(d=>t.ok.includes(d))&&ruinsReach(t.lay,ds).ok;

const spotCache=new Map();
function ruinsSpots(l,ds,kind,tier){
  let m=spotCache.get(l);if(!m){m=new Map();spotCache.set(l,m)}
  const key=ds+'|'+FOE_R[kind]+'|'+tier;
  if(!m.has(key))m.set(key,ruinsSpotsRaw(l,ds,kind,tier));
  return m.get(key);
}
function ruinsSpotsRaw(l,ds,kind,tier){
  const {cells,ok}=ruinsReach(l,ds);if(!ok)return [];
  const ents=ds.split('').map(d=>ENTRY[d]),r=FOE_R[kind],out=[];
  for(let y=72;y<=216;y+=12)for(let x=40;x<=440;x+=12){
    const cx=Math.round((x-240)/8)*8+240,cy=Math.round((y-246)/8)*8+246;
    if(!cells.has(cx+','+cy)||!walkableAt(l,x,y,r+6))continue;
    let md=1e9;for(const e of ents)md=Math.min(md,len(x-e[0],y-e[1]));
    if(md>=tier)out.push([x,y,md]);
  }
  return out;
}
function ruinsSpotValid(l,ds,kind,x,y,others,safe){
  if(!ruinsReach(l,ds).ok||!walkableAt(l,x,y,FOE_R[kind]+6))return false;
  for(const d of ds)if(len(x-ENTRY[d][0],y-ENTRY[d][1])<safe)return false;
  for(const o of others)if(len(x-o[0],y-o[1])<SPAWN_GAP)return false;
  return true;
}
function layWaves(kinds,placed){
  const initial=[],waves=[];
  kinds.forEach((kind,i)=>{(kind==='brute'||initial.length>=2?waves:initial).push([kind,placed[i][0],placed[i][1]])});
  const foes=initial.map(f=>f.slice());
  waves.forEach((w,i)=>foes.push([w[0],w[1],w[2],w[0]==='brute'?6:5+3*i,initial.length>=2||w[0]==='brute'?1:0,WAVE_NOTE[w[0]]]));
  return foes;
}
function ruinsFoes(rnd,l,ds,kinds){
  for(const tier of RUINS_SAFE){
    const placed=[];let fail=false;
    for(const kind of kinds){
      const pool=ruinsSpots(l,ds,kind,tier).filter(c=>placed.every(o=>len(c[0]-o[0],c[1]-o[1])>=SPAWN_GAP));
      if(!pool.length){fail=true;break}
      const top=pool.reduce((a,c)=>Math.max(a,c[2]),0),far=pool.filter(c=>c[2]>=top*.75);
      placed.push(pickOf(rnd,far.length>3?far:pool));
    }
    if(!fail)return {foes:layWaves(kinds,placed),safe:tier};
  }
  return null;
}
function chooseRuinsRecipe(rnd,tier,prev,l,ds){
  const options=recipesFor(tier).filter(r=>recipeCost(r)<=BUDGET[tier]&&r.length<=MAX_FOES&&r.filter(k=>k==='brute').length<=1);
  const fresh=options.filter(r=>r.join()!==prev);
  for(const r of shuffleOf(rnd,fresh.length?fresh:options)){
    const res=ruinsFoes(rnd,l,ds,r);
    if(res)return {recipe:r,foes:res.foes,safe:res.safe};
  }
  return null;
}
function slabSpot(l,ds){
  for(const [x,y] of [[70,216],[410,216],[72,76],[408,76],[130,232],[350,232]]){
    if(layoutSolids(l).some(s=>len(x-s[0],y-s[1])<s[2]+16))continue;
    if([...ds].some(d=>len(x-ENTRY[d][0],y-ENTRY[d][1])<44))continue;
    return [x,y];
  }
  return null;
}

function walkMain(rnd,W,H,L,sx,rule){
  const path=[[sx,H-1]],used=new Set([sx+','+(H-1)]);let nodes=0;
  const rec=()=>{
    if(path.length===L)return rule.end(path);
    if(++nodes>6000)return false;
    const [x,y]=path[path.length-1];
    for(const d of shuffleOf(rnd,DIRS)){
      const nx=x+DV[d][0],ny=y+DV[d][1],k=nx+','+ny;
      if(nx<0||ny<0||nx>=W||ny>=H||used.has(k))continue;
      if(rule.step&&!rule.step(path.length+1===L,d))continue;
      path.push([nx,ny]);used.add(k);
      if(rec())return true;
      path.pop();used.delete(k);
    }
    return false;
  };
  return rec()?path:null;
}

const SEC1={sec:1,W:5,H:4,roles:['start','combat','combat','combat','combat','combat','combat','elite','gate','boss'],
  tiers:[null,'t0','t0','t1','t1','t2','t2','t3','gate',null],sides:['explore','fountain','witch','fountain'],sideTier:['explore',null,null,null],noAttach:7,
  rule:{end:p=>{const a=p[p.length-1],b=p[p.length-2];return a[0]===b[0]&&a[1]===b[1]-1&&new Set(p.map(c=>c[0])).size>=4},step:null}};
const SEC2={sec:2,W:5,H:3,roles:['combat','combat','combat','combat','combat','elite','shrine','reaper'],
  tiers:['d1','d1','d2','d2','d2','d3',null,null],sides:['explore','witch','fountain'],sideTier:['d1',null,null],noAttach:5,
  rule:{end:p=>new Set(p.map(c=>c[0])).size>=4,step:(last,d)=>!(last&&d==='S')}};

function planGrid(rnd,spec){
  const {W,H}=spec,L=spec.roles.length;
  const path=walkMain(rnd,W,H,L,Math.floor(rnd()*W),spec.rule);
  if(!path)return null;
  const key=(x,y)=>x+','+y,at=new Map(path.map((c,i)=>[key(c[0],c[1]),i]));
  const cells=path.map((c,i)=>({gx:c[0],gy:c[1],i,main:true}));
  for(let n=0;n<spec.sides.length;n++){
    const cands=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(at.has(key(x,y)))continue;
      const mains=[],sides=[];
      for(const d of DIRS){const j=at.get(key(x+DV[d][0],y+DV[d][1]));if(j!==undefined){if(j<L){if(j<spec.noAttach)mains.push(j)}else sides.push(j)}}
      if(!mains.length&&!sides.length)continue;
      const loop=mains.length>=2&&Math.max(...mains)-Math.min(...mains)>=2;
      cands.push({x,y,score:(loop?4:0)+(sides.length&&mains.length?2:0)+(mains.length?1:0)+rnd()});
    }
    if(!cands.length)return null;
    cands.sort((a,b)=>b.score-a.score);
    const c=cands[0];
    at.set(key(c.x,c.y),cells.length);cells.push({gx:c.x,gy:c.y,i:cells.length,main:false});
  }
  const edges=new Map(),add=(a,b)=>{const lo=Math.min(a,b),hi=Math.max(a,b);edges.set(lo+'-'+hi,[lo,hi])};
  for(let i=0;i<L-1;i++)add(i,i+1);
  for(const c of cells){
    if(c.main)continue;
    const mains=[],sides=[];
    for(const d of DIRS){const j=at.get(key(c.gx+DV[d][0],c.gy+DV[d][1]));if(j!==undefined){if(j<L){if(j<spec.noAttach)mains.push(j)}else sides.push(j)}}
    mains.sort((a,b)=>a-b);
    if(mains.length>=2&&mains[mains.length-1]-mains[0]>=2){add(c.i,mains[0]);add(c.i,mains[mains.length-1])}
    else if(mains.length)add(c.i,mains[0]);
    for(const j of sides)add(c.i,j);
  }
  const deg=new Map();for(const [a,b] of edges.values()){deg.set(a,(deg.get(a)||0)+1);deg.set(b,(deg.get(b)||0)+1)}
  for(const c of cells)if(!c.main&&(deg.get(c.i)||0)<2)return null;
  let extra=0;
  for(let i=0;i<spec.noAttach&&extra<2;i++)for(let j=i+3;j<spec.noAttach&&extra<2;j++){
    const a=cells[i],b=cells[j];
    if(Math.abs(a.gx-b.gx)+Math.abs(a.gy-b.gy)===1&&!edges.has(i+'-'+j)&&rnd()<.6){add(i,j);extra++}
  }
  const loops=edges.size-cells.length+1;
  if(loops<2)return null;
  return {cells,edges:[...edges.values()],L};
}

function dirBetween(a,b){
  for(const d of DIRS)if(a.gx+DV[d][0]===b.gx&&a.gy+DV[d][1]===b.gy)return d;
  return null;
}
const LETTERS='ABCDEFGH';
function sectionNodes(rnd,spec,grid,base){
  const L=grid.L,nodes=grid.cells.map((c,k)=>({id:base+k,idx:base+k,sec:spec.sec,gx:c.gx,gy:c.gy,main:c.main,mi:c.main?c.i:-1,doors:{N:null,E:null,S:null,W:null},virt:{},ruins:true}));
  const local=k=>nodes[k];
  for(const [a,b] of grid.edges){
    const d=dirBetween(grid.cells[a],grid.cells[b]);
    if(!d)return null;
    local(a).doors[d]=local(b).id;local(b).doors[OPP[d]]=local(a).id;
  }
  const byId=new Map(nodes.map(n=>[n.id,n])),anchor=new Map();
  for(let k=L;k<nodes.length;k++){
    const ms=DIRS.map(d=>byId.get(nodes[k].doors[d])).filter(o=>o&&o.main).map(o=>o.mi);
    anchor.set(k,ms.length?Math.min(...ms):null);
  }
  for(let pass=0;pass<4;pass++)for(let k=L;k<nodes.length;k++){
    if(anchor.get(k)!==null)continue;
    for(const d of DIRS){const o=byId.get(nodes[k].doors[d]);if(o&&!o.main&&anchor.get(o.id-base)!==null)anchor.set(k,anchor.get(o.id-base))}
  }
  if([...anchor.values()].some(v=>v===null))return null;
  const sideOrder=[];for(let k=L;k<nodes.length;k++)sideOrder.push(k);
  sideOrder.sort((a,b)=>anchor.get(a)-anchor.get(b)||a-b);
  nodes.forEach((n,k)=>{
    if(k<L){n.role=spec.roles[k];n.tier=spec.tiers[k]}
    else{const r=sideOrder.indexOf(k);n.role=spec.sides[r];n.tier=spec.sideTier[r]||null}
    n.anchor=k<L?k:anchor.get(k);
  });
  for(const n of nodes)if(n.role==='fountain')for(const d of DIRS){const o=n.doors[d]===null?null:nodes.find(m=>m.id===n.doors[d]);if(o&&o.role==='fountain')return null}
  const cnt={};
  for(const n of nodes){
    if(n.main)continue;
    cnt[n.anchor]=(cnt[n.anchor]||0)+1;n.suffix=LETTERS[cnt[n.anchor]];
  }
  return nodes;
}

function ruinsDifficulty(n){
  const t=n.sec===1?clamp(n.anchor/8,0,1):1+.3*clamp(n.anchor/6,0,1);
  return {speed:1+.13*t,windup:1-.11*t,hp:1+.15*t};
}
const entryKeyOf=n=>{
  if(n.role==='start')return 'S';
  let ds=DIRS.filter(d=>n.doors[d]!==null).join('');
  if(n.role==='gate')ds=ds.replace('N','');
  if(n.virt.S)ds+='S';
  return doorKey(ds);
};
const virtOf=n=>Object.keys(n.virt).join('');

function fillNode(rnd,n,prevKey,usedTpl){
  const ds=entryKeyOf(n),all=doorKey(DIRS.filter(d=>n.doors[d]!==null).join('')+virtOf(n));
  n.entries=ds;
  if(n.role==='start'){
    const t=TPL_BY_ID.gallery;
    n.tpl={id:'waking',lay:ROOMS[0],n:[ROOMS[0].name,ROOMS[0].name],ok:'ENSW'};
    if(!fits(n.tpl,all)||!ROOMS[0].foes.every((f,i)=>ruinsSpotValid(ROOMS[0],ds,f[0],f[1],f[2],[],140)))return false;
    n.layout=ROOMS[0];n.base=0;n.recipe=['husk','husk'];n.foes=ROOMS[0].foes.map(f=>f.slice());n.safe=140;n.name=ROOMS[0].name;n.lore=['shrine','i1'];
    return true;
  }
  const cands=shuffleOf(rnd,TPL.filter(t=>t.roles.includes(n.role==='elite'?'combat':n.role)&&fits(t,all)&&(n.role!=='gate'||fits(t,ds))));
  const sorted=cands.filter(t=>!usedTpl.includes(t.id)).concat(cands.filter(t=>usedTpl.includes(t.id)));
  for(const t of sorted){
    const fightTier=n.tier;
    let res=null;
    if(fightTier){
      if(!fits(t,ds))continue;
      res=chooseRuinsRecipe(rnd,fightTier,prevKey,t.lay,ds);
      if(!res)continue;
    }
    n.tpl=t;n.layout=t.lay;n.base=t.lay.base;n.name=t.n[n.sec-1];
    n.recipe=res?res.recipe:null;n.foes=res?res.foes:[];n.safe=res?res.safe:null;n.lore=[];
    usedTpl.push(t.id);if(usedTpl.length>4)usedTpl.shift();
    return true;
  }
  return false;
}

function genSection(rnd,spec,base){
  for(let attempt=0;attempt<400;attempt++){
    const grid=planGrid(rnd,spec);
    if(!grid)continue;
    const nodes=sectionNodes(rnd,spec,grid,base);
    if(!nodes)continue;
    if(spec.sec===1){nodes[0].virt.S='origin'}
    else nodes[0].virt.S='link';
    const lastMain=nodes[grid.L-1];
    if(spec.sec===2){if(lastMain.doors.N!==null)continue}
    let ok=true,prev=null;const used=[];
    const order=nodes.slice(0,grid.L).concat(nodes.slice(grid.L));
    for(const n of order){
      if(!fillNode(rnd,n,prev,used)){ok=false;break}
      if(n.recipe&&n.role!=='start')prev=n.recipe.join();
    }
    if(!ok)continue;
    return {nodes,L:grid.L,spec};
  }
  return null;
}

function labelNodes(plan){
  let num=0;const mainNum={};
  for(const n of plan)if(n.main){num++;mainNum[n.id]=num;n.label=String(num)}
  for(const n of plan)if(!n.main){
    const a=plan.find(m=>m.main&&m.sec===n.sec&&m.mi===n.anchor);
    n.label=mainNum[a.id]+n.suffix;
  }
}
const SLAB_IDS=['i2','i3','i4','i5'];
function buildRuins(seed){
  const rnd=rngOf(seed);
  for(let attempt=0;attempt<50;attempt++){
    const a=genSection(rnd,SEC1,0);
    if(!a)continue;
    const b=genSection(rnd,SEC2,a.nodes.length);
    if(!b)continue;
    const plan=a.nodes.concat(b.nodes);
    const boss=plan[a.L-1],first=b.nodes[0];
    boss.doors.N=first.id;boss.virt={};first.doors.S=boss.id;first.virt={};
    plan.forEach(n=>{n.diff=ruinsDifficulty(n);n.kind=n.tier==='explore'?'explore':n.role==='explore'?'combat':n.role});
    let li=0;
    for(const n of a.nodes.slice(1,a.L-3)){
      if(li>=SLAB_IDS.length)break;
      const sp=slabSpot(n.layout,n.entries);
      if(sp){n.lore=[SLAB_IDS[li++]];n.slab=sp}
    }
    labelNodes(plan);
    plan.forEach(n=>{n.name=n.name||n.layout.name});
    plan.ruins=true;
    return plan;
  }
  throw new Error('ruins generation failed for seed '+seed);
}

function ruinsEdges(plan){
  const out=[];
  for(const n of plan)for(const d of DIRS)if(n.doors[d]!==null&&n.doors[d]>n.id)out.push([n.id,n.doors[d]]);
  return out;
}
function validateRuins(plan){
  const bad=[],byId=Object.fromEntries(plan.map(n=>[n.id,n]));
  const cnt=k=>plan.filter(n=>n.kind===k).length;
  const s1=plan.filter(n=>n.sec===1),s2=plan.filter(n=>n.sec===2);
  if(s1.length<13||s1.length>15)bad.push('section 1 size '+s1.length);
  if(s2.length<10||s2.length>12)bad.push('section 2 size '+s2.length);
  if(cnt('start')!==1||cnt('gate')!==1||cnt('boss')!==1||cnt('reaper')!==1)bad.push('unique rooms wrong');
  if(cnt('shrine')!==1)bad.push('second shrine count');
  if(cnt('fountain')<2||cnt('witch')<1)bad.push('recovery rooms');
  const mains2=s2.filter(n=>n.main),sh=mains2.findIndex(n=>n.kind==='shrine');
  if(sh!==mains2.length-2)bad.push('last vigil is not immediately before the arena');
  const rp=plan.find(n=>n.kind==='reaper'),vg=plan.find(n=>n.kind==='shrine');
  if(DIRS.filter(d=>rp.doors[d]!==null).length!==1||rp.doors.N!==null||!DIRS.some(d=>vg.doors[d]===rp.id))bad.push('arena doors');
  if(DIRS.filter(d=>vg.doors[d]!==null).length!==2)bad.push('last vigil is not a chokepoint');
  const labels=new Set(plan.map(n=>n.label));if(labels.size!==plan.length)bad.push('duplicate labels');
  for(const n of plan){
    for(const d of DIRS){
      const t=n.doors[d];if(t===null)continue;
      const o=byId[t];
      if(!o){bad.push(n.id+' door to nowhere');continue}
      if(o.doors[OPP[d]]!==n.id)bad.push(n.id+d+' not mirrored');
      if(n.sec===o.sec&&dirBetween(n,o)!==d)bad.push(n.id+d+' wrong direction');
    }
    const all=doorKey(DIRS.filter(d=>n.doors[d]!==null).join('')+virtOf(n));
    if(!fits(n.tpl,all))bad.push(n.id+' template does not fit doors '+all);
    if(!n.main&&DIRS.filter(d=>n.doors[d]!==null).length<2)bad.push(n.id+' dead-end side room');
    if(n.foes.length>MAX_FOES)bad.push(n.id+' too many foes');
    if(n.foes.filter(f=>f[0]==='wraith').length>2)bad.push(n.id+' too many wraiths');
    if(n.foes.filter(f=>f[0]==='brute').length>1)bad.push(n.id+' two brutes');
    if(['fountain','witch','shrine','boss','reaper'].includes(n.kind)&&n.foes.length)bad.push(n.id+' has foes');
    if(['combat','explore','elite','gate','start'].includes(n.kind)&&!n.foes.length)bad.push(n.id+' empty');
    if(n.foes.length){
      if(n.safe<84)bad.push(n.id+' safe '+n.safe);
      const placed=[];
      for(const f of n.foes){
        if(!ruinsSpotValid(n.layout,n.entries,f[0],f[1],f[2],placed,n.safe))bad.push(n.id+' bad spawn '+f[0]);
        placed.push([f[1],f[2]]);
      }
    }
  }
  const seen=new Set([0]),q=[0];
  while(q.length){const n=byId[q.pop()];for(const d of DIRS){const t=n.doors[d];if(t!==null&&!seen.has(t)){seen.add(t);q.push(t)}}}
  if(seen.size!==plan.length)bad.push('graph not connected');
  const gate=plan.find(n=>n.kind==='gate'),boss=plan.find(n=>n.kind==='boss');
  if(DIRS.filter(d=>gate.doors[d]!==null).length!==2||gate.doors.N!==boss.id)bad.push('gate is not a chokepoint');
  if(DIRS.filter(d=>boss.doors[d]!==null).length!==2||boss.doors.S!==gate.id)bad.push('boss doors');
  const loops1=ruinsEdges(s1).filter(([a,b])=>byId[a].sec===1&&byId[b].sec===1).length-s1.length+1;
  const loops2=ruinsEdges(s2).filter(([a,b])=>byId[a].sec===2&&byId[b].sec===2).length-s2.length+1;
  if(loops1<2||loops2<2)bad.push('not enough loops '+loops1+','+loops2);
  return bad;
}
