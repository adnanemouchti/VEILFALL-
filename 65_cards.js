// Upgrade card screen: layout, pixel icons, hover and pick animations. Display only.
const CARD={w:132,h:190,y:50,xs:[28,174,320]};
const cardAt=(x,y)=>CARD.xs.findIndex(cx=>x>=cx&&x<=cx+CARD.w&&y>=CARD.y-6&&y<=CARD.y+CARD.h);
const PICK_TIME=.65;

// Each upgrade has its own accent, background tint and family tag.
const CARD_STYLE={
  sharp:   {tag:'BLADE',accent:'#cfe0f5',dark:'#4b5a76',tint:'#1b2333'},
  swift:   {tag:'STEP', accent:'#8cb8ff',dark:'#34518a',tint:'#17213a'},
  vitality:{tag:'RELIC',accent:'#f0606a',dark:'#7a1c28',tint:'#2a141c'},
  greater: {tag:'RELIC',accent:'#ff8f6b',dark:'#8a2f1c',tint:'#2c1816'},
  echo:    {tag:'BLADE',accent:'#ffd682',dark:'#8a6428',tint:'#2a2118'},
  quick:   {tag:'BLADE',accent:'#7fd9c9',dark:'#235e57',tint:'#12262a'},
  wind:    {tag:'RELIC',accent:'#a6ebb4',dark:'#2f6444',tint:'#15261f'}
};
// 13x13 pixel icons: x = accent, o = shade, w = highlight.
const ICONS={
  sharp:['...........ww','..........wxw','.........wxo.','........wxo..','.......wxo...','......wxo....','.o...wxo.....','.oo.wxo......','..oowo.......','...oo........','..xooo.......','.xx..oo......','xx...........'],
  swift:['.............','.............','.oo...w...w..','.......xx..xx','oooo....xx..x','.........xx..','.oooooo...xx.','.........xx..','oooo....xx..x','.......xx..xx','.oo...o...o..','.............','.............'],
  vitality:['......w......','.....wxo.....','....wxxxo....','...wxxxxxo...','..wwxxxxxoo..','..wxxxxxxxo..','..xxxxxxxxo..','..xxxxxxxoo..','...xxxxxoo...','....xxxoo....','.....xoo.....','......o......','.............'],
  greater:['.............','...w.....w...','..wxo...wxo..','.wxxxo.wxxxo.','.wxxxo.wxxxo.','.xxxoo.xxxoo.','..xoo...xoo..','...o..w..o...','.....wxo.....','....wxxxo....','.....xxo.....','......o......','.............'],
  echo:['....ooooo....','..oo.....oo..','.o..xxxxx..o.','.o.x.....x.o.','o.x..www..x.o','o.x.wxxxw.x.o','o.x.wxxxw.x.o','o.x.wxxxw.x.o','o.x..www..x.o','.o.x.....x.o.','.o..xxxxx..o.','..oo.....oo..','....ooooo....'],
  quick:['..ooooooooo..','..owwwwwwwo..','...xxxxxxx...','...o.xxx.o...','....o.x.o....','.....oxo.....','......x......','.....o.o.....','....o.x.o....','...o..x..o...','...o.xxx.o...','..oxxxxxxxo..','..ooooooooo..'],
  wind:['......ww.....','.....w..x....','........x....','.wxxxxxx.....','.............','oooooooooxx..','...........x.','.........x.x.','..........x..','wxxxxxx......','.......x.....','....x..x.....','.....xx......']
};

let cardLift=[0,0,0];
function startPickAnim(i){
  run.pickAnim={i,t:0,cards:run.cards.map(cardData)};
}
function cardAnimUpdate(){
  if(run.phase==='cards')cardLift=cardLift.map((v,i)=>toward(v,run.hover===i?1:0,DT*9));
  else{cardLift=[0,0,0];if(run.pickAnim){run.pickAnim.t+=DT;if(run.pickAnim.t>=PICK_TIME)run.pickAnim=null}}
}
const cardData=u=>({id:u.id,name:u.name,desc:u.desc,stat:u.stat(),taken:run.taken[u.id]||0,max:u.max,hp:player.hp,maxHp:player.maxHp});

