'use strict';
function createDvorSurface(obstacles,clamp,bankHeight=()=>0){
function topAt(o,x,z){
 switch(o.kind){
 case 'garage':return 3.106-.182*Math.abs(x)
 case 'sand':return Math.abs(x)>1.505?.34:Math.abs(z)>1.19?.383:.23
 case 'car':return .965
 case 'metal':return z<-1.04?clamp((z+1.84)*2.22+.14,.14,1.64):clamp(.936-(z-.165)*.61,.225,1.64)
 case 'ice':{
   const v=1.5*(z-1)
   const h=v< -3.75?.076+.212*clamp(Math.ceil((v+6)*4),0,9):v< -3?1.98:.064+1.89*(1-clamp((v+3)/6,0,1))**2
   return h*clamp((1.82-Math.abs(x))/.45,0,1)
 }
 case 'wall':return x<-.94?.43:.78
 default:return o.kind
 }
}
function surfaceAt(x,z){
 let h=z>20.42&&Math.abs(x-3)<1.46?Math.min(.48,.16*Math.ceil((z-20.42)/.36)):0
 h=Math.max(h,bankHeight(x,z))
 for(const o of obstacles){
   if(!o.kind)continue
   const a=x-o.x,b=z-o.z,X=a*o.c-b*o.s,Z=a*o.s+b*o.c
   if(Math.abs(X)<=o.w+.07&&Math.abs(Z)<=o.d+.07)h=Math.max(h,topAt(o,X,Z))
 }
 return h
}

// Only the actual snowy cap may receive a footprint, never its collision margin.
function snowAt(x,z){
 const y=surfaceAt(x,z)
 for(const o of obstacles){
   if(!o.kind)continue
   const a=x-o.x,b=z-o.z,X=a*o.c-b*o.s,Z=a*o.s+b*o.c
   if(Math.abs(X)>o.w+.07||Math.abs(Z)>o.d+.07||Math.abs(topAt(o,X,Z)-y)>.001)continue
   if(Math.abs(X)>o.w||Math.abs(Z)>o.d)return null
   if(o.kind==='sand'&&Math.abs(X)<1.505&&Math.abs(Z)<1.19)return {y,support:o}
   if(!o.snowTop)return null
   return {y:y+(o.kind==='garage'?0:typeof o.kind==='number'&&o.kind!==1.605?.005:0),support:o}
 }
 if(Math.abs(y-bankHeight(x,z))>.001)return null
 return {y,support:null}
}
return {topAt,surfaceAt,snowAt};
}

// Register the actual low-poly snow meshes before static batching.
// A small spatial index keeps each step local, even along the perimeter.
function createSnowBanks(T){
 const cells=new Map(),tops=new Map(),step=2
 function register(mesh){
   mesh.updateWorldMatrix(true,false)
   const geometry=mesh.geometry
   if(!tops.has(geometry)){
     const faces=[],p=geometry.attributes.position
     for(let i=0;i<p.count;i+=3){
       const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(p,i+j))
       const plane=new T.Plane().setFromCoplanarPoints(a,b,c)
       const {x,y,z}=plane.normal
       if(y>=-1e-6)faces.push([x,y,z,-plane.constant])
     }
     tops.set(geometry,faces)
   }
   const bounds=new T.Box3().setFromObject(mesh)
   if(bounds.max.y<=0)return mesh
   const item={inverse:mesh.matrixWorld.clone().invert().elements,faces:tops.get(geometry),y:mesh.matrixWorld.elements[13],scale:mesh.matrixWorld.elements[5]}
   for(let i=Math.floor(bounds.min.x/step);i<=Math.floor(bounds.max.x/step);i++)
     for(let j=Math.floor(bounds.min.z/step);j<=Math.floor(bounds.max.z/step);j++){
       const key=i*1024+j
       if(!cells.has(key))cells.set(key,[])
       cells.get(key).push(item)
     }
   return mesh
 }
 function height(x,z){
   const list=cells.get(Math.floor(x/step)*1024+Math.floor(z/step))
   if(!list)return 0
   let result=0
   for(const b of list){
     const m=b.inverse,u=m[0]*x+m[8]*z+m[12],v=m[2]*x+m[10]*z+m[14]
     if(u*u+v*v>1)continue
     let h=1
     for(const [nx,ny,nz,d] of b.faces){
       const r=d-u*nx-v*nz
       if(ny>1e-6)h=Math.min(h,r/ny)
       else if(r<0){h=-1;break}
     }
     result=Math.max(result,b.y+h*b.scale)
   }
   return result
 }
 return {register,height}
}
