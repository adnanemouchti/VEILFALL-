const FOUNTAIN_HEAL=3;
const DARK='#0b0a12';
const witch={view:'menu',sel:0,t:0,pick:null,repl:null,msg:''};
const WITCH_LINE='You carry gifts from a kingdom that no longer remembers them. Would you like another?';

function fountainImage(){
  const c=document.createElement('canvas');c.width=60;c.height=46;const g=c.getContext('2d'),o=DARK;
  px(g,o,2,36,56,10);px(g,'#3b4054',3,37,54,7);px(g,'#565d76',3,37,54,1);px(g,'#2b3043',3,43,54,1);
  px(g,o,6,26,48,12);px(g,'#4d536b',7,27,46,10);px(g,'#666d88',7,27,46,2);px(g,'#2b3043',7,36,46,1);
  for(const [x,y] of [[12,31],[22,34],[40,32],[48,35],[30,30]])px(g,'#2b3043',x,y,2,1);
  px(g,'#8a6a3b',28,33,4,1);px(g,'#8a6a3b',29,32,2,3);px(g,'#7a2430',29,33,2,1);
  px(g,'#6fb8c8',10,29,40,4);px(g,'#a8e6ee',13,29,34,2);
  px(g,o,26,10,8,19);px(g,'#4d536b',27,11,6,17);px(g,'#666d88',27,11,2,17);px(g,'#2b3043',32,11,1,17);
  px(g,o,19,6,22,6);px(g,'#4d536b',20,7,20,4);px(g,'#666d88',20,7,20,1);px(g,'#6fb8c8',22,8,16,2);px(g,'#a8e6ee',24,8,12,1);
  px(g,'#8a6a3b',29,4,2,3);px(g,'#8a6a3b',28,5,4,1);
  return c;
}
function witchImage(){
  const c=document.createElement('canvas');c.width=48;c.height=52;const g=c.getContext('2d'),o=DARK;
  px(g,o,8,42,4,10);px(g,'#5a3d26',9,43,2,8);px(g,o,28,42,4,10);px(g,'#5a3d26',29,43,2,8);
  px(g,o,5,38,28,6);px(g,'#6b4a2f',6,39,26,3);px(g,'#8a6238',6,39,26,1);
  px(g,o,4,6,8,34);px(g,'#5a3d26',5,7,6,32);px(g,'#7a5330',5,7,1,32);px(g,'#3a2616',10,7,1,32);
  px(g,'#8a6238',4,4,3,3);px(g,'#8a6238',9,4,3,3);px(g,o,4,3,8,2);
  px(g,o,11,17,21,25);px(g,'#2d2146',12,18,19,23);px(g,'#41305f',13,19,3,21);px(g,'#1d1530',27,19,4,22);
  px(g,o,9,38,26,5);px(g,'#2d2146',10,39,24,3);px(g,'#41305f',10,39,24,1);
  px(g,o,13,6,15,13);px(g,'#241a38',14,7,13,11);px(g,'#33264f',14,7,13,2);
  px(g,'#7d6ea3',17,12,9,5);px(g,'#b9acd6',17,12,9,1);px(g,'#5a4d7e',17,16,9,1);
  px(g,'#d9c8ff',19,14,1,1);px(g,'#d9c8ff',23,14,1,1);
  px(g,'#41305f',22,26,10,4);px(g,'#c9b8a0',31,27,3,3);px(g,'#9a8a78',31,29,3,1);
  px(g,o,34,34,12,3);px(g,'#6b4a2f',35,34,10,2);px(g,o,37,36,3,16);px(g,'#5a3d26',38,37,1,14);
  px(g,o,34,28,11,6);px(g,'#7a2430',35,29,9,4);px(g,'#a52c35',35,29,9,1);
  px(g,o,35,24,9,5);px(g,'#2f4a5a',36,25,7,3);px(g,'#4f7a8a',36,25,7,1);
  px(g,'#cfc3a6',41,18,3,7);px(g,'#f1e8d0',41,18,1,7);px(g,o,40,17,5,1);
  return c;
}
function ashenImage(){
  const c=document.createElement('canvas');c.width=48;c.height=62;const g=c.getContext('2d'),o=DARK;
  px(g,o,2,54,44,8);px(g,'#3b4054',3,55,42,5);px(g,'#565d76',3,55,42,1);px(g,'#2b3043',3,59,42,1);
  px(g,o,8,44,28,12);px(g,'#4d536b',9,45,26,9);px(g,'#666d88',9,45,26,1);px(g,'#2b3043',9,53,26,1);
  px(g,o,22,24,16,24);px(g,'#3a1a22',23,25,14,22);px(g,'#52222c',24,25,3,22);px(g,'#26101a',33,27,3,19);
  px(g,o,10,22,20,24);px(g,'#4d536b',11,23,18,22);px(g,'#666d88',11,23,4,22);px(g,'#2b3043',25,23,4,22);
  px(g,'#8a6a3b',12,34,16,1);px(g,'#6b4a2f',12,35,16,1);
  px(g,o,6,20,12,10);px(g,'#565d76',7,21,10,8);px(g,'#7a8199',7,21,10,2);px(g,'#2b3043',7,28,10,1);
  px(g,o,13,6,16,17);px(g,'#4d536b',14,7,14,15);px(g,'#666d88',14,7,3,15);px(g,'#2b3043',25,7,3,15);
  px(g,'#666d88',19,3,4,5);px(g,o,19,2,4,2);
  px(g,o,16,13,10,3);px(g,'#07050a',17,14,8,1);
  px(g,o,34,10,6,46);px(g,'#8d8d9c',35,11,4,43);px(g,'#c9c9d6',35,11,1,43);px(g,'#565d76',38,11,1,43);
  px(g,o,30,22,14,4);px(g,'#8a6a3b',31,23,12,2);px(g,'#c49a52',31,23,12,1);
  px(g,o,35,6,4,6);px(g,'#6b4a2f',36,7,2,4);px(g,'#8a6a3b',34,5,6,2);
  px(g,'#3b4054',4,52,3,2);px(g,'#3b4054',40,53,3,2);
  return c;
}
function ashenCracks(){
  const c=document.createElement('canvas');c.width=48;c.height=62;const g=c.getContext('2d');
  for(const [x,y,w,h] of [[19,25,1,7],[20,31,2,1],[22,32,1,6],[14,27,1,5],[15,31,2,1],[26,36,1,6],[27,41,2,1],[36,16,1,12],[37,28,1,6],[16,46,6,1],[24,47,1,4],[19,38,1,5]])px(g,'#ff5a4a',x,y,w,h);
  return c;
}
const FOUNTAIN_IMG=fountainImage(),WITCH_IMG=witchImage(),ASHEN_IMG=ashenImage(),ASHEN_CRACKS=ashenCracks();
const GLOW_PALE=glow('150,225,240'),GLOW_VIOLET=glow('150,110,220');

