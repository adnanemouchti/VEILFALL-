const WA_CENTER=[240,152];
function paintWatcherArena(g){
  paintArena(g);
  const ell=(rx,ry,c,step=.02)=>{for(let a=0;a<6.3;a+=step)px(g,c,WA_CENTER[0]+Math.cos(a)*rx,WA_CENTER[1]+Math.sin(a)*ry,1,1)};
  for(let r=96;r<=118;r+=2){
    const k=(r-96)/22;
    ell(r,r*.62,k<.3?'rgba(70,60,80,.55)':k<.7?'rgba(40,34,52,.6)':'rgba(24,20,34,.65)',.014);
  }
  ell(118,73,'rgba(120,108,138,.6)',.01);ell(96,60,'rgba(150,138,168,.45)',.01);
  for(let a=0;a<6.3;a+=.1){
    const x=WA_CENTER[0]+Math.cos(a)*107,y=WA_CENTER[1]+Math.sin(a)*66;
    px(g,'#0b0a12',x-1,y-1,4,4);px(g,'rgba(160,30,44,.7)',x,y,2,2);
  }
  for(let y=204;y<254;y++){
    const w=y<214?20:22;
    px(g,'#0b0a12',240-w/2-2,y,w+4,1);
    px(g,y%6<3?'#5a1a26':'#4a1019',240-w/2,y,w,1);
    px(g,'#8a6a3b',240-w/2,y,1,1);px(g,'#8a6a3b',240+w/2-1,y,1,1);
    if(y%10===5)px(g,'#8a6a3b',236,y,8,1);
  }
  for(let i=0;i<4;i++){
    px(g,'#0b0a12',200,238+i*3,80,3);px(g,i%2?'#2b3043':'#3b4054',201,239+i*3,78,1);px(g,'#565d76',201,238+i*3,78,1);
  }
  px(g,'rgba(0,0,0,.45)',196,252,88,4);
  for(const x of [48,432]){
    px(g,'#0b0a12',x-8,0,16,44);px(g,'#2b3043',x-7,0,14,44);px(g,'#3b4054',x-7,0,3,44);px(g,'#1c1f2c',x+4,0,3,44);
    for(let y=6;y<40;y+=8)px(g,'#1c1f2c',x-6,y,12,1);
    px(g,'#0b0a12',x-10,34,20,8);px(g,'#565d76',x-9,35,18,3);px(g,'#4d536b',x-9,38,18,3);
  }
  const ex=240,ey=20;
  for(let dx=-30;dx<=30;dx++){
    const h=Math.round(9*Math.sqrt(Math.max(0,1-(dx*dx)/900)));
    px(g,'#0b0a12',ex+dx,ey-h-1,1,h*2+3);
    px(g,'#2b3043',ex+dx,ey-h,1,h*2+1);
    if(h>0)px(g,'#565d76',ex+dx,ey-h,1,1);
  }
  for(let a=0;a<6.3;a+=.2){px(g,'#0b0a12',ex+Math.cos(a)*7-1,ey+Math.sin(a)*7-1,4,4)}
  for(let dx=-6;dx<=6;dx++){
    const h=Math.round(Math.sqrt(Math.max(0,49-dx*dx)));
    px(g,'#6e1b27',ex+dx,ey-h,1,h*2+1);
  }
  px(g,'#0b0a12',ex-2,ey-5,4,10);px(g,'#05030a',ex-1,ey-4,2,8);
  for(let i=0;i<7;i++){
    const rx=ex-27+i*9;px(g,'#6e1b27',rx,ey+13+(i%2)*2,2,6);
  }
  paintRubble(g,60,232,10,11);paintRubble(g,418,92,9,5);paintRubble(g,430,226,10,19);paintRubble(g,52,104,8,7);
  for(let i=0;i<16;i++){
    const x=30+((i*53)%420),y=60+((i*37)%180),d=Math.hypot(x-240,(y-152)*1.6);
    if(d<90)continue;
    px(g,'rgba(10,8,16,.5)',x,y,5+(i%3)*2,2);px(g,'rgba(70,64,84,.35)',x+1,y-1,3,1);
  }
}
const ASH=Array.from({length:44},(_,i)=>({x:(i*97)%460+10,y:(i*61)%230+30,s:6+(i%5)*3,p:i*1.7}));
function watcherGlow(){
  if(run.phase==='bossintro'){
    if(run.introShort)return 1;
    return .3+.7*clamp((run.t-.8)/2.6,0,1);
  }
  if(run.phase==='enter')return .35;
  if(run.phase==='exit'||run.phase==='cleared')return .6;
  return 1;
}
function drawWatcherArena(){
  if(!ruinsOn()||roomKind()!=='boss')return;
  const k=watcherGlow(),fl=1+Math.sin(time*7)*.06;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [x,y] of room.braziers){ctx.globalAlpha=.34*k*fl;ctx.drawImage(GLOW_WARM,x-48,y-56,96,96)}
  ctx.globalAlpha=(.35+.25*Math.sin(time*2))*k;ctx.drawImage(GLOW_RED,240-40,20-30,80,60);
  for(const x of [150,330]){ctx.globalAlpha=.06*k;ctx.fillStyle='#ff9a6a';ctx.beginPath();ctx.moveTo(x-6,44);ctx.lineTo(x+6,44);ctx.lineTo(x+34,190);ctx.lineTo(x-34,190);ctx.fill()}
  ctx.globalAlpha=.1*k;ctx.drawImage(GLOW_RED,WA_CENTER[0]-110,WA_CENTER[1]-66,220,132);
  ctx.restore();
  ctx.strokeStyle=`rgba(210,50,64,${.22*k+.1*k*Math.sin(time*3)})`;ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(WA_CENTER[0],WA_CENTER[1],107,66,0,0,7);ctx.stroke();
  for(const a of ASH){
    const y=((a.y+time*a.s)%230)+30,x=a.x+Math.sin(time*.8+a.p)*6;
    ctx.globalAlpha=(.2+.25*Math.sin(time+a.p))*(.4+.6*k);
    ctx.fillStyle=a.p%2<1?'#c9bfae':'#ff9a6a';ctx.fillRect(Math.round(x),Math.round(y),1,1);
  }
  ctx.globalAlpha=1;
}
