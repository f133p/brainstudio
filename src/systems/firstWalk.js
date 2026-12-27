'use strict'
// No idle API or a rushed exit: first-use preparation stays with the normal renderer.
function prepareFirstWalk(ball,powder){
 if(!window.requestIdleCallback||new URLSearchParams(location.search).has('coldYard'))return
 // The first pan includes the distant boulevard. Upload already loaded stills
 // individually, never driving the live screens or waiting on network requests.
 function* stills(){
  const maps=new Set()
  scene.traverseVisible(o=>{
   const map=o.material?.map
   if(!map?.image)return
   if(map&&!map.isVideoTexture&&!map.isRenderTargetTexture&&!map.isCanvasTexture)maps.add(map)
  })
  for(const map of maps){
   const img=map.image
   if(!img?.width||!img.height||img.complete===false)continue
   if(img instanceof HTMLImageElement||(typeof ImageBitmap!=='undefined'&&img instanceof ImageBitmap)){
    renderer.initTexture(map)
    yield
   }
  }
 }
 function* steps(){
  // The garage icicles share one unlit program with vertex-coloured facets.
  // Submit them once while the menu is idle. No draw or synchronous status query.
  const ice=scene.children.find(o=>o.name==='garageIce')
  if(ice){renderer.compile(ice,cam,scene);yield}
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
 const jobs=steps(),images=stills()
 let imagesDone=false,turn=false
 let count=0
 function idle(deadline){
  if(!indoors||document.hidden||paused||homeTape.active)return
  if(count>=4&&menuOpen&&imagesDone){setTimeout(queue,120);return}
  if(deadline.timeRemaining()<1.5){queue();return}
  try{
   if(count>=4&&!imagesDone&&(menuOpen||(turn=!turn))){
    imagesDone=images.next().done
    queue();return
   }
   const end=performance.now()+2
   do{
    const job=jobs.next()
    if(job.done){if(!imagesDone)queue();return}
    count++
    if(count<=6||job.value)break
   }while(performance.now()<end&&deadline.timeRemaining()>1)
   queue()
  }catch(e){console.warn('First walk warmup stopped',e)}
 }
 function queue(){requestAnimationFrame(()=>requestIdleCallback(idle))}
 requestAnimationFrame(()=>requestAnimationFrame(queue))
}
