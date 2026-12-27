'use strict'
function createWinterYard(people){
 function retain(item){resources.keep(item);return item}
 const actors=people.map((n,i)=>({n,phase:1.77*i,voice:0,attention:0}))
 function animate(dt){
  const garageLine=['key','reply','frost','start'].indexOf(speaker?.yardLine)
  const line=garageLine>=0?8+garageLine:yardAudio.talking
  const who=line>=0&&line<12?2*Math.floor(line/4)+line%2:-1
  const ease=1-Math.exp(-5*dt)
  actors.forEach((state,i)=>{
   const {n,phase}=state,other=people[i^1],r=n.root.position
   const s=t+phase,d=r.distanceTo(p)
   state.voice+=((who===i?1:0)-state.voice)*ease
   state.attention+=((d<2.65&&who<0?1:0)-state.attention)*ease
   const v=state.voice,h=n.gaze
   const aim=q=>{
    const a=Math.atan2(q.x-r.x,q.z-r.z)-n.root.rotation.y-n.body.rotation.y
    return Math.atan2(sin(a),cos(a))
   }
   const turn=aim(p),look=Math.abs(turn)<1.8?state.attention:0
   const pair=aim(other.root.position)
   const interest=who===i||who===(i^1)?1:.36+.22*sin(s*1.34)
   const yaw=clamp(pair*interest*(1-look)+turn*look,-.66,.66)
   h.rotation.y+=(yaw+.066*sin(s*1.6)-h.rotation.y)*ease
   const pitch=(i<2?.12:i>3?.18:.01)+.058*sin(s*1.43)+v*.087*sin(7*s)-look*.07
   h.rotation.x+=(pitch-h.rotation.x)*ease
   if(i===2||i===3){
    const free=1-clamp(Math.abs(n.body.rotation.x)*4,0,1)
    h.rotation.z=free*.105*sin(2.7*s)
    n.body.rotation.z=free*.04*sin(2.1*s)
   }
   if(i<2)n.arms[0].rotation.x-=v*(.22+.14*sin(6*s))
   if(i===4){
    n.arms[0].rotation.x=-1.25-.21*sin(3.36*s)
    n.arms[1].rotation.x=-1.44+.18*sin(3.36*s)+v*.29
    h.rotation.x+=.008*sin(4*s)
   }
   if(i===5){
    const warm=Math.max(0,sin(.69*s))**8*(1-v)
    n.body.rotation.z=.019*sin(1.8*s)
    n.arms.forEach((arm,j)=>{
     arm.rotation.x=-.31-.18*sin(2*s+j)-warm*1.2-(j?(v+.43*Math.max(0,sin(s))**4)*(.92+.22*sin(5*s)):0)
     arm.rotation.y=(1-j*2)*warm*(.63+.055*sin(s*13))
    })
   }
  })
 }

 // Use a small shared pool. Each puff detaches at exhalation.
 const vapor=new T.Group()
 scene.add(vapor)
 const temp=new V()
 function puff(period,phase,echo=false){
  const mist=new T.Sprite(retain(new T.SpriteMaterial({
   map:soft,color:0xe8f1ff,transparent:true,depthWrite:false
  })))
  vapor.add(mist)
  mist.visible=false
  const start=new V(),dir=new V()
  let previous=-1
  return (actor,engine=false)=>{
   if(!engine&&actor.root?.visible===false){mist.visible=false;return}
   const age=(t+phase)%period
   if(previous<0||age<previous){
    if(engine){
     start.set(8.68-2.11*cos(.21)+.55*sin(.21),.26,-11.3+2.11*sin(.21)+.55*cos(.21))
     dir.set(-.8,0,.18)
    }else{
     const pivot=actor.head||actor.gaze||actor.body
     start.set(0,actor.head?.126:actor.gaze?-.089:1.081,actor.head?.301:.287)
     pivot.localToWorld(start)
     dir.set(0,0,1).transformDirection(pivot.matrixWorld)
    }
   }
   previous=age
   const u=age/(engine?1.88:1.46)
   mist.visible=u<1&&start.distanceToSquared(p)<225
   if(!mist.visible)return
   mist.position.copy(start).addScaledVector(dir,(engine?1:.66)*u)
   mist.position.y+=u*u*(engine?.55:.27)
   mist.position.x+=.21*u*u+(echo?-.083:.052)*u*sin(t*4+phase)
   const size=(engine?.27:.255)+u*(engine?1.32:echo?.66:.93)
   mist.scale.set(size,size*.78,1)
   mist.material.opacity=(engine?.37:echo?.58:.86)*Math.sin(pi*Math.sqrt(u))
  }
 }
 const outside=[...people,...rental.club.friends,...school.outsideKids]
 const breaths=Array.from({length:outside.length+1},(_,i)=>{
  const period=2.57+(i%5)*.157
  const a=puff(period,i*1.71),b=puff(period,i*1.71-.22,true)
  return actor=>{a(actor);b(actor)}
 })
 const exhaust=[0,.64,1.28].map(k=>puff(1.92,k))

 // Tint the existing flurry in world coordinates, including its moving origin.
 const tint=new T.Float32BufferAttribute(new Float32Array(flakes.length).fill(1),3)
 fg.setAttribute('color',tint)
 flurry.material.vertexColors=true
 flurry.material.needsUpdate=true
 const cells=new Map()
 for(const {at} of streetLights.lamps){
  for(let x=Math.floor((at.x-4)/8);x<=Math.floor((at.x+4)/8);x++)
   for(let z=Math.floor((at.z-4)/8);z<=Math.floor((at.z+4)/8);z++){
    const key=x*1024+z
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(at)
   }
 }
 let nextTint=0
 function lightSnow(){
  if(t<nextTint&&nextTint-t<.1)return
  nextTint=t+.066
  for(let i=0;i<flakes.length;i+=3){
   const x=flakes[i]+flurry.position.x,y=flakes[i+1],z=flakes[i+2]+flurry.position.z
   const bulbs=cells.get(Math.floor(x/8)*1024+Math.floor(z/8))
   let glow=0
   if(bulbs)for(const a of bulbs){
    const h=a.y-y
    if(h<-.36)continue
    const d=(a.x-x)**2+(a.z-z)**2
    glow=Math.max(glow,(1-d/(1.1+Math.max(0,h)*2.7))*(1-.09*Math.abs(h)))
   }
   tint.setXYZ(i/3,.74+1.66*glow,.83+.52*glow,1-.44*glow)
  }
  tint.needsUpdate=true
 }

 // Both tire tracks follow the axle spacing and heading of the orange car.
 const tread=new T.InstancedMesh(cube,retain(new T.MeshBasicMaterial({
  color:0x747ea4,transparent:true,opacity:.32,depthWrite:false
 })),180)
 let count=0
 const stamp=new T.Object3D()
 for(const side of [-1,1])for(let j=0;j<42;j++){
  const u=-1.34-j*.119,w=.83*side+.012*j*j/42
  const x=8.68+u*cos(.21)+w*sin(.21),z=-11.3-u*sin(.21)+w*cos(.21)
  const ground=snowAt(x,z)
  if(!ground||ground.y>.03)continue
  for(const k of [-1,1]){
   stamp.position.set(x+k*.054*sin(.21),ground.y+.024,z+k*.054*cos(.21))
   stamp.rotation.y=.21+k*.32
   stamp.scale.set(.079,.003,.111)
   stamp.updateMatrix()
   tread.setMatrixAt(count++,stamp.matrix)
  }
 }
 tread.count=count
 scene.add(tread)
 const shape=retain(orb.clone()),limit=480
 const birth=new T.InstancedBufferAttribute(new Float32Array(limit),1)
 shape.setAttribute('birth',birth)
 const paws=new T.InstancedMesh(shape,bootInk,limit)
 paws.count=0
 paws.frustumCulled=false
 scene.add(paws)
 const last=new V()
 let slot=0,foot=1
 const pads=[[0,-.029,.05,.042],[-.053,.017,.017,.021],[-.021,.044,.018,.023],[.021,.044,.018,.023],[.053,.017,.017,.021]]
 function trail(){
  const dog=school.dogRoot
  if(!dog||!dog.visible)return
  dog.getWorldPosition(temp)
  const d=temp.distanceTo(last)
  if(d<.32)return
  const a=Math.atan2(temp.x-last.x,temp.z-last.z)
  last.copy(temp)
  if(d>1.2||temp.distanceToSquared(p)>400)return
  const q=dog.position
  if(q.x>13.8&&q.x<28.2&&q.z>-4.2&&q.z<16.2)return
  const c=cos(a),s=sin(a)
  foot*=-1
  const x=temp.x+foot*.094*c,z=temp.z-foot*.094*s
  const center=snowAt(x,z)
  if(!center)return
  for(const [u,v,width,length] of pads){
   const X=x+u*c+v*s,Z=z-u*s+v*c,b=snowAt(X,Z)
   if(!b||b.support!==center.support)continue
   stamp.position.set(X,b.y+(b.y===0?.026:.01),Z)
   stamp.rotation.y=a
   stamp.scale.set(width,.004,length)
   stamp.updateMatrix()
   birth.setX(slot,t)
   paws.setMatrixAt(slot,stamp.matrix)
   slot=(slot+1)%limit
   paws.count=Math.min(limit,paws.count+1)
  }
  birth.needsUpdate=paws.instanceMatrix.needsUpdate=true
 }
 return dt=>{
  vapor.visible=!rental.inside()&&!rental.club.inside()
  if(!vapor.visible)return
  animate(dt)
  lightSnow()
  trail()
  breaths[0](hero)
  for(let i=0;i<outside.length;i++)breaths[i+1](outside[i])
  for(const emit of exhaust)emit(null,true)
 }
}


