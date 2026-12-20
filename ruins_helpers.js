window.sim=n=>{for(let i=0;i<n;i++)step()};
VF.manual=true;
window.toPhase=(ph,max=60*40)=>{let n=0;while(run.phase!==ph&&n++<max)step();return run.phase===ph};
window.newRuns=(seed,mode='ruins')=>{DUNGEON_MODE=mode;startRun(seed);run.fade=0;player.maxHp=99;player.hp=99;sim(2)};
window.killAll=()=>{let n=0;while((alive().length||pending.length)&&n++<80){enemies.forEach(e=>{if(e.state!=='dead')hurtEnemy(e,9999,0,0,false)});player.hinv=1;sim(40)}};
window.finishRoom=()=>{
  if(run.phase==='enter'){const e=ENTRY[run.entryDoor];player.x=e[0]+(e[0]<240?30:e[0]>240?-30:0);player.y=e[1]+(e[1]<150?30:e[1]>150?-30:0);}
  let n=0;
  while(run.phase!=='exit'&&n++<60*40){
    player.hp=99;player.hinv=1;
    if(run.phase==='enter'){if(reaperOn()){player.x=240;player.y=176}sim(1)}
    else if(run.phase==='bossintro'){run.t=run.introLen;sim(3)}
    else if(run.phase==='reaperintro'){run.t=run.introLen;sim(3)}
    else if(run.phase==='reaperend'){run.t=RP_END;sim(3)}
    else if(run.phase==='fight'&&roomKind()==='reaper'){const R=run.reaper;if(R.stage==='timer')breakPillar();else{if(alive().length)killAll();sim(10)}}
    else if(run.phase==='fight'){if(boss){if(boss.state!=='dead'&&boss.state!=='b_defeat'){boss.hp=1;hurtBoss(boss,99999,1,0,false)}sim(5)}else killAll()}
    else if(run.phase==='cleared')sim(1);
    else if(run.phase==='cards'){run.t=2;chooseCard(0);sim(2)}
    else if(run.phase==='witch'){run.phase='exit'}
    else sim(1);
  }
  return run.phase==='exit';
};
window.breakPillar=()=>{const R=run.reaper,pl=R.pillars[R.D];let n=0;while(pl.state!=='dead'&&n++<40){player.x=pl.x;player.y=pl.y+26;player.dir=-Math.PI/2;player.hitSet=new Set();reaperStrike(player,COMBO[2]);sim(2)}freeze=0;sim(3);return pl.state==='dead'};
window.useShrineHere=()=>{const o=specialObjects().find(x=>x.kind==='ashen');if(o){player.x=o.x;player.y=o.y+30;useShrine(o)}};
window.cross=(D)=>{
  const p=run.plan[run.index],from=run.index;
  keys.clear();
  const pos={N:[240,70],S:[240,232],W:[50,150],E:[430,150]}[D];
  player.x=pos[0];player.y=pos[1];player.hinv=1;
  const k={N:'KeyW',S:'KeyS',W:'KeyA',E:'KeyD'}[D];
  keys.add(k);let n=0;
  while(run.index===from&&n++<60*4){player.hp=99;player.hinv=1;step()}
  keys.clear();
  if(run.index!==from)sim(40);
  return run.index!==from;
};
window.byLabel=l=>run.plan.find(n=>n.label===l);
0;
window.pathTo=(from,to)=>{const q=[[from,[]]],seen=new Set([from]);while(q.length){const [id,path]=q.shift();if(id===to)return path;const n=run.plan[id];for(const D of DIRS){const t=n.doors[D];if(t!==null&&!seen.has(t)){seen.add(t);q.push([t,path.concat([[D,t]])])}}}return null};
window.altPath=(a,b)=>{const q=[[a,[]]],seen=new Set([a]);while(q.length){const [id,path]=q.shift();if(id===b)return path;const n=run.plan[id];for(const D of DIRS){const t=n.doors[D];if(t===null||seen.has(t))continue;if(id===a&&t===b)continue;if(run.plan[t].sec!==run.plan[a].sec)continue;seen.add(t);q.push([t,path.concat([[D,t]])])}}return null};
window.leaveVia=D=>{finishRoom();if((roomKind()==='gate'&&D==='N')||(roomKind()==='shrine'&&run.plan[run.plan[run.index].doors[D]].kind==='reaper'))useShrineHere();player.hinv=1;return cross(D)};
window.goTo=id=>{const path=pathTo(run.index,id);if(!path)return false;for(const [D,t] of path){if(!leaveVia(D)||run.index!==t)return false}finishRoom();return true};
window.sig=pl=>JSON.stringify(pl.map(n=>[n.id,n.sec,n.gx,n.gy,n.kind,n.tpl.id,n.label,n.doors,n.foes.map(f=>f.slice(0,3)),n.safe]));
0;
window.die=()=>{player.hp=1;player.hinv=0;player.dinv=0;run.phase='fight';return hurtPlayer(99,0,0)};
0;
