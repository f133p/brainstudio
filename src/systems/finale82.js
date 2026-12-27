'use strict'
function createFinale82(story){
 const done=()=>story.has('final82'),all=()=>toys.every((_,i)=>state(i)===2)
 const nearTree=()=>!done()&&story.has('back81')&&story.has('star81')&&story.has('tree80')&&!night81.active&&p.distanceTo(evergreen)<3.15
 function prompt(){
  if(all())return [0,0,'Установить звезду',null,'star82']
  const count=toys.filter((_,i)=>state(i)!==2).length
  return [0,0,(pocket()<0?'Найди игрушки':'Повесить '+toys[pocket()])+' · До звезды осталось повесить: '+count,null,pocket()<0?'missing82':'tree']
 }
 const lens=new T.PerspectiveCamera(46,1,.08,158),group82=new T.Group(),sky=new T.Group()
 scene.add(group82,sky);group82.visible=sky.visible=false
 const guests=[],bulbs=[],bursts=[],smooth=T.MathUtils.smoothstep
 let active=false,time=0,ship,light,star,glowMap,beat=0,bus82
 const playing=new Set()
 function track(source){
  playing.add(source)
  source.addEventListener('ended',()=>playing.delete(source),{once:true})
 }
 const bench=spots.find(s=>s[4]==='cold'),home=collector81.root.position.clone()
 const panel=document.createElement('section')
 panel.id='greeting82'
 panel.innerHTML='<small>00:00</small><div>С Новым годом!</div><strong>Ещё пять минут!</strong><br><button>Продолжить прогулку</button>'
 panel.hidden=true;document.body.append(panel)
 const button=panel.querySelector('button')
 button.onclick=()=>{if(!paused)finish()}
 window.addEventListener('keydown',e=>{
  if(!active||paused||e.code==='KeyM'||e.ctrlKey||e.metaKey)return
  if(!panel.hidden&&['KeyE','Enter','Space'].includes(e.code)&&!e.repeat)finish()
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 for(const type of ['pointerdown','touchstart','wheel','click'])window.addEventListener(type,e=>{
  if(active&&!paused&&!e.target.closest?.('#greeting82,#pauseToggle,#volume12'))e.stopImmediatePropagation()
 },true)
 function halo(g,x,y,z,r,color){
  const s=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  s.position.set(x,y,z);s.scale.setScalar(r);g.add(s);return s
 }
 function decorate(){
  const c=document.createElement('canvas');c.width=c.height=64
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [n,v] of [[0,1],[.15,.67],[.4,.21],[1,0]])grad.addColorStop(n,'rgba(255,255,255,'+v+')')
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);glowMap=new T.CanvasTexture(c)
  const tree=new T.Group();tree.position.copy(evergreen);group82.add(tree)
  const outline=new T.Shape()
  for(let j=0;j<10;j++){
   const a=j*pi/5,r=j%2?.216:.485
   outline[j?'lineTo':'moveTo'](r*sin(a),r*cos(a))
  }
  outline.closePath()
  star=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.09,bevelThickness:.035,bevelSize:.033,bevelSegments:1}),new T.MeshBasicMaterial({color:0xffdb61}))
  star.position.y=5.53;star.rotation.y=1.29;tree.add(star)
  halo(tree,.12,5.54,.045,2.2,0xff972e)
  const sphere=new T.SphereGeometry(.082,8,6)
  for(const [x,y,z,i] of garland80.bulbs82){
   const color=[0xff6544,0xffce59,0x71daff,0x62ffad][i]
   const lamp=new T.Mesh(sphere,new T.MeshBasicMaterial({color}));lamp.position.set(x,y,z);tree.add(lamp)
   bulbs.push(halo(tree,x*1.044,y,z*1.044,.74,color))
  }
  light=new T.PointLight(0xffaa56,16,6,1.7);light.position.set(1.5,1.77,.19);tree.add(light)
 }
 function build(){
  if(ship)return
  decorate()
  const old=parent
  function route(actor,start,speed,points,size){
   const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)))
   if(size)actor.root.scale.setScalar(size)
   group82.add(actor.root)
   guests.push({actor,curve,start,speed,length:curve.getLength(),block:{x:0,z:0,w:.27,d:.27,c:1,s:0}})
  }
  parent=scene
  const mom=indoorAdult(0,0,0,'winterMom');shade(mom.root,1.32,.94)
  route(mom,1.1,1.6,[[-9.77,-10.88],[-9.42,-9.5],[-8.86,-7.1],[-8.79,-5.38],[-8.57,-3.35]])
  parent=scene
  route(neighbours(0,0,0,0x582e35,0xbf7055,true,0,true),2.6,1.14,[[-7.45,-10.39],[-7.63,-9.31],[-7.85,-6.66],[-7.78,-4.94]])
  parent=scene
  route(neighbours(0,0,0,0x704278,0x8b82a9,true,1,true),3.35,1.12,[[-6.36,-10.38],[-6.55,-8.6],[-6.88,-6.17],[-6.68,-5.88]])
  const kid=(coat,hat,size,child,variant)=>person(0,0,0,coat,hat,size,'stand',undefined,child,!child,variant)
  route(kid(0xa4372c,0x244068,.94,true,4),.7,2.15,[[-8.79,9],[-8.68,4],[-8.78,1],[-9.26,-.64],[-9.84,-1.61]])
  route(school.makeDog(),1.6,2.63,[[-7.68,9],[-7.72,4],[-7.91,1],[-8.17,-.73],[-8.26,-1.48]])
  parent=scene
  route(kid(0xc06a32,0x264755,1,false,3),1.8,1.69,[[-13.19,5.94],[-13.08,4.65],[-13.18,2.45],[-13.35,-.73]],1.13)
  route(person(0,0,0,0x395f93,0xc95a34,1,'stand',undefined,true,true,2),3.15,1.83,[[-12.12,5.94],[-12.31,5.1],[-12.19,2.1],[-11.95,-.64]],.94)
  route(collector81,3.3,2.3,[[-8.97,10],[-8.64,4],[-8.86,1.78],[-10.63,-.44]])
  parent=old
  ship=rental.mars.flyby82();sky.add(ship);ship.visible=false
  makeBursts()
 }
 function pose(s){
  bulbs.forEach((b,i)=>b.material.opacity=.76+.22*sin(t*3+i*.83))
  light.intensity=16+1.3*sin(t*3)
  guests.forEach(({actor,curve,start,speed,length,block},i)=>{
   const d=clamp((s-start)*speed,0,length),u=d/length
   const pos=curve.getPointAt(u),dir=curve.getTangentAt(u),root=actor.root
   root.position.copy(pos);root.position.y=surfaceAt(pos.x,pos.z)
   const walk=smooth(d,0,.23)*(1-smooth(u,.9,1)),phase=d*5.6+i
   const heading=Math.atan2(dir.x,dir.z),turn=Math.atan2(evergreen.x-pos.x,evergreen.z-pos.z)-heading
   root.rotation.y=heading+Math.atan2(sin(turn),cos(turn))*smooth(u,.79,1)
   root.position.y+=walk*.04*Math.abs(sin(phase))
   const stride=.39*walk*sin(phase)
   actor.legs?.forEach((l,j)=>l.rotation.x=(j%2?1:-1)*stride)
   actor.arms?.forEach((a,j)=>a.rotation.x=(j?-1:1)*stride-.14-(j?0:smooth(u,.91,1)*Math.max(0,sin(t*2.1+i))**4*1.5))
   if(actor.tail)actor.tail.rotation.y=sin(t*13)*.78
   if(actor===collector81)root.rotation.z=walk*.044*sin(phase)
   block.x=pos.x;block.z=pos.z
  })
 }
 function prepare(){
  build();group82.add(collector81.root);collector81.reset();collector81.root.visible=true
  mother.root.visible=false;school.gather82(true);group82.visible=true;grannies.forEach(g=>g.root.visible=false)
  bench[0]=-7.55;bench[1]=-4.6;thrown.visible=false
 }
 function restore(){
  prepare();pose(99)
  for(const {block} of guests)if(!obstacles.includes(block))obstacles.push(block)
 }
 function close(){
  active=false;dome.material.color.set(0xffffff);sky.visible=false;panel.hidden=true
  document.body.classList.remove('film82');clearControls()
  bus82?.disconnect();bus82=null
  for(const source of playing){source.stop();source.disconnect()}
  playing.clear()
 }
 function reset(){
  close();mother.root.visible=true;school.gather82(false);group82.visible=false
  for(const {block} of guests){const i=obstacles.indexOf(block);if(i>=0)obstacles.splice(i,1)}
  if(ship){for(const leg of collector81.legs)leg.rotation.x=0;scene.add(collector81.root);collector81.root.position.copy(home);collector81.root.rotation.z=0}
  bench[0]=-6.9;bench[1]=-11.22;grannies.forEach(g=>g.root.visible=true)
 }
 function finish(){
  close();restore();camera(1);story.checkpoint(true)
 }
 function ask(){
  if(!nearTree()||!all()||packing||flightBall||frosty.busy)return
  story.talk([['Ты','Ну, мои пять минут прошли. Пора встречать Новый год']],()=>{
   if(!nearTree()||!all())return
   const from=p.clone(),oldYaw=yaw,oldPitch=pitch;yaw=1.18;pitch=.21
   p.set(-10,0,-3.35)
   if(!story.event81('final82','Установил звезду. С Новым годом!',0)){p.copy(from);yaw=oldYaw;pitch=oldPitch;return}
   active=true;time=beat=0;clearControls();endLook();focus=null;until=0
   document.body.classList.add('film82')
   prepare();sky.visible=true;angle=hero.root.rotation.y=-pi/2
   if(audio){bus82=audio.createGain();bus82.connect(master)}
  },'Установить звезду',['Позже',null,()=>$('walkTalk').close()])
 }
  const colors=[0xffbd50,0xff506b,0x55ffe3,0x98afff,0xff86e2]
 function makeBursts(){
  const specs=[[11.9,-.43,.64,0],[12.8,.34,.69,1],[13.55,-.04,.59,2],[14.87,-.69,.68,4],[15.18,.46,.73,0],[16.26,-.23,.63,3],[17.25,-.33,.68,1],[18,.48,.63,2],[18.8,-.58,.54,0],[19,.04,.72,4],[19.32,.57,.65,0]]
  specs.forEach(([at,x,y,k],id)=>{
   const count=124,geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*6*3),3),rgb=new T.BufferAttribute(new Float32Array(pos.array.length),3)
   geom.setAttribute('position',pos);geom.setAttribute('color',rgb)
   const mat=new T.PointsMaterial({size:.52,map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,fog:false})
   const points=new T.Points(geom,mat);points.frustumCulled=false;sky.add(points)
   const rays=Array.from({length:count},(_,i)=>{
    const a=i*2.39996,b=2*i/count-1,r=Math.sqrt(1-b*b)
    return new V(r*cos(a),b,r*sin(a)).multiplyScalar(6.2+1.6*sin(i*71+id))
   })
   bursts.push({at,x,y,points,pos,rgb,rays,color:new T.Color(colors[k]),flash:halo(sky,0,0,0,8,colors[k])})
  })
 }
 function sound(){
  if(!bus82)return
  if(beat<4&&time>=beat*2.16){
   beat++
   if(voices.bell83)track(play(voices.bell83,.66,1,bus82))
   else for(const [hz,g] of [[74,.1],[147,.16],[176,.07],[295,.1],[398,.04]])track(tone(hz,hz,4,g,0,bus82))
  }
  if(beat===4&&time>8.9){
   beat++
   for(let i=0;i<12;i++)track(tone(390+i*24,660+i*13,.42,.011,i*.065,bus82,'triangle'))
  }
 }
 function boom(){
  if(!bus82)return
  track(tone(134,29,.82,.32,0,bus82))
  const f=audio.createBiquadFilter(),g=audio.createGain(),now=audio.currentTime
  f.frequency.setValueAtTime(3200,now);f.frequency.exponentialRampToValueAtTime(145,now+.74)
  g.gain.setValueAtTime(.34,now);g.gain.exponentialRampToValueAtTime(.001,now+1.25)
  f.connect(g).connect(bus82);track(play(noise,1,.77,f))
 }
 function fireworks(dt){
  dome.material.color.setRGB(1-.83*smooth(time,8,12),1-.76*smooth(time,8,12),1-.52*smooth(time,8,12))
  const h=Math.tan(lens.fov*pi/360),w=h*lens.aspect
  sky.position.copy(lens.position);sky.quaternion.copy(lens.quaternion)
  for(const {at,x,y,points,pos,rgb,rays,color,flash} of bursts){
   const age=time-at
   points.visible=flash.visible=age>=0&&age<2.24
   if(!points.visible)continue
   if(age<dt)boom()
   points.position.set(34*w*x,34*h*y,-34);flash.position.copy(points.position);flash.material.opacity=.95*Math.exp(-age*9)
   const scale=Math.min(1,lens.aspect)
   rays.forEach((v,i)=>{
    for(let j=0;j<6;j++){
     const q=Math.max(0,age-j*.034),r=(1-Math.exp(-q*1.73))*scale,l=i*6+j
     pos.setXYZ(l,v.x*r,v.y*r-2.16*q*q,v.z*r)
     const a=(1-j/6)*(1-smooth(age,1+.39*sin(i),2.22))*(2.45+.64*cos(i*45+age*17))
     rgb.setXYZ(l,(color.r+.21)*a,(color.g+.14)*a,(color.b+.12)*a)
    }
   })
   pos.needsUpdate=rgb.needsUpdate=true
  }
  const u=(time-13.25)/5.44
  ship.visible=u>0&&u<1
  if(ship.visible){
   const depth=27-8*sin(pi*u)
   ship.position.set((2*u-1)*(depth*w+5),depth*h*(.53+.1*u+.29*smooth(u,.49,.94)),-depth)
   ship.rotation.set(.18+.13*sin(pi*u),u*2,.14*cos(pi*u))
   ship.scale.setScalar(Math.min(1.24,lens.aspect))
  }
 }
 function frame(dt){
  time+=dt
  const pull=smooth(time,.56,7.9),rise=smooth(time,8.4,12.65)
  lens.aspect=innerWidth/innerHeight;lens.fov=48+5*pull+19*rise
  lens.updateProjectionMatrix()
  lens.position.set(-6.1+4.87*pull+4.3*rise,2.14+.36*pull+1.66*rise,-1.64-.5*pull+1.36*rise)
  lens.lookAt(-12.55+1.26*pull,3.05-.48*pull+5.43*rise,-3.35-1.91*Math.exp(-((time-3.8)**2)/2.81))
  garland80(0);pose(time);sound();fireworks(dt)
  dome.position.copy(lens.position);skyFrame(t);trackMoon(evergreen);streetLights.update(evergreen,dt)
  renderer.render(scene,lens)
  if(time>21.46&&panel.hidden){panel.hidden=false;button.focus()}
  if(time>28)finish()
 }

 return {get active(){return active},nearTree,prompt,ask,reset,restore,frame,idle(){if(done()){pose(99);thrown.visible=false}}}
}
