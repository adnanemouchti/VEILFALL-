import pathlib,sys,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
MODE=sys.argv[1] if len(sys.argv)>1 else 'ruins'
JS="""
(mode)=>{
 const out={tested:0,bad:[]};
 const rnd=(()=>{let s=12345;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
 for(let seed=1;seed<=10;seed++){
  startRun(seed);run.fade=0;sim(2);
  const n=planLength();
  for(let idx=0;idx<n;idx++){
   const k=run.plan[idx]?run.plan[idx].kind:roomKind();
   for(const scenario of ['normal','inEnter','simul','late']){
    startRun(seed);run.fade=0;
    loadRoom(idx);run.fade=0;
    const kind=roomKind();
    if(!['combat','elite','gate'].includes(kind))continue;
    player.hp=player.maxHp=Math.max(player.maxHp,60);
    sim(2);
    const killAll=()=>{for(const e of enemies.slice())if(e.state!=='dead')hurtEnemy(e,9999,1,0,false)};
    if(scenario==='inEnter'){killAll()}
    let guard=0;
    if(scenario!=='inEnter'){
      player.x=run.entry[0];player.y=run.entry[1]-40;
      for(let i=0;i<120;i++){player.hinv=1;step()}
    }
    for(let t=0;t<60*40&&run.phase!=='exit';t++){
      player.hinv=1;
      if(run.phase==='fight'||run.phase==='enter'){
        if(scenario==='simul'&&t%20===0)killAll();
        else if(scenario==='late'){if(t%90===0){const a=alive();if(a.length)hurtEnemy(a[0],9999,1,0,false)}}
        else if(scenario==='normal'||scenario==='inEnter'){if(t%30===0){const a=alive();if(a.length)hurtEnemy(a[Math.floor(rnd()*a.length)],9999,1,0,false)}}
      }
      if(run.phase==='cards'&&run.t>.5){chooseCard(0)}
      step();
    }
    sim(40);
    const open=Object.keys(run.rdoor).filter(D=>run.plan[idx].doors[D]!==null&&run.plan[idx].doors[D]!==undefined&&!run.plan[idx].virt[D]);
    const okDoor=run.phase==='exit'&&open.every(D=>run.rdoor[D]>=1);
    out.tested++;
    if(!okDoor)if(kind!=="gate")out.bad.push({seed,idx,kind,scenario,phase:run.phase,rdoor:{...run.rdoor},alive:alive().length,pending:pending.length,enemies:enemies.length});
   }
  }
 }
 return out;
}
"""
JS_CLASSIC="""
()=>{
 const out={tested:0,bad:[]};
 for(let seed=1;seed<=8;seed++){
  startRun(seed);run.fade=0;sim(2);
  const n=planLength();
  for(let idx=0;idx<n-1;idx++){
   for(const withShrine of [false,true]){
    startRun(seed);run.fade=0;
    if(withShrine){run.openT=7.5}
    loadRoom(idx);run.fade=0;
    const kind=roomKind();
    if(!['combat','elite','gate'].includes(kind))continue;
    player.hp=player.maxHp=Math.max(player.maxHp,60);sim(2);
    player.y=150;
    for(let t=0;t<60*30&&run.phase!=='exit';t++){player.hinv=1;if(run.phase==='fight'&&t%25===0){const a=alive();if(a.length)hurtEnemy(a[0],9999,1,0,false)}if(run.phase==='cards'&&run.t>.5)chooseCard(0);step()}
    for(let t=0;t<60*2;t++)step();
    out.tested++;
    if(!(run.phase==='exit'&&gates.north>=1))out.bad.push({seed,idx,kind,withShrine,phase:run.phase,north:gates.north,openT:run.openT,t:run.t});
   }
  }
 }
 return out;
}
"""
with sync_playwright() as p:
    b=p.chromium.launch();page=b.new_page()
    errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
    url=(ROOT/'veilfall.html').as_uri()+('?hearts=0&mode=ruins' if MODE=='ruins' else '?hearts=0&mode=classic')
    page.goto(url);page.wait_for_function('VF.ready');E=page.evaluate;E('VF.manual=true');E("window.sim=n=>{for(let i=0;i<n;i++)step()}")
    r=E(JS if MODE=='ruins' else JS_CLASSIC,MODE) if MODE=='ruins' else E(JS_CLASSIC)
    print(MODE,'tested',r['tested'],'bad',len(r['bad']));print(json.dumps(r['bad'][:6]));print(errs[:2])
    b.close()
