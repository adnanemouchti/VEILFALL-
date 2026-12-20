import pathlib,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent
SH='/tmp/claude-0/-home-claude/03dfbb6a-abe4-5151-a1c5-23218f7df494/scratchpad/'
poses=['sit','idle','walk','run','wind','slash','recover','tpprep','snap','charge','fire','hit','kneel','idle2']
with sync_playwright() as p:
    b=p.chromium.launch();page=b.new_page(viewport={'width':1400,'height':700})
    errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
    page.goto((ROOT/'veilfall.html').as_uri());page.wait_for_function('VF.ready');E=page.evaluate
    E("VF.manual=true;window.sim=n=>{for(let i=0;i<n;i++)step()};startRun();run.fade=0;sim(2);run.vdoorOpen=true;loadRoom(1,{door:'S'});run.fade=0;sim(3);0")
    tiles=[]
    for pn in poses:
        E(f"""(()=>{{const V=run.val,b=V.boss;run.phase='valintro';V.lit=1;V.bars=0;V.line=null;b.x=240;b.y=150;b.vis=1;b.face=1;b.aim=.3;b.pt=.45;b.pd=1;b.walkPh=.7;
          b.pose='{pn if pn!='idle2' else 'idle'}';b.p2={'true' if pn=='idle2' else 'false'};V.phase=b.p2?2:1;V.cam={{z:3.2,fx:240,fy:128}};player.x=20;player.y=20;draw()}})()""")
        d=E("document.querySelector('canvas').toDataURL()")
        im=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))
        W,H=im.size
        tiles.append(im.crop((int(W*.33),int(H*.15),int(W*.67),int(H*.95))))
    tw,th=tiles[0].size
    sheet=Image.new('RGB',(tw*7,th*2))
    for i,t in enumerate(tiles):sheet.paste(t,((i%7)*tw,(i//7)*th))
    sheet.save(SH+'sprites.png');print(sheet.size,errs[:3])
    b.close()
