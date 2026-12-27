'use strict'
// Only the courtyard shader has the porch shadow caster. Other scenes reuse lit.
function balanceMoonlight(material,T){
 const sampleLamp = `
 #if NUM_SPOT_LIGHT_SHADOWS > 0 && NUM_DIR_LIGHT_SHADOWS > 0
  // Sum both halves of a fading lamp before suppressing the moon.
  localKey += max(directLight.color.r,directLight.color.b);
 #endif
 `
 const fixedOcclusion = `
 #if NUM_DIR_LIGHT_SHADOWS > 0 && UNROLLED_LOOP_INDEX >= NUM_SPOT_LIGHT_SHADOWS
 if(directLight.visible && dot(directLight.color,vec3(1.))>.0001){
   vec3 fixedPos=cameraPosition+(geometryPosition+.018*geometryNormal)*mat3(viewMatrix);
   directLight.color*=yardVisibility(fixedPos,yardProjection[UNROLLED_LOOP_INDEX-NUM_SPOT_LIGHT_SHADOWS],float(UNROLLED_LOOP_INDEX-NUM_SPOT_LIGHT_SHADOWS));
 }
 #endif
 `
 const shadeMoon = `
 #if NUM_SPOT_LIGHT_SHADOWS > 0 && NUM_DIR_LIGHT_SHADOWS > 0
  // Fade direct moonlight across the lit pool, including the lamp's shadow.
  // geometryPosition is in view space. Transform it into the doorway frame.
  vec3 yardPos = cameraPosition + geometryPosition * mat3(viewMatrix);
  vec2 delta = yardPos.xz - vec2(-10.,-12.);
  vec2 porch = abs(vec2(dot(delta,vec2(.975897,-.218230)),
                        dot(delta,vec2(.218230,.975897))-.56));
  float roof = (1.-smoothstep(1.305,1.48,porch.x)) *
               (1.-smoothstep(.77,.95,porch.y)) * (1.-smoothstep(2.45,2.50,yardPos.y));
  float shopRoof=(1.-smoothstep(3.97,4.1,abs(yardPos.x-3.))) *
   (1.-smoothstep(.76,.92,abs(yardPos.z-22.29))) * (1.-smoothstep(2.76,2.80,yardPos.y));
  directLight.color *= (1.-max(roof,shopRoof))*(1.-.52*smoothstep(.65,1.75,localKey));
 #endif
 `
 material.onBeforeCompile=shader=>{
  shader.uniforms.yardDepth={value:lampViews.atlas.texture}
  shader.uniforms.yardProjection={value:lampViews.matrices}
  shader.uniforms.yardSide={value:lampViews.grid}
  shader.uniforms.yardPixel={value:1/lampViews.width}
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',fixedShadowGLSL+'\nvoid main() {')
  let chunk=T.ShaderChunk.lights_fragment_begin
  for(const type of ['Point','Spot']){
   const call='get'+type+'LightInfo( '+type.toLowerCase()+'Light, geometryPosition, directLight );'
   chunk=chunk.replace(call,call+sampleLamp+(type==="Spot"?fixedOcclusion:""))
  }
  const sun='getDirectionalLightInfo( directionalLight, directLight );'
  chunk=chunk.replace(sun,sun+shadeMoon)
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>', 'float localKey = 0.0;\n'+chunk)
 }
}

// Move the shadow volume in whole shadow texels without rotating the light.
function createMoonTracker(light,T){
 const offset=light.position.clone(),axis=offset.clone().normalize()
 const right=new T.Vector3().crossVectors(light.up,axis).normalize()
 const up=new T.Vector3().crossVectors(axis,right)
 const step=(light.shadow.camera.right-light.shadow.camera.left)/light.shadow.mapSize.x
 const snap=v=>Math.round(v/step)*step
 scene.add(light.target)
 return point=>{
  const x=point.dot(right),y=point.dot(up)
  light.target.position.copy(point).addScaledVector(right,snap(x)-x).addScaledVector(up,snap(y)-y)
  light.position.copy(light.target.position).add(offset)
 }
}
