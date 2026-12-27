'use strict'
// Keep the number of shader inputs constant. Only two nearby bulbs need shadow maps.
function createStreetLights(T,scene){
 const lamps=[],slots=[],pos=new T.Vector3()
 function register(source,dx=0,dz=0,lift=0,arm=null){
  // Identical cones at both ends of the fade. Only the shadow weight changes.
  const at=source.getWorldPosition(new T.Vector3())
  source.removeFromParent()
  const bulb=new T.SpotLight(source.color,source.intensity,source.distance,1.19,.32,source.decay)
  bulb.position.set(at.x+dx,at.y,at.z+dz)
  bulb.target.position.set(at.x+dx*3,0,at.z+dz*3)
  // A shallow outward tilt retains the shaft direction in the light cone.
  if(arm!==null){
   bulb.target.position.x+=.12*Math.cos(arm)
   bulb.target.position.z-=.12*Math.sin(arm)
  }
  scene.add(bulb,bulb.target)
  bulb.userData.lift=lift
  lamps.push({bulb,lift,power:bulb.intensity,at,rank:0})
 }
 for(let i=0;i<2;i++){
  const light=new T.SpotLight(0xffffff,0,8,1.19,.32,1.5)
  light.castShadow=true
  light.shadow.mapSize.set(512,512)
  light.shadow.normalBias=.018
  light.shadow.bias=-.00038
  light.shadow.camera.near=.28
  const updateShadow=light.shadow.updateMatrices
  const projection={matrixWorld:new T.Matrix4(),target:light.target,angle:.87,distance:8}
  light.shadow.updateMatrices=function(source){
   const lift=light.userData.lift||0
   if(!lift)return updateShadow.call(this,source)
   projection.matrixWorld.copy(light.matrixWorld)
   projection.matrixWorld.elements[13]+=lift
   updateShadow.call(this,projection)
  }
  scene.add(light,light.target)
  slots.push({light,lamp:null,blend:0})
 }
 function update(point,dt){
  let first=null,second=null
  for(const lamp of lamps){
   const at=lamp.at
   const range=lamp.bulb.distance
   lamp.rank=((at.x-point.x)**2+(at.z-point.z)**2)/(range*range)
   if(lamp.rank>1.5)continue
   if(slots.some(s=>s.lamp===lamp))lamp.rank*=.85
   if(!first||lamp.rank<first.rank){second=first;first=lamp}
   else if(!second||lamp.rank<second.rank)second=lamp
  }
  const step=Math.min(.08,dt*2)
  for(const slot of slots){
   const light=slot.light
   if(slot.lamp&&slot.lamp!==first&&slot.lamp!==second){
    slot.blend=Math.max(0,slot.blend-step)
    if(!slot.blend){slot.lamp.bulb.intensity=slot.lamp.power;slot.lamp=null}
   }
   if(!slot.lamp){
    slot.lamp=[first,second].find(l=>l&&!slots.some(s=>s.lamp===l))
    if(!slot.lamp){light.intensity=0;light.shadow.autoUpdate=false;continue}
    const {bulb,lift}=slot.lamp
    light.position.copy(bulb.position)
    light.color.copy(bulb.color)
    light.distance=bulb.distance
    light.decay=bulb.decay
    light.target.position.copy(bulb.target.position)
    light.userData.lift=lift
    light.shadow.camera.near=lift+.28
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.autoUpdate=true
    light.shadow.needsUpdate=true
   }
   const lamp=slot.lamp
   if(lamp===first||lamp===second)slot.blend=Math.min(1,slot.blend+step)
   light.intensity=lamp.power*slot.blend*slot.blend*(3-2*slot.blend)
   lamp.bulb.intensity=lamp.power-light.intensity
  }
 }
 return {lamps,register,update,follow(root,dt){update(root.getWorldPosition(pos),dt)}}
}