function specialObjects(){
  const k=roomKind();
  if(k==='fountain')return [{id:'fountain',kind:'fountain',x:240,y:156,h:46,reach:16,py:52}];
  if(k==='witch')return [{id:'witch',kind:'witch',x:96,y:158,h:44,reach:22,py:48}];
  if(k==='shrine'&&run.plan[run.index].vrest)return [{id:'ashen',kind:'ashen',x:240,y:166,h:60,reach:14,py:62},valDoorObject()];
  if(k==='gate'||k==='shrine')return [{id:'ashen',kind:'ashen',x:240,y:166,h:60,reach:14,py:62}];
  return [];
}
const fountainUsed=()=>run.spent[run.index]==='fountain';
const witchSpent=()=>!!run.spent[run.index];
const shrineLit=()=>{const k=roomKind();if(ruinsOn())return k==='shrine'||(k==='gate'&&!!rs(run.index).lit);return !!run.shrineLit&&k==='gate'};
function specialSpent(o){
  if(o.kind==='fountain')return fountainUsed();
  if(o.kind==='witch')return witchSpent();
  if(o.kind==='vdoor')return valDoorSpent();
  if(o.kind==='ashen')return !shrineLit();
  return false;
}
function specialOpen(o){
  if(o.kind==='fountain'){useFountain(o);return true}
  if(o.kind==='witch'){openWitch();return true}
  if(o.kind==='vdoor'){valOpenDoor();return true}
  if(o.kind==='ashen'){useShrine(o);return true}
  return false;
}
function showToast(title,text){run.toast={title,text,t:0,dur:TOAST_TIME}}
function useFountain(o){
  if(fountainUsed())return;
  if(player.hp>=player.maxHp){showToast('THE FORGOTTEN FOUNTAIN','The pale water stirs, but you are already whole. It will wait for you.');play('ui',.35);return}
  const got=healPlayer(FOUNTAIN_HEAL);
  run.spent[run.index]='fountain';
  number(player.x,player.y-26,'+'+got,'#bff3ff',true);
  ring(o.x,o.y-20,34,'#bff3ff',.5);ring(player.x,player.y-8,22,'#bff3ff',.4);
  for(let i=0;i<14;i++)fx.push({type:'p',x:o.x+rand(-14,14),y:o.y-22,vx:rand(-10,10),vy:rand(-70,-30),life:.9,max:.9,color:'#cdf3f8'});
  showToast('THE FORGOTTEN FOUNTAIN','The pale water closes your wounds. It will not rise for you again.');
}
function shrineLight(){
  run.shrineLit=true;run.shrineAt=time;if(ruinsOn())rs(run.index).lit=true;
  ring(240,150,40,'#d4464e',.7);burst(240,150,'#ff5a4a',16,60);
}
function useShrine(o){
  if(!shrineLit())return;
  const first=ruinsOn()?!rs(run.index).used:!run.checkpoint;
  if(first){
    run.checkpoint={idx:run.index};run.openT=run.t;if(ruinsOn())rs(run.index).used=true;
    run.banner={text:'CHECKPOINT ESTABLISHED',big:true,t:2.2};
    ring(o.x,o.y-30,50,'#ff5a4a',.7);ring(o.x,o.y-30,30,'#ffd682',.5);burst(o.x,o.y-30,'#ff7a5a',22,80);
    play('gate',.5);play('heal',.4);shake=Math.max(shake,2);
  }else play('ui',.35);
  if(ruinsOn()&&roomKind()==='shrine')showToast('THE LAST VIGIL','Rest here. What waits beyond will not be kind.');
  else showToast('THE ASHEN SHRINE','Even the fallen deserve another chance.');
}
function drawSpecialObject(o){
  if(o.kind==='fountain'){
    const used=fountainUsed(),a=used?.2:1;
    ctx.drawImage(FOUNTAIN_IMG,o.x-30,o.y-45);
    ctx.globalAlpha=used?.45:.85;
    for(let k=0;k<7;k++){
      const sx=o.x-20+((k*9+Math.floor(time*3+k))%38),sy=o.y-45+29+(k%3);
      px(ctx,'#e8fbff',sx,sy,2,1);
    }
    if(!used)px(ctx,'#cdf3f8',o.x-1+Math.floor(time*8)%2,o.y-45+11,1,16);
    ctx.globalAlpha=1;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.34*a*(.85+.15*Math.sin(time*2));
    ctx.drawImage(GLOW_PALE,o.x-52,o.y-62,104,78);ctx.restore();
    if(!used)for(let k=0;k<5;k++){
      const t=(time*.5+k*.2)%1;
      ctx.globalAlpha=(1-t)*.8;px(ctx,'#cdf3f8',o.x-16+k*8+Math.sin(time*2+k)*3,o.y-30-t*26,1,1);
    }
    ctx.globalAlpha=1;
    return true;
  }
  if(o.kind==='witch'){
    ctx.drawImage(WITCH_IMG,o.x-24,o.y-51);
    flame(o.x+19,o.y-33,5);
    ctx.save();ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.22*flicker(o.x);ctx.drawImage(GLOW_WARM,o.x-2,o.y-60,46,34);
    ctx.globalAlpha=.16+.06*Math.sin(time*1.4);ctx.drawImage(GLOW_VIOLET,o.x-34,o.y-70,68,54);
    ctx.restore();
    for(let k=0;k<4;k++){
      const t=(time*.35+k*.25)%1;
      ctx.globalAlpha=Math.sin(t*3.14)*.7;px(ctx,'#cdb8ff',o.x-14+k*9+Math.sin(time+k)*4,o.y-30-t*30,1,1);
    }
    ctx.globalAlpha=1;
    return true;
  }
  if(o.kind==='vdoor'){drawValDoorObject(o);return true}
  if(o.kind==='ashen'){
    const lit=shrineLit(),k=lit?clamp((time-run.shrineAt)/1.2,0,1):0;
    ctx.drawImage(ASHEN_IMG,o.x-24,o.y-60);
    if(lit){
      const pulse=.65+.35*Math.sin(time*3);
      ctx.globalAlpha=k*(.55+.45*pulse);ctx.drawImage(ASHEN_CRACKS,o.x-24,o.y-60);
      ctx.globalAlpha=k;px(ctx,'#ff5a4a',o.x-6,o.y-47,2,1);px(ctx,'#ff5a4a',o.x-1,o.y-47,2,1);
      ctx.globalAlpha=1;
      ctx.save();ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.32*k*pulse;ctx.drawImage(GLOW_RED,o.x-40,o.y-76,80,60);
      ctx.globalAlpha=.4*k;ctx.drawImage(GLOW_RED,o.x-14,o.y-52,28,20);
      ctx.restore();
      for(let n=0;n<8;n++){
        const t=(time*.45+n*.125)%1;
        ctx.globalAlpha=(1-t)*k;px(ctx,n%2?'#ff7a5a':'#ffb066',o.x-20+n*5+Math.sin(time*2+n*2)*3,o.y-4-t*44,1,1);
      }
      ctx.globalAlpha=1;
      if(run.checkpoint)px(ctx,'#e0b866',o.x-1,o.y-66,2,2);
    }
    return true;
  }
  return false;
}
function paintSpecialRoom(g){
  const k=room.kind;
  if(k==='valdrek'){paintValdrekHall(g);return}
  if(k==='shrine'&&run.plan[room.idx]&&run.plan[room.idx].vrest){paintVrestRoom(g);return}
  if(k==='fountain'){
    for(let a=0;a<6.3;a+=.03){
      px(g,'rgba(120,200,215,.35)',240+Math.cos(a)*44,150+Math.sin(a)*28,1,1);
      px(g,'rgba(120,200,215,.2)',240+Math.cos(a)*52,150+Math.sin(a)*33,1,1);
    }
  }else if(k==='witch'){
    px(g,'#0b0a12',52,128,100,56);px(g,'#4a1a26',54,130,96,52);px(g,'#5c2230',54,130,96,2);
    px(g,'#8a6a3b',58,134,88,1);px(g,'#8a6a3b',58,177,88,1);px(g,'#8a6a3b',58,134,1,44);px(g,'#8a6a3b',145,134,1,44);
    for(let i=0;i<6;i++)px(g,'#7a2a3a',64+i*13,150+(i%2?4:0),5,5);
    px(g,'#0b0a12',44,84,22,10);px(g,'#7a2430',45,85,20,3);px(g,'#2f4a5a',45,88,20,3);px(g,'#5a4a2a',45,91,20,2);
    px(g,'#cfc3a6',60,80,3,5);px(g,'#f1e8d0',60,80,1,5);
    px(g,'#0b0a12',128,196,14,12);px(g,'#3a4a58',129,197,12,10);px(g,'#6f8aa0',129,197,12,1);px(g,'#8d9fb4',133,200,2,3);
    px(g,'#0b0a12',60,206,10,8);px(g,'#cdbfa0',61,207,8,6);px(g,'#0b0a12',63,209,1,1);px(g,'#0b0a12',66,209,1,1);
  }else if(k==='reaper'){
    paintReaperArena(g);
  }else if(k==='boss'){
    if(ruinsOn())paintWatcherArena(g);else paintArena(g);
  }else if(k==='gate'||k==='shrine'){
    for(let a=0;a<6.3;a+=.025){
      px(g,'rgba(170,40,50,.5)',240+Math.cos(a)*40,166+Math.sin(a)*24,1,1);
      px(g,'rgba(90,70,80,.5)',240+Math.cos(a)*46,166+Math.sin(a)*28,1,1);
    }
  }
}
function drawGateHint(){
  const rk=roomKind();
  if((rk!=='gate'&&rk!=='shrine')||!shrineLit()||(ruinsOn()?rs(run.index).used:run.checkpoint)||run.phase!=='exit')return;
  ctx.globalAlpha=.65+.35*Math.sin(time*4);
  text(touchMode?'TAP THE ASHEN SHRINE':`PRESS ${bindNames('interact',1)[0]||'-'} AT THE ASHEN SHRINE`,240,246,9,'#f0b090');
  ctx.globalAlpha=1;
}

