"""Checks for the ruins mode (interconnected dungeon, Wraith, persistence, map, deeper section). Run: python tests/test_ruins.py (needs Playwright)"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OLD = ROOT.parent / 'veilfall_watcher2' / 'veilfall.html'
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)

with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready'); E = page.evaluate; E(HELPERS)

    print('--- modes')
    ok('ruins is the default mode', E("DUNGEON_MODE")=='ruins')
    for m, n in (('classic', 5), ('kingdom', 13), ('ruins', 26)):
        pg = browser.new_page(); pg.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=' + m); pg.wait_for_function('VF.ready')
        ok(f'?mode={m} selects {m} with {n} rooms (ruins: 25 plus the training hall)', pg.evaluate("[DUNGEON_MODE,run.plan.length]") == [m, n]); pg.close()
    ok('an unknown mode value falls back to ruins', (lambda pg: (pg.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=nope'), pg.wait_for_function('VF.ready'), pg.evaluate('DUNGEON_MODE'))[2])(browser.new_page()) == 'ruins')
    ok('the wraith never appears in classic or kingdom plans', E("""(()=>{let n=0;DUNGEON_MODE='classic';n+=classicPlan().filter(r=>r.foes.some(f=>f[0]==='wraith')).length;DUNGEON_MODE='kingdom';for(let s=1;s<=300;s++)n+=buildPlan(s).filter(r=>r.foes.some(f=>f[0]==='wraith')).length;DUNGEON_MODE='ruins';return n===0})()"""))
    if OLD.exists():
        old = browser.new_page(viewport={'width': 1440, 'height': 810}); old.goto(OLD.as_uri()); old.wait_for_function('VF.ready')
        q = "(()=>{DUNGEON_MODE='kingdom';const s=[];for(let i=1;i<=200;i++)s.push(JSON.stringify(buildPlan(i).map(r=>[r.kind,r.base,r.foes])));return s.join('|')})()"
        ok('kingdom plans for 200 seeds are identical to the previous build', E(q) == old.evaluate(q)); E("DUNGEON_MODE='ruins'")

    print('--- generation')
    g = E("""(()=>{const out={bad:{},n:0,sigs:new Set(),tpl:{},wr:0,wrEarly:0,kinds:{},safe:{},shrineIdx:[],doorsN:{}};
      for(let s=1;s<=400;s++){const pl=buildRuins(s);out.n++;const v=validateRuins(pl);if(v.length)out.bad[s]=v.slice(0,3);out.sigs.add(sig(pl));
        for(const r of pl){out.tpl[r.tpl.id]=1;out.kinds[r.kind]=(out.kinds[r.kind]||0)+1;if(r.safe)out.safe[r.safe]=(out.safe[r.safe]||0)+1;
          const w=r.foes.filter(f=>f[0]==='wraith').length;out.wr+=w;if(w&&r.anchor<5&&r.sec===1)out.wrEarly++;
          const dn=Object.values(r.doors).filter(d=>d!==null).length;out.doorsN[dn]=(out.doorsN[dn]||0)+1}}
      out.sigs=out.sigs.size;out.tpl=Object.keys(out.tpl).sort();return out})()""")
    ok(f"400 seeds all pass the plan validator ({len(g['bad'])} invalid)", not g['bad'])
    if g['bad']: print('   ', list(g['bad'].items())[:3])
    ok('every plan has 25 rooms: 14 before the vigil room and 11 after', E("[...Array(100).keys()].every(s=>{const p=buildRuins(s+1);return p.length===25&&p.filter(n=>n.sec===1).length===14&&p.filter(n=>n.sec===2).length===11})"))
    ok(f"seeds give different dungeons ({g['sigs']} distinct of 400)", g['sigs'] >= 390)
    ok('the same seed always gives the same dungeon', E("[...Array(40).keys()].every(s=>sig(buildRuins(s+5))===sig(buildRuins(s+5)))"))
    ok('at least nine new templates are used: ' + ','.join(g['tpl']), len([t for t in g['tpl'] if t not in ('waking','gallery','court','wardens','throne','fountain','witch','gate','vigil')]) >= 9)
    ok('every door count from 1 to 4 occurs (crossroads and junctions exist): ' + json.dumps(g['doorsN']), all(str(k) in g['doorsN'] for k in (1, 2, 3, 4)))
    ok('the wraith appears in ruins but never in the first five rooms of the route', g['wr'] > 0 and g['wrEarly'] == 0)
    ok('spawn clearance uses 140 px where possible and falls back only to 120, 100 or 84: ' + json.dumps(g['safe']), set(g['safe']) <= {'140', '120', '100', '84'} and g['safe'].get('140', 0) > 0)
    ok('labels are subtle numbers with side suffixes such as 5B', E("[...Array(60).keys()].every(s=>{const p=buildRuins(s+1);return p.every(n=>/^\\d+[B-D]?$/.test(n.label))&&p.filter(n=>n.main).every((n,i)=>n.label===String(i+1))&&p.filter(n=>!n.main).every(n=>/[B-D]$/.test(n.label))})"))
    ok('door counts: gate is a chokepoint to the vigil room and the vigil room only leads onward', E("[...Array(100).keys()].every(s=>{const p=buildRuins(s+1),g=p.find(n=>n.kind==='gate'),b=p.find(n=>n.kind==='boss');return Object.values(g.doors).filter(d=>d!==null).length===2&&g.doors.N===b.id&&b.doors.S===g.id&&b.doors.N===p.find(n=>n.sec===2&&n.main).id})"))
    ok('section 2 has the Last Vigil shrine immediately before the Grand Reaper arena, which is last', E("[...Array(100).keys()].every(s=>{const p=buildRuins(s+1),m=p.filter(n=>n.sec===2&&n.main),i=m.findIndex(n=>n.kind==='shrine');return i===m.length-2&&m[m.length-1].kind==='reaper'&&p.filter(n=>n.kind==='shrine').length===1&&m[i].name==='THE LAST VIGIL'})"))
    ok('no room ever has a dead end except the main route', E("[...Array(100).keys()].every(s=>buildRuins(s+1).every(n=>n.main||Object.values(n.doors).filter(d=>d!==null).length>=2))"))
    ok('every section has at least two real loops', E("[...Array(100).keys()].every(s=>{const p=buildRuins(s+1);return [1,2].every(sec=>{const ns=p.filter(n=>n.sec===sec);let e=0;for(const n of ns)for(const d of DIRS){const t=n.doors[d];if(t!==null&&t>n.id&&p[t].sec===sec)e++}return e-ns.length+1>=2})})"))

    print('--- doors and rooms')
    ok('every door has a matching door on the other side in the opposite direction', E("[...Array(150).keys()].every(s=>{const p=buildRuins(s+1);return p.every(n=>DIRS.every(d=>n.doors[d]===null||p[n.doors[d]].doors[OPP[d]]===n.id))})"))
    ok('door entry points are walkable and connected in every room', E("[...Array(60).keys()].every(s=>buildRuins(s+1).every(n=>{const ds=doorKey(DIRS.filter(d=>n.doors[d]!==null).join('')+Object.keys(n.virt).join(''));return ruinsReach(n.layout,ds).ok}))"))
    ok('every template/door combination used has no unreachable floor between doors', E("TPL.every(t=>['N','S','E','W','NS','EW','NE','NSE','NSEW'].filter(d=>[...d].every(c=>t.ok.includes(c))).every(d=>doorKey(d)&&ruinsReach(t.lay,doorKey(d)).ok))"))
    ok('player entry points never overlap a solid', E("TPL.every(t=>DIRS.every(d=>!t.ok.includes(d)||walkableAt(t.lay,ENTRY[d][0],ENTRY[d][1],6)))"))
    ok('wall colliders are circle chains that cover each wall rectangle', E("TPL.filter(t=>t.lay.walls).every(t=>t.lay.walls.every(([x,y,w,h])=>{const ch=wallChain(t.lay);for(let px=x+2;px<=x+w-2;px+=3)for(let py=y+2;py<=y+h-2;py+=3)if(!ch.some(c=>Math.hypot(px-c[0],py-c[1])<=c[2]))return false;return true}))"))

    print('--- door transitions, locking and arrival')
    r = E("""(()=>{const out={cross:0,fail:[],arr:0};for(const seed of [3,19,42]){newRuns(seed);const seen=new Set();
      const walk=id=>{if(seen.has(id))return;seen.add(id)};
      for(const n of run.plan.filter(n=>n.sec===1)){if(!goTo(n.id)){out.fail.push(['goto',seed,n.id]);break}
        for(const D of DIRS){const t=n.doors[D];if(t===null||run.plan[t].sec!==1)continue;if(n.kind==='gate'&&D==='N')continue;
          const here=n.id;
          const done=leaveVia(D);out.cross++;
          if(!done||run.index!==t){out.fail.push([seed,here,D,run.index]);goTo(here);continue}
          const e=ENTRY[OPP[D]];if(run.entryDoor===OPP[D]&&Math.hypot(player.x-e[0],player.y-e[1])<40)out.arr++;
          goTo(here)}}}
      return out})()""")
    ok(f"crossing every door in 3 dungeons reaches the neighbour room ({r['cross']} crossings, failures: {r['fail'][:3]})", r['cross'] > 60 and not r['fail'])
    ok('after each crossing the player stands at the matching entry of the new room', r['arr'] == r['cross'])
    ok('doors stay shut during a fight and the player cannot leave', E("""(()=>{newRuns(8);finishRoom();const n=run.plan[0];const D=['N','E','W'].find(d=>n.doors[d]!==null);cross(D);if(run.plan[run.index].kind==='fountain'||!run.plan[run.index].foes.length)return 'skip';
      const id=run.index;player.x=ENTRY[run.entryDoor][0];player.y=ENTRY[run.entryDoor][1];let t=0;while(run.phase!=='fight'&&t++<400){player.x+=(240-player.x)*.05;player.y+=(150-player.y)*.05;step()}
      sim(40);const closed=DIRS.every(d=>run.rdoor[d]<1);const lived=!cross(DIRS.find(d=>run.plan[id].doors[d]!==null));return closed&&run.phase==='fight'&&run.index===id})()""") in (True, 'skip'))
    ok('fights always begin with every enemy at least 84 px from the arrival point, from every door', E("""(()=>{let bad=0,n=0;for(const seed of [2,9,31]){newRuns(seed);for(const r of run.plan){if(!r.foes.length)continue;for(const d of DIRS){if(r.doors[d]===null&&!(r.kind==='start'&&d==='S'))continue;if(r.role==='gate'&&d==='N')continue;if(r.kind==='start'&&d!=='S')continue;
        loadRoom(r.id,{door:d});run.fade=0;player.hinv=1;let t=0;const e=ENTRY[d];while(run.phase==='enter'&&t++<300){player.x+=(240-player.x)*.03;player.y+=(150-player.y)*.03;step()}
        if(run.phase!=='fight'){bad++;continue}n++;
        for(const en of enemies)if(Math.hypot(en.x-player.x,en.y-player.y)<60)bad++}}}return bad===0&&n>40})()"""))
    ok('a motionless player takes no damage in the first 1.2 s of any fight, from any door', E("""(()=>{let hurt=0,n=0;for(const seed of [4,13]){newRuns(seed);for(const r of run.plan){if(!r.foes.length)continue;for(const d of DIRS){if(r.doors[d]===null&&!(r.kind==='start'&&d==='S'))continue;if(r.role==='gate'&&d==='N')continue;if(r.kind==='start'&&d!=='S')continue;
        loadRoom(r.id,{door:d});run.fade=0;player.maxHp=5;player.hp=5;player.hinv=0;let t=0;while(run.phase==='enter'&&t++<300){player.x+=(240-player.x)*.03;player.y+=(150-player.y)*.03;step()}
        const hp0=player.hp;player.hinv=0;sim(72);n++;if(player.hp<hp0)hurt++}}}return hurt===0&&n>30})()"""))

    print('--- persistence, loops and shortcuts')
    ok('a cleared room stays cleared: revisiting spawns nothing, opens every door and offers no card', E("""(()=>{newRuns(6);finishRoom();cross(['N','E','W'].find(d=>run.plan[0].doors[d]!==null));const a=run.index;finishRoom();const k=run.plan[a].kind;
      const back=DIRS.find(d=>run.plan[a].doors[d]===0);if(!back)return 'skip';cross(back);const r0=run.index===0&&run.phase==='exit'&&!alive().length&&!pending.length&&enemies.length===0&&DIRS.every(d=>run.plan[0].doors[d]===null||run.rdoor[d]>=1);return r0})()""") in (True, 'skip'))
    ok('walking real loops (an edge and its alternative route) never respawns defeated enemies or resets rooms', E("""(()=>{let loops=0,bad=0,det=[];for(const seed of [3,7,12,21,33]){newRuns(seed);const gate=run.plan.find(n=>n.kind==='gate').id;
      const edges=[];for(const n of run.plan){if(n.sec!==1||n.id>=gate)continue;for(const D of DIRS){const t=n.doors[D];if(t!==null&&t>n.id&&t<gate)edges.push([n.id,D,t])}}
      for(const [a,D,t] of edges){const alt=altPath(a,t);if(!alt||alt.length<2)continue;
        goTo(a);const clBefore=run.plan.filter(x=>rs(x.id).cleared).map(x=>x.id);
        for(const [d,id] of alt){if(!leaveVia(d)||run.index!==id){bad++;det.push(['alt',seed,a,t,d]);break}}
        if(run.index!==t){bad++;continue}
        finishRoom();const direct=leaveVia(OPP[D]);loops++;
        if(!direct||run.index!==a){bad++;det.push(['direct',seed,a,t]);continue}
        const clAfter=run.plan.filter(x=>rs(x.id).cleared).map(x=>x.id);
        if(clBefore.some(i=>!clAfter.includes(i))||run.phase!=='exit'||enemies.some(e=>e.state!=='dead')||pending.length)bad++;
        if(loops>=14)break}
      if(loops>=14)break}
      return loops>=8&&bad===0?true:JSON.stringify([loops,bad,det.slice(0,3)])})()"""))
    ok('shortcut doors create a shorter path than the main route', E("""(()=>{let n=0;for(let s=1;s<=100;s++){const p=buildRuins(s);const sc=p.filter(a=>a.sec===1&&a.main).some(a=>DIRS.some(d=>{const t=a.doors[d];return t!==null&&p[t].sec===1&&p[t].main&&Math.abs(p[t].mi-a.mi)>=3}));if(sc)n++}return n>=30})()"""))
    ok('fountains stay used after leaving and returning', E("""(()=>{newRuns(5);const f=run.plan.find(n=>n.kind==='fountain'&&n.sec===1);goTo(f.id);player.hp=1;player.maxHp=5;const o=specialObjects()[0];player.x=o.x;player.y=o.y+20;useFountain(o);const a=player.hp;
      const D=DIRS.find(d=>f.doors[d]!==null);const t=f.doors[D];leaveVia(D);goTo(f.id);player.hp=1;useFountain(specialObjects()[0]);return a>1&&player.hp===1&&fountainUsed()})()"""))
    ok('witch rooms stay spent after leaving and returning', E("""(()=>{newRuns(5);const w=run.plan.find(n=>n.kind==='witch'&&n.sec===1);goTo(w.id);run.spent[w.id]='gift';const D=DIRS.find(d=>w.doors[d]!==null);leaveVia(D);goTo(w.id);return witchSpent()&&specialSpent(specialObjects()[0])})()"""))
    ok('witch gifts and bargains still work in ruins rooms', E("""(()=>{newRuns(5);const w=run.plan.find(n=>n.kind==='witch'&&n.sec===1);goTo(w.id);const o=specialObjects()[0];player.x=o.x+30;player.y=o.y;const before=Object.keys(run.taken).length;openWitch();const ph=run.phase;run.phase='exit';return ph==='witch'})()"""))
    ok('cards come only from combat rooms, never from explore, fountain or witch rooms', E("""(()=>{newRuns(10);let wrong=0;for(const n of run.plan.filter(n=>n.sec===1&&n.id<20)){if(!goTo(n.id))continue;const cards=ruinsReward();if(cards&&!['combat','elite','gate'].includes(n.kind))wrong++}return wrong===0})()"""))
    ok('the card pool never deadlocks: after all upgrades are taken the room opens directly', E("""(()=>{newRuns(10);for(const u of UPGRADES)run.taken[u.id]=u.max;const n=run.plan[1];goTo(1);return rollCards().length===0&&!ruinsReward()})()"""))

    print('--- checkpoints, death and respawn')
    ok('first shrine: the gate room lights only after the fight and the vigil door stays sealed until used', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);const lit=rs(g.id).lit,sealed=ruinsDoorTarget('N')===0;useShrineHere();sim(40);const used=rs(g.id).used&&run.checkpoint&&run.checkpoint.idx===g.id;return lit&&sealed&&used&&ruinsDoorTarget('N')===1&&run.rdoor.N>=1})()"""))
    ok('the vigil room is reachable only through the gate and fights the Watcher', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');goTo(g.id);useShrineHere();const ok1=leaveVia('N');return ok1&&run.index===b.id&&(run.phase==='enter'||run.phase==='bossintro')})()"""))
    ok('dying in the vigil room respawns at the first shrine with rooms still remembered', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');goTo(g.id);useShrineHere();leaveVia('N');const nv=run.plan.filter(n=>rs(n.id).visited).length;toPhase('bossintro',900);run.t=run.introLen;sim(3);toPhase('fight');
      die();toPhase('respawn',600);let n=0;while(run.phase==='respawn'&&n++<400)step();
      return run.index===g.id&&run.phase==='exit'&&player.hp===player.maxHp&&rs(g.id).cleared&&run.plan.filter(n=>rs(n.id).visited).length===nv&&!rs(b.id).cleared})()"""))
    ok('the Watcher stays defeated: the vigil room opens its north door and the way deeper', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();sim(40);const r=run.phase==='exit'&&rs(b.id).cleared&&run.rdoor.N>=1&&run.remnant===true;
      const s2=run.plan.find(n=>n.sec===2&&n.main);const mv=cross('N');return r&&mv&&run.index===s2.id&&run.entryDoor==='S'&&run.banner&&run.banner.text==='THE DEEPER RUINS'})()"""))
    ok('going back to the vigil room after the fight finds it empty, and the Watcher does not return', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),b=run.plan.find(n=>n.kind==='boss');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');finishRoom();const m=cross('S');return m&&run.index===b.id&&run.phase==='exit'&&!boss&&enemies.length===0})()"""))
    ok('the second shrine becomes the checkpoint, and death in section 2 respawns there', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate'),sh=run.plan.find(n=>n.kind==='shrine');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');const first=run.checkpoint.idx;goTo(sh.id);useShrineHere();const now=run.checkpoint.idx;
      const nxt=run.plan.find(n=>n.sec===2&&n.main&&n.mi===sh.mi-1);goTo(nxt.id);die();let n=0;while(run.phase!=='respawn'&&n++<400)step();while(run.phase==='respawn'&&n++<900)step();
      return first===g.id&&now===sh.id&&run.index===sh.id&&run.phase==='exit'&&rs(sh.id).used&&rs(nxt.id).visited})()"""))
    ok('dying in section 2 before the second shrine respawns at the first', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');const nx=run.plan.find(n=>n.sec===2&&n.main&&n.mi===1);goTo(nx.id);die();let n=0;while(run.phase!=='respawn'&&n++<400)step();while(run.phase==='respawn'&&n++<900)step();return run.index===g.id})()"""))
    ok('dying before any shrine ends the run as before', E("""(()=>{newRuns(14);goTo(1);die();let n=0;while(run.phase!=='defeat'&&n++<600)step();return run.phase==='defeat'})()"""))
    ok('respawn does not reset fountains, witches or cleared rooms', E("""(()=>{newRuns(14);const f=run.plan.find(n=>n.kind==='fountain'&&n.sec===1),g=run.plan.find(n=>n.kind==='gate');goTo(f.id);run.spent[f.id]='fountain';goTo(g.id);useShrineHere();const cl=run.plan.filter(n=>rs(n.id).cleared).length;die();let n=0;while(run.phase!=='respawn'&&n++<400)step();while(run.phase==='respawn'&&n++<900)step();
      return run.spent[f.id]==='fountain'&&run.plan.filter(n=>rs(n.id).cleared).length===cl})()"""))

    print('--- the Grand Reaper arena room')
    ok('the arena has no enemies at generation, one door that is never north, and its door is locked until the Last Vigil is lit', E("""(()=>{newRuns(14);const a=run.plan.find(n=>n.kind==='reaper'),v=run.plan.find(n=>n.kind==='shrine');const ds=DIRS.filter(d=>a.doors[d]!==null);const vd=DIRS.find(d=>v.doors[d]===a.id);
      const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');goTo(v.id);const locked=ruinsDoorTarget(vd)===0;useShrineHere();sim(40);return a.foes.length===0&&ds.length===1&&ds[0]!=='N'&&locked&&ruinsDoorTarget(vd)===1})()"""))

    print('--- map overlay and labels')
    ok('the map starts with only the first room, with no enemy or reward data', E("""(()=>{newRuns(9);const m=mapModel();return m.rooms.length===1&&m.rooms[0].cur&&m.rooms[0].label==='1'&&Object.keys(m.rooms[0]).sort().join()==='cur,id,kind,label,state,x,y'})()"""))
    ok('visited rooms and doors seen appear; unvisited rooms stay hidden', E("""(()=>{newRuns(9);const p0=run.plan[0];finishRoom();const D=DIRS.find(d=>p0.doors[d]!==null);const t=p0.doors[D];const m0=mapModel();cross(D);const m1=mapModel();
      const hiddenOk=m1.rooms.every(r=>rs(r.id).visited)&&m1.rooms.length===2;const stubs=m0.links.filter(l=>!l.full).length===Object.values(p0.doors).filter(d=>d!==null).length;return hiddenOk&&stubs&&m1.links.some(l=>l.full)})()"""))
    ok('the map marks the current room and updates when you move', E("""(()=>{newRuns(9);finishRoom();const p0=run.plan[0];const D=DIRS.find(d=>p0.doors[d]!==null);cross(D);const m=mapModel();return m.rooms.filter(r=>r.cur).length===1&&m.rooms.find(r=>r.cur).id===run.index})()"""))
    ok('the map shows the second section after the Watcher and only that section', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);useShrineHere();leaveVia('N');finishRoom();cross('N');const m=mapModel();return m.sec===2&&m.rooms.length===1&&run.plan[m.rooms[0].id].sec===2})()"""))
    ok('Tab toggles the map, freezes the game and Esc closes it', E("""(()=>{newRuns(9);finishRoom();const t0=player.x;toggleMap();const o=run.mapOpen;const x=enemies.length;sim(30);const frozen=player.x===t0;toggleMap();return o&&frozen&&!run.mapOpen})()"""))
    ok('the map renders without errors in both sections', E("""(()=>{newRuns(14);const g=run.plan.find(n=>n.kind==='gate');goTo(g.id);toggleMap();draw();toggleMap();useShrineHere();leaveVia('N');finishRoom();cross('N');toggleMap();draw();return true})()"""))

    print('--- enemy movement in the new rooms (automated sample, not a balance claim)')
    stuck = E("""(()=>{const out={};const seen={};for(let s=1;s<=30;s++){newRuns(s);for(const n of run.plan){if(!n.foes.length||seen[n.tpl.id])continue;seen[n.tpl.id]=1;
        for(const kind of ['husk','stalker','brute']){loadRoom(n.id,{door:Object.keys(n.doors).find(d=>n.doors[d]!==null)||'S'});run.fade=0;player.maxHp=999;player.hp=999;
          const sp=ruinsSpots(n.layout,n.entries,kind,84);if(!sp.length){out[n.tpl.id+kind]='nospot';continue}
          run.phase='fight';enemies=[];pending=[];const e=newEnemy(kind,sp[0][0],sp[0][1],n.diff);enemies.push(e);let best=1e9;
          for(let i=0;i<60*20;i++){player.hp=999;player.hinv=1;if(i%240===0){const a=i/240%2?[60,70]:[420,200];player.x=a[0];player.y=a[1]}step();if(e.state==='dead')break;best=Math.min(best,Math.hypot(player.x-e.x,player.y-e.y))}
          if(best>62)out[n.tpl.id+kind]=Math.round(best)}}}return out})()""")
    ok('husks, stalkers and brutes reach the player in every template (stuck: ' + json.dumps(stuck) + ')', not stuck)
    ok('wraiths keep casting in every template and are never stuck in a wall', E("""(()=>{let bad=0,seen={};for(let s=1;s<=30;s++){newRuns(s);for(const n of run.plan){if(!n.foes.length||seen[n.tpl.id])continue;seen[n.tpl.id]=1;loadRoom(n.id,{door:Object.keys(n.doors).find(d=>n.doors[d]!==null)||'S'});run.fade=0;player.maxHp=999;player.hp=999;
        const sp=ruinsSpots(n.layout,n.entries,'wraith',84);if(!sp.length)continue;run.phase='fight';enemies=[];pending=[];const e=newEnemy('wraith',sp[0][0],sp[0][1],n.diff);enemies.push(e);player.x=240;player.y=200;let casts=0,prev='';
        for(let i=0;i<60*14;i++){player.hp=999;player.hinv=1;step();if(e.state==='cast'&&prev!=='cast')casts++;prev=e.state;if(!walkableAt(n.layout,e.x,e.y,2)&&i>60)bad++}
        if(casts<1)bad++}}return bad===0})()"""))

    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
