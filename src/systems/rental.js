'use strict'
// Each building owns its queue. No requests during scene construction.
// Limit concurrent decoding and submit at most one ready texture per tick.
function nearbyPrints(){
 const pending=[],ready=[]
 let active=0
 function add(url){
  const texture=new T.Texture()
  texture.colorSpace=T.SRGBColorSpace
  const job={url,texture,disposed:false,attempt:0}
  texture.addEventListener('dispose',()=>{job.disposed=true;texture.image?.close?.()})
  pending.push(job)
  return texture
 }
 async function load(job){
  active++
  try{
   let image
   if(typeof createImageBitmap==='function'){
    try{
     const response=await fetch(job.url)
     if(!response.ok)throw Error(response.status)
     image=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'})
    }catch{image=await new T.ImageLoader().loadAsync(job.url)}
   }else image=await new T.ImageLoader().loadAsync(job.url)
   if(job.disposed){image.close?.();return}
   job.texture.image=image
   ready.push(job)
  }catch(e){
   if(!job.disposed&&job.attempt++===0)pending.push(job)
   else console.warn('Print unavailable',job.url,e)
  }finally{active--}
 }
 function step(){
  if(pending.length&&active<3){
   const job=pending.shift()
   if(!job.disposed)load(job)
  }
  const job=ready.shift()
  if(job&&!job.disposed){
   job.texture.needsUpdate=true
   renderer.initTexture(job.texture)
  }
 }
 return {add,step}
}
function buildRental(){
 const old=parent,s=Math.SQRT1_2,A=pi/4
 const pos=(u,v)=>[19+(u+v)*s,20+(v-u)*s]
 const U=()=>s*(p.x-p.z+1),Vv=()=>s*(p.x+p.z-39)
 const zone=world.register('parkWalk',{scene,bounds:{minX:17.35,minZ:16.95,maxX:64,maxZ:65},obstacles,cameraBlocks})
 world.register('videoRental',{scene,obstacles,cameraBlocks})
 const street=group(19,0,20,A,scene)
 const col=(u,v,w,d)=>block(...pos(u,v),w,d,A)
 const inside=()=>U()>9.8&&U()<18&&Math.abs(Vv()-18)<5
 const grey=0x555267,cream=0xf4d5a3
 function batch(root,fn,clip=true){
  const before=parent;parent=group(0,0,0,0,root);fn();bake(parent,false);if(root===street)fixedCaster(parent)
  if(clip)cameraBlocks.push(parent)
  parent=before
 }
 function tower(u,v,dir,n,f,id){
  const base=group(u,0,v,-dir*pi/2,street),w=n*2.5,h=f*2.68+.45
  batch(base,()=>{
   const wall=[0x986f70,0x85839a,0x9c9091,0x7c8294][id]
   const low=id===1?3.05:id?0:3.4
   B(0,(h+low)/2,-4,w,h-low,8,wall)
   if(!id)for(const k of [-1,1])B(k*7.5,1.7,-4,5,3.4,8,wall)
   B(0,h,-4,w+.4,.24,8.4,snow);B(-2,h+.5,-4,4,1,2,grey)
   if(id&&id!==1)B(0,.32,-4,w+.14,.64,8.14,grey)
   for(let side=0;side<4;side++)at(0,0,-4,side*pi/2,()=>{
    const count=side%2?3:n,z=side%2?w/2:4
    for(let j=0;j<f;j++)for(let i=0;i<count;i++){
     let x=(i-(count-1)/2)*2.5,y=1.72+j*2.68
     if(!j&&id===1)continue; if(!j&&!id&&side%2===0&&Math.abs(x)<5)continue
     if(!j&&!side&&i===1){
      B(x,1.1,z+.06,1.58,2.2,.11,0x33454a);B(x,2.36,z+.5,2.3,.16,1.2,grey);B(x,2.45,z+.5,2.34,.08,1.24,snow);B(x,2.16,z+.15,.4,.14,.22,cream,glow);continue
     }
     const thin=id===2&&i%3===1,bw=thin?.86:1.68,on=(j*13+i*7+side+id)%11<4
     B(x,y,z+.04,bw+.13,1.59,.09,0xc8b6ae)
     B(x,y,z+.099,bw,1.45,.05,on?0xffcd8b:0x424563,on?glow:lit)
     B(x+.14,y,z+.14,.064,1.46,.05,grey);B(x,y-.78,z+.16,bw+.2,.09,.35,snow)
     {B(x,y+.31,z+.165,bw,.062,.07,cream);for(let k of [-1,1])B(x+k*(bw/2+.035),y,z+.13,.09,1.66,.26,grey);B(x,y-.79,z+.19,bw+.26,.11,.46,snow)}
     if(!side&&j&&(id===0?i%4===2:id===1?i%5<2:id===3&&i===2)){
      at(x,0,z,0,()=>balcony(0,y,{tone:(i+id+j)%4,closed:(id===1&&j%3!==0)||j%4===0}))
     }
    }
   })
  })
  if(id===1)return base; if(id)col(u+dir*4,v,8,w)
  else for(const k of [-1,1])col(14,v+k*7.5,8,5)
  return base
 }
 const hall=tower(10,18,1,8,8,0)
 const club=buildClub(tower(-12,20,-1,7,9,1));tower(16,38,1,5,7,2);tower(-19,38,-1,5,10,3)
 function section(u,v,x,z){
  const len=Math.hypot(x-u,z-v),n=Math.ceil(len/.33)
  for(let j=0;j<=n;j++)B(u+(x-u)*j/n,.55,v+(z-v)*j/n,.066,1.1,.066,ink)
  const yaw=Math.atan2(x-u,z-v)
  for(const y of [.24,1.01])B((x+u)/2,y,(z+v)/2,.068,.08,len,ink).rotation.y=yaw
  block(...pos((x+u)/2,(z+v)/2),.068,len,A+yaw)
 }
 // Brown garage: tower end v=11.25, plinth v=11.18. Separate camera occluder.
 const brownV=9.91
 batch(street,()=>{
  B(-9.89,1.29,brownV,3.89,2.58,2.33,0x625960)
  B(-9.89,2.64,brownV,4,.16,2.38,snow)
  for(const k of [-1,1]){
   B(-7.93,1.22,brownV+k*.555,.08,2.37,1.08,0x794f40)
   B(-7.86,1.09,brownV+k*.15,.09,.26,.06,ink)
  }
 })
 col(-9.89,brownV,4,2.38)
 // Hinges and side fences have independent footprints.
 const leaves=[-1,1].map(k=>{
  const hinge=group(k*2.41,0,44,0,street)
  batch(hinge,()=>{
   for(let j=0;j<8;j++)B(-k*(.13+j*.319),.98,0,.066,1.96,.075,ink)
   for(let y of [.24,1.01,1.78])B(-k*1.2,y,0,2.4,.075,.09,ink)
  },false)
  return hinge
 })
 function gate(){
  const open=walkStory.has('park78')
  leaves[0].rotation.y=open?-pi/2:0;leaves[1].rotation.y=open?pi/2:0
  return open
 }
 batch(street,()=>{
  for(let k of [-1,1]){
   B(k*2.65,1.1,44,.51,2.2,.51,grey);B(k*2.65,2.24,44,.64,.14,.64,snow)
   // End each run just outside the existing projecting plinth.
   const reach=k>0?15.89:18.89
   for(let j=8;j*.33<reach-.04;j++)B(k*j*.33,j<8?.98:.55,44,.066,j<8?1.96:1.1,.075,ink)
   for(let y of [.24,1.01])B(k*(reach+2.55)/2,y,44,reach-2.55,.068,.08,ink)
   col(k*(reach+2.37)/2,44,reach-2.37,.26)
   // Land on the masonry between the first two side windows. The far end
   // lands on the blank corner strip, ahead of the first sill.
   const start=k>0?12.68:-14.68,end=k>0?16.19:-19.19
   if(k>0){section(start,28.045,start,28.47);section(start,28.47,end,31.16)}
   else { // Trim only the part formerly buried inside the solid tower.
    const edge=28.75;section(start+(end-start)*(edge-28.04)/(31.16-28.04),edge,end,31.16)
   }
   section(end,31.16,end,31.64)
   for(let j=0;j<5;j++){
    const x=k*(4.3+j*2.42),z=45.45+.45*cos(j)
    for(let l=-4;l<=4;l++)rod(x,0,z,x+l*.185,.93+.38*cos(l+j*k),z+.44*sin(l),.042,wood)
    D(x,.09,z,.96,.32,.76,snow)
   }
  }
  // Recess between the rear corner of the shop and the residential slab.
  {
   const v=6.86
   // Blue garage.
   B(-10.10,1.29,v,4.31,2.58,3.63,0x525f67)
   B(-10.10,2.64,v,4.42,.16,3.68,snow)
   for(const k of [-1,1]){
    B(-7.93,1.22,v+k*.86,.08,2.37,1.67,0x355265)
    B(-7.86,1.09,v+k*.15,.09,.26,.06,ink)
   }
   col(-10.10,v,4.42,3.68)
  }
  // East block is rotated -1.53. Compute its actual end at the rail,
  // including the 9 cm plinth and half of the terminal post.
  const railU=10.24,c=cos(-1.53),sn=sin(-1.53)
  const startV=(14.09+.05-c*(-5+s*railU)+sn*(18-s*railU))/(s*(c-sn))
  section(railU,startV,railU,6.955)
  at(-4.12,0,16.8,-pi/2,()=>{
  for(let i=0;i<4;i++)B(0,.48+i*.195,0,2.55,.15,.13,wood)
  for(let x of [-1,1])B(x,.26,-.26,.11,.52,.6,ink)
  B(0,.49,-.28,2.6,.12,.62,wood)})
 },false)
 col(-4,16.8,.8,2.6)
 for(const [u,v] of [[-3,6],[-5.8,23.8],[5,29],[-4,39]])lamp(...pos(u,v),A+(u>0?pi:0))
 for(const [u,v] of [[6,10],[-7,13],[7,25],[-9,26],[9,35],[-9,39]])plant(...pos(u,v),.93,v%2?'birch':'lime')
 for(const near of [true,false])batch(street,()=>{
  for(let i=near?0:18;i<(near?18:45);i++){
   let u=i%9*7.6-30+3.6*(Math.floor(i/9)%2)+.65*sin(5*i),v=48.4+Math.floor(i/9)*7.6+1.04*cos(i*4)
   if(v<60&&Math.abs(u)<4.6)u=u<0?-5.4:5.1
   if(v<60&&Math.abs(u)<8)col(u,v,.55,.55)
   at(u,0,v,i,g=>{
    g.scale.setScalar(.73+.39*(1+sin(i*17)))
    if(i<9?![2,3,5,7].includes(i):i%3!==1){winterTree(i%2?'birch':'poplar',i+313,false);return}
    C(0,1,0,.16,2,.16,wood)
    for(let j=0;j<4;j++){
     let r=1.66-j*.29
     obj(cone,0,1.9+j*1.18,0,r,2.83,r,0x234745)
     for(let k=0;k<8;k++){let a=k*pi/4+j;D(cos(a)*r*.65,1.44+j*1.18,sin(a)*r*.65,r*.34,.39,r*.34,0x2d5251);D(cos(a)*r*.65,1.64+j*1.18,sin(a)*r*.65,r*.32,.27,r*.32,snow)}
     obj(cone,0,2.29+j*1.18,0,r*.84,2.27,r*.84,snow)
    }
   })
  }
 },near)
 const label=(t,x,y,z,w,h,a=0,bg='#743e36',fg='#ffebad')=>{
  const mesh=shopPrint(hall,t,x,y,z,w,h,fg,bg,a)
  resources.keep(mesh.material.map)
 }
 batch(hall,()=>{
  B(0,3.34,-4,10,.14,8,0xffe7bb)
  B(0,1.67,-7.94,10,3.34,.13,0x819284)
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)B(i-4.5,.005,-j-.5,1,.07,1,(i+j)%2?0xb6947b:0xc5a58a)
  for(const k of [-1,1]){
   B(k*4.94,1.68,-4,.13,3.36,8,0x84937d)
   B(k*1,1.25,.04,.13,2.5,.24,wood)
   B(k*2.97,1.7,-.08,4.06,3.4,.18,0x946965)
   B(k*2.97,1.72,.042,1.85,1.78,.09,cream)
   B(k*2.97,1.72,.102,1.68,1.59,.04,0x514d60)
   B(k*2.97,1.72,.14,.062,1.59,.08,cream)
   B(k*2.97,2.12,.14,1.68,.07,.08,cream)
   B(k*2.97,.86,.16,1.98,.13,.37,snow)
   B(k*1.94,3.23,-4,.52,.09,3,0xffecbd,glow)
  }
  B(0,2.94,0,2,.98,.22,wood);B(0,3.23,.44,4.45,.12,1.16,snow)
  B(0,2.82,.23,4.12,.75,.3,ink)
  B(0,2.48,.46,1.74,.062,.15,0xffe7ac,glow)
  const palette=[0x953532,0xd38c36,0x214361,0x326564,0xccb889,0x573444]
  function rack(x,z,a,n,display){
   at(x,0,z,a,()=>{
    B(0,1.21,0,n,2.42,.12,wood)
    for(let j=0;j<(display?6:5);j++){
     B(0,.23+j*.43,.21,n,.065,.46,0x673f32)
     if(display)continue;const count=Math.floor(n/(display?.31:.104))
     for(let i=0;i<count;i++){
      const X=(i+.5)*n/count-n/2,Y=.44+j*.43
      B(X,Y,.24,n/count-.014,.35,.24,palette[(i*7+j*11+i*j)%6])
      B(X,Y+.074,.367,n/count*.76,.035,.018,cream)
      if(display)D(X,Y-.036,.371,.076,.069,.012,palette[(i+2*j+2)%6])
     }
    }
   })
  }
  for(let i=0;i<3;i++)rack(-4.79,-2-i*1.96,pi/2,1.87,true)
  rack(4.79,-4,-pi/2,6,false);rack(0,-7.74,0,5.1,false)
  B(0,.27,-6,3.12,.52,.49,wood);B(0,1.05,-6,3.2,.09,.57,cream)
  B(0,.76,-5.75,3.1,.48,.024,0xbcdde4,glass)
  for(let x of [-1.52,0,1.52])B(x,.76,-6,.07,.5,.51,cream)
  for(let i=0;i<24;i++)B(-1.4+i*.12,.74,-6,.1,.38,.23,palette[i%6])
  for(let i=0;i<3;i++)B(-1.06,1.15+i*.078,-6,.43,.074,.25,palette[i])
  B(1.03,1.27,-6,.59,.35,.49,0xb7aa93);B(1.03,1.36,-5.74,.42,.12,.04,ink)
  at(6.52,0,-7.32,pi,rig=>{rig.scale.y=.68
  B(3.44,.5,-6.61,1.67,1,.92,wood)
  B(3.44,1.12,-6.61,1.37,.21,.74,ink);B(3.33,1.14,-6.23,.69,.05,.03,steel)
  B(3.44,1.77,-6.61,1.39,1.06,.87,0x383645);B(3.35,1.77,-6.16,1.04,.82,.06,0x525977)
  for(let j=0;j<3;j++)C(3.99,1.54+j*.14,-6.14,.04,.06,.04,steel).rotation.x=pi/2
  })
 })
 col(10.71,21.08,1,1.7)
 label('ВИДЕОПРОКАТ',0,2.82,.391,4,.62,0,'#ffcf74','#512820')
 ;['БОЕВИКИ','КОМЕДИИ','СЕМЕЙНОЕ КИНО'].forEach((t,i)=>label(t,-4.44,2.55,-2-i*1.96,1.87,.32,pi/2))
 label('КАССА',0,2.68,-7.6,1.48,.34)
 const catalog=[[["Терминатор 2: Судный день",357423094,true],["Марс атакует!",330399967,true],["Рэмбо II",295438321,true],["Гладиатор",0,true],["Дикий, дикий Запад",1,true],["13-й воин",7,true],["Ангелы Чарли",33,true],["Армагеддон",41,true],["Бегущий человек",49,true],["Без лица",51,true],["Блэйд 2",60,true],["Борт номер один",65,true],["Брат",66,true],["Властелин колец: Две крепости",89,true],["Двойной форсаж",138,true],["День независимости",144,true],["Звёздная пехота",182,true],["Звездные врата",183,true],["Люди Икс 2",245,true],["Матрица: Революция",250,true],["Мумия возвращается",289,true],["Парк Юрского периода",351,true],["Парк Юрского периода 2: Затерянный мир",352,true],["Пираты Карибского моря Проклятие черной жемчужины",365,true],["Скала",443,true],["Смертельное оружие 4",451,true],["Терминатор 3: Бунт машин",485,true],["Час пик",527,true],["Час пик 2",528,true],["Чужой 4: Воскрешение",537,true],["Остров головорезов",340,true],["Ронин",419,true],["Шакал",539,true],["Внезапная смерть",93,true],["И целого мира мало",186,true],["Двойная команда",137,true],["Три икса",492,true],["Царь скорпионов",520,true],["Затерянные в космосе",178,true],["Бумер",69,true]],[["Кавказская пленница",345219102,true],["48 часов",9,true],["Американский пирог 2",28,true],["Анализируй это",31,true],["Бедная Саша",50,true],["Без чувств",53,true],["Вам письмо",76,true],["Война супругов Роуз",99,true],["Девять ярдов",143,true],["Иван Васильевич меняет профессию",187,true],["Крокодил Данди в Лос-Анджелесе",223,true],["Лжец, лжец",232,true],["Операция «Ы» и другие приключения Шурика",329,true],["Особенности национальной политики",336,true],["Рыбка по имени Ванда",423,true],["Служебный роман",447,true],["Смокинг",453,true],["Такси 2",477,true],["Цыпочка",522,true],["Особенности национальной рыбалки",337,true],["Девчата",141,true],["Джентльмены удачи",147,true],["Особенности национальной охоты в зимний период",335,true],["Большой бизнес",64,true],["Веселая пасха",85,true],["Всплеск",106,true],["Двойные неприятности",139,true],["Доктор Джекилл и Мисс Хайд",155,true],["Ширли-мырли",545,true],["Девять месяцев",142,true],["Не валяй дурака...",298,true],["Привычка жениться",391,true],["Свадьба моего лучшего друга",431,true],["Хочу в тюрьму",518,true],["С какой ты планеты?",425,true],["Арлетт",40,true],["Святоша",434,true],["Операция С Новым Годом",331,true],["Одиноким предоставляется общежитие",320,true],["Любовь и голуби",241,true]],[["Король Лев",366300898,true],["101 далматинец",6,true],["Алиса в стране чудес",24,true],["Проект «Альф»",25,true],["Бадди",46,true],["Бетховен 2",57,true],["Вилли Вонка и шоколадная фабрика",88,true],["Гениальные младенцы",109,true],["Дети шпионов",146,true],["Мой любимый марсианин",275,true],["Новые приключения Стича",310,true],["Операция «Слон»",328,true],["Рождество с Вилли Гавом",413,true],["Силач Санта Клаус",439,true],["Скуби-Ду",445,true],["Солдатики",458,true],["Чародеи",526,true],["Кудряшка Сью",225,true],["Динозавры",149,true],["Бетховен-5 Большая лапа",58,true],["Большие гонки",63,true],["Галгамет",108,true],["Робинзон Крузо",412,true],["Остров МакКинси",341,true],["Аргонавты",39,true],["Верные друзья",84,true],["31 июня",8,true],["Труффальдино из Бергамо",497,true],["Фанфан-тюльпан",510,true],["Чаплин · том 6",524,true],["Великий Мерлин",79,true],["Игрок с идеальным замахом",188,true],["История вечной любви",195,true],["Их поменяли телами",196,true],["Коронный бросок Эрнеста",216,true],["Макс и жестянщики",246,true],["Паспорт в Париж",357,true],["Питер Пэн",367,true],["Мачеха",251,true],["Минута в Нью-Йорке",260,true]]]
 const films=catalog.flat(), prints=nearbyPrints()
 function photo(file,x,y,z,w,h,a){
  const map=prints.add('assets/'+file)
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  resources.keep(map,mesh.geometry,mesh.material);mesh.position.set(x,y,z);mesh.rotation.y=a;hall.add(mesh)
  return mesh
 }
 photo('maskPoster.jpg',-3.85,1.93,-7.82,1.29,1.92,0)
 photo('toyPoster.jpg',3.59,1.93,-7.82,1.29,1.92,0)
 let film,screen,hls,live=false,atHome=false,session=0
 const channel='https://stream.smotrim.ru/hls2/doverie/playlist_3.m3u8'
 function stopTV(error=false){
  if(!live)return
  live=false;session++;screen.visible=false;film.volume=0;film.pause()
  if(atHome){
   crtSurface.material.map=crtMap
   if(error===true&&indoors&&!menuOpen)tell('Канал сейчас недоступен')
   atHome=false
  }
  hls?.destroy();hls=null
  film.removeAttribute('src');film.load()
 }
 function startTV(home=false){
  if(live)return
  atHome=home===true
  const id=++session
  if(!film){
   film=document.createElement('video')
   film.crossOrigin='anonymous';film.playsInline=true;film.volume=0
   const map=new T.VideoTexture(film);map.colorSpace=T.SRGBColorSpace
   screen=new T.Mesh(new T.PlaneGeometry(1.03,.55),new T.MeshBasicMaterial({map}))
   screen.visible=false;screen.position.set(3.17,1.77*.68,-1.197);screen.rotation.y=pi
   resources.keep(map,screen.geometry,screen.material);hall.add(screen)
  }
  live=true
  film.onplaying=()=>{
   if(session!==id||!live)return
   if(atHome)crtSurface.material.map=screen.material.map
   else screen.visible=true
  }
  film.onerror=()=>{if(session===id&&film.error)stopTV(true)}
  if(film.canPlayType('application/vnd.apple.mpegurl'))film.src=channel
  else if(window.Hls?.isSupported()){
   hls=new Hls({backBufferLength:10})
   hls.on(Hls.Events.ERROR,(_,e)=>{if(session===id&&e.fatal)stopTV(true)})
   hls.loadSource(channel);hls.attachMedia(film)
  }else return stopTV(true)
  tvTick()
  film.play().catch(e=>{if(session===id&&live&&(atHome||e.name!=='AbortError'))stopTV(true)})
 }
 function tvTick(){
  if(!live)return
  if(atHome){
   if(!indoors||menuOpen||shop.active||homeTape.active||!$('retro').hidden)return stopTV()
   const d=Math.hypot(p.x-loungeTV.x,p.z-loungeTV.z)
   film.volume=muted||paused||document.hidden||!document.hasFocus()?0:levels[0]/100*.85/(1+.18*d)
   return
  }
  if(!inside()||indoors||shop.active||menuOpen)return stopTV()
  const distance=Math.hypot(Vv()-21.17,U()-10.71)
  film.volume=muted||paused||document.hidden||!document.hasFocus()?0:levels[0]/100*.85/(1+.18*distance)
 }
 const shelf=buildTapeShelves(hall,catalog,photo,actorsLater)
 function actorsLater(){return actors}
 const door=group(-.96,0,.06,0,hall)
 batch(door,()=>{
  for(let x of [.05,1.87])B(x,1.23,0,.1,2.46,.12,wood)
  B(.96,.4,0,1.85,.8,.11,wood);B(.96,2.38,0,1.89,.13,.11,wood)
  B(.96,1.56,0,1.74,1.55,.04,0x9bccdd,glass);B(1.69,1.07,.11,.07,.41,.09,cream)
 },false)
 for(let k of [-1,1]){
  col(10,18+k*3,.19,4.13);col(14,18+k*4.72,8,.78)
 }
 col(17.94,18,.18,10);col(16,18,.57,3.2);col(17.68,18,.56,5.1);col(16.92,18,.75,.86)
 col(10,18,.13,1.92)
 const actors=[]
 for(const [x,z,a,size,c] of [[0,-6.92,0,1.24,0],[-2.38,-6.45,-.7,.87,0xbc4431],[3.44,-3.42,1.95,1.09,0x324d80],[3.27,-4.56,.89,1.13,0x756040]]){
  parent=hall
  const kid=c?person(x,z,a,c,0x392b36,size,'stand',undefined,true,false,actors.length+1):indoorAdult(x,z,a,'seller')
  actors.push(kid);kid.root.position.y=.04
  if(c)col(10-z,18+x,.62,.7)
 }
 parent=old
 const entryLamp=new T.PointLight(0xffba70,26,5.6,1.55)
 entryLamp.position.set(0,2.39,.46);hall.add(entryLamp)
 streetLights.register(entryLamp,-.12*s,.12*s,2.4)
 for(let x of [-2,2]){const l=new T.PointLight(0xffdfad,13,6,1.4);l.position.set(x,2.99,-4);hall.add(l)}
 const charm=group(11.65,.087,29.05,0,street)
 parent=charm
 I(0,0,0,.14,.07,.172,0x193986)
 B(0,.062,-.013,.148,.02,.136,0xf0b341)
 B(0,.075,-.013,.12,.01,.104,0x96b79b)
 for(const x of [-.054,0,.054])I(x,.055,.079,.018,.015,.018,0xffcd5e)
 bake(charm,false);parent=old
 let goingHome=null,owner=null,ownerShown=false,chirp=0
 function updateLostPet(u,v,here){
  charm.visible=!walkStory.has('petFound')
  if(charm.visible&&!here&&!club.inside()&&audio&&!muted&&!walkStory.talking&&t>chirp){
   const d=Math.hypot(u-11.65,v-29.05)
   if(d<6){tone(1230,1160,.085,.03*(1-d/6),0,master,'square');chirp=t+2.3+d*.42}
  }
  if(ownerShown&&owner&&walkStory.has('petReturned'))goingHome=walkHome78(owner,[pos(7,19.1),pos(5.15,18),pos(4.5,15.3),pos(4.55,12.4)])
  if(goingHome){ownerShown=false;if(goingHome())goingHome=null;return}
  if(!walkStory.petOwnerReady())ownerShown=false
  else if(walkStory.has('petWaiting'))ownerShown=true
  else if(here||Math.hypot(u-10,v-18)>9)ownerShown=walkStory.showOwner()
  if(ownerShown&&!owner){
   const saveParent=parent;parent=scene
   const [x,z]=pos(8.03,20.64)
   owner=person(0,0,0,0x395f93,0xc95a34,1,'stand',undefined,true,true,2)
   owner.root.position.set(x,0,z);owner.root.scale.setScalar(.94);parent=saveParent
  }
  if(owner){
   owner.root.visible=ownerShown
   if(ownerShown){
    owner.body.rotation.y=.1*sin(t*1.45)
    owner.arms[0].rotation.x=-.32+.15*sin(t*2)
    owner.root.rotation.y=Math.hypot(u-8.03,v-20.64)<3?Math.atan2(p.x-owner.root.position.x,p.z-owner.root.position.z):-2.92
   }
  }
 }
 function limit(){
  const u=U(),v=Vv()
  const max=v>12.5&&v<23.5?18:v>=28?15.68:v>=7?9.7:v>=4?9.91:Math.max(4,4.3+v)
  const min=v>11.25&&v<28.75?-20:v>=27.5?-18.68:v>=11.10?-11.7:v>=5?-7.59:Math.min(-2.34,-2.34-v)
  const open=gate(),lane=open&&v>43.58&&Math.abs(u)<2.07
  const edge=v<46.74?2.06:3.94
  const inPark=open&&(lane||v>44.38)
  const [x,z]=inPark?pos(clamp(u,-edge,edge),Math.min(v,59.2)):pos(clamp(u,min,max),Math.min(v,43.58))
  p.x=x;p.z=z
 }
 function frame(dt){
  const u=U(),v=Vv(),here=inside();gate();updateLostPet(u,v,here);mars.streetTick(u,v)
  if(!school.active)world.enter(club.inside()?'computerClub':here?'videoRental':v>2?'parkWalk':'courtyard')
  if(v>0&&Math.abs(u)<24)flurry.position.set(Math.max(0,p.x-16),0,Math.max(0,p.z-16))
  else flurry.position.set(0,0,0)
  const doorDistanceSq=(u-10)**2+(v-18)**2
  if(doorDistanceSq<32**2)prints.step()
  shelf.setNearby(doorDistanceSq)
  club.tick(dt);flurry.visible=!here&&!club.inside()
  actors.forEach((kid,i)=>{const s=t+i*2.64
   const reach=Math.max(0,sin(s*.99))**5
   kid.body.rotation.y=.1*sin(s*1.4)
   kid.body.rotation.x=.035+.06*reach
   if(kid.gaze){kid.gaze.rotation.y=.36*sin(.83*s);kid.gaze.rotation.x=.11+.16*sin(1.45*s)}
   kid.arms[1].rotation.x=-.28-.18*sin(s*1.5)-.79*reach})
 }
 let chosen=-1
 const mars=mars78(hall,street,actors[0],stopTV,startTV,()=>chosen=-1)
 const owned=()=>shop.tapes
 function focus(){if(club.inside()||club.prompt())return club.prompt()
  const x=Vv()-18,z=10-U()
  const spot=(name,action)=>[0,0,name,action,'rental']
  if(Math.abs(x)<1.5&&Math.abs(z)<1.65)return spot(inside()?'Выйти из проката':'Войти в прокат','door')
  if(!inside()&&!walkStory.has('petFound')&&Math.hypot(U()-11.65,Vv()-29.05)<1.42)return spot('Поднять тамагочи','lostPet')
  if(!inside()&&ownerShown&&Math.hypot(U()-8.03,Vv()-20.64)<1.68)return spot('Поговорить с мальчиком','petOwner')
  if(!inside())return null
  if(z< -4.09&&Math.abs(x)<1.93)return spot(chosen===1?'Проверить конец записи':chosen<0?'Поговорить с продавцом':'Получить «'+films[chosen][0]+'»','seller')
  if(x< -3.03&&z<-.85||x< -2.12&&z<-.85&&z> -5.52){
   const i=clamp(Math.round((-z-2)/1.96),0,2)
   return spot('Выбрать кассету',i)
  }
  if(x< -1.94&&Math.hypot(x+2.38,z+6.45)<1.24)return spot("Поговорить с мальчиком","kid")
  if(x>1.86&&z< -2&&z> -5.6)return spot('Заговорить с ребятами',z< -4?'girl':'boy')
  return null
 }
 const lines={
  kid:['Ты что берёшь?','Аладдина! Там джинн из лампы. У нас дома такая же, только настольная.','А страшный?','Я на змее глаза закрываю. Всё остальное нормально.'],
  boy:['Что выбрали?','Она хочет «Титаник». А мне обе кассеты потом сюда тащить.','А комедию?','Давай «Маску». Только ты ей сам скажи.'],
  girl:['Что ищете?','«Титаник». Он говорит, что уже видел. А сам на первой кассете уснул!','Что посоветуешь?','«Маску». Я её уже наизусть знаю.'],
  seller:['Как взять фильм?','Выбирай коробку слева, а я тебе кассету достану.','Что сегодня берут?','«Терминатора». Только перемотай потом на начало, ладно?']
 }
 function act(a){if(typeof a==='string'&&a.startsWith('club')){club.act(a);return}
  until=0
  if(a==='lostPet'&&focus()?.[3]===a)return walkStory.foundPet()
  if(a==='petOwner'&&focus()?.[3]===a)return walkStory.givePet()
  if(a==='door'){
   const leaving=inside(),[x,z]=pos(leaving?8.17:11.88,18)
   clearControls();endLook();p.set(x,0,z)
   yaw=leaving?3*pi/4:-pi/4;angle=hero.root.rotation.y=yaw+pi
   if(!leaving)startTV();tvTick();pitch=.19;arm=1.35;world.enter(leaving?'parkWalk':'videoRental');camera(1);return
  }
  if(a==='seller'&&chosen>=0){
   if(chosen===1)return mars.begin()
   shop.collection.checkout(chosen);return
  }
  if(typeof a==="number"){shelf.enter(a);return}
  shop.collection.video(a,false)
 }
 return {mars,club,tvTick,get homeTV(){return atHome&&live},homeOn(){startTV(true)},homeOff(){if(atHome)stopTV()},shelf,inside,limit,frame,focus,act,films,owned,lines,price:1,
  issue(i){
   if(i===1||i!==chosen)return 'Выбери коробку у полки.'
   const error=shop.rent(films[i][1],1)
   if(error)return error
   message='Держи! «'+films[i][0]+'» теперь в карманах.';until=t+3;chosen=-1;return ''
  },
  choose(i){if(i===1&&(!walkStory.has('petReturned')||walkStory.has('park78')))return;shelf.exit();chosen=i;message='За кассетой — к продавцу.';until=t+2.5},
  reset(){mars.reset();shelf.exit(true);chosen=-1}}

}
