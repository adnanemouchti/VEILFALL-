const HALL={vx:240,vy:104,floor:44,wall:90,pillars:[1,1.25,1.67,2.5]};
const hallX=(wx,s)=>Math.round(HALL.vx+wx*s);
const hallY=(wy,s)=>Math.round(HALL.vy+wy*s);
const hexMix=(a,b,t)=>{
  const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);
  return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()})`;
};
const hallShade=(r,g,b,k)=>`rgb(${Math.round(r*k)},${Math.round(g*k)},${Math.round(b*k)})`;
const HALL_TORCHES=[];
HALL.pillars.slice(1).forEach(s=>{
  const xc=Math.round(HALL.vx-HALL.wall*s),y=hallY(-8,s),sz=Math.round(6+4*s);
  HALL_TORCHES.push({x:xc,y,sz,k:s*3.1},{x:479-xc,y,sz,k:s*3.1+1.7});
});
const HALL_WINDOWS=[];
const HALL_BANNERS=[
  {x:109,top:78,len:70,w:11,ph:.4},{x:371,top:78,len:70,w:11,ph:2.1},
  {x:188,top:84,len:50,w:11,ph:1.3},{x:292,top:84,len:50,w:11,ph:3.4}
];
HALL_BANNERS.forEach((b,i)=>{
  const r=seeded(400+i*17);
  b.tear=Array.from({length:b.w},(_,c)=>{
    const edge=Math.abs(c-(b.w-1)/2)/((b.w-1)/2);
    return Math.round(2+r()*9+edge*5+(c%3===0?4:0));
  });
  b.holes=[[1+Math.floor(r()*(b.w-2)),Math.round(b.len*(.55+r()*.2))],[1+Math.floor(r()*(b.w-2)),Math.round(b.len*(.35+r()*.1))]];
});

function hallBackWall(g){
  const R=seeded(21);
  px(g,'#15121b',150,6,180,142);
  for(let y=6,k=0;y<148;y+=9,k++){
    px(g,'#0d0b12',150,y,180,1);
    for(let x=150+(k%2)*14;x<330;x+=28)px(g,'#0d0b12',x,y,1,9);
  }
  for(let i=0;i<300;i++)px(g,R()<.5?'#1e1b26':'#100e16',150+R()*180,6+R()*142,R()<.3?2:1,1);
  for(let y=6;y<148;y++)px(g,`rgba(3,2,6,${(.5*(1-(y-6)/142)).toFixed(3)})`,150,y,180,1);
}
function hallSideWalls(g){
  const R=seeded(37);
  for(let x=0;x<150;x++){
    const s=(HALL.vx-x)/HALL.wall,top=Math.round(HALL.vy-98*s),bot=Math.round(HALL.vy+HALL.floor*s);
    const y0=Math.max(0,top),y1=Math.min(270,bot);
    if(y1<=y0)continue;
    const k=.55+.45*(1-(s-1)/1.67);
    const base=hallShade(27,24,34,k);
    px(g,base,x,y0,1,y1-y0);px(g,base,479-x,y0,1,y1-y0);
    for(let m=0;m<=20;m++){
      const y=Math.round(HALL.vy+(-98+m*7)*s);
      if(y>=y0&&y<y1){px(g,'#0b0910',x,y,1,1);px(g,'#0b0910',479-x,y,1,1)}
    }
  }
  for(let m=0;m<20;m++){
    for(let j=0;j<20;j++){
      const z=1-.07*j-(m%2)*.035;
      if(z<.34)break;
      const xj=Math.round(HALL.vx-HALL.wall/z);
      if(xj<0)break;
      const sj=1/z,ya=Math.round(HALL.vy+(-98+m*7)*sj),yb=Math.round(HALL.vy+(-98+(m+1)*7)*sj);
      const a=Math.max(0,ya),b=Math.min(270,yb);
      if(b>a){px(g,'#0b0910',xj,a,1,b-a);px(g,'#0b0910',479-xj,a,1,b-a)}
    }
  }
  for(let i=0;i<900;i++){
    const x=Math.floor(R()*150),s=(HALL.vx-x)/HALL.wall,top=HALL.vy-98*s,bot=HALL.vy+HALL.floor*s;
    const y=Math.max(0,top)+R()*(Math.min(270,bot)-Math.max(0,top));
    const c=R()<.5?'#2a2733':'#0f0d15';
    px(g,c,x,y);px(g,c,479-x,y);
  }
}
function hallFloor(g){
  const R=seeded(53);
  for(let y=148;y<270;y++){
    const s=(y-HALL.vy)/HALL.floor,xl=Math.max(0,Math.ceil(HALL.vx-HALL.wall*s));
    const k=.55+.45*Math.min(1,(y-148)/100);
    px(g,hallShade(19,16,26,k),xl,y,480-2*xl,1);
  }
  const rows=[];
  for(let j=0;j<40;j++){
    const z=1-j*.024;
    if(z<.27)break;
    rows.push(Math.round(HALL.vy+HALL.floor/z));
  }
  rows.forEach(y=>{
    if(y<148||y>=270)return;
    const s=(y-HALL.vy)/HALL.floor,xl=Math.max(0,Math.ceil(HALL.vx-HALL.wall*s));
    px(g,'#07050b',xl,y,480-2*xl,1);
    px(g,'rgba(120,112,140,.07)',xl,y+1,480-2*xl,1);
  });
  for(let y=148;y<270;y++){
    const s=(y-HALL.vy)/HALL.floor,xl=Math.max(0,Math.ceil(HALL.vx-HALL.wall*s));
    for(let n=-14;n<=14;n++){
      const x=Math.round(HALL.vx+n*20*s);
      if(x>=xl&&x<480-xl)px(g,'#07050b',x,y);
    }
  }
  for(let i=0;i<1400;i++){
    const y=148+Math.floor(R()*122),s=(y-HALL.vy)/HALL.floor,xl=Math.max(0,Math.ceil(HALL.vx-HALL.wall*s));
    const x=xl+Math.floor(R()*(480-2*xl));
    px(g,R()<.5?'#26222f':'#0a0810',x,y,R()<.25?2:1,1);
  }
}
function hallCarpet(g){
  for(let y=148;y<270;y++){
    const s=(y-HALL.vy)/HALL.floor,hw=Math.round(30*s),k=.5+.5*Math.min(1,(y-148)/110);
    for(let x=HALL.vx-hw;x<=HALL.vx+hw;x++){
      const u=Math.abs(x-HALL.vx)/hw;
      let c;
      if(u>.93)c=hallShade(44,10,16,k);
      else if(u>.84)c=hallShade(176,138,74,k);
      else if(u>.78)c=hallShade(52,10,18,k);
      else if(u>.7)c=hallShade(110,24,36,k);
      else c=((x+y*2)%5===0)?hallShade(142,32,46,k):hallShade(120,26,39,k);
      if(u<.04)c=hallShade(98,20,32,k);
      px(g,c,x,y);
    }
  }
  for(let j=0;j<12;j++){
    const z=1-j*.06;
    if(z<.27)break;
    const y=Math.round(HALL.vy+HALL.floor/z),s=1/z,r=Math.max(1,Math.round(3.2*s)),k=.5+.5*Math.min(1,(y-148)/110);
    if(y<150||y>268)continue;
    for(let d=-r;d<=r;d++){
      const w=r-Math.abs(d);
      px(g,hallShade(176,138,74,k),HALL.vx-w,y+d,w*2+1,1);
      if(w>1)px(g,hallShade(70,14,24,k),HALL.vx-w+1,y+d,w*2-1,1);
    }
  }
}
function hallDais(g){
  const tiers=[[143,148,62,24],[138,143,54,21],[133,138,46,18]];
  tiers.forEach(([y0,y1,hw,cw])=>{
    px(g,'rgba(0,0,0,.45)',HALL.vx-hw-2,y1,hw*2+4,2);
    px(g,'#2a2733',HALL.vx-hw,y0,hw*2,y1-y0);
    px(g,'#47444f',HALL.vx-hw,y0,hw*2,1);
    px(g,'#161320',HALL.vx-hw,y1-1,hw*2,1);
    for(let x=HALL.vx-hw+9;x<HALL.vx+hw;x+=18)px(g,'#18151f',x,y0+1,1,y1-y0-2);
    px(g,'#3a3744',HALL.vx-hw,y0,1,y1-y0);
    px(g,'#8a6a3b',HALL.vx-cw,y0,cw*2,y1-y0);
    px(g,'#5a1019',HALL.vx-cw+1,y0,cw*2-2,y1-y0);
    px(g,'#7e1a27',HALL.vx-cw+3,y0,cw*2-6,y1-y0-1);
    px(g,'#b08a4a',HALL.vx-cw,y0,cw*2,1);
  });
  px(g,'#201d29',HALL.vx-44,128,88,5);
  px(g,'#3d3a47',HALL.vx-44,128,88,1);
  px(g,'#0d0b12',HALL.vx-44,132,88,1);
}
function hallThrone(g){
  const cx=HALL.vx;
  for(let y=82;y<=132;y++){
    const hw=y>=106?30:Math.round(30*(1-Math.pow((106-y)/24,1.7)));
    px(g,'#3b3846',cx-hw-2,y,hw*2+5,1);
    px(g,'#09070c',cx-hw,y,hw*2+1,1);
    if(y>=106)px(g,'rgba(138,106,59,.0)',cx-hw,y,1,1);
  }
  for(let y=84;y<=132;y++){
    const hw=y>=106?30:Math.round(30*(1-Math.pow((106-y)/22,1.7)));
    px(g,'#6e5636',cx-hw-1,y,1,1);px(g,'#6e5636',cx+hw+1,y,1,1);
  }
  for(let y=90;y<=132;y++){
    const hw=y>=112?15:Math.round(15*(1-Math.pow((112-y)/22,1.7)));
    const w=hw+(y>124?2:0);
    px(g,'#8f8c9d',cx-w-1,y,1,1);px(g,'#6d6a7a',cx+w+1,y,1,1);
    px(g,'#2a2733',cx-w,y,w*2+1,1);
    px(g,'#34303f',cx-w,y,2,1);
  }
  for(let y=108;y<=128;y++){
    const hw=y<112?Math.round(10*(1-Math.pow((112-y)/6,1.7))):10;
    px(g,'#18151f',cx-hw,y,hw*2+1,1);
  }
  px(g,'#7a1822',cx-1,110,3,17);
  px(g,'#b02a36',cx-1,110,1,17);
  px(g,'#c9a15a',cx-1,100,3,3);px(g,'#f1d493',cx-1,100,1,1);
  px(g,'#8f8c9d',cx,88,1,3);px(g,'#6d6a7a',cx-3,94,1,3);px(g,'#6d6a7a',cx+3,94,1,3);
  [-1,1].forEach(d=>{
    const fx=cx+d*20;
    px(g,'#2a2733',fx-1,102,3,20);px(g,'#8f8c9d',fx,100,1,2);px(g,'#6d6a7a',fx-1,102,1,20);
    const ax=d<0?cx-23:cx+16;
    px(g,'#2a2733',ax,116,8,17);px(g,'#8f8c9d',ax,116,8,1);px(g,'#16131d',ax+(d<0?7:0),118,1,15);
  });
  px(g,'#2a2733',cx-16,124,33,9);
  px(g,'#8e1f2b',cx-14,120,29,5);px(g,'#c8343e',cx-14,120,29,1);px(g,'#5a1019',cx-14,124,29,1);
  px(g,'#0d0b12',cx-16,132,33,1);
}
function hallPillar(g,s){
  const xc=Math.round(HALL.vx-HALL.wall*s),hw=Math.round(5*s);
  const top=hallY(-36,s),bot=hallY(HALL.floor,s);
  [xc,479-xc].forEach((c,side)=>{
    const x0=c-hw,w=hw*2+1;
    for(let i=0;i<w;i++){
      const t=i/(w-1),lit=side===0?t:1-t;
      const k=1.18-.8*lit;
      px(g,hallShade(48,45,58,k),x0+i,top,1,bot-top);
    }
    for(const f of [.33,.66])px(g,'#14111b',x0+Math.round(w*f),top,1,bot-top);
    px(g,'#6a6779',side===0?x0:x0+w-1,top,1,bot-top);
    const ch=Math.max(3,Math.round(3.4*s));
    px(g,'#0b0910',x0-Math.round(2*s),top-1,w+Math.round(4*s),ch+2);
    px(g,'#3e3b4a',x0-Math.round(2*s)+1,top,w+Math.round(4*s)-2,ch);
    px(g,'#6a6779',x0-Math.round(2*s)+1,top,w+Math.round(4*s)-2,1);
    px(g,'#2a2733',x0-Math.round(1*s),top+ch,w+Math.round(2*s),Math.max(1,Math.round(1.5*s)));
    const bh=Math.max(3,Math.round(4*s));
    px(g,'#0b0910',x0-Math.round(2*s),bot-bh-1,w+Math.round(4*s),bh+2);
    px(g,'#34313f',x0-Math.round(2*s)+1,bot-bh,w+Math.round(4*s)-2,bh);
    px(g,'#59566a',x0-Math.round(2*s)+1,bot-bh,w+Math.round(4*s)-2,1);
  });
}
function hallArch(g,s){
  const R=58.9*s,ys=HALL.vy-36*s,th=Math.max(2,Math.round(3.4*s));
  [0,1].forEach(side=>{
    const cx=side===0?HALL.vx-HALL.wall*s+R:HALL.vx+HALL.wall*s-R;
    const aEnd=Math.acos((HALL.vx-(HALL.vx-HALL.wall*s+R))/R);
    const pts=[];
    for(let a=Math.PI;a>aEnd;a-=.6/R){
      const x=side===0?cx+R*Math.cos(a):cx-R*Math.cos(a);
      pts.push([Math.round(x),Math.round(ys-R*Math.sin(a))]);
    }
    pts.forEach(([x,y])=>{
      if(y<-th||y>270)return;
      px(g,'#0b0910',x-Math.floor(th/2)-1,y-Math.floor(th/2)-1,th+2,th+2);
    });
    pts.forEach(([x,y])=>{
      if(y<-th||y>270)return;
      px(g,'#2d2a37',x-Math.floor(th/2),y-Math.floor(th/2),th,th);
    });
    pts.forEach(([x,y])=>{
      if(y<-th||y>270)return;
      px(g,'#4b4859',x-Math.floor(th/2),y-Math.floor(th/2),th,1);
      px(g,'#14111b',x-Math.floor(th/2),y+Math.ceil(th/2)-1,th,1);
    });
  });
}
const HALL_GLASS=['#7a1a28','#a02a36','#5a1a46','#3b2a78','#b27a30','#8a2030','#c0903c','#2c2a66'];
function hallWindow(g,sc,seed){
  const w=Math.max(5,Math.round(3.6*sc*sc)),hw=(w-1)/2,ytop=Math.round(HALL.vy-52*sc),ybot=Math.round(HALL.vy+4*sc);
  const tip=Math.round(w*1.5);
  const half=(y,extra)=>y>=ytop+tip?hw+extra:Math.max(0,(hw+extra)*(1-Math.pow((ytop+tip-y)/tip,1.6)));
  const R=seeded(seed);
  [-1,1].forEach(side=>{
    const xc=side<0?Math.round(HALL.vx-HALL.wall*sc):479-Math.round(HALL.vx-HALL.wall*sc);
    for(let y=Math.max(0,ytop-2);y<=ybot+1;y++){
      const h2=half(y,2.2);
      px(g,'#0b0910',xc-h2-1,y,h2*2+3,1);
      px(g,'#3a3746',xc-h2,y,h2*2+1,1);
    }
    const cw=Math.max(2,Math.round(w/3)),ch=Math.max(3,Math.round(2.4*sc));
    for(let y=Math.max(0,ytop);y<=ybot;y++){
      const h=half(y,0),row=Math.floor((y-ytop)/ch),v=(y-ytop)/(ybot-ytop);
      for(let x=Math.ceil(xc-h);x<=Math.floor(xc+h);x++){
        const col=Math.floor((x-(xc-hw))/cw);
        const idx=(row*7+col*3+Math.floor(R()*0))%HALL_GLASS.length;
        let c=HALL_GLASS[(idx+(v<.3?3:v<.65?0:4))%HALL_GLASS.length];
        if((y-ytop)%ch===0||(x-Math.round(xc-hw))%cw===0)c='#0c0a10';
        px(g,c,x,y);
      }
    }
    px(g,'#59566a',xc-Math.round(hw+2),ytop+tip,1,ybot-ytop-tip+1);
    px(g,'#4a4759',xc-Math.round(hw+3),ybot+1,w+6,2);
    HALL_WINDOWS.push({x:xc,y:Math.round((ytop+ybot)/2),h:ybot-ytop,w,sc,top:ytop,bot:ybot});
  });
}
function hallSconces(g){
  HALL_TORCHES.forEach(t=>{
    px(g,'#0b0910',t.x-3,t.y+1,7,3);
    px(g,'#4a4552',t.x-2,t.y,5,2);
    px(g,'#6a6779',t.x-2,t.y,5,1);
    px(g,'#2a2733',t.x,t.y+3,1,Math.round(t.sz*.6));
    px(g,'#14111b',t.x-1,t.y+1,3,1);
  });
}
function hallVignette(g){
  let gr=g.createLinearGradient(0,0,0,120);
  gr.addColorStop(0,'rgba(3,2,6,.78)');gr.addColorStop(1,'rgba(3,2,6,0)');
  g.fillStyle=gr;g.fillRect(0,0,480,120);
  gr=g.createRadialGradient(240,140,110,240,140,330);
  gr.addColorStop(0,'rgba(2,1,4,0)');gr.addColorStop(1,'rgba(2,1,4,.72)');
  g.fillStyle=gr;g.fillRect(0,0,480,270);
  gr=g.createLinearGradient(0,238,0,270);
  gr.addColorStop(0,'rgba(3,2,6,0)');gr.addColorStop(1,'rgba(3,2,6,.55)');
  g.fillStyle=gr;g.fillRect(0,238,480,32);
}
function buildHall(){
  const c=document.createElement('canvas');c.width=480;c.height=270;
  const g=c.getContext('2d');
  g.fillStyle='#07050b';g.fillRect(0,0,480,270);
  hallBackWall(g);
  hallSideWalls(g);
  hallFloor(g);
  hallCarpet(g);
  HALL_WINDOWS.length=0;
  hallWindow(g,1.125,11);hallWindow(g,2.08,29);
  hallDais(g);
  hallThrone(g);
  HALL.pillars.forEach(s=>{hallPillar(g,s);hallArch(g,s)});
  hallSconces(g);
  hallVignette(g);
  return c;
}
function buildMist(){
  const c=document.createElement('canvas');c.width=480;c.height=56;
  const g=c.getContext('2d'),R=seeded(808);
  for(let i=0;i<26;i++){
    const x=R()*480,y=14+R()*30,r=30+R()*50;
    const gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba(150,120,160,.14)');gr.addColorStop(1,'rgba(150,120,160,0)');
    g.fillStyle=gr;g.fillRect(x-r,0,r*2,56);
    if(x<r){g.save();g.translate(480,0);g.fillStyle=gr;g.restore()}
  }
  return c;
}
let hallImg=null,mistImg=null;
function torchFlame(t){
  const f=time*8+t.k,h=Math.max(4,Math.round(t.sz*(.85+.13*Math.sin(f)+.07*Math.sin(f*2.7))));
  for(let r=0;r<h;r++){
    const u=r/h,w=Math.max(1,Math.round(t.sz*.42*(1-u)*(1+.12*Math.sin(f*1.6+r))));
    const off=Math.round(Math.sin(f*1.3+r*.7)*u*1.6),y=t.y-1-r;
    px(ctx,u<.7?'#c8343e':'#7a1420',t.x-w+off,y,w*2,1);
    if(u<.62){const wi=Math.max(1,Math.round(w*.6));px(ctx,u<.3?'#f6a468':'#ee7a4a',t.x-wi+off,y,wi*2,1)}
    if(u<.28){const wc=Math.max(1,Math.round(w*.3));px(ctx,'#ffe6b4',t.x-wc+off,y,wc*2,1)}
  }
}
function drawBanner(b){
  const x0=b.x-((b.w-1)>>1),top=b.top;
  px(ctx,'#07050a',x0-2,top-1,b.w+4,4);
  px(ctx,'#8a6a3b',x0-2,top,b.w+4,2);px(ctx,'#c9a15a',x0-2,top,b.w+4,1);
  px(ctx,'#c9a15a',x0-3,top-1,2,4);px(ctx,'#c9a15a',x0+b.w+1,top-1,2,4);
  const full=b.len-16;
  for(let r=0;r<b.len;r++){
    const u=r/b.len,sw=Math.round(Math.sin(time*.9+b.ph+r*.05)*2.2*u*u+Math.sin(time*1.7+b.ph*2+r*.11)*.7*u);
    const y=top+2+r;
    if(r<full){
      px(ctx,'#7a1520',x0+sw,y,b.w,1);
      px(ctx,'#5c0f18',x0+sw+1,y,1,1);px(ctx,'#5c0f18',x0+sw+((b.w/2)|0),y,1,1);px(ctx,'#94202c',x0+sw+b.w-3,y,1,1);
      px(ctx,'#4a0c14',x0+sw,y,1,1);px(ctx,'#4a0c14',x0+sw+b.w-1,y,1,1);
    }else{
      for(let c=0;c<b.w;c++){
        if(r>=b.len-b.tear[c])continue;
        px(ctx,c===0||c===b.w-1?'#4a0c14':c%4===1?'#5c0f18':'#6e121c',x0+sw+c,y,1,1);
      }
    }
  }
  const ey=top+2+Math.round(b.len*.22),es=Math.round(Math.sin(time*.9+b.ph+b.len*.22*.05)*2.2*.05);
  const cx=b.x+es;
  px(ctx,'#b08a4a',cx,ey-3,1,7);px(ctx,'#b08a4a',cx-3,ey,7,1);px(ctx,'#b08a4a',cx-1,ey-1,3,3);px(ctx,'#4a0c14',cx,ey,1,1);
  b.holes.forEach(([hc,hr])=>{
    const u=hr/b.len,sw=Math.round(Math.sin(time*.9+b.ph+hr*.05)*2.2*u*u);
    px(ctx,'#0a0810',x0+sw+hc,top+2+hr,2,2);
  });
}
function drawHallLights(a){
  ctx.save();ctx.globalCompositeOperation='lighter';
  const pulse=.5+.5*Math.sin(time*.8);
  light(GLOW_RED,240,118,70,(.2+.07*pulse)*a);
  HALL_TORCHES.forEach(t=>light(GLOW_RED,t.x,t.y-t.sz*.5,t.sz*4.2,.42*flicker(t.k)*a));
  HALL_WINDOWS.forEach((w,i)=>{
    if(w.sc<1.5)return;
    light(i%2?GLOW_WARM:GLOW_RED,w.x,w.y,w.w*1.7,(.16+.08*(.5+.5*Math.sin(time*.55+i*1.9)))*a);
  });
  ctx.fillStyle=`rgba(150,40,52,${(.035+.02*Math.sin(time*.45))*a})`;
  HALL_WINDOWS.forEach((w,i)=>{
    if(w.sc<1.5)return;
    const dir=w.x<240?1:-1,bx=w.x,by=w.bot,hw=Math.round(w.w/2);
    ctx.beginPath();
    ctx.moveTo(bx-hw,by);ctx.lineTo(bx+hw,by);
    ctx.lineTo(bx+hw+dir*78,236);ctx.lineTo(bx-hw+dir*40,236);ctx.closePath();ctx.fill();
  });
  ctx.restore();ctx.globalAlpha=1;
}
function drawHallEmbers(a){
  for(let i=0;i<34;i++){
    const t=HALL_TORCHES[i%HALL_TORCHES.length],per=3.4+(i%5)*.8;
    const ph=((time/per)+i*.137)%1;
    const x=t.x+Math.sin(time*.9+i*2.1)*5*ph+((i%3)-1)*ph*7;
    const y=t.y-t.sz-ph*(54+(i%5)*9);
    ctx.globalAlpha=Math.max(0,(1-ph)*.85)*a*(ph>.03?1:0);
    ctx.fillStyle=i%3===0?'#ffb070':i%3===1?'#e8604a':'#c8343e';
    ctx.fillRect(Math.round(x),Math.round(y),1,1);
    if(i%7===0&&ph<.5)ctx.fillRect(Math.round(x)+1,Math.round(y),1,1);
  }
  const R=seeded(77);
  for(let i=0;i<18;i++){
    const x0=R()*440,y0=R()*200,vx=(R()-.5)*3,vy=-.5-R()*1.2,p=R()*7;
    const x=((x0+vx*time+Math.sin(time*.3+p)*6)%440+440)%440+20,y=((y0+vy*time)%200+200)%200+36;
    ctx.globalAlpha=Math.max(0,.14+.1*Math.sin(time*.7+p*3))*a;
    ctx.fillStyle=i%4?'#b9b2c8':'#e8d2a4';ctx.fillRect(Math.round(x),Math.round(y),1,1);
  }
  ctx.globalAlpha=1;
}
function drawMenuScene(a){
  if(!hallImg){hallImg=buildHall();mistImg=buildMist()}
  ctx.drawImage(hallImg,0,0);
  HALL_BANNERS.forEach(drawBanner);
  ctx.save();ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.55*a;
  const mo=Math.round((time*2.2)%480);
  ctx.drawImage(mistImg,-mo,196);ctx.drawImage(mistImg,480-mo,196);
  ctx.restore();ctx.globalAlpha=1;
  drawHallLights(a);
  HALL_TORCHES.forEach(torchFlame);
  drawHallEmbers(a);
}