const REVERT={
  sharp:()=>{mods.damage=Math.round(mods.damage*100-15)/100},
  swift:()=>{mods.dodge/=.8},
  vitality:()=>{player.maxHp-=1;player.hp=Math.max(1,Math.min(player.hp,player.maxHp))},
  greater:()=>{player.maxHp-=2;player.hp=Math.max(1,Math.min(player.hp,player.maxHp))},
  echo:()=>{mods.echo=Math.max(0,mods.echo-1)},
  quick:()=>{mods.recovery=Math.round(mods.recovery*100+18)/100},
  wind:()=>{mods.wind=false}
};
const ownedUpgrades=()=>UPGRADES.filter(u=>(run.taken[u.id]||0)>0);
function replacementPool(old){
  return UPGRADES.filter(u=>u.id!==old.id&&(run.taken[u.id]||0)<u.max);
}
function swapUpgrade(old,repl){
  if(!old||!repl||(run.taken[old.id]||0)<1||(run.taken[repl.id]||0)>=repl.max)return false;
  REVERT[old.id]();run.taken[old.id]--;if(!run.taken[old.id])delete run.taken[old.id];
  repl.apply();run.taken[repl.id]=(run.taken[repl.id]||0)+1;
  return true;
}
function openWitch(){
  if(witchSpent()||run.phase==='witch')return;
  Object.assign(witch,{view:'menu',sel:0,t:0,pick:null,repl:null,msg:''});
  run.phase='witch';run.t=0;keys.clear();play('ui',.4);
}
function witchItems(){
  if(witch.view==='menu')return [
    {id:'gift',x:100,y:112,w:280,h:36,label:'A GIFT WITHOUT PRICE',sub:'One new blessing, freely given'},
    {id:'bargain',x:100,y:154,w:280,h:36,label:'THE UNCERTAIN BARGAIN',sub:'Trade a blessing for a stranger one'},
    {id:'leave',x:170,y:200,w:140,h:26,label:'LEAVE',sub:''}];
  if(witch.view==='pick')return ownedUpgrades().map((u,i)=>({id:u.id,x:110,y:78+i*24,w:260,h:21,label:u.name+(run.taken[u.id]>1?'  x'+run.taken[u.id]:''),sub:''}))
    .concat([{id:'back',x:190,y:78+ownedUpgrades().length*24+4,w:100,h:21,label:'BACK',sub:''}]);
  return [{id:'accept',x:96,y:214,w:130,h:26,label:'ACCEPT',sub:''},{id:'back',x:254,y:214,w:130,h:26,label:'BACK',sub:''}];
}
function witchBack(){
  if(witch.view==='confirm'){witch.view='pick';witch.sel=0;witch.repl=null}
  else if(witch.view==='pick'){witch.view='menu';witch.sel=1}
  else witchChoose('leave');
  witch.msg='';
}
function witchChoose(id){
  play('ui',.5);
  if(witch.view==='menu'){
    if(id==='leave'){run.phase='exit';run.t=Math.max(run.t,.6);keys.clear();return}
    if(id==='gift'){
      const cards=rollCards();
      if(!cards.length){witch.msg='She has nothing left to give.';return}
      run.cards=cards;run.cardNote='A GIFT FROM THE VEILED ONE';run.phase='cards';run.t=0;run.hover=-1;return;
    }
    if(!ownedUpgrades().length){witch.msg='You carry nothing she can take.';return}
    witch.view='pick';witch.sel=0;witch.msg='';return;
  }
  if(witch.view==='pick'){
    if(id==='back'){witchBack();return}
    const old=UPGRADES.find(u=>u.id===id),pool=replacementPool(old);
    if(!old||!pool.length){witch.msg='Nothing she holds could take its place.';return}
    witch.pick=old;witch.repl=pool[Math.floor(Math.random()*pool.length)];witch.view='confirm';witch.sel=0;witch.msg='';return;
  }
  if(id==='back'){witchBack();return}
  if(swapUpgrade(witch.pick,witch.repl)){
    run.spent[run.index]='bargain';
    ring(player.x,player.y-8,30,'#cdb8ff',.5);burst(player.x,player.y-10,'#cdb8ff',16,60);play('pick',.5);
    showToast('THE UNCERTAIN BARGAIN',`${witch.pick.name} is gone. ${witch.repl.name} takes its place.`);
    run.phase='exit';run.t=Math.max(run.t,.6);keys.clear();
  }else witch.msg='The bargain slips away.';
}
function witchKey(code){
  const items=witchItems(),n=items.length;
  if(code==='Escape'){witchBack();return}
  if(code==='ArrowUp'||code==='KeyW')witch.sel=(witch.sel+n-1)%n;
  else if(code==='ArrowDown'||code==='KeyS')witch.sel=(witch.sel+1)%n;
  else if((code==='ArrowLeft'||code==='ArrowRight'||code==='KeyA'||code==='KeyD')&&witch.view==='confirm')witch.sel=1-witch.sel;
  else if(code==='Enter'||code==='Space'||code==='KeyE')witchChoose(items[Math.min(witch.sel,n-1)].id);
}
function witchAt(x,y){return witchItems().findIndex(it=>x>=it.x&&x<=it.x+it.w&&y>=it.y&&y<=it.y+it.h)}
function witchHover(){const i=witchAt(mouse.x,mouse.y);if(i>=0)witch.sel=i;cv.style.cursor=i>=0?'pointer':''}
function witchPointer(){
  const i=witchAt(mouse.x,mouse.y);
  if(i>=0&&run.t>.25){witch.sel=i;witchChoose(witchItems()[i].id)}
}
function drawWitch(){
  const a=clamp(run.t/.25,0,1);
  ctx.globalAlpha=a;
  box('rgba(6,4,11,.88)',0,0,W,H);
  spacedText('THE VEILED ONE',240,40,16,3,'#e4dcc4',null,1);
  box('#5a4a7e',150,48,180,1);box('#cdb8ff',238,46,4,5);
  const sub=witch.view==='menu'?WITCH_LINE:witch.view==='pick'?'Which of your gifts will you set on the table?':'She turns it over in her pale fingers.';
  wrap(sub,340,10).forEach((l,i)=>text(l,240,66+i*13,10,'#c8bfe0'));
  witchItems().forEach((it,i)=>{
    const on=witch.sel===i,c=mnChrome(it,on,1);
    if(it.sub){text(it.label,it.x+it.w/2,c+14,10,on?'#f3e9cb':'#c4bda8');text(it.sub,it.x+it.w/2,c+26,7.5,on?'#cfc3a6':'#8d889c')}
    else text(it.label,it.x+it.w/2,c+it.h/2+3.5,9.5,on?'#f3e9cb':'#a29c94');
  });
  if(witch.view==='confirm'){
    const rows=[[witch.pick,'TAKEN',50],[witch.repl,'GIVEN',270]];
    rows.forEach(([u,tag,x])=>{
      notched('#08070c',x,100,160,96);notched(tag==='TAKEN'?'#7a1c28':'#2f6444',x+1,101,158,94);notched('#14111b',x+3,103,154,90);
      text(tag,x+80,117,8,tag==='TAKEN'?'#f0606a':'#a6ebb4');
      text(u.name,x+80,138,12,'#e4dcc4');box('#4a4658',x+20,144,120,1);
      wrap(u.desc,136,8.5).forEach((l,j)=>text(l,x+80,160+j*11,8.5,'#bdb9cc'));
    });
    for(let k=0;k<5;k++)box('#e0b866',221+k,146+k,1,9-2*k);box('#e0b866',214,148,7,5);
    text('The old gift is kept until you accept.',240,206,7.5,'#8d889c');
  }
  if(witch.msg)text(witch.msg,240,witch.view==='menu'?244:256,9,'#e0a090');
  ctx.globalAlpha=1;
}
