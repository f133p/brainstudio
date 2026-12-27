'use strict'
function createIntro84(speakLine,silence){
 const smooth=T.MathUtils.smoothstep
 crt85.start()
 const frames=[]
 let duration=0,closed=false,elapsed=0,click=0,last=-1
 async function load(){
  const src='assets/intro-mortal-kombat.gif'
  let decoder
  try{
   decoder=new ImageDecoder({type:'image/gif',data:await (await fetch(src)).arrayBuffer()})
   await decoder.tracks.ready
   for(let i=0;!closed&&i<decoder.tracks.selectedTrack.frameCount;i++){
    const {image}=await decoder.decode({frameIndex:i})
    if(closed){image.close();break}
    duration+=(image.duration||60000)/1e6
    frames.push({image,end:duration})
   }
  }catch{
   if(!closed&&!frames.length){
    const image=new Image()
    image.onload=()=>{if(!closed){crt85.frame(image)}}
    image.src=src
   }
  }finally{decoder?.close()}
 }
 load()
 const taps=[.53,.69,1.04,1.13,1.49,1.93,2.08,2.41,2.62,2.89]
 function press(){
  if(!audio||muted)return
  const buffer=audio.createBuffer(1,Math.ceil(.045*audio.sampleRate),audio.sampleRate)
  const samples=buffer.getChannelData(0)
  for(let i=0;i<samples.length;i++){
   const u=i/audio.sampleRate,v=u% .023
   samples[i]=(u>.023?.055:.13)*Math.exp(-v*310)*(Math.random()-.5+.6*sin(v*8900))
  }
  const source=audio.createBufferSource()
  source.buffer=buffer;source.connect(master);source.start()
 }
 const path=new T.CatmullRomCurve3([[-1.48,4.79],[-1.95,4.53],[-2.48,4.07],[-2.52,3.2],[-2.52,2.36],[-2.39,1.8],[-1.8,1.65],[1.8,1.65],[2.39,1.8],[2.52,2.36],[2.52,3.6],[2.52,4.55]].map(([x,z])=>new V(x,0,z)))
 const speed=1.8,length=path.getLength(),end=5.8+length/speed+.5
 // The animation clock waits for the exchange. The GIF has its own clock.
 let clock=0,line=null,reaction=0
 function beginLine(reply){
  const who=reply?'Ты':'Мама',text=reply?'Да, мам, сейчас.':'Подойди сюда, пожалуйста'
  const state=line={reply,caption:who+' · '+text,age:0,start:null,ended:false,fallback:false}
  const events={
   start(){if(!state.fallback)state.start=state.age},
   end(){state.ended=true},
   error(){state.fallback=true}
  }
  if(!speakLine(who,text,events))state.fallback=true
 }
 function exchange(dt){
  if(!line){beginLine(false);dt=0}
  const s=line
  s.age+=dt
  if(muted||!levels[2]||s.age>5||(s.start===null&&s.age>1.6)){
   if(!s.fallback&&!s.ended)silence()
   s.fallback=true
  }
  const age=s.age-(s.start??0)
  if(!s.reply&&(s.start!==null||s.fallback||s.ended))reaction=smooth(age,.5,.94)
  const ready=s.fallback?age>=(s.reply?1.38:1.95):s.ended&&age>=.95
  if(ready){
   if(s.reply){pauseGame();elapsed=4.25}
   else beginLine(true)
  }
  tell(line.caption)
  msgEnds=t+(closed ? .52 : .15)
 }
 p.copy(path.points[0]);hero.root.rotation.y=homeAngle=pi
 function tick(dt){
  if(document.hidden)return true
  clock+=dt
  if(closed||elapsed<3.6)elapsed+=dt
  if(!closed&&elapsed>=3.6){elapsed=3.6;exchange(dt)}
  if(elapsed>=taps[click]){click++;press()}
  if(frames.length){
   const i=frames.findIndex(f=>f.end>clock%duration)
   if(i>=0&&i!==last){crt85.frame(frames[i].image);last=i}
  }
  const u=Math.max(0,elapsed-5.8),left=Math.max(0,end-elapsed)
  const distance=speed*(u<.5?u*u:u-.25+Math.max(0,.5-left)**2)
  const next=path.getPointAt(Math.min(1,distance/length))
  const dx=next.x-p.x,dz=next.z-p.z,d=Math.hypot(dx,dz)
  if(d>0){
   const phase=step
   houseStep(dx/d,dz/d,1,d/3.17)
   step=phase+d*4.1
  }
  if(elapsed<5.8)homeAngle=pi+1.07*smooth(elapsed,5.25,5.8)
  if(left<.58)homeAngle=pi/2*(1-smooth(left,0,.58))
  return left>0
 }
 function pauseGame(){
  if(closed)return
  closed=true
  crt85.pause()
  for(const f of frames)f.image.close()
  frames.length=0
 }
 function pose(){
  const put=smooth(elapsed,4.55,5.16),rise=smooth(elapsed,5.1,5.86)
  const lean=smooth(elapsed,4.55,5.12)*(1-rise),sit=1-rise
  hero.body.position.y=-.35*sit
  hero.body.rotation.x=.07*sit+.28*lean
  hero.body.rotation.z=.39*lean
  hero.body.rotation.y=.12*reaction*(1-put)
  const tap=click?Math.exp(-25*(elapsed-taps[click-1])):0
  if(sit)for(let i=0;i<2;i++){
   hero.legs[i].rotation.x=-1.48*sit
   hero.arms[i].rotation.x=(-1.13+.63*put+.07*tap)*sit
  }
  pad84.position.set(-1.48+.68*put,.405+.012*tap-.355*put*put,4.37-.18*put)
  pad84.rotation.x=-.34*(1-put);wire85()
  // Follow the grip with the right hand until the pad rests on the floor.
  const arm=hero.arms[0]
  arm.rotation.set(arm.rotation.x,0,-.21)
  if(put&&elapsed<5.42){
   const grip=pad84.localToWorld(new V(.31-.53*put,.078,.08))
   const aimHand=hero.body.worldToLocal(grip).sub(arm.position).normalize()
   const rotation=new T.Quaternion().setFromUnitVectors(new V(0,-.384,.033).normalize(),aimHand)
   arm.quaternion.slerp(rotation,smooth(put,0,.34)*(1-smooth(elapsed,5.16,5.42)))
  }
  const mix=smooth(elapsed,4.25,8.5)
  lens.position.lerp(new V(-.91,1.49,6.03),1-mix)
  const aim=new V()
  const center=p.x*clamp(1.19-lens.aspect*.37,.25,1)
  aim.set(center,.69,p.z*.83-.07).lerp(new V(-1.44,1.04,3.92),1-mix)
  lens.lookAt(aim)
  renderer.domElement.style.opacity=String(smooth(elapsed,0,1.25))
 }
 function stop(){
  pauseGame()
  renderer.domElement.style.opacity=''
  hero.arms[0].rotation.set(0,0,-.21)
  hero.body.position.y=hero.body.rotation.x=hero.body.rotation.y=hero.body.rotation.z=0
  pad84.position.set(-.8,.05,4.19);pad84.rotation.x=0;wire85()
 }
 return {tick,pose,stop,get walking(){return elapsed>5.8}}
}

