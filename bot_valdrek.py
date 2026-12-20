import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
BOT="""
window.runBot=(seed,skill)=>{
  let s=seed;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  fight(5);player.hinv=0;player.dinv=0;
  let hits=0,lost=0,lastHp=player.hp,frames=0,deaths=0,cd=0,phase2=false,tr=0;
  while(frames<60*240&&run.phase!=='exit'&&run.phase!=='valend'&&deaths<1){
    frames++;
    const b=B();
    if(run.phase==='valtrans'){step();continue}
    if(run.phase!=='fight'){step();if(run.phase==='respawn'||run.phase==='defeat'){deaths++}continue}
    const d=Math.hypot(player.x-b.x,player.y-b.y);
    keys.clear();
    const ang=Math.atan2(b.y-player.y,b.x-player.x);
    const threat=(b.ai==='wind'||b.ai==='charge'||b.ai==='fire'||b.ai==='tpprep'||b.ai==='snaptell');
    if(R()<skill){
      if((b.ai==='charge'||b.ai==='fire')&&cd<=0){player.dbuf=.15;requestDodge&&requestDodge();cd=40}
      else if(b.ai==='wind'&&d<60&&b.t>b.windLen-.28&&cd<=0){requestDodge&&requestDodge();cd=30}
    }
    if(d>34){ if(ang>.4||ang<-.4||true){ if(Math.cos(ang)>.3)keys.add('KeyD');if(Math.cos(ang)<-.3)keys.add('KeyA');if(Math.sin(ang)>.3)keys.add('KeyS');if(Math.sin(ang)<-.3)keys.add('KeyW')}}
    if(d<44&&!threat)requestAttack&&requestAttack();
    cd--;
    step();
    if(player.hp<lastHp){lost+=lastHp-player.hp}lastHp=player.hp;
    if(player.hp<=0)deaths++;
  }
  keys.clear();
  return {t:+(frames/60).toFixed(1),lost,deaths,phase:run.phase,bossHp:run.val&&run.val.boss?run.val.boss.hp:null,p2:run.val&&run.val.boss?run.val.boss.p2:null};
};0;
"""
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page();pg.goto((ROOT/'veilfall.html').as_uri());pg.wait_for_function('VF.ready');E=pg.evaluate;E('VF.manual=true')
    E((ROOT/'tests/val_helpers.js').read_text());E(BOT)
    for skill in (0.0,0.5,0.9):
        res=[E(f'runBot({n},{skill})') for n in (1,2,3)]
        print(skill,json.dumps(res))
