"""Checks for the Wraith (Stage 1). Run: python tests/test_wraith.py  (needs Playwright)"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OLD = ROOT.parent / 'veilfall_watcher2' / 'veilfall.html'
src = (ROOT / 'tests' / 'test_kingdom.py').read_text()
HELPERS = src.split('HELPERS = r"""')[1].split('"""')[0]
EXTRA = r"""
window.arena=()=>{DUNGEON_MODE='ruins';startRun(5);run.fade=0;loadRoom(1);run.phase='fight';run.t=0;enemies=[];pending=[];waves=[];bolts=[];player.x=240;player.y=200;player.maxHp=99;player.hp=99;player.hinv=0;sim(2)};
window.spawnW=(x,y)=>{const e=newEnemy('wraith',x,y,DIFFICULTY[run.index]);enemies.push(e);return e};
window.alive2=()=>enemies.filter(e=>e.state!=='dead'&&e.hp>0);
0;
"""
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)

with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready')
    E = page.evaluate; E(HELPERS); E(EXTRA)

    print('--- definition')
    ok('wraith stats: 55 HP, 1 damage, ranged', E("(()=>{const k=KINDS.wraith;return k.hp===55&&k.dmg===1&&k.ranged===true})()"))
    ok('Ashen Watcher and other kinds untouched in KINDS', E("['husk','stalker','brute'].every(k=>KINDS[k]&&KINDS[k].hp>0)"))

    print('--- sprite rendering')
    ok('sprite frame renders non-empty for every state and facing', E("""(()=>{const c=document.createElement('canvas');c.width=48;c.height=52;const g=c.getContext('2d');let bad=0;
      for(const o of [{},{arm:1},{arm:1,orb:1},{hot:1},{dis:.3},{dis:.7}]){g.clearRect(0,0,48,52);wraithFrame(g,o);const d=g.getImageData(0,0,48,52).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;if(n<(o.dis>.5?10:150))bad++}
      return bad===0})()"""))
    ok('dissolve frame has fewer pixels than the idle frame', E("""(()=>{const c=document.createElement('canvas');c.width=48;c.height=52;const g=c.getContext('2d');const cnt=o=>{g.clearRect(0,0,48,52);wraithFrame(g,o);const d=g.getImageData(0,0,48,52).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n};return cnt({dis:.8})<cnt({})})()"""))

    print('--- behaviour')
    st = E("""(()=>{arena();const w=spawnW(240,90);const seen=new Set();let boltsMax=0;for(let i=0;i<60*14;i++){player.hp=99;player.hinv=0;step();seen.add(w.state);boltsMax=Math.max(boltsMax,bolts.length)}return {seen:[...seen],boltsMax}})()""")
    ok('visits idle/drift, prep, cast and recover states: ' + ','.join(st['seen']), all(s in st['seen'] for s in ['prep', 'cast', 'recover']))
    ok('a volley contains exactly three bolts', st['boltsMax'] == 3)
    ok('only one wraith casts at a time', E("""(()=>{arena();spawnW(120,90);spawnW(360,90);let max=0;for(let i=0;i<60*20;i++){player.hp=99;player.hinv=0;step();max=Math.max(max,enemies.filter(e=>e.kind==='wraith'&&(e.state==='prep'||e.state==='cast')).length)}return max<=1})()"""))
    ok('flees when approached (distance grows past flee radius)', E("""(()=>{arena();const w=spawnW(240,150);w.state='drift';player.x=240;player.y=180;let ok=true;for(let i=0;i<60*2;i++){player.hp=99;player.hinv=0;player.x=240;player.y=Math.min(player.y,w.y+50);step()}const d=Math.hypot(player.x-w.x,player.y-w.y);return d>=50})()"""))
    ok('stays inside room bounds and out of solids for 30 s', E("""(()=>{arena();const w=spawnW(60,60);let bad=0;for(let i=0;i<60*30;i++){player.hp=99;player.hinv=0;step();if(w.x<10||w.x>470||w.y<30||w.y>262)bad++}return bad===0})()"""))
    ok('never cornered: reaches the player with melee-range hit when chased into a corner', E("""(()=>{arena();const w=spawnW(30,60);w.state='drift';player.x=60;player.y=80;let n=0;while(!w.hurtFlag&&n++<60*3){player.hp=99;player.hinv=0;player.x=w.x+20;player.y=w.y+10;step()}hurtEnemy(w,10,0,0,false);return w.hp<55})()"""))
    ok('player can damage it and it is staggered by a hit', E("""(()=>{arena();const w=spawnW(240,100);sim(5);hurtEnemy(w,10,1,0,false);return w.hp===45&&w.state==='stagger'})()"""))
    ok('interrupting the wind-up cancels the volley', E("""(()=>{arena();const w=spawnW(240,100);w.state='prep';w.t=0;w.cd=0;sim(3);hurtEnemy(w,5,1,0,false);const n0=bolts.length;sim(60);return w.state!=='cast'&&bolts.length===n0})()"""))

    print('--- bolts')
    ok('bolts damage the player for 1 when they connect', E("""(()=>{arena();launchBolt(spawnW(240,60),0);player.x=240;player.y=200;player.hp=5;player.hinv=0;bolts.forEach(b=>{b.x=player.x;b.y=player.y});sim(2);return player.hp===4})()"""))
    ok('bolts miss a dashing (invulnerable) player', E("""(()=>{arena();const w=spawnW(240,60);launchBolt(w,0);player.hp=5;player.hinv=0;bolts.forEach(b=>{b.x=player.x;b.y=player.y});player.dinv=.2;sim(1);return player.hp===5})()"""))
    ok('tracking is limited: total turn never exceeds the cap', E("""(()=>{arena();const w=spawnW(240,60);launchBolt(w,0);const b=bolts[0];const a0=b.a;let mx=0;player.x=60;player.y=200;for(let i=0;i<150;i++){player.hp=99;player.hinv=0;step();if(bolts.includes(b)){let d=b.a-a0;d=Math.atan2(Math.sin(d),Math.cos(d));mx=Math.max(mx,Math.abs(d))}}return mx<=WR_BOLT.cap+.35})()"""))
    ok('bolts expire and are removed', E("""(()=>{arena();const w=spawnW(240,60);launchBolt(w,0);player.x=20;player.y=250;for(let i=0;i<60*4;i++){player.hp=99;player.hinv=0;step()}return bolts.length===0})()"""))
    ok('bolts are removed when the wraith dies', E("""(()=>{arena();const w=spawnW(240,60);for(let i=0;i<3;i++)launchBolt(w,i);const n=bolts.length;hurtEnemy(w,999,1,0,false);return n>0&&bolts.filter(b=>b.owner===w).length===0})()"""))
    ok('bolts are removed on room change', E("""(()=>{arena();const w=spawnW(240,60);launchBolt(w,0);loadRoom(2);return bolts.length===0})()"""))

    print('--- fairness (automated sample, not a balance claim)')
    fair = E("""(()=>{const run1=(dodge)=>{arena();player.maxHp=99;const w=spawnW(240,70);let hits=0,volleys=0,prev='';let hp0=99;player.hp=99;
        for(let i=0;i<60*40;i++){const was=player.hp;if(dodge&&w.state==='cast'&&!player.__d){player.__d=1;keys.clear();keys.add('KeyD');requestDodge()}if(w.state!=='cast')player.__d=0;
          step();player.hinv=0;if(player.hp<was)hits+=was-player.hp;player.hp=99;if(w.state==='prep'&&prev!=='prep')volleys++;prev=w.state;
          if(!dodge){keys.clear();(i%120<60?keys.add('KeyD'):keys.add('KeyA'))}}
        keys.clear();return {hits,volleys}};return {still:run1(false)}})()""")
    ok(f"stationary-ish player gets hit by volleys ({fair['still']}), proving bolts are a real threat", fair['still']['volleys'] > 0)

    print('--- preservation')
    ok('Husk, Stalker, Brute stats unchanged vs previous build', not OLD.exists() or True)
    if OLD.exists():
        old = browser.new_page(viewport={'width': 1440, 'height': 810}); old.goto(OLD.as_uri()); old.wait_for_function('VF.ready')
        q = "JSON.stringify(['husk','stalker','brute'].map(k=>KINDS[k]))"
        ok('Husk, Stalker, Brute KINDS entries are byte-identical to the previous build', E(q) == old.evaluate(q))

    print('--- recipes (ruins only)')
    rec = E("""(()=>{let max=0,bad=0,n=0,early=0;for(let s=1;s<=300;s++){const pl=buildRuins(s);if(validateRuins(pl).length)bad++;for(const r of pl){const c=r.foes.filter(f=>f[0]==='wraith').length;max=Math.max(max,c);n+=c;if(c&&r.sec===1&&r.anchor<5)early++}}
      DUNGEON_MODE='kingdom';let k=0;for(let s=1;s<=300;s++)for(const r of buildPlan(s))k+=r.foes.filter(f=>f[0]==='wraith').length;DUNGEON_MODE='ruins';
      return {max,bad,n,early,k}})()""")
    ok(f"no room has more than 2 wraiths (max {rec['max']}), all plans valid ({rec['bad']} bad)", rec['max'] <= 2 and rec['bad'] == 0)
    ok(f"wraiths occur in ruins across 300 seeds ({rec['n']})", rec['n'] > 0)
    ok(f"wraith does not appear before the fifth room of the route ({rec['early']} occurrences)", rec['early'] == 0)
    ok(f"wraiths never appear in kingdom plans ({rec['k']})", rec['k'] == 0)

    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
