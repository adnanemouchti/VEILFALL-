"""Bots play the whole ruins dungeon with normal controls (movement, attack, dodge, E) to the Grand Reaper ending. Run: python tests/bot_ruins.py"""
import pathlib, json, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
BOT = r"""
window.nav=(tx,ty)=>{
  const S=solids(),ok=(x,y)=>{if(x<24||x>456||y<46||y>252)return false;for(const [sx,sy,sr] of S)if(Math.hypot(x-sx,y-sy)<sr+9)return false;return true};
  const key=(x,y)=>x+','+y,gx=Math.round(tx/8)*8,gy=Math.round(ty/8)*8,dist=new Map([[key(gx,gy),0]]),q=[[gx,gy]];
  const px=Math.round(player.x/8)*8,py=Math.round(player.y/8)*8;
  while(q.length){const [x,y]=q.shift();if(x===px&&y===py)break;for(const [a,b] of [[8,0],[-8,0],[0,8],[0,-8]]){const nx=x+a,ny=y+b,k=key(nx,ny);if(!dist.has(k)&&ok(nx,ny)){dist.set(k,dist.get(key(x,y))+1);q.push([nx,ny])}}}
  let best=null,bd=1e9;for(const [a,b] of [[8,0],[-8,0],[0,8],[0,-8],[8,8],[-8,8],[8,-8],[-8,-8],[0,0]]){const d=dist.get(key(px+a,py+b));if(d!==undefined&&d<bd){bd=d;best=[a,b]}}
  if(!best)return [(tx-player.x)/200,(ty-player.y)/200];
  const wx=px+best[0],wy=py+best[1],dx=wx-player.x,dy=wy-player.y,l=Math.hypot(dx,dy)||1;return [dx/l,dy/l];
};
window.rbot=(seed,god)=>{
  window.__s=seed*7919;Math.random=()=>{__s=(__s*48271)%2147483647;return __s/2147483647};
  if(window.__J2){PROG.j1=true;PROG.ng=true;PROG.journey=2}DUNGEON_MODE='ruins';startRun(seed);run.fade=0;
  const press=(x,y)=>{keys.clear();if(x>.3)keys.add('KeyD');if(x<-.3)keys.add('KeyA');if(y>.3)keys.add('KeyS');if(y<-.3)keys.add('KeyW')};
  const plan=run.plan,gate=plan.find(n=>n.kind==='gate').id,boss=plan.find(n=>n.kind==='boss').id,shrine=plan.find(n=>n.kind==='shrine').id,arena=plan.find(n=>n.kind==='reaper').id;
  window.valSeenPhases={};let steps=0,deaths=0,lastIdx=-1,idxAt=0,bossT=0,maxRoomTime=0,lastHp=1e9,stallT=0;const LANE={N:[240,58],S:[240,244],W:[34,150],E:[446,150]},OUTV={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
  const target=()=>!rs(gate).used?gate:!rs(boss).cleared?boss:!rs(shrine).used?shrine:arena;
  while(steps<60*60*30&&run.phase!=='victory'&&run.phase!=='defeat'&&!(run.phase==='valend'&&run.val&&run.val.E&&run.val.E.stage>=1)){
    steps++;const p=player;
    if(god&&p.state!=='dead'){p.hp=p.maxHp}
    if(run.index!==lastIdx){lastIdx=run.index;idxAt=steps;lastHp=1e9;stallT=steps}if(run.phase==='fight'&&run.reaper&&roomKind()==='reaper'&&run.reaper.stage!=='fight')lastHp=1e9
    maxRoomTime=Math.max(maxRoomTime,steps-idxAt);
    if(steps-idxAt>60*240)return {result:'stuck',idx:run.index,phase:run.phase,steps,deaths};
    const ph=run.phase;
    if(ph==='respawn'||ph==='fadeout'||ph==='witch'){if(ph==='witch')run.phase='exit';sim(1);continue}
    if(ph==='bossintro'){skipBossIntro();sim(1);continue}
    if(ph==='valintro'||ph==='valtrans'||ph==='valend'){valSeenPhases[ph]=1;sim(1);continue}
    if(ph==='reaperintro'||ph==='reaperend'){run.t=1e3;sim(1);continue}
    if(ph==='cards'){keys.clear();if(run.t>.5)chooseCard(Math.floor(Math.random()*3));sim(1);continue}
    if(ph==='enter'||ph==='cleared'){const [nx,ny]=nav(240,150);press(nx,ny);if(ph==='cleared')keys.clear();sim(1);continue}
    if(ph==='fight'){
      if(boss===run.index){bossT++;if(bossT>60*45&&window.boss&&boss!==undefined){hurtBoss(window.boss,99999,1,0,false)}}
      if(run.reaper&&run.reaper.stage==='timer'&&roomKind()==='reaper'){const pl=run.reaper.pillars[run.reaper.D];const [nx,ny]=nav(pl.x,pl.y+26);if(len(p.x-pl.x,p.y-(pl.y+26))>10)press(nx,ny);else{keys.clear();aimAt(pl.x,pl.y-6);requestAttack()}sim(1);continue}
      const foe=nearestEnemy(p.x,p.y);
      if(!foe){keys.clear();sim(1);continue}
      const dx=foe.x-p.x,dy=foe.y-p.y,d=len(dx,dy);aimAt(foe.x,foe.y);
      let threat=null,bolt=null;
      for(const e of alive()){
        if(e.kind==='wraith'||e.boss)continue;
        if(e.state!=='windup'&&e.state!=='attack')continue;
        const left=windupTime(e)-e.t;
        if(e.kind==='brute'){const [sx,sy]=slamPoint(e);if(len(p.x-sx,p.y-sy)<e.k.slam+12&&(e.state==='windup'&&left<.2))threat=e}
        else if(len(e.x-p.x,e.y-p.y)<90&&(e.state==='attack'||left<.07))threat=e;
      }
      for(const b of bolts)if(Math.hypot(b.x-p.x,b.y-p.y)<52&&((p.x-b.x)*Math.cos(b.a)+(p.y-b.y)*Math.sin(b.a))>0)bolt=b;
      if(bolt&&p.cool<=0){const s=(Math.cos(bolt.a)*(p.y-bolt.y)-Math.sin(bolt.a)*(p.x-bolt.x))>0?1:-1;press(-Math.sin(bolt.a)*s,Math.cos(bolt.a)*s);requestDodge()}
      else if(threat&&p.cool<=0){const s=((p.x-240)*-threat.dy+(p.y-150)*threat.dx)>0?-1:1;press(-threat.dy*s,threat.dx*s);requestDodge()}
      else{
        const hpSum=alive().reduce((a,e)=>a+e.hp,0);if(hpSum<lastHp){lastHp=hpSum;stallT=steps}const mode=Math.floor((steps-stallT)/420)%3;
        if(d>foe.r+18){let tx=foe.x,ty=foe.y;if(mode===1){tx=foe.x-dx/d*22;ty=foe.y-dy/d*22}else if(mode===2){tx=60+((steps*37)%360);ty=130+((steps*17)%100)}const [mx,my]=nav(tx,ty);press(mx,my)}else keys.clear();
        if(mode!==2&&d<foe.r+(mode===1?18:22))requestAttack();
      }
      sim(1);continue;
    }
    if(ph==='exit'){
      const k=run.plan[run.index].kind;
      if(p.state==='dead'){sim(1);continue}
      if(run.plan[run.index].vrest){
        const o=specialObjects().find(x=>x.kind==='vdoor');
        if(!run.vdoorOpen){const [nx,ny]=nav(o.x,o.y+28);press(nx,ny);if(len(p.x-o.x,p.y-(o.y+28))<10){keys.clear();interact()}}
        else press((240-p.x)/20,-1);
        sim(1);continue}
      if((k==='gate'||k==='shrine')&&!rs(run.index).used&&shrineLit()){
        const o=specialObjects().find(x=>x.kind==='ashen');
        const [nx,ny]=nav(o.x,o.y+24);press(nx,ny);if(len(p.x-o.x,p.y-(o.y+24))<9){keys.clear();interact()}
        sim(1);continue}
      if(k==='fountain'&&!fountainUsed()&&p.hp<p.maxHp){
        const o=specialObjects()[0];const [nx,ny]=nav(o.x,o.y+26);press(nx,ny);if(len(p.x-o.x,p.y-(o.y+26))<14){keys.clear();interact()}sim(1);continue}
      let D=null;
      {const path=pathTo(run.index,target());if(path&&path.length)D=path[0][0];else D=DIRS.find(d=>run.plan[run.index].doors[d]!==null)}
      if(run.rdoor[D]<1){keys.clear();sim(1);continue}
      const a=LANE[D];
      const near=len(p.x-a[0],p.y-a[1])<34&&(D==='N'||D==='S'?Math.abs(p.x-240)<10:Math.abs(p.y-150)<10);
      if(near){press(OUTV[D][0],OUTV[D][1])}else{const [nx,ny]=nav(a[0],a[1]);press(nx,ny)}
      sim(1);continue;
    }
    sim(1);
  }
  keys.clear();
  return {result:run.phase==='valend'?'victory':run.phase,ending:run.ending,valPhases:Object.keys(valSeenPhases).join('+'),idx:run.index,steps,seconds:Math.round(steps/60),deaths:run.stats.lost,kills:run.stats.kills,cleared:run.stats.cleared,maxRoomSeconds:Math.round(maxRoomTime/60),rooms:run.rooms.filter(r=>r&&r.visited).length};
};
0;
"""
seeds = [int(a) for a in sys.argv[1:] if a.isdigit()] or [1, 2, 3, 4, 5, 6]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1000, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); pg.wait_for_function('VF.ready'); E = pg.evaluate; E(HELPERS); E(BOT)
    if '--j2' in sys.argv: E('window.__J2=true')
    bad = 0
    for god in ((True, False) if '--real' in sys.argv else (True,)):
        for s in seeds:
            r = E(f"rbot({s},{str(god).lower()})"); print('god' if god else 'real', s, json.dumps(r))
            if god and (r['result'] != 'victory' or r.get('ending') != 'valdrek'): bad += 1
    print('errors', errs[:3]); print('god-mode runs that did not reach the Valdrek victory ending:', bad)
