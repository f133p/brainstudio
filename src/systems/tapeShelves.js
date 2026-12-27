'use strict'
function buildTapeShelves(hall,catalog,photo,actors){
 const prints=[],groups=[],slots=[],offsets=[],lens=cam.clone()
 let section=-1,index=0,returning=false,blend=0
 const origin=new V(),rotation=new T.Quaternion(),goal=new V(),view=new T.Quaternion()
 const aim=new T.Object3D(),aimTarget=new V()
 const tag=document.createElement('div')
 tag.style.cssText='position:fixed;bottom:3%;left:50%;transform:translateX(-50%);background:#101d38ed;color:#fff0cd;font:600 15px system-ui;padding:10px 18px;border-radius:12px;z-index:15;pointer-events:none;text-align:center'
 const title=document.createElement('div')
 tag.style.cssText+=';width:min(390px,94vw);height:32px;box-sizing:border-box;padding:0;display:grid;place-items:center;font-size:clamp(10px,2.7vw,14px);bottom:1vh'
 title.style.cssText=tag.style.cssText+';width:min(515px,95vw);bottom:calc(1vh + 36px);top:auto;font-size:clamp(11px,2.75vw,16px);line-height:1.05;height:38px'
 tag.textContent='WASD — выбор　 E — осмотр　 Esc — выйти'
 tag.id='tapeKeys';title.id='tapeTitle';function showHints(show){document.body.classList.toggle('atRack',show);for(const el of [title,tag])el.style.display=show?'grid':'none'}
 showHints(false);document.body.append(tag,title)
 const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.118,.39,.226)),new T.LineBasicMaterial({color:0xffcd54}))
 resources.keep(outline.geometry,outline.material)
 const saved=parent
 catalog.forEach((items,j)=>{
  offsets.push(slots.length)
  const cols=8,center=-2-j*1.96
  const rack=group(0,0,center,0,hall);groups.push(rack)
  items.forEach(([title,id],i)=>{
   const z=((cols-1)/2-i%cols)*Math.min(.295,1.79/cols),y=2.16-.43*Math.floor(i/cols)
   const holder=group(-4.44,y,z,0,rack)
   parent=group(0,0,0,0,holder)
   B(0,0,0,.104,.375,.213,0x211f29);bake(parent,false)
   const face=photo('covers/'+id+'.png',.054,0,0,.206,.364,pi/2)
   holder.add(face)
   const spine=shopPrint(holder,title,0,0,.108,.343,.083,'#fff2d5','#393344')
   spine.rotation.z=pi/2;resources.keep(spine.material.map)
   prints.push(spine.material.map)
   slots.push(holder)
  })
 })
 parent=saved
 function pick(n){
  if(section===0&&n===1&&!(walkStory.has('petReturned')&&!walkStory.has('park78')))n=index===0?2:index===2?0:Math.max(0,index-8-1)
  index=n
  const box=slots[offsets[section]+index];box.add(outline)
  title.textContent=catalog[section][index][0]
 }
 function enter(j){
  for(const rack of groups)rack.visible=true
  section=j;returning=false;blend=0
  clearControls();endLook();origin.copy(cam.position);rotation.copy(cam.quaternion)
  const z=groups[j].position.z
  hall.updateWorldMatrix(true,true)
  goal.set(-4.44+Math.max(1.39,1.1/cam.aspect,1.21/Math.max(.55,1-90/innerHeight))/Math.tan(cam.fov*pi/360),1.34,z).applyMatrix4(hall.matrixWorld)
  aim.position.copy(goal);aim.lookAt(aimTarget.set(-4.44,1.34,z).applyMatrix4(hall.matrixWorld));view.copy(aim.quaternion);view.multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),pi))
  hero.root.visible=false;actors()[1].root.visible=false

  $('hint').style.display='none';showHints(true);pick(0)
 }
 function exit(immediate=false){
  if(section<0)return
  showHints(false);returning=true;outline.removeFromParent()
  if(immediate){
   cam.position.copy(origin);cam.quaternion.copy(rotation);hero.root.visible=true;actors()[1].root.visible=true
   groups.forEach(g=>g.visible=true);slots.forEach(b=>b.position.x=-4.44)
   section=-1;clearControls()
  }
 }
 function input(e){
  if(section<0)return false
  e.preventDefault()
  if(returning||e.repeat)return true
  const count=catalog[section].length,c=8
  switch(e.code){
   case 'Escape':exit();break
   case 'KeyE':shop.collection.video(offsets[section]+index,false);break
   case 'KeyA':if(index%c)pick(index-1);break
   case 'KeyD':if(index%c<c-1&&index<count-1)pick(index+1);break
   case 'KeyW':if(index>=c)pick(index-c);break
   case 'KeyS':if(index+c<count)pick(index+c);break
  }
  return true
 }
 function draw(dt){
  blend=clamp(blend+(returning?-1:1)*dt*3.5,0,1)
  const k=blend*blend*(3-2*blend)
  cam.position.lerpVectors(origin,goal,k);cam.quaternion.slerpQuaternions(rotation,view,k)
  slots.forEach((b,i)=>b.position.x+=((-4.44+(i===offsets[section]+index?.145*k:0))-b.position.x)*(1-Math.exp(-dt*19)))
  if(returning&&!blend)exit(true)
  // Keep the HUD below the bottom row. Only the family rack faces the glass counter.
  lens.copy(cam,false)
  const shift=Math.min(.42,(80+innerHeight*.01)/innerHeight)*k
  lens.zoom*=Math.min(1,(1-shift)*1.39/1.26)
  if(section===2)lens.near=Math.max(cam.near,(goal.distanceTo(aimTarget)-.55)*k)
  lens.updateProjectionMatrix()
  lens.projectionMatrix.elements[9]-=shift
  lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
  renderer.render(scene,lens)
 }
 // All three racks sit behind solid exterior walls. Keep them together on approach.
 let nextPrint=0
 function setNearby(distanceSq){
  slots[1].visible=(walkStory.has('petReturned')&&!walkStory.has('park78'))
  // Stage one print per frame on the boulevard, before the door comes into view.
  if(distanceSq<32**2&&nextPrint<prints.length){
   const map=prints[nextPrint++]
   if(map.image?.width)renderer.initTexture(map)
  }
  for(const rack of groups)rack.visible=distanceSq<16**2||section>=0
 }
 return {setNearby,get active(){return section>=0},enter,exit,input,draw}
}
