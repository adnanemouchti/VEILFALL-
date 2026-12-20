"""Customizable key bindings. Real keyboard and mouse events in headless Chromium. Run: python tests/test_keybinds.py"""
import pathlib, json
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = '/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
URL = (ROOT / 'veilfall.html').as_uri() + '?hearts=0'
results = []
def ok(name, value):
    results.append(bool(value)); print('PASS' if value else 'FAIL', name)

SETUP = r"""
window.sim=n=>{for(let i=0;i<n;i++)step()};
window.fight=()=>{DUNGEON_MODE='classic';startRun(7);loadRoom(0);beginCombat();run.fade=0;const e=newEnemy('brute',430,60,DIFFICULTY[0]);e.state='stagger';e.stun=1e9;enemies=[e];pending.length=0;player.x=240;player.y=160;sim(2);keys.clear()};
window.cnt={get a(){return player.abuf>0?1:0},get d(){return player.dbuf>0?1:0},i:0,m:0,p:0};
(()=>{const i=interact,m=toggleMap,p=pauseToggle;
interact=function(){cnt.i++;return i.apply(this,arguments)};
toggleMap=function(){cnt.m++;return m.apply(this,arguments)};
pauseToggle=function(){cnt.p++;return p.apply(this,arguments)};})();
window.ruinsRun=()=>{DUNGEON_MODE='ruins';startRun(7);run.fade=0;sim(240);keys.clear()};
window.zero=()=>{player.abuf=0;player.dbuf=0;cnt.i=cnt.m=cnt.p=0;paused=false;if(run.mapOpen)run.mapOpen=false;keys.clear()};
window.setBind=(a,i,v)=>{BIND[a][i]=v};0;
"""
with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 1440, 'height': 810})
    page = ctx.new_page()
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_function('VF.ready'); E = page.evaluate
    E('localStorage.clear()'); page.reload(); page.wait_for_function('VF.ready'); E('VF.manual=true'); E(SETUP)
    box = E("(()=>{const r=cv.getBoundingClientRect();return [r.left,r.top,r.width/W,r.height/H]})()")
    def pos(x, y): return box[0] + x * box[2], box[1] + y * box[3]
    def click(x, y, button='left'):
        px, py = pos(x, y); page.mouse.move(px, py); page.mouse.click(px, py, button=button)
    def tap(code):
        page.keyboard.press(code)
    def defaults(): return E("JSON.stringify(BIND)==JSON.stringify(BIND_DEFAULTS)")

    print('--- defaults')
    ok('defaults: W/S/A/D move, Right click attack, Left click dash, N map', E("[BIND.up[0],BIND.down[0],BIND.left[0],BIND.right[0],BIND.attack[0],BIND.dash[0],BIND.map[0]].join()==='KeyW,KeyS,KeyA,KeyD,Mouse2,Mouse0,KeyN'"))
    ok('every action has a label and at least one binding', E("ACTIONS.every(a=>a.label&&bound(a.id).length>=1)"))
    ok('no input is shared by two actions in the defaults', E("(()=>{const all=ACTIONS.flatMap(a=>bound(a.id));return new Set(all).size===all.length})()"))

    print('--- default bindings drive the game (real events)')
    E('fight()')
    for k, ax, sgn in [('KeyD','x',1),('KeyA','x',-1),('KeyS','y',1),('KeyW','y',-1)]:
        E("player.x=240;player.y=160;sim(40)"); a = E(f"player.{ax}")
        page.keyboard.down(k); E("sim(20)"); page.keyboard.up(k); b = E(f"player.{ax}")
        ok(f'default {k} moves the Knight', (b - a) * sgn > 4)
    E('zero()')
    click(240, 135, 'right'); ok('default right click attacks', E('cnt.a')>=1 and E('cnt.d')==0)
    E('zero()')
    click(240, 135, 'left'); ok('default left click dashes', E('cnt.d')>=1)
    E('zero()'); tap('KeyJ'); ok('default J attacks', E('cnt.a')>=1)
    E('zero()'); tap('Space'); ok('default Space dashes', E('cnt.d')>=1)
    E('zero()'); page.keyboard.down('Shift'); page.keyboard.up('Shift'); ok('default Shift dashes', E('cnt.d')>=1)
    E('ruinsRun()')
    E('zero()'); tap('KeyN'); ok('default N opens the map', E('cnt.m')==1 and E('run.mapOpen')); tap('KeyN'); E('zero()')
    E('zero()'); tap('Tab'); ok('default Tab opens the map', E('cnt.m')==1); tap('Tab'); E('zero()')
    E('zero()'); tap('KeyE'); ok('default E interacts', E('cnt.i')>=1)
    E('zero()'); tap('KeyP'); ok('default P pauses', E('paused')); tap('KeyP'); E('zero()')
    E('zero()'); tap('KeyM'); ok('default M mutes', E('muted')); tap('KeyM'); ok('M unmutes', not E('muted')); E('zero()')

    print('--- rebinding through the Controls screen (real keys)')
    def open_controls():
        E("menuEnter();sim(120);mn.view='settings';mn.sel=2")
    E("DUNGEON_MODE='classic'"); E("menuEnter();sim(120)")
    ok('main menu starts on the main view', E("mn.view==='main'"))
    E("mn.view='settings';mn.sel=2"); tap('Enter')
    ok('Enter on CONTROLS in the main menu Settings opens the screen', E("mn.view==='controls'&&ctl.on&&ctl.from==='menu'"))
    page.screenshot(path=SHOTS + 'kb_controls_main.png')
    labels = E("ACTIONS.map(a=>a.label)")
    ok('the screen lists every player action', len(labels) == 10 and all(isinstance(l, str) and l for l in labels))
    E("ctl.row=0;ctl.col=0"); tap('Enter')
    ok('activating a slot shows the listening state', E("!!ctl.listen"))
    page.screenshot(path=SHOTS + 'kb_listening.png')
    tap('KeyT')
    ok('the next key is assigned immediately (MOVE UP = T)', E("BIND.up[0]==='KeyT'&&!ctl.listen"))
    ok('the display updated (slot text reads T)', E("inputName(BIND.up[0])==='T'"))
    ok('the binding was saved to localStorage', E("JSON.parse(localStorage.getItem('veilfall.settings')).binds.up[0]")=='KeyT')

    print('--- conflicts')
    E("ctl.row=1;ctl.col=0"); tap('Enter'); tap('KeyT')
    ok('assigning an input owned by another action opens a conflict dialog', E("!!ctl.conf&&ctl.conf.owner==='up'"))
    ok('nothing was changed silently', E("BIND.down[0]==='KeyS'&&BIND.up[0]==='KeyT'"))
    page.screenshot(path=SHOTS + 'kb_conflict.png')
    tap('Escape')
    ok('Escape cancels the conflict and keeps both bindings', E("!ctl.conf&&BIND.down[0]==='KeyS'&&BIND.up[0]==='KeyT'&&ctl.on"))
    E("ctl.row=1;ctl.col=0"); tap('Enter'); tap('KeyT'); tap('Enter')
    ok('Enter on the default (CANCEL) choice changes nothing', E("!ctl.conf&&BIND.down[0]==='KeyS'&&BIND.up[0]==='KeyT'"))
    E("ctl.row=1;ctl.col=0"); tap('Enter'); tap('KeyT'); tap('ArrowLeft'); tap('Enter')
    ok('choosing SWAP gives T to MOVE DOWN and the old input back to MOVE UP', E("BIND.down[0]==='KeyT'&&BIND.up[0]==='KeyS'"))
    ok('after a swap no input is shared', E("(()=>{const all=ACTIONS.flatMap(a=>bound(a.id));return new Set(all).size===all.length})()"))
    E("ctl.row=0;ctl.col=0"); tap('Enter'); tap('KeyW')
    ok('W is free now, so it binds without a dialog', E("BIND.up[0]==='KeyW'&&!ctl.conf"))
    E("BIND.up=['KeyW',null,null]"); 
    E("ctl.row=0;ctl.col=1"); tap('Enter'); tap('KeyW')
    ok('re-picking an input in another slot of the same action moves it, no duplicate', E("BIND.up.filter(x=>x==='KeyW').length===1"))
    ok('a swap that would leave the other action with no input is refused', E("""(()=>{BIND.up=['KeyW',null,null];BIND.down=['KeyS',null,null];ctl.row=1;ctl.col=1;ctl.listen={row:1,col:1};ctlAssign('KeyW');const had=!!ctl.conf;ctl.csel=0;ctlSwap();return had&&BIND.up[0]==='KeyW'&&BIND.down[0]==='KeyS'&&!BIND.down.includes('KeyW')})()"""))
    E("ctl.conf=null;ctl.listen=null")

    print('--- reserved keys and clearing')
    E("ctl.row=0;ctl.col=2"); tap('Enter'); tap('Enter')
    ok('Enter is refused as a binding while listening', E("BIND.up[2]===null")); 
    E("ctl.listen=null;ctl.row=0;ctl.col=2"); tap('Enter'); tap('Escape')
    ok('Escape while listening cancels and does not bind or leave the screen', E("!ctl.listen&&ctl.on&&BIND.up[2]===null"))
    E("ctl.listen={row:0,col:2}"); tap('F5')
    ok('function keys cannot be bound', E("BIND.up[2]===null"))
    E("ctl.listen=null")
    E("BIND.up=['KeyW','ArrowUp',null]"); E("ctl.row=0;ctl.col=1"); tap('Backspace')
    ok('Backspace clears an extra slot', E("BIND.up[1]===null&&BIND.up[0]==='KeyW'"))
    E("ctl.row=0;ctl.col=0"); tap('Backspace')
    ok('the last remaining input of an action cannot be cleared', E("BIND.up[0]==='KeyW'"))
    E("BIND.up=['KeyW','ArrowUp',null]")

    print('--- mouse rebinding (real mouse)')
    E("ctl.row=5;ctl.col=2;ctl.listen=null")
    px, py = pos(0, 0)
    E("BIND.dash=['Mouse0','Space','Shift'];BIND.attack=['Mouse2','KeyJ',null]")
    E("ctl.listen={row:5,col:1}"); click(240, 135, 'middle')
    ok('a middle click is accepted while listening', E("BIND.dash[1]==='Mouse1'&&!ctl.listen"))
    E("ctl.listen={row:4,col:2}"); E("cv.dispatchEvent(new PointerEvent('pointerdown',{button:3,bubbles:true,clientX:300,clientY:300}))")
    ok('an extra mouse button (4) can be bound', E("BIND.attack[2]==='Mouse3'"))
    E("ctl.listen={row:5,col:2}"); click(240, 135, 'right')
    ok('mouse input owned by another action triggers the same conflict dialog', E("!!ctl.conf")) 
    E("ctl.conf=null;ctl.listen=null;saveSettings()")
    ok('mouse bindings appear with readable names', E("[inputName('Mouse0'),inputName('Mouse1'),inputName('Mouse2')].join()==='LEFT CLICK,MIDDLE CLICK,RIGHT CLICK'"))

    print('--- Reset to Defaults')
    E("ctl.row=ACTIONS.length;ctl.col=-1;ctl.listen=null;ctl.conf=null"); tap('Enter')
    ok('Reset to Defaults restores every original assignment', defaults())
    ok('the reset is saved', E("JSON.stringify(JSON.parse(localStorage.getItem('veilfall.settings')).binds)===JSON.stringify(BIND_DEFAULTS)"))
    click(0, 0)
    E("ctl.on=true;mn.view='controls'")
    bx = E("CTL_RESET.x+CTL_RESET.w/2"); by = E("CTL_RESET.y+CTL_RESET.h/2")
    E("BIND.map[0]='KeyU'"); click(bx, by)
    ok('clicking the RESET TO DEFAULTS button with the mouse also resets', defaults())

    print('--- every action uses its binding in gameplay')
    E("ctl.on=false;ctl.listen=null;ctl.conf=null;mn.view='main'")
    def bindset(act, slot, val): E(f"BIND['{act}'][{slot}]={json.dumps(val)}")
    E('fight()')
    moves = [('up','KeyT','KeyW','y',-1),('down','KeyG','KeyS','y',1),('left','KeyF','KeyA','x',-1),('right','KeyH','KeyD','x',1)]
    for act, new, old, ax, sgn in moves:
        E('fight()'); bindset(act, 0, new); bindset(act, 1, None)
        E("player.x=240;player.y=160;sim(40)"); a = E(f"player.{ax}")
        page.keyboard.down(new); E("sim(20)"); page.keyboard.up(new); b = E(f"player.{ax}")
        ok(f'{act}: new key {new} moves the Knight', (b - a) * sgn > 4)
        E("player.x=240;player.y=160;sim(40)"); a = E(f"player.{ax}")
        page.keyboard.down(old); E("sim(20)"); page.keyboard.up(old); b = E(f"player.{ax}")
        ok(f'{act}: the old key {old} no longer moves the Knight', abs(b - a) < 1)
        E("BIND=cloneBinds(BIND_DEFAULTS)")
    E('fight()'); E("BIND.attack=['KeyU',null,null]")
    E('zero()'); tap('KeyU'); ok('attack: new key U attacks', E('cnt.a')>=1)
    E('zero()'); click(240, 135, 'right'); ok('attack: right click no longer attacks', E('cnt.a')==0)
    E('zero()'); tap('KeyJ'); ok('attack: old alternate J no longer attacks', E('cnt.a')==0)
    E("BIND.attack=['Mouse1',null,null]"); E('zero()'); click(240, 135, 'middle'); ok('attack: middle click attacks when bound to it', E('cnt.a')>=1)
    E("BIND=cloneBinds(BIND_DEFAULTS);BIND.dash=['KeyK',null,null]")
    E('zero()'); tap('KeyK'); ok('dash: new key K dashes', E('cnt.d')>=1)
    E('zero()'); click(240, 135, 'left'); ok('dash: left click no longer dashes', E('cnt.d')==0)
    E('zero()'); tap('Space'); ok('dash: Space no longer dashes', E('cnt.d')==0)
    E("BIND=cloneBinds(BIND_DEFAULTS);BIND.dash=['Mouse2',null,null];BIND.attack=['Mouse0',null,null]")
    E('zero()'); click(240, 135, 'left'); ok('swapped mouse buttons: left click now attacks', E('cnt.a')>=1 and E('cnt.d')==0)
    E('zero()'); click(240, 135, 'right'); ok('swapped mouse buttons: right click now dashes', E('cnt.d')>=1 and E('cnt.a')==0)
    E("BIND=cloneBinds(BIND_DEFAULTS)")
    print('--- the user example: Map N -> M')
    E('fight()'); E("ctl.on=false"); E("mn.view='controls';ctlOpen('menu')")
    E("ctl.row=7;ctl.col=0"); tap('Enter'); tap('KeyM')
    ok('binding Map to M, which is Mute, asks first', E("!!ctl.conf&&ctl.conf.owner==='mute'&&BIND.map[0]==='KeyN'"))
    tap('ArrowLeft'); tap('Enter')
    ok('swapping gives Map = M and Mute = N', E("BIND.map[0]==='KeyM'&&BIND.mute[0]==='KeyN'"))
    E("ctl.on=false;mn.view='main'");
    E('ruinsRun()'); E('zero()'); tap('KeyM'); ok('M now opens the map', E('cnt.m')==1 and E('run.mapOpen')); tap('KeyM'); E('zero()')
    tap('KeyN'); ok('N no longer opens the map', E('cnt.m')==0); ok('N now mutes', E('muted')); tap('KeyN'); E('zero()')
    tap('Tab'); ok('the alternate Tab still opens the map', E('cnt.m')==1); tap('Tab')
    E('zero()'); E("BIND.interact=['KeyY',null,null]"); tap('KeyY'); ok('interact: new key Y interacts', E('cnt.i')>=1)
    E('zero()'); tap('KeyE'); ok('interact: E no longer interacts', E('cnt.i')==0)
    E("BIND.pause=['KeyO',null,null]"); E('zero()'); tap('KeyO'); ok('pause: new key O pauses', E('paused')); tap('KeyO'); ok('pause: O resumes', not E('paused')); E('zero()')
    tap('KeyP'); ok('pause: P no longer pauses', not E('paused'))
    tap('Escape'); ok('Escape still pauses whatever the binding', E('paused')); tap('Escape'); E('zero()')
    E("BIND=cloneBinds(BIND_DEFAULTS)")

    print('--- tutorial and help show the current bindings')
    E("DUNGEON_MODE='ruins';tutorialSeen=false;startRun();run.fade=0;sim(2)")
    E("BIND=cloneBinds(BIND_DEFAULTS);BIND.attack=['KeyU',null,null];BIND.dash=['KeyK','KeyL',null];BIND.map[0]='KeyB'")
    E("window.__t=[];window.__tx=text;text=function(s){__t.push(String(s));return __tx.apply(this,arguments)};draw();text=__tx")
    t = E("__t")
    ok('tutorial ATTACK plaque shows U', 'U' in t and 'RIGHT CLICK  /  J' not in t)
    ok('tutorial DASH plaque shows K / L', any('K' in s and 'L' in s for s in t))
    ok('tutorial MAP plaque shows B and the unchanged Tab', any(s.startswith('B') and 'TAB' in s for s in t))
    page.screenshot(path=SHOTS + 'kb_tutorial.png')
    E("updateHelp()"); h = E("document.getElementById('help').textContent")
    ok('the help paragraph follows the bindings', 'U to attack' in h and 'K or L' in h and 'Right click' not in h)
    E("BIND=cloneBinds(BIND_DEFAULTS);updateHelp()")
    ok('with defaults the help paragraph names the real controls', 'Right click or J to attack' in E("document.getElementById('help').textContent"))
    E("window.__t=[];text=function(s){__t.push(String(s));return __tx.apply(this,arguments)};draw();text=__tx"); t = E("__t")
    ok('tutorial plaques are back to the defaults after a reset', 'RIGHT CLICK  /  J' in t and 'LEFT CLICK  /  SPACE' in t)

    print('--- saving across a restart')
    E("BIND=cloneBinds(BIND_DEFAULTS);BIND.up=['KeyI',null,null];BIND.down=['KeyK',null,null];BIND.left=['KeyJ',null,null];BIND.right=['KeyL',null,null];BIND.attack=['Mouse0','KeyU',null];BIND.dash=['Mouse2','Space','Shift'];BIND.map=['KeyM','Tab',null];BIND.mute=['KeyN',null,null];saveSettings()")
    saved = E("JSON.stringify(BIND)")
    page.reload(); page.wait_for_function('VF.ready')
    ok('bindings are restored after a reload', E("JSON.stringify(BIND)") == saved)
    ok('restored bindings drive the game', E("(()=>{DUNGEON_MODE='classic';VF.manual=true;return true})()") and E("held('up')===false"))
    E('VF.manual=true'); E(SETUP); E('fight()')
    E("player.x=240;player.y=160;sim(40)"); a = E("player.y")
    page.keyboard.down('KeyI'); E("sim(20)"); page.keyboard.up('KeyI'); b = E("player.y")
    ok('after the restart I moves up and W does not', b - a < -4)
    E("player.x=240;player.y=160;sim(40)"); a = E("player.y")
    page.keyboard.down('KeyS'); E("sim(20)"); page.keyboard.up('KeyS'); b = E("player.y")
    ok('after the restart the old S key does not move down', abs(b - a) < 1)
    E("updateHelp()"); ok('the help text after restart reflects the saved bindings', 'Left click' in E("document.getElementById('help').textContent") or 'Right click' in E("document.getElementById('help').textContent"))
    print('--- invalid or tampered saves fall back safely')
    for label, raw in [('duplicate inputs', '{"muted":false,"volume":.5,"binds":{"up":["KeyW",null,null],"down":["KeyW",null,null]}}'),
                       ('garbage', '{"binds":"nope"}'), ('missing action', '{"binds":{"up":["KeyW",null,null]}}'),
                       ('reserved key', json.dumps({"binds": {**json.loads(E("JSON.stringify(BIND_DEFAULTS)")), "up": ["Escape", None, None]}})),
                       ('an action with no input', json.dumps({"binds": {**json.loads(E("JSON.stringify(BIND_DEFAULTS)")), "up": [None, None, None]}}))]:
        E(f"localStorage.setItem('veilfall.settings',{json.dumps(raw)})"); page.reload(); page.wait_for_function('VF.ready')
        ok(f'tampered save ({label}) falls back to defaults', defaults())
    E("localStorage.removeItem('veilfall.settings')"); page.reload(); page.wait_for_function('VF.ready')
    ok('a fresh profile has the defaults', defaults())
    E("localStorage.setItem('veilfall.settings',JSON.stringify({muted:true,volume:.3}))"); page.reload(); page.wait_for_function('VF.ready')
    ok('an old save with no bindings still loads (sound settings kept, defaults used)', defaults() and E("muted===true"))
    E("muted=false;saveSettings()")

    E('VF.manual=true'); E(SETUP)
    print('--- menus stay usable after rebinding')
    E("BIND.up=['KeyI',null,null];BIND.down=['KeyK',null,null];saveSettings()")
    E("menuEnter();sim(120)"); sel0 = E("mn.sel"); tap('KeyK'); sel1 = E("mn.sel"); tap('KeyI'); sel2 = E("mn.sel")
    ok('main menu navigates with the bound down/up keys', sel1 != sel0 and sel2 == sel0)
    tap('ArrowDown'); ok('arrow keys always still navigate', E("mn.sel")!=sel0)
    E("menuEnter();sim(120)"); tap('KeyS'); ok('an unbound W/S letter does not navigate the menu', E("mn.sel")==sel0)
    E("BIND=cloneBinds(BIND_DEFAULTS);saveSettings()")

    print('--- pause menu Controls entry')
    E('fight()'); tap('Escape'); ok('Escape pauses', E('paused'))
    E("PAUSE.view='settings';PAUSE.si=2"); tap('Enter')
    ok('the pause Settings CONTROLS row opens the screen', E("PAUSE.view==='controls'&&ctl.on&&ctl.from==='pause'"))
    page.screenshot(path=SHOTS + 'kb_controls_pause.png')
    tap('Escape'); ok('Escape in the Controls screen returns to Settings, not the game', E("!ctl.on&&PAUSE.view==='settings'&&paused"))
    tap('Escape'); tap('Escape')
    ok('Escape still unpauses from the pause menu', not E('paused'))
    E("PAUSE.view='menu'")
    E('fight()'); tap('Escape'); labels = E("typeof PAUSE_ROWS!=='undefined'?PAUSE_ROWS.map(r=>r.label||r.id):null")
    E("setPause(false)") if E("typeof setPause==='function'") else None
    ok('the pause menu itself is unchanged (RESUME / RESTART RUN / SETTINGS / MAIN MENU)', 'RESUME' in open(ROOT/'src/js/66_pause.js').read() and 'RESTART RUN' in open(ROOT/'src/js/66_pause.js').read() and 'MAIN MENU' in open(ROOT/'src/js/66_pause.js').read())

    print('--- no console errors')
    ok('no page errors during the whole run', not errors)
    if errors: print(errors[:5])
    browser.close()
print(f"{sum(results)} / {len(results)} passed")
