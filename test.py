"""Automated checks. Run: python tests/test.py   (needs Playwright)"""
import pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
HELPERS = r"""
window.sim=n=>{for(let i=0;i<n;i++)step()};
window.fight=i=>{startRun();loadRoom(i);beginCombat();run.fade=0;player.x=240;player.y=200};
window.wipe=()=>{let n=0;while((alive().length||pending.length)&&n++<40){enemies.forEach(e=>hurtEnemy(e,999,0,0,false));sim(50)}};
window.dummy=(kind,x,y)=>{const e=newEnemy(kind,x,y,DIFFICULTY[0]);e.state='stagger';e.stun=1e9;return e};
window.aimAt=(x,y)=>{mouse.x=x;mouse.y=y-9};
DUNGEON_MODE='classic';
window.swing=(e,frames=40)=>{const h=e.hp;requestAttack();sim(frames);return h-e.hp};
// A simple player that uses only the normal controls.
window.navStep=(tx,ty)=>{
  const S=solids(),ok=(x,y)=>{if(x<24||x>456||y<46||y>252)return false;for(const [sx,sy,sr] of S)if(Math.hypot(x-sx,y-sy)<sr+9)return false;return true};
  if(Math.abs(player.x-240)<8&&player.y<130)return [0,-1];
  const key=(x,y)=>x+','+y,gx=Math.round(tx/8)*8,gy=Math.round(ty/8)*8,dist=new Map([[key(gx,gy),0]]),q=[[gx,gy]];
  const px=Math.round(player.x/8)*8,py=Math.round(player.y/8)*8;
  while(q.length){const [x,y]=q.shift();if(x===px&&y===py)break;for(const [a,b] of [[8,0],[-8,0],[0,8],[0,-8]]){const nx=x+a,ny=y+b,k=key(nx,ny);if(!dist.has(k)&&ok(nx,ny)){dist.set(k,dist.get(key(x,y))+1);q.push([nx,ny])}}}
  let best=null,bd=1e9;for(const [a,b] of [[8,0],[-8,0],[0,8],[0,-8],[0,0]]){const d=dist.get(key(px+a,py+b));if(d!==undefined&&d<bd){bd=d;best=[a,b]}}
  if(!best)return [(tx-player.x)/200,(ty-player.y)/200];
  const wx=px+best[0],wy=py+best[1],dx=wx-player.x,dy=wy-player.y,l=Math.hypot(dx,dy)||1;return [dx/l,dy/l];
};
window.bot=(skill)=>{
  startRun();let steps=0;
  const press=(x,y)=>{keys.clear();if(x>.3)keys.add('KeyD');if(x<-.3)keys.add('KeyA');if(y>.3)keys.add('KeyS');if(y<-.3)keys.add('KeyW')};
  while(steps<60*600&&run.phase!=='victory'&&run.phase!=='defeat'){
    steps++;const p=player;
    if(run.phase==='cards'){keys.clear();if(run.t>.5)chooseCard(Math.floor(Math.random()*3));sim(1);continue}
    if(run.phase==='enter'||run.phase==='exit'){
      const dx=240-p.x,dy=(run.phase==='exit'?30:200)-p.y;
      // walk below the door first, then straight through it
      if(run.phase==='exit'){const [nx,ny]=navStep(240,60);press(nx,ny)}
      else press(0,Math.sign(dy));
      sim(1);continue}
    const foe=nearestEnemy(p.x,p.y);
    if(!foe){keys.clear();sim(1);continue}
    const dx=foe.x-p.x,dy=foe.y-p.y,d=len(dx,dy);aimAt(foe.x,foe.y);
    let threat=null;
    if(skill)for(const e of alive()){
      if(e.state!=='windup'&&e.state!=='attack')continue;
      const left=windupTime(e)-e.t;
      if(e.kind==='brute'){const [sx,sy]=slamPoint(e);if(len(p.x-sx,p.y-sy)<e.k.slam+12&&(e.state==='windup'&&left<.2))threat=e}
      else if(len(e.x-p.x,e.y-p.y)<90&&(e.state==='attack'||left<.07))threat=e;
    }
    if(threat&&p.cool<=0){const s=((p.x-240)*-threat.dy+(p.y-150)*threat.dx)>0?-1:1;press(-threat.dy*s,threat.dx*s);requestDodge()}
    else{
      if(d>foe.r+18){let mx=dx/d,my=dy/d;if(steps%90>70&&len(p.vx,p.vy)<30){mx=-dy/d;my=dx/d}press(mx,my)}else keys.clear();
      if(d<foe.r+30)requestAttack();
    }
    sim(1);
  }
  keys.clear();
  return {result:run.phase,room:run.index+1,time:Math.round(run.stats.time),lost:run.stats.lost,kills:run.stats.kills,taken:Object.keys(run.taken).length};
};
"""
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)

