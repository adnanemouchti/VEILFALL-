// The Crimson Relic, HUD, upgrade cards and full-screen overlays.
const SHARD=['...ooo...','..ohhmo..','.ohhmmmo.','ohhmmmmdo','ohmmmmmdo','ommmmmddo','ommmmmddo','.ommmddo.','..omddo..','...odo...','....o....'];
const SHARD_COLORS={full:{o:'#23060b',h:'#ff8a7e',m:'#c5222f',d:'#7a0f20'},empty:{o:'#0b0a12',h:'#3a2a33',m:'#241a23',d:'#17111a'},flash:{o:'#ffffff',h:'#ffffff',m:'#ffe3d8',d:'#ffb4a0'}};
const RUNES=[['x.x','.x.','x.x','x..'],['.x.','xxx','.x.','.x.'],['xx.','x.x','xx.','x.x'],['x.x','xxx','..x','..x']];
const shards={};
function bitmap(g,rows,colors,x,y){rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(colors[ch]){g.fillStyle=colors[ch];g.fillRect(x+i,y+j,1,1)}}))}
for(const [name,colors] of Object.entries(SHARD_COLORS)){
  const c=document.createElement('canvas');c.width=9;c.height=11;bitmap(c.getContext('2d'),SHARD,colors,0,0);shards[name]=c;
}
let relic={flash:[],jolt:0};
function relicReset(){relic={flash:[],jolt:0}}
function relicDamage(hp,lost){for(let i=0;i<lost;i++)relic.flash[hp+i]=.45;relic.jolt=.25}
function relicUpdate(){relic.flash=relic.flash.map(v=>v?Math.max(0,v-DT):0);relic.jolt=Math.max(0,relic.jolt-DT)}
const isCritical=()=>player.hp>0&&player.hp<=2;

function drawRelic(){
  const p=player,n=p.maxHp;
  const jx=relic.jolt?Math.round(Math.sin(relic.jolt*90)*2):0,x=5+jx,y=5,w=n*10+13,h=23;
  const pulse=isCritical()?(Math.sin(time*7)+1)/2:0;
  const r=(c,a,b,cw,ch)=>{ctx.fillStyle=c;ctx.fillRect(a,b,cw,ch)};
  r('#08070c',x,y,w,h);r('#4a5168',x+1,y+1,w-2,h-2);r('#6e7793',x+1,y+1,w-2,1);r('#2b3043',x+1,y+h-3,w-2,2);
  r('#12101a',x+4,y+3,w-8,15);
  // worn notches in the stone
  for(let i=0;i<w-12;i+=17){r('#2b3043',x+7+i,y+1,2,1);r('#6e7793',x+13+i,y+h-4,1,1)}
  // bronze corner clasps
  for(const [cx,cy,sx,sy] of [[x,y,1,1],[x+w-1,y,-1,1],[x,y+h-1,1,-1],[x+w-1,y+h-1,-1,-1]]){
    for(let i=0;i<5;i++){r('#a07a43',cx+i*sx,cy,1,1);r('#a07a43',cx,cy+i*sy,1,1)}
    r('#e0b866',cx+sx,cy+sy,2*sx,1*sy);r('#6b4a2f',cx+sx,cy+2*sy,1*sx,1*sy);
  }
  // runes along the lower edge
  ctx.globalAlpha=.55+.45*pulse;
  for(let i=0;i<Math.floor((w-16)/12);i++)bitmap(ctx,RUNES[i%RUNES.length],{x:pulse>.5?'#ff6a5a':'#7fc9bd'},x+9+i*12,y+18);
  ctx.globalAlpha=1;
  for(let i=0;i<n;i++){
    const sx=x+7+i*10,sy=y+5,f=relic.flash[i]||0,full=i<p.hp;
    ctx.drawImage(full?shards.full:shards.empty,sx,sy);
    if(!full&&f>0){ctx.globalAlpha=Math.min(1,f/.3);ctx.drawImage(shards.flash,sx,sy-(f>.3?1:0));ctx.globalAlpha=1}
    if(full&&pulse){ctx.globalAlpha=pulse*.55;ctx.drawImage(shards.flash,sx,sy);ctx.globalAlpha=1}
  }
  if(pulse){ctx.strokeStyle=`rgba(255,70,60,${pulse*.9})`;ctx.lineWidth=1;ctx.strokeRect(x-.5,y-.5,w+1,h+1)}
}

