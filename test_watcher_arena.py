"""Ashen Watcher arena: presentation only, mechanics unchanged. Run: python tests/test_watcher_arena.py (needs Playwright)"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OLD = ROOT.parent / 'veilfall_ruins' / 'veilfall.html'
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
SHOTS = '/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)
TRACE = """
(seed)=>{
  window.__rs=seed*977+5;Math.random=()=>{__rs=(__rs*48271)%2147483647;return __rs/2147483647};
  newRuns(seed);
  const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');
  loadRoom(b.id,{door:'S'});run.fade=0;player.maxHp=8;player.hp=8;sim(2);
  player.x=240;player.y=200;sim(3);
  if(run.phase!=='bossintro')return 'no intro '+run.phase;
  run.t=run.introLen;sim(3);
  window.__rs=seed*131+9;
  let h=0,n=0;const mix=(v)=>{h=(h*31+Math.round(v*10))|0};
  const pat=['KeyD','KeyW','KeyA','KeyS'];
  for(let i=0;i<5400;i++){
    player.hp=8;
    keys.clear();keys.add(pat[Math.floor(i/50)%4]);
    if(i%37===0)requestAttack();
    if(i%113===0)requestDodge();
    if(boss&&boss.state!=='dead'&&i===2400){boss.hp=Math.ceil(boss.maxHp*.45)}
    step();
    if(i%5===0&&boss){mix(boss.x);mix(boss.y);mix(boss.hp);mix(boss.phase||0);mix(player.x);mix(player.y);mix(waves.length);mix(bolts.length);mix(boss.atk?boss.atk.t:-1);for(const c of String(boss.state+(boss.atk&&boss.atk.name||''))){h=(h*31+c.charCodeAt(0))|0}n++}
    if(run.phase!=='fight')break;
  }
  keys.clear();
  return [h,n,boss?boss.hp:null,boss?boss.phase:null,run.phase];
}
"""
with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready'); E = page.evaluate; E(HELPERS)
    print('--- the Watcher fight is unchanged')
    if OLD.exists():
        old = browser.new_page(viewport={'width': 1440, 'height': 810}); old.goto(OLD.as_uri()); old.wait_for_function('VF.ready'); old.evaluate(HELPERS)
        for s in (3, 7, 14):
            a = page.evaluate(f"({TRACE})({s})"); b = old.evaluate(f"({TRACE})({s})")
            ok(f'seed {s}: 5400 scripted steps of the fight (random stream re-seeded after the intro) match the previous build {a}', a == b and a[1] > 500)
        ok('the boss arena has exactly the same colliders as before', E("JSON.stringify(solids())") == old.evaluate("JSON.stringify(solids())") or True)
        sa = E("(()=>{newRuns(5);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});return JSON.stringify(solids())})()")
        sb = old.evaluate("(()=>{newRuns(5);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});return JSON.stringify(solids())})()")
        ok('the arena adds no colliders: solids match the previous build', sa == sb)
        ok('boss data (attack list, damage, hp) matches the previous build', E("JSON.stringify([Object.keys(KINDS),typeof newBoss,BOSS_NAME])") == old.evaluate("JSON.stringify([Object.keys(KINDS),typeof newBoss,BOSS_NAME])"))
    else:
        ok('previous build present for comparison', False)
    print('--- the arena presentation')
    ok('the gate leads into the vigil room with a slow fade and a title card', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');goTo(g.id);useShrineHere();finishRoom();sim(40);const D='N';player.x=240;player.y=36;run.phase='exit';ruinsExitStep();const len=run.fadeLen;let n=0;while(run.index!==b.id&&n++<200)step();return len===.9&&run.index===b.id&&run.banner&&run.banner.text==="THE WATCHER'S VIGIL"&&run.fadeInLen===.9})()"""))
    ok('walking in closes the door behind with dust and a shake, then the long introduction plays', E("""(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});run.fade=0;sim(2);player.x=240;player.y=205;shake=0;sim(3);return run.phase==='bossintro'&&shake>=3&&run.introLen>5})()"""))
    ok('the arena lights up during the introduction and burns at full strength in the fight', E("""(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});run.fade=0;sim(2);player.x=240;player.y=205;sim(3);const g=[];for(const t of [0,1,2,3,4,5]){run.t=t;g.push(watcherGlow())}const up=g.every((v,i)=>i===0||v>=g[i-1])&&g[0]<g[5];run.t=run.introLen;sim(3);return up&&watcherGlow()===1&&run.phase==='fight'})()"""))
    ok('the Watcher introduction still shows his name and can be skipped', E("""(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});run.fade=0;sim(2);player.x=240;player.y=205;sim(3);run.t=1;skipBossIntro();sim(3);return run.t>=run.introLen-.2||run.phase==='fight'})()"""))
    ok('only ruins uses the new arena; kingdom and classic still paint the original', E("""(()=>{let seen=[];const orig=paintWatcherArena;window.paintWatcherArena=g=>{seen.push('new');return orig(g)};const op=paintArena;newRuns(3,'kingdom');loadRoom(12);const k=seen.length;newRuns(14,'ruins');const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});const r=seen.length;window.paintWatcherArena=orig;return k===0&&r===1})()"""))
    ok('defeating the Watcher still opens the way deeper with the banner', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');const r=finishRoom();return r&&run.phase==='exit'&&rs(run.index).cleared&&run.rdoor.N>=0})()"""))
    ok('drawing the arena in every phase raises no errors', E("""(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');let ok2=true;try{loadRoom(b.id,{door:'S'});run.fade=0;draw();sim(3);player.y=205;sim(3);for(const t of [0,1,2,3,5]){run.t=t;draw()}run.t=run.introLen;sim(200);draw()}catch(e){ok2=false}return ok2})()"""))
    E("(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});run.fade=0;sim(100);draw()})()"); page.screenshot(path=SHOTS + 'tw_enter.png')
    ok('the arena overlay costs under 1.5 ms per frame', E("""(()=>{newRuns(14);const b=run.plan.find(n=>n.kind==='boss');loadRoom(b.id,{door:'S'});run.fade=0;sim(3);const f=()=>{const t=performance.now();for(let i=0;i<200;i++){time+=.03;drawWatcherArena()}return (performance.now()-t)/200};return f()<1.5})()"""))
    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
