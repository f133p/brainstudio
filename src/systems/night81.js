'use strict'
function createNight81(story){
 const has=story.has,night=new T.Scene(),entry=new V(3,0,20.18),crown=new V(-12.55,5.26,-3.35)
 const bounds={minX:-17.16,maxX:20.52,minZ:-18.9,maxZ:21.87}
 world.register('night81',{scene:night,bounds,obstacles,cameraBlocks})
 let torch,active=false,built=false,on=false,sign,star,portal,spot,beam,flash,glint,particles,sound,next=0,chase=0
 const axis=new V(0,1,0),aim=new V(),target=new V(),hand=new V()
 let climb=0,tracking=false,tilt=0
 const wanted=new V(),cross=new V()
 function build(){
  if(built)return
  const old=parent
  night.background=new T.Color(0x020510)
  night.fog=new T.FogExp2(0x071328,.041)
  night.add(new T.HemisphereLight(0x74a8c4,0x39223e,.47))
  const rim=new T.DirectionalLight(0x76a4bd,.40)
  rim.position.set(-8,13,-11);night.add(rim)
  // Keep only permanent architecture. The shared vertex buffers stay read-only.
  const cold=new T.MeshLambertMaterial({vertexColors:true,color:0x9aaabe,side:T.DoubleSide})
  const black=new T.MeshLambertMaterial({color:0x040912,side:T.DoubleSide})
  resources.keep(cold,black)
  function copy(g,dest){
   for(const child of g.children){
    if(child.isGroup){const h=child.clone(false);dest.add(h);copy(child,h)}
    else if(child.isMesh&&child.geometry.attributes.color&&child.material!==glow){
     const m=child.clone(false);m.material=child.material===glass?black:cold;dest.add(m)
    }
   }
  }
  const floor=ground.clone(false);floor.material=cold;night.add(floor)
  const track=pathSnow.clone(false);track.material=cold;night.add(track)
  for(const g of [...structures81,outerSnow81,bushes81]){
   if(g===spruce81||Math.abs(g.position.x)>31||Math.abs(g.position.z)>32)continue
   const base=g.clone(false);night.add(base);copy(g,base)
   if(houses81.includes(g)){
    parent=group(0,0,0,0,base)
    for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
     if(!j&&(g===shopHouse&&Math.abs(i)<=1||g===houses81[0]&&!i))continue
     B(i*2.48,1.76+j*2.65,-.012,1.54,1.42,.022,0x030710)
    }
    bake(parent,false)
   }
   if(g===shopExterior){
    sign=shopPrint(base,'П Р О Д У К Т Ы',0,3.34,1.122,4.59,.63,'#ff6453','#290d15')
    parent=group(0,0,0,0,base)
    for(const [x,y,w,h] of [[0,1.98,1.3,.94],[-2.35,1.66,2.58,1.74],[2.35,1.66,2.58,1.74]]){
     B(x,y,.595,w,h,.014,0x020710)
     for(let j=0;j<19;j++){
      const a=j*2*pi/19,b=a+.27
      const edge=k=>[x+.49*w*cos(k)/Math.max(Math.abs(cos(k)),Math.abs(sin(k))),y+.49*h*sin(k)/Math.max(Math.abs(cos(k)),Math.abs(sin(k))),.607]
      const q=edge(a),r=edge(b),u=[x+.27*w*cos(a*2)*.54,y+.26*h*sin(a),.614]
      const v=q.map((n,i)=>n+(u[i]-n)*(.07+.66*sin(j*4.321+x)**4))
      rod(...q,...v,.009,0x9ab6cf)
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...q,...r,...v],3))
      const shard=new T.Mesh(geo,lit);shard.userData.c=j%3?0x38536e:0x6c92ae;parent.add(shard)
     }
    }
    bake(parent,false)
   }
   if(Math.abs(g.position.x-8.68)<.01&&Math.abs(g.position.z+11.3)<.01){
    base.rotation.z=-.105;base.position.y=-.14
    parent=group(0,0,0,0,base)
    B(1.76,.9,0,.79,.28,1.75,0x291e24).rotation.z=-.47
    for(let i=0;i<12;i++)rod(-.3,1.2,.783,-.3+.68*cos(i*2),1.2+.27*sin(i*2),.792,.014,0xa4b1bd)
    D(2.38,.32,1.31,.38,.37,.155,ink).rotation.x=1.3
    bake(parent)
   }
  }
  parent=group(0,0,0,0,night)
  // Tapered, forking tendrils cling to the snow and turn up the walls.
  function root(x,y,z,dx,dy,dz,r,n,phase){
   for(let i=0;i<n;i++){
    const k=1-i/n,a=phase+i*.85
    const X=x+dx+.17*sin(a),Y=y+dy+.054*sin(a*1.7),Z=z+dz+(dy?.035:.18)*cos(a)
    rod(x,y,z,X,Y,Z,r*k+.012,i%3?0x261823:0x40212a)
    if(i%6===2&&r>.07)root(X,Y,Z,dx*.46+.26*cos(a),dy*.55,dz*.39+(dy?0:.22*sin(a)),r*.36,6,a+2)
    x=X;y=Y;z=Z
   }
  }
  for(let i=0;i<16;i++){
   const x=-15+i*2,z=-11.44-(x+10)*.224
   if(x<3)root(x,0,z,.01,.47,0,.13,12+i%6,i)
   root(x,.08,x<3?z:-12,.26*cos(i*4),0,.48,.125,10+i%12,i)
   if(i%3===0)root(x,.075,21.9,-.08,0,-.47,.105,17,i)
   if(x<-.9||x>7)root(x,0,22.6,0,.54,0,.165,17,i)
  }
  const {x,z}=crown
  rod(x,0,z,x,5.16,z,.146,0x483643)
  for(let i=0;i<32;i++){
   const a=2.4*i,h=.66+i*.118,r=1.78-i*.041
   const X=x+r*cos(a),Z=z+r*sin(a)
   rod(x,h,z,X,h+.31,Z,.054,0x4a343c)
   rod(X,h+.31,Z,X+.23*cos(a+.4),h+.73,Z+.23*sin(a+.4),.026,0x55424c)
   rod(X,h+.31,Z,X+.36*cos(a-.7),h+.36,Z+.36*sin(a-.7),.019,0x513138)
  }
  bake(parent,false);parent=old
  for(const [x,z] of [[-9.1,2],[4.3,.62],[13.72,3],[2.72,-10.6]]){
   const lamp=new T.PointLight(0xff1123,16,6.8)
   lamp.position.set(x,4.34,z);night.add(lamp)
   const haze=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xe81324,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending}))
   haze.scale.setScalar(2.7);haze.position.copy(lamp.position);night.add(haze)
   const bulb=new T.Mesh(new T.SphereGeometry(.115,8,5),new T.MeshBasicMaterial({color:0xad2638}))
   bulb.position.copy(lamp.position);night.add(bulb)
  }
  const outline=new T.Shape()
  for(let i=0;i<10;i++){
   const a=i*pi/5,r=i%2?.204:.48
   outline[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
  }
  outline.closePath()
  star=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.085,bevelSize:.024,bevelThickness:.02,bevelSegments:1}),new T.MeshStandardMaterial({color:0xffb328,roughness:.54}))
  star.position.copy(crown);night.add(star)
  portal=group(3,.055,20.18,0,night)
  for(let i=0;i<3;i++){
   const ring=new T.Mesh(new T.TorusGeometry(1.09+.085*i,.032-i*.009,6,56),new T.MeshBasicMaterial({color:0x96f9ff}))
   ring.rotation.x=pi/2;portal.add(ring)
  }
  glint=new T.PointLight(0x35ecff,9,5);glint.position.y=.55;portal.add(glint)
  torch=parent=group(0,0,0,0,night)
  C(0,0,0,.043,.21,.043,0xd78523)
  C(0,.119,0,.068,.067,.068,ink)
  C(0,.155,0,.057,.013,.057,0xffedbf,glow)
  bake(torch,false);parent=old
  spot=new T.SpotLight(0xffedc3,100,13,.34,.52,1.45)
  night.add(spot,spot.target)
  beam=new T.Group();night.add(beam)
  for(let i=1;i<=7;i++){
   const geo=new T.CylinderGeometry(.31*i,.038,7.7,24,1,true).translate(0,3.85,0)
   const m=new T.MeshBasicMaterial({color:0xffecc5,transparent:true,opacity:.016,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
   beam.add(new T.Mesh(geo,m))
  }
  const dust=[]
  for(let i=0;i<3400;i++)dust.push(20*sin(i*29.317),6+6*sin(i*18.491),22*cos(i*41.653))
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  particles=new T.Points(geo,new T.PointsMaterial({color:0x94bed6,size:.033,transparent:true,opacity:.56}));night.add(particles)
  flash=document.createElement('div')
  flash.style.cssText='position:fixed;inset:0;pointer-events:none;background:#daf4ff;opacity:0;z-index:9999'
  document.body.append(flash)
  night.traverse(object=>{
   if(object.geometry)resources.keep(object.geometry)
   if(object.material)resources.keep(object.material)
  })
  built=true
 }
 function resume(){
  build();active=true;on=has('torch83')||has('star81')
  climb=tilt=0;tracking=star.visible=false;aim.set(0,0,0);world.enter('night81');clearControls();yardAudio.pauseChat()
  if(speaker)try{speaker.stop()}catch{}
  window.speechSynthesis?.cancel();next=0;chase=0;focus=null;until=0
  $('help').style.display='none';snowButtons()
 }
 function exitShop(){
  if(!has('flash81')||has('night81'))return
  if(story.event81('night81','Весь двор потемнел. Попробую осмотреться с фонариком',1435)){
   resume();flash.animate([{opacity:1},{opacity:0}],{duration:720});pitch=.24
  }
 }
 function stop(){
  if(!active)return
  active=false;world.enter('courtyard')
  if(sound){sound.disconnect();sound=null}
  $('hint').style.display='none';snowButtons()
 }
 function limit(){
  p.z=clamp(p.z,bounds.minZ,p.x>16.9?16:bounds.maxZ)
  p.x=clamp(p.x,bounds.minX,p.z>16?16.9:bounds.maxX)
 }
 function skip(o){return menBlocks.includes(o)||o.x===-1.53&&o.z===-2.3||o.x===1.02&&o.z===-.94||o.x===.32&&o.z===19.43}
 function audioFrame(dt){
  if(!audio||muted||document.hidden)return
  if(!sound){sound=bus();sound.gain.value=.72}
  if(has('star81'))chase=Math.min(1,chase+dt*.105)
  if(t<next)return
  next=t+(has('star81')?.65-.37*chase:1.7)
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),pan=audio.createPanner(),now=audio.currentTime
  src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=has('star81')?320+chase*540:166
  pan.panningModel='HRTF'
  pan.positionX.value=.58*sin(t*4)
  pan.positionZ.value=has('star81')?3-2*chase:1
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.084+chase*.34,now+(has('star81')?.045:.39))
  const duration=has('star81')?.23:1.53
  gain.gain.exponentialRampToValueAtTime(.001,now+duration)
  src.connect(filter);filter.connect(gain);gain.connect(pan);pan.connect(sound);src.start();src.stop(now+duration)
  if(has('star81'))tone(104,31,.19,.06+chase*.17,0,sound)
 }
 function frame(dt){
  limit();camera(1-Math.exp(-12*dt));audioFrame(dt)
  if(arm<3.8){
   const k=1-arm/3.8
   cam.position.x+=.83*cos(yaw)*k
   cam.position.z-=.83*sin(yaw)*k
   cam.position.y+=.94*k
  }
  const found=has('star81'),d=Math.hypot(crown.x-p.x,crown.z-p.z)
  const forward=new V(-sin(yaw),0,-cos(yaw))
  const alignment=forward.dot(target.subVectors(crown,p).setY(0).normalize())
  hero.root.rotation.y=yaw+pi
  // Separate the player's raw view from the gradual upward sweep. Hysteresis
  // keeps the beam steady at the edge of the cone while the player walks.
  tracking=on&&!found&&d<(tracking?6.6:6.1)&&alignment>(tracking?.89:.94)&&pitch<.69
  climb=clamp(climb+dt*(tracking?.46:-.81),0,1)
  const ease=T.MathUtils.smoothstep(climb,0,1),blend=T.MathUtils.smoothstep(climb,0,.32)
  const lift=clamp(.12-pitch,-.5,.48)
  hero.arms[1].rotation.x=on?-1.48-(aim.lengthSq()?Math.asin(clamp(aim.y,-1,1)):lift):-.21
  hand.set(0,-.428,.055);hero.arms[1].localToWorld(hand)
  wanted.copy(forward);wanted.y=Math.tan(lift);wanted.normalize()
  target.copy(crown);target.y=1.12+(crown.y-1.12)*ease
  target.sub(hand).normalize()
  wanted.lerp(target,blend).normalize()
  if(!on||!aim.lengthSq())aim.copy(wanted)
  else{
   const delta=aim.angleTo(wanted)
   cross.crossVectors(aim,wanted)
   if(cross.lengthSq()<1e-12)cross.copy(axis)
   aim.applyAxisAngle(cross.normalize(),Math.min(delta*(1-Math.exp(-10*dt)),dt*2.85)).normalize()
  }
  // Apply only a render offset. Restoring the save never changes mouse pitch.
  const framing=Math.atan2(crown.y-cam.position.y,Math.hypot(crown.x-cam.position.x,crown.z-cam.position.z))
  const offsetY=clamp(framing-cam.rotation.x-.235,0,.92)*ease
  tilt+=(offsetY-tilt)*(1-Math.exp(-6*dt))
  cam.rotation.x+=tilt
  torch.visible=spot.visible=beam.visible=on
  torch.position.copy(hand);torch.quaternion.setFromUnitVectors(axis,aim)
  hand.addScaledVector(aim,.16)
  spot.position.copy(hand);spot.target.position.copy(hand).add(aim)
  beam.position.copy(hand);beam.quaternion.setFromUnitVectors(axis,aim)
  star.visible=on&&!found&&climb>=.95&&hand.distanceTo(crown)<10&&target.subVectors(crown,hand).normalize().dot(aim)>.9997
  star.rotation.y=yaw
  portal.visible=found;glint.intensity=10+3*sin(t*4)
  sign.material.color.setScalar(.18+.12*sin(t*5)**2+(sin(t*13)>.82?.38:0))
  particles.position.y=.51*sin(t*.49);particles.position.x=.6*sin(t*.23)
  const hint=!on?'E · Включить фонарик':found?(entry.distanceTo(p)<1.3?'E · Вернуться во двор':''):star.visible&&d<=5.8?'E · Снять звезду':''
  $('hint').textContent=hint
  $('hint').style.display=hint?'block':'none'
  night.add(hero.root)
  try{renderer.render(night,cam)}finally{scene.add(hero.root)}
 }
 function act(){
  if(air||paused||menuOpen||shop.collection.active)return
  if(!on){
   if(story.event81('torch83','')){on=true;$('hint').textContent='';$('hint').style.display='none'}
   return
  }
  if(has('star81')){
   if(entry.distanceTo(p)<1.3&&story.event81('back81','Вернулся во двор со звездой.')){
    angle=hero.root.rotation.y;stop();flash.animate([{opacity:.9},{opacity:0}],{duration:550});camera(1)
   }
  }else if(on&&star.visible&&Math.hypot(crown.x-p.x,crown.z-p.z)<=5.8){
   if(story.event81('star81','Нашёл звезду! Обратно через светящийся круг у «Продуктов».'))star.visible=false
  }
 }
 return {resume,exitShop,stop,frame,limit,skip,act,get active(){return active}}
}
