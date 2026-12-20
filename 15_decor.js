const DECOR=[
  {niches:[148,332],chains:[190,296],banners:[118,362],candles:[[22,58,3],[455,236,2],[24,150,1]],rubble:[[444,84],[38,214]],ring:[240,150,34]},
  {niches:[96,384],chains:[188,292],banners:[],candles:[[454,60,3],[23,238,2],[457,150,1]],rubble:[[36,76],[430,226],[240,238]],ring:null},
  {niches:[112,368],chains:[160,320,196],banners:[284],candles:[[22,62,2],[456,64,2],[22,236,3]],rubble:[[448,232],[210,66]],ring:[240,108,30]},
  {niches:[94,386],chains:[132,348],banners:[200,280],candles:[[23,120,2],[456,196,3],[100,250,1]],rubble:[[40,64],[436,68],[290,236]],ring:[240,156,40]},
  {niches:[90,390],chains:[190,290],banners:[168,312],candles:[[22,66,3],[457,66,3],[23,236,2],[456,236,2]],rubble:[[190,70],[300,240],[44,170]],ring:[240,150,48]}
];
const decor=()=>DECOR[room.base];
const seeded=s=>()=>(s=(s*48271)%2147483647)/2147483647;
const px=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const glow=rgb=>{
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const r=g.createRadialGradient(32,32,2,32,32,32);
  r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.45,`rgba(${rgb},.45)`);r.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=r;g.fillRect(0,0,64,64);return c;
};
const GLOW_WARM=glow('255,150,60'),GLOW_COLD=glow('77,217,191');
const nicheFlames=()=>decor().niches.map(x=>[x+3,24]);
const candleSet=([x,y,n])=>[[0,0,7],[5,2,4],[-4,3,3]].slice(0,n).map(([dx,dy,h])=>[x+(x>240?-dx:dx),y+dy,h]);

