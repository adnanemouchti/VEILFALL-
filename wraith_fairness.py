"""Measures how often a Wraith volley hits different simulated players. Informational, not a balance claim. Run: python tests/wraith_fairness.py"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
JS = r"""(()=>{
 const out={};
 const trial=(mode,seed)=>{
  newRuns(5);loadRoom(1);run.fade=0;run.phase='fight';enemies=[];pending=[];bolts=[];
  window.__s=seed;Math.random=()=>{__s=(__s*48271)%2147483647;return __s/2147483647};
  const diff=DIFFICULTY[0];const w=newEnemy('wraith',240,80,diff);enemies.push(w);
  player.x=240;player.y=200;player.maxHp=999;player.hp=999;player.hinv=0;
  let hits=0,volleys=0,prev='',castAt=-1,react=-1,dir=1,dodges=0;
  for(let i=0;i<60*70;i++){
    const hp0=player.hp;keys.clear();
    if(mode==='strafe'){if(i%36===0)dir=-dir;keys.add(dir>0?'KeyD':'KeyA')}
    if(mode==='human'||mode==='quick'){
      if(react>=0&&i>=react&&i<react+50){const dx=player.x-w.x;keys.add(dx>=0?'KeyD':'KeyA');if(i===react+6&&player.cool<=0){requestDodge();dodges++}}
    }
    if(mode==='late'){
      const b=bolts.filter(b=>Math.hypot(b.x-player.x,b.y-player.y)<46).sort((a,c)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(c.x-player.x,c.y-player.y))[0];
      if(b&&player.cool<=0){keys.add(Math.cos(b.a)*(player.y-b.y)-Math.sin(b.a)*(player.x-b.x)>0?'KeyS':'KeyW');keys.add(player.x<240?'KeyD':'KeyA');requestDodge();dodges++}
    }
    player.hinv=0;step();
    if(player.hp<hp0)hits+=hp0-player.hp;
    if(w.state==='prep'&&prev!=='prep'){volleys++;react=i+(mode==='human'?15:mode==='quick'?8:0)}
    prev=w.state;
    if(player.x<40||player.x>440){player.x=clamp(player.x,40,440)}
  }
  keys.clear();return {hits,volleys,dodges};
 };
 for(const mode of ['still','strafe','human','quick','late']){let H=0,V=0,D=0;for(let s=1;s<=4;s++){const r=trial(mode,s*101);H+=r.hits;V+=r.volleys;D+=r.dodges}out[mode]={hitsPerVolley:+(H/V).toFixed(2),volleys:V,dodges:D}}
 out.timing={prep:WR.prep*DIFFICULTY[0].windup,cast:WR.cast,recover:WR.recover,cooldown:WR.cd,boltSpeed:WR_BOLT.speed,boltsPerVolley:3,trackSeconds:WR_BOLT.track,maxTurnRad:WR_BOLT.cap};
 return out})()"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 810}); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); pg.wait_for_function('VF.ready'); pg.evaluate(HELPERS)
    print(json.dumps(pg.evaluate(JS), indent=1)); print(err[:2])