// The controller lives outside the baked cabinet so the existing pose can move it.
function makePad85(pad){
 const old=parent
 parent=pad
 const shell=new T.Shape()
 shell.moveTo(0,.139)
 shell.bezierCurveTo(.18,.139,.268,.066,.283,-.068)
 shell.bezierCurveTo(.292,-.15,.236,-.172,.166,-.135)
 shell.quadraticCurveTo(.083,-.09,0,-.09)
 shell.quadraticCurveTo(-.083,-.09,-.166,-.135)
 shell.bezierCurveTo(-.236,-.172,-.292,-.15,-.283,-.068)
 shell.bezierCurveTo(-.268,.066,-.18,.139,0,.139)
 const body=new T.ExtrudeGeometry(shell,{depth:.052,bevelThickness:.024,bevelSize:.014,bevelSegments:3,curveSegments:8})
 obj(body,0,-.026,0,1,1,1,0x202127).rotation.x=-pi/2
 for(const x of [-.161,.161]){
  C(x,.051,.006,.109,.012,.108,0x38393e)
  C(x,.058,.006,.101,.009,.1,0x101114)
 }
 C(-.161,.065,.006,.074,.012,.074,0x303239)
 B(-.161,.077,.006,.139,.022,.046,0x191a20)
 B(-.161,.077,.006,.046,.022,.139,0x191a20)
 C(-.161,.088,.006,.014,.003,.014,0x3d4146)
 for(let i=-1;i<=1;i++)for(const top of [true,false]){
  const x=.161+.057*i+(top?-.009:.009),z=(top?-.028:.041)-.022*i
  C(x,.068,z,.029,.014,.029,0x090a0d)
  D(x,.077,z,.027,.018,.027,top?0xb4b3a9:0x41434a)
 }
 D(0,.055,0,.044,.013,.021,0x090a0e)
 D(0,.065,0,.034,.013,.014,0x3867da)
 for(let i=0;i<4;i++)C(0,0,-.145-.009*i,.02-i*.0015,.01,.02-i*.0015,0x18191e).rotation.x=pi/2
 bake(pad,false);body.dispose();parent=old
 // Route the lead over the cabinet lip, then down to the top of the pad.
 const lead=new T.InstancedMesh(tube,new T.MeshLambertMaterial({color:0x17171c}),24)
 lead.frustumCulled=false;flat.add(lead)
 const part=new T.Object3D(),up=new V(0,1,0),delta=new V()
 return function wire(){
  const end=new V(0,0,-.174).applyQuaternion(pad.quaternion).add(pad.position)
  const bend=new V(-.55,.63,3.72)
  const curves=[
   new T.CubicBezierCurve3(new V(-.55,.76,3.49),new V(-.55,.76,3.65),new V(-.55,.75,3.72),bend),
   new T.CubicBezierCurve3(bend,new V(-.55,.025,3.74),new V(end.x,.025,end.z-.18),end)
  ]
  let i=0
  for(const curve of curves){
   let a=curve.v0
   for(let j=1;j<=12;j++){
    const b=curve.getPoint(j/12)
    delta.subVectors(b,a)
    part.position.lerpVectors(a,b,.5);part.scale.set(.009,delta.length()+.003,.009)
    part.quaternion.setFromUnitVectors(up,delta.normalize());part.updateMatrix()
    lead.setMatrixAt(i++,part.matrix);a=b
   }
  }
  lead.instanceMatrix.needsUpdate=true
 }
}

function createCrt85(){
 const canvas=document.createElement('canvas')
 canvas.width=480;canvas.height=330
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false
 const screen=new T.Mesh(new T.PlaneGeometry(.97,.97*330/480),new T.MeshBasicMaterial({map}))
 screen.position.set(-1.4,1.26,3.425);flat.add(screen)
 const menu=new Image()
 let playing=false
 function draw(image){ctx.drawImage(image,0,0);map.needsUpdate=true}
 function pause(){playing=false;if(menu.naturalWidth)draw(menu)}
 menu.onload=()=>{if(!playing)draw(menu)}
 menu.src='assets/mk3-menu-480x330.png'
 return {pause,start(){playing=true},frame(image){if(playing)draw(image)}}
}