function wrap(s,width,size){
  ctx.font=`600 ${size}px Georgia,serif`;const lines=[''];
  for(const word of s.split(' ')){const i=lines.length-1,next=lines[i]?lines[i]+' '+word:word;if(ctx.measureText(next).width>width&&lines[i])lines.push(word);else lines[i]=next}
  return lines;
}
const box=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
// Rectangle with stepped pixel corners.
function notched(c,x,y,w,h){box(c,x+3,y,w-6,h);box(c,x+1,y+1,w-2,h-2);box(c,x,y+3,w,h-6)}

function drawCard(d,x,y,i,hot){
  const s=CARD_STYLE[d.id],w=CARD.w,h=CARD.h,mid=x+w/2,step=Math.floor(time*8);
  box('rgba(0,0,0,.45)',x+4,y+6,w,h);                                   // drop shadow
  notched('#08070c',x,y,w,h);
  notched(hot?s.accent:s.dark,x+1,y+1,w-2,h-2);
  notched('#08070c',x+3,y+3,w-6,h-6);
  notched(s.tint,x+4,y+4,w-8,h-8);
  // worn stone speckle
  for(let k=0;k<46;k++)box(k%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.25)',x+6+(k*37)%(w-13),y+6+(k*53+d.id.length*11)%(h-13),k%3?1:2,1);

  // family tag and how many times it has been taken
  text(s.tag,x+10,y+14,7,s.accent,'left');
  for(let k=0;k<d.max;k++){const px=x+w-11-(d.max-1-k)*7;box('#08070c',px-1,y+8,6,6);box(k<d.taken?s.accent:'#37405a',px,y+9,4,4)}

  // icon alcove
  const ax=x+34,ay=y+18,aw=w-68;
  notched('#08070c',ax,ay,aw,50);notched(s.dark,ax+1,ay+1,aw-2,48);notched('#0e0c15',ax+2,ay+2,aw-4,46);
  box(s.tint,ax+5,ay+39,aw-10,4);box(s.dark,ax+9,ay+43,aw-18,2);      // pedestal
  const bob=hot?[0,-1,-2,-1][step%4]:0;
  ctx.save();ctx.translate(mid-19.5,ay+3+bob);ctx.scale(3,3);bitmap(ctx,ICONS[d.id],{x:s.accent,o:s.dark,w:'#ffffff'},0,0);ctx.restore();
  if(hot)for(let k=0;k<5;k++){const t=(time*.9+k*.21)%1;box(s.accent,Math.round(ax+6+(k*13)%(aw-12)),Math.round(ay+44-t*40),1,t<.6?2:1)}

  // name, description
  const nameSize=d.name.length>13?11:13;
  text(d.name,mid,y+83,nameSize,hot?'#fff3d0':'#e0b866');
  box(s.dark,x+16,y+89,w-32,1);box(s.accent,mid-2,y+87,4,5);box(s.tint,mid-1,y+89,2,1);
  wrap(d.desc,w-18,8.5).forEach((l,j)=>text(l,mid,y+103+j*11,8.5,'#e4dfcd'));

  // effect panel: now > after
  const py=y+132;
  box('#08070c',x+8,py,w-16,40);box(s.dark,x+8,py,w-16,1);
  const [label,before,after,hint]=d.stat;
  text(label,mid,py+10,7,'#aaa6bd');
  if(d.id==='vitality'||d.id==='greater'){
    const n=after,left=mid-(n*10-1)/2;
    for(let k=0;k<n;k++){
      const added=k>=before,full=added||k<d.hp;
      ctx.drawImage(full?shards.full:shards.empty,Math.round(left+k*10),py+15);
      if(added){const a=ctx.globalAlpha;ctx.globalAlpha=a*(step%4<2?.6:.25);ctx.drawImage(shards.flash,Math.round(left+k*10),py+15);ctx.globalAlpha=a}
    }
    text(`${before} > ${after}`,mid,py+36,8,'#a6ebd1');
  }else{
    text(String(before),mid-30,py+25,11,'#bdb9cc');
    const nudge=hot?step%3:0;                                            // pixel arrow
    for(let k=0;k<4;k++)box(s.accent,mid-3+k+nudge,py+18+k,1,7-2*k);box(s.accent,mid-8+nudge,py+20,5,3);
    text(String(after),mid+30,py+25,12,'#a6ebd1');
    if(hint)text(hint,mid,py+36,7,'#8d8aa0');
  }

  // number key
  const ky=y+h-14;
  box('#08070c',mid-8,ky-1,16,13);box(hot?s.accent:'#56607a',mid-7,ky,14,11);box(hot?'#ffffff':'#7c86a3',mid-7,ky,14,1);box('#222a38',mid-6,ky+2,12,8);
  text(String(i+1),mid,ky+9,8,hot?'#ffffff':'#d9d4c2');

  if(hot){
    // corner brackets that breathe, and a glint running along the top edge
    const o=3+(step%4<2?0:1);
    for(const [cx,cy,sx,sy] of [[x-o,y-o,1,1],[x+w+o,y-o,-1,1],[x-o,y+h+o,1,-1],[x+w+o,y+h+o,-1,-1]]){
      box('#fff3d0',cx,cy,9*sx,2*sy);box('#fff3d0',cx,cy,2*sx,9*sy);
    }
    const g=(time*110)%(w+40)-20;
    if(g>4&&g<w-10)box('#ffffff',Math.round(x+g),y+1,7,2);
  }
}