// Both men follow the packed path in single file around the hood and bench.
function createGarland80(){
 const spot=spots.find(q=>q[4]==='ok'),old=parent
 const colors=[0xc45447,0xd8a554,0x5485ba,0x46977d]
 function wire(g,count,point,stride){
  parent=g
  let a=point(0)
  for(let i=1;i<=count;i++){
   const b=point(i)
   rod(...a,...b,.017,0x243038)
   if(i%stride===0){
    const [x,y,z]=b
    C(x,y-.034,z,.035,.07,.035,0x313338)
    if(count===144)bulbs82.push([x,y-.115,z,i/stride%4]);D(x,y-.115,z,.059,.083,.059,colors[i/stride%4])
   }
   a=b
  }
  bake(g,false)
  g.visible=false
  return g
 }
 const bulbs82=[]
 const branches=wire(group(evergreen.x,0,evergreen.z,0,scene),144,i=>{
  const a=i*pi/18,r=2.09-i*.009
  return [r*sin(a),.99+i*.021-.115*sin(i*pi/9)**2,r*cos(a)]
 },3)
 const bundles=men.map(n=>wire(group(0,-.568,.038,0,n.arms[0]),32,i=>{
  const a=i*pi/8
  return [.18*sin(a),-.025+i*.002,.19*(1-cos(a))]
 },4))
 const replacement=parent=group(0,0,0,0,men[0].body)
 C(0,0,0,.043,.085,.043,0x99918b)
 D(0,.103,0,.065,.094,.065,0xffac44)
 bake(replacement,false)
 replacement.visible=false
 parent=old
 const grip=new V(),socket=new V()
 const middle=[[10.8,-9.58],[9,-9.45],[6.3,-9.6],[5.45,-11.33],[3.4,-11.68],[1.9,-11.69],[-2,-11.34],[-4.85,-11],[-5.98,-10.03],[-8.36,-9.98],[-9.26,-9.31],[-9.72,-6.95]]
 const routes=[
  [[10.95,-10.42],...middle,[-10.1,-5.84],[-10.41,-4.78]],
  [[11.58,-11.78],[11.66,-10.43],...middle,[-9.86,-6.04]]
 ].map(list=>new T.CatmullRomCurve3(list.map(([x,z])=>new V(x,0,z))))
 const lengths=routes.map(r=>r.getLength()),speed=1.57
 const start=[2.55,2.89],finish=Math.max(...lengths.map((l,i)=>start[i]+l/speed))
 let active=false
 return Object.assign(update,{bulbs82})
 function update(dt){
  const given=walkStory.has('given80')
  if(!given&&!active)return
  active=given
  const time=given?Math.min(finish+1.3,walkStory.carry80+dt):0
  const done=given&&(walkStory.has('tree80')||walkStory.carryStep(time,time>=finish+1.3))
  branches.visible=done
  men.forEach(({root,body,arms,legs},i)=>{
   const route=routes[i],u=clamp((time-start[i])*speed/lengths[i],0,1)
   const pos=route.getPointAt(u),dir=route.getTangentAt(u)
   root.position.copy(pos)
   root.position.y=surfaceAt(pos.x,pos.z)
   const block=menBlocks[i]
   block.x=pos.x;block.z=pos.z
   const turn=T.MathUtils.smoothstep(time,start[i]-.63,start[i])
   const stop=T.MathUtils.smoothstep(time,start[i]+lengths[i]/speed-.25,start[i]+lengths[i]/speed+.48)
   const heading=Math.atan2(dir.x,dir.z)
   const initial=i?-1:-1.94
   root.rotation.y=initial+turn*Math.atan2(sin(heading-initial),cos(heading-initial))
   root.rotation.y+=(Math.atan2(evergreen.x-pos.x,evergreen.z-pos.z)-root.rotation.y)*stop
   bundles[i].visible=given&&!done
   const lean=(1-turn)*(i?.14:.28)
   body.rotation.x=lean
   body.position.set(0,.83*(1-cos(lean)),-.83*sin(lean))
   const stride=u>0&&u<1?.39*sin(u*lengths[i]*5.9):0
   legs.forEach((leg,j)=>leg.rotation.x=(j?stride:-stride)-lean)
   arms.forEach((arm,j)=>{
    arm.rotation.y=(j?-1:1)*(1-turn)*.57
    arm.rotation.x=done?-.17+.08*sin(t*2+i+j):turn<1?
     -1.47+.12*sin(time*9+i+j):j?-.22-stride:-1.48-.93*stop
   })
  })
  // The new bulb moves from Kolya’s right mitten into the coil in his left.
  const [left,right]=men[0].arms
  left.updateMatrix();right.updateMatrix()
  grip.set(0,-.58,.105).applyMatrix4(right.matrix)
  socket.set(.08,-.56,.16).applyMatrix4(left.matrix)
  replacement.position.copy(grip.lerp(socket,T.MathUtils.smoothstep(time,.34,1.54)))
  replacement.visible=given&&!done
  spot[0]=given?men[0].root.position.x:11
  spot[1]=given?men[0].root.position.z:-10.6
  spot[2]=given?'Поговорить с дядей Колей и дядей Сашей':'Поговорить у машины'
 }
}