function paintFloor(g){
  const rnd=seeded(room.seed*977+5),d=decor();
  for(let i=0;i<4;i++)rnd();
  const spot=()=>[24+rnd()*432,52+rnd()*194];
  for(let n=0;n<11;n++){
    const [cx,cy]=spot(),rx=7+rnd()*15,ry=3+rnd()*7;
    for(let k=0;k<rx*ry*.8;k++){
      const a=rnd()*7,r=Math.sqrt(rnd());
      px(g,rnd()<.65?'rgba(8,6,8,.30)':'rgba(92,72,52,.22)',cx+Math.cos(a)*r*rx,cy+Math.sin(a)*r*ry,rnd()<.3?2:1,1);
    }
  }
  for(let k=0;k<260;k++){
    const t=rnd(),y=48+t*204,x=240+Math.sin(t*5+room.seed)*9+(rnd()-.5)*30*rnd();
    px(g,'rgba(150,152,170,.09)',x,y,rnd()<.4?3:2,1);
  }
  if(d.ring){
    const [cx,cy,r]=d.ring;
    for(const rr of [r,r-5])for(let k=0;k<rr*5;k++){
      const a=k/(rr*5)*Math.PI*2;
      if(rnd()<.62)px(g,'rgba(138,142,168,.17)',cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.62);
    }
    for(let k=0;k<8;k++){
      const a=k/8*Math.PI*2+.39,x=cx+Math.cos(a)*(r+5),y=cy+Math.sin(a)*(r+5)*.62;
      px(g,'rgba(138,142,168,.18)',x-1,y,3,1);px(g,'rgba(138,142,168,.18)',x,y-1,1,3);
    }
  }
  for(let n=0;n<12;n++){
    let [x,y]=spot(),a=rnd()*7;
    const steps=7+Math.floor(rnd()*12);
    for(let k=0;k<steps;k++){
      px(g,'rgba(5,5,10,.55)',x,y);px(g,'rgba(130,140,170,.13)',x,y+1);
      if(k===Math.floor(steps/2)){let bx=x,by=y;const b=a+(rnd()<.5?1:-1);for(let j=0;j<4;j++){bx+=Math.cos(b);by+=Math.sin(b)*.8;px(g,'rgba(5,5,10,.42)',bx,by)}}
      a+=(rnd()-.5)*1.1;x=clamp(x+Math.cos(a),18,461);y=clamp(y+Math.sin(a)*.8,47,251);
    }
  }
}
function pebble(g,x,y,size){
  px(g,'rgba(0,0,0,.4)',x,y+size-1,size+1,2);
  px(g,'#3b4054',x,y,size,size);px(g,'#565d76',x,y,size-1,1);
}
function paintDecor(g){
  const rnd=seeded(room.seed*613+11),d=decor();
  for(let i=0;i<4;i++)rnd();
  const scatter=(x,y,n,sx,sy)=>{for(let k=0;k<n;k++)pebble(g,Math.round(x+(rnd()-.5)*sx),Math.round(y+(rnd()-.5)*sy),rnd()<.75?2:3)};
  for(const [x,y] of room.pillars)scatter(x,y+2,5,34,8);
  for(let k=0;k<9;k++){scatter(20+rnd()*10,56+rnd()*188,2,6,10);scatter(450+rnd()*8,56+rnd()*188,1,6,10)}
  for(let k=0;k<10;k++)scatter(30+rnd()*420,46+rnd()*5,2,14,3);
  for(const [x,y] of d.rubble){
    scatter(x,y,7,18,9);
    px(g,'#2c2a30',x-6,y+3,9,1);px(g,'#4a3c30',x-5,y+2,7,1);
    px(g,'#77735f',x+4,y-2,4,1);px(g,'#77735f',x+8,y-3,1,3);
  }
  const shade=(x0,y0,x1,y1,x,y,w,h,a)=>{const s=g.createLinearGradient(x0,y0,x1,y1);s.addColorStop(0,`rgba(0,0,4,${a})`);s.addColorStop(1,'rgba(0,0,4,0)');g.fillStyle=s;g.fillRect(x,y,w,h)};
  shade(0,40,0,64,16,40,448,24,.3);shade(16,0,34,0,16,40,18,214,.3);shade(464,0,446,0,446,40,18,214,.3);
  for(const x of d.niches){
    px(g,'#4d536b',x-6,12,13,17);px(g,'#0b0a12',x-5,14,11,13);px(g,'#0b0a12',x-4,13,9,1);px(g,'#666d88',x-6,29,13,1);
    px(g,'#8d8873',x-4,22,5,4);px(g,'#0b0a12',x-3,23,1,1);px(g,'#0b0a12',x-1,23,1,1);px(g,'#6d6957',x-3,26,3,1);
    px(g,'#b8ac8c',x+2,25,2,2);px(g,'#b8ac8c',x+3,26,2,1);
  }
  d.chains.forEach((x,i)=>{
    const links=5+(i*3+room.seed)%4;
    px(g,'#707892',x-1,5,3,2);
    for(let k=0;k<links;k++){const y=7+k*3;if(k%2)px(g,'#4a5068',x,y,1,3);else{px(g,'#5d647e',x-1,y,1,3);px(g,'#3a3f55',x+1,y,1,3)}}
  });
  for(const x of d.banners){
    px(g,'#6b5436',x-7,6,15,2);
    px(g,'#3d1b26',x-5,8,11,18);px(g,'#52232f',x-3,8,3,18);px(g,'#2c131c',x+3,8,2,18);
    for(const [dx,h] of [[-5,4],[-3,2],[-1,5],[1,1],[3,3],[5,2]])px(g,'#3d1b26',x+dx,26,1,h);
    px(g,'#8a6a3b',x,13,1,7);px(g,'#8a6a3b',x-2,15,5,1);
  }
  for(const [x,dir] of [[16,1],[463,-1]]){
    for(let k=0;k<15;k++){px(g,'rgba(190,196,214,.2)',x+dir*k,40);px(g,'rgba(190,196,214,.2)',x,40+k);px(g,'rgba(190,196,214,.16)',x+dir*k,40+k*.6)}
    for(const r of [6,11])for(let k=0;k<=8;k++){const a=k/8*Math.PI/2;px(g,'rgba(190,196,214,.16)',x+dir*Math.cos(a)*r,40+Math.sin(a)*r)}
  }
  for(const set of d.candles)for(const [x,y,h] of candleSet(set)){
    px(g,'rgba(0,0,0,.4)',x-2,y,6,2);px(g,'#8f8468',x-2,y-1,5,1);
    px(g,'#a89c7e',x-1,y-h,3,h);px(g,'#cabf9f',x-1,y-h,1,h);px(g,'#cabf9f',x+1,y-h+1,1,2);px(g,'#2a2118',x,y-h-1,1,1);
  }
}
const flicker=k=>.78+.12*Math.sin(time*7.3+k)+.07*Math.sin(time*17.1+k*2.3)+.03*Math.sin(time*31+k*5.1);
function light(img,x,y,r,a){ctx.globalAlpha=a;ctx.drawImage(img,x-r,y-r*.75,r*2,r*1.5)}
function flame(x,y,k){
  const f=Math.floor(time*9+k)%4,lean=f===1?1:f===3?-1:0;
  px(ctx,'#d9662a',x-(f%2?0:1),y-1,f%2?1:3,1);px(ctx,'#ffb347',x,y-2,1,2);px(ctx,'#fff0b8',x,y-1,1,1);px(ctx,'#ff9440',x+lean,y-3,1,1);
}
function drawAmbient(){
  const d=decor();
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const set of d.candles){const [x,y]=set;light(GLOW_WARM,x,y-4,34+set[2]*6,(.14+set[2]*.025)*flicker(x+y))}
  for(const [x,y] of nicheFlames())light(GLOW_WARM,x,y,22,.2*flicker(x));
  for(const [x,y] of room.braziers)light(GLOW_COLD,x,y-4,48,.08*flicker(x*.7));
  ctx.restore();
  for(const set of d.candles)for(const [x,y,h] of candleSet(set))flame(x,y-h-1,x+y);
  for(const [x,y] of nicheFlames())flame(x,y,x);
  const rnd=seeded(room.seed*331+7);
  for(let i=0;i<4;i++)rnd();
  for(let i=0;i<38;i++){
    const x0=rnd()*444,y0=rnd()*204,vx=(rnd()-.5)*5,vy=-1-rnd()*3,p=rnd()*7;
    const x=((x0+vx*time+Math.sin(time*.5+p)*5)%444+444)%444+18,y=((y0+vy*time+Math.cos(time*.4+p)*3)%204+204)%204+46;
    ctx.globalAlpha=Math.max(0,.17+.13*Math.sin(time*.9+p*3));
    px(ctx,i%5?'#b9c2dc':'#e8d2a4',x,y);
  }
  ctx.globalAlpha=1;
}
