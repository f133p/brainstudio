'use strict';
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=T.MathUtils.clamp;
const save=createDvorSave(()=>localStorage);
const pocketPet=createPocketPet(save)
let seed=123;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)];
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.07,158);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('help').textContent='Для игры нужен WebGL. Включи аппаратное ускорение в браузере.';throw e}
document.body.append(renderer.domElement);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;

function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1.35?57:46;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2300000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight)}resize();onresize=resize;
scene.background=new T.Color(0xaab0d8);scene.fog=new T.FogExp2(0x999bc2,.0165);
scene.add(new T.HemisphereLight(0xd3d6ff,0xe1bbf4,1.71))
const moon=new T.DirectionalLight(0xfff0ea,.96);scene.add(moon);moon.castShadow=true;Object.assign(moon.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:.5,far:85});moon.shadow.mapSize.set(1536,1536);moon.shadow.normalBias=.016;moon.shadow.bias=-.00012;
const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
let parent=scene;function group(x=0,y=0,z=0,rot=0,p=parent){let g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g}
function at(x,y,z,a,f){let old=parent;parent=group(x,y,z,a);f(parent);parent=old}
const cube=new T.BoxGeometry(),ico=new T.IcosahedronGeometry(1,0),orb=new T.DodecahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,8),cone=new T.CylinderGeometry(.08,1,1,12);
function obj(geo,x,y,z,w,h,d,c,m=lit){let o=new T.Mesh(geo,m);o.userData.c=c;o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
const resources=createDvorResources([cube,ico,orb,tube,cone,lit,glow]);
const B=(...a)=>obj(cube,...a),D=(...a)=>obj(orb,...a),I=(...a)=>obj(ico,...a),C=(...a)=>obj(tube,...a);
function rod(x,y,z,X,Y,Z,r,c,m=lit){let v=new V(X-x,Y-y,Z-z),o=C((x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),r,c,m);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o}
// Batch rigid pieces in local coordinates
function fitHockeyStick(kid){
 const old=parent
 parent=group(0,0,0,0,kid.root)
 const top=new V(-.215,1.035,.294),heel=new V(.49,-.086,.94)
 const point=u=>top.clone().lerp(heel,u)
 for(const [a,b,r,c] of [[0,.16,.022,ink],[.16,.91,.019,0xa77348],[.91,.965,.021,ink]]){
  rod(...point(a).toArray(),...point(b).toArray(),r,c)
 }
 // Flat heel, tangent bottom edge and radiused toe in the plane of the blade.
 const shape=new T.Shape()
 shape.moveTo(-.04,.09);shape.lineTo(.004,.10)
 shape.quadraticCurveTo(.018,.068,.091,.073)
 shape.lineTo(.397,.085);shape.quadraticCurveTo(.452,.084,.45,.044)
 shape.quadraticCurveTo(.45,.001,.399,0);shape.lineTo(.065,0)
 shape.quadraticCurveTo(-.025,0,-.04,.09)
 const blade=new T.ExtrudeGeometry(shape,{depth:.023,bevelEnabled:false,curveSegments:4})
 obj(blade,.488,-.093,.935,1,1,1,ink).rotation.y=-2.68
 bake(parent);blade.dispose();parent=old
 kid.grip=()=>kid.arms.forEach((arm,i)=>{
  const hand=point(i?.355:.125).applyAxisAngle(new V(1,0,0),-kid.body.rotation.x)
  arm.quaternion.setFromUnitVectors(new V(0,-.405,.047).normalize(),hand.sub(arm.position).normalize())
 })
 kid.grip()
}
function bake(g,shadow=true){g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert(),sets=new Map(),v=new V(),col=new T.Color();
g.traverse(o=>{if(!o.isMesh)return;let mat=o.material;if(!sets.has(mat))sets.set(mat,[[],[]]);let [p,c]=sets.get(mat),m=inv.clone().multiply(o.matrixWorld),a=o.geometry.attributes.position,idx=o.geometry.index;col.set(o.userData.c)
for(let i=0;i<(idx?idx.count:a.count);i++){v.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m);p.push(v.x,v.y,v.z);c.push(col.r,col.g,col.b)}});g.clear();
for(let [mat,[p,c]] of sets){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();let mesh=new T.Mesh(geo,mat);mesh.castShadow=shadow&&mat===lit;mesh.receiveShadow=true;g.add(mesh)}return g}
const snow=0xc0ceff,white=0xe1e9ff,ink=0x25273d,wood=0x854830,red=0xbd3935,blue=0x35788d,steel=0x646b84,skin=0xffb17a;
const world=createDvorWorld(),yardZone=world.register('courtyard',{scene,bounds:{minX:-17.7,maxX:20.90,minZ:-19.38,maxZ:22.29}});
const {obstacles,cameraBlocks}=yardZone;
const {register:snowMesh,height:bankHeight}=createSnowBanks(T)
const {topAt,surfaceAt,snowAt}=createDvorSurface(obstacles,clamp,bankHeight);
function block(x,z,w,d,a=0){obstacles.push({x,z,w:w/2,d:d/2,c:cos(a),s:sin(a)})}
function solid(x,z,w,d,a,f,hide=false){block(x,z,w,d,a);at(x,0,z,a,g=>{f(g);fixedCaster(bake(g));cameraBlocks.push(g)})}
const streetLights=createStreetLights(T,scene)
function heat(x,y,z,n,d){let l=new T.PointLight(0xffad50,n,d,1.5);l.position.set(x,y,z);scene.add(l);return l}
let tex=document.createElement('canvas');tex.width=tex.height=128;let ctx=tex.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'white');grad.addColorStop(.24,'#ffffff66');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);let soft=new T.CanvasTexture(tex);resources.keep(soft);
function halo(x,y,z,r){let s=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xff9a35,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.65}));s.position.set(x,y,z);s.scale.setScalar(r);scene.add(s)}
function shade(p,w,d,x=0,z=0){let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,color:0x202254,depthWrite:false,transparent:true,opacity:.6}));o.rotation.x=-pi/2;o.position.set(x,.041,z);p.add(o);return o}
const path=[[-10,-11,0,5],[0,5,9,-11],[0,5,3,17],[3,17,3,22],[-10,-11,11,-12],[-12,1,12,2],[-9,-11,-12,9],[-4,-7,7,-4]];
function dist(x,z,[a,b,c,d]){let u=c-a,v=d-b,q=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return Math.hypot(x-a-u*q,z-b-v*q)}
const trackShade=createTracks()
let grid=new T.PlaneGeometry(76,76,238,238).rotateX(-pi/2).toNonIndexed(),pos=grid.attributes.position,cols=[];
for(let i=0;i<pos.count;i+=3){let x=pos.getX(i),z=pos.getZ(i),t=Math.min(...path.map(p=>dist(x,z,p))),c=new T.Color(snow).multiplyScalar(rr(.94,1.03)*(t<rr(.54,1.04)?.83:1));for(let j=i;j<i+3;j++){let X=pos.getX(j),Z=pos.getZ(j);pos.setY(j,.011*sin(X*13+Z*47)+.009*cos(X*61-Z*11));cols.push(c.r,c.g,c.b)}}
grid.setAttribute('color',new T.Float32BufferAttribute(cols,3));grid.computeVertexNormals();let ground=new T.Mesh(grid,lit);ground.receiveShadow=true;scene.add(ground);
parent=group();for(let p of path)for(let j=0;j<100;j++){let u=rnd();I(p[0]+(p[2]-p[0])*u+rr(-1,1),.016,p[1]+(p[3]-p[1])*u+rr(-1,1),rr(.035,.09),.009,rr(.07,.15),pick([0x96a4dc,0xa3b3e8,0xadbbf1])).rotation.y=rr(-1,1)}
function bank(...args){return snowMesh(D(...args))}
const pathSnow=bake(parent,false).children[0];parent=group(0,0,0,0,scene);for(let i=0;i<460;i++){let x=rr(-22,22),z=rr(-20,18);if(Math.abs(x)<17&&z<15&&z>-15)continue;const w=rr(.6,2.2),h=rr(.3,.98),d=rr(.6,1.9)
 if(x>15&&z>14&&z>16-h-d)continue;if(z>=15){if(x<3&&z+d>18.42)continue;if(Math.abs(x-3)>w+1.22)bank(x,-.21,z,w,h,d,snow)}
 else bank(x,x>6&&z< -6?-.94:-.21,z,w,h,d,snow)}
const outerSnow81=bake(parent,false);parent=scene;
function twilight(){
const c=document.createElement('canvas');c.width=4096;c.height=1536
let a=c.getContext('2d'),sky=a.createLinearGradient(0,0,0,840)
for(let [u,color] of [[0,'#122044'],[.42,'#283d76'],[.66,'#5167ad'],[.79,'#9295d2'],[.87,'#ffc2af'],[.93,'#c5bce4'],[1,'#999cca']])sky.addColorStop(u,color)
a.fillStyle=sky;a.fillRect(0,0,4096,1536)
for(let i=0;i<1200;i++){let x=rr(0,4096),y=rr(40,656);a.fillStyle='rgba(255,244,222,'+rr(.2,.84)+')';a.beginPath();a.arc(x,y,rr(.32,1.45),0,pi*2);a.fill()}
for(let i=0;i<74;i++){let x=rr(0,4096),y=rr(480,724),width=rr(50,340);a.fillStyle=i%3?'#e7c6ea35':'#6866a72a'
for(let offset of [-4096,0,4096]){a.beginPath();a.moveTo(x+offset,y);for(let j=1;j<12;j++)a.lineTo(x+offset+width*j/12,y-sin(j*pi/12)*(6+12*sin(i+j*1.5)**2));a.lineTo(x+offset+width,y+1);a.fill()}}
let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.RepeatWrapping
let dome=new T.Mesh(new T.SphereGeometry(125,64,48),new T.MeshBasicMaterial({side:T.BackSide,map:tx,fog:false,depthWrite:false}));dome.renderOrder=-5;scene.add(dome)
const lunar=document.createElement('canvas');lunar.width=lunar.height=256
const ctx=lunar.getContext('2d'),aura=ctx.createRadialGradient(128,128,28,128,128,128)
aura.addColorStop(0,'#ffeccb75');aura.addColorStop(1,'#ffeccb00')
ctx.fillStyle=aura;ctx.fillRect(0,0,256,256);ctx.fillStyle='#fff5d7'
ctx.beginPath();ctx.arc(128,128,28,0,2*pi);ctx.fill()
const disk=new T.CanvasTexture(lunar);disk.colorSpace=T.SRGBColorSpace
const moonSprite=new T.Sprite(new T.SpriteMaterial({map:disk,transparent:true,depthWrite:false,fog:false}))
moonSprite.position.setFromSphericalCoords(118,pi*542/1536,2*pi*1120/4096-pi/2)
moon.position.copy(moonSprite.position).setLength(44)
balanceMoonlight(lit,T)
moonSprite.scale.setScalar(31);dome.add(moonSprite);return dome}
const dome=twilight(),roofLights=[];const trackMoon=createMoonTracker(moon,T)
function skyFrame(clock){
 for(let i=0;i<roofLights.length;i++)roofLights[i].material.opacity=.1+.9*Math.pow(.5+.5*cos(clock*3.1+i*2),4)
}
// Continue the faceted snow from the boundaries of the two walkable grids.
const field=group(0,0,0,0,scene)
function snowOutskirts(left,right,back,front){
 const w=right-left,d=front-back
 const geo=new T.PlaneGeometry(w,d,Math.ceil(w/(back===38||back===20||back===56&&left===38?.34:1.14)),Math.ceil(d/(back===38||back===20?.34:1.14))).rotateX(-pi/2).translate((left+right)/2,0,(front+back)/2).toNonIndexed()
 const v=geo.attributes.position,c=new Float32Array(v.count*3)
 const base=new T.Color(snow),cool=new T.Color(snow)
 for(let i=0;i<v.count;i+=3){
  const X=v.getX(i),Z=v.getZ(i),fade=clamp((Math.max(-X,Z)-34)/10,0,1)
  const col=base.clone().lerp(cool,fade).multiplyScalar((.982+.039*sin(X*39+Z*77+i))*trackShade(X,Z))
  for(let j=i;j<i+3;j++){
   const x=v.getX(j),z=v.getZ(j)
   v.setY(j,.011*sin(x*13+z*47)+.009*cos(x*61-z*11))
   col.toArray(c,j*3)
  }
 }
 geo.setAttribute('color',new T.BufferAttribute(c,3));geo.computeVertexNormals()
 field.add(Object.assign(new T.Mesh(geo,lit),{receiveShadow:true}))
}
snowOutskirts(-195,150,-155,-38);snowOutskirts(38,58,20,56);snowOutskirts(38,58,-38,20);snowOutskirts(38,58,56,66);snowOutskirts(38,58,66,150);snowOutskirts(58,66,-38,20);snowOutskirts(58,66,20,66);snowOutskirts(58,66,66,150);snowOutskirts(66,150,-38,150)
snowOutskirts(-195,38,56,150);snowOutskirts(-28,38,38,56)
snowOutskirts(-195,-83,-38,56);snowOutskirts(-83,-38,-38,-14)
// Reserve actual building footprints for both skyline generators.
const skylineLots=[]
function reserveLot(x,z,a,w,d,skipEnvelopes=false){
 const axes=[[cos(a),-sin(a)],[sin(a),cos(a)]],lot={x,z,axes,w:w/2+.45,d:d/2+.45}
 function extent(o,u,v){return o.w*Math.abs(u*o.axes[0][0]+v*o.axes[0][1])+o.d*Math.abs(u*o.axes[1][0]+v*o.axes[1][1])}
 if(skylineLots.some((o,i)=>(!skipEnvelopes||i>=2)&&[...axes,...o.axes].every(([u,v])=>Math.abs((x-o.x)*u+(z-o.z)*v)<extent(o,u,v)+extent(lot,u,v))))return false
 skylineLots.push(lot);return true
}
reserveLot(-56,20.5,0,60,88)
reserveLot(3,0,0,55,62)
// Left of the boulevard: staggered street fronts beyond the playing field.
const streetFronts=[[-18,42,pi,18,6],[-30,70,pi+.035,22,8],[-6,59,pi-.08,18,7],[-55,73,pi,20,6],[-79,69,pi-.06,21,8]]
for(const [x,z,a,w] of streetFronts)skylineLots.push({x,z,axes:[[cos(a),-sin(a)],[sin(a),cos(a)]],w:w/2+.6,d:4.6})
skylineLots.push({x:53,z:54,axes:[[.7071,-.7071],[.7071,.7071]],w:25,d:44})
const distant=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
parent=group()
for(let row=0;row<2;row++){
let count=row?27:17
for(let n=0;n<count;n++){
let a=pi*2*(n+.13*row)/count,r=row?64:43,levels=row?Math.floor(rr(6,13)):Math.floor(rr(4,9)),h=levels*2.55,w=rr(12,17)
const X0=sin(a)*r-(sin(a)*r< -24&&cos(a)*r> -20?83:0),Z0=cos(a)*r,A=a+pi+rr(-.18,.18)
at(X0,0,Z0,A,g=>{
B(0,.34,-3,w+.16,.68,6.16,0x444861,distant);B(0,h/2,-3,w,h,6,pick([0x595e86,0x636887,0x80829d,0x434f74]),distant)
B(0,h,-3,w+.22,.23,6.4,0xb1bade,distant)
B(1,h+.56,-3,3,1.13,2,0x4c526f,distant)
for(let j=0;j<levels;j++)for(let k=-2;k<=2;k++){let X=w*k*.19,y=1.76+2.55*j
B(X,y,.05,1.47,1.28,.12,rnd()<.46?pick([0xffbc69,0xffda92,0xffa456]):0x293855,distant)
if(!row)B(X-.19,y,.13,.085,1.3,.05,0x555e86,distant)}
for(let k=0;k<50;k++){
 const dx=(k%5-2)*4*(k>0),dz=9*Math.floor((k+4)/5)
 g.position.set(X0+dx*cos(A)-dz*sin(A),0,Z0-dx*sin(A)-dz*cos(A))
 if(reserveLot(g.position.x-3*sin(A),g.position.z-3*cos(A),A,w+.3,6.5))break
}
if(levels>=11){
 B(-2,h+1.84,-1,.105,3.7,.105,ink,distant)
 for(const dy of [2.38,3.05])B(-2,h+dy,-1,1.64,.078,.095,ink,distant)
 const beacon=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,opacity:1,color:0xff261a,depthWrite:false,fog:false}))
 beacon.position.set(-2,h+3.76,-1).applyAxisAngle(new V(0,1,0),A).add(g.position)
 beacon.scale.setScalar(.97);scene.add(beacon);roofLights.push(beacon)
}
})}}
bake(parent,false);parent=group()
function edge(x,z,length,a){at(x,0,z,a,()=>{
 const outside=x===18.8||z< -14?-1:1
 const gaps=x===18.8?[[7,11],[19,23]]:z>16?[[3,8],[24,29]]:x< -18?[[9,13],[21,25]]:[]
 for(const [from,to] of gaps){
   // Short low rails around individual planting beds, open sight lines between them.
   for(let i=from;i<=to;i++){
     C(i,.38,0,.049,.76,.049,0x36485e)
     D(i,.764,0,.079,.044,.079,white)
     if(i<to){
       B(i+.5,.56,0,1.02,.071,.075,0x4b5969)
       B(i+.5,.607,0,1.02,.032,.082,snow)
     }
   }
 }
 for(let i=0;i<=length;i+=2){
   const r=rr(.8,1.53),h=rr(.29,.64),d=rr(.62,1.1)
   const bed=gaps.some(([lo,hi])=>i>=lo&&i<=hi)
   const clear=(x< -18&&i>=14&&i<=18)||x===18.8&&i<4||z>16&&i>=18&&i<=24
   if(!clear&&!(z>16&&i>=32)&&!(x===18.8&&i>=22)){
     bank(i,-.07,outside*.39,r+.38,h*.83,d*.85,snow)
     bank(i+.64,-.12,outside*(z>16&&i<18?.49:.91),r+.69,h+.13,d,0xb6c6f4)
     if(bed||i%8===2){
       const hue=i%4?0x513d47:0x634640
       for(let n=-3;n<=3;n++){
         let X=i+n*.25,Y=.59+.32*cos(n*4+i),Z=outside*(.62+.23*sin(n*3.2+i))
         rod(i,.06,outside*.65,X,Y,Z,.019,hue)
         rod(X,Y,Z,X+.16*sin(n+3),Y+.18,Z+.09,.012,hue)
         if(n%2===0)D(X,Y,Z,.083,.033,.056,white)
       }
     }
   }
   if(i%8===0&&i<length-2&&!(x< -18&&i===16)&&!(x===18.8&&i<12)){
     at(i+.9+sin(i*3.4+x)*.81,0,outside*(z>16&&i<18?.51:1.46+.93*sin(x+i)),0,g=>{
       g.scale.setScalar(.91+.12*cos(x+i))
       winterTree((i/8)%2?'lime':'poplar',Math.floor(x*91+i*3),true)
     })
   }
 }
})}
for(const [x,w] of [[-12.5,5],[8.5,5]])block(x,17.35,w,.09)
for(let i=0;i<=32;i+=8)block(-18+i+.9+sin(i*3.4-18)*.81,17.35+(i<18?.51:1.46+.93*sin(-18+i)),.29,.29)
for(let x of []){
 B(x,.49,20.4,.14,1,6.6,0x485469)
 B(x,1,20.4,.2,.08,6.6,snow)
}

block(3,22.89,7.59,1.27)
edge(-18,17.35,36,0);edge(-18.26,-10.3,28,-pi/2);edge(18.8,-8.6,26,-pi/2);edge(3,-14.64,4,0)
fixedCaster(bake(parent));parent=scene
const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.FrontSide,transparent:true,opacity:.14,depthWrite:false})
const shine=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.24,depthWrite:false})


const tvRooms=[]
const loggiaGlass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.19,depthWrite:false,side:T.FrontSide})
let buildingNumber=0
// Allocate the rare inhabitants once per building, independently of the rest of the yard.
function facadePlan(id){
 let seed=1081+id*537
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rooms=new Map(),free=[]
 function place(i,j,type,n=0){rooms.set(j*11+i+5,{type,n})}
 if(id===0){
   place(1,0,'cat');place(-2,0,'plant');place(2,0,'tv');place(-1,0,'lights',1)
   place(3,0,'lights',2);place(0,1,'person')
 }
 for(let j=0;j<5;j++)for(let i=-5;i<=5;i++){
   if(!rooms.has(j*11+i+5)&&!(id===0&&!j&&!i))free.push([i,j])
 }
 function take(type,n,eligible){
   const choices=free.filter(([i,j])=>eligible(i,j))
   const pair=choices[Math.floor(rand()*choices.length)]
   free.splice(free.indexOf(pair),1);place(...pair,type,n)
 }
 const open=(i,j)=>!j||Math.abs(i)%3!==1
 if(id!==0){
   take('tv',0,(i,j)=>!j&&Math.abs(i)<=3)
   take('person',id,(i,j)=>open(i,j)&&j>0&&j<4)
   take('cat',0,(i,j)=>open(i,j)&&j<3)
   take('plant',0,open)
 }
 if(id%2===0)take('cat',1,(i,j)=>open(i,j)&&j>=2)
 take('plant',1,open)
 if(id%2)take('plant',2,open)
 take('tv',1,(i,j)=>j>=2&&open(i,j))
 for(let n=id===0?2:0;n<10;n++)take('lights',(n+id)%4,()=>true)
 for(const pair of free)place(...pair,rand()<.44?'warm':'dark')
 for(const room of rooms.values()){
   room.tone=Math.floor(rand()*4)
   room.closed=rand()<.36
 }
 return rooms
}
function lightString(style){
 const palettes=[[0xff5456,0xffc943,0x7fffc5,0x84cfff],[0xffbd51,0xfff1a5,0xffd562],[0xa6efff,0xe4ffff,0x72bfff],[0xff6689,0x80f9b1,0xffcb5a]]
 const colors=palettes[style],n=style===2?10:12
 let last
 for(let j=0;j<=n;j++){
   const u=j/n,x=(u-.5)*1.38
   const y=style===0?.55-.36*sin(pi*u):style===1?.57-.24*Math.abs(sin(2*pi*u)):style===2?.56:.61-.52*u-.12*sin(pi*u)
   const drop=style===2?.09+.075*(j%3):.046
   if(last)rod(last.x,last.y,0,x,y,0,.009,0x413749)
   rod(x,y,0,x,y-drop,0,.008,0x413749)
   const tint=colors[j%colors.length]
   D(x,y-drop,.006,.041,style===2?.071:.05,.039,tint,glow)
   last={x,y}
 }
}
function windowPlant(n){
 const leaf=[0x284d37,0x406338,0x34452d][n]
 C(.14,-.578,0,.114,.172,.108,[0xa45338,0xe1b387,0x706071][n])
 C(.14,-.50,0,.125,.038,.117,0xb47247)
 if(n===0){
   for(let j=-2;j<=2;j++)D(.14+j*.068,-.326-.036*Math.abs(j),0,.039,.19,.039,leaf).rotation.z=-j*.48
 }else if(n===1){
   rod(.14,-.49,0,.14,-.04,0,.014,leaf)
   for(let j=0;j<5;j++){let s=j%2?1:-1;D(.14+s*.078,-.38+j*.078,0,.116,.054,.061,leaf).rotation.z=s*.45}
 }else{
   for(let j=-1;j<=1;j++){
     rod(.14,-.51,0,.14+j*.13,-.21-.07*Math.abs(j),0,.013,leaf)
     D(.14+j*.13,-.21-.07*Math.abs(j),0,.088,.089,.078,0xc63b54)
   }
 }
}
function balcony(X,y,room){
 const tint=[0x526f79,0x87675b,0x657973,0x696983][room.tone],frame=room.tone===1?0x85593f:0xc0b9aa
 B(X,y-1.04,.35,1.99,.11,.91,0x626175)
 B(X,y-.735,.78,1.96,.53,.068,tint)
 for(let s of [-1,1])B(X+s*.95,y-.735,.395,.061,.53,.77,tint)
 for(let j=-5;j<=5;j++)B(X+j*.177,y-.735,.821,.02,.49,.019,0x45485b)
 B(X,y-.456,.79,2,.047,.11,0x414458)
 if(!room.closed){
   B(X,y-.407,.79,2.02,.06,.145,snow)
   for(let s of [-1,1])B(X+s*.95,y-.41,.39,.111,.052,.79,white)
   return
 }
 for(let j=-2;j<=2;j++)B(X+j*.475,y+.165,.785,.043,1.23,.057,frame)
 for(let s of [-1,1]){
   B(X+s*.95,y+.165,.389,.015,1.21,.758,0x8caccb,loggiaGlass)
   B(X+s*.95,y+.165,.39,.031,1.21,.035,frame)
 }
 B(X,y+.167,.777,1.91,1.21,.013,0x87a8bd,loggiaGlass)
 for(let h of [-.426,.505,.773])B(X,y+h,.785,1.97,.041,.052,frame)
 B(X,y+.812,.382,2,.073,.89,0x565c69)
 B(X,y+.877,.39,2.04,.069,.91,snow)
}
const tvWash=new T.PlaneGeometry(1.55,1.415,6,6)
const wash=[]
for(let i=0;i<tvWash.attributes.uv.count;i++){
 const u=tvWash.attributes.uv.getX(i),v=tvWash.attributes.uv.getY(i)
 const brightness=.94-.85*(u-.63)**2-.89*(v-.33)**2
 wash.push(brightness,brightness,brightness)
}
tvWash.setAttribute('color',new T.Float32BufferAttribute(wash,3))
function addTvRoom(g,X,y,phase){
 const material=new T.MeshBasicMaterial({vertexColors:true,color:0x86a8e4,transparent:true,opacity:.48,depthWrite:false})
 const pane=new T.Mesh(tvWash,material)
 pane.position.set(X,y,-.52);g.add(pane)
 const world=g.localToWorld(pane.position.clone())
 tvRooms.push({material,phase,world})
}
function televisionFrame(){
 for(const {material,phase} of tvRooms){
   const u=t+phase
   const sceneTone=.5+.5*sin(u*1.48+.79*sin(u*2.48))
   material.opacity=.2+.27*sceneTone+.061*sin(u*6.7)+.036*sin(u*11)
   material.color.setRGB(.18+.21*sceneTone,.36+.24*sceneTone,.95-.14*sceneTone)
 }
}
function house(x,z,a,main){at(x,0,z,a,g=>{
const id=buildingNumber++,rooms=facadePlan(id),tvs=[]

B(0,7,-3.4,28,14,5.2,0x948d99);
// Apartment windows facing the school and its approach.
for(let row=0;row<5;row++)for(let col=0;col<11;col++){
 const X=(col-5)*2.48,Y=1.76+row*2.65,on=(col*37+row*53+id*13)%17<6
 B(X,Y,-6.02,1.74,1.64,.06,0xbeb2aa)
 B(X,Y,-6.06,1.59,1.49,.04,on?0xffcb8c:0x485778,on?glow:lit)
 B(X-.22,Y,-6.1,.064,1.5,.04,0xc5bdb9)
 B(X,Y+.41,-6.1,1.6,.06,.04,0xc5bdb9)
 B(X,Y-.8,-6.12,1.85,.085,.28,snow)
}
B(0,13.36,-.4,28,1.28,.8,0x948d99);B(0,14,-3,28.42,.18,6.38,snow);
B(0,.5,-.4,28,1,.8,0x948d99);
for(let side of [-1,1])B(13.49*side,7,-.4,1.03,14,.8,0x948d99);B(0,.33,-3,28.18,.66,6.24,0x57566a)
for(let j=0;j<5;j++){let y=1.76+j*2.65;B(0,y+1.325,-.401,28,1.16,.8,0x948d99);
for(let i=-5;i<=5;i++){let X=i*2.48;for(let side of [-1,1])B(X+side*1.023,y,-.4,.44,1.53,.8,0x948d99);
if((id===0&&i===-5)||(id===3&&i===5)){B(X,y,-.4,2,1.55,.8,0x948d99);continue}
if(!j&&(main&&!i||id===4&&Math.abs(i)<=1))continue;
B(X+1.22,y,-.005,.026,2.66,.038,0x655f71);const room=rooms.get(j*11+i+5),{type,n,tone}=room
const on=type!=='dark'&&type!=='tv'&&(type!=='lights'||tone===0)
if(type==='tv')tvs.push([X,y,id*2.413+n*4.57])
const tint=on?[0xffbe79,0xffde9b,0xffad66,0xffcd8e][tone]:type==='tv'?0x262945:type==='lights'?0x3d435a:0x454d70
B(X,y,-.745,1.68,1.6,.09,0x4a475c);B(X,y,-.67,1.62,1.54,.04,tint,on||type==='tv'?glow:lit)
for(let k of [-.74,-.24,.74])B(X+k,y,.018,.085,1.48,.11,0xc1b2ab);
for(let k of [-.716,.716])B(X,y+k,.018,1.62,.08,.12,0xc1b2ab);
B(X,y,-.052,1.52,1.44,.012,0x99baff,glass);
B(X+.51,y,-.032,.049,.56,.005,0xeef9ff,shine).rotation.z=-.42;
B(X+.38,y-.05,-.032,.018,.43,.005,0xeef9ff,shine).rotation.z=-.42;
B(X,y+.32,.028,1.4,.06,.06,0xb29681);B(X,y-.72,.025,1.72,.095,.45,snow);
if(on||type==='tv'){
   for(const side of [-1,1]){
     const w=.143+.043*((tone+(side===1?1:0))%4)
     B(X+side*(.755-w*.5),y,-.56,w,1.46,.038,type==='tv'?0x353653:[0xe59058,0xc9744b,0xeb9853,0xf0a776][tone],glow)
   }
 }
 at(X,y,-.267,0,()=>{
   if(type==='cat'){
     const x=n?-.46:.19,hue=n?0x754129:0x27273c
     D(x,-.49,0,.166,.221,.11,hue);D(x,-.31,0,.137,.119,.1,hue)
     if(n)D(x,-.512,.085,.079,.105,.034,0xecd4ad)
     for(let k of [-1,1]){
       obj(cone,x+k*.087,-.202,0,.055,.136,.054,hue)
       I(x+.051*k,-.293,.097,.016,.019,.011,0xffec7a,glow)
     }
     rod(x+.04,-.6,0,x+.24,-.54,0,.031,hue)
     rod(x+.24,-.54,0,x+.276,n?-.59:-.381,0,.026,hue)
   }else if(type==='person'){
     const hair=[ink,0x865334,0x694437,0x484250,0xa49a8d][id]
     D(.13,-.58,0,.275,.325,.117,[0x474962,0x424758,0x59574d,0x683936,0x615b73][id])
     D(.12,-.092,0,.19,.217,.1,hair)
     D(.14,-.14,.07,.129,.148,.08,0xe49561)
     for(let k of [-1,1])I(.14+.055*k,-.13,.145,.014,.019,.012,ink)
   }else if(type==='lights')lightString(n)
   else if(type==='plant')windowPlant(n)
 })
 if(j&&Math.abs(i)%3===1)balcony(X,y,room)
}B(0,y+1.26,0,28,.035,.03,0x656072)}
if(main){B(0,1.23,.14,1.9,2.46,.25,0x524452);B(0,1.12,.31,1.55,2.25,.11,0x84372c);B(.57,1.17,.42,.06,.3,.09,ink);B(0,2.56,.56,2.61,.2,1.54,0x585364);B(0,2.72,.56,2.64,.15,1.56,snow);B(0,.09,.6,2.4,.18,1.13,steel);D(0,2.37,.84,.18,.11,.18,0xffed96,glow)}
bake(g,false);for(const tv of tvs)addTvRoom(g,...tv);cameraBlocks.push(g)})}
house(-10,-12,.22,true);house(9,-26,-.12,false);house(24,2,-1.53,false);house(-23,3,1.53,false);house(3,23,pi,false);const shopHouse=cameraBlocks.at(-1)
const houses81=cameraBlocks.slice(-5)
const {shopExterior,shopPane}=buildStorefront()
block(-10,-12,28,1.1,.22);
const porchLight=new T.SpotLight(0xffbd75,27,5.65,1.15,.47,1.55)
porchLight.name='porchLight'
// Under the existing canopy, aligned to the facade's local +Z.
porchLight.position.set(-10+.84*sin(.22),2.255,-12+.84*cos(.22))
porchLight.target.position.set(-10+1.62*sin(.22),0,-12+1.62*cos(.22))
porchLight.castShadow=true
porchLight.shadow.mapSize.set(512,512)
// Project from higher on the same vertical axis. Only the shadow camera
// moves: illumination, attenuation and the fixture stay under the canopy.
const porchProjection={
 matrixWorld:new T.Matrix4().makeTranslation(porchLight.position.x,4.85,porchLight.position.z),
 target:porchLight.target,angle:.87,distance:8
}
const updatePorchShadow=porchLight.shadow.updateMatrices
porchLight.shadow.updateMatrices=function(){
 updatePorchShadow.call(this,porchProjection)
}
porchLight.shadow.camera.near=2.65
porchLight.shadow.normalBias=.018
porchLight.shadow.bias=-.00045
scene.add(porchLight,porchLight.target)
halo(-9.82,2.36,-11.18,.8)
function porchContact(root){
 const contact=root.children[1]
 if(contact?.material?.map!==soft)return
 const d=Math.hypot(root.position.x-porchLight.position.x,root.position.z-porchLight.position.z)
 contact.material.opacity=.6*T.MathUtils.smoothstep(d,2.65,4.15)
}

