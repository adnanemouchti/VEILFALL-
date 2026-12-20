import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
res=[];errs=[]
def ok(n,c,x=''):
    res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,x)
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':810});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((ROOT/'veilfall.html').as_uri()+'?hearts=12');pg.wait_for_function('VF.ready');E=pg.evaluate;E('VF.manual=true');E((ROOT/'tests/val_helpers.js').read_text())
    pg.click('body');E("DUNGEON_MODE='ruins';tutorialSeen=true;startRun(7);run.fade=0;sim(2)")
    E("(()=>{const r=run.plan.find(n=>n.kind==='reaper');loadRoom(r.id,{door:'S'});run.fade=0;sim(3);window.__rid=r.id;run.phase='fight';reaperBeginEnd()})()")
    ok('1 Reaper defeated: conclusion plays (reaperend)',E("run.phase")=='reaperend')
    E("sim(60*14)")
    ok('1b conclusion continues into the bonfire beyond the dais (not the victory screen)',E("[run.index===run.valRestId,roomKind(),run.phase,rs(__rid).cleared]")==[True,'shrine','exit',True],E("[run.phase,roomKind()]"))
    E("player.x=240;player.y=200;sim(2)")
    pg.keyboard.down('KeyW')
    for i in range(120):
        E('sim(1)')
        if E("loreNear()&&loreNear().kind")=='vdoor':break
    pg.keyboard.up('KeyW');E('sim(3)')
    ok('2 walked to door with real key input',E("loreNear()&&loreNear().kind")=='vdoor',E("[Math.round(player.x),Math.round(player.y)]"))
    pg.keyboard.press('KeyE');E('sim(60)')
    pg.keyboard.down('KeyW')
    for i in range(1500):
        E('sim(1)')
        if E("run.phase")=='valintro':break
    pg.keyboard.up('KeyW')
    ok('3 interact opens door and enters hall (cutscene starts)',E("run.phase")=='valintro',E("run.phase"))
    seen=[]
    for i in range(30*60):
        E('sim(1)') if False else None
        break
    E("window.__seen=[];window.__ls=null;for(let i=0;i<60*30&&run.phase==='valintro';i++){step();const t=run.val.line&&run.val.line.text;if(t&&t!==__ls){__ls=t;__seen.push(t)}}")
    ok('4 full intro played without skipping, lines in order',E("__seen")==["So...","You disturbed my silence, and stood before my throne thinking you're worthy of it.","May death be the most peaceful thing you shall ever know."],str(E("__seen")))
    ok('5 fight begins, player free',E("[run.phase,B().ai,player.stun,player.kneel,B().hp]")==['fight','wait',0,0,E('VAL.hp1')])
    pg.mouse.move(700,400)
    E("player.maxHp=Math.max(player.maxHp,10);player.hp=10")
    abil=set();ac=0
    for i in range(1500):
        E("(()=>{const b=B();const a=Math.atan2(b.y-player.y,b.x-player.x);keys.clear();if(len(player.x-b.x,player.y-b.y)>30){if(Math.cos(a)>.3)keys.add('KeyD');if(Math.cos(a)<-.3)keys.add('KeyA');if(Math.sin(a)>.3)keys.add('KeyS');if(Math.sin(a)<-.3)keys.add('KeyW')}})()")
        pg.mouse.down(button='right');pg.mouse.up(button='right')
        E("(()=>{for(let k=0;k<6;k++){if(!(player.stun>0))player.hinv=Math.max(player.hinv,.2);if(player.hp<4)player.hp=4;step();abil.add&&0}})()".replace('abil.add&&0','window.__ab=window.__ab||new Set();__ab.add(B().ai)'))
        if E("run.phase")!='fight': break
    E("keys.clear()")
    ph=E("run.phase")
    ok('6 Phase I damaged with real right-clicks; transition reached',ph in('valtrans',),ph)
    E("window.__log=[];window.__lh=player.hp;for(let i=0;i<1500&&run.phase==='valtrans';i++){step();if(player.hp!==__lh){__log.push([__lh,player.hp]);__lh=player.hp}}")
    ok('7 transition halves HP exactly once',len(E("__log"))==1,str(E("__log")))
    ok('8 Phase II active',E("[run.phase,B().p2]")==['fight',True])
    for i in range(2500):
        __ph=E("run.phase")
        if __ph in('valend','exit'): print('P2 loop broke at',i,__ph);break
        E("(()=>{const b=B();const a=Math.atan2(b.y-player.y,b.x-player.x);keys.clear();if(len(player.x-b.x,player.y-b.y)>30){if(Math.cos(a)>.3)keys.add('KeyD');if(Math.cos(a)<-.3)keys.add('KeyA');if(Math.sin(a)>.3)keys.add('KeyS');if(Math.sin(a)<-.3)keys.add('KeyW')}})()")
        pg.mouse.down(button='right');pg.mouse.up(button='right')
        if i%37==0: pg.mouse.down(button='left');pg.mouse.up(button='left')
        E("(()=>{for(let k=0;k<6;k++){if(!(player.stun>0))player.hinv=Math.max(player.hinv,.2);if(player.hp<3)player.hp=3;step()}})()")
        __ph2=E("[run.phase,B()?B().hp:null,run.val&&run.val.vic]")
        if i>0 and __ph2[0]!='fight': break
    E("keys.clear()")
    ok('9 victory sequence reached',E("run.phase") in('valend','exit'),E("run.phase"))
    E("window.__vl=[];for(let i=0;i<60*20&&run.phase==='valend';i++){step();if(i%60===0)__vl.push(run.phase)}")
    ok('9b victory sequence lasts several seconds before exit (not rushed)',len(E("__vl"))>=5,str(len(E("__vl")))+' s')
    E("while(run.phase==='valend'&&run.val.E.stage<3)step()")
    ok('10 ending plays through to the post-game screen with the Valdrek ending',E("[run.phase,run.val.E.stage,run.ending]")==['valend',3,'valdrek'],str(E("[run.phase,run.ending]")))
    ok('11 no page errors',not errs,str(errs))
print(sum(res),'/',len(res))
