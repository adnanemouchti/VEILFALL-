const PROG={j1:false,ng:false,journey:1};
function loadProg(p){
  if(!p||typeof p!=='object')return;
  const j1=p.j1===true,ng=j1&&p.ng===true;
  PROG.j1=j1;PROG.ng=ng;PROG.journey=ng&&p.journey===2?2:1;
}
function journeyUnlock(){
  const fresh=!PROG.ng;
  PROG.j1=true;PROG.ng=true;
  saveSettings();
  return fresh;
}
function journeySet(n){
  if(n===2&&!PROG.ng)return false;
  PROG.journey=n===2?2:1;
  saveSettings();
  return true;
}
const jr=()=>!!run&&run.journey>=2;

const J2_CACHE=new WeakMap();
function journeyDiff(d){
  if(!jr()||!d)return d;
  if(d.j2)return d;
  let o=J2_CACHE.get(d);
  if(!o){o={speed:d.speed*1.05,windup:Math.max(.88,d.windup*.96),hp:d.hp,rest:.78,j2:true};J2_CACHE.set(d,o)}
  return o;
}
function journeyReinforce(){
  if(!jr()||!room||room.foes.length<2)return;
  const kinds=room.foes.map(f=>f[0]).filter(k=>k!=='brute');
  if(!kinds.length)return;
  const base=room.foes[room.foes.length-1];
  const kind=kinds.includes('husk')?'stalker':kinds.includes('stalker')?'husk':kinds[0];
  pending.push({kind,x:clamp(480-base[1],44,436),y:clamp(base[2],72,206),at:16,when:1,note:null,wait:0});
}
function journeyBanner(){
  if(run.journey>=2)run.banner={text:'JOURNEY 2',sub:'The cycle begins anew',big:true,t:2.6};
}
function journeyStartRun(n){
  if(!journeySet(n))return false;
  tutorialSeen=false;
  setPause(false);keys.clear();
  mn.dirty=true;mn.intro=false;
  startRun();
  run.fade=1;
  journeyBanner();
  return true;
}
function drawJourneyTag(){
  if(!(PROG.ng||run.journey>=2))return;
  text(`JOURNEY ${run.journey}`,472,38,7,run.journey>=2?'#a8505a':'#5f5a70','right');
}

const JC_ITEMS=[
  {id:'jbegin',label:'BEGIN JOURNEY 2',x:140,y:182,w:200,h:24},
  {id:'jback',label:'BACK',x:140,y:212,w:200,h:24}
];
function jrow(it,sel){
  const y=mnChrome(it,sel,1);
  text(it.label,it.x+it.w/2,y+it.h/2+3.5,9.5,sel?'#f3e9cb':'#a29c94');
}
function drawJourneyConfirm(sel){
  ctx.fillStyle='rgba(5,3,8,.6)';ctx.fillRect(0,0,W,H);
  mnPanel(70,52,340,192,'BEGIN JOURNEY 2?');
  const L=['A new journey begins from the training hall.','The world, its bosses and your run upgrades reset.','Foes press harder and the final king is less patient.','Your record of Journey 1 is kept for good.'];
  L.forEach((s,i)=>text(s,240,98+i*14,8,i===3?'#d6b868':'#c9c4d6'));
  JC_ITEMS.forEach((it,i)=>jrow(it,sel===i));
}