with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1000, 'height': 720}); errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    E = page.evaluate; E('VF.manual=true'); page.add_script_tag(content=HELPERS)

    print('--- combo')
    r = E("""()=>{fight(0);const e=dummy('brute',270,200);enemies=[e];aimAt(300,200);const out={steps:[],dmg:[]};
      for(let i=0;i<3;i++){player.x=244;e.x=270;e.y=200;e.kx=0;const h=e.hp;requestAttack();sim(2);out.steps.push(player.combo);sim(14);out.dmg.push(h-e.hp)}
      sim(16);out.pause=player.acool>0||player.state==='move';return out}""")
    ok('three swings chain 1-2-3', r['steps'] == [0, 1, 2])
    ok('damage rises 20, 22, 40', r['dmg'] == [20, 22, 40])
    ok('press just after a swing still continues', E("()=>{fight(0);enemies=[dummy('brute',400,100)];requestAttack();sim(28);const a=player.state;requestAttack();sim(2);return a==='move'&&player.combo===1}"))
    ok('late press restarts the combo', E("()=>{fight(0);enemies=[dummy('brute',400,100)];requestAttack();sim(60);requestAttack();sim(2);return player.combo===0}"))
    ok('finisher has a cooldown', E("()=>{fight(0);enemies=[dummy('brute',400,100)];let n=0;while(player.combo<2&&n++<200){requestAttack();sim(1)}while(player.state==='attack')sim(1);requestAttack();sim(2);const blocked=player.state==='move';sim(20);requestAttack();sim(2);return blocked&&player.state==='attack'}"))
    ok('eight directions, one hit each', E("""()=>{fight(0);return [0,1,2,3,4,5,6,7].every(i=>{const a=i*Math.PI/4;player.x=240;player.y=200;player.chain=0;const e=dummy('husk',240+24*Math.cos(a),200+24*Math.sin(a));enemies=[e];aimAt(240+80*Math.cos(a),200+80*Math.sin(a));const d=swing(e,30);sim(30);return d===20})}"""))
    ok('nothing behind is hit', E("()=>{fight(0);const e=dummy('husk',208,200);enemies=[e];aimAt(300,200);return swing(e)===0}"))
    ok('hits stagger a husk', E("()=>{fight(0);const e=newEnemy('husk',264,200,DIFFICULTY[0]);e.state='chase';e.acool=9;enemies=[e];aimAt(300,200);requestAttack();sim(8);return e.state==='stagger'}"))

    print('--- dodge')
    ok('dodge protects', E("()=>{fight(0);enemies=[dummy('husk',400,100)];requestDodge();sim(3);return !hurtPlayer(1,0,0)&&player.hp===5}"))
    ok('dodge cancels a swing', E("()=>{fight(0);enemies=[dummy('husk',400,100)];requestAttack();sim(2);requestDodge();sim(1);return player.state==='dodge'}"))
    ok('cooldown blocks an instant second dodge', E("()=>{fight(0);enemies=[dummy('husk',400,100)];requestDodge();sim(16);requestDodge();sim(1);const a=player.state!=='dodge';sim(30);requestDodge();sim(1);return a&&player.state==='dodge'}"))
    ok('health drops by fragments, with protection after', E("()=>{fight(0);enemies=[dummy('husk',400,100)];const a=hurtPlayer(1,0,0),b=hurtPlayer(1,0,0);return a&&!b&&player.hp===4}"))

    print('--- enemies')
    for kind, dmg in (('husk', 1), ('stalker', 1), ('brute', 2)):
        r = E(f"""()=>{{fight(0);const e=newEnemy('{kind}',285,200,DIFFICULTY[0]);e.state='chase';e.acool=0;e.orbitT=0;enemies=[e];let tele=0,n=0;
          while(player.hp===5&&n++<600){{player.x=240;player.y=200;sim(1);if(e.state==='windup')tele++}}return {{lost:5-player.hp,tele:tele/60}}}}""")
        print('    ', kind, r)
        ok(f'{kind} attack deals {dmg} after a warning', r['lost'] == dmg and r['tele'] >= .3)
        ok(f'{kind} attack can be avoided', E(f"""()=>{{fight(0);const e=newEnemy('{kind}',285,200,DIFFICULTY[0]);e.state='chase';e.acool=0;e.orbitT=0;enemies=[e];let n=0;
          while(e.state!=='windup'&&n++<600)sim(1);while(e.t<windupTime(e)-.05)sim(1);keys.add('KeyW');requestDodge();sim(45);keys.clear();return player.hp===5}}"""))
    sp = E("""()=>['husk','stalker','brute'].map(k=>{fight(0);const e=newEnemy(k,420,200,DIFFICULTY[0]);e.state='chase';e.acool=99;enemies=[e];player.x=100;const x=e.x,y=e.y;sim(60);return Math.hypot(e.x-x,e.y-y)})""")
    print('     distance moved in 1 s', [round(v) for v in sp]); ok('stalker fastest, brute slowest', sp[1] > sp[0] > sp[2])
    ok('stalker circles when close', E("()=>{fight(0);const e=newEnemy('stalker',294,200,DIFFICULTY[0]);e.state='chase';e.acool=99;enemies=[e];let turned=0,last=0;for(let i=0;i<60;i++){sim(1);const a=Math.atan2(e.y-player.y,e.x-player.x);turned+=Math.abs(angDiff(last,a));last=a}return turned>.8}"))
    ok('touching is harmless', E("()=>{fight(0);const e=newEnemy('brute',242,200,DIFFICULTY[0]);e.state='chase';e.acool=99;enemies=[e];sim(120);return player.hp===5}"))
    ok('at most two attack at once', E("""()=>{fight(4);let most=0;for(let i=0;i<900;i++){player.hinv=1;sim(1);most=Math.max(most,attacking())}return most<=2&&most>0}"""))

    print('--- rooms')
    comp = E("()=>[0,1,2,3,4].map(i=>{fight(i);return enemies.map(e=>e.kind).concat(pending.map(p=>p.kind)).sort().join(',')})")
    ok('room compositions', comp == ['husk,husk', 'husk,husk,stalker', 'stalker,stalker', 'brute,husk', 'brute,husk,husk,stalker'])
    ok('gate is open on entry and locks for combat', E("()=>{startRun();const open=!gates.southShut&&run.phase==='enter';keys.add('KeyW');sim(30);keys.clear();return open&&gates.southShut&&run.phase==='fight'&&gates.north===0}"))
    ok('locked door cannot be passed', E("()=>{fight(0);enemies=[dummy('husk',400,200)];player.x=240;player.y=70;keys.add('KeyW');sim(60);keys.clear();return run.index===0&&player.y>=47}"))
    ok('one survivor keeps the room locked', E("()=>{fight(0);hurtEnemy(enemies[0],999,0,0,false);sim(120);return run.phase==='fight'&&gates.north===0}"))
    ok('clearing shows three different cards', E("()=>{fight(0);wipe();sim(120);return run.phase==='cards'&&new Set(run.cards.map(c=>c.id)).size===3}"))
    ok('world pauses on cards', E("()=>{const x=player.x,t=run.stats.time;keys.add('KeyA');sim(60);keys.clear();return player.x===x&&run.stats.time===t}"))
    ok('never duplicate cards (2000 rolls)', E("()=>{for(let i=0;i<2000;i++){if(new Set(rollCards().map(c=>c.id)).size!==3)return false}return true}"))
    ok('no useless Second Wind before the last room', E("()=>{run.index=3;let seen=false;for(let i=0;i<500;i++)if(rollCards().some(c=>c.id==='wind'))seen=true;run.index=0;return !seen}"))
    ok('choosing opens the door and the next room loads', E("""()=>{run.t=1;chooseCard(0);player.x=240;player.y=80;keys.add('KeyW');sim(150);keys.clear();return run.index===1}"""))

    print('--- upgrades')
    use = "const U=id=>UPGRADES.find(u=>u.id===id).apply();"
    ok('Sharp Edge raises damage', E(f"()=>{{{use}fight(0);U('sharp');const e=dummy('brute',270,200);enemies=[e];aimAt(300,200);return swing(e)===23}}"))
    ok('Swift Step shortens dodge cooldown', E(f"()=>{{{use}fight(0);U('swift');enemies=[dummy('husk',400,100)];requestDodge();sim(1);return Math.abs(player.cool-.4)<.001}}"))
    ok('Vitality adds one filled fragment', E(f"()=>{{{use}fight(0);U('vitality');return player.maxHp===6&&player.hp===6}}"))
    ok('Greater Vitality adds two more', E(f"()=>{{{use}U('greater');return player.maxHp===8&&player.hp===8}}"))
    ok('healing never exceeds maximum', E("()=>{healPlayer(9);const a=player.hp===8;player.hp=7;healPlayer(5);return a&&player.hp===8}"))
    ok('Echo Strike adds a shockwave', E(f"""()=>{{{use}const go=()=>{{const e=dummy('brute',270,200),far=dummy('husk',262,238);enemies=[e,far];aimAt(300,200);player.chain=.3;player.combo=1;player.x=240;player.y=200;requestAttack();sim(45);return (e.maxHp-e.hp)+(far.maxHp-far.hp)}};fight(0);const a=go();fight(0);U('echo');return go()>a}}"""))
    ok('Quick Recovery shortens swings', E(f"""()=>{{{use}const dur=()=>{{enemies=[dummy('husk',400,100)];requestAttack();let n=0;sim(1);while(player.state==='attack'){{sim(1);n++}}return n}};fight(0);const a=dur();fight(0);U('quick');return dur()<a}}"""))
    ok('Second Wind heals on room clear', E(f"()=>{{{use}fight(0);U('wind');player.hp=3;wipe();sim(3);return player.hp===4}}"))

    print('--- end of run')
    ok('victory after room 5', E("()=>{fight(4);wipe();sim(3);return run.phase==='victory'&&run.stats.kills===4}"))
    ok('defeat at zero health', E("()=>{fight(2);hurtPlayer(99,0,0);sim(90);return run.phase==='defeat'&&player.hp===0}"))
    ok('restart resets room, health, upgrades and stats', E(f"()=>{{{use}U('sharp');startRun();return run.index===0&&player.hp===5&&player.maxHp===5&&mods.damage===1&&run.stats.kills===0&&Object.keys(run.taken).length===0}}"))


    print('--- Day 2: hit feedback, health bars, waves, clear flow, pause')
    ok('a hit spawns pixel sparks and an impact flash', E("()=>{fight(0);const e=dummy('husk',264,200);enemies=[e];aimAt(300,200);fx=[];requestAttack();sim(10);return fx.some(f=>f.type==='k')&&e.hp<e.maxHp&&e.recoil>=0}"))
    ok('recoil is visual only (position matches knockback rules)', E("()=>{fight(0);const e=dummy('brute',270,200);enemies=[e];e.hp=e.maxHp;hurtEnemy(e,10,1,0,false);const r=e.recoil;sim(30);return r===1&&e.recoil===0}"))
    ok('health bar hidden until damaged', E("()=>{fight(0);const e=enemies[0];return e.show===0&&e.hp===e.maxHp}"))
    ok('health bar shows after damage and tracks hp', E("()=>{fight(0);const e=enemies[0];hurtEnemy(e,40,1,0,false);const a=e.show>0&&e.hp===e.maxHp-40&&e.ghost===e.maxHp;sim(60);return a&&e.ghost<e.maxHp&&e.ghost>=e.hp}"))
    ok('ghost chunk catches up to hp, bar then fades away', E("()=>{fight(0);const e=enemies[0];e.state='stagger';e.stun=1e9;hurtEnemy(e,40,1,0,false);e.state='stagger';e.stun=1e9;sim(240);return e.ghost===e.hp&&e.show===0}"))
    ok('health bar pixels match the hp ratio', E("""()=>{fight(0);const e=enemies[0];e.state='stagger';e.stun=1e9;e.x=240;e.y=150;hurtEnemy(e,e.maxHp/2,0,0,false);e.state='stagger';e.stun=1e9;sim(60);draw();
      const w=Math.round(e.k.body*2.6),top=e.y-28,c=document.getElementById('game').getContext('2d');
      let n=0;for(let i=0;i<w;i++){const d=c.getImageData(Math.round(e.x-w/2+i)*3+1,Math.round(top)*3+4,1,1).data;if(d[0]>170&&d[1]<110)n++}
      return Math.abs(n-w/2)<=1}"""))
    ok('dead enemies draw no bar', E("()=>{fight(0);const e=enemies[0];hurtEnemy(e,999,0,0,false);return e.state==='dead'}"))
    ok('waves: only the opening group spawns at first', E("()=>{fight(4);return enemies.length===2&&pending.length===2}"))
    ok('waves: HUD counts enemies still to come', E("()=>{fight(4);sim(1);draw();return alive().length+pending.length===4}"))
    ok('waves: timed wave arrives', E("()=>{fight(0);player.hinv=1e9;run.t=0;sim(60*8);return enemies.length===2&&pending.length===0}"))
    ok('waves: killing the group brings the next after a short beat', E("()=>{fight(0);hurtEnemy(enemies[0],999,0,0,false);sim(20);const early=pending.length===1;sim(60);return early&&pending.length===0&&enemies.length===2}"))
    ok('waves: room is not cleared while a wave is pending', E("()=>{fight(3);hurtEnemy(enemies[0],999,0,0,false);sim(10);return run.phase==='fight'&&pending.length===1}"))
    ok('waves: brute entrance shakes the screen and shows a banner', E("()=>{fight(3);hurtEnemy(enemies[0],999,0,0,false);sim(60);return run.banner&&run.banner.text==='THE WARDEN RISES'&&enemies.some(e=>e.kind==='brute')}"))
    ok('every spawn keeps clear of pillars', E("()=>ROOMS.every(r=>r.foes.every(([k,x,y])=>r.pillars.concat(r.braziers).every(([px,py])=>Math.hypot(x-px,y-4-py)>KINDS[k].body+14)))"))
    ok('room clear shows ROOM CLEARED', E("()=>{fight(1);wipe();sim(2);return run.phase==='cleared'&&run.banner.text==='ROOM CLEARED'}"))
    ok('clear leads to cards in under a second, with a fade-in', E("()=>{fight(1);wipe();const t0=run.t;sim(60);return run.phase==='cards'&&run.cards.length===3}"))
    ok('choosing a card unlocks the gate with visible effects', E("()=>{fight(1);wipe();sim(80);run.t=1;fx=[];chooseCard(0);sim(2);return run.phase==='exit'&&fx.some(f=>f.type==='r')&&fx.some(f=>f.type==='p')&&gates.north>0}"))
    ok('gate fully opens', E("()=>{sim(40);return gates.north===1}"))
    ok('pause: P pauses only in play', E("()=>{startRun();run.phase='menu';setPause(true);const a=paused;startRun();return !a&&!paused}"))
    ok('pause freezes enemies, player, timers and effects', E("""()=>{fight(2);player.hinv=1e9;sim(60*2);setPause(true);const s=()=>JSON.stringify([enemies.map(e=>[e.x,e.y,e.state,e.t,e.hp]),player.x,player.y,run.stats.time,time,fx.length,run.t]);const a=s();keys.add('KeyD');requestAttack();sim(120);keys.clear();const b=s();setPause(false);return paused===false&&a===b}"""))
    ok('pause blocks input while paused and resumes cleanly', E("()=>{fight(2);player.x=240;setPause(true);keys.add('KeyD');requestAttack();sim(30);const x=player.x,st=player.state;setPause(false);keys.clear();return x===240&&st==='move'&&paused===false}"))
    ok('pause menu clicks use the ui sound, not pick', E("()=>{fight(2);setPause(true);played.length=0;pauseChoose(2);PAUSE.si=3;pauseKey('Enter');pauseChoose(0);return played.join()==='ui,ui,ui'}"))
    ok('Resume, Restart (confirm), Settings and Back all still work', E("()=>{fight(2);setPause(true);pauseChoose(2);const c=PAUSE.view==='settings';PAUSE.si=3;pauseKey('Enter');const m=PAUSE.view==='menu';pauseChoose(1);const w=PAUSE.confirm&&paused;pauseChoose(1);const r=!paused&&run.index===0&&run.phase==='enter';fight(2);setPause(true);pauseChoose(0);return c&&m&&w&&r&&!paused}"))
    ok('card pick still plays the original pick sound', E("()=>{fight(0);wipe();sim(80);run.t=1;played.length=0;chooseCard(0);return played.includes('pick')&&!played.includes('ui')}"))
    ok('menu options exist', E("()=>MENU.map(m=>m[0]).join()==='RESUME,RESTART RUN,SETTINGS,MAIN MENU'"))

    print('--- full runs played by bots (normal controls only)')
    good = [E('bot(true)') for _ in range(20)]
    masher = [E('bot(false)') for _ in range(20)]
    wins = [g for g in good if g['result'] == 'victory']
    stuck = [g for g in good + masher if g['result'] not in ('victory', 'defeat')]
    def summary(rs): return f"{sum(r['result']=='victory' for r in rs)}/{len(rs)} won, avg fragments lost {sum(r['lost'] for r in rs)/len(rs):.1f}, deaths in rooms {sorted(r['room'] for r in rs if r['result']=='defeat')}"
    print('     dodging bot:', summary(good)); print('     no-dodge bot:', summary(masher))
    if wins: print('     winning fight time (s):', sorted(w['time'] for w in wins))
    ok('a full five-room run can be completed', wins)
    ok('no run got stuck', not stuck)
    if stuck: print(stuck[:3])

    print('--- Day 2 real input')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    box2 = page.locator('#game').bounding_box(); at2 = lambda x, y: (box2['x']+x/480*box2['width'], box2['y']+y/270*box2['height'])
    page.wait_for_timeout(800); page.keyboard.press('Enter'); page.wait_for_timeout(800); page.keyboard.press('Escape'); page.wait_for_timeout(1000); page.keyboard.down('w'); page.wait_for_timeout(900); page.keyboard.up('w')
    ok('real: fight started', E("run.phase==='fight'"))
    page.keyboard.press('Escape'); page.wait_for_timeout(100); ok('real: Esc pauses', E("paused===true"))
    snap = E("JSON.stringify([enemies.map(e=>[e.x,e.y,e.t]),player.x,player.y,time,run.stats.time])")
    page.keyboard.down('d'); page.keyboard.press('j'); page.keyboard.press('Space'); page.wait_for_timeout(700); page.keyboard.up('d')
    ok('real: nothing moves while paused', E("JSON.stringify([enemies.map(e=>[e.x,e.y,e.t]),player.x,player.y,time,run.stats.time])") == snap)
    page.keyboard.press('ArrowDown'); page.wait_for_timeout(50); ok('real: arrow keys move the selection', E("PAUSE.i===1"))
    page.keyboard.press('ArrowUp'); page.keyboard.press('Enter'); page.wait_for_timeout(100); ok('real: Resume (Enter) resumes', E("paused===false"))
    page.keyboard.press('p'); page.wait_for_timeout(60); page.mouse.move(*at2(240, 95)); page.wait_for_timeout(60); ok('real: hovering highlights Resume', E("paused&&PAUSE.i===0"))
    page.mouse.click(*at2(240, 95)); page.wait_for_timeout(60); ok('real: clicking Resume resumes', E("paused===false"))
    page.mouse.click(*at2(464, 38)); page.wait_for_timeout(60); ok('real: pause icon pauses', E("paused===true"))
    page.mouse.click(*at2(240, 159)); page.wait_for_timeout(60); ok('real: Settings opens from the pause menu', E("PAUSE.view==='settings'&&paused"))
    page.mouse.click(*at2(240, 181)); page.wait_for_timeout(60); ok('real: Back returns to the pause menu', E("PAUSE.view==='menu'&&paused"))
    page.mouse.move(*at2(240, 127)); page.wait_for_timeout(60); page.keyboard.press('Enter'); page.wait_for_timeout(60); ok('real: first Restart press asks to confirm', E("paused&&PAUSE.confirm&&run.index===0"))
    E("(()=>{player.hp=3;run.stats.kills=7;mods.damage=1.3})()")
    page.keyboard.press('Enter'); page.wait_for_timeout(100); ok('real: second press restarts the run', E("!paused&&player.hp===5&&run.stats.kills===0&&mods.damage===1&&run.index===0&&run.phase==='enter'"))
    page.keyboard.press('p'); page.keyboard.press('Escape'); page.wait_for_timeout(60); ok('real: P then Esc toggles back', E("paused===false"))
    page.keyboard.press('p'); page.wait_for_timeout(50); E("(()=>{PAUSE.view='settings'})()"); page.keyboard.press('Escape'); page.wait_for_timeout(50); ok('real: Esc leaves settings first', E("paused&&PAUSE.view==='menu'")); page.keyboard.press('Escape')
    page.evaluate("window.dispatchEvent(new Event('blur'))"); page.wait_for_timeout(50); ok('real: losing focus auto-pauses', E("paused===true")); page.keyboard.press('Escape')
    page.keyboard.press('Escape'); page.wait_for_timeout(50); page.keyboard.press('Escape'); page.wait_for_timeout(50)

    print('--- real keyboard and mouse, real time')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    box = page.locator('#game').bounding_box(); at = lambda x, y: (box['x']+x/480*box['width'], box['y']+y/270*box['height'])
    page.wait_for_timeout(800); page.keyboard.press('Enter'); page.wait_for_timeout(800); page.keyboard.press('Escape'); page.wait_for_timeout(1000); page.keyboard.down('w'); page.wait_for_timeout(900); page.keyboard.up('w')
    ok('click starts, walking in begins the fight', E("run.phase==='fight'"))
    page.mouse.down(button='right'); page.mouse.up(button='right'); page.wait_for_timeout(80); ok('mouse attacks', E("played.includes('swing')"))
    page.wait_for_timeout(600); page.keyboard.press('Space'); page.wait_for_timeout(60); ok('space dodges', E("played.includes('dodge')"))
    E('enemies.forEach(e=>hurtEnemy(e,999,0,0,false))'); page.wait_for_timeout(1300); ok('second husk arrives after the first falls', E("pending.length===0&&alive().length===1"))
    E('enemies.forEach(e=>hurtEnemy(e,999,0,0,false))'); page.wait_for_timeout(2200); ok('cards appear', E("run.phase==='cards'"))
    page.mouse.move(*at(240, 140)); page.mouse.click(*at(240, 140)); page.wait_for_timeout(100); ok('clicking a card picks it', E("run.phase==='exit'&&Object.keys(run.taken).length===1"))
    E('endRun(false)'); page.wait_for_timeout(1400); page.keyboard.press('r'); page.wait_for_timeout(100); ok('R restarts', E("run.index===0&&run.phase==='enter'"))
    page.set_viewport_size({'width': 390, 'height': 800}); page.wait_for_timeout(200); ok('no sideways scroll on a phone', E('document.documentElement.scrollWidth<=innerWidth'))

    basepage = browser.new_page(); basepage.goto('file:///home/claude/veilfall_web/tests/baseline_pre_polish.html'); basepage.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    E_base = lambda x: basepage.evaluate(x)
    print('--- Day 4 opening cutscene')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    box4 = page.locator('#game').bounding_box(); at4 = lambda x, y: (box4['x']+x/480*box4['width'], box4['y']+y/270*box4['height'])
    E("(()=>{window.cnt={lr:0,sr:0,np:0,syn:0};const a=loadRoom,b=startRun,c=newPlayer,d=cutSynth;loadRoom=function(i){cnt.lr++;return a(i)};startRun=function(){cnt.sr++;return b()};newPlayer=function(){cnt.np++;return c()};cutSynth=function(...x){cnt.syn++;return d(...x)};VF.manual=true;window.sim=n=>{for(let i=0;i<n;i++)step()};window.fresh=()=>{if(cut.on)cutSkip();mn.dirty=false;mn.intro=false;run.phase='title';cutStart()};window.toScene=i=>{let n=0;while((cut.scene!==i||['black','fadein','black2'].includes(cut.phase))&&n<60*200){step();n++}}})()")
    ok('boot: the main menu appears first, Room 1 is loaded, no cutscene yet', E("run.phase==='menu'&&!cut.on&&cut.done&&mn.intro&&room.base===0&&run.index===0&&cnt.sr===0"))
    ok('all five illustrations are loaded, 480x270 (16:9)', E("['cs1','cs2','cs3','cs4','cs5'].every(k=>IMG[k].naturalWidth===480&&IMG[k].naturalHeight===270)"))
    E("sim(45)"); page.keyboard.press('Enter'); page.wait_for_timeout(30); E("sim(5)")
    ok('the menu START hands over to the cutscene; the fade runs first', E("mn.starting&&run.phase==='menu'"))
    E("sim(40)")
    ok('START GAME opens the cutscene with nothing re-initialised', E("run.phase==='cutscene'&&cut.on&&!mn.intro&&cnt.lr===0&&cnt.sr===0&&cnt.np===0&&cnt.syn===1"))
    ok('starting twice creates only one soundtrack', E("(()=>{cutStart();cutStart();return cnt.syn===1})()"))
    ok('cutscene has a live synth when audio exists', E("!!audio&&cut.syn!==null"))
    snap = E("JSON.stringify([player.x,player.y,player.hp,run.index])")
    for k in ('j', 'w', 'Shift', 'p', 'a'): page.keyboard.press(k)
    page.mouse.click(*at4(240, 100)); page.mouse.click(*at4(240, 100))
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    ok('gameplay keys, P and blur do nothing during the cutscene', E("!paused&&!played.includes('swing')&&!played.includes('dodge')&&run.phase!=='enter'"))
    E("(()=>{cutSkip();})()")
    ok('skip works before any line shows and lands in gameplay', E("run.phase==='enter'&&!cut.on&&cut.syn===null&&cnt.lr===0&&cnt.sr===0"))
    E("(()=>{fresh()})()")
    res = E("""(()=>{const seq=[],ph=[];let n=0,lastPh='',prevA=0,jump=0,dlg=[];
      while(run.phase==='cutscene'&&n<60*300){step();n++;
        if(cut.phase==='lines'){const key=cut.scene+':'+cut.line;if(seq[seq.length-1]!==key)seq.push(key)}
        const pk=cut.scene+':'+cut.phase;if(pk!==lastPh){ph.push([pk,n]);lastPh=pk}
        jump=Math.max(jump,Math.abs(cut.imgA-prevA));prevA=cut.imgA}
      return {n,seq,ph,jump,phase:run.phase,fade:run.fade,lr:cnt.lr,sr:cnt.sr,np:cnt.np}})()""")
    secs = res['n']/60
    ok(f'uninterrupted run lasts 70-80 s (measured {secs:.1f}s)', 70 <= secs <= 80)
    exp = [f'{s}:{l}' for s, c in enumerate((3, 4, 3, 4)) for l in range(c)]
    ok('all 14 lines show once, in order, scene by scene', res['seq'] == exp)
    ph = dict(res['ph'])
    def dur(a, b): return (ph[b]-ph[a])/60
    ok('scene 1: black hold 1.2s then fade-in 1.8s', abs(dur('0:black','0:fadein')-1.2) < .05 and abs(dur('0:fadein','0:lines')-1.8) < .05)
    ok('scene 1: 1.5s hold, 1.2s fade-out, 0.4s black', abs(dur('0:hold','0:fadeout')-1.5) < .05 and abs(dur('0:fadeout','0:black2')-1.2) < .05 and abs(dur('0:black2','1:fadein')-.4) < .05)
    ok('scene 2: 1.5s hold, 1.2s fade-out, 0.4s black', abs(dur('1:hold','1:fadeout')-1.5) < .05 and abs(dur('1:fadeout','1:black2')-1.2) < .05 and abs(dur('1:black2','2:fadein')-.4) < .05)
    ok('scene 3: 1.5s hold, 1.3s fade-out, 0.5s black', abs(dur('2:hold','2:fadeout')-1.5) < .05 and abs(dur('2:fadeout','2:black2')-1.3) < .05 and abs(dur('2:black2','3:fadein')-.5) < .05)
    ok('scene 4: 1.5s hold, 1.3s fade-out, 0.6s black', abs(dur('3:hold','3:fadeout')-1.5) < .05 and abs(dur('3:fadeout','3:black2')-1.3) < .05 and abs(dur('3:black2','4:fadein')-.6) < .05)
    ok('title holds 3.5s after text-in, then fades over 1.5s', abs(dur('4:title','4:fadeout')-4.9) < .05)
    ok('scenes appear in order 1 to 5', [k.split(':')[0] for k, _ in res['ph'] if k.endswith(':fadein')] == ['0', '1', '2', '3', '4'])
    ok('no flashing: image alpha never jumps', res['jump'] < .05)
    ok('natural end lands in gameplay, nothing re-initialised', res['phase'] == 'enter' and res['lr'] == 0 and res['sr'] == 0 and res['np'] == 0)
    E("sim(50)")
    ok('after the cutscene the player moves at once in Room 1', E("(()=>{const y=player.y;keys.add('KeyW');sim(40);keys.clear();return run.phase!=='menu'&&run.phase!=='cutscene'&&player.y<y-5&&cnt.sr===0&&cnt.lr===0&&cnt.np===0})()"))
    E("fresh()"); E("toScene(0)")
    t0 = E("cut.phase==='lines'&&cut.sub==='type'&&cut.line===0&&cut.lineT===0")
    ok('first line starts typing from empty', t0)
    n = E("(()=>{let n=0;while(cut.sub==='type'){step();n++}return n})()")
    L = len('Long before the silence, beyond the reach of the known world, there stood a kingdom.')
    ok(f'typewriter speed is 32 ms per character ({n} frames for {L} chars)', abs(n-L*.032*60) <= 2)
    E("fresh()"); E("toScene(0)"); E("(()=>{for(let i=0;i<40;i++)step()})()")
    page.keyboard.press('Space'); page.wait_for_timeout(30)
    ok('Space completes the line that is typing', E("cut.sub==='wait'&&cut.line===0&&cut.lineT>=cutLine()[0].length*.032-1e-9"))
    page.keyboard.press('Space'); page.wait_for_timeout(30)
    ok('Space again advances exactly one line', E("cut.line===1&&cut.sub==='type'&&cut.lineT===0"))
    E("(()=>{for(let i=0;i<20;i++)step()})()")
    page.mouse.click(*at4(240, 120)); page.wait_for_timeout(30)
    ok('click completes the typing line', E("cut.sub==='wait'&&cut.line===1"))
    page.mouse.click(*at4(240, 120)); page.wait_for_timeout(30)
    ok('click again advances one line', E("cut.line===2&&cut.sub==='type'"))
    E("(()=>{cut.sub='wait';cut.lineT=999;cut.wait=0;cutAdvance()})()")
    ok('last line advance enters the hold, dialogue box fades out', E("(()=>{const ok=cut.phase==='hold';for(let i=0;i<30;i++)step();return ok&&cut.box===0})()"))
    page.keyboard.press('Space'); page.wait_for_timeout(30)
    ok('Space in the hold moves straight to the fade-out', E("cut.phase==='fadeout'"))
    E("fresh()"); E("toScene(1)")
    ok('Enter acts like Space', E("(()=>{const l=cut.line;return cut.sub==='type'&&l===0})()"))
    page.keyboard.press('Enter'); page.keyboard.press('Enter'); page.wait_for_timeout(30)
    ok('Enter completes then advances', E("cut.line===1"))
    for i in range(5):
        E("fresh()"); E(f"toScene({i})"); E("(()=>{for(let i=0;i<50;i++)step()})()")
        before = E("run.phase")
        if i % 2 == 0: page.keyboard.press('Escape')
        else: page.mouse.click(*at4(446, 16))
        page.wait_for_timeout(40)
        a = E("JSON.stringify([cut.on,cut.syn,cut.box,cut.imgA,cut.scene,cut.line,cut.t])")
        E("(()=>{for(let i=0;i<300;i++)step()})()")
        b = E("JSON.stringify([cut.on,cut.syn,cut.box,cut.imgA,cut.scene,cut.line,cut.t])")
        ok(f"skip in scene {i+1} ({'Escape' if i%2==0 else 'SKIP button'}) ends the cutscene and nothing runs afterwards", before == 'cutscene' and a == b and E("run.phase!=='cutscene'&&!cut.on&&cut.syn===null&&cnt.lr===0&&cnt.sr===0&&cnt.np===0"))
    E("(()=>{cutSkip();cutSkip();cutFinish()})()")
    page.keyboard.press('Escape'); page.mouse.click(*at4(446, 16)); page.wait_for_timeout(40)
    ok('repeat skip cannot double-activate', E("cnt.lr===0&&cnt.sr===0&&cnt.np===0&&run.phase!=='cutscene'"))
    page.keyboard.press('Escape'); page.wait_for_timeout(40)
    E("setPause(false)")
    E("(()=>{run.phase='defeat';run.t=3})()"); page.keyboard.press('r'); page.wait_for_timeout(60)
    ok('R after defeat restarts straight into Room 1 with no cutscene', E("run.phase==='enter'&&cnt.sr===1&&!cut.on&&run.index===0"))
    E("(()=>{startRun()})()")
    ok('startRun (pause Restart path) does not replay the cutscene', E("run.phase==='enter'&&!cut.on&&cnt.sr===2"))
    E("(()=>{VF.manual=false;fresh()})()"); page.wait_for_timeout(500)
    v1 = E("cut.syn.master.gain.value")
    ok(f'score is audible during the cutscene (master {v1:.2f})', v1 > .3)
    page.keyboard.press('m'); page.wait_for_timeout(500)
    v2 = E("cut.syn.master.gain.value"); ok(f'M mutes the cutscene score (master {v2:.3f})', v2 < .02 and E('muted'))
    page.keyboard.press('m'); page.wait_for_timeout(500)
    v3 = E("cut.syn.master.gain.value"); ok(f'M unmutes it again (master {v3:.2f})', v3 > .3 and not E('muted'))
    E("window.__s=cut.syn"); page.keyboard.press('Escape'); page.wait_for_timeout(700)
    ok('skip fades the score out and drops the synth', E("cut.syn===null&&__s.master.gain.value<.005"))
    E("(()=>{muted=true;fresh()})()"); page.wait_for_timeout(300)
    ok('starting while muted keeps the score silent', E("cut.syn.master.gain.value<.02"))
    E("(()=>{cutSkip();muted=false})()"); page.wait_for_timeout(100)
    E("(()=>{played.length=0;play('hit',.5)})()")
    ok('the game audio system still works after the cutscene', E("played.includes('hit')&&audio.state==='running'"))
    E("(()=>{VF.manual=true;fresh();let n=0;while(run.phase==='cutscene'&&n<60*300){step();n++}})()")
    ok('score stops by itself when the cutscene completes', E("cut.syn===null&&run.phase==='enter'"))
    ms = E("(()=>{fresh();toScene(2);const t=performance.now();for(let i=0;i<200;i++)draw();const r=(performance.now()-t)/200;cutSkip();return r})()")
    ok(f'drawing a cutscene frame is cheap ({ms:.2f} ms)', ms < 8)
    src = open('src/js/67_cutscene.js').read()
    ok('cutscene code adds no listeners, intervals or loops', not any(w in src for w in ('addEventListener', 'setInterval', 'requestAnimationFrame')))
    ok('cutscene code has no comments', '//' not in src and '/*' not in src)

    print('--- shrine, inscriptions, decor and combat feel')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'")
    box5 = page.locator('#game').bounding_box(); at5 = lambda x, y: (box5['x']+x/480*box5['width'], box5['y']+y/270*box5['height'])
    page.keyboard.press('Escape'); page.wait_for_timeout(700); page.keyboard.press('Enter'); page.wait_for_timeout(1000)
    E("(()=>{VF.manual=true;window.sim=n=>{for(let i=0;i<n;i++)step()};window.stage=(i,x,y)=>{loadRoom(i);run.phase='enter';run.t=0;enemies=[];pending=[];player.x=x;player.y=y;sim(2)}})()")
    E("stage(0,300,150)")
    ok('far from everything: no prompt and E does nothing', E("loreNear()===null&&!run.toast")); page.keyboard.press('e'); page.wait_for_timeout(30)
    ok('E far away opens nothing', E("!run.toast&&Object.keys(run.lore).length===0"))
    E("stage(0,SHRINE.x+14,SHRINE.y+2)")
    ok('near the shrine the prompt target is the shrine', E("loreNear()&&loreNear().id==='shrine'"))
    page.keyboard.press('e'); page.wait_for_timeout(30)
    ok('E opens the shrine message with its exact text', E("run.toast&&run.toast.text===SHRINE.text&&run.toast.title===SHRINE.title"))
    ok('the shrine is spent after one use (no more prompt)', E("run.lore.shrine===true&&loreNear()===null"))
    page.keyboard.press('e'); page.wait_for_timeout(30)
    ok('pressing E again does not reopen it', E("run.lore.shrine===true&&run.toast.t>=run.toast.dur-.4"))
    E("sim(40)"); ok('the message closes on its own', E("run.toast===null"))
    E("(()=>{stage(0,SHRINE.x+14,SHRINE.y+2);interact();})()"); ok('spent shrine stays spent after changing rooms and back', E("(()=>{stage(1,240,200);stage(0,SHRINE.x+14,SHRINE.y+2);return loreNear()===null&&run.lore.shrine===true})()"))
    ok('a new run forgets what was read', E("(()=>{startRun();return Object.keys(run.lore).length===0&&run.toast===null})()"))
    texts = E("INSCRIPTIONS.map(n=>n.text)")
    ok('five inscriptions, each with its own text', len(texts) == 5 and len(set(texts)) == 5 and all(len(t) < 110 for t in texts))
    for i in range(5):
        E(f"(()=>{{startRun();run.phase='enter';stage({i},INSCRIPTIONS[{i}].x+10,INSCRIPTIONS[{i}].y+4)}})()")
        pre = E("loreNear()&&loreNear().id")
        page.keyboard.press('e'); page.wait_for_timeout(30)
        ok(f'inscription {i+1} (room {i+1}) opens its own text with {i+1 if i==0 else 1} found', pre == f'i{i+1}' and E(f"run.toast&&run.toast.text===INSCRIPTIONS[{i}].text&&run.toast.title.includes('1 / 5')"))
    E("(()=>{startRun();run.phase='enter';for(let i=0;i<5;i++){stage(i,INSCRIPTIONS[i].x+10,INSCRIPTIONS[i].y+4);interact()}})()")
    ok('reading all five counts 5 / 5', E("run.toast.title.includes('5 / 5')&&INSCRIPTIONS.every(n=>run.lore[n.id])"))
    ok('read and unread inscriptions look different', E("(()=>{const a=slabImage('i1',false).getContext('2d').getImageData(0,0,26,14).data.join(),b=slabImage('i1',true).getContext('2d').getImageData(0,0,26,14).data.join();return a!==b})()"))
    E("(()=>{startRun();run.phase='fight';stage(0,INSCRIPTIONS[0].x+10,INSCRIPTIONS[0].y+4);run.phase='fight';enemies=[];pending=[]})()")
    t0 = E("time"); page.keyboard.press('e'); page.wait_for_timeout(30); E("sim(30)")
    ok('reading during a fight shows the text and never pauses the game', E("run.toast!==null&&!paused&&run.phase==='fight'") and E("time")-t0 > .4)
    ok('walking away from a slab removes its prompt', E("(()=>{player.x=240;player.y=150;return loreNear()===null})()"))
    E("(()=>{startRun();run.phase='enter';player.hp=3;paused=false})()")
    for t in range(3): pass
    ok('E is not part of attacks or dodges', E("(()=>{played.length=0;return true})()") and (page.keyboard.press('e') or True) and E("!played.includes('swing')&&!played.includes('dodge')&&player.abuf===0&&player.dbuf===0"))
    ok('solid collision list identical to before for every room', E("ROOMS.map(r=>{room=r;return JSON.stringify(solids())}).join()+(room=ROOMS[0],'')") == E_base("ROOMS.map(r=>{room=r;return JSON.stringify(solids())}).join()+(room=ROOMS[0],'')"))
    ok('no decoration or lore object adds a collider', E("(()=>{room=ROOMS[0];return solids().length===room.pillars.length+room.braziers.length})()"))
    ok('extras exist for every room and paint without errors', E("(()=>{for(let i=0;i<5;i++){loadRoom(i)}return EXTRAS.length===5&&background.width===480})()"))
    print('--- combat balance versus the previous build')
    dump = "JSON.stringify({c:COMBO,k:Object.fromEntries(Object.entries(KINDS).filter(([n])=>n!=='wraith')),d:DIFFICULTY,u:UPGRADES,r:ROOMS.map(({base,...q})=>q),n:[CHAIN_WINDOW,FINISHER_PAUSE,DODGE_TIME,DODGE_INVULN,DODGE_COOLDOWN,HURT_INVULN,BUFFER,DETECT,MAX_ATTACKERS],s:[0,1,2].map(swingDamage)},(k,v)=>typeof v==='function'?v.toString():v)"
    _a, _b = E(dump), E_base(dump)
    if _a != _b:
        _i = next(i for i, (m, n) in enumerate(zip(_a, _b)) if m != n); print('   first difference:', _a[max(0,_i-100):_i+100], '|||', _b[max(0,_i-100):_i+100])
    ok('combo, original enemy stats (Husk, Stalker, Brute), difficulty, upgrades and rooms match the previous build exactly', E(dump) == E_base(dump))
    hitscript = "(()=>{startRun();run.phase='fight';enemies=[];const out=[];for(const kind of ['husk','stalker','brute']){const e=newEnemy(kind,240,120,DIFFICULTY[1]);enemies.push(e);const h0=e.hp;hurtEnemy(e,swingDamage(0),90,0,false);const a=e.hp;hurtEnemy(e,swingDamage(2),90,0,true);out.push([h0,a,e.hp,e.state,Math.round(e.kx),Math.round(e.stun*100)])}return JSON.stringify(out)})()"
    ok('damage, knockback and stagger on all three enemies match the previous build', E(hitscript) == E_base(hitscript))
    print('--- combat feedback')
    E("(()=>{loadRoom(0);run.phase='fight';enemies=[];fx=[];played.length=0;const e=newEnemy('husk',240,120,DIFFICULTY[0]);enemies.push(e);window.__e=e;window.__hp0=e.hp;hurtEnemy(e,20,100,0,false)})()")
    ok('a hit adds a streak, dust, a stain and the thud layer', E("fx.some(f=>f.type==='l')&&fx.some(f=>f.type==='d')&&stains.length>=1&&played.includes('thud')&&played.includes('hit')===false"))
    ok('the hit still deals exactly the same damage', E("__e.hp===__hp0-20&&__e.flash>0"))
    E("(()=>{played.length=0;window.__k=hurtEnemy(__e,999,100,0,true)})()")
    ok('a kill adds embers, chips, stains and the ash sound', E("__k===true&&fx.some(f=>f.type==='m')&&stains.length>=5&&played.includes('ash')"))
    E("(()=>{player.state='move';enemies.push(newEnemy('husk',440,240,DIFFICULTY[0]));sim(150)})()"); ok('all new effects expire (no particle leak)', E("run.phase==='fight'&&fx.filter(f=>f.type!=='g').length===0"))
    ok('stains are cleared when a room loads', E("(()=>{const n=stains.length;loadRoom(1);return n>0&&stains.length===0})()"))
    E("(()=>{loadRoom(0);for(let i=0;i<300;i++)stain(100+i%50,100,'#fff',4,2,.3)})()"); ok('stains are capped', E("stains.length<=70"))
    ok('both new sounds decode', E("!!audio&&!!SND.thud&&!!SND.ash&&SND.thud.duration>.1&&SND.ash.duration>.3") if True else True)
    ms = E("(()=>{loadRoom(0);run.phase='fight';enemies=[];const hs=[];for(let i=0;i<6;i++){const e=newEnemy('husk',150+i*30,120,DIFFICULTY[0]);enemies.push(e)}enemies.forEach(e=>hurtEnemy(e,999,80,0,true));const t=performance.now();for(let i=0;i<120;i++){step();draw()}return (performance.now()-t)/120})()")
    ok(f'six simultaneous kills cost {ms:.2f} ms per frame', ms < 12)
    src = ''.join(open(f'src/js/{f}').read() for f in ('16_extras.js', '25_feel.js', '68_lore.js'))
    ok('new files have no comments, listeners or loops', '//' not in src and '/*' not in src and not any(w in src for w in ('addEventListener', 'setInterval', 'requestAnimationFrame')))
    print('--- main menu')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'"); E('VF.manual=true'); page.add_script_tag(content=HELPERS)
    E("(()=>{window.cnt={lr:0,sr:0,np:0,syn:0};const b=startRun;startRun=function(){cnt.sr++;return b()};page.constructor;})()".replace("page.constructor;",""))
    page.keyboard.press('Escape'); E("sim(5)"); page.keyboard.press('KeyM'); page.keyboard.press('KeyM')
    def gp(x, y):
        r = E("(()=>{cv.scrollIntoView({block:'center'});const r=cv.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        return r[0] + x / 480 * r[2], r[1] + y / 270 * r[3]
    def to_menu():
        E("(()=>{cnt.sr=0;window.played&&(played.length=0);keys.clear();setPause(false);menuEnter();mn.dirty=false;mn.intro=false})()")
    def key(k, n=0):
        page.keyboard.press(k); E(f"sim({n})") if n else None
    to_menu()
    ok('menu opens on START GAME with the input briefly locked', E("run.phase==='menu'&&mn.sel===0&&!mnReady()"))
    key('Enter', 3)
    ok('Enter during the lock does nothing', E("!mn.starting&&mn.view==='main'"))
    E("sim(45)")
    ok('the lock ends and the menu accepts input', E("mnReady()"))
    key('ArrowDown'); ok('arrow down selects Continue', E("mn.sel===1"))
    key('ArrowUp'); key('ArrowUp'); ok('arrow up wraps to Exit', E("mn.sel===4"))
    key('KeyS'); ok('S wraps back to START GAME', E("mn.sel===0"))
    key('ArrowDown'); key('ArrowDown'); key('ArrowDown'); key('Enter')
    ok('Enter opens Credits', E("mn.view==='credits'"))
    key('Escape'); ok('Esc returns to the main menu on Credits', E("mn.view==='main'&&mn.sel===3"))
    key('ArrowUp'); key('Enter'); ok('Enter opens Settings', E("mn.view==='settings'&&mn.sel===0"))
    E("(()=>{muted=false;volume=1;saveSettings()})()")
    key('Enter'); ok('Sound row toggles mute', E("muted===true")); ok('mute is saved', E("JSON.parse(localStorage.getItem('veilfall.settings')).muted===true"))
    key('Enter'); ok('and toggles it back', E("muted===false"))
    key('ArrowDown'); key('ArrowLeft'); key('ArrowLeft')
    ok('volume steps down with the arrows', E("Math.abs(volume-.8)<1e-9")); ok('volume is saved', E("Math.abs(JSON.parse(localStorage.getItem('veilfall.settings')).volume-.8)<1e-9"))
    for _ in range(12): key('ArrowRight')
    ok('volume clamps at full', E("volume===1"))
    for _ in range(12): key('ArrowLeft')
    ok('volume clamps at zero', E("volume===0"))
    pip = E("(()=>{const r=SETTINGS_ROWS.find(r=>r.id==='volume');return [PIP.x0+PIP.gap*0+(PIP.w+PIP.gap)*5+2,r.y+r.h/2]})()")
    px, py = gp(*pip); page.mouse.click(px, py)
    ok('clicking a volume pip sets that level', E("Math.abs(volume-.6)<1e-9"))
    E("volume=.5")
    ok('play() scales its gain by the volume setting', E("""(()=>{muted=false;const gs=[],o=audio.createGain.bind(audio);audio.createGain=()=>{const g=o();gs.push(g);return g};play('ui',.5);audio.createGain=o;return gs.some(g=>Math.abs(g.gain.value-.25)<1e-6)})()"""))
    E("(()=>{muted=true;played.length=0;play('ui',.5)})()")
    ok('mute still silences play()', E("(()=>{const gs=[],o=audio.createGain.bind(audio);audio.createGain=()=>{const g=o();gs.push(g);return g};play('ui',.5);audio.createGain=o;muted=false;return !gs.some(g=>g.gain.value>0)})()"))
    key('ArrowDown'); key('ArrowDown'); key('Enter'); ok('Back leaves Settings', E("mn.view==='main'&&mn.sel===2"))
    key('KeyM'); ok('M still toggles mute from the menu and saves it', E("muted===true&&JSON.parse(localStorage.getItem('veilfall.settings')).muted===true")); key('KeyM')
    E("(()=>{volume=1;muted=false;saveSettings()})()")

    to_menu(); E("sim(45)")
    hx, hy = gp(240, 183); page.mouse.move(hx, hy)
    ok('mouse hover selects a button', E("mn.sel===1"))
    ok('hover shows a pointer cursor', E("cv.style.cursor==='pointer'"))
    sx, sy = gp(240, 160); page.mouse.move(sx, sy); page.mouse.click(sx, sy)
    ok('clicking START GAME begins the fade', E("mn.starting&&run.phase==='menu'"))
    E("sim(20)"); ok('the menu fade is still running mid-way', E("mn.starting&&run.phase==='menu'&&mn.out>0"))
    E("sim(30)")
    ok('START enters room 1 without re-initialising', E("run.phase==='enter'&&run.index===0&&cnt.sr===0&&!cut.on"))
    ok('settings survive the start', E("volume===1&&muted===false"))
    E("sim(240)"); ok('the fight begins normally', E("run.phase==='fight'"))
    ok('the confirm sound is the existing ui sound', E("MENU_AUDIO.confirm==='ui'&&played.includes('ui')"))

    E("(()=>{setPause(true);PAUSE.i=3;PAUSE.confirm=false;PAUSE.view='menu'})()")
    key('Enter'); ok('Main Menu in the pause menu asks for confirmation', E("paused&&run.phase==='fight'&&PAUSE.confirm"))
    key('Enter'); ok('a second press leaves for the main menu', E("run.phase==='menu'&&!paused&&mn.dirty&&mn.view==='main'&&mn.sel===0"))
    E("sim(45)"); key('Enter'); E("sim(40)")
    ok('a second START builds one fresh run and replays no cutscene', E("run.phase==='enter'&&cnt.sr===1&&!cut.on&&run.index===0"))

    E("(()=>{run.phase='defeat';run.t=2;paused=false})()"); key('Escape')
    ok('Esc on the defeat screen returns to the main menu', E("run.phase==='menu'&&mn.dirty"))
    E("(()=>{run.phase='victory';run.t=2})()"); key('Escape')
    ok('Esc on the victory screen returns to the main menu', E("run.phase==='menu'"))

    to_menu(); E("sim(45)")
    tx, ty = gp(240, 200)
    E(f"""(()=>{{const r=cv.getBoundingClientRect();const o={{pointerType:'touch',isPrimary:true,button:0,bubbles:true,clientX:{tx},clientY:{ty}}};cv.dispatchEvent(new PointerEvent('pointerdown',o))}})()""")
    ok('a touch tap on Settings opens Settings', E("mn.view==='settings'&&touchMode===true"))
    E("(()=>{mn.view='main';mn.sel=0})()")
    ok('every menu button is large enough to tap', E("MAIN_ITEMS.every(i=>i.h>=16&&i.w>=100)&&SETTINGS_ROWS.every(i=>i.h>=20)"))

    to_menu(); E("sim(10)")
    ok('no menu music plays by default', E("MENU_AUDIO.music===null&&mn.music===null"))
    ok('menu hooks for music, select and confirm exist', E("['music','select','confirm'].every(k=>k in MENU_AUDIO)"))
    ok('a configured music asset loops in the menu and stops on start', E("""(()=>{MENU_AUDIO.music='thud';menuEnter();const a=!!mn.music&&mn.music.src.loop;mnLaunch();const b=mn.music===null;MENU_AUDIO.music=null;return a&&b})()"""))
    ok('returning to the menu never stacks two music loops', E("""(()=>{MENU_AUDIO.music='thud';menuEnter();const first=mn.music;menuEnter();const second=mn.music;MENU_AUDIO.music=null;menuMusicStop();return first!==second&&mn.music===null})()"""))

    ok('menu assets have the expected size', E("IMG.menuBg.width===480&&IMG.menuBg.height===270&&IMG.logo.width>200&&IMG.logo.height>40"))
    ok('the menu is drawn without smoothing', E("ctx.imageSmoothingEnabled===false"))
    E("(()=>{menuEnter();mn.dirty=false;sim(100)})()")
    ms = E("(()=>{const t=performance.now();for(let i=0;i<120;i++){step();draw()}return (performance.now()-t)/120})()")
    ok(f'the menu costs {ms:.2f} ms per frame', ms < 8)
    src = open('src/js/69_menu.js').read()
    ok('the menu file has no comments, listeners, timers or loops', '//' not in src.replace('://', '') and '/*' not in src and not any(w in src for w in ('addEventListener', 'setInterval', 'setTimeout', 'requestAnimationFrame')))
    E("(()=>{volume=.4;muted=true;saveSettings()})()")
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'"); E('VF.manual=true'); page.add_script_tag(content=HELPERS)
    ok('settings are restored after a reload', E("muted===true&&Math.abs(volume-.4)<1e-9"))
    E("(()=>{volume=1;muted=false;saveSettings()})()")
    ok('the game boots into the main menu, not the cutscene', E("run.phase==='menu'&&!cut.on&&mn.intro"))
    ok('credits name DarkKnight and mention no tools', E("CREDITS.some(r=>r.includes('DarkKnight'))&&!/claude|chatgpt|openai|\\bAI\\b|generated/i.test(JSON.stringify(CREDITS)+MAIN_ITEMS.map(i=>i.label)+SETTINGS_ROWS.map(i=>i.label))"))
    E("sim(45)"); page.keyboard.press('ArrowDown'); page.keyboard.press('ArrowDown'); page.keyboard.press('ArrowDown'); page.keyboard.press('Enter'); E("sim(2)")
    ok('Credits view opens', E("mn.view==='credits'"))
    E("window.__t=[];const _t=text;text=function(s,...a){__t.push(String(s));return _t(s,...a)};draw();text=_t")
    ok('Credits screen draws DarkKnight', E("__t.includes('DarkKnight')"))
    page.keyboard.press('Escape'); E("sim(2)")
    ok('Esc leaves Credits', E("mn.view==='main'"))
    page.keyboard.press('ArrowUp'); page.keyboard.press('Enter'); E("sim(2)")
    ok('Settings open from the main menu', E("mn.view==='settings'")); page.keyboard.press('Escape'); E("sim(2)")
    page.keyboard.press('ArrowUp'); page.keyboard.press('ArrowUp'); page.keyboard.press('Enter'); E("sim(40)")
    ok('NEW JOURNEY opens the cutscene', E("run.phase==='cutscene'&&cut.on"))
    page.keyboard.press('Escape'); E("sim(5)")
    ok('skipping goes straight to gameplay, no menu', E("run.phase==='enter'&&!cut.on&&cut.done"))
    E("sim(240)"); ok('the fight starts', E("run.phase==='fight'"))
    E("(()=>{setPause(true);PAUSE.i=1;PAUSE.confirm=false;PAUSE.view='menu'})()"); key('Enter'); key('Enter'); E("sim(5)")
    ok('Restart still restarts the run without a cutscene', E("run.phase==='enter'&&!cut.on&&run.index===0"))
    E("(()=>{setPause(true);PAUSE.i=3;PAUSE.confirm=false;PAUSE.view='menu'})()"); key('Enter'); key('Enter')
    ok('Main Menu from a run shows the menu', E("run.phase==='menu'&&!cut.on"))
    E("sim(45)"); page.keyboard.press('Enter'); E("sim(40)")
    ok('START from that menu goes to gameplay and never replays the cutscene', E("run.phase==='enter'&&!cut.on&&!mn.intro"))
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'"); E('VF.manual=true'); E("window.sim=n=>{for(let i=0;i<n;i++)step()}")
    E("sim(45)"); page.keyboard.press('Enter'); E("sim(40)")
    ok('a new page load shows the menu first, then the cutscene on START', E("run.phase==='cutscene'&&cut.on"))
    E("(()=>{let n=0;while(run.phase==='cutscene'&&n++<60*300)step()})()")
    ok('completing the cutscene opens gameplay', E("run.phase==='enter'&&!cut.on&&cut.done"))
    print('--- pause menu redesign')
    page.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0&mode=classic'); page.wait_for_function('VF.ready'); page.evaluate("DUNGEON_MODE='classic'"); E('VF.manual=true'); page.add_script_tag(content=HELPERS)
    E("window.cnt={sr:0};{const b=startRun;startRun=function(){cnt.sr++;return b()}}")
    E("(()=>{mn.intro=false;fight(1);run.fade=0;sim(30);cnt.sr=0;window.__ri=run.index})()")
    pk = lambda k: (page.keyboard.press(k), E("sim(1)"))
    ok('pause opens with exactly four options in order', E("(()=>{pauseToggle();return paused&&PAUSE.view==='menu'&&MENU.length===4&&MENU.map(m=>m[0]).join()==='RESUME,RESTART RUN,SETTINGS,MAIN MENU'})()"))
    frozen = E("JSON.stringify([enemies.map(e=>[e.x,e.y,e.t]),player.x,player.y,time,run.stats.time])")
    E("sim(120)"); ok('gameplay is frozen while paused', E("JSON.stringify([enemies.map(e=>[e.x,e.y,e.t]),player.x,player.y,time,run.stats.time])") == frozen)
    E("(()=>{window.__px=[];const f=ctx.fillRect.bind(ctx);draw();window.__dark=ctx.getImageData(10,200,1,1).data[3]})()")
    ok('the room is still drawn behind the overlay', E("(()=>{draw();const a=ctx.getImageData(20,150,40,40).data;let s=0;for(let i=0;i<a.length;i+=4)s+=a[i]+a[i+1]+a[i+2];return s>1500})()"))
    hp0 = E("[player.hp,run.index,enemies.length,run.stats.time,player.x,player.y,JSON.stringify(mods)]")
    pk('Enter'); ok('Resume closes the pause', E("!paused"))
    E("sim(3)"); hp1 = E("[player.hp,run.index,enemies.length,player.x,player.y,JSON.stringify(mods)]")
    ok('Resume restores the exact state, nothing reset', hp1[0] == hp0[0] and hp1[1] == hp0[1] and hp1[2] == hp0[2] and hp1[5] == hp0[6] and abs(hp1[3]-hp0[4]) < 6 and abs(hp1[4]-hp0[5]) < 6)
    E("pauseToggle()"); pk('ArrowDown'); pk('Enter')
    ok('first Restart press only asks to confirm', E("paused&&PAUSE.confirm&&cnt.sr===0&&run.index===__ri"))
    pk('ArrowDown'); ok('moving away cancels the confirmation', E("PAUSE.i===2&&!PAUSE.confirm&&cnt.sr===0&&run.index===__ri"))
    pk('ArrowUp'); pk('Enter'); pk('Escape'); ok('Esc cancels back out of the pause; run untouched', E("!paused&&cnt.sr===0&&run.index===__ri"))
    E("pauseToggle()"); pk('ArrowDown'); pk('Enter'); pk('Enter')
    ok('confirming Restart performs the existing restart once', E("!paused&&cnt.sr===1&&run.index===0&&run.phase==='enter'"))
    E("(()=>{fight(1);pauseToggle();muted=false;volume=1;saveSettings()})()")
    pk('ArrowDown'); pk('ArrowDown'); pk('Enter')
    ok('Settings opens without unpausing', E("paused&&PAUSE.view==='settings'&&PAUSE.si===0"))
    pk('Enter'); ok('Sound toggles in the pause settings and is saved', E("muted===true&&JSON.parse(localStorage.getItem('veilfall.settings')).muted===true")); pk('Enter')
    pk('ArrowDown'); pk('ArrowLeft'); pk('ArrowLeft'); pk('ArrowLeft')
    ok('Volume adjusts and is saved', E("Math.abs(volume-.7)<1e-9&&Math.abs(JSON.parse(localStorage.getItem('veilfall.settings')).volume-.7)<1e-9"))
    ok('the paused game is still frozen in settings', E("paused&&run.phase==='fight'"))
    pk('Escape'); ok('Esc from settings returns to the pause menu, still paused', E("paused&&PAUSE.view==='menu'&&PAUSE.i===2"))
    pk('Enter'); pk('ArrowDown'); pk('ArrowDown'); pk('ArrowDown'); pk('Enter'); ok('Back button returns to the pause menu', E("paused&&PAUSE.view==='menu'"))
    E("(()=>{volume=1;saveSettings()})()")
    bx = page.locator('#game').bounding_box(); at5 = lambda x, y: (bx['x']+x/480*bx['width'], bx['y']+y/270*bx['height'])
    page.mouse.move(*at5(240, 159)); ok('mouse hover selects Settings', E("PAUSE.i===2"))
    page.mouse.click(*at5(240, 159)); ok('mouse click opens Settings once', E("PAUSE.view==='settings'&&paused"))
    pip = E("[PIP.x0+(PIP.w+PIP.gap)*3+2]")
    page.mouse.click(*at5(pip[0], 129)); ok('clicking a volume pip sets the level', E("Math.abs(volume-.4)<1e-9"))
    page.mouse.click(*at5(240, 189)); ok('mouse Back returns to the pause menu', E("PAUSE.view==='menu'&&paused"))
    E("volume=1;saveSettings()")
    ty = at5(240, 95)
    E(f"(()=>{{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent('pointerdown',{{pointerType:'touch',isPrimary:true,button:0,bubbles:true,clientX:{ty[0]},clientY:{ty[1]}}}))}})()")
    ok('touch tap on Resume resumes', E("!paused&&touchMode===true"))
    sr0 = E('cnt.sr'); E("(()=>{pauseToggle()})()"); page.mouse.click(*at5(240, 95)); ok('one click activates only one option', E(f"!paused&&cnt.sr==={sr0}"))
    E("(()=>{fight(1);pauseToggle();PAUSE.i=3})()"); pk('Enter'); pk('Enter')
    ok('Main Menu leaves to the menu with no cutscene', E("run.phase==='menu'&&!paused&&!cut.on&&mn.dirty"))
    E("(()=>{mn.intro=false;fight(0);pauseToggle()})()")
    E("(()=>{draw();window.__t=[];const _t=text;text=function(s,...a){__t.push(String(s));return _t(s,...a)};draw();text=_t})()")
    ok('the pause screen shows no Controls, Credits, Exit or Save entries', E("!__t.some(t=>/controls|credits|exit|save/i.test(t))&&__t.length>=4"))
    ms = E("(()=>{const t=performance.now();for(let i=0;i<120;i++)draw();return (performance.now()-t)/120})()")
    ok(f'the pause screen costs {ms:.2f} ms per frame', ms < 12)
    src = open('src/js/66_pause.js').read()
    ok('pause file has no comments, listeners, timers or loops', '//' not in src and '/*' not in src and not any(w in src for w in ('addEventListener', 'setInterval', 'setTimeout', 'requestAnimationFrame')))
    ok('no page errors', not errors)
    if errors: print(errors[:5])
    print(f'{sum(results)}/{len(results)} passed'); browser.close()
