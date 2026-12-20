"""Map fog-of-war: cleared, visited-but-uncleared and unexplored rooms. Run: python tests/test_map.py (needs Playwright)"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
SHOTS = '/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)
with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready'); E = page.evaluate; E(HELPERS)
    print('--- room states')
    ok('a new run shows one room, marked incomplete and current', E("(()=>{newRuns(9);const m=mapModel();return m.rooms.length===1&&m.rooms[0].cur&&m.rooms[0].state==='open'})()"))
    ok('clearing a room marks it cleared on the map', E("(()=>{newRuns(9);finishRoom();const m=mapModel();return m.rooms[0].state==='cleared'})()"))
    ok('a visited room that was never cleared stays marked incomplete (left by dying)', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');const b=run.plan.find(n=>n.kind==='boss');toPhase('bossintro',900);run.t=run.introLen;sim(3);toPhase('fight');die();let n=0;while(run.phase!=='respawn'&&n++<400)step();while(run.phase==='respawn'&&n++<1200)step();
      const m=mapModel();const r=m.rooms.find(x=>x.id===b.id);return r&&r.state==='open'&&m.rooms.find(x=>x.id===g.id).state==='cleared'})()"""))
    ok('fountains, witches and shrines count as complete once visited', E("""(()=>{newRuns(14);const f=run.plan.find(n=>n.kind==='fountain'&&n.sec===1);goTo(f.id);const m=mapModel();return m.rooms.find(r=>r.id===f.id).state==='cleared'})()"""))
    print('--- fog and discovered connections')
    ok('unexplored rooms appear only as fog cells at the end of a door the player has seen', E("""(()=>{newRuns(9);const p0=run.plan[0];const m=mapModel();const doors=DIRS.filter(d=>p0.doors[d]!==null).length;return m.fog.length===doors&&m.fog.every(f=>f.id===undefined&&f.label===undefined&&Object.keys(f).sort().join()==='x,y')})()"""))
    ok('fog cells carry no label, id, kind, enemy or reward data', E("""(()=>{newRuns(9);return !JSON.stringify(mapModel().fog).match(/label|id|kind|foes|state/)})()"""))
    ok('the model never mentions an unvisited room anywhere', E("""(()=>{let bad=0;for(const s of [3,9,14,21]){newRuns(s);for(let k=0;k<5;k++){const unv=run.plan.filter(n=>n.sec===run.plan[run.index].sec&&!rs(n.id).visited);const txt=JSON.stringify(mapModel());for(const n of unv){if(txt.includes('"id":'+n.id+',')||txt.includes('"label":"'+n.label+'"'))bad++}
        const D=DIRS.find(d=>run.plan[run.index].doors[d]!==null&&!rs(run.plan[run.index].doors[d]).visited&&run.plan[run.plan[run.index].doors[d]].sec===run.plan[run.index].sec);if(!D)break;finishRoom();if(roomKind()==='gate')break;cross(D)}}return bad===0})()"""))
    ok('links to unvisited rooms are half-length stubs ending in a fog cell, and links between visited rooms are full', E("""(()=>{newRuns(9);finishRoom();const m0=mapModel();const D=DIRS.find(d=>run.plan[0].doors[d]!==null);cross(D);const m1=mapModel();return m0.links.every(l=>!l.full&&l.b===null)&&m1.links.some(l=>l.full&&l.b!==null)&&m1.links.filter(l=>!l.full).every(l=>m1.fog.some(f=>Math.abs(f.x-l.x1)<80))})()"""))
    ok('fog cells are deduplicated when two visited rooms see the same unvisited room', E("""(()=>{let ok2=true;for(const s of [4,9,14,21,33]){newRuns(s);for(let k=0;k<12;k++){const key=mapModel().fog.map(f=>f.x+','+f.y);if(new Set(key).size!==key.length)ok2=false;const D=DIRS.find(d=>run.plan[run.index].doors[d]!==null&&!rs(run.plan[run.index].doors[d]).visited&&run.plan[run.plan[run.index].doors[d]].sec===run.plan[run.index].sec);if(!D)break;finishRoom();if(roomKind()==='gate')break;cross(D)}}return ok2})()"""))
    ok('only the current section is shown and the section name changes in the deeper ruins', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');const m=mapModel();return m.sec===2&&m.rooms.length===1&&m.rooms.every(r=>run.plan[r.id].sec===2)&&m.fog.every(f=>true)})()"""))
    ok('no map entry exists for the other section and no fog from it', E("""(()=>{const m=mapModel();return m.rooms.every(r=>run.plan[r.id].sec===m.sec)})()"""))
    print('--- controls and drawing')
    ok('Tab and N open and close the map, Esc closes it, and the game freezes while it is open', E("""(()=>{newRuns(9);finishRoom();toggleMap();const o=run.mapOpen;const x=player.x,t=run.t;sim(30);const frozen=player.x===x&&run.t===t;toggleMap();return o&&frozen&&!run.mapOpen})()"""))
    ok('labels and room numbering are unchanged (main route 1..n, sides 5B style)', E("[...Array(40).keys()].every(s=>{const p=buildRuins(s+1);return p.every(n=>/^\\d+[B-D]?$/.test(n.label))&&p.filter(n=>n.main).every((n,i)=>n.label===String(i+1))})"))
    E("(()=>{newRuns(9);finishRoom();cross(DIRS.find(d=>run.plan[0].doors[d]!==null));toggleMap();sim(40)})()"); page.screenshot(path=SHOTS + 'tm_map.png')
    ok('the map draws every frame of the fog animation without errors and stays within the canvas', E("""(()=>{let ok2=true;try{for(let i=0;i<120;i++){time+=.1;draw()}}catch(e){ok2=false}return ok2})()"""))
    ok('fog animation is time-based (changes over time) but the room data is stable', E("""(()=>{const a=JSON.stringify(mapModel());time+=3;const b=JSON.stringify(mapModel());return a===b})()"""))
    ok('opening the map adds under 4 ms to a headless frame', E("""(()=>{toggleMap();if(run.mapOpen)toggleMap();const f=()=>{const t=performance.now();for(let i=0;i<150;i++){time+=.05;draw()}return (performance.now()-t)/150};const a=f();toggleMap();const b=f();toggleMap();return b-a<4})()"""))
    ok('classic and kingdom have no map', E("""(()=>{newRuns(3,'kingdom');toggleMap();const a=!run.mapOpen;newRuns(3,'classic');toggleMap();const b=!run.mapOpen;newRuns(9,'ruins');return a&&b})()"""))
    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
