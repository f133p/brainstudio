'use strict'
// Shared 320 × 200 framebuffer for the desktop and the attic.
function createDave90(canvas,wear=null){
const W=320,H=200,p=new Uint32Array(W*H)
const ctx=canvas.getContext('2d'),frame=ctx.createImageData(W,H)
const i=0x100f23,b=0x242043,v=0x393566,w=0x565080,l=0x9085ab,a=0xffc766,g=0xffefb2,o=0xac5a48,r=0xcd2c4a,t=0xff6961,k=0x080916
p.fill(0x090918)
let X=0,Y=0
function R(x,y,m,h,c){for(let j=Math.max(0,y);j<Math.min(200,y+h);j++)p.fill(c,(j+Y)*W+X+Math.max(0,x),(j+Y)*W+X+Math.min(320,x+m))}
function line(x,y,u,z,c,d=1){let n=Math.max(Math.abs(x-u),Math.abs(y-z));for(let j=0;j<=n;j++)R(x+Math.round((u-x)*j/n),y+Math.round((z-y)*j/n),d,d,c)}
function disk(x,y,n,c){for(let j=-n;j<=n;j++){let m=Math.floor(Math.sqrt(n*n-j*j));R(x-m,y+j,m*2+1,1,c)}}
let pose=null
function stamp(x,y,rows,pal,s=1){rows.split('/').forEach((row,j)=>[...row].forEach((q,h)=>{if(q!=='.'){
 let u=x+h*s,v=y+j*s
 if(pose){
   let dx=u-pose.x
   u=pose.x+(pose.facing>0?dx:15-dx)
   if(pose.duck)v=pose.y-Math.ceil((pose.y-v)*.65)
   if(v>=pose.y-6&&pose.step)u+=dx<8?pose.step:-pose.step
 }
 R(u,v,s,s,pal[q])
}}))}
function hud(h,ammo){R(6,6,98,21,k);R(7,7,96,19,o);R(8,8,94,17,b);R(9,9,92,15,i)
for(let x of [8,101])for(let y of [8,24])R(x,y,2,2,a)
for(let j=0;j<3;j++)stamp(12+12*j,12,'.111..111./1233113331/1333333331/1333333331/.13333331./..133331../...1331.../....11....',{1:j<h?t:l,2:j<h?g:0,3:j<h?r:0})
R(49,11,1,11,o)
for(let j=0;j<5;j++)stamp(54+9*j,11,'.1111./122331/124431/124431/124431/124431/124431/124431/111111/233333/111111',{1:j<ammo?a:w,2:j<ammo?g:0,3:j<ammo?o:0,4:j<ammo?0xf6a12c:0})}
function sky(mx,my){R(0,0,320,200,b);R(0,72,320,128,v);R(0,107,320,93,w)
for(let j=0;j<97;j++)R((j*83)%320,(j*j*37)%107,1,1,l)
disk(mx,my,19,a);disk(mx+7,my-5,17,b)
for(let x=0;x<320;x+=16){let y=124+x*7%25;R(x,y,16,56,b);for(let q=0;q<8;q++)R(x+q,y-q,16-q*2,1,b);R(x+4,y+6,2,5,o)}
for(let x=0;x<320;x+=7){R(x,150,2,30,i);R(x-1,152,4,1,i)}R(0,158,320,2,i);R(0,172,320,2,i)}
function tree(x,s){function branch(x1,y1,x2,y2,d){line(x+s*x1-(d>>1),y1,x+s*x2-(d>>1),y2,i,d)}
for(let z of [[0,179,6,132,9],[6,134,2,99,7],[3,102,10,76,5],[10,79,6,59,3],[7,61,-2,54,2],[8,68,23,56,2],[23,56,24,47,2],[6,133,28,111,5],[28,111,51,106,3],[28,111,33,90,3],[33,94,43,83,2],[42,108,47,98,2],[3,110,-13,92,4],[-12,93,-12,79,2],[3,97,23,85,3],[24,85,23,73,2],[3,161,22,140,4],[22,140,38,137,2]])branch(...z)}
function base(y){R(0,y,320,200-y,i);for(let j=0;j<4;j++)for(let x=0;x<320;x+=14)R(x+(j%2)*7,y+4+j*5,13,4,v);R(0,y,320,2,l);R(0,y+2,320,1,w)}
function arch(x,y){disk(x+13,y+13,15,i);R(x-2,y+13,31,33,i);disk(x+13,y+13,12,a);R(x+1,y+13,25,29,a)
for(let j=0;j<4;j++)R(x+1,y+30+j*3,25,3,[0xf89a50,0xe7844f,0xcf6c4a,o][j])
R(x+12,y,3,43,i);R(x,y+13,27,2,i);R(x,y+28,27,2,i);R(x-4,y+44,35,2,l)}
function roof(x,y,m,h){for(let j=0;j<h;j++){let q=Math.floor(j*m/(2*h));R(x+q,y-j,m-2*q,1,j%6===0?v:i);R(x+q,y-j,3,1,w)}R(x,y,m,4,i);R(x,y+4,m,2,l)}
function house(){R(139,67,181,113,v);R(161,33,13,38,i);R(158,31,19,4,w);roof(128,65,202,60)
for(let x of [150,277]){R(x,53,35,127,w);roof(x-7,51,49,42);arch(x+4,61);arch(x+4,124)}
R(185,109,92,6,i);R(185,109,92,2,l);arch(217,62)
R(209,128,43,52,i);R(212,130,37,50,a);R(215,132,31,48,i);R(215,132,7,48,o);R(219,154,2,2,a);roof(196,126,69,18)}
const font={D:'1e11111111111e',A:'0e11111f111111',V:'11111111110a04',E:'1f10101e10101f',N:'11191915131311',T:'1f040404040404',R:'1e11111e141211',S:'0f10100e01011e',C:'0f10101010100f',O:'0e11111111110e',M:'111b1515111111',1:'040c040404040e',3:'1e01010e01011e'}
function word(str,y,s,col,x=160){let h=x-Math.floor((str.length*6-1)*s/2);for(let ch of str){if(font[ch])font[ch].match(/../g).forEach((v,j)=>{for(let q=0;q<5;q++)if(parseInt(v,16)&(16>>q))R(h+q*s,y+j*s,s,s,col)});h+=6*s}}
function menu(){sky(48,40);tree(12,1);tree(300,-1);base(180)
R(71,52,178,128,i);roof(63,49,194,44);for(let x of [65,228]){R(x,48,27,132,i);roof(x-6,46,39,35);for(let y of [60,107,154]){R(x+6,y,15,20,a);R(x+12,y,3,20,i);R(x+6,y+8,15,2,i)}}
R(92,51,136,128,i);word('DAVE',63,5,r);word('DAVE',60,5,a);word('CODE',146,1,g,122);R(141,139,74,20,w);R(142,140,72,18,k);for(let j=0;j<6;j++)R(148+10*j,153,7,1,a)}
function boy(x,y,hero=false,aim=false){
let pal={K:k,H:hero?0x19356b:r,L:hero?0xffe6ae:t,B:0x663629,F:0xffbc80,P:0xffddac,C:hero?r:0x57667c,S:hero?t:0xaabcce,J:0x3052cd,U:0x6189f5,G:0xb6c3cb}
if(hero){
 pal.H=[0x18234b,0x553b36,0xe54236][wear[0]]
 pal.L=[0x568ac9,0xb28865,0xffe1ad][wear[0]]
 pal.C=[0xf12218,0x1c8275,0x2b64c2][wear[1]]
 pal.S=[t,0x40b296,0x5894fb][wear[1]]
 if(wear[0]===2)pal.A=0x90ecee
}
if(hero&&wear[0]!==1)stamp(x+5,y-34,'.KKK./KHHHK/.KKK.',pal)
stamp(x,y-32,'.....KKKKKK...../....KLLHHHHK..../...KLHHHHHHHK.../...KHHHHHHHHHK../...KHHHHHHHHHKKK/..KKKKKKKKKKKKKK/..KBBBPPPPFPK.../..KBBBPFPKFPK.../..KBBFFFFKFFFK../...KBFFFPFFFK.../....KKFFFBKK..../....KKKFFFK...../...KSSCKKKCK..../..KSCCCCCCCK..../.KSCCCCCCCCCK.../KSCCCCCCCCCCK.../KSCCCCCCCCCCK.../KCCCCCCCCCCCK.../.KKCCCCCCCCCK.../...KCCCCCCCCK.../...KKKKKKKKKK.../...KUJJJJJJJK.../...KUJJJKJJJK.../..KUJJJKKJJJK.../..KUJJK.KUJJJK../.KUJJK..KUJJJK../.KJJJK...KJJJK../.KKKKK...KKKKK../.KBBBK...KBBBK../KBBBBBK..KBBBBBK/KBBBBBBK.KBBBBBK/KKKKKKKK.KKKKKKK',pal)
if(aim){
 stamp(x+9,y-43,'....KKKK/....KGGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KCGK/....KBBK/....KBBK/...KFFFK/...KFFFK/...KCCCK/...KCCCK/...KCCCK/..KCCCK./.KCCCK../KCCCK.../KCCK....',pal)
}else stamp(x+2,y-20,'...........KKKKKKKKKKKKK/..........KGGGGGGGGGGGGK/........KKKCCCCCCCCCKKKK/.....KKKBBBBBBKKKKKK..../..KKKCCCCKKKFFK........./.KSSCCCCKFFKKKK........./KCCCCCCCKFFK............/.KKKKKKKKKK.............',pal)
if(hero){
 const [hat,coat,boots]=wear
 pal.A=hat===2?0x90ecee:g;pal.W=0xf3e9de;pal.T=t
 if(hat===1)stamp(x+2,y-30,'KHHHHHHHHHHK/KHLLLLLLLLLK/KHLLLLLLLLLK/KHHHK......./KHHHK......./KHHHK......./KLLLK......./KKKKK.......',pal)
 else stamp(x+3,y-30,hat===2?'HWWWWWWWHH/HHHHHHHHHH/AAAAAAAAAA/HHHHHHHHHH':'HHHHHHHHHH/HHHHHHHHHH/AAAAAAAAAA/HHHHHHHHHH',pal)
 if(coat===1)stamp(x+2,y-15,'KCCACCCACK/KCCCCCCCCK/KCCACCCACK/KCCCCCCCCK/KCCACCCACK/KCCCCCCCCK/KCCCCCCCCK/KKKKKKKKKK',pal)
 else if(coat===2)stamp(x+2,y-16,'AAAAAAAAAA/CCCCCKCCCC/CCCCCKCCCC/CCCCCKCCCC',pal)
 else stamp(x+3,y-14,'CCCCCCCCC/BBBBBBBBB/CCCCCCCCC/CCCCCCCCC/KKKKKKKKK',pal)
 if(boots)for(let u of [x,x+9])stamp(u,y-7,'KTTTTK./KWWWWK./KWWWWK./KWWWWK./KWWWWWK/KWWWWWK/KKKKKKK',{K:k,T:boots===1?0x764839:r,W:boots===1?0xba937b:0xf3e9de})
}}
function zombie(x,y){
let pal={K:k,H:0x343049,F:0x73bd9a,L:0xb7e39d,E:t,T:0xd6d49b,C:0x763e63,B:0xa05575,J:0x246254,U:0x449277}
stamp(x-7,y-38,'............KKKKKKK..../..........KKHHHHHHHK.../.........KHHHHHHHHHHK../.........KLLLLLLFHHHK../.........KLFFFFFHHHHK../.........KKKKFFFKHHHK../.........KEEKFFFKHHK.../........KFFKFFFFFHHK.../........KKKKKFFFFHK..../.........KTTKFFFFK...../.........KFFFFKFFKKK.../..........KKKKKFFKBBK../.............KTTTKBBBK./............KBKTTKCCBK./...........KBBKTKCCCCK./..........KBBCKTKCCCCK./.........KBBCKKTKCCCCK./....KKKKKBBCCKKTKCCCCK./..KKBBBCCCCCK.KTKKCCCK./.KLLFKCCCCCK.KKTKKCCCK./KFFFFKKKKKK.KCKTK.KCCCK/KFKFK......KKKTKKKKCCCK/.K.K.......KUUJJJKKCCCK/...........KUJJJJJKFFFK/..........KUUJJJJJKFLFK/..........KUJJKKJJKFKFK/.........KUUJK.KUJJKKK./.........KUJJK..KUJJK../.........KUJJK...KUJJK./.........KJJK....KUJJK./.........KJJK.....KJJK./.........KJJK.....KJJK./.........KJJK.....KJJK./........KKKKK....KKKKK./.......KHHHHK...KHHHHK./.......KHHHHK..KHHHHHK./.......KKKKKK..KKKKKKK./.......................',pal)}
function room(){R(0,0,320,200,w);for(let y=2;y<180;y+=12)for(let x=y%24;x<320;x+=16)stamp(x,y,'..1../.111./11211/.111./..1..',{1:v,2:l})
for(let y of [57,157]){R(0,y,320,23,b);R(0,y,320,2,l);for(let x=0;x<320;x+=16)R(x+2,y+4,12,17,v)}
base(180)}
function crate(x,y){R(x,y,28,28,k);R(x+2,y+2,24,24,o);for(let j=0;j<5;j++)R(x+3,y+4+j*4,22,2,0x663440);line(x+2,y+2,x+22,y+22,a,4)}
function hall(){room();for(let x of [36,149,270])arch(x,122);for(let x of [119,188])arch(x,23)
R(0,80,220,20,i);for(let j=0;j<3;j++)for(let x=0;x<210;x+=14)R(x+j%2*7,84+5*j,13,4,v);R(0,80,220,2,l)
R(250,25,36,55,i);R(252,27,32,53,l);R(254,29,28,51,b);R(257,32,22,20,v);R(257,56,22,20,v);R(275,52,3,3,a)
R(220,80,100,20,i);R(220,80,100,2,l)
for(let j=0;j<10;j++){let x=121+j*10,y=170-j*10;R(x,y,109-j*10,10,i);R(x,y,108-j*10,8,r);R(x,y,108-j*10,2,t);R(x+3,y,2,8,a);if(j%2===0)R(x+2,y-22,3,22,i)}
line(121,149,221,49,i,4);line(121,148,221,48,a);disk(122,149,4,a);disk(222,49,4,a)
crate(5,152);}
function attic(){room();R(0,57,320,23,w);for(let x of [32,134,248])arch(x,105)
for(let x of [9,94,202,303]){R(x,0,9,180,i);R(x+2,0,4,180,v);R(x+2,0,1,180,l)}
for(let j=0;j<105;j++){let m=157-Math.floor(1.5*j);R(0,j,m,1,i);R(320-m,j,m,1,i);R(m,j,8,1,v);R(312-m,j,8,1,v)}
R(0,72,320,10,i);R(0,73,320,3,v);R(0,73,320,1,l)
for(let x of [77,224]){R(x,82,1,22,i);R(x-5,103,11,4,i);R(x-3,107,7,4,a)}
R(0,180,320,20,i);for(let y=0;y<3;y++)for(let x=-y*20;x<320;x+=61){R(x,180+y*7,60,6,v);R(x,180+y*7,60,1,l)}
crate(1,152);crate(104,152);crate(279,152)
R(282,135,22,17,i);R(288,131,10,4,i);R(290,133,6,2,w);R(284,137,18,13,0xfff3d9);R(291,138,4,11,r);R(287,142,12,3,r)
word('ROOM13',13,1,a,284)}

let scene='',backdrop
function draw(state,x,y,facing,duck,up,step,foes,hp,ammo,shot,damage){
 if(scene!==state){
  scene=state
  if(state==='title')menu()
  else if(state==='street'){sky(87,49);tree(12,1);house();base(180)}
  else if(state==='attic')attic()
  else hall()
  backdrop=p.slice()
 }
 p.set(backdrop)
 if(state!=='title'){
  for(const f of foes)if(f.hp)zombie(Math.round(f.x)-7,f.y+1)
  x=Math.round(x)-8;y=Math.round(y)
  pose={x,y,facing,duck,step}
  boy(x,y,!!wear,up)
  pose=null
  if(shot>0)disk(x+(up?(facing>0?14:1):(facing>0?28:-13)),y-Math.round((up?46:19)*(duck?.65:1)),3,g)
  if(damage>0){R(0,0,320,2,r);R(0,198,320,2,r);R(0,0,2,200,r);R(318,0,2,200,r)}
  hud(hp,ammo)
 }
 const bytes=frame.data
 for(let j=0,u=0;j<p.length;j++){
  const color=p[j];bytes[u++]=color>>16;bytes[u++]=(color>>8)&255;bytes[u++]=color&255;bytes[u++]=255
 }
 ctx.putImageData(frame,0,0)
}
return draw
}

