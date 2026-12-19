'use strict'
// No idle API or a rushed exit: first-use preparation stays with the normal renderer.
function prepareFirstWalk(ball,powder){
 if(!window.requestIdleCallback||new URLSearchParams(location.search).has('coldYard'))return
 function* steps(){
  // Objects that appear during the first snowball throw, including its particles.
  for(const mesh of [ball,powder]){
   renderer.compile(mesh,cam,scene)
   yield
  }
  // The storefront is visible on the approach from the entrance.
  renderer.compile(shopExterior,cam,scene)
  yield
  for(const mesh of shopExterior.children){
   const map=mesh.material?.map
   if(map?.isCanvasTexture){renderer.initTexture(map);yield}
  }
  // Exact local bounds let Three reject static, distant faces before triangle tests.
  for(const root of cameraBlocks){
   const meshes=[]
   root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.geometry.boundingBox)meshes.push(o)})
   for(const mesh of meshes){
    const geo=mesh.geometry
    if(geo.boundingBox||!geo.boundingSphere)continue
    const sphere=geo.boundingSphere.clone().applyMatrix4(mesh.matrixWorld)
    if(sphere.distanceToPoint(new V(-9,1,-5))>13)continue
    geo.computeBoundingBox()
    yield
   }
  }
  for(const _ of shop.prepareWindow())yield true
 }
 const jobs=steps()
 let count=0
 function idle(deadline){
  if(!indoors||document.hidden||paused||homeTape.active)return
  if(count>=3&&menuOpen){setTimeout(queue,120);return}
  if(deadline.timeRemaining()<1.5){queue();return}
  try{
   const end=performance.now()+2
   do{
    const job=jobs.next()
    if(job.done)return
    count++
    if(count<=5||job.value)break
   }while(performance.now()<end&&deadline.timeRemaining()>1)
   queue()
  }catch(e){console.warn('First walk warmup stopped',e)}
 }
 function queue(){requestAnimationFrame(()=>requestIdleCallback(idle))}
 requestAnimationFrame(()=>requestAnimationFrame(queue))
}
