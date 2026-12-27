'use strict'
// Static geometry only. The two live slots still render actors at close range.
function fixedCaster(group){
 for(const mesh of group.children)if(mesh.isMesh&&mesh.material===lit){
  mesh.castShadow=true
  mesh.receiveShadow=true
  mesh.userData.outdoorStatic=true
 }
 return group
}
function bakeLampViews(){
 const lights=[],solids=new T.Scene()
 scene.updateMatrixWorld(true)
 // Three r160 places shadowed lights first. The remaining spots retain scene order.
 scene.traverseVisible(o=>{
  if(o.isSpotLight&&!o.castShadow)lights.push(o)
  if(!o.userData.outdoorStatic)return
  const proxy=new T.Mesh(o.geometry,lit)
  proxy.matrixAutoUpdate=false;proxy.matrix.copy(o.matrixWorld)
  solids.add(proxy)
 })
 const grid=Math.ceil(Math.sqrt(lights.length)),tile=Math.min(320,Math.floor(renderer.capabilities.maxTextureSize/grid))
 const width=tile*grid
 const atlas=new T.WebGLRenderTarget(width,width,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false})
 const depth=solids.overrideMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 const camera=new T.PerspectiveCamera(),matrices=[]
 const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),prev=renderer.getRenderTarget(),viewport=renderer.getViewport(new T.Vector4())
 const auto=renderer.autoClear
 const run=()=>{
  atlas.viewport.set(0,0,width,width);renderer.setRenderTarget(atlas)
  renderer.autoClear=false
  renderer.setClearColor(0xffffff,1);renderer.clear()
  try{
   lights.forEach((light,i)=>{
    const lift=light.userData.lift||0
    camera.position.copy(light.position);camera.position.y+=lift
    camera.lookAt(light.target.position)
    camera.near=.28+lift;camera.far=light.distance
    camera.fov=(lift?.87:light.angle)*360/Math.PI
    camera.updateProjectionMatrix()
    atlas.viewport.set(i%grid*tile,Math.floor(i/grid)*tile,tile,tile);renderer.setRenderTarget(atlas)
    renderer.render(solids,camera)
    matrices[i]=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   })
  }finally{
   renderer.autoClear=auto;renderer.setClearColor(clear,alpha);renderer.setRenderTarget(prev)
   renderer.setViewport(viewport)
  }
 }
 run()
 renderer.domElement.addEventListener('webglcontextrestored',run)
 return {atlas,matrices,grid,width}
}
const fixedShadowGLSL=`
#if NUM_SPOT_LIGHTS > NUM_SPOT_LIGHT_SHADOWS && NUM_DIR_LIGHT_SHADOWS > 0
uniform sampler2D yardDepth;
uniform mat4 yardProjection[NUM_SPOT_LIGHTS - NUM_SPOT_LIGHT_SHADOWS];
uniform float yardSide, yardPixel;
float compareYard(vec2 uv,float d){
 return step(d,unpackRGBAToDepth(texture2D(yardDepth,uv)));
}
float yardVisibility(vec3 pos,mat4 projection,float index){
 vec4 clip=projection*vec4(pos,1.);
 if(clip.w<=0.)return 1.;
 vec3 q=clip.xyz/clip.w*.5+.5;
 if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;
 vec2 tile=vec2(mod(index,yardSide),floor(index/yardSide));
 vec2 coord=(tile+q.xy)/yardSide;
 vec2 px=coord/yardPixel-.5;
 vec2 start=clamp((floor(px)+.5)*yardPixel,tile/yardSide+yardPixel*.5,(tile+1.)/yardSide-yardPixel*1.5);
 vec2 w=fract(px);
 float d=q.z-.0004;
 vec2 dx=vec2(yardPixel,0.),dy=dx.yx;
 return mix(mix(compareYard(start,d),compareYard(start+dx,d),w.x),
            mix(compareYard(start+dy,d),compareYard(start+dx+dy,d),w.x),w.y);
}
#endif
`