function cardBackdrop(alpha){
  ctx.globalAlpha=alpha;
  box('rgba(6,4,11,.86)',0,0,W,H);
  text('CHOOSE ONE',240,28,18,'#e0b866');
  for(const side of [-1,1]){box('#8a6a3b',240+side*70-(side<0?44:0),22,44,1);box('#e0b866',240+side*68-2,20,4,5)}
  text(run.cardNote||`Room ${run.index+1} cleared`,240,41,8,'#8d8aa0');
  ctx.globalAlpha=1;
}

function drawCards(){
  cardBackdrop(clamp(run.t/.3,0,1));
  drawRelic();                                   // current health stays visible while choosing
  run.cards.forEach((u,i)=>{
    const appear=clamp((run.t-i*.07)/.25,0,1);   // dealt in one after another
    const lift=cardLift[i],others=run.hover>=0&&run.hover!==i;
    ctx.globalAlpha=appear;
    const y=CARD.y+Math.round((1-appear)*24-lift*6);
    drawCard(cardData(u),CARD.xs[i],y,i,run.hover===i);
    if(others)box('rgba(6,4,11,.32)',CARD.xs[i],y,CARD.w,CARD.h);
    ctx.globalAlpha=1;
  });
  text(touchMode?'Tap a card':'Click a card or press 1, 2, 3',240,256,8.5,'#bdb9cc');
}

// Short flourish after choosing: the chosen card flashes and rises, the others fall away.
function drawPickAnim(){
  const a=run.pickAnim,k=a.t/PICK_TIME,fade=1-clamp((k-.55)/.45,0,1);
  cardBackdrop(1-clamp(k*1.6,0,1));
  a.cards.forEach((d,i)=>{
    const chosen=i===a.i;
    ctx.globalAlpha=chosen?fade:1-clamp(k*2.6,0,1);
    if(ctx.globalAlpha<=0)return;
    const x=CARD.xs[i],y=CARD.y+Math.round(chosen?-6-clamp((k-.4)/.6,0,1)*18:k*80);
    drawCard(d,x,y,i,chosen);
    if(chosen){
      if(a.t<.12){ctx.globalAlpha=.75*(1-a.t/.12);notched('#ffffff',x,y,CARD.w,CARD.h)}
      ctx.globalAlpha=fade;
      const s=CARD_STYLE[d.id];
      for(let n=0;n<16;n++){const ang=n/16*Math.PI*2,r=40+k*90;box(n%2?s.accent:'#fff3d0',Math.round(x+CARD.w/2+Math.cos(ang)*r*.9),Math.round(y+CARD.h/2+Math.sin(ang)*r*1.15),2,2)}
    }
  });
  ctx.globalAlpha=1;
}
