'use strict'
const c=document.querySelector('canvas').getContext('2d'),code=document.querySelector('input'),go=document.querySelector('#go'),arrows=document.querySelector('span')
let state='title',x=27,dir=0,last=0,err=0,bad=false,waiting=false
const send=m=>parent.postMessage(m,location.origin),quit=()=>send('leavePC')
document.querySelector('#quit').onclick=quit
let life=3,rounds=5,jump=0,shot=0,wound=0,foe=1,ac
function fx(f,end,l){
 if(!top.pcMix78?.())return
 ac??=new AudioContext();ac.resume()
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.type='square';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+l)
 g.gain.value=.063*top.pcMix78();g.gain.exponentialRampToValueAtTime(.001,t+l)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+l)
}
function start(){fx(220,660,.14);if(state!=='title'||waiting)return;state='street';go.hidden=code.hidden=true;arrows.hidden=false}
go.onclick=start
function check(){
 bad=false
 if(code.value.length<6)return
 if(code.value.toUpperCase()==='ROOM13'){waiting=true;send('dave:code')}
 else{bad=true;code.value=''}
}
code.oninput=check
onmessage=e=>{if(e.source===parent&&e.data==='deny'){waiting=false;bad=true;code.value=''}}
onkeydown=e=>{
 if(top.document.querySelector('#pauseMenu[open]')||state==='error')return
 if(state!=='title'&&!e.repeat){
  if(e.code==='Space'&&!jump){jump=.57;fx(170,610,.16)}
  if((e.code==='KeyF'||e.code==='ControlLeft')&&rounds&&!shot){
   rounds--;shot=.13;fx(210,24,.14)
   if(state==='hall'&&foe&&x>78&&x<193){foe=0;setTimeout(()=>fx(94,45,.15),90)}
  }
 }
 if(e.key==='Escape')return quit()
 if(state==='title'){
  if(e.key==='Enter')return start()
  if(e.ctrlKey||e.altKey||e.metaKey||waiting)return
  if(/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(e.code)){
   e.preventDefault();if(!e.repeat){code.value+=e.code.replace(/^(Key|Digit|Numpad)/,'');check()}
  }else if(e.key==='Backspace'&&e.target!==code)code.value=code.value.slice(0,-1)
 }else dir=({KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1})[e.code]||dir
}
onkeyup=onblur=()=>dir=0
for(const b of arrows.children){b.onpointerdown=e=>{if(state==="error")return;b.setPointerCapture(e.pointerId);dir=+b.dataset.dir};b.onlostpointercapture=()=>dir=0}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function text(s,y,size,color='#ffe3a4'){c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px monospace';c.fillText(s,200,y)}
// Static pixels are drawn once per location.
let backdrop,previousHall
function scenePixels(hall){
 const ink='#171228',gold='#ffc472',trim='#ab6852'
 function line(x,y,u,v,col){
  const d=Math.max(1,Math.abs(u-x),Math.abs(v-y))
  for(let i=0;i<=d;i++)box(x+(u-x)*i/d,y+(v-y)*i/d,1,1,col)
 }
 function arch(x,y){
  box(x-3,y-3,36,46,ink)
  for(let j=-16;j<=16;j++){let h=Math.floor(Math.sqrt(256-j*j));box(x+15+j,y-h,1,h+3,ink);if(h>5)box(x+15+j,y-h+3,1,h-2,'#ba6954')}
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   box(x+2+i*10,y+2+j*13,7,11,['#ffd987','#e79256','#994554'][(i+j+Math.floor(x/40))%3])
   box(x+2+i*10,y+2+j*13,1,11,'#ffe7a1')
  }
  box(x-5,y+41,40,3,trim);box(x-5,y+41,40,1,gold)
 }
 if(hall){
  for(let i=0;i<40;i++){box(i*10,39,9,153,i%2?'#402335':'#50263c');box(i*10+3,39,1,153,'#653249')}
  for(let i of [0,74,148,222,298,382]){box(i,37,11,158,ink);box(i+1,37,2,158,trim);box(i,41,12,3,gold)}
  for(let i of [27,103,178,325])arch(i,62)
  for(let i=0;i<120;i+=10){box(i,122,9,73,'#392035');box(i,129,8,1,trim)}
  box(288,84,112,112,ink);box(288,84,112,4,trim)
  for(let i=0;i<16;i++){
   let X=119+i*13,Y=192-i*7
   box(X,Y,14,7,'#8b3c45');box(X,Y,14,2,gold);box(X,Y+5,14,2,'#4d222f')
   box(X+4,Y-24,3,24,'#b17554');box(X+5,Y-16,1,8,gold)
  }
  for(let i=0;i<4;i++)line(119,168-i,319,60-i,i===3?gold:trim)
  box(0,195,400,55,ink)
 }else{
  for(let i=0;i<3;i++){
   let X=245+57*i
   for(let j=0;j<48;j++){let w=Math.floor(j*.65);box(X-w,j+23,w*2,1,j%5?'#29243f':'#413254');box(X-w,j+23,2,1,'#97576b')}
   box(X,13,1,13,ink);box(X-1,13,3,3,gold)
   arch(X-15,86);if(i!==1)arch(X-15,148)
  }
  box(208,130,192,4,ink);box(208,130,192,1,trim)
  for(let i=0;i<4;i++){box(210+i*57,74,5,121,ink);box(211+i*57,74,1,121,trim)}
  for(let i of [279,316]){box(i,147,6,48,trim);box(i,147,2,48,gold)}
  for(let i=0;i<50;i++)box(274+i,144-Math.floor((25-Math.abs(i-25))*.47),1,5,ink)
  for(let i=0;i<27;i++){box(i*8,157,3,38,ink);box(i*8+1,154,1,4,ink)}
  for(let h of [165,185])box(0,h,216,3,ink)
  for(let i of [14,153,201]){
   box(i,135,4,60,ink);box(i-3,128,10,12,ink);box(i-2,130,8,7,gold);box(i+1,124,2,7,ink);box(i-5,128,14,2,ink)
  }
  for(let i of [38,189]){
   for(let j=0;j<7;j++)line(i+j,194,i-6+j,110,ink)
   for(let j=0;j<13;j++){
    const X=i-39+j*6,Y=91+j*23%38
    line(i,148,X,Y,ink);line(i,147,X+1,Y,ink);line(X,Y,X-9,Y-5,ink);line(X,Y,X+3,Y-14,ink)
   }
  }
  for(let i=0;i<32;i++)box(i*13,197,11,2,'#745168')
 }
}
function sprite(t,y){
 const palette={k:'#171121',r:'#bd4342',g:'#ffc069',s:'#ffdf9b',o:'#ba6946',t:'#3fa19d',b:'#224563',l:'#9ee5c0',w:'#fff1cd'}
 const rows=['...kkkkkk...','..krrrrrrk..','.krgggrrrrk.','.kkkkkkkkkkk','.kookssssk..','kookgskskk..','kookgskskk..','.kookgssssk.','..kkogkkko..','..ktkkkkk...','.kttllttbk..','kbbtttttbk..','kbbttgggtk..','kbbkbbbbbk..','kbbkttttbk..','..kkggkkk...']
 const walk=dir?Math.round(2*Math.sin(t/71)):0
 c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(dir<0?-2:2,2)
 for(let a of [-1,1]){
  let X=a*walk-2
  box(X,-5,4,5,palette.k);box(X+1,-5,2,3,palette.b);box(X+1,-2,4,1,palette.o);box(X,-1,5,1,palette.k)
 }
 rows.forEach((r,j)=>[...r].forEach((key,i)=>{if(palette[key])box(i-6,j-20,1,1,palette[key])}))
 box(-3-walk,-10,3,5,palette.k);box(-3-walk,-10,2,3,palette.l);box(-3-walk,-7,2,2,palette.g)
 c.restore()
}
function paint(t){
 const dt=Math.min(.05,(t-last)/1000);last=t
 if(top.document.querySelector('#pauseMenu[open]')){if(state==='error')err+=dt*1000;dir=0;return requestAnimationFrame(paint)}
 const hall=state==='hall'||state==='error'
 if(!backdrop||previousHall!==hall){
 box(0,0,400,250,'#100e23')
 if(!hall){
 for(let i=0;i<14;i++)box(0,i*14,400,14,'hsl('+(251+i*4)+' 37% '+(14+i*2)+'%)')
 for(let i=0;i<72;i++)box(i*113%400,i*i%123,1,1,'#fff1ba')
 for(let j=-20;j<=20;j++){let r=Math.sqrt(400-j*j);box(72-r,54+j,2*r,1,'#ffe8af')}
 for(let i=0;i<24;i++){let h=15+i*7%34;box(i*18,191-h,18,h,'#26182e');box(i*18+4,196-h,3,6,'#bf7058')}
 }
 const left=hall?0:214
 box(left,71,400,126,'#342138')
 for(let i=0;i<16;i++)for(let j=0;j<20;j++)box(left+17*j+(i%2)*8,72+i*8,16,7,(i+j)%4?'#492942':'#533047')
 for(let a=0;a<3;a++){
 let u=left+14+a*57
 if(!hall)for(let i=0;i<49;i++)box(u+17-i*.64,23+i,i*1.3+1,1,'#19142a')
 for(let y of [86,139]){box(u,y,30,40,'#1c1428');for(let j=0;j<4;j++)box(u+4+j%2*12,y+4+Math.floor(j/2)*17,10,14,j===2?'#ffce74':'#aa5062')}
 }
 box(0,195,400,5,'#ba7660');box(0,200,400,50,'#171025')
 if(!hall){box(278,145,42,50,'#160f21');box(282,149,34,46,'#ed994d');box(286,151,30,44,'#492239');box(290,171,4,4,'#ffdb87')}
 else for(let i=0;i<16;i++){box(119+i*13,192-i*7,15,140,'#241729');box(119+i*13,192-i*7,15,3,'#ec9966')}
 scenePixels(hall)
 if(hall){
  for(let i=0;i<16;i++){
   const u=119+i*13,v=192-i*7
   box(u,v,13,196-v,'#82213d');box(u,v,13,2,'#ff9571');box(u,v+2,13,3,'#c33242')
   box(u,v+6,13,1,'#571637')
  }
  for(let i=0;i<2;i++)for(let j=0;j<24;j++){
   box(j*17,i?195:29,16,6,'#6f6367');box(j*17,i?195:29,16,1,'#b99880')
  }
 }else{
  for(let u of [7,144,195,216,325,383]){
   for(let y=195;y>(u<216?143:77);y-=7){
    box(u,y,12,6,'#615967');box(u,y,10,1,'#bfb4a1');box(u,y,2,5,'#99929e');box(u+8,y+3,3,2,'#453848')
   }
   box(u-2,u<216?141:74,16,4,'#b6a395')
  }
  for(let i=0;i<4;i++)for(let j=0;j<34;j++){box(j*12+i%2*5,201+i*6,11,5,'#423446')}
 }
 previousHall=hall
 backdrop=document.createElement('canvas');backdrop.width=400;backdrop.height=250;backdrop.getContext('2d').drawImage(c.canvas,0,0)
 }else c.drawImage(backdrop,0,0)
 if(state==='title'){
 box(84,51,232,79,'#130d20ec');box(88,54,224,1,'#ffce77');box(88,126,224,1,'#b56a4a')
 text('D A V E',101,51,'#170e21');text('D A V E',97,51,'#ffb853');text('ДОМ НА ХОЛМЕ',119,13)
 text(bad?'Неверный код':'Enter  ·  начать',208,11)
 }else{
 if(state!=='error'){
 jump=Math.max(0,jump-dt);shot=Math.max(0,shot-dt);wound=Math.max(0,wound-dt)
 x=Math.max(10,x+dir*dt*89)
 }
 if(state==='street'&&x>296){state='hall';x=21;fx(120,60,.24)}
 if(state==='hall'&&x>314){state='error';fx(430,55,.43);err=t;dir=0;arrows.hidden=true}
 const y=195-(hall&&x>119?4+7*Math.floor((x-119)/13):0)
 if(hall&&foe){
  for(let [a,b,w,h,col] of [[-7,-40,15,14,'#809460'],[-7,-42,14,4,'#302431'],[-6,-35,3,2,'#fff399'],[-7,-26,15,17,'#466758'],[-17,-23,12,5,'#99ad68'],[-8,-10,6,10,'#292232'],[3,-10,6,10,'#292232']])box(187+a,156+b,w,h,col)
  if(Math.abs(x-187)<10&&jump<.08&&life===3){life--;wound=.28;fx(320,54,.3)}
 }
 const feet=y-37*Math.sin(jump*Math.PI/.57)
 sprite(t,feet)
 if(shot){box(x+8,feet-19,19,4,'#262335');box(x+25,feet-21,9,8,'#ffe67b')}
 if(wound)box(0,0,400,250,'#e929292f')
 c.save();c.translate(0,39);box(5,4,55,27,'#9f5730');box(7,6,51,23,'#281924')
 c.fillStyle='#ffd36b';c.font='bold 10px monospace';c.fillText('AMMO',32,15)
 for(let i=0;i<5;i++)box(11+i*9,17,6,10,i<rounds?'#ffe44e':'black')
 for(let i=0;i<3;i++)box(67+i*10,10,8,9,i<life?'#ed5153':'#171226')
 c.restore();text('Пробел · прыжок     F · выстрел',217,10)
 if(state==='error'){box(65,72,270,84,'#163898');text('ERROR',112,28,'white');text('STACK OVERFLOW   /   0x00FE',137,10);if(t-err>1550)return quit()}
 else text(hall?'ВТОРОЙ ЭТАЖ  →':'К ОСОБНЯКУ  →',20,11)
 }
 requestAnimationFrame(paint)
}
window.focus()
requestAnimationFrame(paint)
