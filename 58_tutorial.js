let tutorialSeen=false;
const TUT_HP=60,TUT_POS=[240,152];
const tutorialOn=()=>ruinsOn()&&!!run.plan[run.index]&&run.plan[run.index].kind==='tutorial';

function tutorialNode(id){
  return {id,idx:id,sec:0,gx:2,gy:1,main:false,mi:-1,doors:{N:0,E:null,S:null,W:null},virt:{S:'origin'},ruins:true,kind:'tutorial',label:'TRAINING',name:'THE TRAINING HALL',
    base:0,foes:[],diff:null,lore:[],
    layout:{base:0,tone:[40,60,70,.03],pillars:[],braziers:[[92,52],[388,52]],puddles:[[60,196,60,30],[360,196,60,30]],bones:[[420,222],[46,120]]}};
}
function tutorialAttach(){
  const id=run.plan.length;
  run.plan.push(tutorialNode(id));
  run.tutId=id;
  tutorialSeen=true;
  return id;
}
function tutorialFresh(){
  return {hp:TUT_HP,max:TUT_HP,x:TUT_POS[0],y:TUT_POS[1],state:'idle',flash:0,wob:0,wobDir:1,hits:0,open:false,t:0};
}
function tutorialEnter(){
  run.tut=tutorialFresh();
  tutorialSolids();
}
function tutorialSolids(){
  const T=run.tut,base=room.solidBase||(room.solidBase=room.solid);
  room.solid=T.state==='idle'?base.concat([[T.x,T.y-2,9]]):base;
}
function tutorialStep(){
  const T=run.tut;if(!T)return;
  T.t+=DT;T.flash=Math.max(0,T.flash-DT*4);T.wob=Math.max(0,T.wob-DT*2.2);
}
function tutorialStrike(p,c){
  const T=run.tut;if(!T||T.state!=='idle'||p.hitSet.has(T))return;
  if(!arcContains(p.x,p.y,p.dir,c.reach,c.arc*Math.PI/180,T.x,T.y-10,12))return;
  p.hitSet.add(T);
  const dmg=swingDamage(p.combo);
  T.hp=Math.max(0,T.hp-dmg);T.flash=1;T.wob=1;T.wobDir=Math.cos(p.dir)>=0?1:-1;T.hits++;
  spark(T.x-Math.cos(p.dir)*5,T.y-14-Math.sin(p.dir)*5,p.dir,c.finisher?1.6:1);
  burst(T.x,T.y-16,'#d9b66a',c.finisher?10:5,60);number(T.x,T.y-44,dmg,c.finisher?'#ffd682':'#ffeab3',c.finisher);
  play('hit',.6);shake=Math.max(shake,c.finisher?3:1.2);freeze=Math.max(freeze,c.finisher?.09:.045);
  if(c.finisher)run.stats.finishers++;
  if(T.hp<=0)tutorialBreak();
}
function tutorialBreak(){
  const T=run.tut;
  T.state='broken';T.open=true;T.t=0;
  tutorialSolids();
  ring(T.x,T.y-14,44,'#ffe29a',.55);burst(T.x,T.y-14,'#d9b66a',24,100);burst(T.x,T.y-10,'#6b4a2a',16,80);
  play('kill',.6);play('gate',.5);shake=Math.max(shake,4);freeze=Math.max(freeze,.1);
  run.banner={text:'THE WAY IS OPEN',sub:'Go north into the ruins',big:true,t:2.6};
}

