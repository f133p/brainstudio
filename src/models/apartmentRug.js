'use strict'
// Flat woven motifs, drawn once at room creation. Preserve UVs outside shell batching.
function apartmentRug(scene,x,y,z,w,h,kind){
 const c=document.createElement('canvas')
 c.width=1024;c.height=Math.round(1024*h/w)
 const ctx=c.getContext('2d'),W=c.width,H=c.height
 const wine='#802934',red='#a6423e',gold='#cf9050',cream='#e3bf80',ink='#342638',blue='#315056'
 function rect(d,col){ctx.fillStyle=col;ctx.fillRect(d,d,W-2*d,H-2*d)}
 function diamond(x,y,r,col,n=4,f=1){
  ctx.fillStyle=col;ctx.beginPath()
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,R=i%2?r*f:r
   ctx.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))
  }
  ctx.closePath();ctx.fill()
 }
 function flower(x,y,r){
  diamond(x,y,r,gold,16,.65);diamond(x,y,r*.62,ink,16,.62);diamond(x,y,r*.29,cream)
 }
 const simple=kind==='mat'
 for(const [d,color] of [[0,ink],[6,gold],[11,wine],[23,cream],[28,ink],[70,gold],[75,red],[84,ink],[90,kind==='wall'?'#702235':wine]])rect(d,color)
 for(let j=0;j<2;j++){
  const length=j?H:W,n=Math.round((length-98)/46)
  for(let i=j;i<=n-j;i++){
   const u=49+i*(length-98)/n
   for(const v of [49,(j?W:H)-49]){
    const x=j?v:u,y=j?u:v
    diamond(x,y,19,i%2?gold:cream);diamond(x,y,12,i%2?wine:blue);diamond(x,y,5,cream)
   }
  }
 }
 if(simple){
  for(let i=-2;i<=2;i++){
   const x=W/2+i*162
   diamond(x,H/2,78,cream);diamond(x,H/2,68,ink);diamond(x,H/2,50,red);flower(x,H/2,36)
  }
 }else{
  const R=(H-185)*.43
  for(const sx of [-1,1])for(const sy of [-1,1]){
   const X=W/2+sx*(W/2-90),Y=H/2+sy*(H/2-90)
   for(const [r,col] of [[.83,gold],[.76,ink],[.6,blue],[.45,red]]){
    ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-sx*r*R,Y);ctx.lineTo(X,Y-sy*r*R);ctx.fill()
   }
   flower(X-sx*R*.22,Y-sy*R*.22,R*.15)
  }
  for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++){
   let X=i*86+(j%2)*43,Y=j*65
   if(Math.abs(Y)<H/2-112&&Math.abs(X)+Math.abs(Y)<(W+H)/2-200-R*.8)flower(W/2+X,H/2+Y,14)
  }
  if(R<250)for(const sign of [-1,1]){
   const X=W/2+sign*310
   diamond(X,H/2,87,gold);diamond(X,H/2,78,ink);flower(X,H/2,63)
  }
  ctx.translate(W/2,H/2);ctx.scale(R<250?1.28:1,1)
  for(const [r,col] of [[1,cream],[.955,ink],[.84,red],[.78,gold],[.67,blue],[.59,ink]])diamond(0,0,R*r,col,16,.78)
  for(let i=0;i<8;i++)flower(Math.cos(i*Math.PI/4)*R*.65,Math.sin(i*Math.PI/4)*R*.65,R*.078)
  flower(0,0,R*.47);diamond(0,0,R*.105,red)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}))
 resources.keep(map,mesh.geometry,mesh.material)
 mesh.position.set(x,y,z);if(kind!=='wall')mesh.rotation.x=-Math.PI/2
 scene.add(mesh)
}