function garageShell(c){B(0,1.35,0,3.8,2.7,5,c);for(let s of [-1,1]){B(.86*s,1.22,2.53,1.68,2.37,.12,c);B(1.72*s,1.24,2.59,.054,2.5,.05,ink);for(let y of [.55,1.93])B(1.58*s,y,2.61,.26,.09,.09,0x673935);B(s*.12,1.06,2.65,.08,.19,.09,ink);B(s*.98,2.81,0,2.03,.23,5.3,snow).rotation.z=-s*.18}
B(0,1.21,2.6,.04,2.4,.03,ink);B(0,2.44,2.6,3.56,.083,.04,ink);}
for(let i=0;i<3;i++){let x=9.4+i*4.92;walkable('garage',x,-17.3,3.98,5.3,-.04,()=>{eaves(i);let c=[0x375c96,0x516f63,0x824a38,blue,steel][i];garageShell(c);/* Preserve the scenery seed after removing the old rust meshes. */for(let j=0;j<63;j++)rnd()})}
// Tapered limbs and bark share one static batch with the rest of the yard.
function winterTree(kind,number,far=false){
 let state=number*997+139
 const r=(a,b)=>a+(b-a)*((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const birch=kind==='birch',pop=kind==='poplar'
 const dark=birch?0x423841:pop?0x51494a:0x49363a
 const bark=birch?0xe3dcd4:pop?0x796d60:0x73554a
 const twig=birch?0x61494b:pop?0x4e4244:0x764543
 const batch=new Map()
 function tri(a,b,c,color){
   if(!batch.has(color))batch.set(color,[])
   batch.get(color).push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
 }
 function limb(a,b,r0,r1,color,faces=4){
   let axis=b.clone().sub(a).normalize()
   let u=new V(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u)
   let prev,base
   for(let i=0;i<=faces;i++){
     let q=i*pi*2/faces,dir=u.clone().multiplyScalar(cos(q)).addScaledVector(v,sin(q))
     let low=a.clone().addScaledVector(dir,r0),high=b.clone().addScaledVector(dir,r1)
     if(i){tri(prev,low,high,color);tri(prev,high,base,color)}
     prev=low;base=high
   }
 }
 const height=(birch?6.42:pop?8.1:5.43)*r(.93,1.1)
 const radius=(birch?.163:pop?.246:.207)*r(.92,1.1)
 const nodes=[],rings=[],sides=far?7:10,lean=r(-.47,.47),bend=r(-.35,.35)
 for(let i=0;i<=8;i++){
   let u=i/8,centre=new V(lean*u+.12*sin(8*u),height*u,bend*u+.088*sin(u*11))
   nodes.push(centre)
   let size=radius*(i?1-.88*u:1.38)
   rings.push(Array.from({length:sides},(_,j)=>new V(size*cos(j*2*pi/sides),0,size*sin(j*2*pi/sides)).add(centre)))
 }
 for(let i=0;i<8;i++)for(let j=0;j<sides;j++){
   const k=(j+1)%sides,a=rings[i][j],b=rings[i][k],c=rings[i+1][k],d=rings[i+1][j]
   const tone=birch&&i===0?0xc8bcb2:birch&&i>5?0x9a8782:bark
   tri(a,d,c,tone);tri(a,c,b,tone)
   // Map flat slivers onto the actual tapered face. Each face has its own tangent.
   const n=new V().subVectors(d,a).cross(new V().subVectors(b,a)).normalize()
   function uv(u,v){return a.clone().lerp(b,u).lerp(d.clone().lerp(c,u),v).addScaledVector(n,.002)}
   if(far&&i>3)continue
   if(birch){
     if(i===0||r(0,1)<.15){
       const t=i===0?r(.34,.98):r(.08,.27),base=i===0?0:r(.04,.66)
       const l=uv(.04,base),mid=uv(.34,base+t*.42),right=uv(.96,base+t*.21)
       tri(l,mid,right,dark);tri(l,right,uv(.9,base),dark)
       tri(mid,uv(.19,base+t*.69),uv(.71,base+t*.52),dark)
       tri(mid,uv(.71,base+t*.52),right,dark)
       tri(uv(.57,base+t*.48),uv(.75,base+t),uv(.84,base+t*.66),dark)
     }
     for(let m=0;m<(far?1:3);m++){
       let y=r(.04,.92),x=r(0,.36),w=r(.57,.99),h=r(.009,.038)
       const shade=m===2?0x998b88:dark
       tri(uv(x,y),uv(w,y+h*.78),uv(x+.17,y+h),shade)
       tri(uv(x+.17,y+h),uv(w,y+h*.78),uv(w-.09,y+h*1.37),shade)
     }
   }else{
     for(let m=0;m<(far?1:3);m++){
       let x=r(.1,.75),y=r(.04,.49),len=r(.25,.49)
       tri(uv(x-.06,y),uv(x+.12,y+len),uv(x+.16,y+.18),m===1?0x917969:dark)
     }
   }
 }
 const count=far?9:birch?14:12
 for(let i=0;i<count;i++){
   const u=(i+.2)/count,k=1.85+u*5.53,j=Math.floor(k)
   const a=nodes[j].clone().lerp(nodes[j+1],k-j)
   const angle=i*2.399+number*.63+r(-.25,.25)
   const reach=(birch?1.92:pop?1.22:2.48)*r(.81,1.16)*(1-.55*u*u)
   function grow(from,dist,up,side=0){
     return from.clone().add(new V(cos(angle+side)*dist,up,sin(angle+side)*dist))
   }
   const size=(1-.48*u)*(birch?.056:.087)
   const b=grow(a,reach*.41,pop?1.3:.77),c=grow(b,reach*.44,pop?1.05:r(.26,.73),.21)
   const tip=grow(c,reach*.29,birch?r(-.27,.23):r(.55,1.03),-.31)
   limb(a,b,size,size*.69,birch?0x96817a:dark,6)
   limb(b,c,size*.71,.024,dark);limb(c,tip,.026,.009,twig)
   if(i%3!==1&&!pop)limb(b.clone().setY(b.y+.033),c.clone().setY(c.y+.019),size*.45,.014,snow)
   for(let l=0;l<(far?1:3);l++){
     const fork=l===0?b:l===1?c:tip,side=l%2?-.84:.78
     const mid=grow(fork,r(.23,.58),l===0?r(.52,1.07):birch?-.18:.36,side)
     const end=grow(mid,r(.1,.36),birch&&l>0?r(-.92,-.39):r(.35,.75),side+.4)
     limb(fork,mid,l===0?.024:.014,.01,twig);limb(mid,end,.011,.0035,twig,3)
     if(!far){
       limb(mid,grow(mid,.34,birch&&l>0?-.32:.38,-side),.009,.003,twig,3)
       const fine=mid.clone().lerp(end,.59)
       limb(fine,grow(fine,.13,birch&&l>0?-.45:.24,side+1.2),.006,.002,twig,3)
     }
   }
 }
 for(const [color,verts] of batch){
   let geom=new T.BufferGeometry()
   geom.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   obj(geom,0,0,0,1,1,1,color)
 }
 bank(0,0,0,.64,.22,.51,snow)
}
let treeNumber=0
function plant(x,z,s,kind,far=false){
 const w=kind==='birch'?.34:.46
 solid(x,z,w,w,0,g=>{g.scale.setScalar(s);winterTree(kind,++treeNumber,far)},true)
}
for(let [x,z,s,k] of [[-5.46,6.42,1.08,'birch'],[7.6,7.6,1.12,'lime'],[.7,-13,.96,'poplar'],[16.88,1.8,1.03,'birch'],[-16.85,.75,1.04,'lime'],[-15.6,10.4,.89,'birch'],[12,8,1,'birch'],[-8,15,1.12,'poplar'],[10,15,.94,'lime']])plant(x,z,s,k)
for(let i=0;i<13;i++)plant(rr(-14,18),rr(-24,-21),rr(.96,1.32),['poplar','birch','lime'][i%3],true)
function lamp(x,z,a=0){solid(x,z,.24,.24,a,()=>{C(0,2.3,0,.064,4.6,.064,ink);C(0,.6,0,.096,1.2,.096,steel);rod(0,4.45,0,.74,4.72,0,.054,ink);C(.72,4.62,0,.35,.16,.35,ink);D(.72,4.5,0,.28,.1,.28,0xffee9e,glow)},true);streetLights.register(heat(x+.72*cos(a),3.96,z-.72*sin(a),43,8),0,0,0,a);halo(x+.72*cos(a),4.4,z-.72*sin(a),3.8)}
lamp(2,-10.6);lamp(13,3);lamp(-9.8,2);lamp(3.58,.62)
solid(-6.9,-11.22,2.57,.76,.22,()=>{for(let x of [-1,1]){B(x,.27,0,.12,.54,.59,ink);B(x,.67,-.25,.085,.94,.09,ink)}for(let y of [.73,.99])B(0,y,-.3,2.55,.21,.09,wood);B(0,.52,0,2.56,.11,.62,wood)})
walkable('car',8.68,-11.3,4.05,1.78,.21,()=>{let orange=0xd66b21;B(0,.63,0,4.05,.64,1.7,orange);B(-.18,1.15,0,2.14,.58,1.52,0x30324a);B(-.18,1.48,0,2.3,.13,1.65,orange);B(-.18,1.57,0,2.34,.07,1.64,snow);B(1.46,.96,0,1,.05,1.35,ink);B(1.16,1.39,0,1.16,.09,1.62,orange).rotation.z=1.09;B(2.05,.72,0,.04,.28,1.59,ink)
for(let s of [-1,1]){for(let x of [-1.24,-.28,.86])B(x,1.2,.76*s,.066,.56,.054,orange);for(let x of [-1.35,1.34]){C(x,.37,s*.83,.36,.23,.36,ink).rotation.x=pi/2;C(x,.37,s*.956,.21,.035,.21,steel).rotation.x=pi/2}B(s*2.05,.38,0,.14,.11,1.79,steel);B(2.09,.72,.58*s,.07,.2,.32,0xffdda0,glow);B(-.58,.84,s*.87,.23,.045,.04,ink)}},true)
// Rear lenses, front lamps and paired world-space headlight beams.
for(let side of [-1,1]){
at(8.68,0,-11.3,.21,g=>{
B(-2.04,.68,.57*side,.06,.29,.44,ink)
B(-2.08,.68,.52*side,.038,.207,.263,0xff2418,glow)
B(-2.08,.68,.721*side,.038,.207,.113,0xff9b21,glow)
B(-2.043,.61,0,.04,.16,.48,white)
fixedCaster(bake(g))})
let light=new T.SpotLight(0xffe3ae,19,7.4,.44,.7,1.3)
function fromCar(x,y,z){return new V(8.68+x*cos(.21)+z*sin(.21),y,-11.3-x*sin(.21)+z*cos(.21))}
light.position.copy(fromCar(2.15,.72,.58*side));light.target.position.copy(fromCar(6,.015,.81*side))
scene.add(light,light.target)
halo(...light.position.toArray(),.85)
}
walkable('metal',-5.6,1.71,1.22,3.76,1.03,()=>{for(let s of [-.51,.51]){rod(s,0,-1.84,s,1.98,-1,.055,blue);rod(s,0,-1,s,1.74,-1,.065,red);rod(s,1.68,-1,s,.26,1.33,.094,red);rod(s,.26,1.33,s,.21,1.76,.09,red);rod(s,1.83,-1.21,s,2.15,-.86,.055,red);rod(s,2.15,-.86,s,2.11,-.52,.056,red);rod(s,2.11,-.52,s,1.37,-.22,.056,red)}
for(let i=1;i<=6;i++)B(0,.26*i,-1.84+i*.111,1,.094,.18,blue)
B(0,.9,.165,1,.062,2.74,0xb3bacd).rotation.x=.548;B(0,.19,1.54,1,.074,.49,0xb3bacd);B(0,1.59,-1.11,1,.08,.34,red)},true)
walkable('sand',3.9,-3.9,3.3,2.64,-.3,()=>{for(let s of [-1,1]){B(s*1.6,.17,0,.12,.34,2.67,blue);B(0,.17,1.28*s,3.22,.34,.12,red);B(0,.36,1.28*s,3.22,.045,.13,snow)}
B(0,.115,0,3.08,.23,2.44,white);C(0,1.05,0,.09,2.1,.09,wood);obj(cone,0,2.28,0,1.18,.63,1.18,red);obj(cone,0,2.51,0,.51,.28,.51,snow);for(let i=0;i<9;i++)D(.86*cos(i*.698),2.146,.86*sin(i*.698),.112,.065,.11,white)},true)
walkable('wall',0,-1.74,2.34,.52,-.17,()=>{for(let i=-2;i<=2;i++){B(.46*i,.22,0,.46,.43,.54,snow).rotation.y=rr(-.1,.1);if(i<2)B(.46*i+.23,.59,0,.45,rr(.31,.44),.48,white).rotation.z=rr(-.14,.14)}})

// Local z runs from the staircase (-6) over the landing (-3) to the ice (+3).
const slopeAngle=-.42
function slopePoint(v,y=0){v=v*2/3+1;return new V(8.6+sin(slopeAngle)*v,y,.32+cos(slopeAngle)*v)}


walkable('ice',8.6,.32,3.34,6.18,slopeAngle,g=>{g.scale.z=2/3;at(0,0,1.5,0,()=>{
const sections=[]
for(let i=0;i<=32;i++){
let z=-6+i*.28125,v=clamp((z+3)/6,0,1)
let h=z<-3.75?.035+(z+6)*.84:.064+1.89*(1-v)**2
let edge=Math.min(1,(z+6)*1.3,(6-z)*.5)
sections.push([-1.84,-1.35,-1.03,-.77,0,.77,1.03,1.35,1.84].map((x,j)=>{
let m=Math.abs(j-4)
return [x+(m>=3?rr(-.055,.055):0),m===4?-.14:h+(m===3?rr(-.17,.09)*edge:m===2?.125*edge:0),z]}))
}
function face(a,b,c,d,col){let geometry=new T.BufferGeometry()
geometry.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3))
obj(geometry,0,0,0,1,1,1,col)}
for(let i=0;i<32;i++)for(let j=0;j<8;j++){
let r=sections[i],s=sections[i+1]
face(r[j],s[j],s[j+1],r[j+1],i>=11&&j>=3&&j<=4?0x8fa8e3:snow)}
for(let row of [sections[0],sections[32]])for(let j=0;j<8;j++){let a=row[j],b=row[j+1];face(a,b,[b[0],-.18,b[2]],[a[0],-.18,a[2]],snow)}
for(let j=0;j<9;j++){
let z=-5.875+j*.25,h=(j+1)*.212+.048
B(0,h/2,z,1.66,h,.254,0x9badd7);B(0,h,z,1.69,.055,.254,white)
B(0,h-.046,z-.132,1.6,.046,.032,0x7089af)}
B(0,1.946,-3.375,1.68,.054,.76,white)
for(let s of [-1,1]){
for(let j=0;j<=4;j++){let z=-5.89+j*.55,y=.17+j*.455;rod(s*.92,y-.19,z,s*.92,y+.85,z,.052,red)}
rod(s*.92,1.02,-5.89,s*.92,2.84,-3.69,.058,blue)
rod(s*.92,2.84,-3.69,s*.92,2.84,-3,.058,blue)
rod(s*.92,1.96,-3,s*.92,2.84,-3,.052,red)
rod(s*.92,2.84,-3,s*.92,2.28,-2.15,.054,blue)
for(let j=0;j<21;j++){
let a=sections[Math.floor(j*1.56)][s===1?7:1]
D(a[0],a[1]-.09,a[2],.36,.21,.45,snow)}
}})})



walkable(.37,4.04,5.95,1.3,.68,-.41,()=>{for(let s of [-1,1]){rod(-.6,.07,.27*s,.64,.07,.27*s,.035,red);rod(.64,.07,.27*s,.76,.26,.27*s,.034,red);for(let x of [-.44,.41])rod(x,.07,.27*s,x,.32,.27*s,.032,red)}for(let j=-3;j<4;j++)B(.16*j,.34,0,.135,.06,.68,j%2?wood:0xb57647)})
const {person,neighbours,indoorAdult}=createCharacterFactories({T,group,shade,D,C,I,B,bake,at,rod,obj,pi,cos,sin,skin,ink,white,scene,get parent(){return parent},set parent(v){parent=v}});
let hero=person(0,5.8,pi,0xf12218,0x18234b,1,'player',undefined,false),p=hero.root.position;
const grannies=[neighbours(-7.45,-11.09,.72,0x582e35,0xbf7055,true,0),neighbours(-6.36,-11.34,-.42,0x704278,0x8b82a9,true,1)]
for(const neighbour of grannies)porchContact(neighbour.root)
﻿const flock=[]
parent=group()
for(let i=0;i<67;i++){let a=rnd()*2*pi,d=rr(.08,1.1);I(-7.25+cos(a)*d,.035,-9.56+sin(a)*d*.59,rr(.013,.043),.023,rr(.019,.05),pick([0xd58f3d,0xf6bb67,0xbb6d32]))}
bake(parent,false);parent=scene
for(let [x,z,turn] of [[-8.12,-9.63,1.74],[-7.6,-9.14,2.76],[-6.76,-9.34,-1.86],[-6.39,-9.95,-.81],[-7.45,-10.2,.1]]){
let g=group(x,0,z,turn),bird=group(0,.158,0,0,g)
parent=bird
D(0,.002,0,.128,.127,.174,0x60657a);D(0,-.013,.065,.115,.121,.124,0xf34d28)
D(0,.091,.119,.101,.098,.1,0x1d2335)
for(let s of [-1,1]){D(.086*s,.086,.153,.013,.013,.014,white);D(s*.101,.014,-.05,.041,.084,.141,ink).rotation.x=-.37;B(s*.139,.024,-.069,.01,.018,.098,white).rotation.x=-.32}
I(0,.075,.227,.043,.038,.073,ink);B(0,.01,-.19,.102,.032,.191,ink).rotation.x=.12;bake(bird);parent=scene;shade(g,.47,.37);porchContact(g);flock.push({g,bird,x,z,turn})}
const thrown=new T.Mesh(orb,new T.MeshBasicMaterial({color:0xffce79}));scene.add(thrown);thrown.scale.setScalar(.042)



let boys=[person(-1.53,-2.3,1.5,0xf29b24,0x53373a,.92,'stand',undefined,true,true),person(1.02,-.94,-2.06,0x17798d,0x2b3446,.91,'stand',undefined,true,true)]
let men=[neighbours(10.95,-10.42,-1.94,0x284170,ink,false,0),neighbours(11.58,-11.78,-1,0x6b6547,ink,false,1)];men[0].body.rotation.x=.31;men[0].arms.forEach(a=>a.rotation.x=-1.3)
const menBlocks=[]
for(let [x,z,w] of [[-1.53,-2.3,.52],[1.02,-.94,.5],[10.95,-10.42,.69],[11.58,-11.78,.6]]){block(x,z,w,w);if(x>10)menBlocks.push(obstacles.at(-1))}
// Only the thrower holds snow. Once released, its trajectory is independent of both rigs.
let firstWalkBall,firstWalkPowder
const yardThrows=(()=>{
 const ball=new T.Mesh(orb,new T.MeshLambertMaterial({color:0xffffff,emissive:0x47475a}))
 ball.castShadow=true;scene.add(ball)
 const powder=new T.InstancedMesh(ico,ball.material,16),stamp=new T.Object3D()
 powder.frustumCulled=false;scene.add(powder);firstWalkBall=ball;firstWalkPowder=powder
 const start=new V(),end=new V(),velocity=new V(),forward=new V()
 const gravity=13.6,release=1.65
 const plays=['hit','duck','wall','hit','duck','wall']
 let elapsed=0,index=0,flight=0,launched=false
 const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
 function pose(k,lean,bend,twist){
   // Tilt at the hips and keep the soles at ground level.
   const h=.494
   k.body.rotation.set(lean,twist,0,'YXZ')
   k.body.position.set(-h*sin(lean)*sin(twist),.008+h*(cos(bend)-cos(lean)),-h*sin(lean)*cos(twist))
   for(const leg of k.legs)leg.rotation.x=-lean-bend
 }
 function windup(k,time){
   const scoop=smooth(time,.06,.43)-smooth(time,.49,.91)
   const pack=smooth(time,.48,.9)-smooth(time,1.22,1.46)
   const wind=smooth(time,1.2,1.51),send=smooth(time,1.51,1.75),relax=smooth(time,1.76,2.24)
   const press=pack*sin(time*28),active=1-relax
   pose(k,.99*scoop+(.14*pack-.19*wind+.54*send)*active,.85*scoop,(-.58*wind+.86*send)*active)
   for(let j=0;j<2;j++){
     const s=2*j-1,a=k.arms[j]
     a.rotation.z=s*(.22-.65*scoop-.81*pack+.07*press+.19*(wind-send))
     a.rotation.x=-.23-.57*scoop-1.03*pack+.05*press+(j?(-3.32*wind+2.11*send):(-1.11*wind+.69*send))*active
   }
 }
 function glove(k){
   return k.arms[1].localToWorld(start.set(0,-.51,.055))
 }
 function launch(from,to,play){
   windup(from,release);glove(from)
   forward.subVectors(to.root.position,from.root.position).normalize()
   if(play==='wall'){
     end.lerpVectors(from.root.position,to.root.position,.5).setY(.78)
     end.addScaledVector(forward,-.10)
     flight=.31
   }else{
     end.copy(to.root.position).addScaledVector(forward,-.24)
     end.y=play==='hit'?.89:1.31
     flight=play==='hit'?.485:.535
   }
   velocity.subVectors(end,start).divideScalar(flight)
   velocity.y+=gravity*flight/2
   if(play==='duck'){
     flight=(velocity.y+Math.sqrt(velocity.y**2+2*gravity*(start.y-.055)))/gravity
     end.copy(start).addScaledVector(velocity,flight);end.y=.055
   }
   launched=true
 }
 function scatter(age,play){
   powder.visible=age>=0&&age<.43
   if(!powder.visible)return
   for(let i=0;i<16;i++){
     const a=i*2.4,r=age*(.55+.31*(i%5))
     stamp.position.copy(end).addScaledVector(forward,play==='hit'?-age*.92:0)
     stamp.position.x+=cos(a)*r;stamp.position.z+=sin(a)*r
     stamp.position.y=Math.max(.018,end.y+age*(.75+i%4*.47)-7.4*age*age)
     stamp.scale.setScalar((.028+.009*(i%4))*(1-age/.43))
     stamp.updateMatrix();powder.setMatrixAt(i,stamp.matrix)
   }
   powder.instanceMatrix.needsUpdate=true
 }
 return function tick(dt){
   elapsed+=dt
   if(elapsed>3.04+.17*(index%3)){elapsed=0;index=(index+1)%plays.length;launched=false}
   const j=index%2,from=boys[j],to=boys[1-j],play=plays[index],time=elapsed-release
   for(let n=0;n<2;n++){
     const a=boys[n].root.position,b=boys[1-n].root.position
     boys[n].root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
   }
   if(time>=0&&!launched)launch(from,to,play)
   windup(from,elapsed)
   const duck=play==='duck'?smooth(time,.13,.44)-smooth(time,.63,1.04):0
   const recoil=play==='hit'?smooth(time,.48,.59)-smooth(time,.61,.97):0
   const guard=smooth(time,-.07,.31)-smooth(time,.58,.97)
   pose(to,1.05*duck-.33*recoil,.84*duck,.33*recoil)
   for(let i=0;i<2;i++){
     to.arms[i].rotation.x=-.23-guard*(i?1.69:1.31)-.56*recoil
     to.arms[i].rotation.z=(2*i-1)*(.22+.26*guard)
   }
   ball.visible=elapsed>.47&&(!launched||time<flight)
   if(ball.visible){
     ball.scale.setScalar(.105*smooth(elapsed,.47,.94))
     if(!launched)ball.position.copy(glove(from))
     else{
       ball.position.copy(start).addScaledVector(velocity,time)
       ball.position.y-=gravity*time*time/2
     }
   }
   scatter(launched?time-flight:-1,play)
 }
})()
// Keep clear of trunks and the approaches to quests.
const littlePines=[[-13.97,5.76,1.85],[-12.74,6.91,1.24],[13.67,11.06,1.63]]
for(const [x,z,height] of littlePines)solid(x,z,.52,.52,0,g=>{
 g.scale.setScalar(height)
 C(0,.275,0,.046,.55,.046,wood);bank(0,.003,0,.38,.087,.37,snow)
 for(let k=0;k<4;k++){
   const r=.365-.069*k,y=.116+.194*k
   obj(cone,0,y+.191,0,r,.433,r,0x143f3b)
   for(let j=0;j<7;j++){
     let a=j*2*pi/7+k*1.6
     at(.71*r*sin(a),y+.037,.71*r*cos(a),a,()=>{
       const w=r*(.4+.07*cos(x+j)),v=r*.54
       I(0,0,0,w,.079,v,j%2?0x245245:0x216258).rotation.x=.37
       if((j+k)%4!==0)D(0,.038,.001,w*.86,.057,v*.92,white).rotation.x=.37
     })
   }
 }
 obj(cone,0,1,0,.074,.204,.074,white)
})
parent=group()
for(let [x,z,s] of [[-3.34,-6.33,.79],[6.19,-5.64,.66],[-14.87,-6.1,.98],[11.84,.38,.7],[-1.74,-9.13,.6],[-7.92,3.84,.68],[10.07,5.5,.64],[6.41,10.6,.75]]){
 at(x,0,z,x+z,g=>{
   g.scale.setScalar(s)
   for(let j=0;j<9;j++){
     let a=j*2.4,r=.33+.23*sin(j*4.8),X=r*cos(a),Z=r*sin(a),h=.35+.27*(.5+.5*cos(j*1.4+x))
     const tint=j%3?0x664338:0x733942
     rod(.5*X,.04,.5*Z,X,h,Z,.018,tint)
     for(let sign of [-1,1]){
       const u=X+sign*.143,v=h+.12+.081*sin(j),w=Z+.071*sign
       rod(X,h,Z,u,v,w,.011,tint)
       rod(u,v,w,u+.046*sign,v+.088,w-.05,.007,tint)
       if((j+sign)%3===0)D(u,v,w,.072,.028,.047,white)
       else if(x>0&&j%3===0)for(let m=-1;m<=1;m++)I(u+.039*m,v-.034*m*m,w,.027,.029,.026,0xb72c34)
     }
   }
   bank(0,.05,0,.86,.213,.68,snow)
   bank(.35,.099,.27,.53,.16,.44,white)
 })
}
for(let [x,z] of [[-2.5,8.15],[2.74,8.4],[-6.67,-2.4],[11.2,2.7],[-6.2,-6.28],[1,-6.8],[11,2.55],[-6,10],[-8.6,1.35],[12,8]])for(let j=0;j<9;j++)snowMesh(I(x+rr(-.85,.85),-.14,z+rr(-.45,.45),rr(.48,1.02),rr(.22,.55),rr(.52,1),snow))
const bushes81=parent;fixedCaster(bake(parent));parent=scene;
// The courtyard spruce is waiting for its first decorations.
solid(-12.55,-3.35,1.2,1.2,0,()=>{
C(0,1.2,0,.19,2.4,.19,wood);bank(0,0,0,1.38,.25,1.18,snow);
for(let k=0;k<6;k++){let r=1.64-k*.213,h=.72+k*.61;
obj(cone,0,h+.83,0,r,1.98,r,0x134939)
for(let j=0;j<10;j++){let a=j*.628+k*.59,v=r*rr(.69,.92),y=h+rr(-.06,.12);
at(v*sin(a),y,v*cos(a),a,()=>{
I(0,0,0,r*.38,.38,r*.52,pick([0x185745,0x206854,0x194c47])).rotation.x=.32;
if(rnd()<.7)I(0,.19,.015,r*.32,.189,r*.51,white).rotation.x=.33})}}
obj(cone,0,4.82,0,.3,.87,.3,0x255548);obj(cone,0,5.09,0,.159,.4,.159,snow)
})

