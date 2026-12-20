const EXTRAS=[
  {statue:314,items:[['sword',92,238],['shield',414,246],['goblet',60,104]]},
  {statue:122,items:[['spear',452,114],['helm',34,176],['scroll',300,246]]},
  {statue:88,items:[['sword',128,242],['shield',40,150],['goblet',300,238]]},
  {statue:152,items:[['spear',448,136],['helm',300,244],['scroll',30,200]]},
  {statue:null,items:[['sword',60,226],['helm',420,246],['shield',36,140],['drum',200,72]]}
];
const shadowAt=(g,x,y,w)=>{px(g,'rgba(0,0,0,.4)',x,y,w,2)};
const ITEM_DRAW={
  sword(g,x,y){
    shadowAt(g,x,y+3,12);
    for(let k=0;k<9;k++){px(g,'#9aa4bd',x+k,y+Math.floor(k/3),1,1);px(g,'#cfd8ee',x+k,y+Math.floor(k/3)-1,1,1)}
    px(g,'#8a6a3b',x-1,y-2,1,5);px(g,'#6b4a2f',x-3,y-1,2,1);px(g,'#9aa4bd',x+9,y+3,1,1);
  },
  spear(g,x,y){
    shadowAt(g,x-8,y+3,20);
    for(let k=0;k<18;k++)px(g,'#6b4a2f',x-9+k,y+Math.floor(k/5),1,1);
    px(g,'#3d2c1d',x-9,y,18,1);
    px(g,'#b9c4d6',x+9,y+3,3,1);px(g,'#eef3ff',x+10,y+3,1,1);px(g,'#7c8aa6',x+9,y+4,2,1);
  },
  shield(g,x,y){
    shadowAt(g,x-4,y+3,10);
    px(g,'#8a6a3b',x-4,y-1,9,6);px(g,'#3d1b26',x-3,y,7,4);px(g,'#52232f',x-3,y,3,4);
    px(g,'#0b0a12',x,y,1,4);px(g,'#e0b866',x-1,y+1,3,1);
  },
  helm(g,x,y){
    shadowAt(g,x-3,y+3,8);
    px(g,'#2b3043',x-3,y-2,7,6);px(g,'#4a5068',x-2,y-3,5,6);px(g,'#8d93b0',x-1,y-3,2,1);px(g,'#0b0a12',x-2,y+1,5,1);
  },
  goblet(g,x,y){
    shadowAt(g,x-2,y+2,6);
    px(g,'#8a6a3b',x-2,y-1,4,3);px(g,'#e0b866',x-2,y-1,4,1);px(g,'#0b0a12',x-1,y,2,1);px(g,'#6e1a28',x+2,y+2,3,1);
  },
  scroll(g,x,y){
    shadowAt(g,x-4,y+2,9);
    px(g,'#b8ac8c',x-4,y-1,8,3);px(g,'#8f8468',x-4,y+1,8,1);px(g,'#3d1b26',x-4,y-1,1,3);px(g,'#3d1b26',x+3,y-1,1,3);px(g,'#a52c35',x,y-1,1,3);
  },
  drum(g,x,y){
    shadowAt(g,x-7,y+3,16);
    px(g,'#3b4054',x-7,y-1,14,5);px(g,'#565d76',x-7,y-3,14,3);px(g,'#6d7390',x-6,y-3,12,1);px(g,'#2b3043',x-7,y+3,14,1);px(g,'#1c1f2c',x-1,y-2,1,6);
  }
};
function paintStatue(g,x){
  const o='#0b0a12';
  px(g,'rgba(0,0,0,.45)',x-11,46,24,3);
  px(g,o,x-10,40,20,8);px(g,'#3b4054',x-9,41,18,6);px(g,'#565d76',x-9,41,18,1);px(g,'#2b3043',x-9,46,18,1);
  px(g,o,x-7,19,15,22);px(g,'#4d536b',x-6,23,13,18);px(g,'#666d88',x-6,23,3,18);px(g,'#2b3043',x+4,23,3,18);
  px(g,'#4d536b',x-7,21,15,3);px(g,'#666d88',x-7,21,15,1);
  px(g,'#4d536b',x-3,18,6,4);px(g,'#2b3043',x-1,18,1,1);px(g,'#2b3043',x+2,19,1,2);
  px(g,o,x+7,24,4,8);px(g,'#4d536b',x+8,24,2,6);
  for(const dx of [-3,1,5])px(g,'#2b3043',x+dx,30,1,11);
  px(g,'#7a6a52',x-2,26,5,1);px(g,'#6b4a2f',x-1,27,3,1);
  px(g,'#565d76',x+11,49,5,3);px(g,'#6d7390',x+11,49,3,1);px(g,'#0b0a12',x+13,50,1,1);
  px(g,'#3b4054',x-14,48,3,2);px(g,'#3b4054',x+16,47,2,2);
}
function paintExtras(g){
  if(room.bare)return;
  const e=EXTRAS[room.base];
  if(e.statue!==null)paintStatue(g,e.statue);
  for(const [kind,x,y] of e.items)ITEM_DRAW[kind](g,x,y);
}
