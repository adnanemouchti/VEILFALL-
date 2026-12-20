import pathlib,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
H=(ROOT/'tests'/'ruins_helpers.js').read_text()
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':810});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto((ROOT / 'veilfall.html').as_uri() + '?hearts=0');pg.wait_for_function('VF.ready');E=pg.evaluate;E(H)
    print(E("""(()=>{newRuns(11);const log=[];const p0=run.plan[0];log.push([p0.label,p0.kind,Object.keys(p0.doors).filter(d=>p0.doors[d]!==null).join(''),run.phase]);
      const ok=finishRoom();log.push(['fin',ok,run.phase]);
      const D=['N','E','W'].find(d=>p0.doors[d]!==null);const mv=cross(D);log.push(['cross',D,mv,run.index,run.plan[run.index].label,run.phase,run.entryDoor,Math.round(player.x),Math.round(player.y)]);return JSON.stringify(log)})()"""))
    print(err[:3])
