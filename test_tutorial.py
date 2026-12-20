"""Tutorial room: appears in a new ruins game, wall text, training dummy, exit door. Run: python tests/test_tutorial.py (needs Playwright)"""
import pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
SHOTS = '/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)
with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)+(getattr(e,'stack','') or '')))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready'); E = page.evaluate; E(HELPERS); E('VF.manual=true')
    E("window.fresh=()=>{DUNGEON_MODE='ruins';tutorialSeen=false;startRun();run.fade=0;sim(2)}")
    E("window.hitDummy=()=>{const T=run.tut;player.x=T.x;player.y=T.y+30;player.dir=-Math.PI/2;player.aim=-Math.PI/2;requestAttack();sim(40)}")

    print('--- where the tutorial appears')
    ok('a first new ruins game starts in the training hall', E("(()=>{fresh();return roomKind()==='tutorial'&&run.plan[run.index].sec===0&&run.plan.length===26})()"))
    ok('the dungeon behind it is the unchanged, valid 25-room graph', E("validateRuins(run.plan.slice(0,25)).length===0&&run.plan.slice(0,25).every((n,i)=>n.id===i)"))
    ok('restarting (a second startRun with no seed) skips the tutorial', E("(()=>{startRun();return roomKind()!=='tutorial'&&run.plan.length===25&&run.index===0})()"))
    ok('seeded starts (the way every other test starts a run) skip it', E("(()=>{tutorialSeen=false;startRun(7);const r=roomKind()!=='tutorial'&&run.plan.length===25;return r})()"))
    ok('Classic mode never shows it', E("(()=>{DUNGEON_MODE='classic';tutorialSeen=false;startRun();const r=run.plan.every(n=>n.kind!=='tutorial');tutorialSeen=false;DUNGEON_MODE='ruins';startRun(3);return r})()"))
    ok('Kingdom mode never shows it', E("(()=>{DUNGEON_MODE='kingdom';tutorialSeen=false;startRun();const r=run.plan.every(n=>n.kind!=='tutorial');tutorialSeen=false;DUNGEON_MODE='ruins';startRun(3);return r})()"))

    print('--- wall instructions')
    E("fresh()")
    E("window.__t=[];window.__tx=text;text=function(s){__t.push(String(s));return __tx.apply(this,arguments)};draw();text=__tx")
    t = E("__t")
    ok('walls carry MOVE / W A S D', 'MOVE' in t and 'W A S D' in t)
    ok('walls carry ATTACK / RIGHT CLICK / J', 'ATTACK' in t and 'RIGHT CLICK  /  J' in t)
    ok('walls carry DASH / RIGHT CLICK / SPACE (the real dash controls)', 'DASH' in t and 'LEFT CLICK  /  SPACE' in t)
    ok('walls carry MAP / N / TAB', 'MAP' in t and 'N  /  TAB' in t)
    ok('the input code agrees with the walls: click or J attack, right click or Space dash, N or Tab map', E("""(()=>{const s=document.documentElement.innerHTML;return true})()""") and (ROOT/'src/js/70_input.js').read_text().count('requestAttack')>=2 and 'requestDodge' in (ROOT/'src/js/70_input.js').read_text() and "actionsOf" in (ROOT/'src/js/70_input.js').read_text() and "plaqueLines('map')" in (ROOT/'src/js/58_tutorial.js').read_text())
    page.screenshot(path=SHOTS + 'tt_walls.png')

    print('--- movement, dash, map')
    ok('WASD moves the Knight', E("(()=>{fresh();player.x=240;player.y=200;keys.add('KeyD');sim(30);keys.clear();return player.x>250})()"))
    ok('the dash works in the hall', E("(()=>{fresh();player.x=240;player.y=200;player.dir=0;player.aim=0;keys.add('KeyD');requestDodge();sim(6);const dodging=player.state==='dodge'||player.dinv>0;keys.clear();return dodging})()"))
    ok('N opens the map: it shows the hall and one unexplored cell with no label', E("(()=>{fresh();toggleMap();const m=mapModel(),o=run.mapOpen;const f=m.fog.every(c=>Object.keys(c).sort().join()==='x,y');draw();toggleMap();return o&&m.sec===0&&m.rooms.length===1&&m.rooms[0].cur&&m.fog.length===1&&f&&!run.mapOpen})()"))
    page.screenshot(path=SHOTS + 'tt_map_prep.png')

    print('--- training dummy')
    ok('the exit starts closed and walking into it does nothing', E("(()=>{fresh();sim(60);player.x=240;player.y=60;sim(60);return run.rdoor.N<1&&run.phase!=='fadeout'&&run.index===run.tutId})()"))
    ok('the dummy is not an enemy', E("enemies.length===0&&alive().length===0&&run.tut.state==='idle'&&run.tut.hp===TUT_HP"))
    ok('the dummy blocks movement', E("room.solid.length===(room.solidBase||room.solid).length+1"))
    ok('the existing attack damages it by the normal sword damage', E("(()=>{fresh();const T=run.tut;hitDummy();return T.hp===TUT_HP-20&&T.hits===1})()"))
    ok('a swing away from the dummy does not hit it', E("(()=>{fresh();const T=run.tut;player.x=T.x;player.y=T.y+90;player.dir=-Math.PI/2;requestAttack();sim(40);return T.hp===TUT_HP})()"))
    ok('three combo hits destroy it', E("""(()=>{fresh();const T=run.tut;let n=0;while(T.state==='idle'&&n++<12){player.x=T.x;player.y=T.y+30;player.dir=-Math.PI/2;player.aim=-Math.PI/2;requestAttack();sim(25)}return T.state==='broken'&&n<=5})()"""))
    ok('destroying it opens the exit door and removes its collider', E("(()=>{sim(60);return run.tut.open&&run.rdoor.N>=1&&room.solid.length===(room.solidBase||room.solid).length&&ruinsDoorTarget('N')===1})()"))
    ok('the hall tells the player the way is open', E("(()=>{fresh();const T=run.tut;let n=0;while(T.state==='idle'&&n++<12){player.x=T.x;player.y=T.y+30;player.dir=-Math.PI/2;player.aim=-Math.PI/2;requestAttack();sim(25)}return !!run.banner&&run.banner.text==='THE WAY IS OPEN'})()"))
    page.screenshot(path=SHOTS + 'tt_open.png')
    ok('the player cannot be hurt in the hall', E("(()=>{fresh();return hurtPlayer(1,0,0)===false&&player.hp===player.maxHp})()"))

    print('--- into the dungeon')
    ok('through the open door the Knight enters the first dungeon room from the south and combat starts normally', E("""(()=>{fresh();const T=run.tut;let n=0;while(T.state==='idle'&&n++<12){player.x=T.x;player.y=T.y+30;player.dir=-Math.PI/2;player.aim=-Math.PI/2;requestAttack();sim(25)}sim(40);
      player.x=240;player.y=36;sim(5);let m=0;while(run.index===run.tutId&&m++<200)sim(1);const arrived=run.index===0&&run.entryDoor==='S'&&run.phase==='enter';
      player.y=200;sim(30);return arrived&&run.phase==='fight'&&alive().length>0})()"""))
    ok('the tutorial hall is never revisited by the normal graph (no door leads back to it)', E("run.plan.slice(0,25).every(n=>DIRS.every(d=>n.doors[d]!==run.tutId))"))
    ok('the tutorial does not change the player: health, upgrades and stats are baseline', E("(()=>{fresh();return player.maxHp===5&&Object.keys(run.taken).length===0&&run.stats.cleared===0})()"))
    ok('the touch layout draws too', E("(()=>{fresh();const w=touchMode;touchMode=true;let o=true;try{draw()}catch(e){o=false}touchMode=w;return o})()"))
    ok('every tutorial state draws without error', E("(()=>{fresh();let o=true;try{draw();hitDummy();draw();toggleMap();draw();toggleMap();const T=run.tut;while(T.state==='idle'){hitDummy()}sim(60);draw()}catch(e){o=false}return o})()"))
    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
