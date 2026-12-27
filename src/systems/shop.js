'use strict';
function createShop(storage){
function capSet(){
 const set=new T.Group()
 for(const pink of [true,false]){
  const c=document.createElement('canvas');c.width=c.height=512
  const q=c.getContext('2d'),gold='#ffbe22'
  q.fillStyle=pink?'#d01857':'#16152a';q.fillRect(0,0,512,512)
  q.fillStyle=gold;q.fillRect(0,0,512,33);q.fillRect(0,473,512,39)
  for(const x of [0,256,512]){
   q.save();q.translate(x,0)
   const circle=(x,y,r,col)=>{q.fillStyle=col;q.beginPath();q.arc(x,y,r,0,2*Math.PI);q.fill()}
   const label=(str,y,col,size)=>{q.fillStyle=col;q.font='italic 900 '+size+'px Arial';q.textAlign='center';q.lineWidth=8;q.strokeStyle='#261527';q.strokeText(str,0,y,171);q.fillText(str,0,y,171)}
   q.scale(.67,1)
   circle(0,157,108,gold)
   if(pink){
    circle(0,148,78,'#ffdc9a');circle(-26,136,12,'#392032');circle(26,136,12,'#392032')
    label('★',221,'#e02a28',77);label('Chupa',293,gold,65);label('CAPS',378,'#fff4c2',94);label('10 CAPS',443,'white',34)
   }else{
    circle(0,157,93,'#d64b1b')
    q.fillStyle='#151124';q.fill(new Path2D('M-73 225 Q-91 154 5 124 L-54 94 L-15 99 L-30 63 L24 98 L84 148 L41 159 L22 144 Q-42 204 60 236 Z'))
    circle(24,122,6,gold)
    q.scale(1.48,1)
    q.fillStyle='#100f19';q.fillRect(-103,267,206,202)
    q.fillStyle='#ffab20';q.fillRect(-99,269,198,5);q.fillRect(-99,459,198,5)
    label('MORTAL',355,'#ffe18b',96);label('KOMBAT',445,'#ffc441',96)
   }
   q.restore()
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const h=pink?.274:.242,x=pink?-.074:.072
  const tube=new T.Mesh(new T.CylinderGeometry(.061,pink?.057:.061,h,32),new T.MeshLambertMaterial({map}))
  tube.position.set(x,h/2,0);set.add(tube)
  const lid=new T.Mesh(pink?new T.SphereGeometry(.062,24,10,0,Math.PI*2,0,Math.PI/2):new T.CylinderGeometry(.059,.059,.017,24),new T.MeshLambertMaterial({color:0x26212b}))
  lid.position.set(x,h,0);set.add(lid)
  if(pink){
   const rim=new T.Mesh(new T.CylinderGeometry(.063,.062,.023,24),new T.MeshLambertMaterial({color:0xe9b72a}))
   rim.position.set(x,h-.011,0);set.add(rim)
   const catchTab=new T.Mesh(new T.BoxGeometry(.026,.018,.009),lid.material)
   catchTab.position.set(x,h,.062);set.add(catchTab)
  }
 }
 return set
}
function wrapper(i){
 if(i===8)return capSet()
 const c=document.createElement('canvas'),q=c.getContext('2d')
 c.width=i===5?1024:512;c.height=512
 function rect(color,x,y,w,h){q.fillStyle=color;q.fillRect(x,y,w,h)}
 function type(str,x,y,size,color,width,outline){
  q.font='900 '+size+'px Arial';q.textAlign='center';q.lineJoin='round'
  if(outline){q.strokeStyle=outline;q.lineWidth=10;q.strokeText(str,x,y,width)}
  q.fillStyle=color;q.fillText(str,x,y,width)
 }
 function disc(x,y,r,color){q.fillStyle=color;q.beginPath();q.arc(x,y,r,0,2*Math.PI);q.fill()}
 const W='#fffaf0',K='#211925',R='#e52819',Y='#ffdf26'
 let geo
 if(i===5){
  // Sphere UV centre faces +Z after rotation. Narrow crown, fuller base.
  geo=new T.SphereGeometry(1,32,22)
  const p=geo.attributes.position
  for(let n=0;n<p.count;n++){
   const y=p.getY(n),r=.119*(1-.18*y)
   p.setXYZ(n,p.getX(n)*r,.171+.17*y,p.getZ(n)*r)
  }
  geo.rotateY(-Math.PI/2);geo.computeVertexNormals()
  rect(W,0,0,1024,512)
  for(let x=0;x<1024;x++)rect('#ee431d',x,316+6*Math.sin(x*Math.PI/32)+27*Math.pow(Math.max(0,Math.cos((x-398)*Math.PI/128)),30),1,220)
  for(const x of [0,512,1024]){
   rect('#1767bb',x-59,146,118,44)
   type('+ MILK',x,165,19,W,108);type('− COCOA',x,185,18,W,108)
   type('K',x-104,245,70,K,52);type('inder',x+25,245,70,R,208)
   type('SURPRISE',x,284,42,W,258,K)
   type('20 g NET',x,307,17,K,105)
   type('MILK CHOCOLATE',x,353,15,W,155)
   for(let j=0;j<30;j++)rect(K,x+166+3*j,210,1+j%3,72)
   for(let j=0;j<6;j++)rect('#b74a36',x-236,216+11*j,70-j%3*8,4)
  }
 }else{
  const [w,h,d,bg]=[[.287,.096,.066,'#1534a0'],[.287,.098,.073,R],[.198,.272,.027,'#ff9628'],[.208,.182,.087,Y],[.208,.18,.087,'#2248ae'],null,[.287,.116,.074,'#bceaef'],[.269,.215,.023,'#95bc21'],[.163,.288,.046,'#123659'],[.203,.155,.084,'#2a6ec0']][i]
  geo=new T.BoxGeometry(w,h,d);geo.translate(0,h/2,0)
  rect(bg,0,0,512,512)
  switch(i){
   case 0:type('Cadbury',300,105,72,W,200);type('Wispa',256,397,320,R,434,W);break
   case 1:rect(Y,0,126,512,251);type('Cadbury',230,100,85,W,240);type('PICNIC',230,332,231,K,414);rect(K,455,0,36,512);break
   case 2:disc(225,435,150,'#ed4d16');disc(344,407,113,'#ffcb46');type('Yupi',256,194,198,R,440,W);type('ПЕРСИК',256,271,60,'#116c35',375,W);break
   case 3:for(let j=0;j<24;j++)rect((j+Math.floor(j/6))%2?K:W,326+j%6*24,25+24*Math.floor(j/6),24,24)
    type('kent',123,115,79,'#177141',172);type('Turbo',252,332,224,R,452,K);type('SUPER BUBBLE GUM',256,423,42,K,436);break
   case 4:type('♥ ♥',256,222,157,'#ff4665',340,W);type('Love is…',256,394,128,Y,442);break
   case 9:rect(W,0,110,512,268);type('BOOMER',256,290,123,R,453,Y);break
   case 6:rect('#badb52',0,245,512,267);type('KOUKOU',255,221,188,Y,415,K);type('ROUKOU',255,422,188,Y,415,K);break
   case 7:type('EUROPA 96',256,137,96,R,453,W);disc(325,292,100,W);disc(325,292,42,K);rect(Y,15,405,247,82);type('PANINI',139,469,56,R,223);break
  }
  for(let x of [0,482])for(let y=0;y<512;y+=18)rect('#0002',x,y,30,6)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.Mesh(geo,new T.MeshLambertMaterial({map}))
}

 const hall=new T.Scene(),eye=new T.PerspectiveCamera(55,1,.035,50),walls=[],people=[],items=[]
 const goods=[
 ['Wispa',0,0x393084,'Пористый шоколад в синей обёртке'],
 ['Picnic',0,0x852553,'Шоколад, орехи и вафля'],
 ['Yupi',0,0xe67c24,'Из одного пакетика — целый кувшин!'],
 ['Turbo',2,0xffc43e,'Вкладыш с машиной'],
 ['Love is…',2,0x3157bf,'Вкладыш с историей'],
 ['Kinder Surprise',8,0xe44024,'Игрушка в капсуле'],
 ['Koukou Roukou',3,0x9c4135,'Вафля с наклейкой'],
 ['Наклейки',3,0x428269,'Пакетик наклеек'],
 ['Кэпсы',4,0x653e91,'Chupa Caps и Mortal Kombat'],['Boomer',2,0x2a6ec0,'Жевательная резинка']]
 goods.forEach((product,i)=>{product[1]=[7,7,1,1,1,1,0,0,0,2][i]})
 const paint=[0xbb4833,0xecac42,0x8b4333,0x426f70,0xf4dca5,0x6897af]

 world.register('shop',{scene:hall,bounds:{minX:-3.57,maxX:4.37,minZ:-.22,maxZ:3.48}})
 const data=storage.importJSON('shop.v1','dvor.shop.test1')
 let present=[0,1,2].includes(data?.present)?data.present:null
 let choosing=false
 let turbo=data?.turbo||{slot:0,gift:false,found:false}
 const ferrari=()=>counts['0-51']>0
 function needsCard(){return !turbo.found&&!ferrari()&&!walkStory.has('flash81')&&!turbo.slot}
 function giftAvailable(){return wallet===0&&walkStory.has('asked81')&&!turbo.gift&&needsCard()}
 function trade81(patch,accept){
  if(!ferrari())return false
  counts['0-51']--;turbo.found=true
  if(!save(patch)){counts['0-51']++;return false}
  accept();return true
 }
 let counts=data?.counts||{},serial=data?.serial||0
 let built=false,state='',idx=3,wallet=Number.isInteger(data?.wallet)?data.wallet:0,owned=data?.owned||{},last='',notice='',expiry=0,hand,clerk,previous,elapsed=0
 let yardNoteTaken=data?.yardNoteTaken===true
 function takeYardNote(){
  if(yardNoteTaken)return false
  const latest=storage.json('shop.v1')
  if(latest?.yardNoteTaken){yardNoteTaken=true;return false}
  wallet++;yardNoteTaken=true
  if(save())return true
  wallet--;yardNoteTaken=false
  return false
 }
 let tapes=data?.tapes||storage.json('rental.v1')||[]
 function rent(id,price){
  if(tapes.includes(id))return 'Кассета уже в карманах.'
  if(wallet<price)return 'Не хватает денег.'
  tapes.push(id);wallet-=price
  if(save())return ''
  tapes.pop();wallet+=price
  return 'Не удалось сохранить. Деньги остались у тебя.'
 }
 function save(extra={}){ return storage.write({...extra,'shop.v1':JSON.stringify({version:1,present,turbo,tapes,wallet,owned,counts,serial,rubleTest:true,yardNoteTaken})})}
 function sodaPoster(){
 const c=document.createElement('canvas');c.width=900;c.height=740
 const q=c.getContext('2d')
 q.fillStyle='#fff3cd';q.fillRect(0,0,900,740)
 q.beginPath();q.rect(13,13,874,714);q.clip()
 for(let i=0;i<38;i++){
 q.fillStyle=i%2?'#122878':'#193e9f';q.beginPath();q.moveTo(624,405)
 for(let j of [i,i+1])q.lineTo(624+1100*cos(j*pi/19),405+1100*sin(j*pi/19))
 q.fill()
 }
 function circle(x,y,r,col){q.fillStyle=col;q.beginPath();q.arc(x,y,r,0,7);q.fill()}
 function label(txt,x,y,size,col,border){
 q.font='italic 1000 '+size+'px Arial';q.lineWidth=size*.09;q.lineJoin='round'
 if(border){q.strokeStyle=border;q.strokeText(txt,x,y)}
 q.fillStyle=col;q.fillText(txt,x,y)
 }
 circle(680,415,270,'#ff462e');circle(680,415,236,'#ffba24')
 for(let i=0;i<54;i++)circle(440+450*sin(i*22),395+300*cos(i*5),4+9*(i%3),'#fff5bc88')
 q.save();q.translate(35,168);q.rotate(-.108)
 label('ЛОВИ',0,0,138,'#fff9d8','#0b1648');label('ВОЛНУ!',0,134,130,'#ffe43e','#0b1648')
 label('НОВЫЙ ВКУС',12,210,47,'#ffffff');q.restore()
 q.save();q.translate(640,361);q.rotate(.245)
 let g=q.createLinearGradient(-108,0,108,0)
 ;['#be2318','#f85812','#ff9c24','#fd5814','#b51c12'].forEach((v,i)=>g.addColorStop(i/4,v))
 q.fillStyle=g;q.fillRect(-106,-229,212,453)
 for(let y of [-229,224]){q.fillStyle='#b0cee2';q.fillRect(-106,y-8,212,16);q.fillStyle='#fff';q.fillRect(-102,y-5,204,5)}
 circle(0,10,102,'#173388');label('БАХ!',-97,33,75,'#fff6b2','#172054')
 circle(0,150,52,'#fff6d3');circle(0,150,46,'#ffb218')
 for(let i=0;i<8;i++){q.strokeStyle='#fff6d3';q.lineWidth=3;q.beginPath();q.moveTo(0,150);q.lineTo(47*cos(i*pi/4),150+47*sin(i*pi/4));q.stroke()}
 q.restore()
 q.fillStyle='#ef3422';q.fillRect(0,620,900,114);label('АПЕЛЬСИН  •  0,33 Л',84,700,69,'#fffad5')
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const poster=new T.Mesh(new T.PlaneGeometry(1.84,1.51),new T.MeshBasicMaterial({map}))
 poster.position.set(-4.62,1.8,2.2);poster.rotation.y=pi/2;hall.add(poster)
}
function compactRadio(cream){
 at(4.48,0,-2.98,-.52,()=>{
 B(0,.57,0,.69,1.14,.47,0x75412f)
 B(0,1.16,0,.73,.05,.51,0xad6840)
 B(0,.6,.24,.57,.94,.02,0x945235)
 D(.19,.66,.27,.032,.032,.032,cream)
 B(0,1.36,0,.55,.35,.21,0x35313b)
 B(0,1.45,.109,.47,.054,.012,0xffb756,glow)
 for(let i=0;i<7;i++)B(-.078,1.237+i*.024,.11,.29,.012,.013,steel)
 for(let i=0;i<2;i++)C(.166,1.26+i*.095,.12,.04,.033,.04,cream).rotation.x=pi/2
 rod(.2,1.53,0,.31,1.91,0,.009,steel)
 })
}

// The storefront camera first needs this geometry a few steps from the entrance.
let building=null,resumeParent
function buildPart(){
 if(built)return
 if(!building)building=buildWindow()
 const saved=parent
 try{
  parent=resumeParent||hall
  if(building.next().done&&!built)throw Error('Incomplete storefront')
  resumeParent=built?null:parent
  if(built)building=null
 }
 finally{parent=saved}
}
function make(){while(!built)buildPart()}
function* buildWindow(){
 const oak=0xa6643f,cream=0xf3ddbe,wall=0x81a09b,trim=0x653f34
 hall.add(new T.HemisphereLight(0xfff6e6,0xffd4bc,1.92))
 let lamp=new T.DirectionalLight(0xffedd6,1.24);lamp.position.set(3,8,4);hall.add(lamp)
 for(let x of [-2,2]){let light=new T.PointLight(0xffcf80,5,5);light.position.set(x,2.9,-.46);hall.add(light)}
 const glassPane=new T.MeshBasicMaterial({transparent:true,opacity:.085,depthWrite:false,vertexColors:true})
 const decor=parent=group(0,0,0,0,hall)
 B(0,-.077,0,10.3,.14,8.4,0x836864)
 for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)B(i*.6,-.023,j*.6,.588,.046,.588,(i+j)%2?0xcba995:0xd3b4a3)
 for(let x of [-2.42,2.42]){
 B(x,3.24,-.38,2.21,.13,.47,cream);B(x,3.16,-.38,2.14,.05,.41,0xfff6da,glow)
 }
 B(0,3.58,0,10.2,.15,8.2,cream)
 for(let x of [-3.45,-1.1,1.25]){
 B(x,1.41,-3.65,2.29,2.71,.4,trim)
 for(let j=0;j<6;j++){
 let y=.29+.42*j
 B(x,y,-3.42,2.3,.06,.48,oak)
 for(let i=-4;i<=4;i++){
 let X=x+i*.24,h=.23+.086*cos(j+i*.23),tint=paint[(j*3+Math.floor((i+4)/3))%6]
 if(x===-1.1){C(X,y+.167,-3.32,.105,.27,.105,tint);C(X,y+.29,-3.32,.106,.024,.106,cream)}
 else B(X,y+.054+h/2,-3.31,.208,h,.19,tint)
 B(X,y+.175,-3.202,.136,.071,.012,cream)
 }}
 shopPrint(hall,x< -2?'БАКАЛЕЯ':x<0?'КОНСЕРВЫ':'МАКАРОНЫ',x,2.8,-3.26,1.82,.31,'#493222','#f9dfb9')
 }
 shopTrim(0,3.14,-3.28,8.6)
 B(3.56,1.22,-3.82,1.65,2.44,.17,trim);B(3.56,1.18,-3.7,1.48,2.36,.13,0x978466)
 D(3.05,1.07,-3.58,.07,.07,.07,ink)
 shopPrint(hall,'СЛУЖЕБНОЕ',3.56,1.78,-3.61,1.21,.27,'#302421','#f2ddbc')
 yield
 // Bread rack by the left window.
 at(-4.51,0,-.58,pi/2,()=>{
 B(0,1,0,2.38,2,.13,oak)
 for(let j=0;j<4;j++){
 B(0,.33+j*.43,.31,2.42,.084,.65,trim)
 for(let i=-2;i<=2;i++){
 D(i*.456,.52+j*.43,.35,.229,.159,.291,j%2?0xcb7435:0xf3ab4b)
 for(let k of [-1,0,1])B(i*.456,.66+j*.43,.35+k*.084,.17,.021,.035,cream).rotation.y=.4
 }}
 })
 shopPrint(hall,'ХЛЕБ',-4.35,2.12,-.58,1.36,.32,'#513425','#ffe3b4',pi/2)
 compactRadio(cream);sodaPoster();yield
 // Main counter and scales.
 B(.18,.52,-1.15,7.39,1.04,.95,oak)
 for(let i=0;i<25;i++)B(-3.46+i*.30,.48,-.67,.024,.94,.02,trim)
 B(.18,.12,-.643,7.4,.16,.05,trim)
 B(-1.55,1.07,-1.15,4,.11,1.03,cream)
 B(-1.43,1.19,-1.21,.73,.15,.51,blue)
 C(-1.43,1.54,-1.17,.35,.18,.35,blue).rotation.x=pi/2
 C(-1.43,1.54,-1.068,.283,.02,.283,cream).rotation.x=pi/2
 rod(-1.43,1.4,-1.049,-1.54,1.69,-1.049,.014,red)
 B(-1.43,1.91,-1.18,.68,.04,.43,steel)
 // Recessed glass case and open samples on its rim.
 B(2.15,.61,-.627,3.5,.81,.04,trim)
 for(let y of [.28,.64,1.02]){
 B(2.15,y,-.385,3.55,.054,.56,cream)
 if(y<1)for(let i=0;i<14;i++){
 let x=.555+i*.245
 if(i<10){for(let j=0;j<2;j++)B(x,y+.067+.073*j,-.37,.214,.068,.32,paint[(i+2*Math.floor(y*2))%6])}
 else{C(x,y+.115,-.37,.112,.154,.115,cream);D(x,y+.214,-.37,.044,.037,.044,red)}
 }}
 for(let x of [.398,2.15,3.9])B(x,.65,-.1,.037,.81,.037,steel)
 B(2.15,1.079,-.81,3.52,.065,1.42,cream)
 const glass=new T.Mesh(new T.PlaneGeometry(3.5,.71),new T.MeshBasicMaterial({color:0xa0ddff,transparent:true,opacity:.17,depthWrite:false}));glass.position.set(2.15,.65,-.099);hall.add(glass)
 B(3.49,1.275,-1,.63,.29,.52,0xd5bb9a);B(3.49,1.495,-1.09,.53,.18,.21,cream);B(3.49,1.49,-.974,.45,.1,.02,ink)
 for(let i=0;i<goods.length;i++){
 let [name,price,color]=goods[i],x=i===9?.346:.65+i*.304
 let g=group(x,1.115,-.365,0,hall);items.push(g)
 yield;g.add(wrapper(i))
 if(i!==8)for(let j=0;j<3;j++)B(x,1.169+j*.054,-.61,.255,.048,.18,color)
 }
 shopPrint(hall,'Turbo',1.73,1.663,-.738,.76,.245,'#d02415','#ffcf41')
 shopPrint(hall,'Love is…',1.73,1.441,-.736,.76,.198,'#ffcc31','#214ca2')
 B(1.73,1.539,-.77,.805,.5,.06,trim)
 C(2.54,1.246,-.91,.103,.27,.103,oak)
 for(let j=-3;j<=3;j++){let x=2.54+.076*j,y=1.69-.023*j*j;rod(2.54,1.24,-.91,x,y,-.91,.011,white);D(x,y,-.91,.066,.066,.066,paint[j+3]||red)}
 // Small fir by the window.
 for(let j=0;j<3;j++){
 obj(cone,4.08,.59+.42*j,2.84,.62-.122*j,.99,.62-.122*j,0x1c604b)
 for(let i=0;i<9;i++)D(4.08+(.53-.11*j)*sin(i*.7),.29+.42*j+.05*sin(i),2.84+(.53-.11*j)*cos(i*.7),.064,.069,.064,i%2?0xffbf36:0xe23139,glow)
 }
 D(4.08,2,2.84,.11,.14,.11,0xffce42,glow)
 yield;bake(decor,false);yield
 for(let i=0;i<4;i++){
 let w=parent=group(0,0,0,i*pi/2,hall);walls.push(w)
 let z=i%2?-4.84:-3.96,width=i%2?8:9.8
 if(i===2){
 B(0,.15,z,width,.3,.12,wall)
 B(0,2.82,z,width,1.56,.12,cream)
 for(let a of [-1,1])B(a*.91,1.18,z,.31,1.78,.12,wall)
 for(let side of [-1,1])B(side*4.27,1.18,z,1.26,1.78,.12,wall)
 }else{
 B(0,1.77,z,width,3.6,.12,wall);B(0,2.96,z+.064,width,1.06,.02,cream)
 }B(0,.112,z+.079,width,.224,.04,trim)
 if(i===2){
 B(0,.52,z+.12,1.86,1.04,.16,0x295457)
 B(0,2.27,z+.12,1.86,.64,.16,0x295457)
 for(let a of [-1,1])B(a*.7925,1.495,z+.12,.275,.95,.16,0x295457)
 B(.72,.94,z+.25,.06,.31,.1,0xffbf67)
 B(0,1.495,z+.13,1.31,.95,.018,0xafdfff,glassPane)
 for(let a of [-1,1])B(a*2.35,1.18,z+.1,2.61,1.77,.016,0xb9e5ff,glassPane)
 shopPrint(w,'ВЫХОД',0,2.75,z+.12,1.27,.25,'#ffffff','#216459')
 for(let s of [-1,1]){
 for(let a of [-1,1]){
 B(s*2.35+a*1.263,1.2,z+.12,.09,1.8,.17,cream)
 B(s*2.35,1.2+a*.85,z+.12,2.77,.08,.17,cream)
 }
 B(s*2.35,1.2,z+.232,.054,1.71,.04,cream)
 B(s*2.35,.334,z+.2,2.82,.09,.42,cream)
 shopTrim(s*2.35,2.08,z+.24,2.46)
 for(let k=0;k<2;k++){
 let y=.54+.46*k
 B(s*2.35,y,z+.36,2.45,.045,.27,trim)
 for(let j=-5;j<=5;j++){
 const x=s*2.35+j*.21,h=.20+.05*cos(j*3+k)
 B(x,y+.022+h/2,z+.36,.16,h,.16,paint[(j+5+k*2)%6])
 for(let f of [-1,1])B(x,y+.12,z+.36+f*.082,.115,.056,.008,cream)
 }}
 for(let j of [-1,1])for(let n=0;n<3;n++)B(s*2.35+j*.55,1.24+j*.18,z+.25,.37,.023,.018,white,glow).rotation.z=n*pi/3
 }}
 if(i===1){for(let j=0;j<11;j++)B(-2.94+j*.146,.48,z+.2,.092,.63,.19,cream)}
 bake(w,false);yield
 }
 parent=hall;clerk=person(-.36,-1.98,0,0x69579b,0xf9ebdc,1.29,'stand',undefined,true,false,'nina')
 clerk.root.position.y=.185
 parent=group(0,0,0,0,clerk.body)
 for(let s of [-1,1]){
 B(.108*s,.93,.24,.185,.142,.043,0xfff6eb).rotation.z=s*.5

 }
 for(let i=0;i<3;i++)D(0,.67+.08*i,.26,.014,.014,.014,cream)
 bake(parent,false)
 clerk.arms.forEach(a=>a.rotation.x=-1.31)
 parent=hall;people.push(neighbours(-3.12,.51,-1.24,0x582e35,0xbf7055,true,0,true))
 parent=hall;people.push(person(3.08,1.72,1.94,0x92483a,0x224684,.95,'stand',undefined,true,false,1))
 parent=hall;people.push(person(4.14,1.31,-1.2,0x23766d,0xefd593,.93,'stand',undefined,true,false,2))
 hand=group(-.13,1.169,-.78,0,hall)
 for(const g of items)hand.add(g.children[0].clone())
 bags=[checkoutBag(0),checkoutBag(1)];hand.add(...bags);peasCan=new T.Group();hand.add(peasCan);parent=peasCan
 C(0,0,0,.082,.145,.082,0x669b48);C(0,.075,0,.084,.018,.084,0xd1cfc3);C(0,-.075,0,.084,.017,.084,0xb2b9ba)
 B(0,.008,.078,.128,.066,.012,0xd8dfad);for(let i=-1;i<=1;i++)D(i*.031,.012,.087,.012,.012,.009,0x54873f)
 bake(peasCan,false);peasCan.visible=false
 parent=scene;built=true
}
let shoulder,peasCan,peasScan=false
let portal
const doorway=new T.PerspectiveCamera()
function* prepareWindow(){
 while(!built){buildPart();yield}
 if(!portal)portal=new T.WebGLRenderTarget(1536,384)
 const maps=new Set(),materials=new Map()
 hall.traverseVisible(o=>{
  const m=o.material
  if(!m)return
  if(m.map)maps.add(m.map)
  const key=[m.type,m.side,m.vertexColors,!!m.map,m.transparent,!!o.isInstancedMesh].join()
  if(!materials.has(key))materials.set(key,o)
 })
 for(const obj of materials.values()){
  const prior=renderer.getRenderTarget()
  try{renderer.setRenderTarget(portal);renderer.compile(obj,doorway,hall)}
  finally{renderer.setRenderTarget(prior)}
  yield
 }
 for(const map of maps){if(map.image)renderer.initTexture(map);yield}
}
function preview(){
 const distance=22.405-cam.position.z
 if(cam.getWorldDirection(viewDir).z<-.6||distance<.06||distance>24||Math.abs(cam.position.x-3)>distance*3+4)return
 if(!built)make()
 if(!portal)portal=new T.WebGLRenderTarget(1536,384)
 if(shopPane.material.map!==portal.texture){
 shopPane.material.map=portal.texture;shopPane.material.needsUpdate=true
 }
 const x=3-cam.position.x,y=cam.position.y-.48
 doorway.position.set(x,y,3.83+distance)
 const k=1+.025/distance
 doorway.projectionMatrix.makePerspective((-3.7-x)*k,(3.7-x)*k,(2.12-y)*k,(.28-y)*k,distance+.025,70)
 doorway.projectionMatrixInverse.copy(doorway.projectionMatrix).invert()
 const saved=renderer.getRenderTarget()
 try{renderer.setRenderTarget(portal);renderer.render(hall,doorway)}
 finally{renderer.setRenderTarget(saved)}
}
const outsideEye=cam.clone()
function drawHall(){
 // The interior faces the opposite direction to the courtyard.
 if(eye.getWorldDirection(viewDir).z>-.91){
 outsideEye.position.set(3-eye.position.x,.48+eye.position.y,25.98-eye.position.z)
 outsideEye.quaternion.copy(eye.quaternion)
 outsideEye.rotateOnWorldAxis(upAxis,pi)
 outsideEye.aspect=eye.aspect;outsideEye.fov=eye.fov;outsideEye.updateProjectionMatrix()
 const a=shopHouse.visible,b=shopExterior.visible,clear=renderer.autoClear
 try{
 shopHouse.visible=shopExterior.visible=false
 renderer.render(scene,outsideEye)
 renderer.autoClear=false;renderer.clearDepth();renderer.render(hall,eye)
 }finally{shopHouse.visible=a;shopExterior.visible=b;renderer.autoClear=clear}
 }else renderer.render(hall,eye)
}
const viewDir=new V(),upAxis=new V(0,1,0)
const talks=[
 ['Продавщица',[['Тёть Нин, а вы по весу умеете угадывать, где пингвин?','Умею. Только у меня вчера три бегемота подряд было.'],['А можно мне жвачку с гоночной машиной?','Если б я сквозь фантик видела, я бы в лотерею играла!']]],
 ['Бабушка',[['А зачем вы батон щупаете?','Проверяю, свежий ли. А ты чего?','А я так киндеры проверяю.'],['Тебя за хлебом послали?','Ага. А как вы догадались?','Да ты уже пять минут у жвачек стоишь.']]],
 ['Мишка',[['Смотри, у меня «Ламборгини»!','А почему она мокрая?','Да я её в варежке нёс.'],['Ты чего тут стоишь?','Греюсь. Дома если увидят, обратно уже не выпустят.']]],
 ['Ленка',[['Слышишь, как гремит? Там точно игрушка!','А в прошлый раз?','В прошлый раз я его прямо в кармане раздавила.'],['У тебя сколько пингвинов?','Четыре. Можно хоккейную команду собрать. Все вратари.']]]
]
let starts=false,who=0,line=0,lines=[],visits=[0,0,0,0]
function nearby(){
 let best=Infinity,id=-1
 for(const [n,x,z,r] of [[0,-.65,-.27,1.19],[1,-3.12,.51,1.51],[2,3.08,1.72,1.27],[3,4.14,1.31,1.24]]){
 let d=Math.hypot(p.x-x,p.z-z)
 if(d<r&&d<best){best=d;id=n}
 }
 return id
}
const station=(()=>{
 const sound=new Audio()
 sound.preload='none'
 sound.volume=0
 let inside=false,retry=0,yardStream=false,openingMix=1
 function start(){
 if((!inside&&!yardStream)||muted)return
 sound.src='https://radiorecord.hostingradio.ru/sd9096.aacp'
 sound.play().catch(e=>{if(e.name!=='AbortError'&&inside&&indoors&&sound.paused)unavailable()})
 }
 function unavailable(){
  off();tell('Радио сейчас недоступно')
 }
 function off(){
  stop();sound.volume=0;sound.pause()
  if(sound.hasAttribute('src')){sound.removeAttribute('src');sound.load()}
 }
 function stop(){
 inside=false;yardStream=false;clearTimeout(retry)
 }
 sound.onerror=()=>{if(!sound.error)return;if(inside&&indoors)return unavailable();if(inside||yardStream){clearTimeout(retry);retry=setTimeout(start,12000)}}
 function fade(){
 if(inside||yardStream)return
 sound.volume*=.82
 if(sound.volume<.003){sound.pause();sound.removeAttribute('src');sound.load()}
 else requestAnimationFrame(fade)
 }
 let silent=false
 return {
 off,get enabled(){return inside},muteForPause(flag){sound.muted=flag},
 toYard(){
  inside=false;yardStream=!sound.paused&&!!sound.getAttribute('src')
  sound.volume=0
 },
 windowVolume(dt,walking){
  if(inside)return
  // Ground floor cat window, one bay to the right of the front door.
  const distance=Math.hypot(p.x+10-2.48*cos(.22),p.z+12+2.48*sin(.22),p.y-.44)
  const near=walking&&!muted&&audio?.state==='running'?1-T.MathUtils.smoothstep(distance,1.6,6.3):0
  // School coordinates (13.5,15), speaker up on the near floodlight.
  const rinkDistance=Math.hypot(p.x+41,p.z-7,p.y-5.6)
  const rink=walking&&!muted&&audio?.state==='running'?1-T.MathUtils.smoothstep(rinkDistance,6,24):0
  if(!yardStream){
   if(!near&&!rink)return
   yardStream=true
   if(!sound.getAttribute('src')||sound.error)start()
   else if(sound.paused)sound.play().catch(()=>{})
  }
  const target=Math.max(near*.21,rink*.43)*levels[1]/100
  const volume=sound.volume+(target-sound.volume)*(1-Math.exp(-dt*7))
  sound.volume=muted||!walking||volume<.0001&&target===0?0:volume
 },
 play(soft=false){if(inside)return;openingMix=soft ? .14 : 1;if(soft)sound.volume=0;yardStream=false;clearTimeout(retry);inside=true;silent=muted;start()},stop(){stop();fade()},update(){
 if(!inside)return
 if(muted!==silent){silent=muted;if(muted){sound.pause();sound.volume=0}else start()}
 if(!muted){
 if(openingMix<1&&!walkStory.runningIntro&&!walkStory.talking)openingMix+=(1-openingMix)*.016
 const volume=openingMix*levels[1]/100/(1+.32*(indoors?Math.hypot(p.x+.395,p.z+2.58):Math.hypot(p.x-4.48,p.z+2.98)))
 sound.volume+=(volume-sound.volume)*.06
 }
 }}
})()
function enter(){world.enter('shop');
 if(!built)make()
 clearControls();packing=0;flightBall=null;powderBall.visible=false;$('pack').textContent='F · Слепить'
 if(speaker)speaker.stop()
 if(audio){for(let b of [radio,garage]){b.gain.cancelScheduledValues(audio.currentTime);b.gain.value=0}tone(905,905,.38,.06);tone(1220,1220,.32,.05,.11)}
 previous=[yaw,pitch,offset]
 document.body.classList.add('shopping')
 hall.add(hero.root);p.set(0,0,1.94);hero.root.rotation.y=pi
 shoulder=hero.root.clone();hall.add(shoulder)
 travel=0;scanTime=0;yaw=0;pitch=.19;offset=0;state='walk';peasScan=false;station.play();expiry=0;idx=3;last='';elapsed=0
 $('hint').style.display='none'
}
function leave(){pending=null;qty=1;basket={};world.enter('courtyard');station.stop();
 shoulder.removeFromParent()
 clearControls();scene.add(hero.root);hero.root.visible=true;p.set(3,0,20.18);hero.root.rotation.y=angle=pi
 yaw=0;pitch=.19;offset=previous[2];arm=1.92;state='';document.body.classList.remove('shopping','inspecting')
 $('hint').replaceChildren();$('hint').style.display='none';until=0;focus=null;camera(1);crunch();if(!menuOpen)night81.exitShop()
}
function zone(){
 if(p.z>3.04&&Math.abs(p.x)<1.26)return 'Выйти во двор'
 const n=nearby()
 if(n===0&&walkStory.needsPeas())return 'Тётя Нина · Купить горошек'
 if(n>=0)return 'Поговорить · '+talks[n][0]
 if(p.z<1.49&&p.x>-.46&&p.x<3.98)return 'Рассмотреть витрину'
 return ''
}
let bags,bagIndex=0,qty=1,basket={},pending=null
const total=o=>Object.keys(o).reduce((v,i)=>v+goods[i][1]*o[i],0)
function switchTo(s){
 if(s==='walk'){choosing=false;basket={};qty=1;pending=null}
 state=s;last='';clearControls();document.body.classList.toggle('inspecting',s!=='walk')
}
function reply(s){notice=s;expiry=t+3.1;switchTo(state==='pay'?'look':'walk')}
let scanTime=0,travel=0
function startStockPurchase(all=false){
 const order=all?basket:{[idx]:qty}
 if(!all&&idx===3&&giftAvailable()){
  owned.Turbo=(owned.Turbo||0)+1;turbo.slot=owned.Turbo;turbo.gift=true
  if(!save()){owned.Turbo--;turbo.slot=0;turbo.gift=false;reply('Не удалось сохранить.');return}
  reply('Карманы · I → Открыть Turbo')
  walkStory.talk([['Тётя Нина','Денег не осталось? Ладно, держи. С Новым годом!']])
  return
 }
 if(!total(order)||total(order)>wallet)return
 pending={...order};bagIndex=Math.random()<.5?0:1
 scanTime=0;switchTo('scan')
}
function settle(){
 if(state!=='scan')return
 if(peasScan){
  peasScan=false
  const bought=walkStory.receivePeas();if(bought)walkStory.thanks()
  reply(bought?'Горошек в карманах · Цена '+walkStory.peasPrice+' ₽ · Сдача +'+walkStory.change+' ₽':'Покупка не сохранена. Мамины деньги на месте.')
  return
 }
 const sum=total(pending),old={...owned}
 switchTo('pay')
 const prior=turbo.slot
 if(wallet===1&&pending[3]&&needsCard())turbo.slot=(owned.Turbo||0)+1
 wallet-=sum
 for(const i in pending){const name=goods[i][0];owned[name]=(owned[name]||0)+pending[i]}
 if(!save()){turbo.slot=prior;wallet+=sum;for(const k in owned)delete owned[k];Object.assign(owned,old);pending=null;reply('Не удалось сохранить покупку. Деньги остались у тебя.');return}
 basket={};qty=1;pending=null;syncWallet()
 if(audio){tone(689,689,.17,.052);tone(1190,1190,.34,.06,.12)}
 reply('В карманах · −'+sum+' ₽')
}
function key(k){
 if(state==='scan'||paused)return
 const ok=k==='KeyE'||k==='Enter',back=k==='Escape'
 if(state==='talk'){
 if(choosing){
  if(back)switchTo('walk')
  else if(/^gift[012]$/.test(k)||/^Digit[123]$/.test(k)){
   const s=Number(k.at(-1))-(k.startsWith('Digit')?1:0)
   if(collection.offers().includes(s))reply(collection.takePresent(s)?'В карманах · '+goods[s+3][0]+' · I — открыть':'Не удалось сохранить.')
  }
  return
 }
 if(back||ok&&++line>=lines.length)switchTo('walk')
 else last=''
 return
 }
 if(state==='walk'){
 if(back||ok&&zone()==='Выйти во двор'){leave();return}
 if(ok&&nearby()>=0){
 if(nearby()===0&&walkStory.needsPeas()){walkStory.buy();return}
 who=nearby();line=0;expiry=0
 choosing=who===0&&collection.offers().length>0
 if(choosing){switchTo('talk');return}
 let options=talks[who][1];const variant=visits[who]++%options.length;lines=options[variant];starts=[[true,true],[true,false],[false,true],[false,true]][who][variant]
 switchTo('talk');return
 }
 if(ok&&zone()){expiry=0;switchTo('look')}
 return
 }
 let [name,price,desc]=[goods[idx][0],goods[idx][1],goods[idx][3]]
 if(back){switchTo(state==='pay'?'look':'walk');return}
 if(state==='look'){
 const [op,id]=k.split(':')
 if(id!==undefined&&basket[id]){
 if(op==='remove')delete basket[id]
 else if(op==='minus'&&basket[id]>1)basket[id]--
 else if(op==='plus'&&total(basket)+goods[id][1]<=wallet)basket[id]++
 }else if(k==='plus'&&(qty+1)*price<=wallet)qty++
 else if(k==='minus')qty=Math.max(1,qty-1)
 else if(k==='add'&&price&&total(basket)+qty*price<=wallet){basket[idx]=(basket[idx]||0)+qty;qty=1}
 else if(k==='all')startStockPurchase(true)
 last=''
 if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k)){qty=1;idx=(idx+goods.length+(['KeyA','ArrowLeft'].includes(k)?-1:1))%goods.length;last=''}
 else if(ok)startStockPurchase()
 }
}
function prompt(){
 let [name,price,,desc]=goods[idx],z=zone(),node=$('hint')
 syncWallet();let tag=state+idx+z+(t<expiry?notice:'')
 if(last===tag)return
 last=tag;node.replaceChildren()
 const actions=document.createElement('footer');actions.className='shopActions'
 function button(s,k,primary=false){
 let b=document.createElement('button');b.textContent=s;if(primary)b.className='primary'
 b.onclick=()=>{key(k);b.blur()};actions.append(b)
 }
 if(state==='walk'){
 node.textContent=t<expiry?notice:z?'E  ·  '+z:''
 }else if(state==='talk'){
 let title=document.createElement('strong')
 if(choosing){
  title.textContent='Тётя Нина'
  const speech=document.createElement('p')
  speech.textContent='С Новым годом! Ну что, выбирай: Turbo, Love is или Kinder. Сегодня угощаю!'
  node.append(title,speech)
  for(const s of collection.offers())button((s+1)+' · '+goods[s+3][0],'gift'+s,true)
  button('Esc · Потом','Escape')
 }else{
 title.textContent=(line%2===0)===starts?'Ты':talks[who][0]
 const speech=document.createElement('p');speech.textContent=lines[line];node.append(title,speech)
 button(line===lines.length-1?'E · Пока':'E · Дальше','KeyE',true)
 button('Esc · Закончить','Escape')
 }
 }else if(state==='look'){
 orderPanel(node,goods,idx,qty,basket,wallet,key,total,t<expiry?notice:'')
 }else{
 let title=document.createElement('strong');title.textContent=peasScan?'Горошек':pending?Object.keys(pending).map(i=>goods[i][0]+' × '+pending[i]).join(', '):name;node.append(title,' · Тётя Нина пробивает товар…')
 }
 if(actions.childNodes.length)node.append(actions)
 node.style.display=node.childNodes.length?'block':'none'
}
const aim=new V(),dest=new V(),target=new V()
function frame(dt){
 station.update();elapsed+=dt;if(state==='walk'&&!walkStory.talking)yardAudio.shop()
 let walking=state==='walk',pay=state==='pay'||state==='scan',move=false
 if(walking){
 
 let dx=+(!!(keys.KeyD||keys.ArrowRight))-(!!(keys.KeyA||keys.ArrowLeft))+joy[0],dz=+(!!(keys.KeyS||keys.ArrowDown))-(!!(keys.KeyW||keys.ArrowUp))+joy[1]
 let X=dx*cos(yaw)+dz*sin(yaw),Z=dz*cos(yaw)-dx*sin(yaw),l=Math.hypot(X,Z)
 if(l>.05){
 let v=dt*(keys.ShiftLeft?4:2.56)/Math.max(1,l)
 const prevX=p.x,prevZ=p.z;p.x+=X*v;p.z+=Z*v
 for(let [x,z,r] of [[-3.12,.51,.74],[3.08,1.72,.6],[4.14,1.31,.61],[4.08,2.84,1]]){
 let a=p.x-x,b=p.z-z,d=Math.hypot(a,b)
 if(d<r&&d){p.x=x+a*r/d;p.z=z+b*r/d}
 }
 p.x=clamp(p.x,-3.57,4.37);p.z=clamp(p.z,p.x>.04?.28:-.22,3.48)
 floorStep(p.x-prevX,p.z-prevZ,true);const ang=Math.atan2(X,Z)-hero.root.rotation.y;hero.root.rotation.y+=Math.atan2(sin(ang),cos(ang))*Math.min(1,dt*16)
 move=true
 }
 let elev=clamp(pitch,.026,.56),length=clamp(3.63+.36*offset,2.12,5)
 dest.set(p.x+sin(yaw)*length,Math.min(2.93,1.43+length*sin(elev)),p.z+cos(yaw)*length)
 target.set(p.x-sin(yaw)*1.4,1.05,p.z-cos(yaw)*1.4)
 }else if(state==='talk'){
 let q=who?people[who-1]:clerk
 target.copy(q.root.position);target.y=who<2?1.42:1.05
 if(!who)dest.set(.46,1.85,1.45)
 else if(who===1)dest.set(-1.44,1.59,2.84)
 else dest.set(2.65,1.44,3.47)
 }else if(pay){
 dest.set(1.1+travel*1.66,2.08,1.84);target.set(.31+travel*2.97,1.66,-1.47)
 }else{
 let x=items[idx].position.x
 dest.set(x-.10,1.52,idx===8?.51:1.08);target.set(x,1.32,-.34)
 }
 // Keep the entire near plane inside the walls, even while turning.
 if(walking){
 let dx=dest.x-p.x,dz=dest.z-p.z
 let f=Math.min(1,dz<0?(p.z+.23)/-dz:1,(4.53-Math.sign(dx)*p.x)/(Math.abs(dx)||.001),(3.61-Math.sign(dz)*p.z)/(Math.abs(dz)||.001))
 dest.x=p.x+dx*f;dest.z=p.z+dz*f
 dest.y=1.47+(dest.y-1.47)*f
 }
 let smooth=elapsed<.07?1:1-Math.exp(-dt*10)
 eye.position.lerp(dest,smooth);aim.lerp(target,smooth);eye.lookAt(aim)
 eye.aspect=innerWidth/innerHeight;eye.fov+=((walking?59:state==='talk'?48:pay?39:34)-eye.fov)*smooth;eye.updateProjectionMatrix()
 
 let gap=Math.hypot(eye.position.x-p.x,eye.position.z-p.z)
 hero.root.visible=walking&&gap>1.08
 shoulder.visible=!walking&&state!=="talk"&&eye.position.distanceTo(dest)<.19
 if(shoulder.visible){
   shoulder.scale.setScalar(.39)
   shoulder.position.set(-Math.min(.46,.198*eye.aspect+.014),-.61,-.74).applyQuaternion(eye.quaternion).add(eye.position)
   shoulder.rotation.set(0,pi+Math.atan2(eye.position.x-aim.x,eye.position.z-aim.z),0)
 }
 hero.body.rotation.x=move?.09:0;hero.body.position.y=move?.06*Math.abs(sin(t*9)):.009*sin(t*3)
 for(let i=0;i<2;i++){let a=move?.51*sin(t*9+i*pi):0;hero.legs[i].rotation.x=a;hero.arms[i].rotation.x=-a}
 const before=travel
 travel=clamp(travel+(pay?1:-1)*dt*.48,0,1)
 const stride=travel===before?0:sin(travel*7*pi)
 const tap=state==='scan'&&travel===1?sin(pi*Math.min(1,scanTime/.93)):0
 clerk.root.position.x=-.36+3.77*travel
 clerk.root.position.y=.185+.035*Math.abs(stride)
 clerk.root.rotation.y+=((travel===before?0:pay?1.28:-1.28)-clerk.root.rotation.y)*smooth
 clerk.gaze.rotation.y=.2*sin(t*1.13)*(1-tap);clerk.gaze.rotation.x=.08+.16*tap;clerk.body.rotation.y=.08*sin(t*1.6);clerk.body.rotation.x=.03+.19*tap
 clerk.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*.48*stride)
 clerk.arms.forEach((arm,i)=>arm.rotation.x=travel!==before?-.28+(i?-1:1)*.37*stride:-.98-(i?.29:.53)*tap)
 if(state==='scan'&&travel===1){
   scanTime+=dt
   if(scanTime>=.96)settle()
 }
 people.forEach((q,i)=>{
 const talking=state==='talk'&&who===i+1
 const phase=t+i*2.31
 q.body.rotation.y=.135*sin(t*1.48+i)
 q.body.rotation.x=.033+.044*sin(2*phase)+(talking?.058*sin(t*6):0)
 if(q.gaze)q.gaze.rotation.y=.19*sin(phase)
 q.arms[i%2].rotation.x=-.24-.14*sin(phase*1.74)-(talking?.61+.19*sin(t*5):.42*Math.max(0,sin(phase))**4)
 let angle=state==='talk'&&who===i+1?Math.atan2(dest.x-q.root.position.x,dest.z-q.root.position.z):[-1.24,1.94,-1.2][i]
 let delta=angle-q.root.rotation.y
 q.root.rotation.y+=Math.atan2(sin(delta),cos(delta))*smooth
 })
 items.forEach((g,i)=>{g.position.y+=((state==='look'&&i===idx?1.20:1.115)-g.position.y)*smooth})
 hand.visible=pay;hand.position.set(2.97+.21*tap,1.116+.38*tap,-1.31-.06*tap)
 const ids=pending?Object.keys(pending):[],mixed=ids.length>1
 hand.rotation.y=0
 if(pay)hand.children.forEach((o,i)=>o.visible=peasScan?o===peasCan:mixed?o===bags[bagIndex]:i===Number(ids[0]))
 if(mixed&&pay){
 hand.visible=travel===1
 const arm=clerk.arms[0],pass=T.MathUtils.smoothstep(scanTime,.66,.95)
 arm.rotation.x=-2.32-.22*tap
 hand.position.set(0,-.405,.047);arm.localToWorld(hand.position);hall.worldToLocal(hand.position)
 hand.position.z+=.068+.63*pass;hand.position.y-=.06*pass;hand.rotation.y=-.16
 }
 if(peasScan){const pass=T.MathUtils.smoothstep(scanTime,.52,.94);hand.position.set(clerk.root.position.x-.16+(p.x-clerk.root.position.x+.16)*pass,1.13+.38*tap-.36*pass,-.92+(p.z+.92)*pass)}
 prompt();drawHall()
}

 const collection=createCollection({get present(){return present},set present(v){present=v},turbo,goods,owned,counts,save,get wallet(){return wallet},get serial(){return serial},set serial(v){serial=v},close(){if(state==='walk')expiry=0}})
function resetInventory(){
  present=null;choosing=false;tapes=[]
  for(const map of [owned,counts])for(const key of Object.keys(map))delete map[key]
  Object.assign(turbo,{slot:0,gift:false,found:false});wallet=0;serial=0;yardNoteTaken=false;idx=3;notice=last='';expiry=0
 }
function syncWallet(){const el=$('wallet74');if(el&&el.value!==wallet+' ₽')el.value=wallet+' ₽'};syncWallet();return {trade81,ferrari,giftAvailable,get guaranteed(){return !!turbo.slot},syncWallet,get wallet(){return wallet},scanPeas(){if(state!=='walk'||!walkStory.needsPeas())return;peasScan=true;scanTime=0;switchTo('scan')},feedback:reply,prepareWindow,rent,get tapes(){return tapes},leave,resetInventory,get noteTaken(){return yardNoteTaken},takeYardNote,station,enter,key,frame,collection,credit(amount,extra){wallet+=amount;if(save(extra))return true;wallet-=amount;return false},preview,get active(){return !!state},get inspect(){return state==='scan'||state==='look'||state==='pay'||state==='talk'}}
}