// Positions are centres at foot level, in logical pixels.
function runDave90(canvas,wear,sound,finish){
 const draw=createDave90(canvas,wear),keys=new Set()
 const attic=!!wear
 let state=attic?'attic':'title',x=attic?44:28,y=180,face=1,hp=attic?2:3,ammo=attic?2:5
 let jump=0,flash=0,hurt=0,walk=0,ended=false,aim=false,duck=false
 const enemy=(x,y,hp)=>({x,y,hp,hit:false})
 let foes=attic?[enemy(145,180,1),enemy(235,180,2)]:[]
 function ground(u){return state==='hall'?180-10*Math.max(0,Math.min(10,Math.floor((u-121)/10)+1)):180}
 function render(){draw(state,x,y,face,duck,aim,walk?Math.round(Math.sin(walk)*2):0,foes,hp,ammo,flash,hurt)}
 function reset(){keys.clear();aim=duck=false}
 function key(code,down){
  if(ended||state==='title')return
  if(!down)keys.delete(code)
  else if(!keys.has(code)){
   keys.add(code)
   if(code==='Space'&&!jump){jump=.68;sound('jump')}
   if(code==='ArrowLeft'||code==='KeyA')face=-1
   if(code==='ArrowRight'||code==='KeyD')face=1
  }
  aim=keys.has('ArrowUp')
  duck=keys.has('ArrowDown')&&!jump
 }
 function shoot(){
  if(ended||state==='title'||flash>0||ammo<=0)return
  ammo--;flash=.14;sound('shot')
  const dy=y-(duck?12:19)
  const hit=foes.filter(f=>f.hp&&(aim?
   Math.abs(f.x-x-face*6)<=10&&f.y-36<y-26:
   (f.x-x)*face>=-6&&dy>=f.y-37&&dy<=f.y))
   .sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
  if(hit){hit.hp--;sound('hit')}
  render()
 }
 function step(dt){
  if(ended||state==='title')return
  const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
  if(dir)face=dir
  jump=Math.max(0,jump-dt);flash=Math.max(0,flash-dt);hurt=Math.max(0,hurt-dt)
  duck=keys.has('ArrowDown')&&!jump
  walk=dir&&!jump&&!duck?walk+dt*14:0
  const lift=44*Math.sin(jump*Math.PI/.68)
  let next=Math.max(12,Math.min(308,x+dir*dt*(duck?34:attic?57:81)))
  if(attic&&next>272&&lift<28&&x<=272)next=272
  x=next
  if(state==='street'&&x>=229){
   state='hall';x=39;foes=[enemy(166,80,1),enemy(274,180,1)];sound('entry')
  }
  y=ground(x)-lift
  for(const f of foes){
   if(!f.hp)continue
   if(attic&&f.x>x+4&&f.x-x<68)f.x-=dt*10
   if(!f.hit&&Math.abs(x-f.x)<11&&y>f.y-35&&y-20<f.y){
    f.hit=true;hp=Math.max(0,hp-1);hurt=.28;sound('hurt')
   }
  }
  render()
  if(state==='hall'&&x>=268){ended=true;sound('error');finish()}
  // The kit spans x=282..303, y=135..151. Its supporting crate is 28px tall.
  if(attic&&x+10>=282&&x-7<=303&&y<=152&&y-(duck?20:32)<=151&&y>=135){
    ended=finish(true)!==false
  }
 }
 render()
 return {key,shoot,reset,step,start(){if(state==='title'){state='street';render()}}}
}

