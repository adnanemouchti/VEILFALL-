// Constants, math helpers, assets and audio.
const W=480,H=270,DT=1/60;
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const len=(x,y)=>Math.hypot(x,y);
const toward=(v,t,s)=>Math.abs(t-v)<=s?t:v+Math.sign(t-v)*s;
function vecToward(o,kx,ky,tx,ty,s){const dx=tx-o[kx],dy=ty-o[ky],d=len(dx,dy);if(d<=s){o[kx]=tx;o[ky]=ty}else{o[kx]+=dx/d*s;o[ky]+=dy/d*s}}
const angDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const rand=(a,b)=>a+Math.random()*(b-a);
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;const t=l?clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1):0;return len(px-ax-dx*t,py-ay-dy*t)}

const SRC={body:"{{sprites/wanderer}}",husk:"{{sprites/drowned_husk}}",stalker:"{{sprites/stalker}}",brute:"{{sprites/brute}}",sword:"{{sprites/sword}}",shadow:"{{sprites/shadow}}",
  floor:"{{environments/floor_tiles}}",face:"{{environments/wall_face}}",top:"{{environments/wall_top}}",pillar:"{{environments/pillar}}",brazier:"{{environments/brazier}}",
  puddle:"{{environments/puddle}}",bones:"{{environments/bones}}",gateN:"{{environments/gate_north}}",gateS:"{{environments/gate_south}}",
  cs1:"{{cutscene/scene1}}",cs2:"{{cutscene/scene2}}",cs3:"{{cutscene/scene3}}",cs4:"{{cutscene/scene4}}",cs5:"{{cutscene/scene5}}",
  menuBg:"{{menu/menu_bg}}",logo:"{{menu/logo}}"};
const IMG={};
const SND_SRC={swing:"{{audio/swing}}",swing2:"{{audio/swing2}}",swing3:"{{audio/swing3}}",hit:"{{audio/hit}}",kill:"{{audio/kill}}",dodge:"{{audio/dodge}}",hurt:"{{audio/hurt}}",alert:"{{audio/alert}}",
  windup:"{{audio/windup}}",lunge:"{{audio/lunge}}",death:"{{audio/death}}",slam:"{{audio/slam}}",gate:"{{audio/gate}}",pick:"{{audio/pick}}",heal:"{{audio/heal}}",ui:"{{audio/ui}}",thud:"{{audio/thud}}",ash:"{{audio/ash}}"};
const SND={};
let audio=null,muted=false,volume=1;const played=[];
function initAudio(){
  if(audio){audio.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audio=new AC();
  for(const [n,u] of Object.entries(SND_SRC)){
    const bin=atob(u.split(',')[1]),buf=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
    audio.decodeAudioData(buf.buffer,b=>{SND[n]=b},()=>{});
  }
}
function play(n,vol=.5){
  played.push(n);if(played.length>80)played.shift();
  if(muted||!audio||!SND[n])return;
  const src=audio.createBufferSource(),g=audio.createGain();
  src.buffer=SND[n];src.playbackRate.value=.94+Math.random()*.12;g.gain.value=vol*volume;
  src.connect(g).connect(audio.destination);src.start();
}
