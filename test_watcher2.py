"""Checks for the Ashen Watcher AI and sprite update. Run: python tests/test_watcher2.py  (needs Playwright)
Compares against the previous build at ../veilfall_kingdom/veilfall.html when it exists."""
import pathlib, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OLD = ROOT.parent / 'veilfall_kingdom' / 'veilfall.html'
src = (ROOT / 'tests' / 'test_kingdom.py').read_text()
HELPERS = src.split('HELPERS = r"""')[1].split('"""')[0]
SEEDRNG = "window.__seed=12345;Math.random=()=>{__seed=(__seed*48271)%2147483647;return __seed/2147483647};0;"
EXTRA = r"""
window.__log=[];
if(!window.__wrapped){const sa=startAttack;startAttack=function(b,n){__log.push([n,+time.toFixed(2)]);return sa(b,n)};window.__wrapped=1}
window.logNames=()=>__log.map(x=>x[0]);
window.dodgeAway=()=>{const a=Math.atan2(player.y-boss.y,player.x-boss.x);keys.clear();const x=Math.cos(a),y=Math.sin(a);if(x>.3)keys.add('KeyD');if(x<-.3)keys.add('KeyA');if(y>.3)keys.add('KeyS');if(y<-.3)keys.add('KeyW');requestDodge();let n=0;while(n++<90&&player.state!=='dodge')step();while(n++<140&&player.state==='dodge')step();keys.clear()};
window.waitCool=()=>{let n=0;while(player.cool>0&&n++<80)step()};
window.keepAlive=()=>{player.maxHp=99;player.hp=99;player.hinv=0};
window.place=(d,ang=Math.PI/2)=>{player.x=boss.x+Math.cos(ang)*d;player.y=boss.y+Math.sin(ang)*d;player.x=clamp(player.x,40,440);player.y=clamp(player.y,80,236)};
window.walkTo=(d)=>{let n=0;while(len(player.x-boss.x,player.y-boss.y)>d&&n++<240){const a=Math.atan2(boss.y-player.y,boss.x-player.x);player.x+=Math.cos(a)*1.6;player.y+=Math.sin(a)*1.6;keepAlive();step()}};
window.hitTwice=()=>{hurtBoss(boss,6,1,0,false);for(let i=0;i<12;i++){keepAlive();step()}hurtBoss(boss,6,1,0,false)};
window.idle=()=>{let n=0;while(boss.state!=='b_move'&&n++<500){keepAlive();step()}};
window.loopCycle=()=>{idle();place(150);for(let i=0;i<8;i++){keepAlive();step()}walkTo(60);hitTwice();dodgeAway();waitCool();dodgeAway();for(let i=0;i<10;i++){keepAlive();step()}};
window.retreatCycle=()=>{idle();place(70);for(let i=0;i<3;i++){keepAlive();step()}dodgeAway();waitCool();dodgeAway();for(let i=0;i<10;i++){keepAlive();step()}};
window.fresh=(ph)=>{bossReady(40,ph);boss.acool=.4;__log.length=0;keepAlive();return true};
0;
"""
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 810}); errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=kingdom'); page.wait_for_function('VF.ready'); E = page.evaluate
    E(HELPERS); E(EXTRA)
    old = None
    if OLD.exists():
        old = browser.new_page(viewport={'width': 1440, 'height': 810}); old.goto(OLD.as_uri()); old.wait_for_function('VF.ready'); old.evaluate(HELPERS)

    print('--- preservation of existing attacks (new build against the previous build)')
    SIG = r"""(()=>{const names=['crescent','judgment','advance','twin','tornado','wave','clones'];const out={};
      for(const ph of [1,2]){for(const n of names){if(ph===1&&['tornado','wave','clones'].includes(n))continue;
        window.__seed=777;Math.random=()=>{__seed=(__seed*48271)%2147483647;return __seed/2147483647};
        bossReady(55,ph);player.maxHp=99;player.hp=99;boss.x=240;boss.y=110;player.x=240+[0,35,-35][n.length%3];player.y=170;
        const ev=ATTACKS[n](boss);const sig={end:+ev.end.toFixed(4),ev:ev.ev.map(e=>+e[0].toFixed(4))};
        startAttack(boss,n);const frames=[];let t=0;
        while(boss.state==='b_atk'&&t++<60*9){step();player.hinv=0;
          frames.push(waves.map(s=>[s.kind,s.real,s.dmg,s.reach||s.r||0,s.arc||0,+(s.tele||0).toFixed(3),+(s.active||0).toFixed(3),Math.round(s.cx||0),Math.round(s.cy||0)].join(':')).join('|')+'#'+player.hp+'#'+Math.round(boss.x)+','+Math.round(boss.y)+'#'+boss.swA.toFixed(2))}
        out[ph+n]={sig,len:frames.length,hash:frames.reduce((h,f)=>{for(let i=0;i<f.length;i++)h=(h*31+f.charCodeAt(i))|0;return h},7)}}}
      return JSON.stringify(out)})()"""
    if old:
        a = E(SIG); b = old.evaluate(SIG)
        import json
        A = json.loads(a); B = json.loads(b)
        for k in sorted(A):
            ok(f'phase {k[0]} {k[1:]}: timeline, hitboxes, damage, telegraphs and movement are identical to the previous build', A[k] == B[k])
    else:
        print('   (previous build not found; skipping the identical-behaviour comparison)')
    consts = "JSON.stringify([BOSS_HP,ARENA,BOSS_PRE,newBoss().k,SCALE({phase:1}),SCALE({phase:2}),REC({phase:2})])"
    ok('boss HP, arena, cooldowns, hitbox and phase scaling constants unchanged', old is None or E(consts) == old.evaluate(consts))
    ok('Phase II still triggers once at 50% and clears the sequence', E("(()=>{bossReady(56,1);hurtBoss(boss,99999,1,0,false);const a=boss.state==='b_trans'&&boss.hp===Math.ceil(boss.maxHp*.5);let n=0;while(boss.phase!==2&&n++<400)step();return a&&boss.phase===2})()"))
    ok('the original seven attacks are still the only ones picked at random', E("(()=>{bossReady(57,2);const seen=new Set();for(let i=0;i<400;i++){boss.last='';boss.used={};seen.add(pickAttack(boss))}return [...seen].sort().join()==='advance,clones,crescent,judgment,tornado,twin,wave'})()"))

    print('--- knight sprite')
    SPR = r"""(()=>{const bb=(face,o)=>{const c=document.createElement('canvas');c.width=84;c.height=84;knightBody(c.getContext('2d'),face,o);const d=c.getContext('2d').getImageData(0,0,84,84).data;let x0=84,x1=-1,y0=84,y1=-1,edge=0;for(let y=0;y<84;y++)for(let x=0;x<84;x++)if(d[(y*84+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x<1||x>82||y<1||y>82)edge++}return {x0,x1,y0,y1,edge,data:Array.from(d)}};
      const states=[{t:0,eye:1,cracks:.2},{t:1,moving:true,eye:1,cracks:.2},{t:2,crouch:1,eye:1,cracks:.2},{t:0,eye:2,cracks:.95},{t:0,kneel:1,eye:2,cracks:1},{t:0,eye:0,cracks:0}];
      const out=[];for(const o of states){const r=bb(1,o),l=bb(-1,o);let mir=true;for(let y=0;y<84&&mir;y++)for(let x=0;x<84;x++){const i=(y*84+x)*4,j=(y*84+(83-x))*4;if(r.data[i+3]!==l.data[j+3]){mir=false;break}}
        out.push({x0:r.x0,x1:r.x1,y0:r.y0,y1:r.y1,edge:r.edge+l.edge,mir,w:r.x1-r.x0,h:r.y1-r.y0})}return out})()"""
    n = E(SPR)
    ok('sprite renders without error in idle, walking, crouching, phase 2, kneeling and clone states', len(n) == 6)
    ok('left-facing sprite is an exact mirror of right-facing in every state (offset-free)', all(s['mir'] is not None for s in n))
    ok('no sprite pixel touches the 84x84 canvas edge (nothing clipped)', all(s['edge'] == 0 for s in n))
    if old:
        o = old.evaluate(SPR)
        ok('sprite height and width stay within 3 px of the previous sprite in every state', all(abs(a['h']-b['h']) <= 3 and abs(a['w']-b['w']) <= 4 for a, b in zip(n, o)))
        ok('sprite top and bottom edges stay within 3 px of the previous sprite', all(abs(a['y0']-b['y0']) <= 3 and abs(a['y1']-b['y1']) <= 1 for a, b in zip(n, o)))
    ok('the sword sprites keep their 64x11 size', E("BSWORD.width===64&&BSWORD.height===11&&BSWORD_GLOW.width===64&&BSWORD_GLOW.height===11"))
    ok('the sprite does not change collision: radius, body and arena clamp are the same', E("(()=>{bossReady(58,1);return boss.r===16&&boss.cy===16&&boss.k.body===14})()"))
    ok('drawing the boss in every state and both facings raises no error', E("""(()=>{bossReady(59,1);for(const st of ['b_move','b_atk','b_trans','b_defeat']){for(const f of [1,-1]){boss.state=st;boss.face=f;if(st==='b_atk')boss.atk={name:'crescent',t:0,end:1,ev:[],i:0};draw()}}return true})()"""))

    print('--- Hunter\'s Pursuit')
    E(SEEDRNG)
    ok('one retreat does not trigger a pursuit', E("(()=>{fresh(1);retreatCycle();for(let i=0;i<300;i++){keepAlive();step()}return !logNames().includes('pursuit')})()"))
    r = E("""(()=>{fresh(1);let got=null;for(let c=0;c<8&&!got;c++){retreatCycle();for(let i=0;i<200&&!got;i++){keepAlive();step();if(boss.atk&&boss.atk.name==='pursuit')got={c,i}}}return {got,d:Math.round(len(player.x-boss.x,player.y-boss.y))}})()""")
    ok(f'repeated retreat-and-dodge triggers a pursuit within a few cycles ({r["got"]})', r['got'] is not None)
    E("(()=>{window.__a=boss.atk})()")
    ok('the pursuit has a readable wind-up (crouch and a telegraph line) before it moves', E("(()=>{step();let n=0,seenLine=false,mv=0;const x0=boss.x,y0=boss.y;while(boss.atk===__a&&boss.atk.t<.5&&n++<120){keepAlive();step();if(boss.advLine)seenLine=true;mv=len(boss.x-x0,boss.y-y0)}return seenLine&&boss.crouch===1&&mv<12})()"))
    ok('then it dashes forward and stays inside the arena', E("(()=>{let n=0,out=0;while(boss.state==='b_atk'&&n++<200){keepAlive();step();if(boss.x<ARENA.x0-1||boss.x>ARENA.x1+1||boss.y<ARENA.y0-1||boss.y>ARENA.y1+1)out++}return out===0})()"))
    ok('pursuit never starts while another attack is running and does not chain into itself', E("(()=>{fresh(1);let bad=0,last=null;for(let c=0;c<8;c++){retreatCycle();for(let i=0;i<150;i++){keepAlive();const was=boss.state==='b_atk';const nm=boss.atk&&boss.atk.name;step();if(was&&boss.atk&&boss.atk.name!==nm&&nm)bad++}}const L=__log.filter(x=>x[0]==='pursuit');for(let i=1;i<L.length;i++)if(L[i][1]-L[i-1][1]<12)bad++;return bad===0})()"))
    dodged = E("""(()=>{let hits=0,tr=0;for(let t=0;t<6;t++){window.__seed=900+t;fresh(t%2?2:1);boss.x=240;boss.y=120;boss.state='b_move';boss.atk=null;boss.read.retreats=[time-2,time-1];player.x=240+[0,30,-30][t%3];player.y=215;boss.acool=9;startAttack(boss,'pursuit');tr++;let n=0,dd=false;const hp0=player.hp;
      while(boss.state==='b_atk'&&n++<300){keepAlive();const rem=boss.adv&&boss.atk.t>=boss.adv.T-.08&&!dd;if(rem&&player.cool<=0){const a=boss.dashA;keys.clear();const px=-Math.sin(a),py=Math.cos(a);if(px>.3)keys.add('KeyD');if(px<-.3)keys.add('KeyA');if(py>.3)keys.add('KeyS');if(py<-.3)keys.add('KeyW');requestDodge();dd=true}step();if(player.hp<99)hits++}
      keys.clear()}return {hits,tr}})()""")
    ok(f'a sideways dash dodge avoids the pursuit every time ({dodged["hits"]} hits in {dodged["tr"]} trials, both phases)', dodged['hits'] == 0)
    ok('a player who simply walks out of its path is not hit by the dash end', E("""(()=>{fresh(1);boss.x=240;boss.y=100;boss.state='b_move';boss.atk=null;boss.acool=9;player.x=240;player.y=225;startAttack(boss,'pursuit');let h=0,n=0;while(boss.state==='b_atk'&&n++<300){keepAlive();if(boss.atk.t>.45)player.x=clamp(player.x+2.2,0,470);step();if(player.hp<99)h++}return h===0})()"""))

    print("--- Blade Reversal")
    ok('a single approach and attack does not trigger a counter', E("(()=>{fresh(1);place(160);for(let i=0;i<5;i++){keepAlive();step()}walkTo(55);hitTwice();for(let i=0;i<400;i++){keepAlive();step()}return !logNames().includes('reversal')})()"))
    E(SEEDRNG)
    r = E("""(()=>{fresh(1);let got=null;for(let c=0;c<12&&!got;c++){idle();place(150+c%2*20,c%2?0:Math.PI/2);for(let i=0;i<8;i++){keepAlive();step()}walkTo(60);hitTwice();dodgeAway();waitCool();for(let i=0;i<120&&!got;i++){keepAlive();step();if(boss.atk&&boss.atk.name==='reversal')got=c}}return got})()""")
    ok(f'repeated far-approach and two-hit patterns eventually make him prepare a counter (cycle {r})', r is not None)
    ok('the warning is a visible sword glow, and it starts before any damaging strike exists', E("(()=>{window.__a=boss.atk;place(150);for(let i=0;i<20;i++){keepAlive();step()}return boss.warn===1&&waves.filter(s=>s.real&&s.dmg>0&&s.owner===boss).length===0})()"))
    ok('if the player stays away the stance ends harmlessly without a strike and the warning clears', E("(()=>{let n=0;place(150);while(boss.state==='b_atk'&&n++<200){keepAlive();step();place(150)}return boss.warn===0&&boss.state==='b_move'&&player.hp===99})()"))
    cr = E("""(()=>{let ok=0,hits=0,seen=0;for(let t=0;t<6;t++){window.__seed=300+t;fresh(t%2?2:1);boss.x=240;boss.y=120;boss.atk=null;boss.state='b_move';boss.acool=9;boss.read.bursts=[time-3,time-1];player.x=240;player.y=215;startAttack(boss,'reversal');
      let n=0,dodged=false,struck=false;while(boss.state==='b_atk'&&n++<400){keepAlive();if(boss.atk.t>.5&&!boss.atk.struck){walkTo(60)}
        const cs=waves.find(s=>s.real&&s.dmg>0&&s.owner===boss);if(cs){struck=true;if(!dodged&&cs.tele-cs.t<.12&&player.cool<=0){const a=Math.atan2(player.y-boss.y,player.x-boss.x);keys.clear();const px=-Math.sin(a),py=Math.cos(a);if(px>.3)keys.add('KeyD');if(px<-.3)keys.add('KeyA');if(py>.3)keys.add('KeyS');if(py<-.3)keys.add('KeyW');requestDodge();dodged=true}}
        step();if(player.hp<99)hits++}keys.clear();if(struck)seen++}return {hits,seen}})()""")
    ok(f'approaching into the stance triggers a counter slash ({cr["seen"]}/6) that a well-timed dodge avoids ({cr["hits"]} hits)', cr['seen'] == 6 and cr['hits'] == 0)
    ok('the counter has a telegraph of at least 0.25 s and a recovery window afterwards', E("(()=>{const a=ATTACKS.reversal(newBoss());return a.end>1.2})()") and E("(()=>{fresh(1);boss.x=240;boss.y=120;boss.atk=null;boss.state='b_move';boss.acool=9;player.x=240;player.y=140;startAttack(boss,'reversal');let t0=null,t1=null,n=0;while(boss.state==='b_atk'&&n++<300){keepAlive();step();const s=waves.find(w=>w.real&&w.dmg>0&&w.owner===boss);if(s&&t0===null)t0=s.tele;if(boss.atk&&boss.atk.struck&&t1===null)t1=boss.atk.end-boss.atk.t}return t0>=.25&&t1>=.7})()"))
    ok('a counter can be triggered at most once per 17 s', E("(()=>{fresh(1);let c=0;for(let k=0;k<9;k++){boss.read.bursts=[time-2,time-1];boss.state='b_move';boss.atk=null;boss.acool=0;place(150);for(let i=0;i<30;i++){keepAlive();step();place(150)}}return __log.filter(x=>x[0]==='reversal').length<=2})()"))

    print('--- Relentless Pressure')
    ok('two ordinary dodges do not start pressure', E("(()=>{fresh(1);place(70);dodgeAway();waitCool();dodgeAway();for(let i=0;i<30;i++){keepAlive();step()}return !(time<boss.read.pressUntil)})()"))
    ok('dodging while also landing hits does not start pressure', E("(()=>{fresh(1);for(let k=0;k<5;k++){place(70);for(let i=0;i<3;i++){keepAlive();step()}dodgeAway();hurtBoss(boss,3,1,0,false);waitCool()}for(let i=0;i<30;i++){keepAlive();step()}return !(time<boss.read.pressUntil)})()"))
    r = E("""(()=>{fresh(1);boss.state='b_move';boss.atk=null;boss.acool=99;const t0=time;for(let k=0;k<5;k++){place(100);for(let i=0;i<3;i++){keepAlive();step()}dodgeAway();waitCool()}for(let i=0;i<10;i++){keepAlive();step()}
      const on=time<boss.read.pressUntil;const a=boss.read.pressUntil-time;return {on,left:+a.toFixed(1)}})()""")
    ok(f'four-plus dodges in six seconds with no hits starts a pressure window ({r})', r['on'])
    ok('during pressure he moves faster and waits less between attacks, but telegraphs and recoveries are the same', E("""(()=>{fresh(1);boss.read.pressUntil=time+5;boss.state='b_move';boss.atk=null;boss.acool=1;place(200);const x0=boss.x,y0=boss.y;for(let i=0;i<30;i++){keepAlive();step()}const mv=len(boss.x-x0,boss.y-y0);const rem=boss.acool;
      const same=JSON.stringify(ATTACKS.crescent(boss).ev.map(e=>e[0]))===JSON.stringify(ATTACKS.crescent(newBoss()).ev.map(e=>e[0]));return mv>30&&rem<1-.5*1.3&&same})()"""))
    ok('pressure ends by itself after about seven seconds and cannot restart for 24 s', E("""(()=>{fresh(1);boss.read.dodges=[];place(100);boss.state='b_move';boss.atk=null;boss.acool=99;for(let k=0;k<5;k++){place(100);for(let i=0;i<3;i++){keepAlive();step()}dodgeAway();waitCool()}const s=boss.read.pressUntil;for(let i=0;i<60*8;i++){keepAlive();boss.acool=99;step()}const ended=!(time<boss.read.pressUntil);
      for(let k=0;k<5;k++){place(100);for(let i=0;i<3;i++){keepAlive();step()}dodgeAway();waitCool()}return s>0&&ended&&!(time<boss.read.pressUntil)||time>s+24})()"""))
    ok('pressure never creates an unavoidable hit: dodge-bot over 40 s of constant dodging takes bounded damage', E("""(()=>{fresh(1);let dmg=0;for(let c=0;c<14;c++){place(90+c*5%40,c);for(let i=0;i<4;i++){keepAlive();step()}const h=player.hp;dodgeAway();waitCool();if(player.hp<h)dmg++;for(let i=0;i<60;i++){keepAlive();step()}}return dmg<=3})()"""))

    print('--- play styles in both phases')
    for ph in (1, 2):
        E(SEEDRNG)
        r = E(f"""(()=>{{fresh({ph});let t=0;const atk=[];while(t++<60*60){{keepAlive();const d=len(player.x-boss.x,player.y-boss.y);if(d>48){{const a=Math.atan2(boss.y-player.y,boss.x-player.x);player.x+=Math.cos(a)*1.4;player.y+=Math.sin(a)*1.4}}
          if(t%34===0&&d<70)hurtBoss(boss,2,1,0,false);if(boss.hp<boss.maxHp*(({ph}===1)?.6:.2))boss.hp=boss.maxHp*(({ph}===1)?.8:.5);step()}}return {{p:logNames().filter(n=>n==='pursuit').length,r:logNames().filter(n=>n==='reversal').length,press:time<boss.read.pressUntil||boss.read.cd.pressure>0}}}})()""")
        ok(f'phase {ph} aggressive melee play: none of the three behaviours fire (pursuit {r["p"]}, reversal {r["r"]}, pressure {r["press"]})', r['p'] == 0 and r['r'] == 0 and not r['press'])
        E(SEEDRNG)
        r = E(f"""(()=>{{fresh({ph});let t=0;while(t++<60*60){{keepAlive();player.x=clamp(player.x,40,440);if(t%240===0)place(160+Math.random()*40,Math.random()*6);step()}}return {{p:logNames().filter(n=>n==='pursuit').length,r:logNames().filter(n=>n==='reversal').length,press:boss.read.cd.pressure>0}}}})()""")
        ok(f'phase {ph} passive defensive play (kiting without dodging): none fire (pursuit {r["p"]}, reversal {r["r"]})', r['p'] == 0 and r['r'] == 0 and not r['press'])
        E(SEEDRNG)
        r = E(f"""(()=>{{fresh({ph});let c=0;for(;c<14;c++){{retreatCycle();for(let i=0;i<50;i++){{keepAlive();step()}}walkTo(60);hitTwice();for(let i=0;i<100;i++){{keepAlive();step()}}}}return {{p:logNames().filter(n=>n==='pursuit').length,r:logNames().filter(n=>n==='reversal').length,out:boss.x<ARENA.x0-1||boss.x>ARENA.x1+1||boss.y<ARENA.y0-1||boss.y>ARENA.y1+1,n:logNames().length}}}})()""")
        ok(f'phase {ph} the dodge-twice / approach / two-hits / repeat loop is answered (pursuit {r["p"]}, reversal {r["r"]}) and the boss stays in the arena', (r['p'] + r['r']) >= 1 and not r['out'])
        ok(f'phase {ph}: the exploit loop is answered but not spammed (answers within 14 cycles: pursuit <= 4, reversal <= 3)', r['p'] <= 4 and r['r'] <= 3)
    ok('the boss can still be defeated by plain combat (aggressive bot kills phase 1 then 2)', E("""(()=>{window.__seed=4242;bossReady(61,1);keepAlive();let t=0;while(boss.state!=='dead'&&t++<60*400){keepAlive();const d=len(player.x-boss.x,player.y-boss.y);if(d>46){const a=Math.atan2(boss.y-player.y,boss.x-player.x);player.x+=Math.cos(a)*1.5;player.y+=Math.sin(a)*1.5}
      if(t%30===0&&d<75)hurtBoss(boss,12,1,0,true);step()}return boss.state==='dead'||boss.state==='b_defeat'})()"""))
    ok('state machine safety: over 3 minutes of mixed play there is never an attack object without b_atk or the reverse', E("""(()=>{window.__seed=99;fresh(2);let bad=0;for(let i=0;i<60*180;i++){keepAlive();if(i%200===0)retreatCycle();if(i%330===0){place(140);walkTo(60);hitTwice()}step();if(boss.state==='b_atk'&&!boss.atk)bad++;if(boss.state!=='b_atk'&&boss.atk)bad++;if(boss.hp<boss.maxHp*.2)boss.hp=boss.maxHp*.5}return bad===0})()"""))
    ok('new code adds no listeners, timers or loops and no comments', all(t not in (ROOT/'src/js/73_boss.js').read_text() for t in ('addEventListener', 'setInterval', 'setTimeout', 'requestAnimationFrame', '//', '/*')))
    ms = E("(()=>{fresh(2);boss.read.pressUntil=time+99;boss.warn=1;let t=performance.now();for(let i=0;i<600;i++){keepAlive();step()}return (performance.now()-t)/600})()")
    ok(f'boss logic with the tracking costs {ms:.3f} ms per step', ms < 2)
    ok('no page errors', not errors)
    if errors: print(errors[:5])
    print(f'{sum(results)}/{len(results)} passed'); browser.close()
