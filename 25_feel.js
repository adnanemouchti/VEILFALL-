const stains=[];
function stain(x,y,color,w,h,a){stains.push({x:Math.round(x),y:Math.round(y),w,h,color,a});if(stains.length>70)stains.shift()}
function drawStains(){
  for(const s of stains){
    ctx.globalAlpha=s.a;ctx.fillStyle=s.color;
    ctx.fillRect(s.x-(s.w>>1),s.y-(s.h>>1),s.w,s.h);ctx.fillRect(s.x-(s.w>>1)+1,s.y-(s.h>>1)-1,Math.max(1,s.w-2),s.h+2);
  }
  ctx.globalAlpha=1;
}
function hitFeel(e,finisher){
  const a=Math.atan2(e.ry,e.rx),x=e.x,y=e.y-e.cy;
  fx.push({type:'l',x,y,a,len:finisher?18:11,life:.1,max:.1});
  for(let i=0;i<(finisher?5:3);i++){
    const s=rand(14,34),b=a+rand(-1.2,1.2);
    fx.push({type:'d',x:e.x+rand(-4,4),y:e.y+rand(-1,2),vx:Math.cos(b)*s,vy:Math.sin(b)*s*.4-6,life:rand(.3,.5),max:.5});
  }
  const d=rand(8,18);
  stain(e.x+e.rx*d,e.y+e.ry*d*.5+2,e.k.blood,Math.round(rand(2,4)),1,.34);
  play('thud',finisher?.55:.34);
  if(finisher)ring(e.x,e.y+2,15,'rgba(255,214,130,.55)',.2);
}
function deathFeel(e){
  const big=e.kind==='brute'?1.6:1,x=e.x,y=e.y-e.cy;
  for(let i=0;i<Math.round(8*big);i++)
    fx.push({type:'m',x:x+rand(-7,7),y:e.y+rand(-4,2),vx:rand(-6,6),vy:-rand(12,30),life:rand(.8,1.4),max:1.4,c:i%3?e.k.blood:'#e8a04a'});
  for(let i=0;i<Math.round(5*big);i++){
    const b=rand(0,7),s=rand(40,110);
    fx.push({type:'k',x,y,vx:Math.cos(b)*s,vy:Math.sin(b)*s-30,life:rand(.25,.45),max:.45,color:i%2?'#8d8aa0':'#d9d4c2'});
  }
  stain(e.x,e.y+1,e.k.blood,Math.round(10*big),Math.round(4*big),.4);
  for(let i=0;i<3;i++)stain(e.x+rand(-14,14)*big,e.y+rand(-3,5),e.k.blood,Math.round(rand(2,4)),1,.3);
  ring(e.x,e.y+2,24*big,'rgba(70,20,32,.7)',.45);
  play('ash',.42);
}