function drawHud(){
  drawRelic();
  const ready=clamp(1-player.cool/dodgeCooldown(),0,1);
  ctx.fillStyle='#0d0a14';ctx.fillRect(7,30,54,5);ctx.fillStyle=ready>=1?'#8cb8ff':'#52618c';ctx.fillRect(8,31,Math.round(52*ready),3);
  // combo pips: lit for each hit landed in the current chain
  const lit=player.state==='attack'?player.combo+1:player.chain>0?player.combo+1:0;
  for(let i=0;i<3;i++){ctx.fillStyle='#0d0a14';ctx.fillRect(65+i*8,30,6,5);ctx.fillStyle=i<lit?(i===2?'#ffd682':'#d9edff'):'#37405a';ctx.fillRect(66+i*8,31,4,3)}
  if(ruinsOn()){text(tutorialOn()?'TRAINING HALL':`ROOM ${roomLabel()}`,472,15,9,'#b99a58','right');if(MAP_PHASES.includes(run.phase))text(touchMode?'TAP FOR MAP':`${bindNames('map',1)[0]||'-'} MAP`,472,262,7,'#5f5a70','right')}
  else text(`ROOM ${run.index+1} / ${planLength()}`,472,15,9,'#e0b866','right');
  const left=run.phase==='enter'&&!(ruinsOn()&&ruinsDone(run.index))?room.foes.length:alive().length+pending.length;
  if(roomKind()!=='boss'&&roomKind()!=='reaper'&&roomKind()!=='tutorial')text(left?`ENEMIES ${left}`:'CLEAR',472,27,8,left?'#d9d4c2':'#a6ebd1','right');
  drawJourneyTag();drawBossBar();drawValBar();drawGateHint();drawReaperHud();drawTutorialHint();drawTutorialArrow();
  if(run.banner&&run.phase!=='reaperintro'&&run.phase!=='reaperend'){
    const b=run.banner;ctx.globalAlpha=clamp(b.t/.4,0,1);
    if(b.big){box('#8a6a3b',96,69,56,1);box('#8a6a3b',328,69,56,1);box('#e0b866',152,67,4,5);box('#e0b866',324,67,4,5)}
    text(b.text,240,b.big?76:66,b.big?20:13,b.big?'#f0d28a':'#e0b866');
    if(b.sub)text(b.sub,240,b.big?91:79,9,'#bdb9cc');
    ctx.globalAlpha=1;
  }
}

const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function drawStats(){
  const s=run.stats;
  const fights=run.plan.filter(p=>p.foes.length||p.kind==='boss'||p.kind==='reaper').length;
  const rows=[['Rooms cleared',`${s.cleared} / ${fights}`],['Time',clock(s.time)],['Enemies slain',s.kills],['Damage dealt',s.damage],['Finishers landed',s.finishers],['Fragments lost',s.lost]];
  rows.forEach(([a,b],i)=>{text(a,160,104+i*13,9,'#8d8aa0','left');text(String(b),320,104+i*13,9,'#d9d4c2','right')});
  const names=UPGRADES.filter(u=>run.taken[u.id]).map(u=>u.name+(run.taken[u.id]>1?` x${run.taken[u.id]}`:''));
  if(run.remnant)names.push("Watcher's Remnant");
  wrap(names.length?names.join(', '):'No upgrades',360,8).forEach((l,i)=>text(l,240,192+i*11,8,'#e0b866'));
}
const endReady=()=>run.t>1.1;
function drawOverlay(){
  if(run.phase==='witch')drawWitch();
  else if(run.phase==='cards')drawCards();
  else if(run.pickAnim)drawPickAnim();
  else if((run.phase==='victory'||run.phase==='defeat')&&endReady()){
    ctx.fillStyle='rgba(8,5,13,.86)';ctx.fillRect(0,0,W,H);
    const win=run.phase==='victory';
    const classic=planLength()===5;
    const sealed=win&&(run.ending==='sealed'||run.ending==='reaper'),reap=win&&run.ending==='reaper',king=win&&run.ending==='valdrek';
    text(win?(king?'KING VALDREK HAS FALLEN':reap?'THE REAPER HAS VANISHED':sealed?'THE PASSAGE REMAINS SEALED':classic?'THE HALL IS STILL':'THE OATH IS BROKEN'):'THE VEIL TAKES YOU',240,64,sealed?18:24,win?(sealed?'#c9a85e':'#a6ebd1'):'#d14540');
    text(win?(king?'The false king is gone. The throne stands empty.':sealed?'The journey is not complete.':classic?'All five rooms cleared':'The Ashen Watcher has fallen'):`You fell in room ${ruinsOn()?roomLabel():run.index+1}`,240,82,9,'#d9d4c2');
    if(reap)text('The way onward remains sealed. Whatever lies beyond must wait.',240,93,7,'#8d8aa0');
    else if(sealed)text('The stone does not yield. Whatever lies beyond must wait.',240,93,7,'#8d8aa0');
    drawStats();
    text(touchMode?'Tap to start a new run':'Press R or click to start a new run',240,236,10,'#d9d4c2');
    if(!touchMode)text('Esc for the main menu',240,250,8,'#8d889c');
  }
  if(run.phase==='respawn'&&run.t>.7){
    const a=clamp((run.t-.7)/.5,0,1);
    ctx.globalAlpha=a;box('rgba(8,5,13,.55)',0,0,W,H);
    text('THE VEIL TAKES YOU',240,124,22,'#d14540');text('Even the fallen deserve another chance.',240,144,10,'#d9d4c2');
    ctx.globalAlpha=1;
  }
  if(run.fade>0){ctx.fillStyle=`rgba(5,4,9,${run.fade})`;ctx.fillRect(0,0,W,H)}
}

