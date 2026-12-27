function fx(f,end,l){
 if(!top.pcMix78?.())return
 ac??=new AudioContext();ac.resume()
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.type='square';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+l)
 g.gain.value=.063*top.pcMix78();g.gain.exponentialRampToValueAtTime(.001,t+l)
 o.connect(g).connect(ac.destination);o.start();o.stop(t+l)
}
const pick=s=>document.querySelector(s),canvas=pick('canvas'),code=pick('#code'),go=pick('#go'),footer=pick('footer')
let ac,last=0,state='title',waiting=false,errorTime=0
const send=m=>parent.postMessage(m,location.origin),quit=()=>send('leavePC')
const paused90=()=>top.document.querySelector('#pauseMenu[open]')
function sound(id){
 if(id==='hit')return setTimeout(()=>fx(94,45,.15),90)
 fx(...({jump:[170,610,.16],shot:[210,24,.14],entry:[120,60,.24],error:[430,55,.43],hurt:[320,54,.3]})[id])
}
const game=runDave90(canvas,null,sound,()=>{
 state='error';pick('#error').hidden=false;footer.hidden=true
})
function resize(){
 const size=Math.min(innerWidth/320,(innerHeight-66)/200)
 const scale=size>=1?Math.floor(size):Math.max(.2,size)
 canvas.style.width=320*scale+'px';canvas.style.height=200*scale+'px'
 canvas.parentNode.style.fontSize=scale*8+'px'
}
onresize=resize;resize()
function start(){
 if(waiting||state!=='title')return
 fx(220,660,.14);state='play';go.hidden=code.hidden=true
 pick('output').textContent='';footer.hidden=false;game.start();resize();window.focus()
}
go.onclick=start;pick('#quit').onclick=quit
function deny(){waiting=false;code.value='';pick('output').textContent='Неверный код'}
function check(){
 pick('output').textContent=''
 if(code.value.length<6||waiting)return
 if(code.value.toUpperCase()==='ROOM13'){waiting=true;send('dave:code')}
 else deny()
}
code.oninput=check
onmessage=e=>{if(e.source===parent&&e.data==='deny')deny()}
onkeydown=e=>{
 if(paused90()||state==='error')return
 if(e.code==='Escape')return quit()
 if(state==='title'){
  if(e.key==='Enter')return start()
  if(e.ctrlKey||e.altKey||e.metaKey||waiting)return
  if(/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(e.code)){
   e.preventDefault();if(!e.repeat){code.value+=e.code.replace(/^(Key|Digit|Numpad)/,'');check()}
  }else if(e.key==='Backspace'&&e.target!==code)code.value=code.value.slice(0,-1)
 }else{
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  if(!e.repeat)game.key(e.code,true)
 }
}
onkeyup=e=>game.key(e.code,false);onblur=game.reset
onpointerdown=e=>{
 if(state!=='play'||paused90()||e.button!==0||e.target===pick('#quit'))return
 const key=e.target.dataset.key
 if(!key||key==='fire')game.shoot()
 else{e.target.setPointerCapture(e.pointerId);game.key(key,true)}
}
footer.onlostpointercapture=e=>game.key(e.target.dataset.key,false)
function paint(t){
 const dt=Math.min(.05,(t-last)/1000);last=t
 if(paused90())game.reset()
 else if(state==='play')game.step(dt)
 else if(state==='error'&&(errorTime+=dt)>1.55)return quit()
 requestAnimationFrame(paint)
}
window.focus();requestAnimationFrame(paint)
