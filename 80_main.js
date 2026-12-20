// Boot and fixed-step loop. Tests set VF.manual to drive the simulation themselves.
const VF={manual:false,ready:false};
let last=performance.now(),acc=0;
function loop(now){
  acc+=Math.min(.1,(now-last)/1000);last=now;
  while(acc>=DT){if(!VF.manual)step();acc-=DT}
  draw();requestAnimationFrame(loop);
}
Promise.all(Object.entries(SRC).map(([k,s])=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=s;IMG[k]=i})))
  .then(()=>{loadSettings();updateHelp();try{const m=new URLSearchParams(location.search).get('mode');if(m==='classic'||m==='kingdom'||m==='ruins')DUNGEON_MODE=m;const h=new URLSearchParams(location.search).get('hearts');if(h!==null&&/^\d+$/.test(h))TEST_HEARTS=+h}catch(e){}startRun();menuEnter();VF.ready=true;requestAnimationFrame(loop)});