const spruce81=cameraBlocks.at(-1)
// Courtyard snowman. Only attached parts take part in ray tests.
const frosty=(()=>{
const x=-11,z=5,parts=[],loose=[],targets=[]
let levels=3,kick=null,run=0,clock=0,lastHit=-10,second=null,building=-1
const range=()=>Math.hypot(p.x-x,p.z-z)
function piece(level,a,h,b,r,draw){
  const g=group(x+a,h,z+b,0,scene)
  parent=g;draw();bake(g,false);parent=scene
  parts.push({level,g,r,home:g.position.clone()})
}
piece(1,0,.44,0,.5,()=>D(0,0,0,.6,.59,.6,white))
piece(2,0,1.14,0,.4,()=>{
  D(0,0,0,.435,.438,.435,white)
  for(let i=-1;i<=1;i++)D(0,i*.157,i?.391:.427,.043,.043,.039,ink)
  C(0,.291,0,.346,.142,.338,red)
  B(-.183,.147,.333,.139,.387,.078,red).rotation.z=-.27
  B(-.224,.03,.338,.15,.066,.084,0xffbe5c)
})
for(let a of [-1,1])piece(2,a*.558,1.34,0,.065,()=>{
  rod(-a*.27,-.19,0,a*.29,.19,0,.04,wood)
  rod(a*.102,.066,0,a*.162,.264,.035,.022,wood)
})
piece(3,0,1.72,0,.3,()=>{
  D(0,0,0,.337,.337,.337,white)
  for(let a of [-1,1])I(a*.124,.051,.29,.041,.041,.041,ink)
  for(let j=-2;j<=2;j++)I(j*.062,-.125+j*j*.014,.301,.022,.022,.022,ink)
})
piece(3,0,1.695,.401,.051,()=>{obj(cone,0,0,0,.067,.31,.067,0xff7313).rotation.x=pi/2})
piece(3,0,2.083,0,.174,()=>{
  C(0,0,0,.246,.312,.246,blue)
  C(0,-.153,0,.265,.036,.265,0x72b5cf)
  C(0,.15,0,.243,.024,.243,0x5997b7)
  for(let s of [-1,1])rod(s*.239,0,0,s*.166,.227,0,.013,steel)
  rod(-.166,.227,0,.166,.227,0,.014,steel)
})
function sync(){
  targets.length=0
  for(let o of parts)if(o.level<=levels){o.g.updateMatrixWorld(true);targets.push(o.g)}
}
sync()
const snowMat8=new T.MeshLambertMaterial({color:0xe1ebff,flatShading:true})
const debris=Array.from({length:84},()=>{let g=new T.Mesh(ico,snowMat8);g.visible=false;scene.add(g);return {g}})
function fling(o,dir,energy,speed){
  let a=dir+(Math.random()-.5)*(o.home?1.3:3.7)
  o.v=new V(sin(a)*speed*energy,(1.32+Math.random()*2.8)*energy,cos(a)*speed*energy)
  o.spin=new V(6*Math.random()+2,Math.random()*8-4,Math.random()*10-5)
  o.age=0;o.g.visible=true;loose.push(o)
}
function breakOne(dir,energy){
  if(!levels||building>=0)return
  let n=levels--;lastHit=clock;sync()
  for(let o of parts)if(o.level===n){
    if(o.r>.25)o.g.visible=false
    else fling(o,dir,energy,2+Math.random()*1.8)
  }
  let num=[0,34,28,22][n],start=[0,50,22,0][n]
  for(let j=0;j<num;j++){
    let o=debris[start+j],g=o.g,a=Math.random()*pi*2,r=Math.random()*.3
    o.r=(j<5?.163:.036+Math.random()*.073)*(1.32-.14*n)
    g.scale.set(o.r*1.15,o.r,o.r*1.08)
    g.position.set(x+sin(a)*r,[0,.43,1.13,1.74][n]+Math.random()*.36-.18,z+cos(a)*r)
    fling(o,dir,energy,(j<5?1:1.65)+Math.random()*2.14)
  }
  crunch(1.45);if(audio&&!muted){
    tone(142,66,.19,.092)
    if(n===3)for(let k of [463,747,956])tone(k,k*.96,.53,.038,.42)
  }
  if(!levels)funHint('Осталось только ведро!')
}
function start(big){
  if(!levels||kick||second||building>=0||air||angel>=0||packing||ride>=0||range()>1.58)return
  let dir=Math.atan2(x-p.x,z-p.z)
  kick={big,dir,start:clock,struck:false,from:p.clone()}
  angle=dir;run=0;until=0
}
function approach(dt,len,speed){
  if(kick||building>=0)return
  let r=range(),toward=cos(angle-Math.atan2(x-p.x,z-p.z))
  if(len>.4&&speed>5&&!air&&angel<0&&ride<0&&!packing){
    run=(r>2.6||toward>.45)?run+dt*speed:0
    if(r<1.39&&toward>.6&&run>1.14)start(true)
  }else run=0
}
function pushOut(){
  if(!levels)return
  let d=range()
  if(d<.92){p.x=x+.92*(d?(p.x-x)/d:1);p.z=z+.92*(d?(p.z-z)/d:0)}
}
function prompt(){
  if(kick||second||building>=0||packing||angel>=0)return null
  let d=range()
  if(!levels&&d<2.35&&clock-lastHit>.82)return 'Слепить снеговика заново'
  if(levels&&d<1.58)return 'Пнуть снеговика'
  return null
}
function use(){
  if(levels){start(false);return}
  building=clock;until=0;run=0;crunch()
  for(let o of loose)o.origin=o.g.position.clone()
}
function ballHit(mesh,v){
  if(!targets.includes(mesh.parent))return false
  breakOne(Math.atan2(v.x,v.z),.85)
  return true
}
function update(dt){
  clock+=dt
  if(second&&clock>=second.when){breakOne(second.dir,1.02);second=null}
  if(kick){
    let k=kick,u=clamp((clock-k.start)/.61,0,1),hit=.405
    let swing=u<hit?sin(u/hit*pi/2)**3:cos((u-hit)/(1-hit)*pi/2)**2
    let pre=u<hit?sin(u/hit*pi):0
    let dist=Math.hypot(k.from.x-x,k.from.z-z)
    let d=dist-(dist-.96)*clamp(u/hit,0,1)+.16*(1-swing)*Math.min(1,u/hit)
    p.x=x-sin(k.dir)*d;p.z=z-cos(k.dir)*d
    hero.root.rotation.y=k.dir;hero.body.rotation.x=.21*pre-.29*swing
    hero.legs[1].rotation.x=.66*pre-(k.big?1.92:1.61)*swing
    hero.legs[0].rotation.x=.16*swing
    hero.arms[0].rotation.x=-.97*swing;hero.arms[1].rotation.x=.92*swing
    if(u>=hit&&!k.struck){
      k.struck=true
      if(levels){breakOne(k.dir,k.big?1.31:1);if(k.big&&levels)second={when:clock+.185,dir:k.dir}}
    }
    if(u>=1)kick=null
  }
  if(building>=0){
    let u=clamp((clock-building)/1.32,0,1)
    hero.body.rotation.x=.67*sin(pi*u);hero.body.position.y=-.18*sin(pi*u)
    for(let a of hero.arms)a.rotation.x=-sin(u*pi)*1.28
    for(let o of loose){let k=clamp(u*3,0,1);o.g.position.copy(o.origin).lerp(new V(x,.12,z),k);o.g.visible=k<1}
    for(let o of parts){
      let k=clamp((u-.21-(o.level-1)*.24)/.29,0,1)
      o.g.visible=k>0;o.g.scale.setScalar(k+.14*sin(pi*k));o.g.rotation.set(0,0,0)
      o.g.position.copy(o.home);o.g.position.y*=k
    }
    if(u===1){loose.length=0;building=-1;levels=3;sync();pushOut();crunch();funHint('Как новенький!')}
    return
  }
  for(let o of loose){
    if(o.age>2.8)continue
    let g=o.g;o.age+=dt;o.v.y-=12*dt;g.position.addScaledVector(o.v,dt)
    if(g.position.y<o.r){
      g.position.y=o.r
      o.v.y=Math.abs(o.v.y)>.68?-o.v.y*.29:0
      o.v.x*=.69;o.v.z*=.69;o.spin.multiplyScalar(.62)
      if(!o.v.y&&o.home){g.rotation.x=pi/2;g.rotation.z=0}
    }
    g.rotation.x+=dt*o.spin.x;g.rotation.y+=dt*o.spin.y;g.rotation.z+=dt*o.spin.z
  }
}
function restore(){
 kick=second=null;run=0;building=-1;levels=3;lastHit=-10
 for(const item of loose)item.g.visible=false
 loose.length=0
 for(const o of parts){o.g.visible=true;o.g.position.copy(o.home);o.g.rotation.set(0,0,0);o.g.scale.setScalar(1)}
 sync()
}
return {restore,targets,prompt,use,approach,pushOut,update,ballHit,get busy(){return !!kick||building>=0},get standing(){return levels>0},stop(){kick=second=null;run=0}}
})()
const flakes=new Float32Array(3900);for(let j=0;j<flakes.length;j++)flakes[j]=j%3===1?rr(0,11):rr(-26,26)
let fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(flakes,3));let flurry=new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:.041,transparent:true,opacity:.67,depthWrite:false}));scene.add(flurry)
// The oldest footprint is replaced first. Lifetime is measured in seconds.
let t=0;
const trackSettings={seconds:60,limit:384}
const trackClock={value:0},trackLife={value:trackSettings.seconds}
const trackBirth=new T.InstancedBufferAttribute(new Float32Array(trackSettings.limit),1)
const trackShape=cube.clone()
trackShape.setAttribute('birth',trackBirth)
const bootInk=new T.MeshBasicMaterial({color:0x8896cd,transparent:true,depthWrite:false})
bootInk.onBeforeCompile=shader=>{
 shader.uniforms.trackClock=trackClock;shader.uniforms.trackLife=trackLife
 shader.vertexShader='attribute float birth; varying float stamped;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstamped=birth;')
 shader.fragmentShader='uniform float trackClock, trackLife; varying float stamped;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float age=(trackClock-stamped)/trackLife;
 if(age>=1.0)discard;
 diffuseColor.a*=1.0-smoothstep(0.05,1.0,age);`)
}
const tracks=new T.InstancedMesh(trackShape,bootInk,trackSettings.limit),dummy=new T.Object3D()
scene.add(tracks);tracks.frustumCulled=false;let mark=0;tracks.count=0
function print(x,z,a,height=surfaceAt(x,z)){
 const base=snowAt(x,z)
 if(!base||Math.abs(base.y-height)>.025)return
 const side=mark%2?.128:-.128
 for(const offset of [side,0]){
   const X=x+offset*cos(a),Z=z-offset*sin(a),center=snowAt(X,Z)
   if(!center||base.support!==center.support)continue
   const angle=a+side,c=cos(angle),s=sin(angle)
   const sample=(u,v)=>snowAt(X+u*c+v*s,Z-u*s+v*c)
   const edges=[sample(.075,0),sample(-.075,0),sample(0,.128),sample(0,-.128)]
   if(edges.some(o=>!o||o.support!==center.support))continue
   const dx=(edges[0].y-edges[1].y)/.15,dz=(edges[2].y-edges[3].y)/.256
   let valid=true
   for(const u of [-.075,.075])for(const v of [-.128,.128]){
     const hit=sample(u,v)
     if(!hit||hit.support!==center.support||Math.abs(hit.y-center.y-u*dx-v*dz)>.026)valid=false
   }
   if(!valid)continue
   const lift=center.y===0?.026:.009
   dummy.matrix.set(c*.15,0,s*.256,X,dx*.15,.006,dz*.256,center.y+lift,-s*.15,0,c*.256,Z,0,0,0,1)
   const slot=mark++%trackSettings.limit
   trackBirth.setX(slot,t);trackBirth.needsUpdate=true
   tracks.setMatrixAt(slot,dummy.matrix)
   tracks.count=Math.min(mark,trackSettings.limit);tracks.instanceMatrix.needsUpdate=true
   return
 }
}
for(let j=0;j<8;j++)print(0,9.8-j*.5,pi)
﻿let outdoorBus,outsideMix=false
let audio,muted=save.get('mute.v1')==='1',master,voiceBus,musicBus,voiceOutdoor,snowSteps=[],voices={},speaker=null,noise,radio,garage
let foot=0;
function bus(){let g=audio.createGain();g.gain.value=0;g.connect(master);return g}
let levels=[78,35,78]
try{let saved=save.importJSON('volume','dvor.volume');if(Array.isArray(saved)&&[2,3].includes(saved.length)&&saved.every(v=>Number.isFinite(v)&&v>=0&&v<=100))levels=saved.length===2?[saved[0],saved[1]*saved[0]/100,saved[0]]:saved}catch{}
const mixer=document.createElement('details')
mixer.id='volume12'
mixer.innerHTML='<summary aria-label="Громкость" title="Звук"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg></summary>'
for(const [i,name] of ['Окружение и эффекты','Музыка','Голоса'].entries()){
 const row=document.createElement('label')
 row.innerHTML=name+' <output>'+levels[i]+'%</output><input type="range" min="0" max="100" value="'+levels[i]+'" aria-label="'+name+'">'
 row.lastChild.oninput=e=>{
 levels[i]=Number(e.target.value);row.querySelector('output').textContent=levels[i]+'%'
 unlock();updateSoundLevels();if(i===2)walkStory.updateVoice()
 try{save.set('volume',JSON.stringify(levels))}catch{}
 }
 mixer.append(row)
}
mixer.insertBefore($('sound'),mixer.children[1]);document.body.append(mixer)
document.addEventListener('pointerdown',e=>{if(!mixer.contains(e.target)){mixer.open=false;if(mixer.contains(document.activeElement))document.activeElement.blur()}})
mixer.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){mixer.open=false;e.target.blur()}}
let walked=0,lastIndoor=-1
let floorTail=null
function floorStep(dx,dz,tile){
 const distance=Math.hypot(dx,dz)
 if(distance<.0001||distance>.28||muted||!audio)return
 if(t-lastIndoor>.18)walked=.67
 lastIndoor=t;walked+=distance
 if(walked<.84)return
 walked-=.84
 const steps=roomSamples.floor
 if(!steps?.length)return
 const now=audio.currentTime
 if(floorTail&&floorTail.end>now){
  const g=floorTail.gain
  g.cancelScheduledValues(now)
  g.setValueAtTime(g.value,now)
  g.linearRampToValueAtTime(0,now+.012)
 }
 const env=audio.createGain(),gain=env.gain
 gain.value=tile?.25:.21
 gain.setValueAtTime(gain.value,now+.12)
 gain.linearRampToValueAtTime(0,now+.23)
 env.connect(master)
 const hit=play(steps[foot++%steps.length],1,1,env)
 hit.onended=()=>env.disconnect()
 floorTail={gain,end:now+.23}
}
mixer.ontoggle=()=>{if(!mixer.open&&mixer.contains(document.activeElement))document.activeElement.blur()}

function updateSoundLevels(){
 if(!master)return
 master.gain.value=muted?0:levels[0]/100
 voiceBus.gain.value=muted?0:levels[2]/100
 musicBus.gain.value=muted?0:levels[1]/100
}
function unlock(){
if(!window.AudioContext)return
if(!audio){
audio=new AudioContext();master=audio.createGain();master.gain.value=muted?0:levels[0]/100;master.connect(audio.destination);voiceBus=audio.createGain();musicBus=audio.createGain()
voiceBus.connect(audio.destination);musicBus.connect(audio.destination);updateSoundLevels()
outdoorBus=bus();voiceOutdoor=bus();voiceOutdoor.disconnect();voiceOutdoor.connect(voiceBus);radio=bus();garage=bus()
for(const channel of [radio,garage]){channel.disconnect();channel.connect(voiceOutdoor)}
yardAudio.load();loadRoomSamples()
fetch('assets/audio/bell83.wav').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>voices.bell83=b).catch(()=>{})
for(let [name,str] of Object.entries(wav)){let bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(str):Uint8Array.from(atob(str),c=>c.charCodeAt(0));audio.decodeAudioData(bytes.buffer).then(b=>voices[name]=b).catch(()=>{})}
const rate=audio.sampleRate
noise=audio.createBuffer(1,rate,rate);let whiteNoise=noise.getChannelData(0);for(let i=0;i<rate;i++)whiteNoise[i]=2*Math.random()-1
for(let j=0;j<9;j++){
let sound=audio.createBuffer(1,Math.floor(.36*rate),rate),out=sound.getChannelData(0),lo=0,mid=0,grain=0,ph=0
for(let i=0;i<out.length;i++){
let u=i/rate,n=Math.random()*2-1;lo+=.038*(n-lo);mid+=.41*(n-mid)
let pack=Math.exp(-((u-.038)**2)/.00089)+.81*Math.exp(-((u-.147)**2)/.0048)
if(Math.random()<.025)grain=Math.random()**3
grain*=.986;ph+=2*pi*(740+u*1900+75*j+120*sin(u*51))/rate
out[i]=clamp((lo*.86+(mid-lo)*(.28+grain*1.15)+n*.062+sin(ph)*(.036+grain*.072))*pack*Math.min(1,u*180),-1,1)}
snowSteps.push(sound)}
}
if(audio.state==='suspended'&&!muted)audio.resume()}
function play(buffer,gain,rate=1,to=master,delay=0){let s=audio.createBufferSource(),g=audio.createGain();s.buffer=buffer;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g).connect(to);s.start(audio.currentTime+delay);return s}
function crunch(level=1){if(!audio||muted)return
let sample=voices[foot++%2?'SnowWalk':'SnowWalk2']
if(sample)play(sample,.37*level,rr(.96,1.13)*(keys.ShiftLeft||keys.ShiftRight?1.16:1))
else play(pick(snowSteps),.26*level,rr(.72,.91))}
function speak(line,gain=1,rate=1,priority=false,out=voiceBus){if(!audio||muted||!voices[line]||walkStory.treeSpeaking)return;if(speaker){if(!priority)return;speaker.stop()}
let s=play(voices[line],gain,rate,out);s.yardLine=line;speaker=s;s.onended=()=>{if(speaker===s)speaker=null}}
function tone(f,end,len,volume,delay=0,out=master,type='sine'){
let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(end,a+len)
g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(volume,a+Math.min(.045,len*.28));g.gain.exponentialRampToValueAtTime(.0001,a+len);o.connect(g).connect(out);o.start(a);o.stop(a+len+.01);return o}
function car(){let f=audio.createBiquadFilter(),g=audio.createGain(),s=audio.createBufferSource(),time=audio.currentTime;s.buffer=noise;s.loop=true;f.frequency.value=530;g.gain.setValueAtTime(.001,time);g.gain.linearRampToValueAtTime(.24,time+1.3);g.gain.exponentialRampToValueAtTime(.001,time+4);s.connect(f).connect(g).connect(outdoorBus);s.start();s.stop(time+4)
tone(118,67,3.8,.044,.83,outdoorBus,'triangle')}
let birdAt=1.8,carAt=7,chatAt=0,weatherAt=0,chat=0
function updateOutdoorMix(){
 const open=!menuOpen&&!night81.active&&!rental.mars.active&&!indoors&&!shop.active&&!rental.inside()&&!rental.club.inside()&&!document.hidden
 if(outdoorBus&&open!==outsideMix){
  outsideMix=open
  const gain=outdoorBus.gain,now=audio.currentTime
  gain.cancelScheduledValues(now);gain.setValueAtTime(gain.value,now)
  gain.linearRampToValueAtTime(open?1:0,now+.09)
  voiceOutdoor.gain.setTargetAtTime(open?1:0,now,.035)
 }
}
function ambience(){if(!outsideMix||!audio||muted||audio.state!=='running')return
let now=audio.currentTime,range=(x,z,d)=>Math.max(0,1-Math.hypot(p.x-x,p.z-z)/d)
let tv=0,menVol=walkStory.has('given80')?0:range(11,-11,10);for(const {world} of tvRooms)if(world.y<3)tv=Math.max(tv,range(world.x,world.z,9))
radio.gain.setTargetAtTime(tv*.38,now,.13);garage.gain.setTargetAtTime(menVol*.96,now,.12)
if(now>birdAt&&range(-7,-9.5,15)>.02){let f=rr(2050,2650),v=range(-7,-9.5,15);for(let i=0;i<2;i++)tone(f+i*110,f*(i%2?1.19:.83),.19,.048*v,i*.23,outdoorBus);birdAt=now+rr(3.8,8)}
if(now>carAt){car();carAt=now+rr(16,27)}
yardAudio.street();if(!walkStory.talking&&tv>.38&&now>weatherAt&&!speaker){speak('weather',.87,1,false,radio);weatherAt=now+29}
if(!walkStory.talking&&menVol>.31&&now>chatAt&&!speaker&&!yardAudio.busy){let i=chat++%4;speak(['key','reply','frost','start'][i],1.17,i%2?.95:1.025,false,garage);chatAt=now+[2.91,14,2.8,18][i]}
}
function setMuted(value){muted=value;save.set('mute.v1',value?'1':'0');updateSoundLevels();walkStory.updateVoice();$('sound').textContent=value?'Звук выкл.':'Звук вкл.'}
$('sound').textContent=muted?'Звук выкл.':'Звук вкл.'
$('sound').onclick=()=>{unlock();setMuted(!muted)}

﻿// Snowball game. Keep the courtyard intact and switch render targets for the round.
let arena=null,mode='',earned=false
try{earned=save.get('flake')==='1'}catch{}
$('award').hidden=!earned
let hung=false,nextKid=3,kidLine=0
try{hung=save.get('tree')==='1'}catch{}
if(hung)earned=true
const evergreen=new V(-12.55,0,-3.35)
const toys=['снежинку','санки','конёк','машинку','сосульку']
const prizes=[0,0,0,0,0],pendants=[]
try{for(let i=1;i<=4;i++)prizes[i]=clamp(+save.get('toy'+i)||0,0,2)}catch{}
function state(i){return i===0?(hung?2:earned?1:0):prizes[i]}
function saveToy(i,n){
if(!save.set(i?'toy'+i:'tree',i?n:+(n===2)))return false
if(i===0)hung=n===2
else prizes[i]=n
awardLabel()
return true
}
// The branch tip and the hanging loop share the same local origin.
for(const [i,[angle,height,radius]] of [[.78,2.44,1.49],[1.79,1.88,1.79],[-.26,1.97,1.79],[.94,3.57,.99],[-.52,3.19,1.26]].entries()){
let arm=group(evergreen.x,0,evergreen.z,angle,scene)
parent=arm
rod(0,height+.32,0,0,height,radius+.045,.046,wood)
for(let j=0;j<4;j++){
let z=radius-.21-.21*j
I(0,height+.055*j,z,.19+j*.055,.128,.28,0x206855)
I(0,height+.1+.055*j,z,.17+j*.055,.065,.24,white)
}
bake(arm)
let pin=group(0,height,radius,0,arm)
pendants.push(pin);parent=pin
rod(0,.045,0,0,-.27,0,.017,0xffd570,glow)
at(0,-.57,0,0,()=>{
if(!i){
for(let j=0;j<6;j++){
let r=pi*j/3
rod(0,0,0,.32*sin(r),.32*cos(r),0,.025,0x62daff,glow)
for(let k of [-1,1])rod(.176*sin(r),.176*cos(r),0,.27*sin(r+k*.33),.27*cos(r+k*.33),0,.021,0xeafcff,glow)
}
I(0,0,0,.09,.09,.085,0xffe381,glow)
}else if(i===1){
rod(0,.32,0,0,.04,0,.013,0xffd570,glow)
for(let s of [-1,1]){
rod(-.33,-.14,s*.12,.32,-.14,s*.12,.026,0xffc643,glow)
rod(.32,-.14,s*.12,.4,-.01,s*.12,.026,0xffc643,glow)
for(let x of [-.18,.18])rod(x,-.14,s*.12,x,.04,s*.12,.02,0xffc643,glow)}
B(0,.06,0,.61,.1,.34,0xf23e36,glow);B(-.26,.17,0,.09,.2,.34,red)
}else if(i===2){
 B(-.09,.09,0,.28,.36,.2,0x335198);B(.05,-.04,0,.54,.18,.21,0x335198)
 B(-.09,.26,0,.31,.07,.23,white);B(.06,-.13,0,.54,.036,.22,white)
 for(let x of [-.12,.2])B(x,-.19,0,.055,.12,.06,steel)
 B(.045,-.25,0,.61,.037,.05,0xb0faff,glow)
 for(let j=0;j<3;j++)B(.041,.045+j*.065,0,.05,.032,.214,white)
}else if(i===4){
obj(cone,0,-.041,0,.12,.67,.12,0x8eeaff,glow).rotation.z=pi
D(0,.24,0,.12,.075,.12,0xffffff,glow)
}else{
B(0,0,0,.75,.21,.34,0xffaf32,glow);B(-.035,.17,0,.41,.17,.28,0x69cfff,glow);B(-.035,.267,0,.46,.045,.31,white,glow)
for(let x of [-.22,.22])for(let s of [-1,1])I(x,-.105,s*.16,.11,.11,.061,ink)
}})
bake(pin,false);pin.visible=state(i)===2;parent=scene
}
function pocket(){return toys.findIndex((_,i)=>state(i)===1)}
function awardLabel(){
let count=toys.filter((_,i)=>state(i)===2).length
$('award').hidden=!!mode||(!count&&pocket()<0)
$('award').textContent='Игрушки · '+toys.filter((_,i)=>state(i)>0).length+'/5'
}
function chosenToy(){
if(pocket()>=0)return pocket()
let best=-Infinity,id=-1
pendants.forEach((o,i)=>{if(state(i)===2){
let a=o.parent.rotation.y,d=sin(a)*(p.x-evergreen.x)+cos(a)*(p.z-evergreen.z)
if(d>best){best=d;id=i}
}})
return id
}
function decorate(){if(walkStory.has("final82"))return;
let i=chosenToy();if(i<0)return
let show=state(i)===1
if(!saveToy(i,show?2:1)){message='Не удалось сохранить игрушку.';until=t+2;return}
pendants[i].visible=show;until=t+1.65
message=show?'На ёлке ещё одна игрушка!':'Игрушка в кармане'
if(!show)return
if(!toys.every((_,k)=>state(k)===2)){
 if(walkStory.has('back81'))message=finale82.prompt()[2]
 return
}
const stage=!walkStory.has('tree80')?'wire':walkStory.has('star81')&&walkStory.has('back81')?'hang':'find'
const end={wire:'с гирляндой разобраться',find:'найти звезду',hang:'повесить звезду'}
message='Все игрушки на месте! Осталось '+end[stage];until=t+4.2
if(walkStory.event81('treeLine83_'+stage,'')){
 yardAudio.pauseChat()
 if(speaker)try{speaker.stop()}catch{}
 walkStory.voice('Ты',message,true)
}
}
function treeFrame(){
pendants.forEach((o,i)=>{o.visible=state(i)===2;o.rotation.z=.067*sin(t*2.2+i);o.rotation.y=.12*cos(t*1.4+i)})
if(audio&&!muted&&t>nextKid&&!yardAudio.busy&&Math.hypot(p.x,p.z+1.6)<7.6&&!speaker){
let j=kidLine++%5
speak(['snow','fort','here','oneMore','catchit'][j],.77-.075*Math.hypot(p.x,p.z+1.6),[1.06,1.12,1.08,1.11,1.055][j])
nextKid=t+[2.65,2.35,13,2.65,16][j]}

}
function chatter(hit){
if(audio&&!speaker&&!yardAudio.busy&&t>nextKid){speak(hit?'nice':'miss',.63,hit?1.06:1.12);nextKid=t+rr(7,12)}
}
awardLabel()
let net=null
const invitation=location.hash.match(/^#snow=([a-f0-9]{32})$/)?.[1]
const lobbyName=id=>'winter-yard-'+id
function disconnect(){
let n=net;net=null;if(!n)return
clearInterval(n.loop);clearTimeout(n.timeout)
n.link?.close();n.peer?.destroy()
}
function transmit(data){if(net?.link?.open)net.link.send(data)}
function lobby(head,text,label=''){
mode='lobby';modal(head,text,label,'СНЕЖКИ  ·  1 НА 1')
$('begin').hidden=!label;$('online').hidden=true;$('copyRow').hidden=true
}
function lost(){
disconnect()
if(mode==='done'){$('begin').hidden=true;$('story').textContent+=' Друг вышел.';return}
lobby('Нет связи','Комната закрыта или сеть не пропускает соединение. Вернись во двор и создай новое приглашение.')
}
function inviteLink(secret){
const current=location.href.split('#')[0]
return current+'#snow='+secret
}
function createPeer(secret,host){
disconnect()
let n=net={host,remote:[0,0,false],wait:0,super:0,since:0,seq:0,ready:false,last:performance.now()}
lobby(host?'Создаём комнату…':'Соединяемся…','Для соединения нужен интернет.')
n.timeout=setTimeout(()=>{if(net===n)lost()},24000)
try{
n.peer=new Peer(host?lobbyName(secret):undefined,{debug:0})
n.peer.on('open',()=>{
if(n!==net)return
if(host){
clearTimeout(n.timeout);lobby('Позови друга','Отправь ссылку одному другу и оставь вкладку открытой. Доступ получает первый подключившийся.')
$('roomLink').value=inviteLink(secret);$('copyRow').hidden=false;$('copy').textContent='Скопировать ссылку'
}else connect(n.peer.connect(lobbyName(secret),{reliable:true,serialization:'json'}))
})
n.peer.on('connection',link=>{if(host&&n===net&&!n.link)connect(link);else link.close()})
n.peer.on('error',()=>{if(net===n&&!n.link?.open)lost()})
function connect(link){
n.link=link
link.on('open',()=>{
if(net!==n)return
clearTimeout(n.timeout)
if(host)lobby('Друг на связи','Когда будешь готов, начинай раунд. У каждого своя крепость.','Начать вдвоём')
else lobby('Вы в одной комнате','Хозяин комнаты начнёт раунд. Пробел — бросок, Q — три снежка. Уходи с красной отметки.')
})
link.on('close',()=>{if(net===n)lost()});link.on('error',()=>{if(net===n)lost()})
link.on('data',m=>{if(n===net&&m&&typeof m==='object')receive(m)})
}
}catch{lost()}
}
function hostRoom(){
unlock()
if(!/^https?:$/.test(location.protocol)){lobby('Открой сайт игры','Для приглашений нужна веб-версия. В файле доступна игра с ботом.');return}
const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
createPeer(id,true)
}
function inputVector(){
let x=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))+joy[0],z=Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp))+joy[1]
let den=Math.max(1,Math.hypot(x,z))
return [x/den,z/den,!!(keys.ShiftLeft||keys.ShiftRight)]
}
function sendState(){
if(!net?.host)return
let a=redKid.root.position,b=blueKid.root.position
transmit({type:'state',a:[-b.x,-b.z,-a.x,-a.z],hp:[hp[1],hp[0]],left:remaining,cd:net.wait,q:net.super,balls:shots.map(s=>[-s.mesh.position.x,s.mesh.position.y,-s.mesh.position.z,s.ai?0:1,-s.goal.x,-s.goal.z]),done:remaining<=0||!hp[0]||!hp[1]})
}
function startTogether(){
if(!net?.link?.open)return
if(net.host)transmit({type:'start'})
beginMatch();let n=net;n.wait=n.super=0;n.remote=[0,0,false];n.last=performance.now();n.since=0
clearInterval(n.loop)
n.loop=setInterval(()=>{
if(net!==n||mode!=='play'||paused||n.paused)return
let now=performance.now(),dt=clamp((now-n.last)/1000,0,.1);n.last=now
if(n.host){playRound(dt);n.since+=dt;if(n.since>=.044||mode!=='play'){sendState();n.since=0}}
else transmit({type:'move',v:inputVector()})
},1000/40)
}
function receive(m){
if(m.type==='pause'&&typeof m.value==='boolean'){net.paused=m.value;return}
if((paused||net.paused)&&mode==='play')return
if(net.host){
if(mode!=='play')return
if(m.type==='move'&&Array.isArray(m.v)&&m.v.length===3&&m.v.slice(0,2).every(Number.isFinite)){
let [x,z,r]=m.v,d=Math.max(1,Math.hypot(x,z));net.remote=[-x/d,-z/d,!!r]}
if(m.type==='throw'&&net.wait<=0&&(!m.multi||net.super<=0)){
let g=redKid.root.position.clone();if(Number.isFinite(m.x))g.x=clamp(-m.x,-5.8,5.8)
for(let dx of m.multi?[-1.12,0,1.12]:[0])launch(blueKid,g,dx)
net.wait=.68;if(m.multi)net.super=7
warning.visible=true;warning.position.set(g.x,.06,g.z)}
return}
if(m.type==='start'&&(mode==='lobby'||mode==='done')){startTogether();return}
if(mode!=='play'||m.type!=='state'||!Array.isArray(m.a)||m.a.length!==4||!m.a.every(Number.isFinite)||!Array.isArray(m.hp)||m.hp.length!==2||!m.hp.every(v=>Number.isInteger(v)&&v>=0&&v<=5)||![m.left,m.cd,m.q].every(Number.isFinite)||!Array.isArray(m.balls)||m.balls.length>12)return
let [x,z,X,Z]=m.a
for(let [i,k] of [redKid,blueKid].entries()){
let xx=i?X:x,zz=i?Z:z
let moving=Math.hypot(k.root.position.x-xx,k.root.position.z-zz)>.005
k.root.position.set(xx,0,zz)
k.root.rotation.y=Math.atan2(X-x,Z-z)+pi*i
if(m.hp[i]<hp[i]){k.hit=.27;notice(i?'Попадание!  −20':'Попали в тебя!  −20');crunch(.42);chatter(true)}
animateKid(k,moving,0,.05)}
if(hp[0]!==m.hp[0]||hp[1]!==m.hp[1]){hp=m.hp;hud()}
remaining=m.left;runTime=75-remaining;cooldown=m.cd;triple=m.q
warning.visible=false
while(shots.length>m.balls.length)arena.remove(shots.pop().mesh)
m.balls.forEach((v,j)=>{if(!Array.isArray(v)||v.length!==6||!v.every(Number.isFinite))return
if(!shots[j]){let mesh=new T.Mesh(piece,snowMat);mesh.scale.setScalar(.165);arena.add(mesh);shots[j]={mesh};(v[3]?blueKid:redKid).toss=.32}
shots[j].mesh.position.set(v[0],v[1],v[2])
if(v[3]){warning.visible=true;warning.position.set(v[4],.06,v[5])}})
roundDisplay()
if(m.done&&(!hp[0]||!hp[1]||remaining<=0))endMatch()
}
function matchButton(){
if(mode==='join'){unlock();createPeer(invitation,false);return}
if(net){if(net.host&&(mode==='lobby'||mode==='done'))startTogether();return}
if(mode==='intro'||mode==='done')beginMatch()
}

$('online').onclick=hostRoom
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('roomLink').value);$('copy').textContent='Ссылка скопирована'}catch{$('roomLink').select();$('copy').textContent='Нажми Ctrl+C'}}
$('roomLink').onclick=()=>$('roomLink').select()
window.addEventListener('pagehide',disconnect)
window.addEventListener('load',()=>{
if(invitation){unlock();enterMatch();lobby('Тебя зовут в снежки!','Нажми, чтобы подключиться к другу.','Подключиться');mode='join'}
})
const arenaCamera=new T.OrthographicCamera(-10,10,9,-9,.1,100)
arenaCamera.position.set(0,16,17);arenaCamera.lookAt(0,.42,0)
let redKid,blueKid,warning,aimDot,stageSnow,prize,shots=[],spray=[],hp,remaining,cooldown,triple,nextThrow,planned,destX,aiming,windup,runTime,feedback='',feedbackEnds=0
const piece=new T.IcosahedronGeometry(1,1),snowMat=new T.MeshBasicMaterial({color:0xfffaff})
const walls=[[-2.65,2.22,1.94],[2.65,2.22,1.94],[2.65,-2.22,1.94],[-2.65,-2.22,1.94]]
function ring(radius,color){let o=new T.Mesh(new T.RingGeometry(radius-.062,radius,40),new T.MeshBasicMaterial({color,side:T.DoubleSide}));o.rotation.x=-pi/2;arena.add(o);return o}
function makeArena(){
arena=new T.Scene();arena.background=new T.Color(0x9faadb);arena.fog=new T.FogExp2(0x9d9ecb,.015)
arena.add(Object.assign(new T.Mesh(grid,lit),{receiveShadow:true}),new T.HemisphereLight(0xe1eaff,0xe5c3e2,1.53))
const key=new T.DirectionalLight(0xffe0bf,1.68);key.position.set(-7,14,-6);key.castShadow=true;Object.assign(key.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:.1,far:42});key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.024;arena.add(key)
stageSnow=flurry.clone();arena.add(stageSnow)
const building=cameraBlocks.find(g=>g.position.x===-10&&g.position.z===-12).clone();building.position.set(-2,0,-10);building.rotation.y=.035;arena.add(building)
for(let g of cameraBlocks){if(g.position.z===-17.3){let gar=g.clone();gar.position.set(g.position.x-2,0,-10.97);arena.add(gar)}}
parent=group(0,0,0,0,arena)
for(let s of [-1,1]){
for(let j=0;j<34;j++){let x=s*rr(6.58,7.4),z=rr(-7.6,7.6);D(x,0,z,rr(.48,1.22),rr(.25,.77),rr(.53,1.11),snow)}
for(let j=0;j<32;j++)D(rr(-7.2,7.2),.07,s*7.04,rr(.45,1.21),rr(.34,.76),.76,white)
for(let z of [-5,4.88]){let X=s*7.18;C(X,2.12,z,.072,4.24,.072,ink);C(X,4.25,z,.36,.16,.36,ink);D(X,4.07,z,.26,.15,.26,0xffefa7,glow)
let light=new T.PointLight(0xffab5a,38,9,1.5);light.position.set(X,3.83,z);arena.add(light)}
for(let i=0;i<10;i++){let x=s*rr(8.8,15),z=rr(-8,8);C(x,2.6,z,.13,5.2,.13,white);for(let k=0;k<6;k++){rod(x,rr(1.8,4.5),z,x+rr(-1.3,1.3),5.7,z+rr(-1,1),.058,ink)}}
for(let i=0;i<16;i++)B(s*(.19+i*.37),.03,0,.2,.012,.06,0x8093bd)}
for(let sign of [-1,1]){for(let k=-3;k<=3;k++)B(k*.48,.195,sign*2.22,.472,.39,.63,white);for(let k=-6;k<=6;k++)B(k*.54,.049,sign*6.08,.34,.033,.062,sign>0?red:blue)}
for(let [x,z,w] of walls){
let s=Math.sign(z),c=s>0?0xd43d29:0x1d7cc7
for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(x+(i-1.5)*w/4,.194+j*.385,z,w/4-.015,.377,.74,(j+i)%2?snow:white).rotation.y=rr(-.055,.055)
for(let i of [-1,0,1])B(x+i*w*.389,1.31,z,.49,.35,.68,white)
for(let k=0;k<7;k++)I(x+rr(-1.2,1.2),.02,z+rr(-.5,.5),.33,.24,.36,white)
if(x<0)continue;let fx=x+s*(w/2-.11);C(fx,1.8,z,.035,1.61,.035,wood);B(fx+s*.33,2.29,z,.67,.44,.054,c)
}
bake(parent);parent=arena
redKid=person(2.8,4.3,pi,0xf12f22,0x20234e,1.08,'player');parent=arena;blueKid=person(-2.8,-4.3,0,0x1371a9,0x343349,1.08);parent=scene
for(let [k,c] of [[redKid,0xec4831],[blueKid,0x1682ca]])k.root.add(ring(.53,c)),k.root.children.at(-1).position.y=.047
warning=ring(.68,0xf14a30);aimDot=ring(.42,0x16477c);aimDot.visible=false
}
function projectArena(){
let ratio=innerWidth/innerHeight,h=Math.max(7.55,7.6/ratio)
Object.assign(arenaCamera,{left:-ratio*h,right:ratio*h,top:h,bottom:-h});arenaCamera.updateProjectionMatrix();arenaCamera.updateMatrixWorld()
}
function hud(){
for(let i=0;i<2;i++){$(i?'aihp':'myhp').textContent=hp[i]*20;$(i?'their':'mine').innerHTML=Array.from({length:5},(_,n)=>'<span class="'+(n<hp[i]?'':'lost')+'"></span>').join('')}
}
function modal(title,story,button,badge){
$('copyRow').hidden=true;$('online').hidden=mode!=='intro';$('begin').hidden=false
$('dialog').hidden=false;$('headline').textContent=title;$('story').textContent=story;$('begin').textContent=button;$('badge').textContent=badge;$('cue').textContent='';$('controls').style.display='none';$('exit').hidden=true
}
function setupRound(){
for(let o of [...shots,...spray])arena.remove(o.mesh)
shots=[];spray=[];keys={};joy=[0,0];remaining=75;runTime=0;cooldown=0;triple=0;nextThrow=2.25;destX=0;windup=false;feedback='';hp=[5,5];warning.visible=aimDot.visible=false;aiming=false;planned=null
redKid.root.position.set(0,0,4.35);blueKid.root.position.set(0,0,-4.35)
for(let n of [redKid,blueKid]){n.body.position.y=.02;n.hit=0;n.toss=0;n.walk=0;n.root.rotation.y=n===redKid?pi:0;for(let l of [...n.arms,...n.legs])l.rotation.x=0}
hud();$('timer').textContent='1:15';projectArena()
}
function enterMatch(){
if(!invitation&&(!walkStory.requireGrans()||walkStory.restoreToy(0)))return
if(!arena)makeArena();if(speaker)speaker.stop()
mode='intro';setupRound();endLook();canvas.style.cursor='default';document.body.classList.add('duel');$('award').hidden=true;radio.gain.value=garage.gain.value=0
modal('Давай в снежки?','Пять попаданий или 75 секунд. Прячься за снежными стенами и выходи в просвет для броска. Красный круг подскажет, куда летит снежок. Пробел — бросить в соперника, Q — сразу три.','С ботом',earned?'РЕВАНШ':'ЗА РАУНД  ·  ❄ СНЕЖИНКА')
}
function beginMatch(){unlock();setupRound();mode='play';$('dialog').hidden=true;$('controls').style.display='flex';$('exit').hidden=false;canvas.style.cursor='crosshair';if(audio)tone(420,840,.3,.12)}
function leaveMatch(){disconnect();mode='';awardLabel();if(location.hash.startsWith('#snow='))history.replaceState(null,'',location.pathname+location.search);$('dialog').hidden=true;document.body.classList.remove('duel');awardLabel();keys={};joy=[0,0];canvas.style.cursor='';until=0;camera(1)}
function endMatch(){
if(net)clearInterval(net.loop);mode='done';let won=hp[0]>hp[1],tie=hp[0]===hp[1],fresh=!earned&&claimToy(0)
canvas.style.cursor='default';warning.visible=aimDot.visible=false
modal(tie?'Ничья!':won?'Ты победил!':'Соперник выиграл!',(5-hp[1])+' : '+(5-hp[0])+' по попаданиям. ' +(!earned?'':fresh?'За игру ребята подарили тебе снежинку для дворовой ёлки.':hung?'Твоя снежинка уже висит на ёлке.':'Снежинка в кармане. Подойди к ёлке и нажми E.'),'Ещё раунд',!earned?'СНЕЖКИ':fresh?'❄ НОВАЯ ИГРУШКА':'❄ СНЕЖИНКА ПОЛУЧЕНА')
if(fresh)speak('take',.8,1.055,true)
if(net&&!net.host){$('begin').hidden=true;$('story').textContent+=' Реванш может начать друг.'}
if(audio)[523,659,784,1046].forEach((f,i)=>tone(f,f,.54,.12,.12*i))}
function notice(str){feedback=str;feedbackEnds=runTime+.67}
function launch(n,end,spread=0){
let start=n.root.position.clone();start.y=1.32;let goal=end.clone();goal.y=.86;goal.x+=spread
let mesh=new T.Mesh(piece,snowMat);mesh.scale.setScalar(.165);arena.add(mesh);mesh.position.copy(start)
let ai=n===blueKid
shots.push({mesh,ai,start,goal,u:0,duration:net?.76:ai?.87:.61})
n.toss=.33;if(audio)tone(620,165,.16,.04)
}
function shoot(multi=false,target=null){
if(mode!=='play'||cooldown>0||multi&&triple>0)return
if(net&&!net.host){transmit({type:'throw',multi,x:target?.x});cooldown=.68;if(multi)triple=7;return}
let goal=target||blueKid.root.position
for(let x of multi?[-1.12,0,1.12]:[0])launch(redKid,goal,x)
cooldown=.68;if(multi)triple=7
}
function aim(e){
let orig=new V(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,-1).unproject(arenaCamera),dir=arenaCamera.getWorldDirection(new V())
orig.addScaledVector(dir,(.85-orig.y)/dir.y)
orig.x=clamp(orig.x,-5.8,5.8);orig.z=blueKid.root.position.z
aimDot.position.set(orig.x,.052,orig.z);aimDot.visible=true;return orig
}
function puff(loc){
for(let i=0;i<10;i++){let mesh=new T.Mesh(piece,snowMat);mesh.scale.setScalar(rr(.048,.11));mesh.position.copy(loc);let v=new V(rr(-2,2),rr(.6,3.6),rr(-2,2));arena.add(mesh);spray.push({mesh,v,life:.38})}
if(audio)crunch(.47)}
function animateKid(k,walking,charge,dt){
if(walking)k.walk+=dt*13
k.hit=Math.max(0,k.hit-dt);k.toss=Math.max(0,k.toss-dt)
k.body.position.y=.02+(walking?.055*Math.abs(sin(k.walk)):0)+k.hit*.5
k.body.rotation.z=sin(k.hit*12)*.21
k.arms[1].rotation.x=-.36-charge*2.54-k.toss*4
k.arms[0].rotation.x=-.45-charge*.51
for(let i=0;i<2;i++)k.legs[i].rotation.x=walking?.62*sin(k.walk+pi*i):0
}

function playRound(dt){
remaining=Math.max(0,remaining-dt);runTime+=dt;cooldown=Math.max(0,cooldown-dt);triple=Math.max(0,triple-dt)
let me=redKid.root.position,them=blueKid.root.position,dx=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))+joy[0],dz=Number(!!(keys.KeyS||keys.ArrowDown))-Number(!!(keys.KeyW||keys.ArrowUp))+joy[1]
let speed=(keys.ShiftLeft||keys.ShiftRight?6.3:4.6)*dt/Math.max(1,Math.hypot(dx,dz))
me.x=clamp(me.x+dx*speed,-5.77,5.77);me.z=clamp(me.z+dz*speed,3.12,5.72)
let left=nextThrow-runTime,strideB=0
if(net){
net.wait=Math.max(0,net.wait-dt);net.super=Math.max(0,net.super-dt)
let [x,z,r]=net.remote,speed=(r?6.3:4.6)*dt
them.x=clamp(them.x+x*speed,-5.77,5.77);them.z=clamp(them.z+z*speed,-5.72,-3.12);strideB=Math.hypot(x,z)
}else{
if(left<.78&&!windup){windup=true;planned=me.clone();warning.position.set(me.x,.06,me.z);warning.visible=true}
if(windup)warning.scale.setScalar(.9+.18*sin(runTime*17))
if(left<=0){launch(blueKid,planned);windup=false;nextThrow=runTime+rr(2.35,3.26);destX=pick([-5.22,-4.85,-2.73,-1.12,.38,1.28,2.55,4.98,5.28])}
strideB=clamp(destX-them.x,-dt*3.35,dt*3.35);them.x+=strideB}
redKid.root.rotation.y=Math.atan2(them.x-me.x,them.z-me.z)
blueKid.root.rotation.y=redKid.root.rotation.y+pi
animateKid(redKid,!!(dx||dz),0,dt);animateKid(blueKid,Math.abs(strideB)>.001,windup?clamp(1-left/.78,0,1):0,dt)
for(let i=shots.length-1;i>=0;i--){
let s=shots[i],pos=s.mesh.position,u=s.u=Math.min(1,s.u+dt/s.duration)
pos.lerpVectors(s.start,s.goal,u);pos.y+=2.54*u*(1-u)
let target=s.ai?redKid:blueKid,v=target.root.position
let blocked=walls.some(([x,z,w])=>Math.abs(z-pos.z)<.44&&Math.abs(x-pos.x)<w/2+.07&&pos.y<1.65)
let hit=!blocked&&Math.hypot(pos.x-v.x,pos.z-v.z)<.61&&pos.y<1.79
if(hit||blocked||u===1){
if(hit){let id=s.ai?0:1;hp[id]=Math.max(0,hp[id]-1);target.hit=.27;chatter(true);notice(s.ai?'Попали в тебя!  −20':'Попадание!  −20');hud();if(audio)tone(s.ai?218:686,s.ai?130:882,.25,.092)}
else if(blocked)notice(s.ai?'Укрытие спасло!':'В стенку!')
if(!hit&&!blocked)chatter(false);if(s.ai)warning.visible=false
if(!hit&&!blocked)pos.y=.08
puff(pos);arena.remove(s.mesh);shots.splice(i,1)}}
for(let i=spray.length-1;i>=0;i--){let f=spray[i];f.life-=dt;f.v.y-=11*dt;f.mesh.position.addScaledVector(f.v,dt);if(f.life<=0){arena.remove(f.mesh);spray.splice(i,1)}}
roundDisplay()
if(!hp[0]||!hp[1]||remaining<=0)endMatch()
}
function roundDisplay(){
$('cue').textContent=feedbackEnds>runTime?feedback:windup?'Уворачивайся!':''
let seconds=Math.ceil(remaining);$('timer').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
$('fire').disabled=cooldown>0;$('multi').disabled=cooldown>0||triple>0;$('multi').textContent=triple>0?'Тройной · '+Math.ceil(triple)+' с':'Q · тройной'
}
$('begin').onclick=matchButton;$('back').onclick=leaveMatch;$('exit').onclick=leaveMatch
$('fire').onclick=()=>shoot();$('multi').onclick=()=>shoot(true)
function duelKey(code){
if(code==='Escape')leaveMatch()
else if(mode!=='play'){if(code==='Enter'||(mode==='intro'&&code==='Space'))matchButton()}
else if(code==='Space'||code==='KeyQ')shoot(code==='KeyQ')
}
function duelFrame(dt){
if(mode==='play'&&!net&&!document.hidden)playRound(dt)
for(let j=1;j<flakes.length;j+=3){flakes[j]-=dt*.58;if(flakes[j]<0)flakes[j]=10}fg.attributes.position.needsUpdate=true;stageSnow.position.x=sin(t*.23)
projectArena();renderer.render(arena,arenaCamera)
}

let angle=pi,keys={},step=0,stride=0,joy=[0,0],ride=-1,message='',until=0,focus=null,started=0;
﻿let liftOff=0,air=false,vy=0,slide='',seatedNow=false
$('rescue').onclick=reset
function reset(){
 
 if(indoors||mode||miniGames.active)return
 endLook();frosty.stop()
 if(angel>=0){
   angel=-1;hero.body.position.set(0,0,0);hero.body.rotation.x=0
   for(let j=0;j<2;j++){hero.legs[j].rotation.z=0;hero.arms[j].rotation.z=(2*j-1)*.21}
 }
 packing=0;flightBall=null;powderBall.visible=false;$('pack').textContent='F · Слепить'
 focus=null;joy=[0,0];liftOff=0;stride=0;seatedNow=false;hero.root.rotation.y=pi
 offset=yaw=0;pitch=.407;air=false;vy=0;p.set(0,0,5.8);angle=pi;ride=-1;keys={};started=0;until=0;camera(1)}
const miniGames=(()=>{
const board=$('field'),c=board.getContext('2d'),navy='#192945',gold='#ffd36b',cream='#fff7dc',ice='#dfedff',red='#ef503e',pine='#206260'
c.scale(2,2)
let id=0,active=false,playing=false,clock=0,toast='',toastTime=0,touch=0
const titles=['Снежки · 1×1','С горки наперегонки','Снегирь на обеде','Дело под капотом','Сосульки у гаражей']
const intros=['','Кто последний, тот тащит санки наверх!\nКаждый раз новая трасса. Обгони двух ребят на спуске в 360 метров. Рули стрелками или A и D. Звёзды разгоняют, синие трамплины перебрасывают через сугробы. Пробел — прыжок.','— Баб Нин, а снегирь-то ваш?\n— Пока семечки есть, мой!\n\nСобери три семечки и доберись до кормушки. Прыгай по клеткам стрелками или WASD. Берегись санок и котов.','— Дядь Коль, вы ключ потеряли?\n— Хуже. Я его нашёл. А она не заводится.\n\nПопробуй завести машину. Послушай стартер, посмотри на лампочки и осмотри узлы под капотом. После ремонта снова поверни ключ.']
intros.push('Сбей пять сосулек с крыш гаражей за десять снежков. Первый пробел или клик фиксирует прицел по горизонтали, второй — по вертикали и запускает бросок.')
const gifts=['Снежинка','Санки','Снегирь','Машинка','Сосулька']
function rect(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,col,h=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function line(col,w,...a){c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
function text(s,x,y,size=20,col=cream){c.font='750 '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
function local(x,y,k,draw){c.save();c.translate(x,y);c.scale(k,k);draw();c.restore()}
function beep(f=720){if(audio)tone(f,f*1.17,.23,.09)}
function say(s){toast=s;toastTime=clock+1.5}
function panel(h,p,label,tag){
playing=false;$('panel').hidden=false;$('title2').textContent=h;$('story2').textContent=p;$('tag').textContent=tag
$('go').textContent=label;$('go').hidden=!label;$('choices').hidden=!!label;$('out').hidden=true;$('tap').hidden=true}
function open(n=0){if(n===2||!walkStory.requireGrans())return
if(n===3&&!walkStory.has('men')&&!walkStory.has('given80')&&!walkStory.has('carReward'))return walkStory.chat('ok')
if(n&&walkStory.restoreToy(n))return
if(mode||air||ride>=0||angel>=0||frosty.busy)return
unlock();endLook();keys={};joy=[0,0];until=0;active=true;playing=false;id=n;clock=toastTime=touch=0
if(speaker)speaker.stop()
if(audio)for(let b of [radio,garage]){b.gain.cancelScheduledValues(audio.currentTime);b.gain.value=0}
document.body.classList.add('busy');$('mini').hidden=false
if(!id){
$('choices').replaceChildren()
titles.forEach((title,i)=>{if(i===2)return;let el=document.createElement('button');el.innerHTML=title+'<b>'+['→','✦','✓'][state(i)]+'</b>';el.onclick=()=>{if(i)open(i);else{leave();enterMatch()}};$('choices').append(el)})
panel('Игры двора','Собери пять игрушек для ёлки.','','ЕЩЁ ПЯТЬ МИНУТ!')
}else{
resetGame();panel(titles[id],intros[id],'Начать',id===2||id===4||!walkStory.has('grans')?'ИГРА ДВОРА':state(id)?'ИГРУШКА УЖЕ У ТЕБЯ':'ПРИЗ  ·  '+gifts[id].toUpperCase())
if(id!==4)speak(['','sled','cold','garage'][id],.74,1,true)
}
}
function leave(){stopRepairSpeech();closeStage();active=playing=false;keys={};joy=[0,0];$('mini').hidden=true;document.body.classList.remove('busy');awardLabel();camera(1)}
let repairLine=null
function stopRepairSpeech(){
 if(repairLine){repairLine=null;window.speechSynthesis?.cancel()}
}
function repairSpeech(first,second){
 const line=walkStory.voice('Дядя Коля',first)
 if(!line)return
 repairLine=line
 line.onend=()=>{
  if(repairLine===line&&active&&!playing)repairLine=walkStory.voice('Дядя Саша',second)
 }
}
function finish(ok,h,p){
if(ok&&id!==2&&!state(id)){
 const paid=walkStory.has('carReward')
 if(claimToy(id)){
  if(id===3&&!paid){
   const kolya='О, завелась! Молодец. Держи четыре рубля, заработал'
   const sasha='И машинку держи. На ёлку повесишь'
   p='Дядя Коля: '+kolya+'\nДядя Саша: '+sasha+'\n+4 ₽ за ремонт · В карманах '+shop.wallet+' ₽\nЁлочная машинка в карманах.'
   toyAward.onContinue(()=>repairSpeech(kolya,sasha))
  }else{
   if(id===4)p+='\nОго, а это же ёлочная игрушка!'
   p+='\nНовая игрушка «'+gifts[id]+'». Отнеси её к ёлке и нажми E.'
  }
 }else p+='\nНаграда пока не сохранена. Попробуй ещё раз.'
}
panel(h,p,'Ещё раз',ok?id===2||!walkStory.has('grans')?'ГОТОВО':'ГОТОВО  ·  '+gifts[id].toUpperCase():'ПОПРОБУЕМ ЕЩЁ?')
if(audio&&id!==3)(ok?[523,659,784,1046]:[392,330]).forEach((f,i)=>tone(f,f,.4,.1,.12*i))
}

$('home').onclick=$('out').onclick=leave
$('go').onclick=()=>{stopRepairSpeech();if(!stage9||clock>0)resetGame();playing=true;keys={};touch=clock=toastTime=0;$('panel').hidden=true;$('out').hidden=false;$('tap').hidden=id===3;$('tap').replaceChildren()
for(let [s,key] of (id===1?[['◀','ArrowLeft'],['Прыжок','Space'],['▶','ArrowRight']]:id===2?[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight']]:[])){
let b=document.createElement('button');b.textContent=s;b.onpointerdown=e=>{if(id===1&&e.pointerType!=='touch')return;b.setPointerCapture(e.pointerId);keys[key]=true;input(key)};b.onlostpointercapture=e=>{if(id!==1||e.pointerType==='touch')keys[key]=false};$('tap').append(b)}
}
function fir(x,y,k){local(x,y,k,()=>{
poly('#6675ab4a',-5,0,65,-26,84,-24,9,6)
rect(-5,-33,10,34,'#70514b')
for(let j=0;j<3;j++){let w=36-j*7,b=-12-j*25
poly(pine,-w,b,0,b-54,w,b,0,b+7);poly('#164358',0,b+7,0,b-54,w,b)
poly(ice,-w*.85,b-7,0,b-54,w*.85,b-7,4,b-14,-7,b-6)}})}
function powder(){rect(0,0,800,620,'#c6d7f4')
for(let j=0;j<100;j++){let x=j*317%800,y=j*j*23%620;poly('#d4e4fa',x,y,x+31,y-5,x+47,y+4)}}
function flakes2(){for(let j=0;j<80;j++)dot((j*313+clock*12)%800,(j*47+clock*46)%620,1+j%3,'#ffffffbf')}
function rider(x,y,k,color){local(x,y,k,()=>{
for(let i of [-1,1]){rect(i*16-3,-26,6,59,'#8d4331',3);rect(i*16-2,-30,4,56,'#ffae63',2);rect(i*10-6,-34,12,21,navy,4)}
for(let i=-2;i<=2;i++)rect(-21,i*10-3,42,7,'#c07643',2)
rect(-20,-15,40,36,color,12);rect(-24,-14,48,9,cream,4)
dot(0,-6,17,navy);dot(0,-9,16,color);rect(-16,-13,32,6,gold,3);dot(0,-10,6,cream)
})}
let stage9,lens9,drift9
function closeStage(){
 if(id===3)stopMotorClip()
 if(!stage9)return
 document.body.append(renderer.domElement);$('mini').classList.remove('depth')
 resources.disposeTree(stage9,{extras:[stage9.background]});stage9=null;sled9=ice9=drift9=null;parent=scene
}
function stageStart(far){
 closeStage();stage9=new T.Scene();lens9=new T.PerspectiveCamera(54,1,.06,far*1.6)
 $('mini').prepend(renderer.domElement);$('mini').classList.add('depth')
 let sky=document.createElement('canvas');sky.width=4;sky.height=256
 let q=sky.getContext('2d'),g=q.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#485585');g.addColorStop(.18,'#aa99c6');g.addColorStop(.39,'#ffd4bd');g.addColorStop(1,'#d5dfff')
 q.fillStyle=g;q.fillRect(0,0,4,256);stage9.background=new T.CanvasTexture(sky);stage9.background.colorSpace=T.SRGBColorSpace
 stage9.fog=new T.Fog(0xd2cee8,far*.24,far)
 let sun=new T.DirectionalLight(0xffdfce,1.84);sun.position.set(-8,10,6)
 stage9.add(sun,new T.HemisphereLight(0xdeeaff,0xb4a4de,1.72))
 let flakes=new T.BufferGeometry();flakes.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2400},()=>rr(-13,13)),3))
 drift9=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.046,transparent:true,opacity:.85}));stage9.add(drift9)
}
function paint9(fov){
 c.clearRect(0,0,800,620)
 lens9.aspect=innerWidth/innerHeight;lens9.fov=2*Math.atan(Math.tan(fov*pi/360)*Math.max(1,1.28/lens9.aspect))*180/pi;lens9.updateProjectionMatrix()
 drift9.position.copy(lens9.position);drift9.position.z-=9
 let a=drift9.geometry.attributes.position
 for(let i=0;i<a.count;i++)a.setY(i,((i*7.13+28-clock*(1+i%5*.3))%26+26)%26-13)
 a.needsUpdate=true;renderer.render(stage9,lens9)
}
function batch9(fn,p=stage9){
 let old=parent,g=parent=group(0,0,0,0,p);fn();parent=old;return bake(g,false)
}
function spruce9(x,y,z,h){
 C(x,y+h*.19,z,h*.044,h*.38,h*.044,wood)
 for(let j=0;j<3;j++){
 let r=h*(.3-.055*j),b=y+h*(.37+j*.2)
 obj(cone,x,b,z,r,h*.47,r,0x225361)
 obj(cone,x,b+h*.07,z,r*.84,h*.4,r*.84,white)
 }
}
function block9(x,y,z){
 let h=rr(10,17);B(x,y+h/2,z,14,h,7,0x797593);B(x,y+h,z,14.3,.26,7.3,white)
 for(let j=1;j<h-1;j+=2.35)for(let k=-5;k<=5;k+=2)
 B(x+k,y+j,z+3.52,1.16,1.27,.08,pick([0x505379,0xffc06a,0xffebb0,0x454968]),glow)
}
function kid9(i){
 parent=stage9
 return person(0,0,pi,[[0xe33625,0x1c8275,0x2b64c2][outfit[1]],0x2063d6,0xffad28][i],[0x282940,0xffbe37,0x006752][i],1,i?'stand':'ward',i?undefined:outfit)
}
let sled9
function course(){
 stageStart(87)
 const phase=rr(0,6.28),phase2=rr(0,6.28),freq=rr(.048,.067)
 const bend=d=>9*sin(d*freq+phase)+2.5*sin(.11*d+phase2),grade=d=>-.145*d,angle=d=>-Math.atan((bend(d+1)-bend(d-1))/2)
 let items=[],racers=[],stars=0
 // Packed snow, runner tracks and raised banks share the same cross-sections.
 const pos=[],rgb=[],col=new T.Color()
 for(let d=-14;d<400;d+=2){
 let xs=[-46,-9,-5.3,-5,-3,-2.91,-2.6,-2.51,0,2.51,2.6,2.91,3,5,5.3,9,46]
 const v=(k,x)=>[bend(k)+x,grade(k)+Math.max(0,Math.min(1,(Math.abs(x)-5.3)*.26)),-k]
 for(let i=1;i<xs.length;i++){
 let a=xs[i-1],b=xs[i]
 col.set(b-a<.12?0x9bacd5:b-a<.4?0xf2f6ff:Math.abs(b+a)>10?0xd3deff:pick([0xc0d1f4,0xc4d6fa,0xc2d3f8]))
 pos.push(...v(d,a),...v(d,b),...v(d+2,a),...v(d+2,a),...v(d,b),...v(d+2,b))
 for(let j=0;j<6;j++)rgb.push(col.r,col.g,col.b)
 }}
 let road=new T.BufferGeometry()
 road.setAttribute('position',new T.Float32BufferAttribute(pos,3));road.setAttribute('color',new T.Float32BufferAttribute(rgb,3));road.computeVertexNormals();stage9.add(new T.Mesh(road,lit))
 for(let k=0;k<10;k++)batch9(()=>{
 for(let d=k*40;d<k*40+40;d+=5)for(let s of [-1,1]){
 let x=bend(d),y=grade(d),tint=s===1?0xd83932:0x2768c7
 spruce9(x+s*rr(8.4,16),y+.45,-d,rr(4,9))
 I(x+s*rr(6.6,8),y+.27,-d,1.6,rr(.5,1.2),2.9,snow)
 B(x+s*5.28,y+.56,-d,.105,1.3,.105,tint)
 B(x+s*5.28,y+.83,-d,.115,.21,.115,white)
 if(d%10===0)B(x+s*5.63,y+1.04,-d,.7,.4,.07,tint)
 if(d%40===0)block9(x+s*26,y-2,-d)
 }
 })
 batch9(()=>{
 for(let s of [-1,1])B(bend(360)+s*5,grade(360)+2,-360,.23,5,.23,0xc03132)
 for(let i=0;i<20;i++)for(let j=0;j<2;j++)B(bend(360)+i*.5-4.75,grade(360)+3.7+j*.5,-360,.5,.5,.12,(i+j)%2?ink:white)
 })
 const add=(d,x,type)=>{
 let g=batch9(()=>{
 if(type==='star'){
 for(let j=0;j<5;j++)at(0,0,0,0,r=>{r.rotation.z=j*2*pi/5;obj(cone,0,.27,0,.22,.59,.18,0xffb515,glow)})
 D(0,0,0,.3,.3,.19,0xffdf48,glow)
 }else if(type==='ramp'){
 B(0,.29,0,2.56,.28,3.6,0x2677cc).rotation.x=.25
 for(let i of [-1,1]){rod(i*.8,.38,.5,0,.59,-.32,.083,white);B(i*1.2,.46,0,.1,.08,3.6,0x8eefff).rotation.x=.25}
 }else{
 I(0,.17,0,1.38,.91,1.12,0x90a4d5);I(0,.38,.02,1.23,.78,1,white)
 for(let i of [-1,1])rod(i*.39,.61,.9,-i*.39,1.24,.9,.082,0xec3826)
 }})
 g.position.set(bend(d)+x,grade(d)+(type==='star'?1:0),-d);g.rotation.y=angle(d)
 items.push({d,x,type,g})
 }
 for(let d=18;d<350;d+=22){
 let lane=pick([-3,0,3]),ramp=rnd()<.38
 if(ramp)add(d,lane,'ramp')
 add(d+6,lane,'bank')
 let bonus=pick([-3,0,3].filter(x=>x!==lane))
 add(d+4,bonus,'star')
 if(!ramp&&rnd()<.42)add(d+6,-lane-bonus,'bank')
 }
 for(let i=0;i<3;i++){
 let p=kid9(i),root=p.root
 p.body.position.y=-.20;p.legs.forEach(l=>l.rotation.x=-1.49);p.arms.forEach(l=>l.rotation.x=-1.13)
 batch9(()=>{
 for(let s of [-1,1]){
 B(.36*s,.085,0,.084,.14,1.55,0xb32e25);rod(.36*s,.08,.74,.36*s,.24,.94,.06,0xe34525)
 B(.36*s,.205,0,.072,.22,1.1,steel)
 }
 for(let j=-3;j<=3;j++)B(0,.31,j*.17,.84,.09,.145,j%2?0xf0953b:0xf4c476)
 },root)
 let shadow=root.children[1];if(shadow?.isMesh)stage9.attach(shadow)
 racers.push({p,root,shadow,x:[0,-3,3][i],d:0,v:0,vx:0,h:0,vy:0,boost:0,delay:0,target:[0,-3,3][i]})
 }
 function jump(r,v){if(r.h<=0){r.vy=v;if(r===racers[0])beep(330)}}
 sled9={jump:()=>jump(racers[0],6.4),frame(dt){
 let me=racers[0],step=clock<2?0:dt
 for(let [i,r] of racers.entries()){
 let input=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft))||Math.sign(touch)
 if(i){
 let next=items.find(o=>o.type==='bank'&&o.d>r.d&&o.d-r.d<13&&Math.abs(o.x-r.target)<1.5)
 if(next&&step){let lanes=[-3,0,3].filter(x=>!items.some(o=>o.type==='bank'&&o.d===next.d&&o.x===x));r.target=pick(lanes)+rr(-.65,.65)}
 let desired=r.target;for(let j=0;j<i;j++){let q=racers[j];if(Math.abs(q.d-r.d)<1.9&&Math.abs(q.x-desired)<1.12)desired=clamp(q.x+(r.x<q.x?-1.18:1.18),-4.3,4.3)}input=clamp((desired-r.x)*1.5,-1,1)
 }
 let turn=(angle(r.d+2)-angle(r.d-2))*.25
 r.vx+=(input*7.8+turn*r.v*r.v*.23-r.vx)*(1-Math.exp(-9*step))
 r.x+=r.vx*step
 if(Math.abs(r.x)>4.75){r.x=clamp(r.x,-4.75,4.75);r.v=Math.min(r.v,10)}
 r.v+=((r.delay>clock?7:r.boost>clock?22:i?16.03+.68*sin(i*3+clock):16.2)-r.v)*(1-Math.exp(-step*2.7))
 let prev=r.d;r.d+=step*r.v;r.vy=Math.max(-10,r.vy-17*step);r.h=Math.max(0,r.h+r.vy*step)
 for(let o of items){
 if(o.d<=prev||o.d>r.d||Math.abs(r.x-o.x)>(o.type==='star'?1.12:1.44))continue
 if(o.type==='ramp')jump(r,8)
 if(o.type==='star'&&!i&&r.h<1.7){stars++;o.g.visible=false;r.boost=clock+1.6;beep(920)}
 if(o.type==='bank'&&r.h<.88){r.delay=clock+.85;r.v=6;r.boost=0;if(!i){beep(124);say('Сугроб! Перепрыгивай на пробел')}}
 }
 let x=bend(r.d)+r.x,y=grade(r.d)
 r.root.position.set(x,y+r.h+.035,-r.d);r.root.rotation.order='YXZ';r.root.rotation.set(.14+r.vy*.024*(r.h>0),pi+angle(r.d)-r.vx*.035,r.vx*.028)
 if(r.shadow?.isMesh){r.shadow.position.set(x,y+.045,-r.d);r.shadow.rotation.x=-pi/2-.144}
 }
 for(let o of items)if(o.type==='star')o.g.rotation.y=sin(clock*3+o.d)*.96
 let d=me.d
 lens9.position.set(bend(d-6)+me.x*.88,grade(d)+3.65+me.h*.35,6-d)
 lens9.lookAt(bend(d+8)+me.x*.57,grade(d)-.38,-d-8)
 paint9(57);if(playing&&me.boost>clock){rect(360,53,260*(me.boost-clock)/1.6,5,"#73fff8",3)}
 let place=1+racers.filter(r=>r.d>d).length
 rect(18,18,318,50,navy,16);text(place+' / 3     ·     '+Math.max(0,Math.ceil(360-d))+' м     ·     ★ '+stars,177,43,22,gold)
 rect(360,38,260,10,'#57618b',6);rect(360,38,Math.min(260,d/360*260),10,gold,6)
 if(playing&&clock<2){dot(400,270,42,navy);text(Math.ceil(2-clock),400,270,40,gold)}
 if(playing&&d>=360)finish(place===1,place===1?'Первый во дворе!':'Место '+place+' из 3','Спуск за '+(clock-2).toFixed(1)+' с. Звёзд собрано — '+stars+'.\n'+(place===1?'Теперь пусть они тащат санки!':'На следующем спуске повороты будут другими.'))
 }}
}
function race(dt){sled9.frame(dt)}
function hop(){sled9.jump()}
let bx,by,seeds,lives,lastHop,grace
function garden(){bx=4;by=6;seeds=[[2,5],[6,3],[3,1]];lives=3;lastHop=-1;grace=0}
function stepBird(dx,dy){
if(clock-lastHop<.115)return
lastHop=clock;bx=clamp(bx+dx,0,8);by=clamp(by+dy,0,6)
let n=seeds.findIndex(([x,y])=>x===bx&&y===by)
if(n>=0){seeds.splice(n,1);beep(960)}
else beep(470)
if(by===0&&bx===4){
if(seeds.length)say('Ещё семечек — '+seeds.length)
else finish(true,'Обед подан!','— Вон как нахохлился!\n— Баб Нин, он просто сытый.')
}}
function bird(dt){
powder()
let x=112+72*bx,y=116+by*72
for(let i=0;i<7;i++){
let v=116+i*72
if(i===2||i===4){
rect(76,v-33,648,66,'#94b5d8',12)
for(let j=0;j<12;j++)rect(92+j*52,v,24,3,ice)
for(let j=0;j<2;j++){
let a=31+((clock*(i===2?144:111)+j*396+85*i)%792)
if(i===4)a=850-a
if(i===2)local(a,v,1,()=>{c.rotate(pi/2);rider(0,0,.83,'#4b72ca')})
else local(a,v,1,()=>{
line('#ae512b',9,15,0,32,-5,37,-20);dot(1,3,25,'#cf6733',15)
poly('#c55c2c',-33,0,-34,-22,-22,-14,-9,-22,-10,0)
dot(-21,0,15,'#ec8542');for(let k of [-5,5])dot(-21+k,-1,2,navy);dot(-24,5,5,cream,3)})
if(dt&&i===by&&Math.abs(a-x)<43&&clock>grace){
lives--;grace=clock+1.25;by=i+1;crunch()
if(!lives)finish(false,'Разлетелись!','Смотри, откуда едут санки. Между дорожками можно передохнуть.')
else say('Фух, перья целы!')
}
}
}else for(let j=0;j<9;j++)dot(112+72*j,v,5,'#9bb1da')
}
for(let j=0;j<5;j++)for(let a of [40,761])fir(a,j*114+141,.81+j%2*.3)
rect(370,96,60,42,'#a85430',4);rect(379,103,42,26,navy)
poly('#72363a',358,100,400,73,442,100);line(cream,7,358,96,400,70,442,96)
for(let [j,i] of seeds)local(112+j*72,116+i*72,1,()=>{
dot(0,0,25,'#ffffffba');dot(0,0,21,gold)
c.rotate(.43);dot(0,0,8,navy,15);line(cream,2,0,-11,0,10)})
dot(x,y+18,25,'#6884af77',8)
local(x,y-10*Math.max(0,sin(pi*clamp((clock-lastHop)*5,0,1))),1,()=>{
poly(navy,-8,8,-31,17,-30,9,0,-14)
dot(0,2,22,'#ff5746',20);dot(-9,0,14,navy,10);dot(9,-11,14,navy);dot(14,-13,3,cream);poly(gold,20,-13,32,-9,20,-5)
line('#bcc6df',3,-17,-4,-4,-3)})
flakes2();rect(16,14,340,48,navy,16);text('Семечки  '+(3-seeds.length)+'/3      '+'♥ '.repeat(lives),185,38,21,gold)
}
let px,py,hood
let motorClip=null,motorStop=0
function stopMotorClip(){
 clearTimeout(motorStop)
 if(motorClip){motorClip.pause();motorClip=null}
}
function playMotorClip(name){
 stopMotorClip()
 if(!audio||muted)return
 const clip=motorClip=new Audio('assets/engine/'+name+'.mp3')
 clip.volume=levels[0]/100*(name==='start'?.94:.62)
 clip.play().then(()=>{
  if(motorClip===clip&&name==='crank')motorStop=setTimeout(stopMotorClip,1650)
 }).catch(()=>{})
}
function workshop(){
 stageStart(40)
 drift9.visible=false
 const black=0x212638,rubber=0x121b26,al=0xa0adba,body=0xd35821,brass=0xe7af50
 const old=parent,defects=[]
 const shell=parent=group(0,0,0,0,stage9)
 B(0,-.79,0,50,.4,50,0x8793b3)
 for(let i=-4;i<=4;i++)B(i*1.1,-.574,-3.65,.99,.04,2.3,0xbac9dc)
 B(0,-.23,0,6.16,.68,4.46,body)
 B(0,.11,0,5.74,.18,4.15,rubber)
 for(const side of [-1,1]){
  B(2.89*side,.35,0,.38,.64,4.4,body)
  B(2.91*side,.69,0,.31,.05,4.34,0xf08c32)
  C(2.47*side,.42,-1.37,.34,.55,.34,black)
  C(2.47*side,.73,-1.37,.19,.08,.19,al)
  B(side*2.38,.02,2.23,.95,.34,.08,0xffe9ac)
  rod(2.74*side,.53,-.24,side*2.74,1.65,-2.35,.026,al)
 }
 B(0,.32,2.08,5.64,.41,.23,body)
 B(0,.26,2.235,3.64,.3,.06,black)
 for(let i=-10;i<=10;i++)B(i*.17,.26,2.28,.04,.29,.036,al)
 at(0,.49,-2.02,-.001,g=>{
  g.rotation.x=-.38
  B(0,1.5,0,5.7,3,.12,body)
  B(0,1.52,.09,5.37,2.7,.085,0x552e2d)
  for(let j=-2;j<=2;j++)B(j*1.08,1.53,.15,.11,2.76,.1,body)
 })
 // Radiator, fan shroud and engine block
 B(0,.44,1.69,4.68,.47,.38,black)
 for(let i=-17;i<=17;i++)B(i*.126,.69,1.69,.046,.05,.34,al)
 C(1.92,.73,1.69,.13,.08,.13,brass)
 B(0,.63,-.14,1.69,.91,2.45,0x46536b)
 B(0,1.07,-.14,1.52,.28,2.24,al)
 for(let i=-4;i<=4;i++)B(0,1.23,i*.217-.13,1.38,.06,.087,0x526276)
 C(-.34,1.31,-.86,.21,.14,.21,black)
 B(-.34,1.39,-.86,.25,.035,.06,brass)
 for(const x of [-.66,.66])for(const z of [-1.14,.87])C(x,1.27,z,.055,.095,.055,brass)
 // Battery with two posts
 B(-1.85,.6,.24,1.39,.83,1.51,0x2a4254)
 B(-1.85,1.02,.24,1.46,.14,1.58,black)
 for(let i=0;i<6;i++)C(-2.37+i*.21,1.12,.34,.069,.06,.069,al)
 B(-1.85,1.1,.72,.97,.022,.25,0x417ca2)
 for(let j=0;j<4;j++)B(-2.17+j*.13,1.12,.72,.065,.02,.17,0xffeec4)
 for(let x of [-2.32,-1.38]){
  C(x,1.17,-.25,.11,.19,.11,al)
  const lug=C(x,1.24,-.25,.15,.08,.15,x<-2?black:0xc43825);if(x>-2)defects.push(lug)
  rod(x,1.2,-.25,x,.79,-1.33,.056,x<-2?black:0xe24b2e)
 }
 // Distributor and four ignition leads
 C(.05,.78,1.15,.38,.55,.38,0x843b2d)
 C(.05,1.09,1.15,.38,.1,.38,black)
 for(let j=0;j<4;j++){
  let x=-.22+j*.18,z=-.66+j*.4
  C(x,1.2,1.15,.064,.2,.064,0xe7d6af)
  const lead=rod(x,1.3,1.15,.94+j*.075,1.42,.95,.043,0x294475);if(!j)defects.push(lead)
  rod(.94+j*.075,1.42,.95,.91,1.09,z,.043,0x294475)
  C(.91,1,z,.084,.21,.084,0xdbccab)
 }
 // Fuel filter, pipe clips, air cleaner
 C(1.88,.81,-.79,.7,.57,.7,black)
 C(1.88,1.125,-.79,.62,.066,.62,0x5a6c76)
 C(1.88,1.19,-.79,.11,.09,.11,al)
 rod(2.42,.59,1.45,2.42,.86,.53,.074,black)
 rod(2.42,.86,.53,1.42,.86,.53,.07,black)
 rod(1.42,.86,.53,1.42,.78,-.58,.07,black)
 C(1.93,.86,.53,.209,.59,.209,brass).rotation.z=pi/2
 for(let x of [1.63,2.23])C(x,.86,.53,.225,.082,.225,al).rotation.z=pi/2
 const dirt=C(1.93,.86,.53,.213,.48,.213,0x512e25);dirt.rotation.z=pi/2;dirt.visible=false;defects.push(dirt)
 // The body uses baked vertex colours. Movable parts keep individual materials.
 for(const part of defects){
  stage9.add(part)
  part.material=new T.MeshLambertMaterial({color:part.userData.c})
 }
 bake(shell,false)
 parent=old
 hood={defects,fault:Math.floor(Math.random()*3),tried:false,done:false,view:-1,until:0,msg:'Поверни ключ и послушай мотор.',focus:new V(0,.55,0),distance:8.8}
}
const nodesH=[[-1.85,.99,.24],[.05,1.08,1.15],[1.93,.86,.53]]
const partsH=['Аккумулятор','Зажигание','Топливо']
const fixesH=['Затянуть клемму','Вставить провод','Сменить фильтр']
function diagnose(x,y){
 const h=hood
 if(clock<h.until)return
 if(y>=537&&y<=603){
  if(x>=534&&x<=774){
   if(h.done){playMotorClip('start');finish(true,'Завелась!','— Коль, глуши!\n— А вдруг опять не заведётся?');return}
   h.tried=true;h.view=-1;h.until=clock+(h.fault?1.65:.94)
   h.msg=['Лампы гаснут. Стартер не крутит.','Стартер крутит ровно. Мотор молчит.','Стартер крутит ровно. Мотор молчит.'][h.fault]
   if(h.fault)playMotorClip('crank')
  }else if(x>=26&&x<=192){h.view=-1;h.msg=h.done?'Готово. Заведи ещё раз.':'Выбери узел для осмотра.'}
  else if(x>=205&&x<=522&&h.view>=0&&!h.done){
   if(h.view===h.fault){h.done=true;h.msg=['Клемма затянута.','Провод на месте.','Фильтр заменён.'][h.view]+' Попробуй завести.';beep(655)}
   else {h.msg='Здесь всё исправно. Проверь другой узел.';beep(140)}
  }
  return
 }
 if(!h.tried||h.done)return
 let i=-1
 if(y>=464&&y<=524&&x>=28&&x<772)i=Math.floor((x-28)/248)
 else if(y>93&&y<464){
  const box=board.getBoundingClientRect()
  let best=Math.min(box.width,box.height)*.18
  nodesH.forEach((v,j)=>{
   const u=new V(...v).project(lens9)
   const d=Math.hypot((u.x+1)*innerWidth/2-box.left-x*box.width/800,(1-u.y)*innerHeight/2-box.top-y*box.height/620)
   if(d<best){i=j;best=d}
  })
 }
 if(i<0)return
 h.view=i
 h.msg=(i===h.fault?['Клемма болтается на контакте.','Провод выскочил из гнезда.','Фильтр забит. Бензин не проходит.']:['Обе клеммы сидят плотно.','Провода на месте. Искра есть.','Фильтр чистый. Бензин поступает.'])[i]
}
function engine(dt){
 const h=hood,v=h.view,r=1-Math.exp(-dt*7),cranking=clock<h.until
 const focus=v<0?[0,.55,0]:nodesH[v]
 h.focus.lerp(new V(...focus),r)
 h.distance+=((v<0?8.8:5.5)-h.distance)*r
 lens9.position.copy(h.focus);lens9.position.y+=h.distance*.83;lens9.position.z+=h.distance*.56
 if(cranking&&h.fault)lens9.position.x+=.024*sin(clock*70)
 const reveal=v===h.fault&&!h.done;h.defects[0].position.y=1.24+(reveal&&v===0?.16:0);h.defects[1].position.z=1.05+(reveal&&v===1?.29:0);h.defects[2].visible=reveal&&v===2; lens9.lookAt(h.focus);paint9(45)
 if(!playing)return
 rect(26,18,748,70,navy,19)
 const live=h.tried&&(h.done||h.fault!==0||cranking&&Math.sin(clock*25)>0)
 for(let j=0;j<3;j++)dot(59+j*26,53,8,live?[red,gold,'#7ee4b8'][j]:'#505a6e')
 text(h.msg,444,53,20)
 function button(x,y,w,label,on=false){
  rect(x,y,w,54,on?gold:navy,15);text(label,x+w/2,y+27,20,on?navy:cream)
 }
 if(h.tried&&!h.done)partsH.forEach((name,i)=>button(28+i*248,466,239,name,v===i))
 if(h.tried)button(26,540,166,'Общий вид')
 if(v>=0&&!h.done)button(205,540,317,fixesH[v])
 button(534,540,240,cranking?'Пробуем…':'Завести',true)
}
function point(e){let b=board.getBoundingClientRect();px=(e.clientX-b.left)*800/b.width;py=(e.clientY-b.top)*620/b.height}
$('mini').addEventListener('pointerdown',e=>{if(playing&&id===4&&e.target===$('mini'))lockShot()});board.onpointerdown=e=>{
if(!playing)return
if(id===1&&e.pointerType!=='touch')return
if(id===4){lockShot();return}
point(e);board.setPointerCapture(e.pointerId)
if(id===1)touch=px<400?-350:350
if(id===2){let dx=px-(112+72*bx),dy=py-(116+72*by);if(Math.abs(dx)>Math.abs(dy))stepBird(Math.sign(dx),0);else stepBird(0,Math.sign(dy))}
if(id===3)diagnose(px,py)
}
board.onpointermove=e=>{if(id!==1)point(e)}
$('mini').addEventListener('contextmenu',e=>{if(id===1&&playing)e.preventDefault()})
board.onpointerup=e=>{if(id===1&&e.pointerType!=='touch')return;point(e);touch=0}
board.onlostpointercapture=e=>{if(id===1&&e.pointerType!=='touch')return;touch=0}
function input(key){
if(key==='Escape'){leave();return}
if(!playing){if(id&&key==='Enter')$('go').click();return}
if(id===4&&key==='Space')lockShot()
if(id===1&&key==='Space'&&clock>=2)hop()
if(id===2){let j=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(key);if(j>=0)stepBird(...[[-1,0],[1,0],[0,-1],[0,1]][j%4])}
}
let ice9
function iceReset(){
 stageStart(48)
 batch9(()=>{
 B(0,-.19,0,80,.36,80,snow)
 for(let i=-2;i<=2;i++)block9(i*15,-1,-rr(15,25))
 for(let i=-7;i<=7;i++)spruce9(i*2.6,0,rr(-11,-6),rr(4,9))
 for(let i=-1;i<=1;i++)at(4.92*i,0,-2.09,0,g=>{
  g.scale.y=1.17
  garageShell([0x375c96,0x516f63,0x824a38][i+1])
  for(let s of [-1,1])I(s*1.8,0,2.61,.62,.39,.66,white)
 })
 for(let j=0;j<60;j++)I(rr(-10,10),0,rr(1,10),rr(.06,.42),.022,.14,white)
 })
 const kid=kid9(0);kid.root.position.set(-1.26,0,7.12)
 let targets=[],trail=[],pieces=[],balls=10,hits=0,start=0,phase=0,x=0,y=0,u=0,chosen
 for(let i=0;i<5;i++){
 let x=(i-2)*1.82+rr(-.26,.26),h=rr(.85,1.55),w=rr(.15,.235)
 let g=batch9(()=>{
 for(let j=0;j<3;j++){
 let r=w*(j?.51:1),len=h*(j?rr(.39,.8):1)
 let m=obj(cone,(j===1?1:j===2?-1:0)*w*.92,-len/2,0,r,len,r,[0x84dcff,0xcaefff,0x72bdfa][j])
 m.rotation.z=pi+rr(-.09,.09)
 }
 D(0,0,0,w*1.84,.14,.24,0xe1faff)
 })
 g.position.set(x,3.26,.59);let mat=g.children[0].material=lit.clone()
 targets.push({x,h,w,g,mat})
 }
 const bead=(r,color)=>{let b=new T.Mesh(orb,new T.MeshBasicMaterial({color}));b.scale.setScalar(r);stage9.add(b);return b}
 for(let i=0;i<=18;i++)trail.push(bead(i===18?.108:.036,0xffffff))
 let ball=bead(.158,0xf8fbff)
 for(let i=0;i<32;i++){let p=bead(.08,i%2?0x81ccff:0xffffff);p.visible=false;pieces.push(p)}
 function pointOnArc(p,f){p.position.set(-.92+(x+.92)*f,1.26+(y-1.26)*f+3.65*f*(1-f),6.74-6.15*f)}
 function lock(){
 if(phase>=2)return
 phase++;start=clock;beep(phase===1?530:245)
 }
 ice9={lock,frame(dt){
 let age=clock-start
 if(phase===0){if(dt){u+=dt*(targets.some(t=>t.g.visible&&Math.abs(t.x-x)<.55)?.64:1.38)}x=4.38*sin(u);y=2.61}
 if(phase===1)y=2.28+1.57*sin(age*1.96-1.57)
 if(phase<2){
 chosen=targets.find(t=>t.g.visible&&Math.abs(x-t.x)<t.w+.24&&y>3.26-t.h-.1&&y<3.35)
 for(let t of targets)t.mat.emissive.set(t===chosen?0x26ff65:0)
 }
 for(let [i,b] of trail.entries()){b.visible=phase<2;pointOnArc(b,i/18);b.material.color.set(chosen?0x69ff98:0xffffff)}
 ball.visible=phase<3;pointOnArc(ball,phase===2?Math.min(1,age/.55):0)
 kid.arms[0].rotation.x=phase===2?-2.48+Math.min(1,age*3)*2:-1.62
 if(playing&&phase===2&&age>=.55){
 balls--;phase=3;start=clock
 if(chosen){chosen.g.visible=false;hits++;beep(1180)}else beep(154)
 for(let p of pieces){p.visible=true;p.position.copy(ball.position);p.scale.y=chosen?rr(.08,.25):.05;p.userData.v=new V(rr(-2,2),rr(-1,3),rr(0,2))}
 }else if(playing&&phase===3&&age>.76){
 if(hits===5||!balls)finish(hits===5,hits===5?'Чистая крыша!':'Снежки кончились','Сбито '+hits+' из 5. Бросков — '+(10-balls)+'.')
 else{phase=0;u+=.63;start=clock;chosen=null}
 }
 for(let p of pieces)if(p.visible){p.position.addScaledVector(p.userData.v,dt);p.userData.v.y-=13*dt;p.rotation.z+=dt*8;if(p.position.y<0)p.visible=false}
 lens9.position.set(-.38,2.05,11.35);lens9.lookAt(0,2.05,.59);paint9(42)
 rect(18,18,333,47,navy,15);text('Сбито  '+hits+' / 5     ·     Снежки  '+balls,184,41,20,gold)
 if(playing&&phase<2){
 rect(203,513,394,64,navy,16);text(phase?'2   Высота  ·  бросить':'1   Горизонталь  ·  зафиксировать',400,534,18,chosen?'#82ffa7':gold)
 text('Пробел или клик',400,559,15)
 if(phase){rect(215,582,370,7,navy,3);rect(215,582,370*(y-.71)/3.14,7,gold,3)}
 }
 }}
}
function iceScene(dt){ice9.frame(dt)}
function lockShot(){ice9.lock()}
function resetGame(){let prev=seed;if(id===1||id===4)seed=Math.floor(Math.random()*4294967296);[null,course,garden,workshop,iceReset][id]();if(id===1||id===4)seed=prev}
function frame2(dt){
if(!playing||document.hidden)dt=0
clock+=dt
if(!id){powder();for(let i=0;i<10;i++)fir(33+i*81,155+i%3*170,1.65);flakes2()}
if(id===1)race(dt)
if(id===2)bird(dt)
if(id===3)engine(dt)
if(id===4)iceScene(dt)
if(playing&&toastTime>clock){let top=id===3?412:id===4?65:id===2?66:556;rect(167,top,466,46,navy,17);text(toast,400,top+23,19,gold)}
if(!playing&&!stage9)rect(0,0,800,620,'#101b3860')
}
function pauseSound(flag){
 if(repairLine)window.speechSynthesis?.[flag?'pause':'resume']()
 if(!motorClip)return
 if(flag){clearTimeout(motorStop);motorClip.pause()}
 else if(active&&playing&&!muted){
  motorClip.play().catch(()=>{})
  if(motorClip.src.endsWith('crank.mp3'))motorStop=setTimeout(stopMotorClip,Math.max(0,1650-motorClip.currentTime*1000))
 }
}
return {leave,pauseSound,open,input,frame:frame2,get racing(){return active&&playing&&id===1},get active(){return active}}
})()
// Snow-topped shipping crates form a staircase to the brown garage.
for(let j=0;j<3;j++){
 const h=[.74,1.51,2.29][j]
 walkable(h,19.16,-11.48-j*1.23,1.56,1.19,0,()=>{
   for(let n=0;n<=j;n++){
     let y=n*.755
     B(0,y+.36,0,1.48,.712,1.14,0x77412a)
     for(let s of [-1,1]){
       for(let i=-3;i<=3;i++)B(i*.201,y+.36,s*.578,.192,.68,.029,i%2?0xaa6738:0xb97b4b)
       for(let a of [.09,.64]){
         B(0,y+a,s*.602,1.535,.105,.05,wood)
         B(.75*s,y+a,0,.048,.105,1.19,0xaa6844)
       }
       B(.746*s,y+.36,0,.052,.09,1.21,0xba8058).rotation.x=s*.42
       for(let a of [-.6,.6])B(a,y+.36,s*.618,.066,.72,.038,0x504958)
     }
   }
   B(0,h-.027,0,1.57,.064,1.2,white)
   for(let i=-2;i<=2;i++)D(i*.285,h-.04,.57,.19,.065,.076,snow)
 })
}
// Keep the yard outline solid, even while jumping, with no narrow dead strip.
block(-6.4,-17.5,27.6,6.2)
block(20.5,4.4,4,26)
at(0,0,0,0,g=>{
 function rail(x,z,x1,z1){
   const n=Math.ceil(Math.hypot(x1-x,z1-z)/1.45)
   for(let j=0;j<=n;j++){
     const u=j/n,X=x+u*(x1-x),Z=z+u*(z1-z)
     B(X,.38,Z,.087,.76,.087,0x455670);B(X,.78,Z,.146,.075,.146,white)
   }
   for(let y of [.57,.625])rod(x,y,z,x1,y,z1,y>.6?.031:.046,y>.6?snow:0x455670)

 }
 rail(7,-14.64,7.42,-14.64)
 rail(7.24,-14.64,7.24,-20.16)
 rail(18.8,-8.6,21.4,-8.6)
 rail(21.4,-8.6,21.4,-22.85)
 bake(g,false)
})
// A recess behind the last garage. Keep the original boundary elsewhere.
at(0,0,0,0,g=>{
 function boards(x,z,count,angle){
  at(x,0,z,angle,()=>{
   const w=count*.34
   for(let j=0;j<count;j++)B((j+.5)*.34-w/2,.95,0,.329,1.9,.14,j%2?0x626f86:0x6b7687)
   B(0,1.91,0,w+.04,.09,.21,snow)
  })
 }
 boards(11.65,-20.16,26,0)
 boards(16.07,-21.51,8,pi/2)
 boards(18.75,-22.87,16,0)
 bake(g);cameraBlocks.push(g)
})
// Irregular facets, a cloudy root and a sharp, off-centre translucent tip.
function eaves(row){
 let seed=73+row*151
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let verts=[],colors=[]
 function tri(a,b,c,col){
   verts.push(...a,...b,...c)
   let color=new T.Color(col)
   for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b)
 }
 function spike(x,y,h,r){
   const sides=5+Math.floor(next()*3),lean=(next()-.5)*r*1.45,turn=next()*pi
   let ring=null
   for(let [v,rad] of [[0,1.25],[.15,.86],[.46,.61],[.8,.28],[1,.022]]){
     let pts=[]
     for(let i=0;i<sides;i++){
       let a=turn+i*2*pi/sides+.25*v,R=r*rad*(.86+next()*.27)
       pts.push([x+cos(a)*R+v*lean,y-h*v,2.663+sin(a)*R+v*.022])
     }
     if(ring)for(let i=0;i<sides;i++){
       let j=(i+1)%sides,c=i%4===0?0xf8fdff:i%3===0?0x80a9dc:v<.4?0xcce0fa:0xb6eaff
       tri(ring[i],ring[j],pts[i],c);tri(pts[i],ring[j],pts[j],c)
     }
     ring=pts
   }
 }
 for(let x=-1.8;x<1.84;x+=.16+next()*.34){
   let y=2.99-.182*Math.abs(x),h=.15+next()**1.4*.63,r=.035+h*.075
   D(x,y+.048,2.616,.09+next()*.17,.083,.115,white)
   spike(x,y,h,r)
   if(next()>.48)spike(x+.092,y+.013,h*(.28+next()*.45),r*.58)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.86,forceSinglePass:true,depthWrite:false}))
 m.name="garageIce"
 m.position.set(9.4+4.92*row,0,-17.3);m.rotation.y=-.04;scene.add(m)
}
const spots=yardZone.spots;spots.push(...[[-9.8,-10.37,'Подняться домой',null,'flat'],[14.32,-13.43,'Сбить сосульки',null,'icequest'],[7.3,3.55,'Скатиться по льду',null,'ice'],[10.02,-2.87,'Подняться по ступеням и съехать',null,'stairs'],[-7.36,.69,'Залезть по лестнице и съехать',null,'metal'],[-6.9,-11.22,'Поговорить с бабушками','— Привет! Только шапку не снимай!','cold'],[11,-10.6,'Поговорить у машины','— Дядь Коль, вас домой зовут!   — Уже иду!','ok'],[-1.53,-2.3,'Сыграть в снежки','— Чур, я за крепостью!','fort'],[1,-.94,'Сыграть в снежки','— Давай с нами!','here'],[4.04,5.95,'Гонка на санках',null,'sled']]);
function near(){if(!air&&ride<0&&finale82.nearTree()){focus=finale82.prompt();return}if(collector81.close()&&!air&&!shop.active){focus=[0,0,'Поговорить с коллекционером',null,'collector'];return}focus=!air&&ride<0?rental.focus():null;if(focus)return;if(!air&&ride<0&&p.z>20.95&&Math.abs(p.x-3)<1.18){focus=[0,0,"Войти в магазин",null,"shop"];return}if(!air&&ride<0&&storeStory.close()){focus=[0,0,'Поговорить с парнем',null,'injured'];return}if(air||frosty.busy||p.y>2.25)return;
if(p.y>1.48&&Math.hypot(p.x+6.5,p.z-1.15)<.95){focus=[0,0,'Скатиться с горки',null,'metalTop'];return}
if(p.y>1.5&&Math.hypot(p.x-9.1,p.z+.85)<1.27){focus=[0,0,'Скатиться по льду',null,'iceTop'];return}
if(notePaper.visible&&p.z<-20.12&&Math.hypot(p.x-notePaper.position.x,p.z-notePaper.position.z)<1.36){
 focus=[0,0,'Подобрать бумажку',null,'yardNote'];return
}
let snowmanPrompt=frosty.prompt()
if(snowmanPrompt){focus=[0,0,snowmanPrompt,null,'snowman'];return}
if(walkStory.has('tree80')&&men.some(n=>p.distanceTo(n.root.position)<1.65)&&p.distanceTo(evergreen)>2.45){focus=[0,0,'Поговорить с дядей Колей и дядей Сашей',null,'ok'];return}
if(!walkStory.has("final82")&&p.distanceTo(evergreen)<3.15&&chosenToy()>=0){focus=[0,0,(pocket()>=0?'Повесить ':'Снять ')+toys[chosenToy()],null,'tree'];return}
focus=world.nearest('courtyard',p,2.2,spot=>!(p.y>.1&&["stairs","ice","metal"].includes(spot[4])))}
let approach=new V()
function action(){if(finale82.active)return;if(night81.active)return night81.act();if(walkStory.talking||rental.mars.active)return;if(school.active){if(angel<0&&!packing&&!flightBall)school.act();return}if(shop.active){shop.key("KeyE");return}if(angel>=0)return;unlock();if(mode)return;if(ride>=0||air)return;near();if(!focus)return;if(focus[4]==='star82')return finale82.ask();if(focus[4]==='collector')return collector81.chat();if(focus[4]==='injured'){storeStory.interact();return}if(focus[4]==='rental'){rental.act(focus[3]);return}if(focus[4]==='yardNote'){
 const got=shop.takeYardNote()
 notePaper.visible=!shop.noteTaken
 message=got?'А это рубль! Хватит на что-нибудь в «Продуктах».':shop.noteTaken?'Уже в кармане.':'Не удалось сохранить. Попробуй ещё раз.'
 until=t+3.5;focus=null;return
}if(focus[4]==='shop'){shop.enter();return}if(focus[4]==='snowman'){frosty.use();return}if(focus[4]==='flat'){comeHome();return}if(['cold','ok'].includes(focus[4])){walkStory.chat(focus[4]);return}let quest={icequest:4,sled:1}[focus[4]];if(quest){miniGames.open(quest);return}if(focus[4]==='tree'){decorate();return}if(['here','fort'].includes(focus[4])){enterMatch();return}if(focus[3]){message=focus[3];until=t+3;if(focus[4])speak(focus[4],1,focus[4]==='here'?1.13:focus[4]==='fort'?1.34:1,true)}else{ride=0;slide=focus[4];approach.copy(p);until=0;if(slide==='metalTop'){ride=1.91;slide='metal'}else if(slide==='iceTop'){slide='ice';ride=.57}}}
function jump(){if(rental.inside()||rental.club.inside())return;if(angel>=0||frosty.busy)return;unlock();if(!air&&ride<0){liftOff=p.y;air=true;vy=6.26;crunch(.56)}}
$('jump').onclick=jump
onkeydown=e=>{if(walkStory.talking||rental.mars.active)return;if(!menuOpen&&night81.active&&!shop.collection.active&&['KeyF','KeyG','KeyR','KeyH'].includes(e.code)&&!e.ctrlKey&&!e.metaKey){return}if(rental.club.active){if(e.code==='Escape')rental.club.leave();return}if(hockey.active){hockey.key(e);return}if(menuOpen||shop.collection.input(e)||rental.shelf.input(e))return;if(shop.active){if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==="Space"||e.code.startsWith("Arrow")||e.code==="Enter")e.preventDefault();if(!e.repeat){keys[e.code]=true;shop.key(e.code)}return}if(!$("retro").hidden){if(e.code==="Escape")powerOff();return}if(!indoors&&!mode&&!miniGames.active&&e.code==='KeyR'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(!e.repeat)reset();return}if(angel>=0||frosty.busy)return;if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return;if(e.repeat&&!keys[e.code]){if(e.code==="Space")e.preventDefault();return}unlock();keys[e.code]=true;if(e.code==='Space')e.preventDefault();if(indoors){if(e.target.tagName==='BUTTON'&&e.code==='Enter')return;if(!e.repeat)homeKey(e.code);return}if(e.repeat)return;if(miniGames.active){if(e.code==='Enter')e.preventDefault();miniGames.input(e.code);return}if(mode){duelKey(e.code);return}if(e.code==='KeyF')packSnow();if(e.code==='KeyG')makeAngel();if(e.code==='KeyE')action();if(e.code==='Space')jump();if(e.code==='KeyH')started=0}

onkeyup=e=>keys[e.code]=false;onblur=()=>{clearControls();if(audio)audio.suspend()};onfocus=()=>{if(audio&&!muted&&!paused)audio.resume()}
$('act').onclick=action;let pad=$('pad');pad.onpointerdown=e=>{unlock();pad.setPointerCapture(e.pointerId);pad.onpointermove(e)};pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;moveStick(e)};pad.onlostpointercapture=()=>{joy=[0,0];$('stick').style.transform=''}
// All walkable surfaces use their model's local X,Z axes.
function walkable(kind,...args){
  solid(...args)
  const o=obstacles.at(-1)
  o.kind=kind
  if(kind==='garage'||(typeof kind==='number'&&kind>.7))o.snowTop=true
  if(kind==='car'){
    // Separate cabin and raised bonnet, so a side jump cannot snap to the trunk.
    for(const [x,w,d,h] of [[-.18,2.34,1.64,1.605],[1.22,.5,1.62,1.93]]){
      block(o.x+x*o.c,o.z-x*o.s,w,d,args[4])
      obstacles.at(-1).kind=h;obstacles.at(-1).snowTop=x<0
    }
  }
  if(kind==='sand'){
    block(o.x,o.z,.18,.18)
    // Keep the centre pole solid while leaving the sandbox open.
  }
}
function clearGarage(o,x,z){
 const rx=x-clamp(x,-1.90,1.90),rz=z-clamp(z,-2.5,2.66)
 const dist=Math.hypot(rx,rz),radius=.41
 if(!dist)return null
 if(dist>=radius)return false
 const scale=(radius+.00001-dist)/dist
 p.x+=(o.c*rx+o.s*rz)*scale
 p.z+=(o.c*rz-o.s*rx)*scale
 return true
}
function collide(){
 if(night81.active)night81.limit()
 else {storeStory.separate();frosty.pushOut()}
 for(let k=0;k<3;k++){
   let tx=p.x-evergreen.x,tz=p.z-evergreen.z,d=Math.hypot(tx,tz)
   if(d<2.34){p.x=evergreen.x+tx*2.34/(d||1);p.z=evergreen.z+(d?tz/d:1)*2.34}
   if(p.x< -17.7){p.x=Math.max(-80,p.x);p.z=clamp(p.z,-10.5,51.5)}else{
   if(rental.club.inside()||p.x>17.35&&p.z>16.95){rental.limit()}else{p.x=Math.min(p.x,yardZone.bounds.maxX)
   if(p.z<-19.38&&p.x>15.6)p.x=Math.max(16.55,p.x)
   p.z=clamp(p.z,p.x>=16.55?-22.36:yardZone.bounds.minZ,yardZone.bounds.maxZ)}
   if(p.x<4.4)p.z=Math.max(p.z,-11.08-(p.x+10)*.224)}
   for(let o of obstacles){
     if(night81.active&&night81.skip(o))continue
     let dx=p.x-o.x,dz=p.z-o.z,x=dx*o.c-dz*o.s,z=dx*o.s+dz*o.c
     // Resolve a circular body against the garage in its own coordinate frame.
     // The walkable roof keeps its original footprint and jump clearance.
     if(o.kind==='garage'&&p.y+(air?.006:.165)<topAt(o,clamp(x,-o.w,o.w),z)){
       if(clearGarage(o,x,z)!==null)continue
     }
     let margin=o.kind?.07:.30
     let w=o.w+margin-Math.abs(x),d=o.d+margin-Math.abs(z)
     if(w<=0||d<=0)continue
     if(o.kind){
       const step=air?.006:o.kind==='ice'||o.kind==='metal'?.32:.165
       if(topAt(o,x,z)<=p.y+step)continue

     }
     // Stay just outside the inclusive support footprint. Otherwise the ledge
     // check cancels the entire step, including motion parallel to the wall.
     const clearance=1e-5
     let X=w<d?Math.sign(x||1)*(w+clearance):0,Z=w<d?0:Math.sign(z||1)*(d+clearance)
     p.x+=o.c*X+o.s*Z;p.z+=o.c*Z-o.s*X
   }
 }
}
// Small substeps keep a fast jump from passing through narrow edges.
function yardStep(dt,vx,vz){

 const count=Math.ceil(dt*100),q=dt/count
 for(let i=0;i<count;i++){
   if(air&&vy<=0){
     // Outside the roof but still in the wall radius. Resolve before measuring input.
     for(const o of obstacles){
       if(o.kind!=='garage')continue
       const a=p.x-o.x,b=p.z-o.z,x=a*o.c-b*o.s,z=a*o.s+b*o.c
       if(Math.abs(x)<=o.w+.07&&Math.abs(z)<=o.d+.07)continue
       if(p.y+.006>=topAt(o,clamp(x,-o.w,o.w),z))continue
       if(clearGarage(o,x,z))collide()
     }
   }
   let old=p.clone()
   if(air){p.y+=vy*q-8.4*q*q;vy-=16.8*q}
   p.x+=vx*q;p.z+=vz*q
   if(vx||vz){
     let y=p.y
     p.y=Math.max(y,old.y)
     collide()
     if(Math.hypot(p.x-old.x,p.z-old.z)>.105){
       p.x=old.x;p.z=old.z
     }
     p.y=y
     // An internal ledge (for example the car roof) is not an outer wall.
     if(surfaceAt(p.x,p.z)>Math.max(old.y,p.y)+(air?.007:.325)){p.x=old.x;p.z=old.z}
   }
   let h=rental.club.inside()?.15:surfaceAt(p.x,p.z)
   if(air&&Math.hypot(p.x-3.9,p.z+3.9)<1.17&&p.y>.35){
     if(old.y>.35){p.x=old.x;p.z=old.z;h=surfaceAt(p.x,p.z)}
     else {p.y=.35;vy=0}
   }
   if(!air&&p.y-h>.33){liftOff=p.y;air=true;vy=0}
   if(!air||vy<=0&&p.y<=h+.001){
     if(air){if(!rental.inside()&&!rental.club.inside()){print(p.x,p.z,angle,h);crunch(1.2)}stride=0}
     p.y=h;air=false;vy=0
   }
 }
}
function yardMotion(dt,x,z,len,speed){
 if(angel>=0||frosty.busy)return false
 const ox=p.x,oz=p.z,rate=len>.05?speed/Math.max(1,len):0
 if(rate){angle=Math.atan2(x,z);if(!started)started=t}
 if(rate||air)yardStep(dt,x*rate,z*rate)
 const delta=Math.hypot(p.x-ox,p.z-oz)
 if(delta<.0005||air)return false
 if(rental.club.inside()||rental.inside())floorStep(p.x-ox,p.z-oz,rental.inside())
 stride+=delta;step+=delta*(speed>4?2.38:3.38)
 if(stride>(speed>4?1.32:.93)){if(!rental.inside()&&!rental.club.inside()){print(p.x,p.z,angle,p.y);crunch()}stride=0}
 return true
}
let offset=0,yaw=0,pitch=.407,arm=8.2,drag=null
const canvas=renderer.domElement
canvas.oncontextmenu=e=>e.preventDefault()
// Keep pointer capture as a fallback when the embedded host declines Pointer Lock.
function endLook(){
 const id=drag?.id
 drag=null;document.body.classList.remove('looking')
 if(id!=null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
 if(document.pointerLockElement===canvas)document.exitPointerLock()
}
function moveStick(e){const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,k=Math.max(r.width*.38,Math.hypot(x,z));joy=[x/k,z/k];$('stick').style.transform='translate('+joy[0]*r.width*.3+'px,'+joy[1]*r.height*.3+'px)'}
function clearControls(){
 keys={};joy=[0,0];$('stick').style.transform=''
 endLook()
}
function rotateView(dx,dy){yaw-=dx*.006;pitch=clamp(pitch+dy*.004,-.047,1.1)}
function fallbackCapture(d){
 if(drag!==d||document.pointerLockElement===canvas)return
 d.pending=false
 try{if(!canvas.hasPointerCapture(d.id))canvas.setPointerCapture(d.id)}catch{}
}
canvas.onpointerdown=e=>{
 if(indoors||miniGames.active||shop.inspect||shop.collection.active||rental.shelf.active)return;unlock()
 if(mode){if(mode==='play'&&!net?.paused)shoot(e.button===2,aim(e));return}
 if(drag||e.button!==0&&e.button!==2)return
 const d=drag={id:e.pointerId,x:e.clientX,y:e.clientY,mouse:e.pointerType==='mouse',pending:false}
 document.body.classList.add('looking')
 fallbackCapture(d)
 if(d.mouse&&canvas.requestPointerLock){
   d.pending=true
   try{canvas.requestPointerLock()?.catch(()=>fallbackCapture(d))}catch{fallbackCapture(d)}
 }
}
document.addEventListener('pointerlockerror',()=>{if(drag)fallbackCapture(drag)})
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
   if(!drag){endLook();return}
   drag.pending=false;drag.locked=true
 }else if(drag?.locked)clearControls()
})

window.addEventListener('pointermove',e=>{
 if(mode&&e.target===canvas){if(mode==='play')aim(e);return}
 const d=drag
 if(!d||d.id!==e.pointerId||document.pointerLockElement===canvas)return
 if(d.mouse&&!(e.buttons&3)){endLook();return}
 const dx=e.clientX-d.x,dy=e.clientY-d.y
 d.x=e.clientX;d.y=e.clientY

 rotateView(dx,dy)
})
document.addEventListener('mousemove',e=>{
 if(drag&&document.pointerLockElement===canvas)rotateView(e.movementX,e.movementY)
})
window.addEventListener('mouseup',e=>{if(!(e.buttons&3)&&drag)endLook()})
window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)endLook()})
function outsideWindow(e){if(miniGames.racing)return;
 if(document.pointerLockElement===canvas||e.relatedTarget||e.pointerType&&e.pointerType!=='mouse')return
 if(drag?.mouse&&(drag.pending||(e.buttons&3)))return
 clearControls()
}
document.documentElement.addEventListener('mouseleave',outsideWindow)
window.addEventListener('mouseout',outsideWindow)
window.addEventListener('pointercancel',e=>{if(!miniGames.racing||e.pointerType==='touch')clearControls()})
window.addEventListener('pagehide',clearControls)
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearControls()})
canvas.addEventListener('lostpointercapture',e=>{
 // A successful pointer lock releases the previous pointer capture.
 if(drag?.id===e.pointerId&&!drag.pending&&!drag.locked&&document.pointerLockElement!==canvas){
   if(e.buttons&3)fallbackCapture(drag);else clearControls()
 }
})
onwheel=e=>offset=clamp(offset+e.deltaY*.006,-3.5,5)
const ray=new T.Raycaster(),pivot=new V(),direction=new V(),hit=[]
for(let g of cameraBlocks)g.updateWorldMatrix(true,true)

function camera(k){
pivot.set(p.x,.91+p.y-(air?.56*Math.max(0,p.y-liftOff):0),p.z)
direction.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
let free=8.16+offset;if(pitch<0)free=Math.min(free,.65/-sin(pitch))
ray.set(pivot,direction);ray.far=free+.35;ray.near=.04;hit.length=0
ray.intersectObjects(cameraBlocks,true,hit)
if(hit.length)free=Math.max(.72,hit[0].distance-.34)
if(world.current?.id==="computerClub"&&rental.club.inside())free=Math.min(free,3.6)
arm=free<arm?free:arm+(free-arm)*k
cam.position.copy(pivot).addScaledVector(direction,arm)
cam.rotation.set(-pitch+.097*Math.min(1,arm/5),yaw,0,'YXZ')
}
camera(1)

// Apartment, with the same articulated child as in the yard.
const flat=new T.Scene(),lens=new T.PerspectiveCamera(40,1,.03,60)
world.register('apartment',{scene:flat});
flat.background=new T.Color(0x302137)
flat.add(new T.HemisphereLight(0xffecdd,0xdf997b,1.65))
function bulb(x,y,z,col,power,range){
let l=new T.PointLight(col,power,range,1.6);l.position.set(x,y,z);flat.add(l)
}
bulb(-2.9,2.63,-.9,0xffba67,10,6)
bulb(2.28,2.87,.4,0xffbd75,11,6)
bulb(-.64,1.9,-2.3,0x8bbfff,4,4)
let fill=new T.DirectionalLight(0xffebdd,1.1);fill.position.set(2,5,4);flat.add(fill)
const shell=group(0,0,0,0,flat)
parent=shell
const walnut=0x69372b,oak=0xa05a38,honey=0xe4ac60,linen=0xffe3b5,wine=0x8d2935
// Stop at the nursery floor edge (3.47 - .405/2).
for(let j=0;j<=20;j++)for(let k=-3;k<4;k++){
B(k*1.74+(j%2)*.42,-.057,j===20?3.205:j*.31-2.9,1.735,.11,j===20?.125:.305,[0xae6645,0xaa5b37,0xb7734d,0xa26140][(k+3+j*3)%4])
}
B(0,2,-3.12,12,4,.2,0xdeab7f)
for(let j=0;j<58;j++)B(j*.2-5.8,2,-3.01,.027,4,.012,0xc88f69)
B(0,.1,-2.98,12,.2,.07,walnut);B(0,3.31,-3,12,.14,.18,linen)
for(let side of [-1,1])B(side*5.5,2,.3,.15,4,7,0xc48361)
B(.94,1.75,-2.3,.15,3.5,1.5,0xd0946d)
B(.94,1.75,-1.55,.18,3.5,.1,walnut)
apartmentRug(flat,-3.64,1.88,-2.954,3.04,1.75,'wall')
apartmentRug(flat,-2.45,.019,.47,4.08,2.72,'living')
apartmentRug(flat,3.5,.013,-1.27,1.52,.86,'mat')
// Fold-out sofa, wood arms and embroidered cushions.
at(-3.64,0,-2.17,0,()=>{
B(0,.3,0,2.84,.53,1.11,0x883a36);B(0,.86,-.46,2.81,.82,.24,0xb55343)
for(let s of [-1,1]){
B(1.39*s,.52,0,.2,.8,1.17,walnut);B(1.39*s,.94,0,.22,.09,1.22,oak)
B(.67*s,.58,0,1.3,.22,1,0xcb6a50)
B(.94*s,.97,-.18,.49,.5,.2,s>0?honey:0xeaa080).rotation.z=s*.23}
})
// Snowy window and curtain folds.
B(-.23,1.99,-2.934,1.89,1.97,.08,0x52669e,glow)
for(let i=0;i<6;i++){let x=-1.02+i*.31
B(x,1.41,-2.878,.31,.79+sin(i)*.32,.02,0x34446e,glow)
for(let j=0;j<3;j++)if((i+j)%3)B(x,1.23+j*.17,-2.859,.095,.09,.012,0xffb45e,glow)}
for(let i of [-1,0,1]){B(-.23+i*.94,1.99,-2.8,.075,2.04,.11,linen);B(-.23,1.99+i*.98,-2.8,1.94,.064,.105,linen)}
B(-.23,.97,-2.69,2.12,.085,.51,linen)
for(let j=0;j<11;j++)B(-.95+j*.14,.52,-2.8,.102,.71,.24,linen)
for(let s of [-1,1])for(let j=0;j<4;j++)B(-.23+s*(1.01-.087*j),2.125,-2.57+.04*(j%2),.097,1.91,.13,j%2?0x39817d:0x549590)
C(.3,1.17,-2.59,.16,.31,.16,0x97432e)
for(let j=-2;j<=2;j++)I(.3+j*.08,1.49,-2.56,.076,.25,.076,0x3d8350).rotation.z=-j*.49
 at(-.395,1.193,-2.58,0,g=>{g.scale.setScalar(.73)
 B(0,0,0,1.05,.49,.31,0x343446)
 for(let s of [-1,1]){
 C(s*.33,0,.164,.154,.035,.154,ink).rotation.x=pi/2
 for(let j=-3;j<=3;j++)B(s*.33,j*.034,.187,.24-.008*j*j,.012,.01,steel)
 B(s*.36,.32,0,.04,.17,.04,ink)
 }
 B(0,.41,0,.75,.044,.065,ink)
 B(0,.1,.16,.30,.083,.026,0xffa132,glow)
 B(0,-.072,.16,.29,.18,.028,steel);B(0,-.07,.18,.21,.084,.02,ink)
 for(let j=-2;j<=2;j++)B(j*.064,.26,.07,.052,.047,.09,j===-2?red:linen)
 rod(.44,.24,0,.79,.98,0,.012,steel)
 })
// CRT television, cassette deck, records and cabinet.
const loungeTV={x:-4.96,z:.47,yaw:pi/2,width:1.54,depth:.79}
const tvPose=[loungeTV.x,0,loungeTV.z,loungeTV.yaw]
at(...tvPose,()=>{
B(0,.42,0,loungeTV.width,.78,loungeTV.depth,walnut)
for(let s of [-1,1]){B(s*.366,.43,.41,.692,.62,.035,oak);D(s*.1,.52,.458,.04,.041,.038,honey)}
// Deep charcoal cabinet with a stepped back, side vents and front speakers.
B(0,1.27,-.12,1.05,.80,.52,0x292a33)
B(0,1.27,.148,1.30,.924,.45,0x41434c)
B(0,1.29,.379,1.024,.797,.044,0x151722)
for(const side of [-1,1]){
 for(let j=0;j<14;j++)B(side*.575,1.065+j*.035,.377,.087,.012,.011,0x21232b)
 for(let j=0;j<8;j++)B(side*.651,1.49,-.033+j*.032,.009,.156,.012,0x20242d)
}
B(0,.85,.378,.24,.019,.009,steel)
for(let i=0;i<5;i++)B(.328+i*.046,.852,.382,.031,.022,.016,0x838388)
D(.574,.853,.384,.012,.013,.008,red,glow)
})
// Wardrobe and front door.
at(2.02,0,-2.4,0,()=>{
B(0,1.39,0,1.8,2.78,1.13,walnut);B(0,2.8,0,1.91,.11,1.22,oak)
for(let s of [-1,1]){
B(s*.428,1.25,.59,.83,2.19,.07,oak);B(s*.428,1.25,.635,.72,2.03,.04,s===1?0x87a1a5:0x874729)
B(s*.428,2.49,.59,.83,.398,.08,oak);B(.092*s,1.25,.701,.044,.35,.05,honey)
}
B(-.11,3,0,1.2,.31,.61,0x5e3333)
for(let s of [-1,1])B(-.11+s*.34,3,.01,.065,.33,.625,honey)
})
at(3.76,0,-2.95,0,()=>{
B(0,1.32,.05,1.55,2.7,.17,walnut);B(0,1.28,.167,1.32,2.54,.1,0x844031)
for(let j=0;j<6;j++)for(let k=-1;k<2;k++)D(k*.415,2.29-j*.41,.223,.025,.025,.02,honey)
D(0,1.63,.232,.063,.063,.028,ink);B(-.48,1.04,.268,.19,.05,.088,honey)
B(0,2.82,.15,.55,.16,.2,linen,glow)
})
B(4.95,.33,-2.5,.79,.13,.75,oak)
for(let s of [-1,1]){B(4.95+s*.315,.19,-2.5,.081,.38,.69,walnut);B(4.95+s*.17,.51,-2.5,.24,.25,.45,ink)}
B(4.95,2,-2.87,.83,.16,.15,walnut)
for(let i=0;i<3;i++)D(4.68+i*.255,2,-2.77,.05,.05,.05,honey)
D(4.86,1.56,-2.63,.24,.51,.16,0x31645a)

for(let i=0;i<19;i++){
let x=-5+i*.56,y=3.21-.23*Math.abs(sin(i*pi/6))
D(x,y,-2.56,.048,.067,.052,[0xff4e44,0xffcf58,0x42e6b7,0x45abff][i%4],glow)
if(i)rod(x-.56,3.21-.23*Math.abs(sin((i-1)*pi/6)),-2.56,x,y,-2.56,.012,ink)
}
// Kitchen and nursery are on the near side of the corridor.
let roomSolids=[]
function divider(x,z,w,d,h=.98){
B(x,h/2,z,w,h,d,0xd58b62);B(x,h,z,w+.02,.065,d+.02,walnut)
roomSolids.push([x,z,w,d])
}
for(let s of [-1,1]){
divider(s*4.28,2.42,2.42,.15)
divider(s*1.05,2.42,1.96,.15)
divider(s*5.46,5.28,.14,5.78)
divider(s*2.76,8.12,5.42,.13,.39)
for(let z=0;z<12;z++)B(2.72*s,-.052,3.47+.408*z,5.44,.10,.405,s<0?(z%2?0xc78058:0xba704b):0xf5ce9a)
}
divider(0,5.28,.15,5.85)
for(let i=0;i<9;i++)for(let j=0;j<9;j++)B(.34+i*.6,.004,2.81+j*.6,.588,.012,.588,(i+j)%2?0xf3c983:0xc98b63)
apartmentRug(flat,-2.55,.02,5.6,3.15,3.16,'nursery')
// Bed, folded blanket, ball and school bag.
B(-4.56,.31,5.7,1.3,.54,3.16,walnut);B(-4.56,.68,5.7,1.28,.25,3.11,linen)
B(-4.56,.85,6.18,1.29,.18,2.17,0x38848c)
for(let j=0;j<6;j++)B(-4.56,.953,5.35+.31*j,1.29,.02,.042,honey)
D(-4.55,.91,4.61,.61,.21,.38,linen);D(-3.32,.23,6.85,.24,.24,.24,red)
B(-.68,.35,6.97,.64,.69,.38,0x35527c);B(-.68,.29,7.17,.51,.39,.11,0x4777af)
B(-.68,.46,7.24,.11,.09,.025,honey)
roomSolids.push([-4.56,5.7,1.3,3.2],[-.68,6.97,.68,.45])
// Console and CRT.
const pad84=group(-.8,.05,4.19,0,flat)
const wire85=makePad85(pad84),crt85=createCrt85()
wire85()
at(-1.16,0,3.04,0,()=>{
B(0,.34,0,1.86,.68,.93,walnut)
B(0,.36,.48,1.73,.47,.04,ink)
for(let i=0;i<9;i++)B(-.73+i*.115,.33,.53,.09,.36,.14,[blue,wine,honey][i%3])
B(-.24,.695,-.085,1.07,.03,.66,0x171723)
B(-.24,1.24,-.085,1.16,1.06,.73,0x282635)
B(-.24,1.26,.292,1.01,.79,.055,0x111d36)
B(.66,.77,.15,.5,.18,.47,ink)
B(.66,.956,.08,.33,.192,.066,0x161525);B(.66,.965,.118,.25,.105,.01,0xed8145)
D(.81,.867,.3,.021,.014,.021,red,glow)
B(.61,.76,.412,.097,.06,.065,0x121218)
})
roomSolids.push([-1.16,3.04,1.9,1.15])
bulb(-2,2.9,5,0xffc87d,13,6);bulb(2.7,2.8,5,0xffe2a3,11,6)
// Refrigerator, stove and enamel kettle.
B(4.69,1.15,3.14,1.2,2.3,1.12,linen)
for(let j of [.86,1.98]){B(4.69,j,3.73,1.17,j<1?1.63:.52,.08,0xffefd0);B(4.27,j,3.81,.063,.32,.089,steel)}
for(let j=0;j<6;j++)B(4.53+j%3*.26,1.23+.23*(j%2),3.795,.14,.14,.04,[wine,blue,honey][j%3]).rotation.z=.21*j
B(1.08,.57,3.18,1.63,1.12,1.1,linen);B(1.07,.51,3.743,1.35,.64,.045,ink)
for(let x of [.69,1.48])for(let z of [2.92,3.43])C(x,1.158,z,.218,.044,.218,ink)
D(.69,1.34,3.43,.242,.23,.242,red);C(.69,1.553,3.43,.14,.06,.14,ink)
rod(.69,1.34,3.43,1.04,1.49,3.43,.068,red)
for(let j=0;j<3;j++)rod(.48+.14*j,1.46,3.43,.48+.14*(j+1),1.46+sin((j+1)*pi/4)*.29,3.43,.023,ink)
roomSolids.push([4.69,3.14,1.25,1.26],[1.08,3.18,1.65,1.19])
for(let x of [2.17,3.82])for(let z of [5.66,6.64])B(x,.47,z,.11,.95,.11,walnut)
B(3,.984,6.15,2.02,.11,1.32,linen)
for(let i=0;i<9;i++)B(2.106+.22*i,1.045,6.15,.078,.012,1.31,0xca5a4f)
for(let j=0;j<6;j++)B(3,1.054,5.598+.22*j,2,.009,.064,0xca5a4f)
D(3,1.114,6.15,.449,.116,.36,linen)
for(let i=0;i<7;i++)D(3+.25*sin(i*2.15),1.238+.075*(i%2),6.15+.19*cos(i*2.15),.131,.115,.13,0xff8019)
C(3.72,1.228,6.03,.098,.32,.098,0x8fbbc4)
roomSolids.push([3,6.15,2.01,1.33])
// Front of the set faces the hallway. Keep the cabinet and tree clear of the sofa.
roomSolids.push([loungeTV.x,loungeTV.z,loungeTV.depth,loungeTV.width],[-3.64,-2.17,3,1.22],[-1.56,-2.05,.91,.91])
at(-1.56,0,-2.05,0,()=>{
 C(0,.14,0,.21,.28,.21,0x953a2e)
 C(0,.35,0,.055,.31,.055,walnut)
 for(let i=0;i<5;i++){
  const y=.36+i*.31,r=.47-.071*i
  obj(cone,0,y+.31,0,r,.63,r,[0x164339,0x1e5847,0x21614a,0x286553,0x32785c][i]).rotation.y=i*.35
  for(let j=0;j<8;j++){
   const a=j*pi/4+i*1.7
   D(r*.91*cos(a),y+.056,r*.91*sin(a),.044,.051,.044,[0xe44b37,0xffd572,0x70c8dc,0xffac46][(j+i)%4],j%2?glow:lit)
  }
 }
 for(let i=0;i<5;i++){
  let a=i*2*pi/5
  obj(cone,.061*sin(a),2.27+.061*cos(a),0,.044,.15,.04,0xffc759,glow).rotation.z=-a
 }
})
const tvDisplay=group(...tvPose,flat)
const crtGlass=new T.PlaneGeometry(.96,.72,24,18)
const crtPoints=crtGlass.attributes.position
for(let i=0;i<crtPoints.count;i++){
 const u=crtPoints.getX(i)/.48,v=crtPoints.getY(i)/.36
 crtPoints.setXYZ(i,.48*u*(1-.05*v**8),.36*v*(1-.065*u**8),.407+.067*(1-.5*u*u-.5*v*v))
}
crtGlass.computeVertexNormals()
const crtCanvas=document.createElement('canvas')
crtCanvas.width=320;crtCanvas.height=240
const crtMap=new T.CanvasTexture(crtCanvas);crtMap.colorSpace=T.SRGBColorSpace
const crtSurface=new T.Mesh(crtGlass,new T.MeshBasicMaterial({map:crtMap}))
resources.keep(crtGlass,crtMap,crtSurface.material)
crtSurface.position.y=1.29;tvDisplay.add(crtSurface)
function paintCRT(){
 const ctx=crtCanvas.getContext('2d')
 ctx.fillStyle='#15182a';ctx.fillRect(0,0,320,240)
 const reflection=ctx.createRadialGradient(78,16,0,86,20,215)
 reflection.addColorStop(0,'rgba(179,209,239,.31)');reflection.addColorStop(1,'rgba(102,136,180,0)')
 ctx.fillStyle=reflection;ctx.fillRect(0,0,320,240);crtMap.needsUpdate=true
}
paintCRT()
bake(shell);parent=scene
for(let [x,z,w,d] of [[-3.5,-2.07,4,2.35],[-1.56,-2.05,1.25,1.2],[loungeTV.x,loungeTV.z,1.4,2.12],[2,-2.11,2.7,2],[4.94,-2.4,1.3,1.7]])shade(flat,w,d,x,z)
let indoors=!invitation,dressing=false,ready=!!invitation
const labels=[['С помпоном','Ушанка','Полосатая'],['Пуховик','Пальто','Лыжная'],['Ботинки','Валенки','Белые']]
const needs=[0,1,2],badges=['Снежки','Санки','Хоккей']
function allowed(i,j){return j<2||state(needs[i])>0}
let outfit=[0,0,0]
try{let saved=save.json('wear');outfit=outfit.map((_,i)=>[0,1,2].includes(saved?.[i])&&allowed(i,saved[i])?saved[i]:0)}catch{}
let draft=outfit.slice(),origin=new V(2.14,0,-.21),homeAngle=.04
function changeModel(look,where,loc,angle){
let pos=loc.clone()
hero.root.removeFromParent()
resources.disposeTree(hero.root)
parent=where
hero=person(pos.x,pos.z,angle,look?[0xf12218,0x1c8275,0x2b64c2][look[1]]:0xe9b257,look?[0x18234b,0x553b36,0xe54236][look[0]]:0xb04027,1,look?'ward':'home',look,false)
p=hero.root.position
}
function renderChoices(){
$('clothes').replaceChildren()
labels.forEach((row,i)=>{
let section=document.createElement('section')
const heading=document.createElement('h3')
heading.textContent=['Головные уборы','Верхняя одежда','Обувь'][i]
section.append(heading)
row.forEach((name,j)=>{
let b=document.createElement('button');b.disabled=!allowed(i,j);b.textContent=(b.disabled?'🔒 ':'')+name;b.setAttribute('aria-pressed',draft[i]===j)
b.onclick=()=>{draft[i]=j;changeModel(draft,flat,new V(1.98,0,-.14),0);renderChoices();crunch(.25)}
section.append(b)
})
$('clothes').append(section)
})
let locked=badges.filter((v,i)=>!allowed(i,2));$('unlockInfo').textContent=locked.length?'Новые вещи за награды · «'+locked.join('», «')+'».':'Все вещи открыты!'
}
function closet(){if(walkStory.runningIntro)return;
unlock();keys={};joy=[0,0];dressing=true;draft=outfit.slice();origin.copy(p)
document.body.classList.add('dressing')
changeModel(draft,flat,new V(1.98,0,-.14),0);renderChoices()
}
function putOn(){
outfit=draft.slice();ready=true
try{save.set('wear',JSON.stringify(outfit))}catch{}
closeWardrobe()
}
function closeWardrobe(){
dressing=false;document.body.classList.remove('dressing');keys={}
changeModel(ready?outfit:null,flat,origin,0);homeAngle=0
}
// Optional timing overlay. The first following animation frame is a browser
// scheduling boundary, not a measurement of physical display latency.
const timingEnabled=new URLSearchParams(location.search).has('timing')
let transition=null
function beginTransition(){
 if(timingEnabled&&!transition)transition={start:performance.now()}
}
function finishTransition(){
 if(!transition)return
 const sample=transition
 transition=null
 const submitted=performance.now()
 requestAnimationFrame(()=>{
   const next=performance.now()
   let box=$('motionTime')
   if(!box){
     box=document.createElement('output');box.id='motionTime'
     box.style.cssText='position:fixed;left:50%;bottom:19%;transform:translateX(-50%);background:#192338ee;color:#fff3ce;padding:10px 16px;border-radius:14px;font:600 14px system-ui;pointer-events:none;z-index:20;text-align:center'
     document.body.append(box)
   }
   box.textContent='Выход во двор · до отрисовки '+Math.round(submitted-sample.start)+' мс · до следующего кадра '+Math.round(next-sample.start)+' мс'
   clearTimeout(box.timer);box.timer=setTimeout(()=>box.remove(),12000)
 })
}
function outdoors(restoring=false){if(walkStory.runningIntro)return;
if(restoring!==true&&!walkStory.permit())return
if(ready&&restoring!==true)beginTransition()
unlock()
if(!ready){closet();return}
rental.homeOff();shop.station.toYard();indoors=false;world.enter('courtyard');document.body.classList.remove('indoor')
changeModel(outfit,scene,new V(-9.47,0,-8.36),0)
air=false;vy=0;keys={};joy=[0,0];angle=0;yaw=pi+.23;pitch=.42;offset=0;arm=1.45;until=0;started=0;camera(1);crunch();if(restoring!==true)walkStory.outside()
}
function comeHome(fromMenu=false){const walkingIn=!indoors&&fromMenu!==true;packing=0;flightBall=null;powderBall.visible=false;$('pack').textContent="F · Слепить";
endLook();indoors=true;if(!menuOpen)resumeRadio();world.enter('apartment');ready=walkingIn;keys={};joy=[0,0];until=0
document.body.classList.add('indoor')
if(speaker)speaker.stop()
if(audio)for(let b of [radio,garage]){b.gain.cancelScheduledValues(audio.currentTime);b.gain.value=0}
changeModel(ready?outfit:null,flat,new V(2.45,0,-.21),0);homeAngle=0;if(walkingIn){walkStory.checkpoint(true);walkStory.home()}
}
$('change').onclick=closet;$('street').onclick=outdoors;$('wear').onclick=putOn;$('leaveFlat').onclick=()=>{beginTransition();putOn();outdoors()}
let cart=null,playerFrame=null,opening=0
function eject(){
opening++;playerFrame?.remove();playerFrame=null
$('insert').hidden=false;$('eject').hidden=true;$('again').hidden=!cart
$('cartMsg').textContent=cart?.name||'Выбери свой картридж Mega Drive / Genesis'
$('crtStatus').textContent='Локальная приставка'
}
function powerOff(){if(indoors)resumeRadio()
eject();$('retro').hidden=true;keys={};window.focus()
if(audio&&!muted)audio.resume()
}
function boot(){rental.homeOff();shop.station.off()
eject();keys={};joy=[0,0]
$('retro').hidden=false;if(!cart)return;$('insert').hidden=true;$('eject').hidden=false
$('crtStatus').textContent='Включаем приставку…'
if(audio)audio.suspend()
const f=playerFrame=document.createElement('iframe')
f.title='Mega Drive';f.allow='autoplay; gamepad; fullscreen'
f.onload=()=>{if(f===playerFrame){f.contentWindow.postMessage(cart,location.origin);f.focus()}}
f.src='play.html';$('tube').append(f)
}
addEventListener('message',e=>{
if(e.origin!==location.origin||!playerFrame||e.source!==playerFrame.contentWindow)return
if(e.data==='pauseGame'){pauseUI.open();return}
if(e.data==='error'){eject();$('cartMsg').textContent='Не удалось загрузить эмулятор. Проверь подключение.';return}if(e.data==='off')powerOff()
if(e.data==='playing'){$('crtStatus').textContent='Enter · Start   /   Стрелки   /   S X Z · A B C';playerFrame.focus()}
})
$('crt').onclick=boot;$('again').onclick=boot;$('power').onclick=powerOff;$('eject').onclick=eject
$('load').onclick=()=>$('cartFile').click()
$('cartFile').onchange=async e=>{
let f=e.target.files[0];if(!f)return
e.target.value=''
let v=opening
if(f.size>16777728){$('cartMsg').textContent='Картридж больше 16 МБ';return}
let a=new Uint8Array(await f.arrayBuffer());if(v!==opening)return
if(a.length%16384===512){
let b=new Uint8Array(a.length-512)
for(let j=0;j<b.length;j+=16384)for(let k=0;k<8192;k++){b[j+2*k]=a[j+8704+k];b[j+2*k+1]=a[j+512+k]}
f=new File([b],f.name.replace(/\.smd$/i,'.bin'));a=b
}
if(String.fromCharCode(...a.slice(256,260))!=='SEGA'){$('cartMsg').textContent='Нужен картридж Mega Drive без ZIP';return}
cart=f;boot()
}
let homeMsg='',msgEnds=0,radioEnabled=true
function tell(s){homeMsg=s;msgEnds=t+2.1}
function resumeRadio(){
 if(radioEnabled&&!rental.homeTV)shop.station.play()
 else shop.station.off()
}
function toggleRadio(){
 radioEnabled=!shop.station.enabled
 if(radioEnabled){rental.homeOff();resumeRadio()}
 else shop.station.off()
}
function television(){
 if(rental.homeTV){rental.homeOff();return}
 radioEnabled=false;shop.station.off();rental.homeOn()
}
const vhsButton=document.createElement('button')
vhsButton.hidden=true;vhsButton.textContent='Вставить кассету VHS'
vhsButton.onclick=()=>{rental.homeOff();homeTape.insert()}
$('interact').after(vhsButton)
function closestHome(){
let list=[[-1.16,3.44,'Включить приставку',boot],[3.76,-2.1,ready?'Выйти во двор':'Собраться на улицу',outdoors],[2,-1.44,'Собраться на улицу',closet],[loungeTV.x+.62,loungeTV.z,rental.homeTV?'Выключить телевизор':'Включить телевизор',television],[-.395,-1.58,shop.station.enabled?'Выключить радио':'Включить радио',toggleRadio],[3,6.1,'Взять мандарин',()=>{tell('Кожуру на батарею. Теперь пахнет праздником!');crunch(.43)}],[1,3.6,'Поставить чайник',()=>{tell('Закипел!');if(audio)tone(650,1450,1.4,.08)}],[4.69,3.72,'Заглянуть в холодильник',()=>tell('Холодец и записка «До вечера не трогать!»')]]
if(!walkStory.has('cash'))list.push([4.87,-1.72,'Взять деньги на горошек',walkStory.take])
return list.map(a=>[...a,Math.hypot(p.x-a[0],p.z-a[1])]).filter(a=>a[4]<1.91).sort((a,b)=>a[4]-b[4])[0]
}
function doHome(){if(walkStory.runningIntro)return;unlock();let a=closestHome();if(a)a[3]();else tell('Подойди к предмету поближе')}
$('interact').onclick=doHome
function houseStep(x,z,d,dt){
if(d>.04){
for(let axis of ['x','z']){
let prev=p[axis];p[axis]+=dt*3.17*(axis==='x'?x:z)/Math.max(1,d)
p.x=clamp(p.x,-4.98,4.96);p.z=clamp(p.z,p.x>3.18&&p.x<4.39?-2.19:-1.08,7.64)
if(roomSolids.some(([a,b,w,h])=>Math.abs(p.x-a)<w/2+.227&&Math.abs(p.z-b)<h/2+.227))p[axis]=prev
}
homeAngle=Math.atan2(x,z);step+=dt*9}
}
function houseView(aspect){
let front=clamp((p.z-.32)/2.64,0,1)
let center=p.x*clamp(1.19-aspect*.37,.25,1)
let depth=p.z*.83+.13
lens.position.set(center,4.02+front*2.82,depth+6.33-front*1.46)
lens.lookAt(center,.69,depth-.2)
let a=walkStory.runningIntro?null:closestHome()
$('where').lastChild.nodeValue=p.z>2.4?(p.x<0?'Детская':'Кухня'):p.z>.9?'Коридор':p.x<.9?'Гостиная':'Прихожая'
shop.syncWallet();$('indoorsHint').textContent=t<msgEnds?homeMsg:a?'E · '+a[2]:''
$('interact').hidden=!a
vhsButton.hidden=a?.[3]!==television||!homeTape.owns()
$('doors').classList.toggle('hasAction',!!a)
$('indoorsHint').hidden=t>=msgEnds
if(a)$('interact').textContent=(document.body.classList.contains('touchUI')?'':'E   ·   ')+a[2];$('where').firstElementChild.textContent=$('time').textContent
$('street').hidden=true;$('change').hidden=true;$('crt').hidden=true

}
function homeKey(k){
if(dressing){if(k==='Escape')closeWardrobe();else if(k==='KeyE'||k==='Enter')putOn();return}
if(k==='KeyE')doHome()
}
function roomFrame(dt){
shop.station.update()
let aspect=innerWidth/innerHeight
lens.aspect=aspect;lens.updateProjectionMatrix()
if(dressing){
let shift=aspect<.8?0:.52*aspect
lens.position.set(1.98+shift,1.36,aspect<.8?3.9:2.9)
lens.lookAt(1.98+shift,aspect<.8?.06:.85,-.14)
hero.root.rotation.y=.46*sin(t*1.9)
}else{
let x=+(!!(keys.KeyD||keys.ArrowRight))-+(!!(keys.KeyA||keys.ArrowLeft))+joy[0],z=+(!!(keys.KeyS||keys.ArrowDown))-+(!!(keys.KeyW||keys.ArrowUp))+joy[1],d=Math.hypot(x,z)
const px=p.x,pz=p.z;if(walkStory.runningIntro){d=walkStory.moveIntro(dt)?1:0}else houseStep(x,z,d,dt);floorStep(p.x-px,p.z-pz,false)
hero.root.rotation.y+=Math.atan2(sin(homeAngle-hero.root.rotation.y),cos(homeAngle-hero.root.rotation.y))*Math.min(1,dt*17)
for(let i=0;i<2;i++){hero.legs[i].rotation.x=d>.04?.51*sin(step+i*pi):0;hero.arms[i].rotation.x=-hero.legs[i].rotation.x}
houseView(aspect)
}
hero.body.position.y=.009*sin(t*3)
walkStory.poseIntro()
renderer.render(flat,lens);startup.rendered()
}

let packing=0,swipe=-1,flightBall=null,angel=-1,angelPose,stamps=[]
const powderBall=new T.Mesh(orb,new T.MeshLambertMaterial({color:0xfcffff}))
powderBall.scale.setScalar(.125);scene.add(powderBall);powderBall.visible=false
const splats=[]
function funHint(s){message=s;until=t+1.6}
function snowReady(){if(night81.active)return false;
 if(rental.inside()||rental.club.inside())return false
 return !indoors&&!mode&&!miniGames.active&&!hockey.active&&!frosty.busy&&!air&&ride<0&&angel<0&&!flightBall&&(!school.active||school.snow())
}
function angelSpace(){
 if(p.x>26||p.z>31)return false
 return p.y<=.01&&(!school.active||school.snow(1.12))&&!(frosty.standing&&Math.hypot(p.x+11,p.z-5)<1.72)&&!obstacles.some(o=>{
  const x=p.x-o.x,z=p.z-o.z
  return Math.abs(x*o.c-z*o.s)<o.w+1.08&&Math.abs(z*o.c+x*o.s)<o.d+1.08
 })
}
function snowButtons(){
 const ready=snowReady()
 $('pack').hidden=!ready||packing===1
 $('wings').hidden=!ready||!!packing||!angelSpace()
}
function packSnow(){if(!snowReady())return;
unlock()
if(indoors||mode||miniGames.active||air||ride>=0||angel>=0||flightBall)return
if(packing===0){packing=1;swipe=t;crunch(.65);return}
if(packing===1)return
let a=yaw+pi;angle=a;hero.root.rotation.y=a
flightBall={x:p.x,y:p.y+1.17,z:p.z,age:0,dx:sin(a)*9,dz:cos(a)*9,dy:clamp(5-6*pitch,1,6)}
packing=0;swipe=t;$('pack').textContent='F · Слепить'
}
function makeAngel(){if(!snowReady())return;
unlock()
if(mode||indoors||miniGames.active||air||ride>=0||packing||flightBall||angel>=0)return
if(!angelSpace()){funHint('Найди побольше свободного снега');return}
angel=t;keys={};angle=yaw;hero.root.rotation.y=angle;crunch()
angelPose={x:p.x,z:p.z,c:cos(angle),s:sin(angle),press:0,swing:0}
}
// Refine only occupied snow cells. The duel keeps the original uncut grid.
const snowRelief=(()=>{
 // Extend only the walkable snow. Keep the arena's original geometry intact.
 const extra=[new T.PlaneGeometry(45,70,112,175).rotateX(-pi/2).translate(-60.5,0,21).toNonIndexed(),
              new T.PlaneGeometry(10,18,25,45).rotateX(-pi/2).translate(-33,0,47).toNonIndexed()]
 const expanded=new T.BufferGeometry()
 for(const key of ['position','color','normal']){
  const a=grid.attributes[key],data=new Float32Array(a.array.length+extra.reduce((n,g)=>n+g.attributes.position.array.length,0))
  data.set(a.array);let offset=a.array.length
  for(const g of extra){
   if(key==='color'){
    const baseColor=new T.Color(snow)
    for(let j=0;j<g.attributes.position.count;j+=3){
     const light=.985+.041*sin(j*7.31)
     for(let k=0;k<3;k++){data[offset++]=baseColor.r*light;data[offset++]=baseColor.g*light;data[offset++]=baseColor.b*light}
    }
   }else{const v=g.attributes[key].array;data.set(v,offset);if(key==="position")for(let j=0;j<v.length;j+=3)data[offset+j+1]=.011*sin(v[j]*13+v[j+2]*47)+.009*cos(v[j]*61-v[j+2]*11);offset+=v.length}
  }
  expanded.setAttribute(key,new T.BufferAttribute(data,3))
 }
 const pos=expanded.attributes.position,cols=expanded.attributes.color.array
 for(let i=0;i<pos.count;i+=3){const m=trackShade(pos.getX(i),pos.getZ(i));const x=pos.getX(i),z=pos.getZ(i)
 const packed=m<.99||cols[i*3+2]<.9
 const factor=m<1&&cols[i*3+2]>.934?m:1
 const wind=Math.sin(x*2.8+z*.83+Math.sin(z*2.1))
 const fleck=Math.sin(x*143.2+z*57.3)
 const light=packed?.985+.012*wind:1+.034*wind+.019*fleck
 for(let j=0;j<9;j+=3){
   const k=i*3+j
   cols[k]*=factor*light*(packed?.935:1)
   cols[k+1]*=factor*light*(packed?.972:1)
   cols[k+2]*=factor*light
 }}
 const surface=new T.BufferGeometry(), kept=new T.BufferAttribute(new Uint32Array(pos.count),1)
 for(const [key,a] of Object.entries(expanded.attributes))surface.setAttribute(key,a)
 surface.setIndex(kept);kept.array.forEach((_,i)=>kept.array[i]=i)
 ground.geometry=surface
 const patch=new T.Mesh(new T.BufferGeometry(),lit)
 patch.receiveShadow=true;patch.visible=false;scene.add(patch)
 const grit=pathSnow.geometry.attributes.position,original=grit.array.slice()
 let base,colors,active
 function depth(mark,x,z){
   let dx=x-mark.x,dz=z-mark.z
   if(dx*dx+dz*dz>1.15)return 0
   let u=Math.abs(dx*mark.c-dz*mark.s),v=dx*mark.s+dz*mark.c
   // Project the head, coat and swept limb capsules into body-local space.
   function sweep(x,z,start,end,length,radius){
     let a=clamp(Math.atan2(x,z),start,end)
     let l=clamp(x*sin(a)+z*cos(a),0,length)
     return radius-Math.hypot(x-l*sin(a),z-l*cos(a))
   }
   let edge=Math.max(.276-Math.hypot(u,(v+.508)*.88),
      .312-Math.hypot(u,(v+.005)*.77),
      sweep(u-.276,v+.121,.60,.60+1.52*mark.swing,.418,.124),
      sweep(u-.142,v-.296,.065,.065+.56*mark.swing,.406,.126))
   return mark.press*(.077*T.MathUtils.smoothstep(edge,-.038,.075)+.025*T.MathUtils.smoothstep(edge,.04,.26))
 }
 function previous(x,z){
   let d=0
   for(const m of stamps)if(m!==angelPose)d=Math.max(d,depth(m,x,z))
   return d
 }
 function prepare(){
   let verts=[],rgb=[],indices=[],count=0
   const n=8
   for(let i=0;i<pos.count;i+=3){
     let x=pos.getX(i),z=pos.getZ(i)
     if(!stamps.some(m=>(m.x-x)**2+(m.z-z)**2<1.55**2)){
       kept.array[count++]=i;kept.array[count++]=i+1;kept.array[count++]=i+2
       continue
     }
     let start=verts.length/3
     for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
       for(let c=0;c<3;c++){
         let a=i*3+c,b=pos.array
         verts.push(((n-j-k)*b[a]+j*b[a+3]+k*b[a+6])/n)
         rgb.push(cols[a])
       }
       if(j+k<n){
         let h=start+k+j*(n+1)-j*(j-1)/2,next=h+n+1-j
         indices.push(h,next,h+1)
         if(j+k<n-1)indices.push(h+1,next,next+1)
       }
     }
   }
   surface.setDrawRange(0,count);kept.needsUpdate=true
   patch.geometry.dispose()
   let g=patch.geometry=new T.BufferGeometry()
   g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   base=verts;colors=rgb;active=[]
   for(let i=0;i<verts.length;i+=3){
     let x=verts[i],z=verts[i+2]
     if((angelPose.x-x)**2+(angelPose.z-z)**2<1.16)active.push([i,previous(x,z)])
     else lower(i,previous(x,z))
   }
   grit.array.set(original)
   patch.visible=true
 }
 function lower(i,d){
   let a=patch.geometry.attributes
   a.position.array[i+1]=base[i+1]-d
   for(let j=i;j<i+3;j++)a.color.array[j]=colors[j]*(1-1.45*d)
 }
 function update(press,swing){
   let m=angelPose
   if(press<=0||m.press>=press&&m.swing>=swing)return
   if(!m.press){stamps.push(m);if(stamps.length>8)stamps.shift();prepare()}
   m.press=Math.max(press,m.press);m.swing=Math.max(m.swing,swing)
   for(const [i,d] of active)lower(i,Math.max(d,depth(m,base[i],base[i+2])))
   let g=patch.geometry
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true
   g.computeVertexNormals()
   // Bury the old path flecks and footprints where the snow was compressed.
   if(m.swing===1){
     const size=ico.attributes.position.count
     for(let i=0;i<grit.count;i+=size){
       let x=grit.getX(i),z=grit.getZ(i)
       if(stamps.some(s=>(s.x-x)**2+(s.z-z)**2<1.3)){
         for(let j=i;j<i+size;j++){
           x=grit.getX(j);z=grit.getZ(j)
           if(Math.max(previous(x,z),depth(m,x,z))>0){
             for(let k=i;k<i+size;k++)grit.setY(k,-.16)
             break
           }
         }
       }
     }
     grit.needsUpdate=true
     for(let i=0;i<tracks.count;i++){
       tracks.getMatrixAt(i,dummy.matrix)
       let e=dummy.matrix.elements
       if(depth(m,e[12],e[14])>0){e[13]=-.16;tracks.setMatrixAt(i,dummy.matrix)}
     }
     tracks.instanceMatrix.needsUpdate=true
   }
 }
 function clear(){
  stamps.length=0;patch.visible=false;surface.setDrawRange(0,pos.count)
  for(let i=0;i<pos.count;i++)kept.array[i]=i
  kept.needsUpdate=true;grit.array.set(original);grit.needsUpdate=true
 }
 return {update,clear}
})()
function angelFrame(){
 let u=clamp((t-angel)/2.85,0,1),lean=T.MathUtils.smoothstep(Math.min(u,1-u)*6,0,1)
 let phase=clamp((u-1/6)*1.5,0,1),swing=(1-cos(phase*6*pi))/2
 let b=hero.body
 b.rotation.x=-lean*pi/2
 b.position.set(0,lean*.185,lean*.79)
 for(let j=0;j<2;j++){
   let s=2*j-1
   hero.arms[j].rotation.z=s*(.21+lean*(.39+1.52*swing))
   hero.legs[j].rotation.z=s*lean*(.065+.56*swing)
 }
 snowRelief.update(T.MathUtils.smoothstep(u,.128,1/6),phase>=1/6?1:swing)
 if(u===1){angel=-1;funHint('Снежный ангел!');crunch()}
}
$('pack').onclick=packSnow;$('wings').onclick=makeAngel
function snowFrame(dt){
if(angel>=0){angelFrame();return}
let reach=0
if(packing===1){
 const u=clamp((t-swipe)/.61,0,1)
 reach=u===1?0:sin(pi*u)**2
 if(!air&&!seatedNow){
   // Rotate about the hip. Inverse rotation at each hip keeps both soles planted.
   const tilt=1.27*reach,hip=.494
   hero.body.position.set(0,hip*(1-cos(tilt))+.005,-hip*sin(tilt))
   hero.body.rotation.x=tilt
   for(const leg of hero.legs)leg.rotation.x=-tilt
   hero.arms[0].rotation.x=-tilt-.25*reach
   hero.arms[1].rotation.x=-tilt-.12*reach
 }
if(u===1){packing=2;$('pack').textContent='F · Бросить';funHint(document.body.classList.contains('touchUI')?'Поверни камеру и нажми «Бросить»':'Поверни камеру и нажми F')}}
if(packing){
if(!reach)hero.arms[1].rotation.x=-1.56
else if(t-swipe>.305)hero.arms[1].rotation.x+=(-1.56-hero.arms[1].rotation.x)*(1-reach)
powderBall.visible=packing===2||t-swipe>.305
hero.arms[1].updateWorldMatrix(true,false);powderBall.position.set(0,-.47,.128).applyMatrix4(hero.arms[1].matrixWorld)
}
if(!flightBall)return
let f=flightBall;f.age+=dt
hero.arms[1].rotation.x=-Math.max(0,2.72-f.age*8)
let from=new V(f.x,f.y,f.z),v=new V(f.dx,f.dy,f.dz).multiplyScalar(dt);f.dy-=14*dt
let cast=new T.Raycaster(from,v.clone().normalize(),0,v.length()+.03)
let contact=cast.intersectObjects([...cameraBlocks,...frosty.targets],true)[0]
if(contact&&frosty.ballHit(contact.object,v)){flightBall=null;powderBall.visible=false;return}
let to=from.add(v);f.x=to.x;f.z=to.z;f.y=to.y;powderBall.position.copy(to)
if(contact||to.y<.069){
let normal=contact?contact.face.normal.clone().transformDirection(contact.object.matrixWorld):new V(0,1,0)
if(normal.dot(v)>0)normal.negate()
let center=contact?contact.point:to.setY(.032)
let pile=group(center.x,center.y,center.z,0,scene)
pile.quaternion.setFromUnitVectors(new V(0,1,0),normal)
parent=pile;D(0,.01,0,.25,.063,.215,0xfaffff,glow)
for(let j=0;j<11;j++){let a=j*2.4,r=.19+Math.random()*.19;I(r*sin(a),.018,r*cos(a),.054,.045,.052,white)}
bake(pile,false);parent=scene;splats.push(pile)
if(splats.length>32){let old=splats.shift();old.children.forEach(o=>o.geometry.dispose());scene.remove(old)}
flightBall=null;powderBall.visible=false;crunch(.65)}
}
// Player-facing title screen. Never intercept multiplayer invitation links.
let paused=false,menuOpen=!invitation;
const menuCamera=new T.PerspectiveCamera(47,1,1.3,158);
const menuPanel=$('mainMenu'),menuDetails=$('menuDetails');
let menuClock=0,menuSection='';
function menuText(section,text){menuSection=section;menuDetails.hidden=false;menuDetails.textContent=text;}
function menuSound(){setMuted(!muted);showMenuSettings()}
function showMenuSettings(){menuText('settings','Звуки двора, шаги и голоса.');const b=document.createElement('button');b.textContent=muted?'Включить звук':'Выключить звук';b.onclick=menuSound;menuDetails.append(b);}
function returnToTitle(clean){rental.homeOff();finale82.reset();walkStory.stop(clean);night81.stop();collector81.reset();if(!clean)pocketPet.flush();
 menuOpen=true
 if(hockey.active)hockey.leave()
 if(shop.collection.active)shop.collection.close()
 if(shop.active)shop.leave()
 if(miniGames.active)miniGames.leave()
 if(mode)leaveMatch()
 if(!$('retro').hidden)powerOff()
 if(dressing)closeWardrobe()
 shop.station.stop()
 clearControls();reset()
 school.returnHome(clean)
 if(clean){
  t=step=0;swipe=-1;nextKid=3;kidLine=0;earned=hung=false;prizes.fill(0);outfit=[0,0,0];draft=outfit.slice()
  pocketPet.reset();shop.resetInventory();notePaper.visible=true;rumourHeard=false;rumourEnd=0
  for(const obj of pendants)obj.visible=false
  frosty.restore();snowRelief.clear();mark=tracks.count=0
  for(const pile of splats){scene.remove(pile);resources.disposeTree(pile)}
  splats.length=0;radioEnabled=true;paintCRT()
  if(location.hash==='#shop')history.replaceState(history.state,'',location.pathname+location.search)
 }
 comeHome(true);awardLabel();started=0;msgEnds=0;homeMsg='';focus=null
 menuDetails.replaceChildren();menuDetails.hidden=true;menuSection=''
 menuPanel.querySelector('nav').hidden=false
 $('menuStart').disabled=!save.hasProgress()
 $('menuStart').classList.toggle('menu-primary',!$('menuStart').disabled)
 $('menuNew').classList.toggle('menu-primary',$('menuStart').disabled)
 menuPanel.hidden=false;document.body.classList.add('main-menu-open')
}
function setupWalkMenu(){
 const resume=$('menuStart'),fresh=$('menuNew'),nav=fresh.parentElement
 const saved=save.hasProgress()
 resume.disabled=!saved
 ;(saved?resume:fresh).classList.add('menu-primary')
 resume.onclick=()=>{if(save.hasProgress())beginWalk(false)}
 fresh.onclick=()=>{
  if(!save.hasProgress()){save.set('started.v1','1');beginWalk();return}
  nav.hidden=true
  menuText('reset','Начать заново? Текущий прогресс, покупки и коллекции будут удалены. Настройки звука сохранятся.')
  const cancel=document.createElement('button'),confirm=document.createElement('button')
  cancel.textContent='Отмена';confirm.textContent='Удалить прогресс и начать';confirm.className='resetGame'
  cancel.onclick=()=>{nav.hidden=false;menuDetails.hidden=true;menuDetails.replaceChildren();menuSection='';fresh.focus()}
  confirm.onclick=()=>{
   if(!save.resetProgress()){
    menuDetails.firstChild.textContent='Не удалось сбросить сохранение. Проверь доступ к хранилищу браузера.'
    return
   }
   rental.reset();returnToTitle(true);beginWalk()
  }
  menuDetails.append(cancel,confirm);cancel.focus()
 }
 menuPanel.addEventListener('keydown',event=>{
  if(event.code==='Escape'&&menuSection==='reset')menuDetails.querySelector('button')?.click()
 })
}
function beginWalk(newGame=true){if(!menuOpen)return;startup.begin('Готовим прогулку…');menuOpen=false;pocketPet.flush();if(indoors){if(newGame)shop.station.play(true);else resumeRadio()};menuPanel.hidden=true;document.body.classList.remove('main-menu-open');clearControls();unlock();updateSoundLevels();document.activeElement?.blur();walkStory.start(newGame);if(walkStory.has('grans')&&!walkStory.runningIntro&&location.hash==='#shop'&&indoors){ready=true;outdoors();p.set(3,0,15);yaw=pi;pitch=.21;offset=-2.4;arm=5.76;camera(1)}}
if(menuOpen){menuPanel.hidden=false;document.body.classList.add('main-menu-open');setupWalkMenu();$('menuSettings').onclick=showMenuSettings;$('menuControls').onclick=()=>menuText('controls','WASD / стрелки — движение. Shift — бег. Пробел — прыжок. Мышь с зажатой кнопкой — обзор. E — действие. F — снежок. G — снежный ангел. R — вернуться на старт.');$('menuAbout').onclick=()=>menuText('about','Зимняя прогулка в России начала девяностых. Гуляй, играй, собирай ёлочные игрушки или просто наслаждайся вечером. Таймера прогулки нет.');}
function drawMainMenu(dt){
 menuClock+=dt;menuCamera.aspect=innerWidth/innerHeight;menuCamera.updateProjectionMatrix();
 const tall=menuCamera.aspect<.85
 menuCamera.position.set(-6.85+.15*sin(menuClock*.15),2.36,4.75)
 menuCamera.lookAt(tall?-12.52:-14.4,tall?1.84:2.65,-3.35)
 for(let i=0;i<flakes.length;i+=3){flakes[i]+=.11*dt;flakes[i+1]-=dt*(.43+i%5*.1);if(flakes[i+1]<0)flakes[i+1]=10;}fg.attributes.position.needsUpdate=true;
 trackMoon(scene.position);dome.position.copy(menuCamera.position);renderer.render(scene,menuCamera);
 if(!startup.menuPending){startup.menuPending=true;document.fonts.ready.then(()=>{startup.menuPending=false;if(menuOpen)startup.rendered()})}
}
const structures81=cameraBlocks.slice()
const school=createSchoolYard();school.build();const rental=buildRental()
addYardPatina()
const lampViews=bakeLampViews()
const winter=createWinterYard([...grannies,...boys,...men])
indexCameraObstacles(T,cameraBlocks,ray)
const hockey=createYardHockey(school)
const shop=createShop(save)
const notePaper=group(18.46,surfaceAt(18.46,-21.32),-21.32,-.42,scene)
notePaper.visible=!shop.noteTaken
{
 const old=parent;parent=notePaper
 at(0,.116,0,.04,g=>{g.scale.setScalar(1.35);
  g.rotation.z=.55;g.rotation.x=-.78
  B(0,0,0,.46,.224,.009,0xe5dba7)
  for(const side of [-1,1]){
   const z=side*.006
   B(0,0,z,.429,.195,.003,0x457660)
   B(0,0,z*1.4,.402,.17,.003,0x8dc586)
   B(.127,.004,z*1.8,.019,.106,.004,0x265644)
   B(.115,.045,z*1.8,.037,.019,.004,0x265644).rotation.z=.57
   B(.127,-.049,z*1.8,.064,.013,.004,0x265644)
   for(let i=0;i<4;i++)B(-.029,.042-i*.026,z*1.8,.132,.01,.004,0x639977)
  }
 })
 bake(notePaper,false);parent=old
}
let rumourEnd=0,rumourHeard=false
function yardRumour(dt){
 if(rumourHeard||!notePaper.visible)return
 const beside=boys.some(b=>p.distanceTo(b.root.position)<3.9)||Math.hypot(p.x-3.9,p.z+3.9)<3.9
 if(beside&&ride<0&&angel<0){
  rumourEnd=t+5;rumourHeard=true
 }
}
if(indoors)comeHome();else {world.enter('courtyard');changeModel(outfit,scene,p,pi)}
const walkStory=createWalkStory();const storeStory=createStoreStory76(walkStory)
const garland80=createGarland80()
const collector81=createCollector81(walkStory),night81=createNight81(walkStory)
const previousParent=parent
parent=flat
const mother=indoorAdult(3.7,4.9,-1.45,'mother')
parent=previousParent
const toyAward=createToyAward()
const pauseUI=setupPauseMenu(),finale82=createFinale82(walkStory)
let last=performance.now()
function frame(now){rental.tvTick();updateOutdoorMix();rental.club.audioGate();let dt=clamp((now-last)/1000,0,.055);last=now;
if(rental.mars.active){if(!paused)rental.mars.step(dt);requestAnimationFrame(frame);return}
if(rental.club.attic){if(!paused)rental.club.attic.step(dt);startup.rendered();requestAnimationFrame(frame);return}
if(toyAward.open){toyAward.frame(dt);requestAnimationFrame(frame);return}
if(paused||homeTape.active||rental.club.active){requestAnimationFrame(frame);return}
if(finale82.active){if(!document.hidden){t+=dt;finale82.frame(dt)}requestAnimationFrame(frame);return}
if(!menuOpen&&!document.hidden){walkStory.checkpoint();if(walkStory.petHeld()&&!walkStory.talking)pocketPet.tick(dt)}
if(rental.shelf.active){rental.shelf.draw(dt);requestAnimationFrame(frame);return}
if(!night81.active)yardAudio.tick();if(!indoors&&!shop.active)shop.station.windowVolume(dt,outsideMix&&!menuOpen&&!mode&&!miniGames.active&&!shop.collection.active)
if(hockey.active){hockey.frame(dt);requestAnimationFrame(frame);return}if(menuOpen){drawMainMenu(dt);requestAnimationFrame(frame);return}if(shop.collection.active||!$('retro').hidden){requestAnimationFrame(frame);return}t+=dt;if(shop.active){shop.frame(dt);startup.rendered();requestAnimationFrame(frame);return}if(indoors){roomFrame(dt);requestAnimationFrame(frame);return}if(miniGames.active){miniGames.frame(dt);requestAnimationFrame(frame);return}if(mode){duelFrame(dt);requestAnimationFrame(frame);return}
let down=(a,b)=>keys[a]||keys[b]?1:0,x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy[0],z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joy[1],len=Math.hypot(x,z),speed=down('ShiftLeft','ShiftRight')||Math.hypot(...joy)>.92?5.6:3.04,moving=false;
﻿let lateral=x;x=x*cos(yaw)+z*sin(yaw);z=z*cos(yaw)-lateral*sin(yaw)

seatedNow=false
if(ride>=0){
ride+=dt
let duration=2.05
if(slide==='metal'){
duration=3.48;angle=1.03
let climb=clamp((ride-.34)/1.55,0,1),u=clamp((ride-2.1)/1.38,0,1)**1.65
let v=-2.15+1.13*climb+3.42*u
let height=climb*1.63-Math.min(1,u*1.43)*1.37-.26*clamp((u-.76)/.24,0,1)
p.set(-5.6+sin(angle)*v,height,1.71+cos(angle)*v)
p.lerp(approach,1-clamp(ride/.34,0,1))
if(ride<1.89){step=climb*6*pi;moving=true}else seatedNow=true
}else{
angle=slopeAngle
let lead=slide==='stairs'?2.62:.57;duration=lead+1.48
if(slide==='stairs'&&ride<lead){
let v=clamp((ride-.32)/1.88,0,1),z=-6.16+3.16*v
p.copy(slopePoint(z,clamp((z+6.06)*.866,0,1.985)))
p.lerp(approach,1-clamp(ride/.32,0,1));moving=ride<2.2;step=9*pi*v
}else{
let u=clamp((ride-lead)/1.45,0,1)**1.65,v=u*8.75-3
p.copy(slopePoint(v,.106*clamp((5.75-v)/3,0,1)+1.89*Math.max(0,1-u*1.213)**2));seatedNow=true}}
if(ride>duration){ride=-1;seatedNow=false;p.y=surfaceAt(p.x,p.z);collide();crunch(1.25)}}
else{
moving=yardMotion(dt,x,z,len,speed)}
walkStory.porch(dt)


hero.root.rotation.y+=Math.atan2(sin(angle-hero.root.rotation.y),cos(angle-hero.root.rotation.y))*Math.min(dt*16,1)
hero.body.position.y=seatedNow?-.30:moving?.082*Math.abs(sin(step)):.012*sin(t*3);hero.body.rotation.x=seatedNow?-.14:moving?.12:0;
for(let j=0;j<2;j++){let swing=moving?sin(step+j*pi)*(speed>4?.87:.59):0;hero.arms[j].rotation.x=seatedNow?-1.34:air?-.75:swing;hero.legs[j].rotation.x=seatedNow?-1.47:air?(j?-.82:.44):-swing}
if(night81.active){night81.frame(dt);startup.rendered();finishTransition();requestAnimationFrame(frame);return}
if(!walkStory.has("final82"))collector81.tick(dt)
// Tossing crumbs and exchanging glances on separate cycles.
const feed=t%10
for(let j=0;j<2;j++){
let n=grannies[j],s=t+j*3.46,gesture=Math.max(0,sin(s*1.13))**3
n.body.rotation.y=.23*sin(.96*s);n.body.rotation.x=.035+.04*sin(1.69*s)
n.arms[0].rotation.x=-.91-gesture*(.79+.18*cos(6*s));n.arms[1].rotation.x=-.93-.13*sin(s*1.94);n.arms[1].rotation.z=-.32
n.legs[0].rotation.x=-.18-.09*sin(s*1.58)
}
if(feed<2)grannies[0].arms[1].rotation.x=-.82-1.02*sin(pi*feed/2)
let throwTime=clamp((feed-1)/.7,0,1)
thrown.visible=throwTime>0&&throwTime<1
thrown.position.set(-7.02-.32*throwTime,.98*(1-throwTime)+1.46*throwTime*(1-throwTime),-10.72+throwTime*1.13)
flock.forEach((entry,i)=>{
let {g,bird,x,z,turn}=entry;let phase=t*(1.29+i*.11)+i*2.15,h=Math.max(0,sin(phase))**12
let d=Math.hypot(x-p.x,z-p.z),rise=clamp((1.56-d)*1.5,0,1)
let desiredX=x+rise*((x<p.x?-1:1)*1.08),desiredZ=z+rise*(z<p.z?-.53:.84)
if(!entry.jump&&Math.hypot(g.position.x-desiredX,g.position.z-desiredZ)>.33){
entry.jump={a:g.position.x,b:g.position.z,c:desiredX,d:desiredZ,start:t}}
if(entry.jump){
let r=entry.jump,u=clamp((t-r.start)/.36,0,1)
g.position.set(r.a+(r.c-r.a)*u,.029+.37*sin(u*pi),r.b+(r.d-r.b)*u)
g.rotation.y=Math.atan2(r.c-r.a,r.d-r.b)
if(u===1)entry.jump=null
}else{
g.position.y=.029+.102*h
g.rotation.y=turn+.42*sin(phase*.7)
}
bird.rotation.x=entry.jump?-.18:(.04+.89*Math.max(0,sin(phase*4))**3)
bird.rotation.z=.08*sin(phase)+(entry.jump?.16*sin(t*24):0)
})
yardThrows(dt)
men[0].body.rotation.x=.3+.04*sin(t*3);for(let l of men[0].legs)l.rotation.x=-men[0].body.rotation.x;men[0].body.position.z=-.83*sin(men[0].body.rotation.x);men[0].body.position.y=.83*(1-cos(men[0].body.rotation.x))
for(let i=0;i<flakes.length;i+=3){flakes[i]+=.11*dt;flakes[i+1]-=dt*(.43+i%5*.1);if(flakes[i+1]<0){flakes[i+1]=10;flakes[i]=rr(-26,26)}}fg.attributes.position.needsUpdate=true;
yardRumour(dt)
storeStory.tick();near();school.frame(dt);rental.frame(dt)
winter(dt)
finale82.idle()
garland80(walkStory.talking?0:dt)
if(!focus&&!air&&ride<0&&angel<0&&until<t){
 if(p.y<.01&&Math.hypot(p.x-6.6,p.z+10.87)<1.55){message="Пробел · С багажника на крышу";until=t+.15}
}
shop.syncWallet();let info=school.active?school.info():ride>=0?'':t<rumourEnd&&notePaper.visible?'— За коричневый гараж бумажку занесло. Я думал, фантик!':until>t?message:focus?'E  ·  '+focus[2]:frosty.standing&&!frosty.busy&&!packing&&angel<0&&!air&&Math.hypot(p.x+11,p.z-5)<4.8?'Shift · Разбегись в сторону снеговика':'';if($('hint').style.display!==(info?'block':'none'))$('hint').style.display=info?'block':'none';if($('hint').textContent!==info)$('hint').textContent=info;if($('help').style.opacity!==(started&&t-started>4?'0':'1'))$('help').style.opacity=started&&t-started>4?'0':'1';

frosty.approach(dt,len,speed);frosty.update(dt);snowFrame(dt);snowButtons();treeFrame();televisionFrame();ambience();camera(1-Math.exp(-12*dt));dome.position.copy(cam.position);skyFrame(t);trackClock.value=t;trackMoon(p);streetLights.update(p,dt);shop.preview();renderer.render(scene,cam);startup.rendered();if(packing===1)hero.body.position.z=0;finishTransition();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

if(menuOpen)prepareFirstWalk(firstWalkBall,firstWalkPowder)