function draw(){
  ctx.setTransform(3,0,0,3,0,0);ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#0b0a12';ctx.fillRect(0,0,W,H);
  if(run.phase==='cutscene'){drawCutscene();return}
  if(run.phase==='menu'){drawMenu();return}
  ctx.save();ctx.translate(paused?0:(Math.random()*2-1)*shake,paused?0:(Math.random()*2-1)*shake);
  valCamBegin();
  ctx.drawImage(background,0,0);
  drawGates();
  drawStains();
  drawAmbient();
  drawReaperBack();
  drawTutorialWalls();
  drawWatcherArena();
  drawTelegraphs();
  if(valRoom())drawValFloorFx();
  const list=room.pillars.map(([x,y])=>[y,()=>ctx.drawImage(IMG.pillar,x-14,y-38)]);
  if(tutorialOn()&&run.tut)list.push([run.tut.y,drawTutorialDummy]);
  if(reaperOn()&&run.reaper)run.reaper.pillars.forEach((p,i)=>list.push([p.y,()=>drawRPillar(p,i)]));
  for(const [x,y] of room.braziers)list.push([y,()=>{
    const pulse=1+Math.sin(time*5+x)*.06;ctx.fillStyle='rgba(77,217,191,.04)';
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x,y-12,(30-i*8)*pulse,0,7);ctx.fill()}
    ctx.drawImage(IMG.brazier,(Math.floor(time*8+x)%4)*14,0,14,24,x-7,y-22,14,24)}]);
  list.push([player.y,drawPlayer]);
  for(const e of enemies)list.push([e.y,()=>drawEnemy(e)]);
  for(const f of fx)if(f.type==='g')list.push([f.y-.1,()=>sprite(IMG.body,f.frame,32,f.x,f.y,-11,f.flip,'#8ca6ff',.7,.45*f.life/f.max)]);
  for(const o of loreHere())list.push([o.kind==='slab'?o.y-30:o.y,()=>drawLoreObject(o)]);
  for(const h of shades)list.push([h.y,()=>drawShade(h)]);
  list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  if(valRoom())drawValDrops();
  drawTopFx();
  if(valRoom()){drawValHallFx();drawValLighting();drawValTop()}
  drawReaperPortals();
  bossFxTop();
  drawBolts();
  drawLorePrompt();
  valCamEnd();
  ctx.restore();
  const v=ctx.createRadialGradient(240,135,100,240,135,280);
  v.addColorStop(0,'rgba(0,0,5,0)');v.addColorStop(1,'rgba(0,0,5,.6)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  {const [tr,tg,tb,ta]=room.tone;ctx.fillStyle=`rgba(${tr},${tg},${tb},${ta})`;ctx.fillRect(0,0,W,H)}
  if(redFlash>0){
    const r=ctx.createRadialGradient(240,135,90,240,135,270);
    r.addColorStop(0,'rgba(190,15,15,0)');r.addColorStop(1,`rgba(190,15,15,${.65*redFlash/.4})`);ctx.fillStyle=r;ctx.fillRect(0,0,W,H);
  }
  drawHud();
  if(valRoom())drawValOverlay();
  if(run.phase==='bossintro')drawBossIntro();
  if(run.phase==='reaperintro')drawReaperIntro();
  if(run.phase==='reaperend')drawReaperEnd();
  drawToast();
  drawEndingScreens();
  drawOverlay();
  if(run.mapOpen)drawRuinsMap();
  drawPauseUI();
}
