'use strict'
function createWalkStory(){
 const momBudget=15,peasPrice=12,change=momBudget-peasPrice
 const momBalance=()=>has('cash')&&!has('peas')?momBudget:0
 const key='story.v1',fmt=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 const fresh=()=>({events:{},minute:1000,log:[],point:null})
 let data=save.json(key)||fresh(),running=false,next,cancel,route=null,previous='',lastCheck=0
 // Replace the old objective in saves made before the flashlight was manual.
 for(const row of data.log)if(/^Весь двор потемнел\./.test(row[1]))row[1]='Весь двор потемнел. Попробую осмотреться с фонариком'
 const has=id=>!!data.events[id]
 const dialog=document.createElement('dialog')
 dialog.id='walkTalk'
 const css=document.createElement('style')
 css.textContent=`#walkTalk{box-sizing:border-box;position:fixed;inset:auto 0 max(6vh,env(safe-area-inset-bottom));margin:0 auto;width:min(92vw,500px);max-height:84dvh;border:1px solid #ffffff28;border-radius:22px;color:#fff9ec;background:#151f39f7;padding:20px 24px;box-shadow:0 12px 38px #09102e55;font:500 clamp(16px,2.2vw,19px)/1.42 system-ui;text-align:left}#walkTalk::backdrop{background:#10162b26}#walkTalk b{color:#ffcb83;font-size:15px}#walkTalk p{margin:8px 0 16px}#walkTalk footer{display:flex;flex-wrap:wrap;gap:8px}#walkTalk footer button{position:static;box-shadow:none;font:600 15px system-ui;min-height:44px;border:none;padding:10px 16px;border-radius:13px;background:#ffc477;color:#192035;cursor:pointer;margin:3px}#walkTalk button+button{background:#364461;color:white}`
 document.head.append(css);document.body.append(dialog)
 window.speechSynthesis?.getVoices()
 let voiceLine=null,treeLine=null
 function voice(who,text,tree=false,events){
  treeLine=null
  if(!window.speechSynthesis)return
  speechSynthesis.cancel()
  if(muted||!levels[2])return
  const voices=speechSynthesis.getVoices().filter(v=>v.localService&&/^ru/i.test(v.lang))
  const male=who==='Парень'||who.startsWith('Дядя'),preferred=male?/pavel|павел|dmitry/i:/irina|ирина|svetlana/i
  const selected=voices.find(v=>preferred.test(v.name))||voices[0]
  if(!selected||paused)return
  const line=new SpeechSynthesisUtterance(text);line.voice=selected;line.rate=who==='Зоя Ивановна'?.89:.96;line.volume=levels[2]/100;line.pitch=who==='Валентина Петровна'?.87:who==='Ты'?1.12:1
  if(tree){
   treeLine=line
   line.onend=line.onerror=()=>{if(treeLine===line)treeLine=null}
  }
  if(events){
   line.onstart=events.start;line.onend=events.end;line.onerror=events.error
  }
  voiceLine=line
  try{speechSynthesis.speak(line);return line}catch{events?.error()}
 }
 function silence(){treeLine=null;window.speechSynthesis?.cancel()}
 dialog.addEventListener('close',()=>{if(!dialog.open)silence()})
 function talk(rows,done,button='Хорошо',alt){
  clearControls();endLook();yardAudio.pauseChat();rental.club.quiet();if(speaker&&['key','reply','frost','start','weather'].includes(speaker.yardLine))speaker.stop()
  function render(){
   const [who,text]=rows.shift()
   dialog.replaceChildren()
   let container=dialog
   function add(type,value,fn){const el=document.createElement(type);el.textContent=value;if(fn)el.onclick=fn;container.append(el);return el}
   add('b',who+'   ·   '+fmt(data.minute));add('p',text)
   next=()=>{if(rows.length)return render();dialog.close();clearControls();done?.()}
   cancel=!rows.length&&alt&&alt[2]||next
   container=document.createElement('footer');dialog.append(container)
   const btn=add('button',rows.length?'Дальше':button,next)
   if(!rows.length&&alt)add('button',alt[0],()=>{dialog.close();clearControls();alt[1]?.()})
   if(!dialog.open){if($('attic75'))dialog.showModal();else dialog.show()}
   btn.focus();voice(who,text)
  }
  render()
 }
 dialog.oncancel=e=>e.preventDefault()
 window.addEventListener('keydown',e=>{
  if(!dialog.open||paused||e.code==="KeyM"||e.target.closest?.("#pauseToggle,#volume12"))return
  e.stopImmediatePropagation()
  if(e.code==='Tab')return
  e.preventDefault()
  if(!e.repeat&&['KeyE','Enter','Space','Escape'].includes(e.code)){
   if(e.code==='Escape')cancel()
   else if(e.code==='Enter'&&dialog.contains(document.activeElement))document.activeElement.click()
   else next()
  }
 },true)
 function point(){
  if(rental.mars.active||route||dressing||air||ride>=0||mode||miniGames.active||hockey.active||frosty.busy)return data.point
  return {place:indoors?'flat':shop.active?'shop':'yard',x:p.x,y:p.y,z:p.z,yaw,pitch,angle,homeAngle,ready}
 }
 function sync(){
  if($('time').textContent!==fmt(data.minute))$('time').textContent=fmt(data.minute)
  envelope.visible=!has('cash')
  shop.collection.journalButton.hidden=!data.log.length
 }
 function commit(d,amount=0,extra){
  if(d.events.final82)d.minute=0;d.point=point()
  const patch={...extra,[key]:JSON.stringify(d)}
  if(!(amount?shop.credit(amount,patch):save.write(patch))){
   if(!dialog.open)talk([['Дневник','Не удалось сохранить прогулку. Проверь свободное место в браузере.']])
   return false
  }
  data=d;sync();if(amount)shop.syncWallet();return true
 }
 function mark(id,text,weight=0,amount=0,done,extra){
  if(has(id)){done?.();return true}
  const d=structuredClone(data)
  d.events[id]=true
  const firstTick=weight&&d.minute===1000
  if(firstTick&&has('noticedClock'))text+=' Странно… Часы наконец пошли!'
  d.minute=has("final82")?0:Math.max(d.minute,Math.min(1429,d.minute+weight))
  if(text)d.log.push([d.minute,text])
  const ok=commit(d,amount,extra)
  if(ok&&id!=='first'&&firstTick&&has('noticedClock')){const text='Часы наконец пошли. Запишу в дневник.';if(shop.active)shop.feedback(text);else if(indoors)tell(text);else{message=text;until=t+4}}if(ok)done?.()
  return ok
 }
 function checkpoint(force=false){
  if(!running||menuOpen||invitation)return
  if(!force&&performance.now()-lastCheck<4000)return
  lastCheck=performance.now()
  if(route)return
  const now=JSON.stringify(point())+(data.carry80||0)
  if(now!==previous&&commit({...data}))previous=now
 }
 function take(){
  if(mark('cash','Взял с тумбочки 15 ₽ на горошек.'))tell('Мамины 15 ₽ на горошек — в отдельном кармане.')
 }
 function intro(){
  talk([["Мама","Отдохни от своих игр и заодно прогуляйся, нужно в магазин за горошком зайти. Деньги на банку на тумбочке, сдачу себе оставь"],["Ты","Ладно, мам."]],()=>mark('intro','Мама попросила купить горошек у тёти Нины.'))
 }
 function pcTicket(){
  if(has('pc75')){talk([['Администратор',has('pcDebt')?'Билет у тебя. Рубль занесёшь потом.':'Билет у тебя, третий свободен.']]);return}
  const debt=shop.wallet<1
  talk([['Администратор',debt?'Третий свободен. Билет на весь вечер — рубль. Давай пока запишу на тебя?':'Третий свободен. Билет на весь вечер — рубль. Берёшь?']],()=>{
   if(has('pc75'))return
   const d=structuredClone(data);d.events.pc75=true
   if(debt)d.events.pcDebt=true
   else if(shop.wallet<1)return pcTicket()
   d.log.push([d.minute,debt?'Администратор пустил за третий компьютер в долг. С меня рубль.':'Купил билет на ПК-03 за 1 ₽. Можно играть весь вечер.'])
   if(commit(d,debt?0:-1))shop.syncWallet()
  },debt?'Записать в долг':'Заплатить 1 ₽',['Не сейчас',null,()=>dialog.close()])
 }
 function start(newGame){
  if(invitation)return
  running=true;previous='';sync();garland80(0);if(has('final82'))finale82.restore()
  const a=data.point
  if(a){
   ready=a.ready
   if(a.place!=='flat'){ready=true;outdoors(true);if(a.place==='shop')shop.enter()}
   p.set(a.x,a.y,a.z);yaw=a.yaw;pitch=a.pitch;homeAngle=a.homeAngle;angle=a.angle
   hero.root.rotation.y=indoors?homeAngle:angle
   if(!indoors&&!shop.active)camera(1)
  }
  if(has('night81')&&!has('back81'))night81.resume()
  if(has('attic75')&&!data.leftAttic&&!has('floor75'))rental.club.resumeAttic()
  if(indoors&&ready)changeModel(outfit,flat,p,homeAngle)
  if(!indoors&&!has('first')&&!shop.active)outside()
  if(!has('intro')){
   if(newGame)route=createIntro84((who,text,events)=>voice(who,text,false,events),silence)
   else{p.set(2.52,0,4.55);hero.root.rotation.y=homeAngle=pi/2;intro()}
  }
  else if(indoors&&has('peas')&&!has('home'))home()
 }
 function home(){
  if(!has('peas')||has('home'))return
  talk([["Мама","Принёс? Умница. Давай раздевайся."],["Ты","Мам, ну ещё пять минут! Мы ёлку во дворе наряжать будем."],["Мама","Ладно, беги. Только к столу возвращайся. На, возьми себе на сладкое."]],()=>mark('home','Отдал горошек. Мама дала 5 ₽ на сладкое и разрешила ещё погулять.',38,5),'Спасибо, мам!')
 }
 function outside(){
  if(invitation)return
  if(!has('first')){
   const bonus=outfit[1]===1
   talk([["Ты","Странно… Пока собирался, ни минуты не прошло. Часы встали, что ли?"]],()=>{
    if(has('first')||!mark('noticedClock','Часы стоят на 16:40.'))return
    if(mark('first',bonus?'В подкладке пальто нашёл рубль.':'',bonus?8:0,bonus?1:0)&&bonus)
     talk([['Ты','О, рубль в кармане!']])
   })
  }else if(has('home'))mark('second','Снова во дворе. До Нового года ещё есть время.',10)
  checkpoint(true)
 }
 // The porch and both neighbours fit inside the voluntary approach area.
 let turning=false
 function requireGrans(){
  if(has('grans'))return true
  if(invitation)return false
  if(dialog.open||indoors||menuOpen||shop.active||paused)return false
  if(!has('first')){outside();return false}
  turning=true
  chat('cold',true)
  return false
 }
 function porch(dt){
  if(invitation||indoors||menuOpen||shop.active||night81.active)return
  if(turning&&dialog.open){
   angle=Math.atan2(-6.9-p.x,-11.22-p.z)
   // The camera boom points away from the scene. Follow the shortest arc.
   const delta=angle+Math.PI-yaw, blend=1-Math.exp(-8*dt)
   yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*blend
   pitch+=(.21-pitch)*blend
   return
  }
  turning=false
  if(has('grans')||!has('first')||dialog.open||air||ride>=0||angel>=0||frosty.busy)return
  if(Math.hypot(p.x+9.47,p.z+8.36)>4.6&&Math.hypot(p.x+6.9,p.z+11.22)>2.25)requireGrans()
 }
 function chat(kind,called=false){
  const gran=kind==='cold'
  if(dialog.open)return
  if(!gran&&!requireGrans())return
  if(!gran&&has('carReward')&&!state(3)){claimToy(3);return}
  if(has('final82'))return talk([[gran?'Валентина Петровна':'Дядя Коля','С Новым годом!']])
  const repair=()=>talk([["Ты","А что, машина не заводится? Давайте я посмотрю."],["Дядя Коля","О, а ты чего, в машинах разбираешься? Ну давай, попробуй."]],()=>miniGames.open(3),'Заглянуть под капот',['Потом',null,()=>dialog.close()])
  if(gran){
   const greeting=outfit[1]===1?'В пальто сегодня? Ну, жених!':outfit[1]===2?'А лыжи-то чего не взял?':['Ишь, какой пушистый помпон!','В ушанке сегодня? Вот и славно, морозит.','Какая шапка полосатая! Издалека тебя видать.'][outfit[0]]
   if(has('grans'))return talk([['Валентина Петровна',greeting]])
   const finish=()=>{turning=false;mark('grans','Ребята растащили игрушки. Спросить дядю Колю и дядю Сашу об игрушках и гирлянде. В прошлом году без пяти двенадцать пропала звезда.',25)}
   const hello=called?[['Валентина Петровна','А здороваться со старшими тебя не учили?'],['Ты','Здравствуйте!']]:[]
   talk([...hello,['Валентина Петровна','Здравствуй! '+greeting],
    ['Ты','А чего ёлка до сих пор голая?'],
    ['Зоя Ивановна','Да ребята игрушки растащили. У дяди Коли с дядей Сашей тоже что-то осталось, да и с гирляндой у них беда. Сходи спроси'],
    ['Валентина Петровна','Зой, помнишь, как в прошлом году? Без пяти двенадцать свет моргнул, и звезда с макушки пропала'],
    ['Зоя Ивановна','Так ведь и не нашли до сих пор! Ну, иди гуляй!'],
    ['Ты','Всего доброго!']],finish,'Закрыть')
   return
  }
  // An old walk may have fixed the lights without recording a successful repair.
  if(has('given80')&&!state(3)&&!has('carReward'))return repair()
  if(has('tree80'))return talk(toys.every((_,i)=>state(i)===2)
   ?[['Дядя Коля','Красота! Осталось только звезду на макушку']]
   :[['Дядя Коля','Ну вот, с гирляндой разобрались. Теперь бы ёлку нарядить'],['Дядя Саша','Да успеем ещё. До Нового года время есть']])
  if(has('given80'))return talk([['Дядя Саша','Сейчас управимся!']])
  if(has('bulb79'))return talk([['Ты','Дядь Коль, я нашёл лампочку!'],['Дядя Коля','Точно такая! Давай сюда. Саш, держи провод.']],
   ()=>mark('given80','Отдал лампочку дяде Коле и дяде Саше.'),'Отдать лампочку')
  if(has('carReward'))return talk([['Дядя Коля','Слышишь, как ровно работает? Спасибо, выручил!']])
  if(has('men'))return repair()
  const finish=()=>mark('men','Лампочка разбилась. Из-за пустого патрона гирлянда не горит. Поиграть с ребятами и поискать спрятанную игрушку у гаражей.',18)
  talk([["Ты","Дядь Коль, а что с гирляндой?"],["Дядя Коля","Думали, сломалась. Оказалось, лампочка разбилась. Один патрон пустой, вот вся гирлянда и не горит"],["Дядя Саша","Хотели съездить за новой. Только вот машина не заводится"],["Дядя Коля","Да её ещё найти надо. Такие лампочки уже давно не продают"],["Ты","А я могу чем-нибудь помочь?"],["Дядя Саша","Игрушки у ребят поспрашивай. Поиграй с ними, может, отдадут. Одну ещё у гаражей спрятали, никак найти не можем"]],finish,'Пока!',['Предложить помощь',()=>{if(finish())repair()}])
 }
 // Money on the hallway shoe cabinet. Only the envelope disappears.
 const envelope=new T.Group()
 flat.add(envelope)
 function box(where,x,y,z,w,h,d,color){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));o.position.set(x,y,z);where.add(o)
 }
 box(flat,4.95,.69,-2.5,.84,.065,.78,0x98633f)
 for(const x of [4.61,5.29])box(flat,x,.52,-2.5,.055,.36,.72,0x815338)
 envelope.position.set(4.95,.732,-2.35);envelope.rotation.y=.18
 box(envelope,0,0,0,.42,.016,.24,0xffebc4)
 box(envelope,.02,.012,0,.32,.009,.16,0x849e75)
 box(envelope,-.07,.018,0,.06,.005,.16,0xefdfb7)
 envelope.visible=!has('cash')
 window.addEventListener('pagehide',()=>checkpoint(true))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint(true)})
 return {get midnight(){return data.minute===0},get treeSpeaking(){return !!treeLine&&(speechSynthesis.speaking||speechSynthesis.pending)},updateVoice(){if(muted||!levels[2])silence();else if(dialog.open&&voiceLine){const text=dialog.querySelector('p')?.textContent;if(text)voice(dialog.querySelector('b').textContent.split('   ·')[0],text)}},get talking(){return dialog.open},momBalance,peasPrice,change,start,get runningIntro(){return !!route},poseIntro(){route?.pose()},moveIntro(dt){
  if(!route.tick(dt)){
   route.stop();route=null;clearControls();intro();return false
  }
  return !!route.walking
 },checkpoint,chat,home,outside,has,take,talk,pcTicket,requireGrans,porch,
  discovery78(id){
   if(id==='park78'&&has('petReturned'))return mark(id,'В конце «Марс атакует!» я увидел наш парк и свет между деревьями. Продавец увидел только помехи.',15)
   if(id==='contact78'&&has('park78'))return mark(id,'Луч поднял меня на борт тарелки. Там двое марсиан, и оба говорят по-русски!',15)
  },
  board79(){
   if(!has('park78')||has('bulb79'))return false
   return mark('aboard79','В глубине парка меня поднял луч.',0)
  },
  voice,
  event81(id,text,minute=data.minute){
   if(has(id))return false
   const d=structuredClone(data)
   d.events[id]=true;d.minute=minute
   if(text)d.log.push([minute,text])
   if(id==='flash81')return shop.trade81({[key]:JSON.stringify({...d,point:point()})},()=>{data=d;sync()})
   return commit(d)
  },
  get carry80(){return data.carry80||0},
  carryStep(seconds,done){
   data.carry80=seconds
   if(done)return mark('tree80','Гирлянда на ёлке.')
   return false
  },
  bulb79(){
   if(!has('aboard79'))return false
   return mark('bulb79','Марсиане подарили лампочку для гирлянды. Отнесу её мужикам у машины.',has('contact78')?0:15)
  },
  petHeld:()=>has('petFound')&&!has('petReturned'),
  foundPet(){
   if(has('petFound'))return
   if(mark('petFound','Нашёл за домом видеопроката тамагочи.',8)){
    pocketPet.reset()
    talk([['Ты','Ого, тамагочи! Кто-то потерял. Может, в видеопрокате знают, чей?']])
   }
  },
  askPet(){
   if(!has('petFound')||has('petReturned'))return
   talk([['Ты','Я тут тамагочи нашёл. Никто не искал?'],['Продавец',has('flashback76')?'Да, заходил тут один мальчишка, искал. Может, ещё возле дома ходит':'Видел тут мальчишку у проката, что-то в снегу искал. Может, ещё зайдёт']],()=>mark('petAsked','Продавец видел мальчика, который что-то искал у проката.',5))
  },
  showOwner(){return this.petOwnerReady()&&mark('petWaiting','')},
  petOwnerReady(){return has('petFound')&&has('petAsked')&&has('flashback76')&&!has('petReturned')},
  givePet(){
   if(!this.petOwnerReady())return
   talk([['Мальчик','Ты тут тамагочи не видел? Я весь снег перерыл.'],['Ты','Вот этот твой?']],()=>{
    if(!this.petOwnerReady())return
    talk([['Мальчик','Мой! Спасибо! Я уж думал, всё, пропал… Слушай, ты кино про пришельцев любишь?'],['Ты','Ага! «День независимости» смотрел.'],['Мальчик','А «Марс атакует!»?'],['Ты','Нет, не видел.'],['Мальчик','Возьми тут в прокате, я как раз вернул. Только там конец затёрт.']],()=>{
     if(this.petOwnerReady())mark('petReturned','Вернул тамагочи мальчику. Он посоветовал «Марс атакует!» и предупредил, что конец кассеты затёрт.',15)
    },'Спасибо!')
   },'Отдать тамагочи',['Потом',null,()=>dialog.close()])
  },
  hasMedkit:()=>has('med75')&&!has('treated76'),
  treat76(){return has('med75')&&!has('treated76')&&mark('treated76','Отдал аптечку парню у «Продуктов». Он поскользнулся и ушиб ногу. Аптечка помогла!',10)},
  listen76(done){
   if(!has('treated76')||has('flashback76'))return
   talk([["Парень","Слушай, и правда не болит! Чудеса... Второй раз уже со мной у этого магазина что-то странное происходит."],["Ты","А в первый раз что было?"],["Парень","В прошлом году, без пяти двенадцать, вышел я из этого магазина. А вокруг темнота, даже луны не видно. Жалко, фонарика с собой не было, а то бы осмотрелся. Потом моргнул — и снова стою у магазина. Фонари горят, люди вокруг. Как будто ничего и не было."],["Парень","Ну, спасибо, выручил. С наступающим!"]],()=>mark('flashback76','В прошлый Новый год в 23:55 парень вышел из магазина и оказался в темноте без луны. Ему не хватало фонарика. Моргнул — и снова горят фонари, вокруг люди.',12,0,done),'С наступающим!')
  },
  pcEvent(id){
   if(id==='exit75')return commit({...data,leftAttic:true})
   if(id==='attic75'&&has('attic75')&&!has('floor75')&&has('puck_returned'))return commit({...data,leftAttic:false})
   if(id==='attic75'&&has('pc75')&&has('puck_returned')&&!has('floor75'))return mark(id,'Набрал код Серёжи и оказался на чердаке особняка.',18)
   if(id==='floor75'&&has('attic75'))return mark(id,'Снова в «Базе». Перед третьим компьютером лежит аптечка с чердака.',10)
   if(id==='med75'&&has('floor75')&&!has(id))return mark(id,'Подобрал у ПК-03 аптечку из игры.',5)
   return false
  },
  puckStep(stage,text){return mark('puck_'+stage,text,stage==='returned'?25:5,0,null,{'school.puck.v1':stage})},
  stop(clean){turning=false;route?.stop();route=null;silence();if(!clean)checkpoint(true);running=false;if(clean){data=fresh();sync()}},
  permit(){if(has('cash')||invitation)return true;tell('Деньги на тумбочке справа от двери.');return false},
  needsPeas:()=>has('cash')&&!has('peas'),
  restoreToy(i){
   if(state(i)||!has(i===3?'carReward':'toy87_'+i))return false
   claimToy(i)
   return true
  },
  grantToy(i){
   if(!has('grans')||state(i))return false
   const key=i===3?'carReward':'toy87_'+i
   const patch={[i?'toy'+i:'flake']:'1'}
   if(has(key))return commit(structuredClone(data),0,patch)
   const text=(i===3?'Помог завести машину. Получил 4 ₽ за ремонт. ':'')+'Получил ёлочную игрушку «'+toyNames[i]+'».'
   return mark(key,text,i===3?12:0,i===3?4:0,null,patch)
  },
  receivePeas(){return momBalance()>=peasPrice&&mark('peas','Купил горошек у тёти Нины за '+peasPrice+' ₽ из маминых денег. Сдача '+change+' ₽ у меня в кармане.',32,change)},
  thanks(){talk([["Тётя Нина","Вот горошек и три рубля сдачи. Что-нибудь ещё будешь?"],["Ты","Спасибо! Я пока посмотрю"]])},
  buy(){talk([["Ты","Тёть Нин, мама за горошком послала. У вас остался?"],["Тётя Нина","Повезло тебе, последняя баночка!"]],shop.scanPeas,'Купить за '+peasPrice+' ₽',['Потом',null,()=>dialog.close()])},
  item:()=>momBalance()?'<div class="row11"><span>Мамины деньги на горошек</span><b>'+momBalance()+' ₽</b></div>':(has('peas')&&!has('home')?'<div class="row11">Горошек для оливье</div>':''),
  journal:()=>'<ol class="journalEntries">'+data.log.map(([m,s])=>'<li><time>'+fmt(m)+'</time><p>'+s+'</p></li>').join('')+'</ol>'
 }
}