function drawTutorialDummy(){
  const T=run.tut;if(!T)return;
  const x=T.x,y=T.y;
  if(T.state==='broken'){
    px(ctx,'rgba(0,0,0,.4)',x-13,y+1,26,4);
    const cols=['#4a3320','#6b4a2a','#8a6a3b','#c9a85e'];
    for(let k=0;k<8;k++){
      const dx=((k*37)%24)-12,dy=((k*13)%7)-3,w=3+k%4,h=2+k%2;
      px(ctx,'#0b0a12',x+dx-1,y+dy-1,w+2,h+2);px(ctx,cols[k%4],x+dx,y+dy,w,h);
    }
    return;
  }
  const ang=T.wob>0?Math.sin(T.t*34)*.12*T.wob*T.wobDir:0;
  px(ctx,'rgba(0,0,0,.45)',x-13,y,26,4);
  ctx.save();
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.15*Math.sin(time*4);ctx.drawImage(GLOW_WARM,x-34,y-64,68,68);
  ctx.restore();
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  const R=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  R(-10,-5,20,6,'#0b0a12');R(-9,-4,18,4,'#6b4a2a');R(-9,-4,18,1,'#8a6a3b');
  R(-3,-36,6,34,'#0b0a12');R(-2,-35,4,32,'#8a6a3b');R(-2,-35,1,32,'#b58f52');
  R(-15,-30,30,6,'#0b0a12');R(-14,-29,28,4,'#6b4a2a');R(-14,-29,28,1,'#8a6a3b');
  R(-9,-34,18,22,'#0b0a12');R(-8,-33,16,20,T.flash>.3?'#fff2c8':'#c9a85e');R(-8,-33,16,2,'#e0c47a');R(7,-33,1,20,'#8a6a3b');
  R(-5,-30,10,2,'#8a6a3b');R(-5,-22,10,1,'#8a6a3b');
  R(-6,-30,12,12,'#0b0a12');
  R(-5,-29,10,10,'#e8dfc4');R(-4,-28,8,8,'#c2453a');R(-3,-27,6,6,'#e8dfc4');R(-1,-25,2,2,'#c2453a');
  R(-6,-46,12,12,'#0b0a12');R(-5,-45,10,10,'#a98a52');R(-5,-45,10,2,'#c9a85e');R(-3,-42,2,2,'#2b1d12');R(1,-42,2,2,'#2b1d12');R(-2,-38,4,1,'#2b1d12');
  ctx.restore();
  if(T.flash>0){ctx.globalAlpha=T.flash*.35;px(ctx,'#ffffff',x-8,y-46,16,44);ctx.globalAlpha=1}
  const w=Math.round(24*clamp(T.hp/T.max,0,1));
  px(ctx,'#08070c',x-14,y+6,28,5);px(ctx,'#3a3044',x-13,y+7,26,3);px(ctx,'#16111c',x-12,y+8,24,1);px(ctx,'#e0b866',x-12,y+8,w,1);px(ctx,'#c2453a',x-12,y+7,w,1);
}
function drawTutorialArrow(){
  const T=run.tut;if(!T||T.state!=='idle')return;
  const b=Math.floor(time*4)%2,x=T.x,y=T.y-68-b;
  ctx.fillStyle='#ffe29a';
  for(let k=0;k<5;k++){ctx.fillRect(x-4+k,y+k,9-k*2,1)}
  ctx.fillRect(x-1,y-5,3,5);
  text('TRAINING DUMMY',x,y-9,8,'#ffe29a');
}
function plaqueLines(a){
  const n=bindNames(a,2);
  if(!n.length)return ['UNBOUND'];
  const one=n.join('  /  ');
  return one.length<=20?[one]:n;
}
function plaque(cx,title,lines){
  const w=88,h=34,x=cx-w/2,y=54;
  px(ctx,'rgba(0,0,0,.4)',x,y+h+1,w,3);
  px(ctx,'#0b0a12',x-1,y-1,w+2,h+2);px(ctx,'#2b3043',x,y,w,h);px(ctx,'#4d536b',x,y,w,1);px(ctx,'#1c1f2c',x,y+h-1,w,1);
  px(ctx,'#0b0a12',x+2,y+2,2,2);px(ctx,'#0b0a12',x+w-4,y+2,2,2);px(ctx,'#0b0a12',x+2,y+h-4,2,2);px(ctx,'#0b0a12',x+w-4,y+h-4,2,2);
  text(title,cx,y+11,8,'#e0b866');
  px(ctx,'#8a6a3b',x+10,y+14,w-20,1);
  lines.forEach((s,i)=>text(s,cx,y+23+i*8,7,'#d9d4c2'));
}
function drawTutorialWalls(){
  if(!tutorialOn())return;
  if(touchMode){
    plaque(60,'MOVE',['LEFT STICK']);
    plaque(150,'ATTACK',['ATTACK BUTTON']);
    plaque(330,'DASH',['DASH BUTTON']);
    plaque(420,'MAP',['TAP TOP RIGHT']);
  }else{
    plaque(60,'MOVE',[moveLabel()]);
    plaque(150,'ATTACK',plaqueLines('attack'));
    plaque(330,'DASH',plaqueLines('dash'));
    plaque(420,'MAP',plaqueLines('map'));
  }
}
function drawTutorialHint(){
  if(!tutorialOn()||!run.tut)return;
  const T=run.tut;
  if(run.phase==='fadeout'||run.mapOpen)return;
  ctx.globalAlpha=.65+.35*Math.sin(time*4);
  if(T.state==='idle')text('STRIKE THE DUMMY TO OPEN THE DOOR',240,246,9,'#ffe29a');
  else text('THE DOOR IS OPEN',240,246,9,'#a6ebd1');
  ctx.globalAlpha=1;
}
