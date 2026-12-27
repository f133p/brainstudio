'use strict'
function mars78(hall,street,seller,stop,start,clearTape){
 let mode='',elapsed=0,origin,desk,clip,rt,lens,beacon,ship,cabin,look=0,tilt=0,drag
 const available=()=>walkStory.has('park78')&&!walkStory.has('bulb79')
 const local=(x,y,z)=>hall.localToWorld(new V(x,y,z))
 const path=(x,y,z)=>street.localToWorld(new V(x,y,z))
 const hint=document.createElement('output')
 hint.id='signal78';document.body.append(hint)
 const fade=document.createElement('div')
 fade.style.cssText='position:fixed;inset:0;pointer-events:none;background:#edffff;opacity:0;z-index:15'
 document.body.append(fade)
 function set(value){
  mode=value;elapsed=0;clearControls();endLook();document.body.classList.toggle('scene78',!!mode)
  hint.textContent='';fade.style.opacity=0
 }
 function reset(){
  if(origin){
   p.copy(origin);hero.root.rotation.y=angle
   seller.root.position.copy(desk);seller.root.rotation.y=0
   for(const k of [hero,seller])k.legs.forEach(l=>l.rotation.x=0)
   origin=null;hall.remove(clip);clip.material.dispose();clip.geometry.dispose();rt.dispose()
  }
  if(land){p.copy(land);land=null}
  set('');if(ship)beam.visible=ship.visible=beacon.visible=false
  drag=null
 }
 function light(parent,x,y,z,r){
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [n,c] of [[0,'white'],[.1,'#fffedc'],[.36,'#7df9ffa0'],[1,'#38acff00']])g.addColorStop(n,c)
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),fog:false,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.scale.setScalar(r);parent.add(sprite);sprite.position.set(x,y,z);return sprite
 }
 let beam,core,land,from,rotation,phase=0
 const smooth=T.MathUtils.smoothstep
 function prepare(){
  if(beacon)return
  beacon=light(street,0,1.32,56,6.5)
  ship=new T.Group();street.add(ship)
  function metal(geometry,color,y=0,lit=false){
   const m=new T.Mesh(geometry,lit?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:55,specular:0xb4d1d8,emissive:0x111625}))
   ship.add(m);m.position.y=y;return m
  }
  const skin=(pts,col)=>metal(new T.LatheGeometry(pts.map(x=>new T.Vector2(...x)),64),col)
  skin([[0,-.71],[1.11,-.71],[1.33,-.6],[2.85,-.39],[3.74,-.16],[4,-.07],[4,.08],[3.64,.24],[1.85,.49],[0,.49]],0x687989)
  skin([[0,.43],[1.68,.43],[1.57,.68],[1.3,.93],[.91,1.11],[.54,1.19],[0,1.23]],0x39627d)
  const rim=(r,w,h,c,y,lit)=>metal(new T.CylinderGeometry(r,r-w,h,64),c,y,lit)
  rim(4.05,0,.18,0x263449,0);rim(4.06,0,.036,0xffbf68,.034,true)
  rim(1.72,0,.105,0x1e3044,.5);rim(1.62,0,.046,0x91ffff,.587,true)
  rim(1.23,.2,.2,0x1a3149,-.72);rim(.82,0,.084,0xd8ffef,-.83,true)
  for(let [r,y] of [[3.52,-.245],[2.51,-.46],[1.08,-.81]]){
   metal(new T.TorusGeometry(r,.036,8,64),0x94c3c7,y).rotation.x=pi/2
  }
  const points=[]
  for(let j=0;j<32;j++)points.push(3.02*cos(j*pi/16),-.403,3.02*sin(j*pi/16))
  const lamps=new T.InstancedMesh(new T.SphereGeometry(.096,10,6),new T.MeshBasicMaterial({color:0xffd087}),32)
  for(let i=0;i<32;i++)lamps.setMatrixAt(i,new T.Matrix4().makeTranslation(...points.slice(i*3,i*3+3)))
  ship.add(lamps)
  beam=new T.Group();street.add(beam);beam.position.z=56
  for(let r of [.7,1,1.38]){
   const m=new T.Mesh(new T.CylinderGeometry(.55,r,6.38,36,1,true),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x96f9fc,blending:T.AdditiveBlending,side:T.DoubleSide}))
   m.position.y=3.19;beam.add(m)
  }
  core=light(beam,0,6.38,0,4);light(beam,0,.08,0,3)
  beam.visible=ship.visible=false
 }
 function streetTick(u,v){
  if(!available()){if(ship)ship.visible=beam.visible=beacon.visible=false;return}
  prepare();beacon.visible=v>21;beacon.material.opacity=.78+.19*sin(t*3)
  if(Math.hypot(u,v-56)>1.08||walkStory.talking||air||mode||!walkStory.board79())return
  land=p.clone();from=cam.position.clone();rotation=cam.quaternion.clone()
  set('beam');look=tilt=0;phase=0;beacon.visible=false
 }
 function play(){
  stop();set('watch')
  origin=p.clone();desk=seller.root.position.clone()
  prepare();beacon.visible=true
  rt=new T.WebGLRenderTarget(640,350)
  lens=new T.PerspectiveCamera(51,640/350,.045,120)
  lens.position.copy(path(.15,1.57,30));lens.lookAt(path(0,1.94,51))
  const fog=scene.fog,bg=scene.background
  scene.fog=new T.FogExp2(0x091b32,.067);scene.background=new T.Color(0x071324)
  renderer.setRenderTarget(rt)
  try{renderer.render(scene,lens)}finally{renderer.setRenderTarget(null);scene.fog=fog;scene.background=bg;beacon.visible=false}
  clip=new T.Mesh(new T.PlaneGeometry(1.035,.557),new T.ShaderMaterial({
   uniforms:{video:{value:rt.texture},clock:{value:0}},
   vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D video;uniform float clock;varying vec2 q;
    void main(){
     float n=fract(sin(dot(floor(q*vec2(360.,240.)),vec2(12.9898,78.23))+floor(clock*21.))*43758.54);
     float snow=1.-smoothstep(2.5,2.94,clock)+smoothstep(6.,6.4,clock);
     vec2 uv=q+vec2(.003*sin(q.y*93.+clock*14.)+snow*.08*n,0.);
     vec3 c=texture2D(video,uv).rgb;
     c*=vec3(.43,.72,.91)*(1.25-distance(q,vec2(.5)))*(.93+.07*sin(q.y*670.));
     gl_FragColor=vec4(mix(c+.026*n,vec3(n*.77),snow),1.);
     #include <colorspace_fragment>
    }`
  }))
  clip.rotation.y=pi;clip.position.set(3.17,1.204,-1.21);hall.add(clip)
 }
 function move(k,points,q){
  const j=Math.min(points.length-2,Math.floor(q)),a=points[j],b=points[j+1]
  k.root.position.lerpVectors(a,b,Math.min(1,q-j))
  const v=k===hero?local(3.17,1.2,-1.2):new V(3.17,1.2,-1.2)
  const goal=q>=points.length-1?v:b
  k.root.rotation.y=Math.atan2(goal.x-k.root.position.x,goal.z-k.root.position.z)
  k.legs.forEach((l,i)=>l.rotation.x=q>=points.length-1?0:.35*sin(12*elapsed+i*pi))
 }
 function view(camera,where,target,fov){
  camera.aspect=innerWidth/innerHeight;camera.fov=fov;camera.updateProjectionMatrix()
  camera.position.copy(where);camera.lookAt(target)
 }
 function watch(){
  move(hero,[origin,local(1,.04,-3.6),local(2.03,.04,-2.84)],elapsed)
  move(seller,[desk,new V(2.14,.04,-6.87),new V(2.17,.04,-4.5),new V(2.98,.04,-2.42)],elapsed*1.27)
  clip.material.uniforms.clock.value=elapsed
  const a=T.MathUtils.smoothstep(elapsed,2.1,2.94)
  view(lens,local(-.5,2.39,-5.39).lerp(local(3.17,1.21,-1.99),a),local(2,1.06,-2.76).lerp(local(3.17,1.204,-1.2),a),67-a*17)
  renderer.render(scene,lens)
  if(elapsed>6.64){
   reset();start()
   walkStory.talk([['Ты','Погоди… Я эту дорожку знаю! Это же наш парк. А что там светится?'],['Продавец','Какой парк? Один снег на экране. Оставь кассету мне, заменю.']],()=>{
    if(walkStory.discovery78('park78'))clearTape()
   })
  }
 }
 const lines=[
  ['Ты','Ничего себе! А вы настоящие?'],
  ['Марсианин 1','Конечно настоящие. А ты чего так удивляешься?'],
  ['Ты','Вы ещё и по-русски говорите!'],
  ['Марсианин 2','А мы тут не первый раз.'],
  ['Ты','А зачем вы меня сюда забрали?'],
  ['Марсианин 1','Поздравить хотели! У вас ведь сегодня Новый год?'],
  ['Ты','Ага. Только у нас во дворе ёлка до сих пор не горит. Лампочка в гирлянде разбилась, а таких уже нигде не найти.'],
  ['Марсианин 2','Погоди-ка. У нас тут где-то такая была… Эта?'],
  ['Ты','О! Точно такая! А можно мне её?'],
  ['Марсианин 1','Да забирай. С наступающим!'],
  ['Ты','Спасибо! И вас с наступающим! А домой вы меня вернёте?'],
  ['Марсианин 2','Конечно. Держись!']
 ]
 function chat(){
  if(mode!=='aboard'||walkStory.talking||paused)return
  look=tilt=0;hint.textContent=''
  if(!phase)return walkStory.talk(lines.slice(0,4),()=>{phase=1},'Осмотреться')
  if(phase===1)return walkStory.talk(lines.slice(4,8),()=>{phase=2},'Посмотреть лампочку')
  walkStory.talk(lines.slice(8),()=>{
   if(walkStory.bulb79()){set('return');fade.style.opacity=1}
  },'Вернуться в парк')
 }
 function step(dt){
  if(document.hidden)return
  elapsed+=dt
  if(mode==='watch')return watch()
  if(mode==='beam'||mode==='return'){
   const back=mode==='return',s=elapsed
   lens??=cam.clone()
   const a=back?1:smooth(s,0,2.25),r=back?1-smooth(s,0,.49):smooth(s,2.42,3.32)
   ship.visible=true;ship.position.set(0,7.2+(back?12*smooth(s,.42,2.34):7*(1-smooth(s,.13,2.15))),56)
   ship.rotation.y=s*.36
   beam.visible=r>0
   for(let m of beam.children)m.material.opacity=r*(m.isSprite?.76:.063)
   const lift=back?0:smooth(s,3.72,6.64)
   p.copy(land).lerp(path(0,6.36,56),lift)
   view(lens,path(.3,3.36+(back?0:5.35)*smooth(s,4.55,6.37),45.4),path(0,4.2,56),56)
   if(!back){
    lens.position.lerp(from,1-a);lens.quaternion.slerp(rotation,1-a)
    fade.style.opacity=smooth(s,6.07,6.66)
   }else fade.style.opacity=1-smooth(s,0,.6)
   renderer.render(scene,lens)
   if(back&&s>2.42){
    reset();camera(1);walkStory.checkpoint(true)
    walkStory.talk([['Ты','Супер, но откуда у них нужная лампочка? Пойду отнесу дяде Саше и дяде Коле!']])
   }else if(!back&&s>6.68){
    p.copy(land);cabin??=makeCabin78();set('aboard');fade.style.opacity=1
   }
   return
  }
  fade.style.opacity=Math.max(0,1-elapsed*1.6)
  if(elapsed>1.53&&!phase&&!walkStory.talking)chat()
  hint.textContent=walkStory.talking||!phase?'':phase===1?'E · Поговорить с марсианами':'E · Взять лампочку и попрощаться'
  cabin.draw(look,tilt,elapsed,phase)
 }
 window.addEventListener('keydown',e=>{
  if(mode==='aboard'&&!paused&&walkStory.talking&&e.code==='Escape'){
   e.stopImmediatePropagation();e.preventDefault();$('walkTalk').close();reset();p.copy(path(0,0,53.6));camera(1);walkStory.checkpoint(true);return
  }
  if(!mode||paused||walkStory.talking||e.code==='KeyM'||e.target.closest?.('#pauseToggle,#volume12'))return
  e.preventDefault();e.stopImmediatePropagation()
  if(mode!=='aboard')return
  if(e.code==='Escape'){reset();p.copy(path(0,0,53.6));camera(1);walkStory.checkpoint(true);return}
  if(!e.repeat&&phase&&['KeyE','Space','Enter'].includes(e.code))return chat()
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')look+=e.code==='ArrowLeft'?-.09:.09
  if(e.code==='ArrowUp'||e.code==='ArrowDown')tilt=clamp(tilt+(e.code==='ArrowUp'?.1:-.1),-.6,.8)
 },true)
 window.addEventListener('pointerdown',e=>{if(mode==='aboard'&&!walkStory.talking&&!paused&&e.target.tagName==='CANVAS')drag=[e.clientX,e.clientY]})
 window.addEventListener('pointermove',e=>{if(drag&&mode==='aboard'&&!paused){look-=(e.clientX-drag[0])*.005;tilt=clamp(tilt+(e.clientY-drag[1])*.005,-.6,.8);drag=[e.clientX,e.clientY]}})
 window.addEventListener('pointerup',()=>drag=null)
 hint.onclick=chat
 return {flyby82(){prepare();return ship.clone()},get state(){return [mode,elapsed]},step,streetTick,reset,get active(){return !!mode},begin(){
  if(walkStory.has('petReturned')&&!walkStory.has('park78'))walkStory.talk([['Ты','Мне тут сказали, что у этой кассеты конец какой-то странный. Можно посмотреть?'],['Продавец','Давай глянем.']],play,'Посмотреть')
 }}
}
function makeCabin78(){
 const room=new T.Scene(),lens=cam.clone(),saveParent=parent
 lens.far=310;lens.near=.045
 room.background=new T.Color(0x030817)
 room.add(new T.HemisphereLight(0xc9f8ff,0xe89675,1.51))
 const sun=new T.DirectionalLight(0xffe8ca,2.4);sun.position.set(-4,3,2);room.add(sun)
 const shell=parent=group(0,0,0,0,room)
 const teal=0x416571,brass=0xd59552,dark=0x192a41,mint=0x93ffde,silver=0x8a9aab
 const metal=new T.MeshPhongMaterial({color:0x536a81,shininess:46})
 function mesh(g,m,x,y,z){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);room.add(o);return o
 }
 function ring(x,y,z,r,w,color){
  return mesh(new T.TorusGeometry(r,w,8,64),new T.MeshPhongMaterial({color}),x,y,z)
 }
 for(const y of [-.11,5.18])mesh(new T.CylinderGeometry(5.19,5.19,.21,40),metal,0,y,0)
 for(let i=2;i<=22;i++)at(0,0,0,i*pi/12,()=>{
  B(0,2.5,-5,1.35,5,.15,i%2?0x293c54:0x354860)
  B(.646,2.5,-4.88,.068,5,.16,teal)
  for(let y of [.29,4.52])B(0,y,-4.78,1.3,.055,.096,mint,glow)
  B(0,.02,-3.4,.028,.018,3.04,silver)
 })
 const wall=new T.Shape()
 wall.moveTo(-2.06,0);wall.lineTo(2.06,0);wall.lineTo(2.06,5.12);wall.lineTo(-2.06,5.12);wall.closePath()
 const hole=new T.Path();hole.absarc(0,3,1.59,0,pi*2,true);wall.holes.push(hole)
 mesh(new T.ShapeGeometry(wall,48),metal,0,0,-4.58)
 ring(0,3,-4.5,1.65,.15,0x1a2936);ring(0,3,-4.39,1.58,.045,0xe2b585)
 for(let i=0;i<16;i++)D(1.7*cos(i*pi/8),3+1.7*sin(i*pi/8),-4.36,.041,.041,.035,silver)
 space79(room)
 // Central flight desk with inset dials, oscilloscope and a separate radio stack.
 B(0,.48,-3.29,3.21,.93,.87,dark)
 B(0,1.03,-3.17,3.65,.17,1.16,teal)
 B(0,1.38,-3.54,3.44,.59,.32,0x718599)
 B(0,1.08,-2.58,3.69,.065,.08,mint,glow)
 for(let i=0;i<3;i++){
  const x=-1.32+i*.51,r=i===1?.238:.165
  ring(x,1.39,-3.36,r,.026,dark)
  mesh(new T.CircleGeometry(r,36),new T.MeshBasicMaterial({color:0xffe7b4}),x,1.39,-3.35)
  for(let j=-4;j<=4;j++)B(x+.79*r*sin(j*.37),1.39+.79*r*cos(j*.37),-3.34,.013,.036,.013,dark).rotation.z=-j*.37
  B(x,1.43,-3.31,.018,r*1.21,.019,red).rotation.z=(i-1)*.76+.16
 }
 B(.54,1.38,-3.35,1.01,.49,.13,dark)
 for(let i=0;i<42;i++)B(.13+i*.02,1.39+.09*sin(i*.25)+.025*sin(i),-3.27,.017,.036,.02,mint,glow)
 for(let i=0;i<3;i++)B(1.35,1.23+i*.14,-3.34,.39,.065,.08,[mint,0xffbc43,red][i],glow)
 for(let j=0;j<2;j++)for(let i=0;i<8;i++)B(-.55+i*.15,1.15,-3.09+j*.19,.125,.07,.14,i%3?silver:brass)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)C(s*(.92+.22*j),1.19,-2.86,.067,.14,.067,j===1?red:dark)
  at(s*3.35,0,-1.96,-s*.91,()=>{
   B(0,.81,0,1.55,1.59,.69,dark)
   B(0,1.61,.07,1.71,.14,.9,silver)
   if(s<0){
    B(0,2,0,1.26,.83,.53,teal)
    B(-.13,2,.29,.87,.64,.06,dark)
    for(let j=0;j<6;j++)B(-.47+j*.13,1.98,.34,.062,.25+.18*sin(j*2),.025,mint,glow)
    for(let j=0;j<3;j++)D(.44,1.79+j*.21,.28,.09,.09,.07,brass)
   }else{
    for(let i=-1;i<=1;i++){C(i*.41,2,0,.12,.73,.12,0x89e7ff,glow);C(i*.41,2.4,0,.15,.11,.15,silver)}
   }
   for(let j=0;j<6;j++)B(0,.57+j*.092,.35,1.16,.042,.02,teal)
  })
 }
 bake(shell,false)
 const guests=[];let sleeve,offeredAt=null
 for(let k of [-1,1]){
  const g=group(k*1.33,0,-1.1,k*-.28,room);parent=g;guests.push(g)
  const skin=k<0?0x8ccb86:0xfeab64,suit=k<0?0xd04c36:0x3191b1
  g.scale.y=k<0?1.09:.84
  for(let side of [-1,1]){
   C(side*.19,.34,0,.125,.56,.125,suit);D(side*.19,.14,.09,.19,.14,.27,dark)
   if(k===1&&side===-1)continue
   D(side*.44,.89,.03,.145,.38,.16,suit).rotation.z=.3*side
   D(side*.54,.58,.12,.14,.16,.14,skin)
   C(side*.21,2.14,0,.022,.48,.022,skin);D(side*.21,2.38,0,.074,.074,.074,mint,glow)
  }
  D(0,.92,0,.41,.58,.34,suit);C(0,1.29,0,.43,.11,.4,brass)
  D(0,1.74,0,k<0?.47:.62,k<0?.55:.41,.42,skin)
  for(let i=-1;i<=1;i+=k<0?2:1){
   D(i*.235,1.81,.355,.131,.167,.095,0xfff2d1);D(i*.235,1.81,.438,.056,.086,.033,dark)
  }
  for(let i=-2;i<=2;i++)D(.048*i,1.56+i*i*.012,.39,.033,.021,.021,dark)
  D(.16,1.08,.31,.061,.061,.035,mint,glow)
  bake(g,false);parent=room
 }
 sleeve=parent=group(-.34,1.21,.03,0,guests[1])
 D(-.1,-.32,0,.145,.38,.16,0x3191b1).rotation.z=-.3
 D(-.2,-.63,.09,.14,.16,.14,0xfeab64)
 bake(sleeve,false)
 const child=hero.root.clone(true);child.visible=true;child.position.set(0,0,1.53);child.rotation.set(0,pi,0);room.add(child)
 parent=saveParent
 const gift=parent=group(-.2,-.63,.18,0,sleeve)
 C(0,0,0,.038,.086,.038,0xa8a6a2)
 for(let j=0;j<4;j++)C(0,-.033+j*.019,0,.043,.008,.043,0x4f4a46)
 D(0,.099,0,.061,.091,.061,0xffac44)
 D(-.018,.12,.049,.012,.029,.009,0xffeda2,glow)
 bake(gift,false);parent=saveParent
 return {draw(a,b,t,stage){
  guests.forEach((g,i)=>{g.position.y=.022+.022*sin(t*3+i);g.rotation.z=.042*sin(t*2+i)})
  gift.visible=stage===2
  if(stage!==2)offeredAt=null
  else offeredAt??=t
  const reach=stage===2?T.MathUtils.smoothstep(t-offeredAt,0,.72):0
  sleeve.rotation.x=-1.47*reach
  gift.rotation.x=-sleeve.rotation.x
  const focus=stage===2&&!walkStory.talking
  lens.position.set(focus?.32:1.5*sin(a),focus?1.24:1.97,focus?.35:3.56)
  lens.aspect=innerWidth/innerHeight;lens.fov=focus? 48:Math.max(55,Math.min(88,65/lens.aspect));lens.updateProjectionMatrix()
  lens.lookAt(focus?.66:4.8*sin(a),focus?1.05:1.88+4*b,focus?-.56:3.56-4.8*cos(a));renderer.render(room,lens)
 }}
}

function space79(room){
 // Hand-drawn equirectangular coastlines. Greenwich faces the cabin.
 const map=document.createElement('canvas');map.width=1024;map.height=512
 const g=map.getContext('2d')
 g.scale(1024/360,-512/180);g.translate(180,-90)
 g.fillStyle='#145297';g.fillRect(-180,-90,360,180)
 function land(c,...p){
  g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath();g.fillStyle=c;g.fill()
 }
 land('#99a46c',-17,15,-16,27,-9,32,-6,36,11,37,10,33,20,30,31,31,35,22,42,12,51,11,49,6,42,-1,40,-12,35,-20,32,-27,26,-34,18,-35,12,-18,13,-9,9,0,9,5,-3,5,-10,7)
 land('#d3b67a',-17,19,-10,32,11,36,20,30,31,31,35,22,30,14,13,17,0,15)
 land('#639761',-9,7,13,9,28,6,28,-6,15,-11,10,1,9,5)
 land('#8ba376',-9,36,-9,43,-2,44,-5,49,7,54,12,54,9,58,6,61,22,71,32,69,39,65,51,69,69,70,91,77,145,72,168,64,143,50,125,40,115,23,103,9,92,23,78,8,67,24,56,27,49,31,55,18,43,13,34,30,36,36,26,36,27,41,22,39,16,46,16,38,11,44,5,43,1,41,-1,36)
 land('#dcc28d',36,31,50,28,57,23,47,14,42,16)
 land('#7ab57b',-5,50,-7,58,-3,59,2,51)
 land('#7e9850',-80,9,-70,12,-58,7,-49,0,-35,-6,-42,-22,-51,-27,-59,-37,-68,-55,-76,-45,-70,-20,-82,-5)
 land('#658c57',-123,51,-99,72,-67,63,-54,49,-76,39,-81,25,-88,29,-95,18,-82,9,-103,18)
 land('#d3eff4',-70,79,-33,83,-18,76,-44,60,-54,66)
 land('#80a963',44,-23,47,-15,50,-13,47,-24)
 let seed=7819
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<94;i++){
  let x=rand()*260-130,y=rand()*156-78
  for(let j=0;j<17;j++){
   g.beginPath();g.ellipse(x+j*.84,y+sin(j*.19)*2+rand()*2,rand()*3,rand()*1.1,.2,0,pi*2);g.fillStyle='rgba(240,253,255,.26)';g.fill()
  }
 }
 const texture=new T.CanvasTexture(map);texture.colorSpace=T.SRGBColorSpace
 const globe=new T.Mesh(new T.SphereGeometry(3.36,64,40),new T.MeshPhongMaterial({map:texture,emissive:0x001329,shininess:13}))
 globe.position.set(1.14,6.74,-30);globe.rotation.set(.18,-1.83,-.22,'YXZ');room.add(globe)
 const halo=new T.Mesh(globe.geometry,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=pow(1.-max(dot(normalize(normalMatrix*normal),normalize(-p.xyz)),0.),3.);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float f;void main(){gl_FragColor=vec4(.4,.84,1.,f*.85);}'}))
 halo.scale.setScalar(1.012);globe.add(halo)
 for(let i=0;i<3;i++){
  const stars=[]
  for(let j=0;j<620-i*227;j++){let d=100+120*rand();stars.push((rand()-.5)*d*.92,(rand()-.32)*d*.78,-d)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  room.add(new T.Points(geo,new T.PointsMaterial({size:.85+i*.54,sizeAttenuation:false,color:[0x738aac,0xd9ecff,0xffedcf][i]})))
 }
}
