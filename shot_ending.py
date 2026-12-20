from playwright.sync_api import sync_playwright
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
OUT='/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/end/'
errs=[]
with sync_playwright() as pw:
    b=pw.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':810});pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((ROOT/'veilfall.html').as_uri()+'?hearts=12');pg.wait_for_function('VF.ready');E=pg.evaluate;E('VF.manual=true');E((ROOT/'tests/val_helpers.js').read_text())
    pg.click('body');E("fight(12)")
    E("B().hp=1;B().p2=true;run.val.phase=2;dmg(5)")
    print(E("[run.phase,PROG.ng,PROG.j1]"))
    def shot(n):pg.screenshot(path=OUT+n+'.png')
    for t,name in [(0.25,'a_hit'),(0.9,'b_sword'),(2.5,'c_kneel_zoom'),(5,'d_line1'),(9,'e_line2'),(13.5,'f_vanish'),(18,'g_pull'),(23,'h_dark'),(26.5,'i_hold')]:
        E(f"while(run.t<{t}&&run.phase==='valend')step()");shot(name)
        print(name,E("[run.phase,run.val.E.stage,+run.t.toFixed(1),+(run.val.out||0).toFixed(2),+run.val.boss.vis.toFixed(2)]"))
    E("while(run.val.E.stage===0)step()");E("sim(180)");shot('j_card1')
    E("sim(60*5)");shot('k_card2');E("sim(60*8)");shot('l_card3');E("sim(60*6)");shot('m_end')
    E("while(run.val.E.stage===1)step()");E("sim(120)");shot('n_credit1')
    E("sim(260)");shot('o_credit2')
    E("while(run.val.E.stage===2)step()");E("sim(90)");shot('p_post')
    pg.mouse.move(720,660);E('sim(3)');shot('q_post_hover')
    pg.mouse.click(720,660);E('sim(3)');shot('r_confirm');print(E("run.val.E.stage"))
    print(errs)
