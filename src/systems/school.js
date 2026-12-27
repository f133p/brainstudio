'use strict'
function createSchoolYard(){
 const yard=group(-56,0,20.5,pi/2,scene),zone=world.register('school',{scene,bounds:{minX:-80,maxX:-17.7,minZ:-10.5,maxZ:51.5}})
 const q=new V(),velocity=new V()
 let ball
 const blocks=zone.obstacles,roof=0xe5eaff,iron=0x39465b,brick=0xa56351,amber=0xffcf83
 let built=false,active=false,dog,owner,puck,stage=save.get('school.puck.v1')||'hidden',msg='',expire=0,walk=0,invite=0,modeDog='follow',way=0
 const skaters=[],riders=[]
 let practicePuck
 let glide=0,resting=false,declined=false
 function resumeSkating(){declined=true;resting=false}
 function updateRink(dt){
  const onIce=q.x>14&&q.x<28&&q.z>-4&&q.z<16
  if(!onIce)declined=false
  const stop=onIce&&!air&&!declined
  if(stop&&!resting)expire=0
  resting=stop
  if(!stop)glide+=dt
  // Keep the practice puck on the ice in front of the first skater.
  const u=glide*.62+pi*.23
  const heading=Math.atan2(4.68*cos(u),-6.3*sin(u))
  practicePuck.position.set(21+4.68*sin(u)+1.14*sin(heading)+.22*cos(heading),.153,6+6.3*cos(u)+1.14*cos(heading)-.22*sin(heading))
  for(let i=0;i<riders.length;i++){
   const {root,body,legs,arms}=riders[i],a=glide*.62+pi*(i+.23)
   const x=21+4.68*sin(a),z=6+6.3*cos(a)
   root.position.x=x;root.position.z=z
   const face=stop?Math.atan2(q.x-x,q.z-z):Math.atan2(4.68*cos(a),-6.3*sin(a))
   const turn=face-root.rotation.y
   root.rotation.y+=Math.atan2(sin(turn),cos(turn))*Math.min(1,dt*7)
   const push=stop?0:sin(glide*5.1+i)
   body.rotation.x=stop?0:.09
   riders[i].grip()
   for(let j=0;j<2;j++){
    const k=j?1:-1
    legs[j].rotation.z=k*.31*Math.max(0,k*push)
    legs[j].rotation.x=k*push*.12
   }
  }
 }
 const route=[[13.15,7],[11,1],[12,-6],[12,-13],[11,-18.5],[6,-20],[3,-20]]
 function label(where,word,x,y,z,w,h,bg,fg,rot=0){
  const cv=document.createElement('canvas');cv.width=768;cv.height=144
  const q=cv.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,768,144);q.strokeStyle=fg;q.lineWidth=4;q.strokeRect(8,8,752,128)
  q.fillStyle=fg;q.font='bold 89px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(word,384,76,720)
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
  sign.position.set(x,y,z);sign.rotation.y=rot;where.add(sign);return sign
 }
 function obstacle(x,z,w,d){blocks.push({x,z,w:w/2,d:d/2,c:1,s:0})}
 function batch(fn,solid=false){
  const saved=parent,g=parent=group(0,0,0,0,yard)
  fn();fixedCaster(bake(g));parent=saved
  if(solid)zone.cameraBlocks.push(g)
  return g
 }
 function post(x,z,warm=true){
  const h=warm?4:6
  C(x,h/2,z,.067,h,.067,iron);C(x,.4,z,.13,.8,.13,iron)
  B(x,h,z,warm?.55:1.36,.35,.42,iron)
  B(x,h-.1,z,warm?.46:1.23,.31,.45,warm?amber:0xe6ffff,glow)
  B(x,h+.2,z,warm?.62:1.41,.08,.5,roof)
  const bulb=new T.PointLight(warm?0xffb65d:0x99dcff,warm?30:115,warm?7:12);bulb.position.set(x,h-.38,z);yard.add(bulb);streetLights.register(bulb,z<6?.36:-.36,x<21?-.36:.36)
  obstacle(x,z,.16,.16)
 }
 // Work in courtyard coordinates, including balcony overhangs.
 const lots=[],trunks=[]
 function protect(x,z,w,d,height=30){lots.push({x,z,w:w/2,d:d/2,height})}
 function tree(g,kind,id){
  winterTree(kind,id,true)
  g.updateWorldMatrix(true,true)
  const root=new V().setFromMatrixPosition(g.matrixWorld)
  const boxes=[1.45,3.25,Infinity].map(height=>({height,r:0,s:0}))
  const point=new V()
  g.traverse(m=>{
   if(!m.isMesh)return
   const attr=m.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
    point.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld).sub(root)
    for(const b of boxes)if(point.y<=b.height){
     b.r=Math.max(b.r,Math.abs(point.x));b.s=Math.max(b.s,Math.abs(point.z))
    }
   }
  })
  for(let step=0;step<100;step++){
   const n=step?32:1
   for(let j=0;j<n;j++){
    const a=j*2*pi/n,x=root.x+step*.38*cos(a),z=root.z+step*.38*sin(a)
    if(trunks.some(k=>Math.hypot(k.x-x,k.z-z)<1.48))continue
    if(lots.some(l=>{
     const b=boxes.find(b=>b.height>=l.height)
     return Math.abs(x-l.x)<l.w+b.r+.24&&Math.abs(z-l.z)<l.d+b.s+.24
    }))continue
    g.position.copy(g.parent.worldToLocal(point.set(x,0,z)))
    trunks.push({x,z})
    if(x<-31&&x>-80&&z>-10.5&&z<51.5)obstacle(20.5-z,x+56,.42,.42)
    return
   }
  }
 }
 function plantingLimits(){
  for(const [x,z,w,d] of [[-73,56.5,29,10],[-45,-15.5,29,10],[-26,3,10,30],[3,26,30,10],[-67,20.5,11,21],[-61,20.5,5,8],[-73.5,25.5,4,7]])protect(x,z,w,d)
  for(const x of [-30.1,-80.6])protect(x,20.5,.35,65,1.45)
  for(const z of [-11.5,52.5])protect(-55.5,z,51,.38,1.45)
  protect(-53,20.5,30,3.2,3.25);protect(-33,20.5,57,4.8,3.25)
  protect(-49,20.5,3.5,28,3.25);protect(-62,8.55,27,2.3,3.25);protect(-75.45,12.74,2.2,10,3.25)
  protect(-50,-.5,21,15,3.25);protect(-51,40.5,24,16,3.25)
 }
 function neighbours(){
  plantingLimits()
  house(-73,54,pi,false)
  house(-45,-13,0,false)
  // A short brick block and a taller panel block, in street coordinates.
  function apartments(x,z,a,floors,bays,panel){
   const pitch=panel?3.05:2.58,w=pitch*bays,h=2.72*floors+.56
   const wall=panel?0x979daa:0xa37d72
   const side=Math.abs(sin(a))>.5
   protect(x-3*sin(a),z-3*cos(a),side?9.8:w+1,side?w+1:9.8)
   at(x,0,z,a,g=>{
    B(0,h/2,-3.5,w,h,7,wall)
    B(0,.35,-3.47,w+.16,.7,7.15,iron)
    B(0,h,-3.5,w+.6,.25,7.6,roof)
    B(w*.23,h+.58,-3.5,3.8,1.1,3,wall)
    B(w*.23,h+1.16,-3.5,4,.12,3.2,roof)
    for(let r=0;r<floors;r++){
     const y=1.82+2.72*r
     if(panel)B(0,y+1.24,.015,w,.045,.05,0x6b7081)
     for(let c=0;c<bays;c++){
      const X=(c-(bays-1)/2)*pitch,on=(c*11+r*7+bays)%19<7
      const width=panel&&c%3===1?1.04:1.68
      B(X,y,.025,width+.18,1.62,.09,0xbfb6af)
      B(X,y,.086,width,1.45,.05,on?0xffcf91:0x45516e,on?glow:lit)
      B(X,y,.129,.065,1.45,.05,0xd4c6bb)
      B(X,y-.77,.16,width+.22,.11,.36,roof)
      if(panel&&c%3===1||!panel&&r&&c%4===1){
       B(X,y-.81,.55,pitch-.26,.16,1.15,roof)
       B(X,y-.41,1.04,pitch-.34,.75,.1,panel?0x597680:0x805654)
       for(const side of [-1,1])B(X+side*(pitch/2-.2),y-.41,.55,.09,.75,1,iron)
       B(X,y,1.04,pitch-.25,.08,.14,roof)
      }
     }
    }
    bake(g,false)
   })
  }
  apartments(-44,57,pi,8,7,true)
  apartments(-73,-16,0,4,9,false)
  apartments(-85,4,pi/2,7,8,true)
  apartments(-83,36,pi/2,4,11,false)
  for(const [x,z,a,w,h] of streetFronts)apartments(x,z-3.6,a,h,Math.floor(w/3.05),true)
  for(const [x,z,n] of [[-16,30,3],[-27,37,4],[-35,53,3],[-60,52.8,4],[-74,52.6,2]]){
   for(let j=0;j<n;j++)at(x+1.65*j,0,z+.65*sin(j*4),0,g=>{
    g.scale.setScalar(.83+.18*(j%3));tree(g,j%2?'birch':'poplar',j+Math.abs(x*3));bake(g,false)
   })
  }
  // Staggered second row through the gaps, behind the perimeter.
  batch(()=>{
   for(let i=0;i<16;i++){
    const a=i*pi/8,r=55+(i%3)*2
    const x=sin(a)*r,z=cos(a)*r
    if(z>31&&(x>0||Math.abs(x)<32))continue
    let radius=r
    while(!reserveLot(-56+cos(a)*(radius+4),20.5-sin(a)*(radius+4),a+pi+pi/2,20.5,8.6))radius+=10
    at(sin(a)*radius,0,cos(a)*radius,a+pi,()=>{
     const h=15+i%4*2.7
     B(0,.34,-4,20.18,.68,8.18,iron);B(0,h/2,-4,20,h,8,i%2?0x706e88:0x606886,distant)
     B(0,h,-4,20.4,.28,8.4,roof)
     for(let y=1.76;y<h-1;y+=2.7)for(let j=-4;j<=4;j++)
      B(j*2.23,y,.06,1.46,1.41,.1,rr(0,1)<.26?0xffbe73:0x384662,distant)
    })
   }
  })
 }
 function build(){
  if(built)return
  built=true
  const prev=parent,oldSeed=seed;seed=417
  parent=scene
  neighbours()
  for(const [x,z] of [[-4,18.24],[-13,22.64],[-22,18.23],[-30,23.12],[-38,17.32],[-46,23.7],[-54,17.33],[-77.25,9]])lamp(x,z,z<20.5?-pi/2:pi/2)
  for(const side of [-1,1]){
   block(-24.35,20.5+side*18.1,13.3,31.6)
   block(-31,20.5+side*17.2,.25,28.9)
  }
  batch(()=>{
   path(0,42.25,2.8,33.5)
   for(const side of [-1,1]){
    for(const z of [29,33,37]){
     B(side*2.46,.39,z,.09,.08,3.9,iron)
     B(side*2.46,.46,z,.1,.06,3.9,roof)
     for(const u of [-1.9,0,1.9])C(side*2.46,.27,z+u,.046,.54,.046,iron)
    }
    for(const z of (side>0?[28.4,29.5,36]:[27,32,33.2])){
     const x=side*2.7
     if(z!==32)D(x,.01,z,rr(.42,.76),rr(.19,.52),rr(.61,1.34),roof)
     for(let i=-2;i<=2;i++)rod(x,.04,z,x+i*.22,rr(.54,1),z+rr(-.31,.31),.027,wood)
    }
    for(const x of [7,19,27]){
     at(side*x,0,-24.75,0,g=>tree(g,'birch',x+61))

    }
   }
   for(let j=0;j<32;j++){
    const x=-31+j*2
    B(x,.52,-24.6,2.01,1.04,.19,0x677285)
    B(x,1.07,-24.6,2.04,.095,.29,roof)
    C(x-1,.57,-24.6,.083,1.15,.083,iron)
   }
   B(0,-.36,-15,94,.32,66,0xbdc8ed)
   for(let j=0;j<640;j++)D(rr(-37,37),-.15,rr(-29,12),rr(.3,1.6),.078,rr(.2,.88),j%2?0xb7c3e7:0xc7cff3)
   function path(x,z,w,l){
    // Keep the plant placement sequence unchanged.
    for(let i=0;i<(w+l)*4;i++){rnd();rnd()}
   }
   path(0,10,2.8,31);path(0,7,27,3.1);path(11.95,-6,2.06,26);path(7.76,-19.45,9.9,1.9)
   for(let side of [-1,1]){
    for(let i=0;i<8;i++){
     const x=side*(4.3125+i*3.6875)
     B(x,.46,25.9,3.7,.94,.23,0x667486);B(x,.98,25.9,3.7,.11,.34,roof)
    }
    for(let j=0;j<17;j++){
     let z=-23.1+j*2.97
     B(side*32,.52,z,.22,1.1,3,iron);B(side*32,1.1,z,.29,.1,3,roof)
     if(j%4===0)D(side*31.8,.04,z,1.1,rr(.3,.6),1.75,roof)
    }
    for(let j=0;j<8;j++)D(side*rr(1,31),.03,-25,rr(.6,2),rr(.28,.64),rr(.7,1.8),roof)
    for(let j=0;j<5;j++){
     const x=side*([4.4,6.3,5,7.7,5.8][j]+rr(-.4,.4)),z=[22,21,19.4,13.9,12.5][j]+side*.58
     at(x,0,z,0,g=>{g.scale.setScalar(.83);tree(g,j%2?'birch':'lime',102+j)})

     if(j===1||j===4)D(x+side*.76,.02,z+.65,rr(.65,1.47),rr(.21,.48),rr(.51,1.19),roof)
    }
    for(let j=0;j<11;j++){
     let x=side*(j<6?30:14+(j-6)*3.4),z=j<6?[-20,-17,-6,-3,14,19][j]+side*.62:-12-j%3*3
     at(x,0,z,0,g=>{g.scale.setScalar(.92);tree(g,j%3?'birch':'poplar',170+j)})

    }
   }
  })
  // Recessed glass entrance and the cloakroom behind it.
  batch(()=>{
   B(0,4.3,-12.55,19.18,8.6,6.9,brick)
   B(0,5.86,-7.98,19.18,5.61,3.12,0xb59a87)
   for(const y of [3.12,5.9,8.63])B(0,y,-6.17,20,.44,.64,brick)
   for(let i=-4.5;i<=4.5;i++)B(i*2.19,5.85,-6.16,.18,5.62,.58,brick)
   for(let side of [-1,1]){
    for(let j=0;j<4;j++)B(side*(3.06+j*2.28),1.53,-6.16,.22,3.06,.58,brick)
    for(const y of [.27,2.79])B(side*6.5,y,-6.16,7,.57,.58,brick)
    for(let j=0;j<5;j++)B(side*9.79,4.3,-6.29-j*2.35,.42,8.6,.47,brick)
    for(const y of [.29,3.02,5.85,8.55])B(side*9.79,y,-11,.42,.77,10,brick)
    B(side*6.28,1.54,-8,6.64,3.08,3.2,brick)
    B(side*3,1.52,-6.87,.23,3.04,4.16,0xc79b77)
    for(let j=0;j<3;j++){
     const x=side*(4.17+j*2.28)
     B(x,1.5,-6.32,1.98,1.9,.09,0x4e607c)
     B(x,1.5,-6.24,.06,1.9,.1,roof)
     B(x,.52,-5.86,2.06,.1,.26,roof)
    }
   }
   for(let y of [4.52,7.27])for(let i=-4;i<=4;i++){
    let x=i*2.19
    B(x,y,-6.31,2.12,2.28,.16,0x575363)
    B(x,y,-6.19,1.96,2.08,.1,(i===-3||i===2)&&y<5?0xffcc85:0x536987,glow)
    for(let u of [-.36,.36])B(x+u,y,-6.1,.056,2.15,.08,0xe1d2b8)
    B(x,y+.5,-6.1,2,.06,.08,0xe1d2b8);B(x,y-1.1,-5.67,2.16,.12,.38,roof)
   }
   for(let side of [-1,1])for(let y of [1.58,4.47,7.21])for(let i=0;i<4;i++){
    B(side*9.69,y,-7.45-i*2.35,.13,1.96,1.88,0x465577)
    B(side*9.81,y,-7.45-i*2.35,.12,1.94,.075,roof)
   }
   B(0,8.79,-11,20.65,.26,10.46,0x554e59);B(0,8.99,-11,20.77,.19,10.5,roof)
   B(0,3.07,-5.32,7.32,.24,3.82,0x724436);B(0,3.26,-5.32,7.47,.2,3.87,roof)
   B(0,2.78,-3.55,7.3,.47,.19,0x80392c)
   for(const x of [-2.86,2.86])B(x,1.46,-4.18,.22,2.94,.22,0xafa18f)
   for(let i=0;i<3;i++)B(0,.036+i*.07,-3.76-i*.4,6.22,.08,1.2,0xb0afbd)
   B(0,1.51,-8.89,5.95,3,.17,0xffb869,glow)
   B(0,.09,-6.94,6,.2,4,0xc08659)
   for(let i=-5;i<=5;i++){
    B(i*.49,1.55,-8.35,.045,2.4,.05,0x644333)
    D(i*.49,1.96,-8.24,.052,.06,.07,0xfbc768)
    if(i%3)B(i*.49,1.49,-8.18,.38,.86,.18,i%2?0x673c42:0x336367)
   }
   for(let y of [.65,2.34])B(0,y,-8.38,5.8,.1,.34,0x6a4733)
   B(0,.61,-7.46,5.2,.8,.5,0x996046)
   B(0,1.05,-7.46,5.38,.1,.62,0xffce8c)
   for(let x of [-2.85,-1.43,-.84,0,.84,1.43,2.85])B(x,1.48,-5,.077,2.92,.15,0x274b51)
   for(let y of [.28,2.35,2.88])B(0,y,-5,5.91,.095,.13,0x274b51)
   for(let side of [-1,1])B(side*.17,1.16,-4.86,.048,.47,.075,0xe9c280)
   B(0,2.91,-5.72,3.88,.055,.35,0xfff6bd,glow)
   B(-5,1.45,-17.35,6,2.9,2.8,0x94564c);B(-5,3,-17.35,6.4,.26,3.1,roof)
   for(let x of [1.2,4.6])B(x,.33,-17.94,.22,.68,.67,iron)
   B(2.9,.69,-17.94,3.96,.16,.74,0x855940)
   B(2.9,.81,-17.94,4,.11,.8,roof)
  },true)
  obstacle(0,-11,20,10);obstacle(0,-5.5,6.15,1.25);obstacle(-5,-17.35,6,2.8);obstacle(2.9,-17.94,4,.8)
  for(const x of [-2.86,2.86])obstacle(x,-4.18,.22,.22)
  label(yard,'Ш К О Л А   №  108',0,2.79,-3.43,3.3,.46,'#7c3229','#fff3bf')
  label(yard,'КАНИКУЛЫ',.43,1.68,-4.9,.75,.21,'#fff4ce','#75322a')
  label(yard,'ГАРДЕРОБ',0,2.56,-8.1,2.3,.37,'#743b2d','#fff6be')
  const pane=new T.Mesh(new T.PlaneGeometry(5.8,2.58),new T.MeshBasicMaterial({color:0x9fd4ff,transparent:true,opacity:.08,depthWrite:false}))
  pane.position.set(0,1.58,-5);yard.add(pane)
  const lobbyLight=new T.PointLight(0xffaf4f,26,7);lobbyLight.position.set(0,2.38,-5.7);yard.add(lobbyLight)
  batch(()=>{
   // Floodlit rink, with an opening facing the fork.
   B(21,.042,6,14,.072,20,0x91c4e6)
   const stripe=0xad4551
   for(let z of [0,6,12])B(21,.083,z,14,.01,.122,z===6?stripe:0x406aaf)
   for(let z of [1,6,11])for(let i=0;i<28;i++){
    let a=i*pi/14
    B(21+1.65*sin(a),.087,z+1.65*cos(a),.39,.012,.075,stripe).rotation.y=a
   }
   function rail(x,z,w,depth){
    obstacle(x,z,w,depth)
    for(const [y,h,col] of [[.17,.24,0xe9ab34],[.67,.8,0xeee9df],[1.1,.09,stripe]])B(x,y,z,w,h,depth,col)
   }
   rail(14,1, .18,10);rail(14,12,.18,8);rail(28,6,.18,20)
   for(let z of [-4,16]){
    rail(21,z,14,.18)
    for(let i=-7;i<=7;i++)B(21+i,1.93,z,.05,1.7,.05,iron)
    for(let j=0;j<9;j++)B(21,1.14+.2*j,z,14,.024,.035,iron)
   }
   for(let x of [13.5,28.5])for(let z of [-3,15])post(x,z,false)
   function goal(x,z,w,h,s,col){
    for(let i of [-1,1]){C(x+i*w,.5*h,z,.055,h,.055,col);obstacle(x+i*w,z,.12,.12);rod(x+i*w,h,z,x+i*w,.09,z+s,.035,iron)}
    B(x,h,z,2*w+.1,.09,.11,col)
    for(let i=-6;i<=6;i++)rod(x+w*i/6,h,z,x+w*i/6,0,z+s,.013,roof)
    for(let j=0;j<=5;j++)B(x,h*j/6,z+s*(1-j/6),2*w,.018,.02,roof)
   }
   for(let side of [-1,1]){
    goal(21,6+side*8,1.04,1.04,side*.74,stripe)
    goal(-20,5+side*10,2.05,2.12,side*1.25,0xd04b3a)
   }
   B(-20,.013,5,16,.042,23,0xb3bfdf)
   for(let x of [-27.5,-12.5])B(x,.046,5,.1,.02,22,roof)
   for(let z of [-6,5,16])B(-20,.046,z,15,.02,.1,roof)
   for(let i=0;i<36;i++){const a=i*pi/18;B(-20+2.6*sin(a),.05,5+2.6*cos(a),.48,.014,.08,roof).rotation.y=a}
   for(let i=0;i<5;i++)D(-26+i*2,.026,11+sin(i),.59,.081,.32,0xcdd6f8)

   for(let x of [-3,3]){C(x,1.19,23,.076,2.38,.076,iron);B(x,2.38,23,.58,.24,.48,amber,glow);streetLights.register(heat(-33,2.14,20.5-x,18,5.8),0,Math.sign(x)*.29);halo(-33,2.36,20.5-x,1.45)}
  })
  parent=yard;owner=person(12.75,8.68,-2.36,0xa4372c,0x244068,.94,'stand',undefined,true,false,4)
  practicePuck=parent=group(21,.153,6,0,yard)
  C(0,0,0,.181,.115,.181,0x151827);C(0,.058,0,.149,.006,.149,0x303546)
  bake(practicePuck);skaters.push(practicePuck)
  for(const [x,z,a,c,h] of [[22,10,-2.4,0x204a9a,0xe85838],[19,3,.43,0x15765b,0xe0ac26]]){
   parent=yard
   const kid=person(x,z,a,c,h,.91)
   riders.push(kid);skaters.push(kid.root);kid.root.position.y=.182
   fitHockeyStick(kid)
   kid.root.children[1].position.y=-.085
   for(const leg of kid.legs){
    parent=group(0,-.494,.04,0,leg)
    for(const u of [-.09,.09])B(0,-.036,u,.05,.071,.05,iron)
    B(0,-.082,0,.037,.035,.37,roof);bake(parent)
   }
  }
  parent=yard;puck=group(3.35,.055,-19.33,0,yard);parent=puck
  C(0,.077,0,.209,.129,.209,0x171721);C(0,.07,0,.21,.018,.21,0x616071)
  bake(puck);puck.visible=false
  label(puck,'С.К.',0,.145,0,.29,.125,'#21212c','#ede4c2').rotation.x=-pi/2
  yard.updateMatrixWorld(true)
  cameraBlocks.push(...zone.cameraBlocks)
  for(const o of blocks)block(o.z-56,20.5-o.x,o.d*2,o.w*2)
  for(const [x,z,w,d,h] of [[0,42.25,2.8,33.5,.036],[21,6,14,20,.095],[-20,5,16,23,.057],[0,-4.22,6.2,1.9,.15],[0,-4.62,6.2,1.2,.22],[0,10,2.8,31,.036],[0,7,27,3.1,.036]]){
   block(z-56,20.5-x,d,w);obstacles.at(-1).kind=h
  }
  parent=yard;ball=parent=group(-18,.29,6,0,yard)
  const shell=new T.IcosahedronGeometry(.23,3),patch=new T.CircleGeometry(.091,5)
  obj(shell,0,0,0,1,1,1,0xfffaf0)
  const normals=new Map(),vertices=ico.attributes.position
  for(let i=0;i<vertices.count;i++){
   const n=new V().fromBufferAttribute(vertices,i).normalize()
   normals.set(n.toArray().join(','),n)
  }
  for(const n of normals.values()){
   const tile=obj(patch,n.x*.233,n.y*.233,n.z*.233,1,1,1,0x191c2b)
   tile.quaternion.setFromUnitVectors(new V(0,0,1),n)
   const pts=patch.attributes.position
   if(pts.getZ(1)===0)for(let j=1;j<pts.count;j++)pts.setZ(j,-.018)
  }
  bake(ball);shell.dispose();patch.dispose()
  dog=makeDog();dog.root.visible=false
  dog.root.position.set(-1.83,.025,34.6)
  dog.root.rotation.y=.48
  // Place the two infill buildings last. No changes to the original skyline or plantings.
  parent=scene
  function infill(x,z,sx,sz,a,bays,floors){
   const w=bays*2.48
   for(let step=0;step<96;step++){
    const X=x+step*sx,Z=z+step*sz
    // Inside the two district envelopes use the actual rear facade limits.
    
    if(trunks.some(k=>Math.hypot(k.x-X,k.z-Z)<w*.5+4))continue
    if(!reserveLot(X,Z,a,w+.65,6.1,true))continue
    at(X,0,Z,a,g=>{
     const h=2.65*floors+.52
     B(0,h/2,0,w,h,5.4,0x7f8094);B(0,.34,0,w+.17,.68,5.56,iron)
     B(0,h,0,w+.44,.22,5.86,roof)
     B(w*.24,h+.49,0,3.4,.9,2.2,0x67667c)
     for(let face=0;face<4;face++)at(0,0,0,face*pi/2,()=>{
      const count=face%2?2:bays,front=face%2?w/2:2.7
      for(let row=0;row<floors;row++){
       const y=1.72+row*2.65
       for(let i=0;i<count;i++){
        const u=2.48*(i-(count-1)/2),litRoom=(row*11+i*7+face*3)%17<5
        B(u,y,front+.045,1.52,1.44,.1,litRoom?0xffce8e:0x414e69,litRoom?glow:lit)
        B(u-.17,y,front+.12,.065,1.46,.06,0xa7a6b4)
        B(u,y-.76,front+.13,1.63,.09,.2,roof)
       }
      }
     })
     bake(g,false)
    })
    return
   }
  }
  infill(-6,74,.66,1,pi+.55,8,7)
  infill(48,70,.66,1,pi+.57,9,8)
  infill(50,-28,1,-.5,-1.1,7,6)
  seed=oldSeed;parent=prev
 }
 function makeDog(){
  let root=group(0,0,0,0,yard),legs=[],fur=0xb4652b,milk=0xffe5b3,dark=0x432e28
  root.scale.set(.56,.68,.71);shade(root,1.1,1.31)
  const body=parent=group(0,.47,0,0,root)
  D(0,0,0,.234,.247,.53,fur)
  D(0,.03,.31,.213,.231,.22,milk);bake(body)
  const neck=parent=group(0,.55,.315,0,root)
  C(0,.13,0,.174,.34,.174,fur);C(0,.13,0,.188,.07,.188,0x247052)
  D(0,.07,.19,.048,.056,.021,0xffc942);bake(neck)
  const head=parent=group(0,.32,0,0,neck)
  D(0,0,0,.285,.27,.258,fur);D(0,-.079,.173,.19,.144,.19,milk)
  D(0,-.047,.329,.092,.067,.071,ink)
  for(let s of [-1,1]){
   I(s*.17,.221,-.035,.109,.21,.093,dark).rotation.z=-s*.19
   D(s*.108,.026,.222,.043,.05,.032,ink)
  }
  bake(head)
  const tail=parent=group(0,.52,-.42,0,root)
  rod(0,0,0,0,.31,-.24,.082,fur);rod(0,.31,-.24,0,.51,-.21,.075,milk);bake(tail)
  for(let s of [-1,1])for(let n of [-1,1]){
   let leg=parent=group(.129*s,.47,.318*n,0,root)
   C(0,-.19,0,.066,.4,.066,fur);D(0,-.37,.025,.081,.083,.104,milk);bake(leg);legs.push(leg)
  }
  return {root,neck,head,tail,legs,gait:0}
 }
 function free(x,z,r){
  return (z<25?Math.abs(x)<31&&z>-24:Math.abs(x)<2&&z<38.5)&&!blocks.some(o=>Math.abs(x-o.x)<o.w+r&&Math.abs(z-o.z)<o.d+r)
 }
 function move(pos,dx,dz,r){
  if(free(pos.x+dx,pos.z,r))pos.x+=dx
  if(free(pos.x,pos.z+dz,r))pos.z+=dz
 }
 // Reuse a half-metre navigation grid only when the direct route is blocked.
 let cells,detour,nextPlan=0
 function clearLine(x,z,X,Z){
  const n=Math.ceil(Math.hypot(X-x,Z-z)*6)
  for(let i=1;i<=n;i++)if(!free(x+(X-x)*i/n,z+(Z-z)*i/n,.205))return false
  return true
 }
 function guide(d,x,z){
  if(clearLine(d.x,d.z,x,z)){detour=null;return [x,z]}
  if(detour&&t<nextPlan&&Math.hypot(detour[0]-d.x,detour[1]-d.z)>.31)return detour
  const W=128,N=W*W,X=i=>(i%W-64)/2,Z=i=>((i>>7)-49)/2
  if(!cells)cells=Uint8Array.from({length:N},(_,i)=>free(X(i),Z(i),.27)?1:0)
  const prev=new Int32Array(N),queue=new Int32Array(N)
  const start=(Math.round(d.z*2)+49)*W+Math.round(d.x*2)+64
  let best=start,cost=Infinity,tail=1
  queue[0]=start;prev[start]=-1
  for(let k=0;k<tail;k++){
   const i=queue[k],score=(X(i)-x)**2+(Z(i)-z)**2
   if(score<cost){cost=score;best=i;if(score<.13)break}
   for(const j of [i-1,i+1,i-W,i+W])if(cells[j]&&!prev[j]){
    prev[j]=i;queue[tail++]=j
   }
  }
  while(best!==start&&prev[best]!==start&&!clearLine(d.x,d.z,X(best),Z(best)))best=prev[best]
  nextPlan=t+.45
  return detour=[X(best),Z(best)]
 }
 function callDog(){
  if(!walkStory.has('second'))return
  if(stage!=='hidden')return
  modeDog='look';invite=0;way=0;detour=null
 }
 let noseTime=0
 function updateDog(dt){
  const d=dog.root.position,dist=(x,z)=>Math.hypot(q.x-x,q.z-z)
  const ice=q.x>14&&q.x<28&&q.z>-4&&q.z<16
  const rink=ice||dist(13,7)<4.6
  if(active&&stage==='hidden'&&modeDog==='follow'&&rink)callDog()
  let tx=q.x+1.26*sin(yaw)-.45*cos(yaw),tz=q.z+1.26*cos(yaw)+.45*sin(yaw)
  const gap=dist(d.x,d.z),search=active&&stage==='hidden'&&dist(3.35,-19.33)<5
  const close=search&&Math.hypot(d.x-3.35,d.z+19.33)<1.1
  const sniff=close||(!search&&modeDog==='follow'&&sin(t*1.22)>.72&&gap<3.8)
  if(active)yardAudio.dog(gap,sniff,modeDog);if(sniff&&!search){tx+=1.42*sin(t*.86);tz+=1.32*cos(t*.86)}
  if(!active){
   modeDog='follow'
   tx=-1.83;tz=34.6
  }
  let wait=false
  if(modeDog==='look'){
   tx=q.x;tz=q.z
   if(gap<2.3&&clearLine(d.x,d.z,q.x,q.z)){
    wait=true;invite+=dt
    if(invite>1.15){modeDog='lead';invite=0}
   }
  }
  if(modeDog==='lead'){
   if(gap>12&&!rink){modeDog='follow';invite=0}
   else{
    if(ice&&way>0){way=0;invite=0}
    ;[tx,tz]=route[way]
    if(gap>5.1||Math.hypot(tx-d.x,tz-d.z)<.52){
     if(way<route.length-1&&dist(tx,tz)<4.35&&gap<5.2){way++;invite=0}
     else{
      tx=q.x;tz=q.z;wait=true;invite+=dt
      if(rink&&invite>3.6)callDog()
     }
    }else invite=0
   }
  }
  if(active&&modeDog==='follow'&&!free(tx,tz,.21)){tx=q.x;tz=q.z}
  if(search){
   modeDog='follow';wait=close;tx=3.35;tz=-19.33
   if(!close&&dist(tx,tz)<1.7){
    const aim=Math.atan2(tx-q.x,tz-q.z)
    for(const a of [0,1,-1,1.57,-1.57]){
     const X=tx+.71*sin(aim+a),Z=tz+.71*cos(aim+a)
     if(free(X,Z,.21)&&dist(X,Z)>.7){tx=X;tz=Z;break}
    }
   }
  }
  noseTime=close? noseTime+dt:0
  if(noseTime>.86&&dog.neck.rotation.x>1.25){
   noseTime=0
   if(walkStory.puckStep('revealed','Пёс раскопал в снегу за школой шайбу.')){
    stage='revealed';puck.visible=true;say('Пёс раскопал что-то в снегу!')
   }
  }
  if(!wait)[tx,tz]=guide(d,tx,tz)
  let x=tx-d.x,z=tz-d.z,len=Math.hypot(x,z),pace=Math.min(len,dt*(gap>5?7:3.95))
  const ox=d.x,oz=d.z
  if(!search&&!wait&&gap<1.45&&gap>.01&&((q.x-d.x)*x+(q.z-d.z)*z)>0){
   const side=(q.x-d.x)*z-(q.z-d.z)*x>=0?1:-1
   x=(d.z-q.z)*side;z=(q.x-d.x)*side;len=gap
  }
  const running=!wait&&len>.39&&!(gap<1&&tx===q.x&&tz===q.z)
  // When calling, plant the paws before reversing, then step along the facing direction.
  const calling=modeDog==='lead'||modeDog==='look'
  if(calling){
   if(wait||running){
    let delta=Math.atan2(x,z)-dog.root.rotation.y
    delta=Math.atan2(sin(delta),cos(delta))
    if(Math.abs(delta)>2.8&&dog.turnSide)delta=dog.turnSide*Math.abs(delta)
    if(Math.abs(delta)>1)dog.turnSide=Math.sign(delta)
    else dog.turnSide=0
    dog.root.rotation.y+=clamp(delta,-dt*4.9,dt*4.9)
    pace*=clamp((.66-Math.abs(delta))/.56,0,1)
   }
  }
  if(running&&pace>0){
   if(calling)move(d,sin(dog.root.rotation.y)*pace,cos(dog.root.rotation.y)*pace,.2)
   else move(d,x/len*pace,z/len*pace,.2)
   if(!calling&&Math.hypot(d.x-ox,d.z-oz)<pace*.15){
    if(Math.abs(z)>Math.abs(x))move(d,(x>=0?1:-1)*pace,0,.2)
    else move(d,0,(z>=0?1:-1)*pace,.2)
   }
  }
  if(dist(d.x,d.z)<(search?.55:.83)){
   const base=Math.atan2(d.x-q.x,d.z-q.z)
   for(const r of [0,.46,-.46,.92,-.92,1.57,-1.57,2.3,-2.3,pi]){
    const radius=search?.57:.85,X=q.x+radius*sin(base+r),Z=q.z+radius*cos(base+r)
    if(free(X,Z,.18)){d.x=X;d.z=Z;break}
   }
  }
  const travelled=Math.hypot(d.x-ox,d.z-oz)
  walk+=Math.min(travelled*5.1,dt*16)
  dog.gait+=((travelled>.001?1:0)-dog.gait)*Math.min(1,dt*14)
  const a=(!active&&len<.4?.48:Math.atan2(x,z))-dog.root.rotation.y
  if(!calling)dog.root.rotation.y+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*9)
  dog.tail.rotation.y=sin(t*(wait?17:12))*(wait?1.05:.73)
  dog.head.rotation.z=wait?.24*sin(t*4):0
  dog.neck.rotation.x+=((sniff?1.45:.34)-dog.neck.rotation.x)*Math.min(1,dt*9)
  dog.head.rotation.x=sniff?-.48:wait?-.59:-.34+.055*sin(walk)
  dog.legs.forEach((l,i)=>{
   const phase=walk+(i===0||i===3?0:pi)
   l.rotation.x=.38*sin(phase)*dog.gait
   l.position.y=.47+.056*Math.max(0,cos(phase))*dog.gait
  })
  d.y=.025+surfaceAt(d.z-56,20.5-d.x)
 }
 function snow(r=0){
  const inside=(x,z,w,h)=>Math.abs(q.x-x)<=w+r&&Math.abs(q.z-z)<=h+r
  return !inside(21,6,7,10)&&!inside(0,-4.2,3.2,1.1)&&!inside(11.95,-6,1.04,13)&&!inside(7.76,-19.45,5,1)&&q.z>-24+r&&Math.abs(q.x)<31-r
 }
 function prompt(){
  if(air||angel>=0||packing||flightBall)return ''
  if(Math.hypot(q.x-ball.position.x,q.z-ball.position.z)<1.42)return 'Ударить по мячу'
  if(walkStory.has('second')&&stage==='revealed'&&Math.hypot(q.x-3.35,q.z+19.33)<1.74)return 'Поднять шайбу'
  if(resting)return 'Сыграем в хоккей 2×2?'
  if(!walkStory.has('final82')&&Math.hypot(q.x-12.75,q.z-8.68)<2.25)return walkStory.has('second')&&stage==='found'?'Вернуть шайбу Серёже':'Заговорить с Серёжей'
  if(Math.abs(q.x)<2.4&&q.z< -2.6&&q.z> -6)return 'Заглянуть в фойе'
  return ''
 }
 function say(line){msg=line;expire=t+4.2}
 function act(){
  const what=prompt()
  if(!what||air)return
  if(what==='Сыграем в хоккей 2×2?'){hockey.open();return}
  if(what==='Ударить по мячу'){
   velocity.set(ball.position.x-q.x,0,ball.position.z-q.z)
   if(velocity.length()<.18)velocity.set(-cos(angle),0,sin(angle))
   velocity.setLength(10);velocity.y=2.6;return
  }
  if(what==='Вернуть шайбу Серёже'||what==='Заговорить с Серёжей'){
   const first=stage==='found'&&walkStory.has('second')
   if(!first)callDog()
   const finish=()=>{if(first&&walkStory.puckStep('returned','Вернул шайбу Серёже Котову. На ПК-03 в «Базе» открыть D → GAMES → Dave и на заставке набрать ROOM13.'))stage='returned';return !first||stage==='returned'}
   expire=0
   walkStory.talk(first?[["Ты","Серёг, это твоя?"],["Серёжа","О, моя! А я думал, потерял насовсем. Спасибо! Хочешь кое-что по секрету узнать?"],["Серёжа","В компьютерном клубе «База» садись за третий комп. Запоминай: диск D, папка GAMES, игра Dave. На заставке набери ROOM13. Я пробовал, но дальше первой комнаты не прошёл."],["Серёжа","Ну что, погоняем шайбу?"]]:[["Серёжа","О, привет! В хоккей с нами будешь?"]],finish,'В другой раз',['Играть в хоккей',()=>{if(finish())hockey.open()}])
   return
  }
  if(what==='Заглянуть в фойе'){say('На двери записка: «Каникулы». В гардеробе кто-то оставил шарф.');return}
  if(what!=='Поднять шайбу'||stage!=='revealed'||!walkStory.puckStep('found','Поднял шайбу с инициалами «С. К.».')){say('Не удалось сохранить. Попробуй ещё раз.');return}
  stage='found';puck.visible=false;modeDog='follow'
  walkStory.talk([["Ты","Ого, шайба! С. К. — Серёгина, что ли?"]])
 }
 function info(){
  const a=prompt()
  return t<expire?msg:a&&!air?'E · '+a:''
 }
 function frame(dt){
  q.set(20.5-p.z,p.y,p.x+56)
  updateRink(dt);if(active)yardAudio.rink(q,riders,resting)
  flurry.position.set(Math.min(0,p.x+6),0,Math.max(0,p.z-10))
  if(!active&&p.x< -17.7){
   active=true;world.enter('school');expire=0;modeDog='follow'

  }else if(active&&p.x>=-17.7){
   active=false;world.enter('courtyard');modeDog='follow'
  }
  owner.root.visible=!walkStory.has('final82');dog.root.visible=owner.root.visible&&walkStory.has('second')
  puck.visible=dog.root.visible&&stage==='revealed'
  if(!active){
   if(dog.root.visible&&(Math.hypot(dog.root.position.x+1.83,dog.root.position.z-34.6)>.39||dog.gait>.005))updateDog(dt)
   return
  }
  if(dog.root.visible)updateDog(dt)
  owner.body.rotation.y=sin(t*1.5)*.13
  owner.gaze.rotation.y=.38*sin(t*.9);owner.gaze.rotation.x=.09*sin(t*2);owner.arms[0].rotation.x=-.24-.62*Math.max(0,sin(t*1.33))**4
  if(velocity.lengthSq()>.001){
   const b=ball.position
   velocity.y-=12*dt;b.addScaledVector(velocity,dt)
   if(b.y<=.29){b.y=.29;velocity.y=Math.abs(velocity.y)>.65?-.32*velocity.y:0}
   for(const [k,lo,hi] of [['x',-27.5,-12.5],['z',-5.65,15.65]]){
    if(b[k]<lo||b[k]>hi){b[k]=clamp(b[k],lo,hi);velocity[k]*=-.45}
    velocity[k]*=Math.exp(-(b.y>.29?.3:1.52)*dt)
   }
   ball.rotation.x+=velocity.z*dt/.23;ball.rotation.z-=velocity.x*dt/.23
  }
 }
 function returnHome(clean){
  active=false;resting=declined=false;expire=0;modeDog='follow';detour=null
  dog.root.position.set(-1.83,.025,34.6)
  if(clean){
   stage='hidden';noseTime=0;dog.root.visible=puck.visible=false;ball.position.set(-18,.29,6);velocity.set(0,0,0);glide=0
  }
 }
 return {makeDog,gather82(v){owner.root.visible=!v;dog.root.visible=!v&&walkStory.has("second")},get hasPuck(){return stage==='found'},get outsideKids(){return [owner,...riders]},returnHome,get active(){return active},act,frame,build,info,snow,resumeSkating,yard,skaters,get dogRoot(){return dog.root}}
}
