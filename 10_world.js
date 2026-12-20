// The five rooms of the Drowned Halls: layout, collision and gates.
const ROOMS=[
  {seed:11,name:'THE WAKING HALL',tone:[40,60,70,.03],pillars:[[136,104],[344,118],[128,218],[336,214]],braziers:[[92,52],[388,52]],puddles:[[126,178,48,24],[316,66,72,36]],bones:[[48,59],[402,217]],
   foes:[['husk',240,96],['husk',400,132,7,0,'ANOTHER STIRS']]},
  {seed:23,name:'THE SPLIT GALLERY',tone:[40,60,70,.03],pillars:[[104,128],[376,128],[168,196],[312,196]],braziers:[[150,52],[330,52]],puddles:[[200,90,48,24],[60,200,72,36]],bones:[[420,70],[250,150]],
   foes:[['husk',110,90],['husk',370,90],['stalker',430,200,5,1,'SOMETHING HUNTS']]},
  {seed:37,name:"THE HUNTERS' COURT",tone:[40,70,130,.06],pillars:[[152,92],[328,92],[240,160]],braziers:[[60,52],[420,52]],puddles:[[320,180,96,48],[90,80,48,24]],bones:[[70,230],[300,60],[190,130]],
   foes:[['stalker',90,100],['stalker',390,100,4,0,'ITS MATE ANSWERS']]},
  {seed:41,name:"THE WARDEN'S GATE",tone:[130,60,30,.05],pillars:[[96,104],[384,104],[96,208],[384,208]],braziers:[[180,52],[300,52]],puddles:[[190,120,96,48]],bones:[[140,70],[340,230],[60,160]],
   foes:[['husk',380,150],['brute',240,96,6,0,'THE WARDEN RISES']]},
  {seed:53,name:'THE DROWNED THRONE',tone:[130,25,45,.07],pillars:[[144,128],[336,128],[200,204],[280,204]],braziers:[[40,52],[130,52],[350,52],[440,52]],puddles:[[40,100,72,36],[370,190,72,36]],bones:[[240,150],[100,220],[390,80]],
   foes:[['husk',90,110],['husk',390,110],['stalker',420,180,5,1,'IT CIRCLES'],['brute',240,90,11,1,'THE WARDEN RISES']]}
];
// Rooms get faster and tougher: speed, wind-up time and health multipliers.
const DIFFICULTY=[{speed:1,windup:1,hp:1},{speed:1.04,windup:.97,hp:1},{speed:1.07,windup:.94,hp:1.05},{speed:1.1,windup:.92,hp:1.1},{speed:1.13,windup:.89,hp:1.15}];
const GATE_X=240;
let room=ROOMS[0],gates={north:0,southShut:false},background;

function buildBackground(){
  background=document.createElement('canvas');background.width=W;background.height=H;
  const g=background.getContext('2d');let seed=room.seed;
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<4;i++)rnd();
  for(let y=40;y<H;y+=16)for(let x=16;x<464;x+=16){
    const v=rnd()<.28?1+Math.floor(rnd()*5):0;g.drawImage(IMG.floor,v*16,0,16,16,x,y,16,16)}
  paintFloor(g);
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(16,40,448,5);
  for(let x=0;x<W;x+=32)g.drawImage(IMG.face,x,0);
  for(let y=0;y<H;y+=16){g.drawImage(IMG.top,0,y);g.drawImage(IMG.top,464,y)}
  for(let x=0;x<W;x+=16)g.drawImage(IMG.top,x,254);
  for(const [x,y,w,h] of room.puddles)g.drawImage(IMG.puddle,x,y,w,h);
  for(const [x,y] of room.bones)g.drawImage(IMG.bones,x,y);
  if(room.walls||room.rubble)paintRuins(g);
  paintDecor(g);
  paintExtras(g);
  if(room.kind&&paintSpecialRoom)paintSpecialRoom(g);
}
function drawGates(){
  if(ruinsOn()){drawRuinsGates();return}
  if(gates.north>0){
    ctx.save();ctx.globalCompositeOperation='lighter';
    const k=gates.north*(.8+.2*Math.sin(time*5));
    ctx.globalAlpha=.3*k;ctx.drawImage(GLOW_WARM,GATE_X-46,0,92,64);
    ctx.globalAlpha=.1*k;ctx.drawImage(GLOW_WARM,GATE_X-34,40,68,84);
    ctx.restore();
    if(run.phase==='exit'&&gates.north>=1){
      const b=Math.floor(time*3)%2;ctx.fillStyle='#e0b866';
      for(let k2=0;k2<4;k2++){ctx.fillRect(GATE_X-4+k2,62+b+k2,1,2);ctx.fillRect(GATE_X+3-k2,62+b+k2,1,2)}
    }
  }
  const stage=gates.north<=0?0:gates.north<1?1:2;
  ctx.drawImage(IMG.gateN,stage*48,0,48,44,GATE_X-24,0,48,44);
  ctx.drawImage(IMG.gateS,(gates.southShut?0:1)*48,0,48,16,GATE_X-24,254,48,16);
}
const solids=()=>room.pillars.map(p=>[p[0],p[1]-3,11]).concat(room.braziers.map(p=>[p[0],p[1]-2,5]),room.solid||[]);

// Keeps a circle (centre offset oy above the feet) inside the room. Returns true if it was blocked.
function collide(o,oy,r,mayExit){
  let hit=false,cx=o.x,cy=o.y+oy;
  let lo=18+r,hi=462-r,top=44+r,bot=255-r;
  if(mayExit){
    if(ruinsOn()){
      const d=run.rdoor;
      if(d.N>=1&&Math.abs(cx-GATE_X)<16)top=34;
      if(d.S>=1&&Math.abs(cx-GATE_X)<16)bot=264;
      if(d.W>=1&&Math.abs(cy-DOOR_Y)<18)lo=8;
      if(d.E>=1&&Math.abs(cy-DOOR_Y)<18)hi=472;
    }else if(gates.north>=1&&Math.abs(cx-GATE_X)<16)top=34;
  }
  const nx=clamp(cx,lo,hi),ny=clamp(cy,top,bot);
  if(nx!==cx||ny!==cy)hit=true;
  cx=nx;cy=ny;
  for(const [sx,sy,sr] of solids()){
    const dx=cx-sx,dy=cy-sy,d=len(dx,dy),m=sr+r;
    if(d<m&&d>0){cx=sx+dx/d*m;cy=sy+dy/d*m;hit=true}
  }
  if(o===player&&valClampOn()){const q=valProject(cx,cy,r);if(q[0]!==cx||q[1]!==cy)hit=true;cx=q[0];cy=q[1]}
  o.x=cx;o.y=cy-oy;return hit;
}
