'use strict'
// Distances below are in each facade's own coordinates. No collision or shadow proxies.
function addYardPatina(){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=2112
 const ctx=canvas.getContext('2d'),vertices=[],uv=[]
 let seed=126091,slot=0
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function wall(X,Z,a){
  return (x,y,z,w,h,paint,turn=0)=>{
   const c=cos(a),s=sin(a),r=a+turn,u=slot%3*512,v=Math.floor(slot/3)*192
   if(v+192>canvas.height)throw Error('Patina atlas full');slot++
   ctx.save();ctx.translate(u+8,v+8)
   ctx.beginPath();ctx.rect(0,0,496,176);ctx.clip()
   paint()
   // Broken edges of chalk and enamel.
   ctx.globalCompositeOperation='destination-out'
   ctx.fillStyle='#000'
   for(let j=0;j<1200;j++){
    ctx.globalAlpha=.15+.78*rnd()
    ctx.fillRect(rnd()*496,rnd()*176,1+rnd()*5,.5+rnd()*2)
   }
   ctx.restore()
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    vertices.push(X+c*x+s*z+(i-.5)*w*cos(r)+.001*sin(r),y+(j-.5)*h,Z-s*x+c*z-(i-.5)*w*sin(r)+.001*cos(r))
    uv.push((u+8+i*496)/1536,1-(v+8+(1-j)*176)/canvas.height)
   }
  }
 }
 function pen(path,colour,width,opacity){
  ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=opacity
  ctx.stroke(new Path2D(path))
 }
 // All wear is painted in the shared colour atlas. No relief or cast shadows.
 function chips(metal=false,side=1){
  return ()=>{
   if(side<0){ctx.translate(496,0);ctx.scale(-1,1)}
   if(metal){
    // Scuffed edge of the enamel and fine horizontal scratches.
    for(let n=0;n<14;n++){
     const x=492-462*rnd()**2,y=168-38*rnd()**2
     pen('M'+x+' '+y+'l-'+(4+rnd()*65)+' '+(rnd()*7-4),'#c3c8cb',1+rnd()*4,.15+rnd()*.37)
    }
    return
   }
   // Exposed grey primer follows a broken edge, with a fine branching crack.
   const y=35+rnd()*64
   ctx.beginPath();ctx.moveTo(496,y)
   for(let j=0;j<=60;j++)ctx.lineTo(496-j*6,y+Math.sin(j*.37)*6+Math.floor(j/12)*6+rnd()*5)
   for(let j=60;j>=0;j--)ctx.lineTo(496-j*6,y+Math.sin(j*.37)*6+Math.floor(j/12)*6+(1-j/60)*(16+rnd()*37))
   ctx.fillStyle='#c3bcb0';ctx.globalAlpha=.49;ctx.fill()
   pen('M423 '+y+'l-20 -9 -7 -20 -25 -3 -12 -18m37 21 -24 9 -8 14','#282739',2.2,.59)
  }
 }
 const garage=i=>wall(9.4+i*4.92,-17.3,-.04)
 for(let i=0;i<3;i++){
  const on=garage(i),k=i===1?1:-1
  on(.86*k,.17,2.59,1.65,.26,chips(true,k))
  on(-1.54*k,[1.93,.55,1.93][i],2.59,.31,.2,()=>{
   pen('M56 43l274 8 46 17M94 137l219 -5M348 129l43 -12','#bfc4ca',6,.36)
  })
  on(.205*k,1.04,2.59,.35,.23,()=>{
   if(k<0){ctx.translate(496,0);ctx.scale(-1,1)}
   ctx.translate(0,i*8)
   pen('M150 35Q258 41 248 97M171 45l74 15M205 104l69 -26M145 119l34 8','#d6dbda',4,.48)
  })
 }
 // ONYX, left side of blue garage.
 garage(0)(-1.9,1.52,.62,1.96,.73,()=>{
  ctx.translate(10,12);ctx.rotate(-.049)
  const mark='M73 35C5 12 1 153 55 145C110 144 130 17 70 26 M124 140L145 32L202 124L226 21 M252 27L282 83L350 14M283 80L264 151M362 22L451 145M464 14L337 150'
  pen(mark,'#30232c',21,.49);pen(mark,'#e4dcca',12,.85)
  pen('M115 159Q270 122 389 132','#e4dcca',5,.68)
 },-pi/2)
 const home=wall(-10,-12,.22)
 home(-1.68,.45,.12,1.08,.34,chips())
 home(2.2,.31,.12,2.01,.53,chips(false,-1))
 home(3.51,1.23,0,.26,.98,chips())
 const west=wall(-23,3,1.53)
 west(12.4,1.36,0,1.68,.57,()=>{
  ctx.translate(13,27);ctx.rotate(-.055)
  pen('M5 93L19 14M12 54L62 48M69 12L56 96M78 96L107 24L122 96M90 70L117 66M171 35Q132 4 137 88Q145 114 175 80M185 31L236 27M213 29L205 96M279 100L290 29Q232 27 244 55Q249 65 284 62M260 63L233 99','#63384a',5,.81)
  pen('M326 115C288 68 317 52 335 76C359 34 387 80 326 115Z','#a62c44',6,.9)
  pen('M51 133Q152 98 274 111','#6b3d54',3,.68)
  pen('M368 92L374 41Q411 31 374 63Q409 75 368 92M398 90L402 49M398 90L427 45L423 89M434 46L456 43M445 46L442 89M477 88L480 44Q449 58 476 69L456 89','#63384a',4,.85)
 })
 west(8.75,.4,.12,2.72,.32,chips(false,-1))
 const lane=wall(19,20,pi/4)
 lane(-7.89,.34,9.91+.555,.96,.29,chips(true),pi/2)
 lane(-7.93,1.48,6.86-.86,1.42,.46,()=>{
  ctx.translate(16,24);ctx.rotate(-.075)
  pen('M15 131L29 25Q107 14 49 72L20 79M78 133L91 29Q172 20 90 83L131 128M181 40C131 43 124 147 176 125C216 107 224 29 181 40M214 127L236 38Q310 50 214 127M296 34L272 127M371 54C326 7 276 139 336 128L364 85L336 88M384 38L408 86L458 34M410 84L383 141','#eee1c6',9,.82)
  pen('M68 154L352 139','#ead8ba',4,.58)
 },pi/2)
 lane(-7.93,.3,6.86+.86,1.4,.32,chips(true,-1),pi/2)
 const schoolBack=wall(-56,20.5,pi/2)
 schoolBack(3.7,1.52,-16,2.42,.94,()=>{
  ctx.translate(24,5);ctx.rotate(.04)
  pen('M8 73L12 10L60 6L55 76M73 74L104 8L119 67M86 48L116 44M141 6L139 70M184 7L183 71M141 39L185 33M213 5L208 72M255 4L211 41L252 75M277 9L275 74L319 4L317 71M157 93L199 151M202 88L153 150M248 88Q213 86 218 134Q224 161 254 140Q282 90 248 88M287 89L284 149L332 87L330 148M298 72Q311 90 326 70M372 76L363 123M360 145L362 146','#37293a',7,.79)
 },pi)
 schoolBack(-4.4,.42,-16,3.1,.6,chips(),pi)
 // One worn corner at the far end of the rental boulevard.
 lane(15.93, .36,39.85,2.45,.39,chips(false,-1),-pi/2)
 // Local marks, each drawn once. Lettering follows the available wall.
 const east=wall(24,2,-1.53),shop=wall(3,23,pi)
 home(-5.07,.34,.12,2.73,.58,chips(false,-1))
 east(1.98,.33,.12,1.31,.57,chips(false,-1))
 shop(-6.34,.36,.12,2.86,.54,chips())
 west(-14,1.06,-4.64,1.95,.69,chips(),-pi/2)
 // Chalk game on the low ledge.
 home(-2.91,.35,.12,.65,.54,()=>{
  ctx.translate(130,5);ctx.scale(.49,.95)
  pen('M147 8L139 169M294 3L302 163M8 54L441 61M18 117L439 107M32 11L98 44M93 6L35 46M180 68L255 99M248 65L185 103M330 122L398 158M396 117L328 161M17 3L432 170','#fff7cf',6,.76)
  pen('M370 12C314 8 318 54 370 48C430 41 428 8 370 12M70 126C18 124 23 168 77 160C126 156 122 123 70 126','#c4e7ef',6,.68)
 })
 // Tsoi, on the blind end facing the school walk.
 west(-14,1.66,-2.8,2.03,.69,()=>{
  pen('M22 40L13 144L73 133L84 32M74 135L92 133L86 166M139 33C96 29 88 152 126 134C165 120 177 23 139 33M185 31L172 132L239 32L229 124M200 9Q216 29 229 5M282 38L343 121M353 25L268 130M319 27L306 127M368 31L361 119L418 25L411 118M435 122L446 24Q504 16 443 69Q515 99 435 122','#302631',8,.73)
 },-pi/2)
 // Garage number, faded stencil.
 garage(1)(-.85,1.86,2.59,.61,.26,()=>{
  pen('M49 145V27L146 144V25M180 111H236M208 33C168 33 171 92 208 89C242 89 246 31 208 33M278 57Q322 -19 364 49Q382 72 275 146H375M395 30H478L421 149','#f3ecdc',14,.69)
  ctx.clearRect(315,0,7,176);ctx.clearRect(437,0,6,176)
 })
 // Chalk score on the field side.
 schoolBack(-10,.34,-8.7,1.12,.48,()=>{
  pen('M131 22L43 30L36 82C139 39 151 159 36 140M178 55L179 58M174 109L175 112M225 31Q346 2 244 78Q341 85 221 149M366 34L358 117M395 32L390 124M428 31L422 117M453 37L452 119M341 107L475 51','#fff4d9',9,.83)
 },-pi/2)
 // 9B and a graduation year.
 schoolBack(10,.34,-12.5,1.44,.46,()=>{
  pen('M98 30C17 5 6 98 87 73L98 30L67 144M209 28L141 31L129 145Q275 100 138 81M273 89L310 83M384 35C327 16 312 100 374 76L384 35L354 142M468 30C410 14 388 94 451 74L468 30L429 137','#f4dbba',8,.74)
 },pi/2)
 // A child's rocket and stars.
 east(6.17,.34,.12,1.28,.56,()=>{
  pen('M176 93Q228 21 337 21Q303 93 207 113ZM199 67L146 64L116 97L174 90M244 102L218 148L175 156L210 111M262 48C228 57 259 89 279 64Q291 45 262 48M156 108L88 152M141 108L81 126M63 22V70M37 48L89 45M379 106L442 103M409 75L412 137','#e4dfcb',6,.81)
 })
 // Boulevard lettering.
 lane(15.93,.34,35.8,1.59,.51,()=>{
  pen('M40 142L60 28M142 21L48 85L132 139M174 28L166 134L252 23L239 132M290 21L273 136M360 17L344 136M284 81L351 73M445 20C379 15 361 154 430 130C481 113 495 24 445 20','#ebdfc8',9,.73)
 },-pi/2)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;scene.add(mesh)
 resources.keep(geo,map,mat)
}
