/* Static baked meshes only. Keep Three's triangle tests and hit ordering. */
function indexCameraObstacles(T,roots,cameraRay){
  const inverse=new T.Matrix4(),local=new T.Ray(),end=new T.Vector3(),segment=new T.Box3()
  const blocks=new WeakMap(),seen=new Set(),stride=192
  function groupBounds(position){
    const result=[],v=new T.Vector3()
    for(let i=0;i<position.count;i+=stride){
      const box=new T.Box3(),limit=Math.min(position.count,i+stride)
      for(let j=i;j<limit;j++)box.expandByPoint(v.fromBufferAttribute(position,j))
      result.push(box.expandByScalar(.0001))
    }
    return result
  }
  for(const root of roots)root.traverse(mesh=>{
    if(seen.has(mesh)||mesh.raycast!==T.Mesh.prototype.raycast||mesh.isSkinnedMesh||mesh.isInstancedMesh)return
    seen.add(mesh)
    const geo=mesh.geometry,pos=geo.attributes.position
    if(!pos||geo.index||pos.count<576||pos.usage!==T.StaticDrawUsage||geo.morphAttributes.position)return
    const version=pos.version,original=mesh.raycast
    if(!blocks.has(geo))blocks.set(geo,groupBounds(pos))
    const boxes=blocks.get(geo)
    if(!geo.boundingBox)geo.computeBoundingBox()
    mesh.raycast=function(caster,hits){
      if(caster!==cameraRay||this.geometry!==geo||geo.attributes.position!==pos||pos.version!==version||
         geo.index||Array.isArray(this.material)||geo.drawRange.start!==0||geo.drawRange.count!==Infinity||
         !Number.isFinite(caster.far))return original.call(this,caster,hits)
      inverse.copy(this.matrixWorld).invert()
      local.copy(caster.ray).applyMatrix4(inverse)
      caster.ray.at(caster.far,end).applyMatrix4(inverse)
      segment.makeEmpty().expandByPoint(local.origin).expandByPoint(end).expandByScalar(.0001)
      if(!segment.intersectsBox(geo.boundingBox))return
      // Merge consecutive candidate blocks. Restore the shared range even on errors.
      let start=-1
      try{
        for(let i=0;i<=boxes.length;i++){
          const b=boxes[i]
          if(b&&segment.intersectsBox(b)&&local.intersectsBox(b)){
            if(start<0)start=i
          }else if(start>=0){
            geo.setDrawRange(start*stride,(i-start)*stride)
            original.call(this,caster,hits)
            start=-1
          }
        }
      }finally{geo.setDrawRange(0,Infinity)}
    }
  })
}
