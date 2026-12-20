const PAUSE={i:0,si:0,view:'menu',confirm:false,open:0};
let paused=false;
const canPause=()=>run.phase==='enter'||run.phase==='fight'||run.phase==='cleared'||run.phase==='exit';
const MENU=[['RESUME','Return to the fight'],['RESTART RUN','Abandon this run and begin again'],['SETTINGS','Sound, volume and controls'],['MAIN MENU','Leave this run for the title screen']];
const PBTN={x:150,w:180,h:26,top:82,gap:32};
const menuTop=i=>PBTN.top+i*PBTN.gap;
const PSET=[
  {id:'sound',label:'SOUND',x:140,y:88,w:200,h:26},
  {id:'volume',label:'VOLUME',x:140,y:116,w:200,h:26},
  {id:'controls',label:'CONTROLS',x:140,y:144,w:200,h:26},
  {id:'back',label:'BACK',x:190,y:176,w:100,h:26}
];
const inBox=(x,y,b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
const menuAt=(x,y)=>{
  if(!paused||PAUSE.view!=='menu')return -1;
  for(let i=0;i<MENU.length;i++)if(inBox(x,y,{x:PBTN.x,y:menuTop(i),w:PBTN.w,h:PBTN.h}))return i;
  return -1;
};
const settingsAt=(x,y)=>{
  if(!paused||PAUSE.view!=='settings')return -1;
  for(let i=0;i<PSET.length;i++)if(inBox(x,y,PSET[i]))return i;
  return -1;
};
const pauseIconHit=(x,y)=>!paused&&canPause()&&x>=446&&x<=478&&y>=28&&y<=52;
function setPause(v){
  if(v===paused||(v&&!canPause()))return;
  ctl.on=false;ctl.listen=null;ctl.conf=null;
  paused=v;PAUSE.i=0;PAUSE.si=0;PAUSE.view='menu';PAUSE.confirm=false;PAUSE.open=performance.now();
  if(v)mn.press=null;
  keys.clear();stick.x=stick.y=0;cv.style.cursor='';
}
function pauseChoose(i){
  play('ui',.5);
  if(i===0)setPause(false);
  else if(i===1||i===3){
    if(!PAUSE.confirm){PAUSE.confirm=true;return}
    if(i===1){setPause(false);startRun()}else toMenu();
  }else{PAUSE.view='settings';PAUSE.si=0;PAUSE.confirm=false}
}
function pauseSettingsAct(i,px){
  const id=PSET[i].id;
  play('ui',.5);
  if(id==='back'){PAUSE.view='menu';PAUSE.i=2}
  else if(id==='controls'){PAUSE.view='controls';ctlOpen('pause')}
  else if(id==='sound'){muted=!muted;saveSettings()}
  else if(px!==undefined&&px>=PIP.x0-2)mnSetVolume(clamp(Math.ceil((px-PIP.x0+PIP.gap)/(PIP.w+PIP.gap)),0,MENU_CFG.volumeSteps)/MENU_CFG.volumeSteps);
  else mnSetVolume(volume>=1?0:volume+1/MENU_CFG.volumeSteps);
}
function pauseKey(code){
  if(PAUSE.view==='settings'){
    const n=PSET.length,id=PSET[PAUSE.si].id;
    if(code==='ArrowUp'||code==='KeyW')PAUSE.si=(PAUSE.si+n-1)%n;
    else if(code==='ArrowDown'||code==='KeyS')PAUSE.si=(PAUSE.si+1)%n;
    else if(code==='ArrowLeft'||code==='KeyA'||code==='ArrowRight'||code==='KeyD'){
      const d=code==='ArrowLeft'||code==='KeyA'?-1:1;
      if(id==='volume'){mnSetVolume(volume+d/MENU_CFG.volumeSteps);play('ui',.5)}
      else if(id==='sound'){muted=!muted;saveSettings();play('ui',.5)}
    }
    else if(code==='Enter')pauseSettingsAct(PAUSE.si);
    return;
  }
  if(code==='ArrowUp'||code==='KeyW'){PAUSE.i=(PAUSE.i+MENU.length-1)%MENU.length;PAUSE.confirm=false}
  else if(code==='ArrowDown'||code==='KeyS'){PAUSE.i=(PAUSE.i+1)%MENU.length;PAUSE.confirm=false}
  else if(code==='Enter')pauseChoose(PAUSE.i);
}
function pauseToggle(){
  if(paused){if(PAUSE.view==='settings'){PAUSE.view='menu';PAUSE.i=2}else setPause(false)}
  else setPause(true);
}
function pauseHover(){
  if(ctl.on){ctlHover();return}
  if(PAUSE.view==='settings'){
    const s=settingsAt(mouse.x,mouse.y);
    if(s>=0)PAUSE.si=s;
    cv.style.cursor=s>=0?'pointer':'';
  }else{
    const m=menuAt(mouse.x,mouse.y);
    if(m>=0&&m!==PAUSE.i){PAUSE.i=m;PAUSE.confirm=false}
    cv.style.cursor=m>=0?'pointer':'';
  }
}
function pausePointer(){
  if(PAUSE.view==='settings'){
    const s=settingsAt(mouse.x,mouse.y);
    if(s>=0){PAUSE.si=s;pauseSettingsAct(s,mouse.x)}
  }else{
    const m=menuAt(mouse.x,mouse.y);
    if(m>=0){PAUSE.i=m;pauseChoose(m)}
  }
}
function pauseBanner(x,y){
  box('#07050a',x-1,y-1,10,32);
  box('#6e1b27',x,y,8,29);box('#8f2432',x+1,y,2,29);box('#4a1019',x+6,y,2,29);
  box('#8a6a3b',x,y,8,2);box('#c49a52',x,y,8,1);
  box('#6e1b27',x,y+29,3,3);box('#6e1b27',x+5,y+29,3,3);box('#07050a',x+3,y+29,2,3);
  box('#c49a52',x+3,y+9,2,2);box('#c49a52',x+2,y+11,4,1);box('#c49a52',x+3,y+12,2,2);
}
function pauseCandle(x,y,k){
  box('#07050a',x-2,y-1,5,9);box('#cfc3a6',x-1,y,3,7);box('#f1e8d0',x-1,y,1,7);box('#8d8268',x+1,y,1,7);
  flame(x,y,k);
}
function pauseCorners(x,y,w,h){
  const c='#8a6a3b';
  for(const [cx,cy,sx,sy] of [[x+7,y+7,1,1],[x+w-8,y+7,-1,1],[x+7,y+h-8,1,-1],[x+w-8,y+h-8,-1,-1]]){
    box(c,sx>0?cx:cx-5,cy,6,1);box(c,cx,sy>0?cy:cy-5,1,6);
  }
}
function drawPauseUI(){
  if(!paused){
    if(!canPause())return;
    const hot=pauseIconHit(mouse.x,mouse.y)&&!touchMode;
    ctx.globalAlpha=hot?1:.55;
    notched('#08070c',456,31,16,14);box(hot?'#8a6a3b':'#2a2e40',457,32,14,12);box('#12101a',458,33,12,10);
    box('#e4dfcd',461,35,2,6);box('#e4dfcd',466,35,2,6);
    ctx.globalAlpha=1;return;
  }
  const clock=performance.now()/1000,fade=ease(clamp((performance.now()-PAUSE.open)/160,0,1));
  const keep=time;time=clock;
  ctx.globalAlpha=fade;
  box('rgba(6,4,11,.56)',0,0,W,H);
  if(PAUSE.view==='controls'){drawControlsPanel();ctx.globalAlpha=1;time=keep;return}
  const x=120,y=30,w=240,h=214;
  box('rgba(0,0,0,.5)',x+4,y+6,w,h);
  notched('#08070c',x,y,w,h);notched('#4a4658',x+1,y+1,w-2,h-2);notched('#08070c',x+3,y+3,w-6,h-6);notched('#14111b',x+4,y+4,w-8,h-8);
  for(let k=0;k<44;k++)box(k%2?'rgba(255,255,255,.03)':'rgba(0,0,0,.25)',x+8+(k*37)%(w-17),y+8+(k*53)%(h-17),k%3?1:2,1);
  pauseCorners(x,y,w,h);
  pauseBanner(x+12,y+1);pauseBanner(x+w-20,y+1);
  const inSet=PAUSE.view==='settings';
  spacedText(inSet?'SETTINGS':'PAUSED',240,y+32,16,3,'#e4dcc4',null,1);
  box('#8a6a3b',x+34,y+42,w-68,1);box('#a52c35',238,y+40,4,5);box('#e0b866',239,y+41,2,3);
  if(!inSet){
    MENU.forEach(([label],i)=>{
      const on=PAUSE.i===i,t=menuTop(i),danger=PAUSE.confirm&&on&&(i===1||i===3);
      const it={id:'p'+i,x:PBTN.x,y:t,w:PBTN.w,h:PBTN.h};
      if(on){box(danger?'rgba(165,44,53,.16)':'rgba(224,184,102,.07)',it.x-3,t-2,it.w+6,it.h+4)}
      const ty=mnChrome(it,on,1);
      if(on&&danger){notched('#3a1618',it.x+3,ty+3,it.w-6,it.h-6);mnGem(it.x+9,ty+(it.h>>1),'#e0644e','#ffb0a0');mnGem(it.x+it.w-10,ty+(it.h>>1),'#e0644e','#ffb0a0')}
      text(danger?(i===1?'RESTART? PRESS AGAIN':'LEAVE? PRESS AGAIN'):label,240,ty+it.h/2+3.5,9.5,on?(danger?'#f0a090':'#f3e9cb'):'#a29c94');
    });
    const d=PAUSE.confirm&&(PAUSE.i===1||PAUSE.i===3)?'This ends the current run':MENU[PAUSE.i][1];
    text(d,240,y+192,8,'#a6a2b8');
  }else{
    PSET.forEach((it,i)=>{
      const on=PAUSE.si===i;
      if(on)box('rgba(224,184,102,.07)',it.x-3,it.y-2,it.w+6,it.h+4);
      mnRow(it,on);
    });
  }
  text(touchMode?'Tap an option':inSet?'Left / Right to adjust, Esc to go back':`${inputName(bound('up')[0])} / ${inputName(bound('down')[0])} or arrows, Enter to choose, Esc to resume`,240,y+205,7,'#7c7a90');
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const cx of [x+16,x+w-16])light(GLOW_WARM,cx,y+h-14,20,.14*flicker(cx));
  ctx.restore();ctx.globalAlpha=fade;
  pauseCandle(x+16,y+h-14,3);pauseCandle(x+w-16,y+h-14,7);
  ctx.globalAlpha=1;
  time=keep;
}
