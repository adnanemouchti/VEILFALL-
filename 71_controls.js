const BIND_SLOTS=3;
const ACTIONS=[
  {id:'up',label:'MOVE UP'},{id:'down',label:'MOVE DOWN'},{id:'left',label:'MOVE LEFT'},{id:'right',label:'MOVE RIGHT'},
  {id:'attack',label:'ATTACK'},{id:'dash',label:'DASH'},{id:'interact',label:'INTERACT'},
  {id:'map',label:'MAP'},{id:'pause',label:'PAUSE'},{id:'mute',label:'MUTE SOUND'}
];
const BIND_DEFAULTS={
  up:['KeyW','ArrowUp',null],down:['KeyS','ArrowDown',null],left:['KeyA','ArrowLeft',null],right:['KeyD','ArrowRight',null],
  attack:['Mouse2','KeyJ',null],dash:['Mouse0','Space','Shift'],interact:['KeyE',null,null],
  map:['KeyN','Tab',null],pause:['KeyP',null,null],mute:['KeyM',null,null]
};
const cloneBinds=src=>{
  const o={};
  for(const a of ACTIONS){const v=Array.isArray(src[a.id])?src[a.id]:[];o[a.id]=[v[0]||null,v[1]||null,v[2]||null]}
  return o;
};
let BIND=cloneBinds(BIND_DEFAULTS);
const UNBINDABLE=new Set(['Escape','Enter','NumpadEnter','Backspace','Delete','ContextMenu','MetaLeft','MetaRight','OS','PrintScreen','NumLock','CapsLock','ScrollLock','Pause','Insert','Home','End','PageUp','PageDown','Unidentified']);
const unbindable=id=>!id||UNBINDABLE.has(id)||/^F\d+$/.test(id);
const validInput=id=>typeof id==='string'&&/^(Mouse[0-4]|Shift|[A-Za-z][A-Za-z0-9]*)$/.test(id)&&!unbindable(id);
const KEY_NAMES={Space:'SPACE',Shift:'SHIFT',Tab:'TAB',ArrowUp:'UP ARROW',ArrowDown:'DOWN ARROW',ArrowLeft:'LEFT ARROW',ArrowRight:'RIGHT ARROW',ControlLeft:'LEFT CTRL',ControlRight:'RIGHT CTRL',AltLeft:'LEFT ALT',AltRight:'RIGHT ALT',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',IntlBackslash:'\\'};
const NUMPAD_NAMES={Add:'+',Subtract:'-',Multiply:'*',Divide:'/',Decimal:'.'};
function inputName(id){
  if(!id)return '';
  let m=/^Mouse(\d)$/.exec(id);
  if(m)return ['LEFT CLICK','MIDDLE CLICK','RIGHT CLICK','MOUSE 4','MOUSE 5'][+m[1]];
  if(KEY_NAMES[id])return KEY_NAMES[id];
  m=/^Key([A-Z])$/.exec(id);if(m)return m[1];
  m=/^Digit(\d)$/.exec(id);if(m)return m[1];
  m=/^Numpad(\w+)$/.exec(id);if(m)return 'NUM '+(NUMPAD_NAMES[m[1]]||m[1].toUpperCase());
  return id.replace(/([a-z])([A-Z])/g,'$1 $2').toUpperCase();
}
function inputShort(id){
  const n=inputName(id);
  if(n.length<=1)return n;
  const S={'LEFT CLICK':'LMB','RIGHT CLICK':'RMB','MIDDLE CLICK':'MMB','MOUSE 4':'M4','MOUSE 5':'M5',SPACE:'SPC',SHIFT:'SHF','UP ARROW':'UP','DOWN ARROW':'DN','LEFT ARROW':'LT','RIGHT ARROW':'RT'};
  return S[n]||n.replace(/[^A-Z0-9]/g,'').slice(0,3);
}
const actionLabel=a=>ACTIONS.find(x=>x.id===a).label;
const bound=a=>BIND[a].filter(Boolean);
const actionsOf=id=>ACTIONS.filter(a=>BIND[a.id].includes(id)).map(a=>a.id);
const held=a=>BIND[a].some(b=>b&&keys.has(b));
const bindNames=(a,n=BIND_SLOTS)=>bound(a).slice(0,n).map(inputName);
const bindLabel=(a,n=2,sep='  /  ')=>bindNames(a,n).join(sep)||'UNBOUND';
function inputId(e){
  if(e.type&&e.type.startsWith('key')){return e.code==='ShiftLeft'||e.code==='ShiftRight'?'Shift':e.code}
  return 'Mouse'+e.button;
}
function moveLabel(){
  const ids=['up','left','down','right'].map(a=>bound(a)[0]);
  if(ids.some(i=>!i))return 'SEE CONTROLS';
  if(ids.every(i=>/^Arrow/.test(i)))return 'ARROW KEYS';
  const s=ids.map(inputShort);
  return s.every(x=>x.length===1)?s.join(' '):s.join(' ').length<=18?s.join(' '):'SEE CONTROLS';
}
function helpName(id){
  const n=inputName(id);
  return /^Mouse/.test(id)?n.charAt(0)+n.slice(1).toLowerCase():n.length>1?n.charAt(0)+n.slice(1).toLowerCase():n;
}
function helpList(a){
  const ids=bound(a).slice().sort((x,y)=>(/^Mouse/.test(y)?1:0)-(/^Mouse/.test(x)?1:0));
  const n=ids.map(helpName);
  if(!n.length)return 'an unbound key';
  if(n.length===1)return n[0];
  return n.slice(0,-1).join(', ')+' or '+n[n.length-1];
}
function helpText(){
  const pri=['up','left','down','right'].map(a=>BIND[a][0]),alt=['up','left','down','right'].map(a=>BIND[a][1]);
  const isDef=pri.join()==='KeyW,KeyA,KeyS,KeyD'&&alt.join()==='ArrowUp,ArrowLeft,ArrowDown,ArrowRight';
  let mv;
  if(isDef)mv='WASD, ZQSD or arrows';
  else{
    const g=['up','left','down','right'].map(a=>bound(a).map(inputShort).join('/'));
    mv=g.join(' ');
  }
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  return `Move with ${mv}. Aim with the mouse. ${cap(helpList('attack'))} to attack, and press again to chain three hits. ${cap(helpList('dash'))} to dodge. Pick cards with 1, 2, 3 or a click. ${bindNames('interact',1)[0]||'The interact key'} reads shrines and inscriptions. ${bindNames('mute',1)[0]||'The mute key'} mutes sound.`;
}
function updateHelp(){
  try{const p=document.getElementById('help');if(p)p.textContent=helpText()}catch(e){}
}
function loadBinds(raw){
  try{
    if(!raw||typeof raw!=='object')return;
    const seen=new Set(),out={};
    for(const a of ACTIONS){
      const v=raw[a.id];
      if(!Array.isArray(v)||v.length!==BIND_SLOTS)return;
      const row=[];
      for(const b of v){
        if(b===null){row.push(null);continue}
        if(!validInput(b)||seen.has(b))return;
        seen.add(b);row.push(b);
      }
      if(!row.some(Boolean))return;
      out[a.id]=row;
    }
    BIND=cloneBinds(out);
  }catch(e){}
}
function menuCode(code,A){
  if(A.includes('up'))return 'ArrowUp';
  if(A.includes('down'))return 'ArrowDown';
  if(A.includes('left'))return 'ArrowLeft';
  if(A.includes('right'))return 'ArrowRight';
  if(code==='KeyW'||code==='KeyA'||code==='KeyS'||code==='KeyD')return null;
  if(A.includes('interact'))return 'KeyE';
  if(code==='KeyE')return null;
  return code;
}
const FIXED_KEYS=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyR','Escape','Enter','Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'];
const isGameKey=(e,id)=>FIXED_KEYS.includes(e.code)||actionsOf(id).length>0;

const CTL={x:40,y:14,w:400,h:242,top:62,rh:14,gap:1,labelX:58,colX:[170,254,338],colW:80};
const ctl={on:false,from:'menu',row:0,col:0,listen:null,conf:null,csel:1,msg:'',msgT:0};
const CTL_RESET={id:'reset',x:60,y:222,w:170,h:20};
const CTL_BACK={id:'back',x:300,y:222,w:100,h:20};
const CTL_SWAP={x:100,y:150,w:110,h:22};
const CTL_CANCEL={x:270,y:150,w:110,h:22};
const ctlRows=()=>ACTIONS.length+2;
const ctlRowY=i=>CTL.top+i*(CTL.rh+CTL.gap);
function ctlOpen(from){
  ctl.on=true;ctl.from=from;ctl.row=0;ctl.col=0;ctl.listen=null;ctl.conf=null;ctl.msg='';ctl.msgT=0;ctl.csel=1;
}
function ctlClose(){
  ctl.on=false;ctl.listen=null;ctl.conf=null;
  if(ctl.from==='menu'){mn.view='settings';mn.sel=2}else{PAUSE.view='settings';PAUSE.si=2}
  play('ui',.5);
}
function ctlMsg(s){ctl.msg=s;ctl.msgT=performance.now()}
function ctlDone(msg){
  ctl.listen=null;ctl.conf=null;
  saveSettings();updateHelp();ctlMsg(msg);play('ui',.5);
}
function ctlReset(){
  BIND=cloneBinds(BIND_DEFAULTS);
  ctl.listen=null;ctl.conf=null;
  saveSettings();updateHelp();ctlMsg('CONTROLS RESTORED TO DEFAULTS');play('ui',.5);
}
function ctlActivate(){
  const n=ACTIONS.length;
  if(ctl.row<n){ctl.listen={row:ctl.row,col:ctl.col};ctlMsg('');play('ui',.4)}
  else if(ctl.row===n)ctlReset();
  else ctlClose();
}
function ctlClear(row,col){
  const a=ACTIONS[row].id;
  if(!BIND[a][col])return;
  if(bound(a).length<2){ctlMsg(actionLabel(a)+' NEEDS AT LEAST ONE INPUT');return}
  BIND[a][col]=null;
  ctlDone('INPUT CLEARED');
}
function ctlAssign(id){
  const {row,col}=ctl.listen,act=ACTIONS[row].id,cur=BIND[act];
  if(cur[col]===id){ctl.listen=null;ctlMsg('UNCHANGED');return}
  const owner=actionsOf(id).find(a=>a!==act);
  if(owner){
    ctl.conf={id,act,slot:col,owner,os:BIND[owner].indexOf(id)};ctl.csel=1;ctl.listen=null;
    return;
  }
  const dup=cur.indexOf(id);
  if(dup>=0)cur[dup]=null;
  cur[col]=id;
  ctlDone(inputName(id)+' BOUND TO '+actionLabel(act));
}
function ctlSwap(){
  const c=ctl.conf,old=BIND[c.act][c.slot],keep=BIND[c.owner].filter((b,i)=>b&&i!==c.os).length+(old?1:0);
  if(keep<1){ctl.conf=null;ctlMsg(actionLabel(c.owner)+' NEEDS AT LEAST ONE INPUT');return}
  BIND[c.owner][c.os]=old||null;
  BIND[c.act][c.slot]=c.id;
  ctlDone(inputName(c.id)+' NOW BELONGS TO '+actionLabel(c.act));
}
function ctlCancelConflict(){ctl.conf=null;ctlMsg('CANCELLED  -  NOTHING CHANGED');play('ui',.3)}
function ctlHit(x,y){
  const n=ACTIONS.length;
  if(inBox(x,y,CTL_RESET))return {row:n,col:-1};
  if(inBox(x,y,CTL_BACK))return {row:n+1,col:-1};
  for(let i=0;i<n;i++){
    const ry=ctlRowY(i);
    if(y>=ry&&y<=ry+CTL.rh&&x>=CTL.x+10&&x<=CTL.x+CTL.w-10){
      let c=0;
      for(let k=0;k<BIND_SLOTS;k++)if(x>=CTL.colX[k])c=k;
      return {row:i,col:c};
    }
  }
  return null;
}
function ctlHover(){
  if(ctl.conf){
    if(inBox(mouse.x,mouse.y,CTL_SWAP))ctl.csel=0;else if(inBox(mouse.x,mouse.y,CTL_CANCEL))ctl.csel=1;
    cv.style.cursor=inBox(mouse.x,mouse.y,CTL_SWAP)||inBox(mouse.x,mouse.y,CTL_CANCEL)?'pointer':'';
    return;
  }
  if(ctl.listen){cv.style.cursor='';return}
  const h=ctlHit(mouse.x,mouse.y);
  if(h){ctl.row=h.row;if(h.col>=0)ctl.col=h.col}
  cv.style.cursor=h?'pointer':'';
}
function controlsKeyDown(e,id){
  if(ctl.conf){
    if(e.code==='Escape'){ctlCancelConflict();return true}
    if(e.repeat)return true;
    const A=actionsOf(id);
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'||A.includes('left')||A.includes('right')||e.code==='Tab')ctl.csel=1-ctl.csel;
    else if(e.code==='Enter'||e.code==='Space'){if(ctl.csel===0)ctlSwap();else ctlCancelConflict()}
    return true;
  }
  if(ctl.listen){
    if(e.code==='Escape'){ctl.listen=null;ctlMsg('CANCELLED');return true}
    if(e.repeat)return true;
    if(e.code==='Backspace'||e.code==='Delete'){const l=ctl.listen;ctl.listen=null;ctlClear(l.row,l.col);return true}
    if(unbindable(id)){ctlMsg(inputName(id)+' CANNOT BE USED');return true}
    ctlAssign(id);
    return true;
  }
  if(e.repeat)return true;
  const A=actionsOf(id),n=ctlRows();
  if(e.code==='Escape'){ctlClose();return true}
  if(e.code==='ArrowUp'||A.includes('up')){ctl.row=(ctl.row+n-1)%n;if(ctl.row>=ACTIONS.length)ctl.col=-1;else if(ctl.col<0)ctl.col=0;return true}
  if(e.code==='ArrowDown'||A.includes('down')){ctl.row=(ctl.row+1)%n;if(ctl.row>=ACTIONS.length)ctl.col=-1;else if(ctl.col<0)ctl.col=0;return true}
  if(ctl.row<ACTIONS.length&&(e.code==='ArrowLeft'||A.includes('left'))){ctl.col=(ctl.col+BIND_SLOTS-1)%BIND_SLOTS;return true}
  if(ctl.row<ACTIONS.length&&(e.code==='ArrowRight'||A.includes('right'))){ctl.col=(ctl.col+1)%BIND_SLOTS;return true}
  if(e.code==='Enter'||e.code==='Space'){ctlActivate();return true}
  if((e.code==='Backspace'||e.code==='Delete')&&ctl.row<ACTIONS.length){ctlClear(ctl.row,ctl.col);return true}
  return true;
}
function controlsPointer(e){
  if(ctl.conf){
    if(e.button!==0)return true;
    if(inBox(mouse.x,mouse.y,CTL_SWAP))ctlSwap();
    else if(inBox(mouse.x,mouse.y,CTL_CANCEL))ctlCancelConflict();
    return true;
  }
  if(ctl.listen){
    if(e.button>4)return true;
    const id='Mouse'+e.button;
    ctlAssign(id);
    return true;
  }
  if(e.button!==0)return true;
  const h=ctlHit(mouse.x,mouse.y);
  if(h){ctl.row=h.row;if(h.col>=0)ctl.col=h.col;ctlActivate()}
  return true;
}
function ctlSlot(x,y,w,h,sel,listening,name){
  box('#07050a',x,y,w,h);
  box(listening?'#a52c35':sel?'#8a6a3b':'#2a2634',x+1,y+1,w-2,h-2);
  box(listening?'#3a1618':sel?'#241d2c':'#14111b',x+2,y+2,w-4,h-4);
  const c=listening?'#f0a090':name?(sel?'#f3e9cb':'#cfc3a6'):'#4a4658';
  text(listening?'PRESS ANY KEY':name||'-',x+w/2,y+h/2+2.5,7,c);
}
function drawControlsPanel(){
  ctx.fillStyle='rgba(5,3,8,.78)';ctx.fillRect(0,0,W,H);
  mnPanel(CTL.x,CTL.y,CTL.w,CTL.h,'CONTROLS');
  text('ACTION',CTL.labelX,56,7,'#8a6a3b','left');
  text('PRIMARY',CTL.colX[0]+CTL.colW/2,56,7,'#8a6a3b');
  text('ALTERNATE',CTL.colX[1]+CTL.colW/2,56,7,'#8a6a3b');
  text('ALTERNATE',CTL.colX[2]+CTL.colW/2,56,7,'#8a6a3b');
  ACTIONS.forEach((a,i)=>{
    const ry=ctlRowY(i),on=ctl.row===i&&!ctl.conf;
    if(on)box('rgba(224,184,102,.08)',CTL.x+10,ry-1,CTL.w-20,CTL.rh+2);
    text(a.label,CTL.labelX,ry+CTL.rh/2+2.5,8,on?'#f3e9cb':'#a29c94','left');
    for(let k=0;k<BIND_SLOTS;k++){
      const lis=!!ctl.listen&&ctl.listen.row===i&&ctl.listen.col===k;
      ctlSlot(CTL.colX[k],ry,CTL.colW,CTL.rh,on&&ctl.col===k,lis,inputName(BIND[a.id][k]));
    }
  });
  const n=ACTIONS.length;
  for(const [it,label,idx] of [[CTL_RESET,'RESET TO DEFAULTS',n],[CTL_BACK,'BACK',n+1]]){
    const on=ctl.row===idx&&!ctl.conf;
    const y=mnChrome(it,on,1);
    text(label,it.x+it.w/2,y+it.h/2+3,8.5,on?'#f3e9cb':'#a29c94');
  }
  const fresh=ctl.msg&&performance.now()-ctl.msgT<4200;
  let hint;
  if(fresh)hint=ctl.msg;
  else if(ctl.listen)hint='PRESS A KEY OR MOUSE BUTTON  |  BACKSPACE CLEARS  |  ESC CANCELS';
  else hint=touchMode?'Tap a slot to rebind':'ENTER OR CLICK TO REBIND  |  BACKSPACE CLEARS A SLOT  |  ESC BACK';
  text(hint,240,251,7,fresh?'#e0b866':ctl.listen?'#f0a090':'#7c7a90');
  if(ctl.conf){
    const c=ctl.conf;
    ctx.fillStyle='rgba(5,3,8,.6)';ctx.fillRect(0,0,W,H);
    mnPanel(70,86,340,100,'ALREADY IN USE');
    text(inputName(c.id)+' IS ALREADY USED BY',240,124,8,'#d9d4c2');
    text(actionLabel(c.owner),240,137,10,'#e0b866');
    const old=BIND[c.act][c.slot];
    text(old?'SWAP GIVES '+actionLabel(c.owner)+' YOUR OLD INPUT ('+inputName(old)+')':'SWAP REMOVES IT FROM '+actionLabel(c.owner),240,147,6.5,'#8d889c');
    for(const [it,label,i] of [[CTL_SWAP,'SWAP',0],[CTL_CANCEL,'CANCEL',1]]){
      const on=ctl.csel===i;
      const y=mnChrome({id:'c'+i,x:it.x,y:it.y,w:it.w,h:it.h},on,1);
      text(label,it.x+it.w/2,y+it.h/2+3,9,on?'#f3e9cb':'#a29c94');
    }
  }
}
