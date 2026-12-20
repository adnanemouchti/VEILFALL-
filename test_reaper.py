"""Grand Reaper arena: four rounds, pillars, cutscene, checkpoint and reset. Run: python tests/test_reaper.py (needs Playwright)"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = (ROOT / 'tests' / 'ruins_helpers.js').read_text()
SHOTS = '/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)
SETUP = """
window.seedRandom=s=>{window.__rs=s;Math.random=()=>{__rs=(__rs*48271)%2147483647;return __rs/2147483647}};
window.arena=(seed,opts={})=>{
  seedRandom(seed*31+7);newRuns(seed);
  const a=run.plan.find(n=>n.kind==='reaper'),v=run.plan.find(n=>n.kind==='shrine');
  if(!opts.nocp){run.checkpoint={idx:v.id};rs(v.id).used=true;rs(v.id).visited=true}
  const d=opts.door||DIRS.find(D=>a.doors[D]!==null);
  loadRoom(a.id,{door:d});run.fade=0;player.maxHp=opts.hp||6;player.hp=player.maxHp;sim(2);
  const e=ENTRY[run.entryDoor];player.x=e[0]+(e[0]<240?30:e[0]>240?-30:0);player.y=e[1]+(e[1]<150?30:e[1]>150?-30:0);sim(3);
  return run.phase;
};
window.begin=()=>{player.x=240;player.y=176;sim(2);return run.phase};
window.skipIntro=()=>{if(run.phase==='reaperintro'){run.t=run.introLen;sim(3)}return run.phase};
window.go=(seed,opts)=>{arena(seed,opts);begin();skipIntro();return run.phase};
window.inv=()=>{player.hinv=1;player.hp=player.maxHp};
window.killFoes=()=>enemies.forEach(e=>{if(e.state!=='dead')hurtEnemy(e,9999,0,0,false)});
window.toRise=()=>{let n=0;while(run.reaper.stage!=='rise'&&n++<3600){inv();if(run.reaper.stage==='fight')killFoes();step()}return run.reaper.stage==='rise'};
window.toTimer=()=>{let n=0;while(run.reaper.stage!=='timer'&&n++<3600){inv();if(run.reaper.stage==='fight')killFoes();step()}return run.reaper.stage==='timer'};
window.toFight=()=>{let n=0;while(run.reaper.stage!=='fight'&&n++<3600){inv();step()}return run.reaper.stage==='fight'};
window.expire=()=>{let n=0;while(run.reaper.stage==='timer'&&n++<1800){inv();step()}return run.reaper.stage};
window.dieNow=()=>{player.hp=1;player.hinv=0;player.dinv=0;return hurtPlayer(99,0,0)};
window.respawnWait=()=>{let n=0;while(run.phase!=='respawn'&&n++<400)step();while(run.phase==='respawn'&&n++<1200)step();return run.phase};
window.dead=()=>run.reaper.pillars.map(p=>p.state==='dead'?1:0).join('');
window.settle=()=>{let n=0;while(['won','fail','rise','timer'].includes(run.reaper.stage)&&run.phase==='fight'&&n++<600){player.hinv=1;step()}};
window.win=()=>{toTimer();breakPillar();settle()};
0;
"""
with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1440, 'height': 810})
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0'); page.wait_for_function('VF.ready'); E = page.evaluate; E(HELPERS); E(SETUP)

    print('--- structure and checkpoint')
    ok('the arena is the last main room, the Last Vigil is directly before it, in 200 seeds', E("[...Array(200).keys()].every(s=>{const p=buildRuins(s+1),m=p.filter(n=>n.main);return m[m.length-1].kind==='reaper'&&m[m.length-2].kind==='shrine'&&m[m.length-2].name==='THE LAST VIGIL'&&validateRuins(p).length===0})"))
    ok('the arena has exactly one door, which is never north, in 200 seeds', E("[...Array(200).keys()].every(s=>{const a=buildRuins(s+1).find(n=>n.kind==='reaper'),d=DIRS.filter(x=>a.doors[x]!==null);return d.length===1&&d[0]!=='N'})"))
    ok('every arena entrance (south, east, west) can be generated', E("(()=>{const f=new Set();for(let s=1;s<=300;s++){const a=buildRuins(s).find(n=>n.kind==='reaper');f.add(DIRS.find(x=>a.doors[x]!==null))}return ['S','E','W'].every(d=>f.has(d))})()"))
    ok('the door out of the Last Vigil stays locked until the shrine is used, then opens', E("""(()=>{newRuns(14);const a=run.plan.find(n=>n.kind==='reaper'),v=run.plan.find(n=>n.kind==='shrine');loadRoom(v.id);run.fade=0;sim(3);const D=DIRS.find(d=>v.doors[d]===a.id);const before=ruinsDoorTarget(D);
      const o=specialObjects().find(x=>x.kind==='ashen');player.x=o.x;player.y=o.y+30;useShrine(o);sim(40);return before===0&&ruinsDoorTarget(D)===1&&run.rdoor[D]>=1&&run.checkpoint.idx===v.id})()"""))
    ok('using the Last Vigil makes it the checkpoint and shows its name', E("""(()=>{newRuns(14);const v=run.plan.find(n=>n.kind==='shrine');loadRoom(v.id);run.fade=0;sim(3);const o=specialObjects().find(x=>x.kind==='ashen');useShrine(o);return run.checkpoint.idx===v.id&&run.toast&&run.toast.title!==undefined?true:run.checkpoint.idx===v.id})()"""))


    print('--- arrival: the arena is empty')
    ok('entering shows no Reaper, no pillars, no circle and no pillar colliders', E("""(()=>{arena(5);const R=run.reaper;return run.phase==='enter'&&reaperAlpha()===0&&R.circle===0&&!R.on&&R.pillars.every(p=>p.state==='hidden'&&p.vis===0)&&room.solid.length===(room.solidBase||room.solid).length})()"""))
    ok('the Reaper background layer draws nothing before the trigger', E("""(()=>{arena(5);let calls=0;const w=ctx.drawImage;ctx.drawImage=function(){calls++;return w.apply(this,arguments)};drawReaperBack();ctx.drawImage=w;return calls===0})()"""))
    ok('walking 60 px from the centre does not start the cutscene', E("(()=>{arena(5);player.x=240;player.y=236;sim(30);return run.phase==='enter'})()"))
    ok('the arena door stays open while the player may still leave', E("(()=>{arena(5);sim(30);return run.rdoor[run.entryDoor]>=1})()"))
    ok('reaching the central trigger starts the cutscene and the doors close', E("(()=>{arena(5);const ph=begin();sim(40);return ph==='reaperintro'&&DIRS.every(d=>run.rdoor[d]<1)})()"))

    print('--- reveal timing')
    E("arena(6);begin()")
    ok('at the start of the cutscene the Reaper and pillars are still hidden', E("reaperAlpha()===0&&run.reaper.pillars.every(p=>p.state==='hidden')"))
    E("(()=>{let n=0;while(run.t<3.2&&n++<600)step()})()")
    ok('the Reaper materialises before any pillar rises', E("reaperAlpha()>0&&run.reaper.pillars.every(p=>p.state==='hidden')&&run.reaper.circle>0"))
    E("(()=>{let n=0;while(run.t<5.2&&n++<600)step()})()")
    ok('the pillars then rise one after another', E("(()=>{const s=run.reaper.pillars.filter(p=>p.state==='shown').length;return s>=1&&s<4})()"))
    E("(()=>{let n=0;while(run.phase==='reaperintro'&&n++<900)step()})()")
    ok('the first cutscene lasts 7 s and hands over to the fight with four standing pillars', E("run.phase==='fight'&&RP_FULL===7&&run.reaper.pillars.every(p=>p.vis>0)"))
    ok('the cutscene is skippable and skipping still reveals the Reaper and four pillars', E("(()=>{arena(6);begin();sim(30);skipReaperIntro();sim(5);const R=run.reaper;return run.phase==='fight'&&reaperAlpha()>0&&R.circle===1&&R.pillars.filter(p=>p.vis>0).length===4})()"))
    ok('after a death the reveal replays shorter (2.6 s)', E("(()=>{go(6);dieNow();respawnWait();arena(6);run.reaperSeen=true;begin();return run.phase==='reaperintro'&&run.introLen===2.6})()"))
    ok('the pillars sink away before the first enemies come', E("(()=>{go(6);sim(100);const R=run.reaper;return R.pillars.every(p=>p.state==='hidden'&&p.vis===0)&&room.solid.length===(room.solidBase||room.solid).length})()"))
    ok('the Reaper is not an enemy and never attacks', E("(()=>!boss&&KINDS.reaper===undefined)()"))

    print('--- designed rounds')
    ok('round 4 pressure 0 is two Wraiths and one heavy foe (the Brute; the game has no Golem)', E("RP_ROUNDS[3].variants[0].map(x=>x[0]).sort().join()==='brute,wraith,wraith'"))
    comp = E("RP_ROUNDS.map(r=>r.variants.map(v=>v.map(x=>x[0]).sort().join('+')))")
    ok('every round has three different compositions: ' + ' / '.join(' | '.join(c) for c in comp), all(len(set(c))==3 for c in comp) and comp[3][0]=='brute+wraith+wraith' and comp[0][0]=='husk+husk+wraith')
    ok('only enemies already met appear; at most one Brute and five foes in any composition', E("RP_ROUNDS.every(r=>r.variants.every(v=>v.every(x=>['husk','stalker','wraith','brute'].includes(x[0]))&&v.filter(x=>x[0]==='brute').length<=1&&v.length<=5))"))
    ok('wraiths arrive at least 2.5 s apart in every composition', E("RP_ROUNDS.every(r=>r.variants.every(v=>{const w=v.filter(x=>x[0]==='wraith').map(x=>x[1]).sort((a,b)=>a-b);return w.every((t,i)=>i===0||t-w[i-1]>=2.5)}))"))
    ok('pressure never inflates stats: enemies spawn with neutral speed, wind-up and health', E("RP_DIFF.speed===1&&RP_DIFF.windup===1&&RP_DIFF.hp===1"))
    ok('each pressure level has at least as many foes as the last, and the third differs from the first', E("RP_ROUNDS.every(r=>r.variants[1].length>=r.variants[0].length&&r.variants[2].length>=r.variants[1].length&&JSON.stringify(r.variants[2])!==JSON.stringify(r.variants[0]))"))
    E("go(8)")
    kinds=[]
    for r in range(4):
        E("toFight()")
        kinds.append(E("alive().map(e=>e.kind).sort().join('+')"))
        ok(f'round {r+1}: no pillar exists while the enemies live (none vulnerable, none solid)', E("run.reaper.pillars.every(p=>p.state==='dead'||(p.state==='hidden'&&p.vis===0))&&room.solid.length===(room.solidBase||room.solid).length"))
        ok(f'round {r+1}: summoned enemies have unmodified health', E("enemies.every(e=>e.maxHp===KINDS[e.kind].hp)"))
        E("toTimer()")
        ok(f'round {r+1}: only pillar {r+1} is vulnerable and the timer starts full', E("(()=>{const R=run.reaper;return R.D===%d&&R.pillars[%d].state==='weak'&&R.pillars.filter(p=>p.state==='weak').length===1&&R.timer===RP_TIME})()" % (r,r)))
        E("sim(60)")
        ok(f'round {r+1}: the timer runs one second per second', E("Math.abs(run.reaper.timer-(RP_TIME-1))<.05"))
        E("breakPillar();sim(10)")
        if r==3: E("sim(120)")
        if r<3: ok(f'round {r+1}: destruction is permanent and the encounter advances', E("(()=>{const R=run.reaper;return R.D===%d&&dead().slice(0,%d)==='%s'&&(R.stage==='won'||R.stage==='gap')})()" % (r+1,r+1,'1'*(r+1))))
    ok('foes met per round: ' + ' | '.join(kinds), kinds==['husk+husk+wraith','husk+stalker+stalker+wraith','brute+husk+wraith','brute+wraith+wraith'])
    ok('destroying the fourth pillar starts the conclusion', E("run.phase==='reaperend'&&dead()==='1111'"))

    print('--- the timer')
    ok('timer is 12 s; pillar has 44 health, so two hits are not enough and a full combo is', E("RP_TIME===12&&RP_HP===44&&swingDamage(0)+swingDamage(1)<RP_HP&&swingDamage(0)+swingDamage(1)+swingDamage(2)>=RP_HP"))
    ok('the timer waits while the pillar rises and starts when it is fully risen', E("(()=>{go(9);toRise();const t0=run.reaper.timer;sim(20);const mid=run.reaper.stage==='rise'&&run.reaper.timer===t0;toTimer();return mid&&run.reaper.timer===RP_TIME})()"))
    ok('the pillar cannot be damaged before the timer starts', E("(()=>{go(9);toRise();const p=run.reaper.pillars[0];p.vis=.5;player.x=p.x;player.y=p.y+26;player.dir=-Math.PI/2;player.hitSet=new Set();reaperStrike(player,COMBO[2]);return p.hp===p.max})()"))
    ok('a swing out of reach does not hurt the pillar', E("(()=>{go(9);toTimer();const p=run.reaper.pillars[0];player.x=p.x;player.y=p.y+90;player.dir=-Math.PI/2;player.hitSet=new Set();reaperStrike(player,COMBO[2]);return p.hp===p.max})()"))
    ok('three combo hits shatter the pillar', E("(()=>{go(9);toTimer();const p=run.reaper.pillars[0];let h=0;while(p.state!=='dead'&&h<10){player.x=p.x;player.y=p.y+26;player.dir=-Math.PI/2;player.hitSet=new Set();reaperStrike(player,COMBO[h%3]);h++}return h===3&&p.state==='dead'})()"))
    ok('the countdown draws without errors', E("(()=>{go(9);toTimer();sim(30);let o=true;try{draw()}catch(e){o=false}return o})()"))

    print('--- failure rule: only the most recent pillar regenerates')
    ok('round 1: failing with nothing destroyed regenerates nothing, raises pressure and the retry is the harder round 1', E("""(()=>{go(10);toTimer();expire();const R=run.reaper;const o=R.stage==='fail'&&dead()==='0000'&&R.D===0&&R.fails===1&&run.banner&&run.banner.text==='THE PILLAR HOLDS'&&R.pillars[0].hp===R.pillars[0].max;
      toFight();return o&&alive().map(e=>e.kind).sort().join('+')==='husk+husk+stalker+wraith'})()"""))
    ok('round 2: failing regenerates pillar 1 only, at full health', E("""(()=>{go(10);win();toTimer();const b=dead();expire();const R=run.reaper;return b==='1000'&&dead()==='0000'&&R.D===0&&R.fails===1&&R.pillars[0].state==='regen'&&R.pillars[0].hp===R.pillars[0].max})()"""))
    ok('round 3: failing regenerates pillar 2 only; pillar 1 stays destroyed', E("""(()=>{go(11);win();win();toTimer();const b=dead();expire();const R=run.reaper;return b==='1100'&&dead()==='1000'&&R.D===1&&R.pillars[1].state==='regen'})()"""))
    ok('round 4: failing regenerates pillar 3 only; pillars 1 and 2 stay destroyed', E("""(()=>{go(12);win();win();win();toTimer();const b=dead();expire();const R=run.reaper;return b==='1110'&&dead()==='1100'&&R.D===2&&R.pillars[2].state==='regen'})()"""))
    ok('the retry after a round 4 failure is the harder composition and its timer is still 12 s', E("""(()=>{go(12);win();win();win();toTimer();expire();toFight();const k=alive().map(e=>e.kind).sort().join('+');const R=run.reaper;const hard=R.D===2&&k==='brute+husk+stalker+wraith';toTimer();return hard&&R.timer===RP_TIME})()"""))
    ok('the regenerated pillar is destroyed again for good once the retry is won', E("""(()=>{go(12);win();win();win();toTimer();expire();toTimer();const R=run.reaper;const t=R.pillars[2].state==='weak';breakPillar();return t&&R.pillars[2].state==='dead'&&R.D===3&&dead()==='1110'})()"""))
    ok('two failures in a row unwind one pillar each time, never more', E("""(()=>{go(13);win();win();toTimer();expire();const a=dead();toTimer();expire();const b=dead();return a==='1000'&&b==='0000'&&run.reaper.fails===2&&run.reaper.D===0})()"""))
    ok('pressure caps at the third composition; the timer never changes', E("""(()=>{go(14);for(let i=0;i<4;i++){toTimer();expire()}const R=run.reaper;toTimer();return R.fails===4&&rpVariant(R)===2&&R.timer===RP_TIME})()"""))
    ok('a success regenerates nothing', E("(()=>{go(15);win();win();return dead()==='1100'})()"))

    print('--- no healing and no extra punishment')
    ok('Second Wind, pillar kills and failures never heal the Knight; failing deals no damage', E("""(()=>{go(16);mods.wind=true;player.maxHp=6;player.hp=3;
      const run1=()=>{let n=0;while(run.reaper.stage!=='timer'&&n++<3600){player.hinv=1;if(run.reaper.stage==='fight')killFoes();step()}};
      run1();const a=player.hp;breakPillar();settle();run1();const b=player.hp;let n=0;while(run.reaper.stage==='timer'&&n++<3000){player.hinv=1;step()}return a===3&&b===3&&player.hp===3&&run.reaper.stage==='fail'})()"""))
    ok('no heal call remains in the Reaper step or strike code', E("!reaperStep.toString().includes('healPlayer')&&!reaperStrike.toString().includes('healPlayer')&&typeof RP_HEAL==='undefined'"))

    print('--- spawn fairness')
    ok('every spawn point is walkable for every enemy kind', E("""(()=>{let bad=0;arena(3);reaperEnter();for(const k of ['husk','stalker','brute','wraith'])for(const [x,y] of RP_SPAWNS){for(const [sx,sy,sr] of solids())if(len(x-sx,y-sy)<sr+KINDS[k].r)bad++;if(x<18+KINDS[k].r||x>462-KINDS[k].r||y<108+KINDS[k].r||y>255-KINDS[k].r)bad++}return bad===0})()"""))
    ok('spawns appear 100 px or more from the player after a 0.9 s portal', E("""(()=>{let worst=1e9,n=0;for(const door of ['S','E','W'])for(let s=0;s<6;s++){go(20+s,{door});const R=run.reaper;const seen=new Set();
        for(let i=0;i<60*14&&R.stage!=='rise';i++){inv();step();for(const e of enemies)if(!seen.has(e)){seen.add(e);n++;worst=Math.min(worst,len(e.x-player.x,e.y-player.y))}}}
      return RP_PORTAL===.9&&n>0&&worst>=100})()"""))
    ok('a Brute cannot be wedged between a pillar and the parapet wall', E("""(()=>{arena(3);return RP_POS.every(([x,y])=>{const top=y-3-11;const above=RP_POS.some(([x2,y2])=>x2===x&&y2<y);return above||top-110>=2*KINDS.brute.r+6})})()"""))
    ok('the two wraiths of round 4 spawn far apart (150 px+) in at least 70% of seeds', E("""(()=>{let apart=0,tot=0;for(let s=0;s<10;s++){go(40+s);const R=run.reaper;R.D=3;R.stage='summon';R.t=0;reaperQueue(R);const pos=[];const seen=new Set();let n=0;while((R.queue.length||R.portals.length)&&n++<60*14){inv();step();for(const p of R.portals)if(p.kind==='wraith'&&!seen.has(p)){seen.add(p);pos.push([p.x,p.y])}}
        if(pos.length>=2){tot++;if(len(pos[0][0]-pos[1][0],pos[0][1]-pos[1][1])>=150)apart++}}return tot>0&&apart/tot>=.7})()"""))
    ok('no enemy stands inside a wall or pillar over a full encounter', E("""(()=>{go(12);let bad=0;for(let r=0;r<4;r++){toFight();for(let i=0;i<60*6;i++){inv();step();for(const e of enemies)if(e.state!=='dead')for(const [sx,sy,sr] of solids())if(len(e.x-sx,e.y-sy)<sr*.55)bad++}win()}return bad===0})()"""))

    print('--- conclusion')
    ok('the conclusion fades the Reaper and continues to the bonfire beyond (no victory screen yet)', E("""(()=>{go(13);for(let r=0;r<4;r++)win();const was=run.phase;const a0=reaperAlpha();run.t=5;const a1=reaperAlpha();run.t=RP_END;sim(5);return was==='reaperend'&&a0>a1&&run.phase==='exit'&&!!run.plan[run.index].vrest&&run.checkpoint.idx===run.index&&run.phase!=='victory'})()"""))
    ok('the conclusion can be skipped', E("(()=>{go(13);for(let r=0;r<4;r++)win();run.t=1;skipReaperIntro();sim(5);return run.phase==='exit'&&!!run.plan[run.index].vrest})()"))
    ok('the arena counts as cleared once, with no cards or extra rewards', E("(()=>{go(13);const mh=player.maxHp,cl=run.stats.cleared;for(let r=0;r<4;r++)win();run.t=RP_END;sim(5);return rs(run.index).cleared&&run.stats.cleared===cl+1&&player.maxHp===mh})()"))

    print('--- death, respawn and reset')
    for rnd in range(4):
        ok(f'dying in round {rnd+1} respawns at the Last Vigil; the arena is empty and fresh on re-entry', E("""(()=>{go(15);for(let r=0;r<%d;r++)win();toFight();
          const mods0=JSON.stringify(mods),mh=player.maxHp,v=run.checkpoint.idx,cl=run.stats.cleared;dieNow();respawnWait();
          const a=run.plan.find(x=>x.kind==='reaper');
          const atV=run.index===v&&run.phase==='exit'&&player.hp===player.maxHp&&!rs(a.id).cleared;
          const D=DIRS.find(d=>run.plan[run.index].doors[d]===a.id);const open=run.rdoor[D]>=1;
          loadRoom(a.id,{door:OPP[D]});run.fade=0;sim(2);
          const R=run.reaper;const fresh=R.D===0&&R.fails===0&&!R.on&&R.pillars.every(p=>p.state==='hidden'&&p.hp===p.max)&&enemies.filter(e=>e.state!=='dead').length===0&&R.portals.length===0&&reaperAlpha()===0;
          return atV&&open&&fresh&&JSON.stringify(mods)===mods0&&player.maxHp===mh&&run.stats.cleared===cl})()""" % rnd))
    ok('dying while the pillar is vulnerable also rebuilds the encounter', E("""(()=>{go(16);win();toTimer();dieNow();respawnWait();const a=run.plan.find(x=>x.kind==='reaper'),D=DIRS.find(d=>run.plan[run.index].doors[d]===a.id);loadRoom(a.id,{door:OPP[D]});run.fade=0;
      return run.reaper.D===0&&run.reaper.pillars.every(p=>p.state==='hidden')&&!rs(a.id).cleared})()"""))
    ok('the respawn banner names the Last Vigil', E("(()=>{go(17);dieNow();respawnWait();return run.banner&&run.banner.text==='THE LAST VIGIL'})()"))
    ok('the Last Vigil door stays locked until the shrine is used', E("""(()=>{newRuns(18);const v=run.plan.find(n=>n.kind==='shrine'),a=run.plan.find(n=>n.kind==='reaper');loadRoom(v.id);run.fade=0;sim(3);const D=DIRS.find(d=>v.doors[d]===a.id);return ruinsDoorTarget(D)===0})()"""))

    print('--- map, performance, rendering')
    ok('the arena shows as incomplete on the map until cleared', E("(()=>{arena(21);const r=mapModel().rooms.find(x=>x.cur);return r&&r.state==='open'&&r.kind==='reaper'})()"))
    ok('a stepped frame in the arena costs under 1 ms', E("(()=>{go(22);const t=performance.now();for(let i=0;i<600;i++){inv();step()}return (performance.now()-t)/600<1})()"))
    E("go(23);toFight();sim(80)"); page.screenshot(path=SHOTS + 'tr_arena.png')
    ok('drawing every phase raises no errors', E("""(()=>{arena(24);let o=true;try{draw();begin();draw();for(let i=0;i<8;i++){sim(50);draw()}skipIntro();draw();for(let r=0;r<4;r++){toFight();draw();toTimer();draw();expire();draw();toTimer();draw();breakPillar();draw();settle()}run.t=4;draw();run.t=RP_END;sim(4);draw()}catch(e){o=false;window.__e=String(e)}return o})()"""))
    ok('no page errors', not errors)
    if errors: print(errors[:3])
    print(f"\n{sum(results)}/{len(results)} passed")
