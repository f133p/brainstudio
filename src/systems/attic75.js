'use strict'
function medicalKit75(){
 const g=new T.Group()
 function part(x,y,z,w,h,d,color,glow=0){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color,emissive:glow}))
  m.position.set(x,y,z);g.add(m)
 }
 part(0,.15,0,.46,.3,.23,0xfff3d9,0x564a37)
 part(0,.325,0,.2,.05,.08,0x302a37)
 for(const s of [-1,1]){
  part(0,.15,.117*s,.19,.058,.006,0xdb192e,0x770009)
  part(0,.15,.117*s,.058,.19,.006,0xdb192e,0x770009)
 }
 part(0,.304,.064,.15,.005,.043,0xcf1835)
 part(0,.304,.064,.043,.005,.095,0xcf1835)
 return g
}
function makeAttic75(finish){
 const room=new T.Scene(),view=new T.PerspectiveCamera(42,1,.08,32)
 room.background=new T.Color(0x15101e);room.fog=new T.FogExp2(0x34243d,.043)
 const cube=new T.BoxGeometry(),palette=new Map()
 function box(group,x,y,z,w,h,d,color,lit=false){
  const key=color+'_'+lit
  if(!palette.has(key))palette.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
  const mesh=new T.Mesh(cube,palette.get(key));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh
 }
 room.add(new T.HemisphereLight(0xcacfee,0x98706e,1.23))
 function lamp(x,y,z,color,power){const l=new T.PointLight(color,power,5);l.position.set(x,y,z);room.add(l);return l}
 for(let i=0;i<10;i++)box(room,9,-.09,-2+i*.46,19,.18,.45,[0x634438,0x775348,0x704c40][i%3])
 for(let i=0;i<2;i++){
  const x=4.5+i*9
  box(room,x,2.3,-2.28,9,4.6,.15,i?0x35404b:0x50404b)
  for(let j=0;j<5;j++){
   const u=x-4.5+j*2
   box(room,u,2,-2.1,.16,4,.19,0x321f24)
   box(room,u+.5,3.38,-2,.13,1.62,.16,0x372026).rotation.z=-.71
   box(room,u,3.95,0,.16,.22,5,0x422932)
  }
  box(room,x,2,-2,1.67,2.17,.13,0x23172c)
  for(const a of [-1,1])for(const b of [-1,1])box(room,x+a*.38,2+b*.49,-1.91,.68,.9,.06,i?0xb6969a:0x8db9db,true)
  for(const a of [-1,1])box(room,x,2+a*.48,-1.81,2.13,.21,.1,0x754736).rotation.z=a*.25
  lamp(x,2,-1.25,0x9ecbff,4)
  for(let j=0;j<3;j++){
   const u=x+2+j*.45,y=j===1?1.02:.34
   box(room,u,y,-1.33,.69,.66,.67,0x895736)
   box(room,u,y,-.97,.08,.82,.04,0x483026).rotation.z=.72
  }
  box(room,x-2,3.25,0,.035,1.3,.04,0x201e23)
  box(room,x-2,2.61,0,.48,.13,.46,0x47332c)
  box(room,x-2,2.5,0,.18,.16,.17,0xffce83,true)
  lamp(x-2,2.32,.18,0xffad59,5)
 }
 for(const x of [0,9,18]){
  box(room,x,3,0,.25,1.62,4.5,0x37262e)
  for(const z of [-1.39,1.39])box(room,x,1.12,z,.26,2.24,.32,0x472c28)
 }
 const kit=medicalKit75();room.add(kit);kit.position.set(16.9,.12,0);kit.scale.setScalar(1.42);lamp(16.9,1.1,.3,0xffdf91,5)
 const avatar=hero.root.clone(true),lookup=new Map(),src=[]
 hero.root.traverse(m=>src.push(m));let n=0;avatar.traverse(m=>lookup.set(src[n++],m))
 avatar.visible=true;avatar.position.set(1,0,0);avatar.rotation.set(0,Math.PI/2,0);room.add(avatar)
 const gun=new T.Group()
 lookup.get(hero.body).add(gun);gun.position.set(0,.865,.39)
 box(gun,0,.012,.01,.136,.132,.43,0x4b3831)
 box(gun,0,.072,.24,.105,.089,.51,0x253442)
 box(gun,0,.062,.5,.125,.108,.052,0xba8b53)
 box(gun,0,-.013,.226,.129,.082,.231,0x995c33)
 box(gun,0,-.083,-.091,.09,.164,.092,0x683737).rotation.x=.32
 box(gun,0,.129,.44,.027,.036,.029,0xffb341,true)
 const flare=box(gun,0,.063,.611,.14,.13,.19,0xffce76,true);flare.visible=false
 const foes=[5.7,13.2].map((x,i)=>{
  const g=new T.Group();room.add(g);g.position.set(x,0,0)
  box(g,0,.86,0,.43,.77,.5,i?0x76503e:0x4b6060).rotation.z=.16
  box(g,-.09,1.46,0,.45,.46,.45,0x879577)
  box(g,-.05,1.69,0,.47,.12,.46,0x27232a)
  box(g,-.235,1.48,.23,.12,.06,.03,0xffb562,true)
  const legs=[]
  for(const s of [-1,1]){
   legs.push(box(g,0,.28,s*.14,.19,.56,.19,0x252333))
   box(g,-.33,1.08,s*.29,.65,.16,.16,0x65735c).rotation.z=-.16
   box(g,-.69,1.14,s*.29,.18,.14,.15,0x98a57b)
  }
  return {g,legs,hp:i?2:1,x,hit:false}
 })
 const glow=lamp(1,1,.35,0xff9944,0)
 const hud=document.createElement('dialog')
 hud.id='attic75';hud.innerHTML='<div><b></b><button data-act="exit">Esc · Выйти</button></div><p></p><footer><button data-act="left">◀</button><button data-act="right">▶</button><button data-act="fire">Пробел · Огонь</button><button data-act="take">E · Взять аптечку</button></footer>'
 document.body.append(hud);hud.showModal()
 const caption=hud.querySelector('p'),take=hud.querySelector('[data-act=take]'),fire=hud.querySelector('[data-act=fire]')
 const keys=new Set(),controls={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'fire',KeyE:'take',Escape:'exit'}
 let elapsed=0,hp=3,ammo=2,flash=0,damage=0,notice='',until=0,closed=false
 function hint(s){notice=s;until=elapsed+1.7}
 function press(a){
  if(closed||intro)return
  if(a==='exit'){if(finish(false))dispose();return}
  if(a==='take'&&avatar.position.x>15.7){
   if(finish(true))dispose()
   return
  }
  if(a==='fire'&&ammo&&flash<=0){
   if(audio)tone(180,28,.19,.16,0,master,"sawtooth");ammo--;flash=.16
   const direction=Math.sign(avatar.rotation.y)
   const f=foes.find(o=>o.hp&&(o.g.position.x-avatar.position.x)*direction>=-.3&&Math.abs(o.g.position.x-avatar.position.x)<5.4&&Math.floor(o.x/9)===Math.floor(avatar.position.x/9))
   if(f){if(audio)tone(78,37,.21,.22,.12,master,"triangle");f.hp--;f.g.visible=!!f.hp;if(f.hp)hint('Ещё идёт! Проскочу мимо.')}
   else hint('Мимо!')
  }
  keys.add(a)
 }
 function input(e){
  if(intro||paused||e.code==="KeyM"||e.target.closest?.("#global78"))return
  e.stopImmediatePropagation();e.preventDefault()
  const a=controls[e.code];if(!a)return
  if(e.type==='keyup')keys.delete(a);else if(!e.repeat)press(a)
 }
 function reset(){keys.clear()}
 for(const type of ['keydown','keyup'])window.addEventListener(type,input,true)
 window.addEventListener('blur',reset)
 let intro=true
 walkStory.talk([["Ты","Эй, я что, внутри игры?! Мамочки, как отсюда выйти?"]],()=>{intro=false;reset();hud.focus()},'Осмотреться')
 hud.oncancel=e=>{e.preventDefault();press('exit')}
 for(const b of hud.querySelectorAll('button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(b.dataset.act)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.act)
 }
 function dispose(){
  closed=true;hud.remove();clearControls()
  for(const type of ['keydown','keyup'])window.removeEventListener(type,input,true)
  window.removeEventListener('blur',reset);cube.dispose();palette.forEach(m=>m.dispose())
  kit.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 return {dispose,reset,step(dt){
  if(document.hidden)return
  elapsed+=dt;flash-=dt;damage-=dt
  if(intro)dt=0
  const v=Number(keys.has('right'))-Number(keys.has('left'))
  const x=avatar.position.x=clamp(avatar.position.x+v*dt*3.15,.6,17.42)
  if(v)avatar.rotation.y=v<0?-Math.PI/2:Math.PI/2
  for(let i=0;i<2;i++){
   const swing=v*Math.sin(elapsed*11+i*Math.PI)*.65
   lookup.get(hero.legs[i]).rotation.x=-swing
   const arm=lookup.get(hero.arms[i])
   arm.rotation.order='YXZ';arm.rotation.set(-1.35-Math.max(0,flash),arm.position.x>0?-.56:.56,0)
   gun.position.z=.39-Math.max(0,flash)*.38
   gun.rotation.x=-Math.max(0,flash)*.92
   flare.visible=flash>.086
  }
  avatar.position.y=Math.abs(v*Math.sin(elapsed*11))*.056
  for(const f of foes){
   if(!f.hp)continue
   const gap=f.g.position.x-x
   if(gap<4&&gap>0&&Math.floor(f.x/9)===Math.floor(x/9))f.g.position.x-=dt*.57
   f.g.position.z=-.45*Math.max(0,1-Math.abs(gap)/1.2)
   f.g.rotation.z=.065*Math.sin(elapsed*6)
   f.legs.forEach((l,j)=>l.rotation.z=.23*Math.sin(elapsed*6+j*Math.PI))
   if(!f.hit&&Math.abs(gap)<.57){f.hit=true;hp--;if(audio)tone(360,77,.35,.1,0,master,"square");damage=.32;hint('Ай! Бегом к выходу!')}
  }
  kit.position.y=.11+.045*Math.sin(elapsed*4)
  glow.position.x=x+.6*Math.sign(avatar.rotation.y);glow.intensity=Math.max(0,flash*58)
  hud.style.background=elapsed<.46?'rgba(216,238,255,'+(.93*(1-elapsed/.46))+')':damage>0?'#cd301a38':'transparent'
  const status=(x<9?'Чердак  I':'Чердак  II')+'    '+('♥'.repeat(hp))+'    Патроны '+ammo
  const label=hud.querySelector('b');if(label.dataset.status!==status){label.dataset.status=status;label.innerHTML='♥'.repeat(hp)+'♡'.repeat(3-hp)+'　AMMO '+[0,1].map(i=>'<i style="background:'+(i<ammo?'#ffe258':'black')+'"></i>').join('')}
  const line=intro?'':elapsed<until?notice:x>15.7?'Аптечка!':!ammo?'Патронов нет. Можно пробежать.':'A / D   ·   идти'
  if(caption.textContent!==line)caption.textContent=line
  hud.querySelector('footer').style.display=intro?'none':'flex'
  take.hidden=x<=15.7;fire.hidden=!take.hidden
  view.aspect=innerWidth/innerHeight;view.updateProjectionMatrix()
  const cx=clamp(x+1,3,15.1)
  view.position.set(cx,2.05,Math.max(5.1,3.8/view.aspect));view.lookAt(cx,1.38,0);renderer.render(room,view)
 }}
}