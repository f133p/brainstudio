'use strict'
function buildClub(base){
 const old=parent,root=group(0,.15,0,0,base),bounds=[],a=3*pi/4
 world.register('computerClub',{scene,obstacles,cameraBlocks})
 const pos=(x,z)=>base.localToWorld(new V(x,0,z)),local=()=>base.worldToLocal(p.clone())
 const inside=()=>{let {x,z}=local();return Math.abs(x)<8.75&&z<0&&z>-8}
 function box(x,z,w,d,name){
  const pt=pos(x,z);block(pt.x,pt.z,w,d,a);bounds.push({x,z,w,d,name})
 }
 function batch(fn,wall=false){
  parent=group(0,0,0,0,root);fn();bake(parent,false);if(wall)cameraBlocks.push(parent);parent=old
 }
 const cream=0xe8d8b4,black=0x20202b,oak=0xbb8152
 function panel(x,y,z,w,h,angle,texture){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}))
  m.position.set(x,y,z);m.rotation.y=angle;root.add(m);return m
 }
 function paper(x,y,z,w,h,angle,title,color,sub=''){
  const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w)
  const ctx=c.getContext('2d'),H=c.height
  ctx.fillStyle=color;ctx.fillRect(0,0,640,H);ctx.strokeStyle='#d8b887';ctx.lineWidth=8;ctx.strokeRect(12,12,616,H-24)
  if(H>460){
   if(title==='DIABLO'){ctx.fillStyle='#ed963a';ctx.beginPath();ctx.moveTo(112,590);ctx.lineTo(300,248);ctx.lineTo(321,466);ctx.lineTo(495,192);ctx.lineTo(532,615);ctx.lineTo(296,826);ctx.fill()}else if(title==='WARCRAFT'){ctx.fillStyle='#c39a58';ctx.fillRect(161,292,318,456);for(let i=0;i<4;i++)ctx.fillRect(161+i*88,220,54,80);ctx.fillStyle=color;ctx.fillRect(268,454,104,290)}else for(let i=0;i<22;i++){ctx.fillStyle=i%2?'#cc6834':'#edb049';ctx.beginPath();ctx.moveTo(320,H*.56);ctx.lineTo(320+290*Math.cos(i*.2856),H*.56+290*Math.sin(i*.2856));ctx.lineTo(320+210*Math.cos(i*.2856+.12),H*.56+210*Math.sin(i*.2856+.12));ctx.fill()}
   ctx.fillStyle='#201b28';for(let i=0;i<10;i++)ctx.fillRect(29+i*59,H*.79-95*Math.sin(i*24),60,H*.18+95*Math.sin(i*24))
  }
  ctx.textAlign='center';ctx.fillStyle='#ffedbc';ctx.font='900 '+Math.min(115,Math.round(H*.58))+'px Arial';ctx.fillText(title,320,H>460?141:H*.71,568)
  ctx.font='bold 42px Arial';ctx.fillText(sub,320,H*.92,540)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;resources.keep(tex);panel(x,y,z,w,h,angle,tex)
 }
 batch(()=>{
  B(0,-.08,-4,17.5,.16,8,0x926954);B(0,2.87,-4,17.5,.06,8,0xccc5ac)
  for(let i=0;i<17;i++)B(i-8,.001,-4,.012,.002,7.94,0x664438)
  for(let x of [-7,-4,0,4,7])for(let z of [-5.8,-2]){
   B(x,2.78,z,1.8,.1,.46,steel)
   for(let j of [-1,1])B(x,2.71,z+j*.11,1.68,.06,.074,0xfff5d3,glow)
  }
  function wall(x,z,w,d){
   box(x,z,w,d,'')
   B(x,1.92,z,w,1.96,d,0x93b3ad);B(x,.47,z,w,.94,d,0x895841)
   B(x,.96,z,w+.01,.065,d+.01,cream);B(x,.065,z,w+.012,.13,d+.012,0x453032)
  }
  wall(0,-7.91,17.5,.18)
  for(let k of [-1,1]){
   wall(k*8.66,-4,.18,7.64)
   wall(k*4.855,-.09,7.79,.18)
   wall(k*2,-6.43,.14,2.78);wall(k*2,-1.37,.14,2.38)
   B(k*2,2.62,-3.8,.15,.48,2.48,cream)
   for(let x of (k>0?[3.6,5.5,7.4]:[3.6,7.4])){
    B(x*k,1.78,-.194,1.51,1.5,.026,cream);B(x*k,1.78,-.213,1.39,1.39,.018,0x7684ac,glow)
    B(x*k,1.61,-.24,1.44,1.1,.032,0x813540);B(x*k,1.09,-.268,1.5,.04,.05,cream)
    B(x*k,1.75,.02,1.55,1.55,.04,cream);B(x*k,1.75,.05,1.43,1.44,.03,0xefad69,glow)
    B(x*k,1.59,.08,1.46,1.12,.04,0x803946);B(x*k,1,.1,1.7,.08,.26,snow)
   }
   B(.925*k,1.18,-.08,.07,2.36,.2,0x224544);box(.925*k,-.08,.07,.2,"")
  }
  B(0,2.62,-.09,1.92,.56,.18,0x285350)
  B(0,2.92,.33,3.9,.1,.98,steel);B(0,2.99,.33,3.92,.05,1,snow)
  B(0,-.08,.42,1.92,.16,.84,steel)
 },true)
 paper(0,2.59,.07,3.38,.54,0,'КЛУБ «БАЗА»','#134242')
 box(0,-.057,1.79,.075,'дверь')
 const door=group(0,0,0,0,root);parent=door
 B(0,1.16,-.057,1.79,2.32,.055,0x255055);B(0,1.53,-.057,1.5,1.22,.075,0x987d67)
 B(-.66,.98,-.057,.05,.32,.18,cream);bake(door,false);cameraBlocks.push(door);parent=old

 const reel=document.createElement('canvas');reel.width=320;reel.height=240
 const video=new T.CanvasTexture(reel);resources.keep(video);video.colorSpace=T.SRGBColorSpace;video.generateMipmaps=false;video.minFilter=T.LinearFilter
 let playing=false,stamp=-1
 const clips=['cs16-aztec-source','diablo-ii-hammerdin'].map(name=>{
  const v=document.createElement('video'),canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=240
  v.muted=v.loop=v.playsInline=true
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;resources.keep(texture)
  return {name,v,texture,ctx:canvas.getContext('2d')}
 })
 const loops=[['MwHz7T',25],['warcraft-original',33],['quake2-xda',120],['warcraft3-tenor',70]].map(([name,count])=>{
  const texture=new T.CanvasTexture(reel.cloneNode());texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;resources.keep(texture)
  return {name,count,texture,images:[]}
 })
 function stopClips(){
  if(!playing)return
  playing=false
  for(const loop of loops)loop.images=[]
  for(const {v} of clips){v.pause();v.removeAttribute('src');v.load()}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopClips()})
 window.addEventListener('pagehide',stopClips)
 function station(x,z,k,number){
  const vacant=number===3,admin=number===0,chips=number===4
  box(x,z,1.8,.92,'ПК '+number)
  box(x,z+k*(vacant?1.09:.9),.76,vacant?.82:.86,vacant?'стул':'игрок')
  batch(()=>at(x,0,z,k===1?0:pi,()=>{
   B(0,.825,0,1.8,.07,.92,oak)
   for(let i of [-1,1])B(i*.828,.394,0,.072,.788,.84,wood)
   B(0,1.19,-.18,.506,.448,.456,cream);B(0,.913,-.18,.32,.106,.25,steel)
   B(0,1.213,.053,.457,.345,.018,black);B(.18,1.01,.054,.047,.017,.019,steel)
   B(.655,1.116,-.18,.24,.512,.52,cream)
   for(let j of [1.28,1.21,1.14])B(.655,j,.087,.2,.05,.022,steel)
   B(.69,1,.088,.024,.024,.018,0x97ff5f,glow)
   B(-.043,.882,.284,.53,.044,.197,cream)
   for(let i=0;i<13;i++)for(let j=0;j<4;j++)B(-.28+i*.039,.91,.213+j*.042,.032,.012,.031,0xb9b2a2)
   B(.409,.865,.29,.302,.01,.29,black);D(.39,.9,.29,.055,.038,.083,cream)
   rod(.39,.894,.22,.4,.876,-.15,.007,ink);rod(.4,.876,-.15,.54,.89,-.27,.007,ink)
   if(admin){C(-.67,1,.12,.066,.28,.066,0x284328);C(-.67,1.2,.12,.029,.13,.029,0x294a28);C(-.67,1,.12,.069,.13,.069,0xd8ad42)}
   let q=vacant?1.09:.9
   for(let j of [-1,1])for(let i of [-1,1])rod(i*.244,0,q+j*.225,i*.21,.52,q+j*.21,.025,black)
   B(0,.505,q,.56,.08,.55,0x39455c);B(0,.881,q+.26,.57,.31,.07,0x39455c)
   for(let i of [-1,1])rod(i*.21,.5,q+.21,i*.21,.96,q+.255,.021,black)
   if(vacant)return
   const shirt=[0x46536f,0xa34137,0x318879,0,0xb87938,0x4d537c,0x743252][number],hair=[0x39252a,0x76412c,0x241b24][number%3]
   B(0,.885,.903,.475,.56,.35,shirt);C(0,1.18,.86,.115,.14,.115,skin)
   D(0,1.407,.82,.244,.267,.246,skin);D(0,1.524,.85,.259,.196,.259,hair)
   for(let i of [-1,1]){
    B(.132*i,.637,.647,.204,.18,.56,0x303857);B(.132*i,.359,.421,.17,.48,.174,0x303857)
    B(.132*i,.084,.334,.204,.168,.356,black);B(i*.086,1.395,.6,.039,.045,.03,ink)
    D(i*.25,1.41,.839,.065,.129,.113,black)
    rod(i*.25,1.41,.839,i*.203,1.667,.839,.024,black)
    rod(i*.203,1.667,.839,0,1.75,.839,.024,black)
    const hx=i<0?-.133:.39,hz=chips&&i<0?.516:.315,hy=chips&&i<0?1.254:(i<0?.978:1)
    rod(i*.23,1.075,.884,i*.32,.91,.646,.09,shirt)
    rod(i*.32,.91,.646,hx,hy,hz,.061,skin);D(hx,hy,hz,.078,.063,.079,skin)
   }
   rod(.26,1.34,.8,.48,.932,.52,.009,black);rod(.48,.932,.52,.54,.973,.079,.009,black)
   if(chips){B(-.5,1.016,.245,.283,.31,.134,red);D(-.5,1.03,.312,.106,.075,.02,0xffdb35);D(-.13,1.29,.553,.052,.057,.016,0xffcf44)}
  }),true)
  if(number)paper(x+k*.655,1.076,z+k*.083,.214,.07,k===1?0:pi,'ПК-'+number,'#172644')
  const feed=number===0?loops[1].texture:number===6?loops[0].texture:number===3?loops[2].texture:number===5?loops[3].texture:clips[number===2?1:0].texture
  panel(x,1.212,z+k*.064,.412,.309,k===1?0:pi,feed)
 }
 station(-5.5,-7.16,1,1)

 station(-7.4,-7.16,1,2);station(-3.6,-7.16,1,3)
 station(-7.4,-1.08,-1,4);station(-5.5,-1.08,-1,5);station(-3.6,-1.08,-1,6)
 station(0,-6.12,-1,0)
 paper(0,2.25,-7.804,2.2,.38,0,'КЛУБ «БАЗА»','#5d2b27')
 const art=new Map()
 function printArt(file,x,y,z,w,h,r=0){
  if(!art.has(file)){
   const url='assets/club/'+file
   // Decode large scans off the render path, at their original resolution.
   const asyncScan=file.endsWith('-original.webp') && typeof createImageBitmap==='function'
   const t=asyncScan?new T.Texture():new T.TextureLoader().load(url)
   if(asyncScan){
    let disposed=false
    t.addEventListener('dispose',()=>{disposed=true;t.image?.close?.()})
    const attach=image=>{if(disposed){image.close?.();return}t.image=image;t.needsUpdate=true}
    fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()})
     .then(blob=>createImageBitmap(blob,{imageOrientation:'flipY',premultiplyAlpha:'none'}))
     .then(attach).catch(()=>{if(!disposed)new T.ImageLoader().load(url,attach)})
   }
   t.colorSpace=T.SRGBColorSpace;resources.keep(t);art.set(file,t)
  }
  const t=art.get(file),m=panel(x,y,z,w,h,r,t)
  m.onBeforeRender=()=>{if(t.image){const ratio=t.image.width/t.image.height;m.scale.set(Math.min(1,h*ratio/w),Math.min(1,w/ratio/h),1);m.onBeforeRender=()=>{}}}
 }
 const d2='diablo-ii-original.webp',ra='red-alert-2-ea.jpg',wc='warcraft-iii-original.webp'
 for(const [x,file] of [[-7.4,d2],[-5.5,ra],[4,wc]])printArt(file,x,2,-7.801,1,1.38)
 printArt(ra,-8.55,1.78,-4,1.42,1.94,pi/2)
 paper(-1.914,2.628,-3.8,1.56,.32,pi/2,'ПК  /  01–06','#233653')
 paper(1.914,2.628,-3.8,1.56,.32,-pi/2,'ПРИСТАВКИ','#233653')
 batch(()=>{
  at(1,0,-9.58,-pi/2,()=>{
  for(let i=0;i<2;i++){
   let x=4.62+i*2.22
   B(x,.32,-6.92,1.85,.64,1.11,wood)
   B(x,.6,-6.92,1.89,.1,1.14,oak)
   B(x,1.12,-7.03,1.13,.94,.829,black)
   B(x,1.14,-6.603,.99,.79,.043,steel)
   B(x,1.14,-6.57,.94,.733,.026,0x283449,glow)
   B(x,.728,-6.447,.53,.155,.183,i?ink:cream)
   for(let k of [-1,1]){
    D(x+.49*k,.703,-6.48,.166,.044,.083,ink)
    B(x+.49*k,.746,-6.48,.076,.012,.022,cream)
    B(x+.49*k,.747,-6.48,.022,.012,.076,cream)
    rod(x+.45*k,.727,-6.45,x+.164*k,.73,-6.366,.009,black)
   }
   box(7.92,x-9.58,1.14,1.89,'ЭЛТ '+(i+1))
  }
  at(0,0,-2.11,0,g=>{g.scale.set(.67,1,.78);g.position.x=1.8876;g.position.z=-2.488;B(5.72,.282,-1.7,4.37,.56,1.36,0x283445)
  B(5.72,.894,-1.212,4.37,.69,.379,0x345660)
  for(let j of [-1,1])B(5.72+1.99*j,.68,-1.79,.38,.466,1.18,0x345660)
  for(let j of [-1,0,1]){
   B(5.72+j*1.19,.641,-1.91,1.176,.16,.991,0x508184)
   B(5.72+j*1.19,.985,-1.477,1.176,.538,.147,0x48767c)
  }
  })});box(4.83,-3.85,1.11,2.93,'диван')
  for(let k of [1]){
   for(let i=0;i<10;i++)B(5.5*k+i*.12-.54,.49,-.244,.083,.78,.122,cream)
  }
  const X=1.31,Z=-1.41
  box(X,Z,1.13,1.13,'куртки')
  C(X,1,Z,.047,2,.047,black)
  for(let i=0;i<3;i++){
   let v=i*2*pi/3
   rod(X,.33,Z,X+.51*cos(v),.025,Z+.51*sin(v),.03,black)
  }
  for(let i=0;i<5;i++)at(X,0,Z,i*2*pi/5,()=>{
   rod(0,1.81,0,0,2,.34,.023,black);rod(0,2,.34,0,2.1,.34,.021,black)
   const col=[blue,red,0x466438,0xbf7424,ink][i]
   B(0,1.36,.37,.3,1,.186,col);D(0,1.83,.37,.154,.135,.129,col)
   for(let j of [-1,1])rod(j*.14,1.76,.37,j*.165,1.09,.42,.057,col)
  })
  box(2.78,-7.12,1,1.12,'холодильник')
  B(2.78,1.16,-7.16,.98,2.32,.94,red)
  B(2.78,1.09,-6.68,.838,1.8,.045,ink)
  for(let j=0;j<5;j++){
   B(2.78,.25+j*.34,-6.622,.84,.029,.11,cream)
   for(let i=0;i<5;i++){let x=2.48+i*.15,y=.389+j*.34
    C(x,y,-6.594,.062,.24,.062,[red,blue,0xe48831][j%3]);C(x,y,-6.594,.064,.054,.064,cream)}
  }
  B(3.99,.31,-7.12,.96,.62,.8,oak);box(3.99,-7.12,.96,.8,"столик")
  for(let i=0;i<3;i++){B(3.74+i*.245,.82,-7.12,.24,.398,.15,[red,blue,0xe4a236][i]);D(3.74+i*.245,.83,-7.034,.088,.064,.012,cream)}
  box(-1.57,1.18,.42,.42,'урна')
  C(-1.57,.279,1.18,.207,.81,.207,steel);C(-1.57,.704,1.18,.222,.057,.222,ink);C(-1.57,.74,1.18,.174,.017,.174,0x9d9088)
 })
 printArt(d2,8.545,1.81,-5.43,1.03,1.47,-pi/2)
 printArt(ra,8.545,1.78,-4.18,.95,1.34,-pi/2)
 paper(2.78,2.15,-6.67,.89,.25,0,'COLA','#b82024')
 printArt('counter-strike-valve.jpg',0,1.38,-.01,.84,1.26)

 paper(0,2.125,-.009,1.12,.203,0,'ТУРНИР ПО СУББОТАМ','#361c18')
 paper(0,.635,-.009,1.12,.208,0,'CS 1.6 · 5×5 · ЗАПИСЬ У АДМИНА','#361c18')
 batch(()=>B(0,2.834,.49,1.82,.07,.14,0xffebae,glow))
 const light=new T.PointLight(0xffc077,4,4,2);light.position.set(0,2.68,.71);root.add(light)
 for(let i=0;i<2;i++){
  const x=i?-3.75:-2.38,z=i?1.36:1.32
  batch(()=>at(x,-.15,z,i?1.59:-1.58,()=>{
   const coat=i?0xa23d38:0x326576,cap=i?0x292f43:0xd39640
   for(const k of [-1,1]){
    B(k*.137,.399,0,.229,.69,.25,0x354463)
    B(k*.137,.097,.04,.256,.194,.38,black)
    B(k*.137,.034,.056,.264,.064,.385,cream)
   }
   B(0,.995,0,.575,.71,.405,coat)
   B(0,1.039,.209,.038,.59,.022,ink)
   B(0,1.154,.217,.58,.075,.034,cream)
   D(0,1.227,-.179,.34,.245,.235,coat)
   C(0,1.357,0,.211,.146,.214,cap)
   D(0,1.583,0,.265,.286,.267,skin)
   D(0,1.635,-.103,.279,.276,.223,i?0x5b3927:0x241b19)
   D(0,1.783,0,.297,i?.132:.199,.308,i?0x5b3927:cap)
   if(!i)C(0,1.7,0,.306,.104,.306,cap)
   if(!i)D(0,1.977,0,.082,.072,.082,cap)
   for(const k of [-1,1]){
    B(k*.1,1.587,.246,.045,.05,.024,black)
    let up=i?k===1:k===-1
    rod(.297*k,1.232,0,.366*k,.978,.084,.124,coat)
    rod(.366*k,.978,.084,.37*k,up?1.297:.78,up?.35:.17,.097,coat)
    D(.37*k,up?1.319:.765,up?.377:.172,.094,.102,.088,skin)
   }
   if(!i){rod(-.37,1.35,.39,-.375,1.43,.486,.016,cream);D(-.375,1.43,.486,.018,.018,.018,0xff5c24,glow)}
  }))
  box(x,z,.98,.94,'перекур')
 }
 let game=null
 const lines=["Третий комп свободен","Не лезь за бронёй, там за углом с дробовиком сидят!","Кто в лаву свалился? Я? Так меня столкнули!","","Слышишь, как хрустит? Это я чипсы ем, не по мне стреляют.","А можно я ещё раз? Я только нашёл, где тут броня.","Как он меня за стеной услышал? Я же шагом шёл!","Иммолейт импрувед! Это означает, что возможность его резиста крайне мала! Причём здесь файер нахуй резист, вы чё мне рассказываете?","Да погоди ты, я про шмотки спрашивал!","А вы играть-то когда будете?"]
 const spots=[[0,-5.65],[-5.5,-5.85],[-7.4,-5.85],null,[-7.4,-2.16],[-5.5,-2.16],[-3.6,-2.16],[-2.38,1.32],[-3.75,1.36]]
 let lastTalk=-10,debated=false
 function prompt(){
  const {x,z}=local(),spot=(title,id)=>[0,0,title,'club'+id,'rental']
  if(Math.abs(x)<1.09&&Math.abs(z)<1.42)return spot(inside()?'Выйти':'Войти в клуб','Door')
  if(Math.abs(x+3.6)<.964&&z>=-6.28&&z< -4.25)return spot('Сесть за комп','')
  let id=-1,d=1.53
  spots.forEach((v,i)=>{if(v&&inside()===(i<7)){let r=Math.hypot(x-v[0],z-v[1]);if(r<d){id=i;d=r}}})
  return id<0?null:spot(id>6?'Вставить слово':'Заговорить','Talk'+id)
 }
 const speech=new Audio()
 function silence(){speech.onended=null;speech.onerror=null;speech.pause()}
 function say(i){
  silence();message=lines[i];until=t+(i===7?8:4.1)
  speech.src='assets/club/voice'+i+'.wav'
  speech.volume=.85;speech.muted=muted
  speech.onended=()=>{
   const {x,z}=local()
   if(i===7&&!inside()&&z>0&&Math.hypot(x+3,z-1.35)<7)say(8)
  }
  speech.onerror=()=>console.warn('Клуб: ошибка WAV',i,speech.error)
  speech.play().catch(e=>{console.warn('Клуб: воспроизведение',i,e);if(i===7&&e.name==='NotAllowedError')debated=false})
 }
 function act(id){
  if(id==='clubDoor'){
   const leaving=inside();if(leaving)stopClips();silence();clearControls();p.copy(pos(0,leaving?1.64:-1.75));p.y=leaving?0:.15
   yaw=a+(leaving?pi:0);angle=hero.root.rotation.y=yaw+pi;pitch=.23;arm=1.24;camera(1);return
  }
  if(id==='club'){launch();return}
  if(t-lastTalk<4.15)return
  lastTalk=t;const n=Number(id.slice(8));say(n>6?9:n)
 }
 function leave(){
  if(!game)return
  game.contentDocument?.exitPointerLock?.();const oldGame=game;game=null;if(audio&&!muted)audio.resume()
  if(oldGame.closed===false)oldGame.close()
  else oldGame.remove?.()
  clearControls();window.focus();document.querySelector("canvas")?.focus()
 }
 window.addEventListener('pagehide',leave)
 window.addEventListener('message',e=>{if(game && e.source===game.contentWindow && e.origin===location.origin && e.data==='desk:leave')leave()})
 function launch(){
  if(game||prompt()?.[3]!=='club')return
  silence();clearControls()
  if(audio)audio.suspend()
  const frame=game=document.createElement('iframe')
  frame.title='ПК-03 · Quake II'
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:none;background:black;z-index:2147483646'
  frame.src='desktop/index.html'
  frame.title='ПК-03 · База'
  document.body.append(frame)
  frame.focus()
 }
 function tick(dt){
  const {x,z}=local();speech.muted=muted
  if(!debated&&!inside()&&z>0&&Math.hypot(x+3,z-1.35)<4.6&&t-lastTalk>4.15){
   debated=true;lastTalk=t;say(7)
  }
  if(!inside()||document.hidden){stopClips();return}
  if(!playing){
   playing=true
   for(const {name,v} of clips){
    v.src='assets/club/'+name+'.mp4'
    v.play().catch(e=>{if(e.name!=='AbortError')console.warn(name,e)})
   }
  }
  const frame=Math.floor(t*12)
  if(frame!==stamp){
   stamp=frame
   for(const loop of loops){
    if(!loop.images.length)loop.images=Array.from({length:loop.count},(_,i)=>{const img=new Image();img.src='assets/club/'+loop.name+i+'.jpg';return img})
    const img=loop.images[frame%loop.count]
    if(img.naturalWidth){loop.texture.image.getContext('2d').drawImage(img,0,0,320,240);loop.texture.needsUpdate=true}
   }
   for(const {v,texture,ctx} of clips)if(v.readyState>=2){
    const scale=Math.min(320/v.videoWidth,240/v.videoHeight),w=v.videoWidth*scale,h=v.videoHeight*scale
    ctx.fillStyle='black';ctx.fillRect(0,0,320,240);ctx.drawImage(v,(320-w)/2,(240-h)/2,w,h);texture.needsUpdate=true
   }
  }
 }
 return {act,get active(){if(game?.closed)leave();return !!game},prompt,launch,leave,inside,local,pos,base,root,bounds,tick,video}
}
