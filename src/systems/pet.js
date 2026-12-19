'use strict'
function createPocketPet(save){
 // Active seconds. Approximate tuning, not extracted P1 firmware.
 const cfg={egg:300,child:3600,teen:3*86400,adult:6*86400,
  feed:[240,3600,3300,3000],play:[300,3600,3600,3300],waste:[900,10800,10800,10800],
  call:900,ill:5400,death:21600,bed:20,wake:8,fast:120,
  teenErrors:3,teenTraining:25,adultTraining:75,perfect:90}
 const key='pet.v1',fresh=()=>({v:2,time:0,form:0,food:0,fun:0,weight:5,train:0,
  dirt:0,sick:0,miss:0,wait:0,critical:0,light:true,asleep:false,request:0,next:1800,
  mealAt:0,funAt:0,dirtAt:0,dead:false})
 const stored=save.json(key)
 let s=fresh()
 if(stored?.v===2)s={...s,...stored}
 else if(Array.isArray(stored?.needs)&&Number.isFinite(stored.age)){
  s.time=stored.age<20?stored.age*15:cfg.egg+stored.age
  s.form=stored.age<20?0:stored.age<180?1:2
  if(s.form===2)s.time=Math.max(cfg.egg+cfg.child,s.time)
  const hearts=n=>Math.max(0,4-Math.round(n/25))
  s.food=hearts(stored.needs[0]);s.fun=hearts(stored.needs[1])
  s.dirt=Math.floor(stored.needs[2]/60);s.dead=stored.neglect>=300
 }
 let fast=false,dirty=false,elapsed=0,anim=0,alarm=0,screen='home',icon=-1,choice=0,
  msg='',timer=0,round=0,score=0,turn=0,lastKey='',lastTime=0
 const age=()=>Math.max(0,s.time-cfg.egg),stage=()=>s.form<=2?s.form:s.form<=4?3:4
 const need=()=>s.sick||s.asleep&&s.light||!s.asleep&&(!s.food||!s.fun)
 const attention=()=>s.form&&!s.dead&&(need()||s.request)
 function flush(){if(save.set(key,JSON.stringify(s)))dirty=false}
 function home(){screen='home';icon=-1;choice=0;timer=0;msg='';lastKey=''}
 function reset(){s=fresh();elapsed=alarm=0;fast=false;home();flush();paint()}
 window.addEventListener('pagehide',()=>{if(dirty)flush()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)flush()})
 function beep(){if(audio&&!muted&&audio.state==='running')tone(1210,1160,.09,.036,0,master,'square')}
 function grow(){
  let a=age(),old=s.form
  if(!old&&s.time>=cfg.egg)s.form=1
  if(old===1&&a>=cfg.child){s.form=2;s.weight=Math.max(s.weight,10)}
  if(old===2&&a>=cfg.teen)s.form=s.miss<cfg.teenErrors&&s.train>=cfg.teenTraining?3:4
  if((old===3||old===4)&&a>=cfg.adult){
   const good=s.train>=cfg.adultTraining&&s.miss<5
   s.form=old===3?(good?(s.miss===0&&s.train>=cfg.perfect?11:5):s.train>=50?6:7)
    :(good?8:s.train>=40&&s.miss<9?9:10)
  }
  if(s.form!==old){home();if(s.form===1)alarm=15;beep();flush()}
 }
 function advance(dt){
  s.time+=dt;dirty=true;grow()
  if(!s.form)return
  const i=stage()-1,a=age(),hour=(8+a/3600)%24
  const sleeping=i===0?a>=2400&&a<2700:hour>=cfg.bed||hour<cfg.wake
  if(s.request&&(need()||s.dirt))s.request=0
  if(sleeping!==s.asleep){
   s.asleep=sleeping;s.request=0;if(!sleeping)s.light=true
   home();alarm=0
  }
  if(!sleeping){
   s.mealAt+=dt;s.funAt+=dt;s.dirtAt+=dt
   if(s.mealAt>=cfg.feed[i]){s.food=Math.max(0,s.food-1);s.mealAt=0}
   if(s.funAt>=cfg.play[i]){s.fun=Math.max(0,s.fun-1);s.funAt=0}
   if(s.dirtAt>=cfg.waste[i]){s.dirt=Math.min(4,s.dirt+1);s.dirtAt=0;if(s.dirt>=3&&!s.sick)s.sick=2}
   if(!s.request&&!s.sick&&!s.dirt&&s.food&&s.fun&&a>=s.next){
    s.request=s.food===4&&s.fun===4?1:s.food<4?2:3
    s.next=a+10800;alarm=0
   }
  }
  if(need()||s.request){
   s.wait+=dt
   if(s.wait>=cfg.call){s.miss++;s.wait=0;s.request=0}
  }else s.wait=0
  if(s.sick||!sleeping&&(!s.food||!s.fun))s.critical+=dt
  else s.critical=0
  if(s.critical>=cfg.ill&&!s.sick)s.sick=1
  if(s.critical>=cfg.death){s.dead=true;home();flush();beep()}
 }
 function tick(dt){
  const prev=Math.floor(anim*4);anim+=dt;elapsed+=dt;alarm-=dt
  if(!s.dead)advance(dt*(fast?cfg.fast:1))
  if(attention()&&alarm<=0){beep();alarm=fast?15:120}
  if(!attention())alarm=0
  if(elapsed>=5){if(dirty)flush();elapsed=0}
  if(timer&&anim>=timer){timer=0;msg='';if(screen==='game'&&round===5)screen='result'}
  if(prev!==Math.floor(anim*4))paint()
 }
 function say(t){home();msg=t;timer=anim+1.3}
 function care(action){
  if(action==='speed'){fast=!fast;paint();return}
  const k=Number(action.slice(-1))
  if(s.dead){
   const now=performance.now()
   if(k!==1&&lastKey!==''&&k+lastKey===2&&now-lastTime<1000){reset();return}
   lastKey=k;lastTime=now;return
  }
  if(k===2){home();paint();return}
  if(screen==='game'){
   if(timer)return
   turn=Math.random()<.5?0:1;round++;if(turn===k)score++
   msg=turn===k?'ДА':'НЕТ';timer=anim+.8
   if(round===5){s.weight=Math.max(5,s.weight-1);if(score>=3)s.fun=Math.min(4,s.fun+(score===5?2:1))}
  }else if(screen==='result')home()
  else if(screen==='status')choice=(choice+1)%4
  else if(screen==='food'||screen==='light'){
   if(!k)choice=1-choice
   else if(screen==='light'){s.light=!choice;home()}
   else if(!choice&&s.food===4)say('СЫТ')
   else if(!choice&&s.request===2)say('НЕ ХОЧУ')
   else{
    if(choice){s.fun=Math.min(4,s.fun+1);if(s.weight>60&&!s.sick)s.sick=1}
    else s.food++
    s.weight=Math.min(99,s.weight+1+choice);say('НЯМ')
   }
  }else if(!k){timer=0;msg='';icon=(icon+1)%7}
  else if(icon===5||icon===-1){screen='status';choice=0}
  else if(!s.form)return
  else if(icon===1){screen='light';choice=+s.light}
  else if(icon===4){s.dirt=0;say('ЧИСТО')}
  else if(icon===3){if(s.sick)s.sick--;say(s.sick?'ЕЩЕ':'ЗДОРОВ')}
  else if(s.asleep)say('СОН')
  else if(icon===0){screen='food';choice=0}
  else if(icon===2){
   if(s.request===3)say('НЕ ХОЧУ')
   else if(s.sick)say('БОЛЕЮ')
   else{screen='game';score=round=timer=0;msg=''}
  }else if(icon===6){
   if(s.request&&!need()&&!s.dirt){s.request=0;s.train=Math.min(100,s.train+25);s.wait=0;say('ПОНЯЛ')}
   else{s.fun=Math.max(0,s.fun-1);say('ЗА ЧТО')}
  }
  flush();paint()
 }
 // Each digit is one row of a three-column glyph.
 const font={}
 ;[...'0123456789АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЫЬЭЮЯ'].forEach((c,i)=>font[c]=
 '75557 26227 71747 71717 55711 74717 74757 71222 75757 75717 25755 74757 65656 74444 25577 74647 55255 71617 55775 55655 35555 57555 55755 75557 75555 75744 74447 72222 55224 27772 55255 55571 55711 55557 55571 45755 44656 71317 57557 75735'.split(' ')[i])
 // Fixed LCD electrodes. The matrix occupies only rows 9–42.
 const segments=[
  // Fork and knife
  'M5 3H9V15H12V3H16V15H19V3H23V17Q23 22 17 23V41H11V23Q5 22 5 17Z M30 3H36Q42 8 42 23H36V41H30Z',
  // Lamp, filament and rays
  'M18 32C18 25 12 25 12 17A12 12 0 1 1 36 17C36 25 30 25 30 32Z M22 28V21L17 16L20 13L24 17L28 13L31 16L26 21V28Z M18 34H30V38H18Z M21 39H27V42H21Z M2 15H9V19H2Z M39 15H46V19H39Z M5 5L8 2L13 7L10 10Z M35 7L40 2L43 5L38 10Z M4 29L10 24L13 27L7 32Z M35 27L38 24L44 29L41 32Z',
  // Bat and ball
  'M6 35L10 39L14 35L37 17Q49 5 39 2Q34 1 30 8L12 31L8 27L5 30L15 41L18 38L15 35Z M3 12A8 8 0 1 0 19 12A8 8 0 1 0 3 12 M7 12A4 4 0 1 0 15 12A4 4 0 1 0 7 12',
  // Syringe
  'M30 4L33 1L47 15L44 18L39 13L35 17L40 22L37 25L34 22L18 38L13 33L4 42L1 39L10 30L6 26L22 10L19 7L22 4L30 12L34 8Z M14 23L23 14L30 21L21 30Z',
  // Bath duck
  'M1 16L8 14C10 0 30 3 28 18L26 23Q36 27 45 16Q47 40 25 40Q4 40 9 23L12 20Z M13 13A3 3 0 1 0 19 13A3 3 0 1 0 13 13 M16 29Q24 34 36 28Q29 40 16 33Z',
  // Scale
  'M3 10Q24 -3 45 10L41 39H7Z M9 13Q24 4 39 13L34 25H26L21 13L21 25H14Z',
  // Calling out
  'M25 10A15 15 0 1 0 25 34L14 22Z M12 14A2.5 2.5 0 1 0 17 14A2.5 2.5 0 1 0 12 14 M26 15L38 5L41 10L28 19Z M29 21H46V25H29Z M28 27L41 35L38 40L26 31Z',
  // Attention
  'M24 13C14 -1 1 9 1 22C1 35 14 45 24 31C34 45 47 35 47 22C47 9 34 -1 24 13Z M5 22A8 11 0 1 0 21 22A8 11 0 1 0 5 22 M27 22A8 11 0 1 0 43 22A8 11 0 1 0 27 22 M8 18H11V22H8Z M15 18H18V22H15Z M30 18H33V22H30Z M37 18H40V22H37Z M8 25Q13 30 18 25Q13 36 8 25 M30 30Q35 19 40 30Q35 27 30 30'
 ].map(path=>new Path2D(path))
 function bands(g){
  const selected=screen==='status'?5:screen==='result'?2:icon
  segments.forEach((path,i)=>{
   g.save()
   g.translate(24+96*(i%4),i<4?6:262)
   const on=i===7?attention():i===selected
   g.fillStyle=on?'#09150f':'#8c9b7b'
   g.fill(path,'evenodd');g.restore()
  })
 }
 const labels=['ЕДА','СВЕТ','ИГРА','ЛЕЧИТЬ','УБОРКА','СТАТУС','ОБУЧЕНИЕ']
 const shapes=[
 [56,68,130,146,170,130,146,68,56],
 [56,124,254,170,254,68],
 [56,68,130,170,130,146,68,56,68],
 [16,56,68,130,341,257,273,130,124,68],
 [198,124,130,170,130,254,146,124,40,108],
 [16,56,124,130,341,257,313,130,68,124,68,198],
 [257,387,198,124,130,170,146,124,40,124,68],
 [124,254,130,186,130,511,257,341,130,254,68],
 [56,16,124,130,170,130,198,124,56,124,238],
 [130,68,254,130,341,257,313,130,68,40,68,68],
 [124,130,170,130,124,16,124,146,146,16,40,68],
 [84,254,124,130,341,257,313,130,511,146,124,68,198]]
 function paint(){
  const lcd=document.getElementById('petLCD')
  if(!lcd)return
  const g=lcd.getContext('2d'),blink=Math.floor(anim*2)%2
  g.fillStyle='#b6c49d';g.fillRect(0,0,384,312)
  function dot(x,y,on=true){g.fillStyle=on?'#101e19':'#b2c099';g.fillRect(x*6,y*6,on?6:5,on?6:5)}
  bands(g)
  for(let y=9;y<43;y++)for(let x=0;x<64;x++)dot(x,y,false)
  function sprite(rows,x,y,w=5,n=1,flip=false){
   rows.forEach((row,j)=>{for(let i=0;i<w;i++)if(row&(1<<(flip?i:w-1-i)))
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)dot(x+i*n+a,y+j*n+b)})
  }
  function text(str,y,n=1){
   const x=Math.ceil((64-(str.length*4-1)*n)/2)
   ;[...str].forEach((c,i)=>sprite([...(font[c]||'')],x+4*n*i,y,3,n))
  }
  function pet(y,flip=false){
   const rows=shapes[s.form]
   sprite(rows,23,y-rows.length,9,2,flip)
  }
  if(s.dead){
   sprite([14,17,14,0,4,14,31,14,4],27,10,5,2);text('УШЕЛ',29)
   text('A   C',37);sprite([4,4,31,4,4],30,37)
  }else if(screen==='status'){
   if(!choice){text('ВОЗРАСТ',9);text(String(Math.floor(age()/86400)),15,2);text('ВЕС',26);text(String(s.weight),32,2)}
   else if(choice===1){
    text('ДИСЦИПЛИНА',10)
    for(let i=0;i<10;i++)sprite(i*10<s.train?[7,7,7,7,7,7,7]:[7,5,5,5,5,5,7],8+i*5,25,3)
   }else{
    text(choice===2?'ГОЛОД':'РАДОСТЬ',9)
    for(let i=0;i<4;i++)sprite(i<(choice===2?s.food:s.fun)?[54,127,127,62,28,8]:[54,73,65,34,20,8],1+i*16,23,7,2)
   }
  }else if(screen==='game'){
   text((round||1)+'   '+score,9);pet(26,!!turn)
   if(!timer||!turn)sprite([4,8,31,8,4],2,20)
   if(!timer||turn)sprite([4,2,31,2,4],57,20)
   text(msg||'УГАДАЙ',38)
  }else if(screen==='result'){text('ИТОГ',11);text(score+' ИЗ 5',23,2)}
  else if(screen==='light'||screen==='food'){
   const opt=screen==='light'?['ВКЛ','ВЫКЛ']:['ОБЕД','ЛАКОМСТВО']
   opt.forEach((t,i)=>text(t,14+i*17));sprite([4,6,7,6,4],6,14+choice*17,3)
  }else{
   if(s.light)pet((icon>=0?21:24)+blink)
   if(s.sick)sprite([14,31,21,31,14,10],52,13)
   for(let i=0;i<s.dirt;i++)sprite([4,14,31],3+6*(i%2),25+5*Math.floor(i/2))
   if(icon>=0){
    // Reserve a clear caption row between the matrix and the fixed electrodes.
    g.save()
    g.fillStyle='#b6c49d';g.fillRect(0,212,384,46)
    g.fillStyle='#101e19';g.font='bold 28px Arial'
    g.textAlign='center';g.textBaseline='middle'
    g.fillText(labels[icon],192,235)
    g.restore()
   }else text(msg||(s.asleep?'СОН':!s.light?'ТЕМНО':s.request===1?'ЭЙ':''),37)
  }
  const speed=document.getElementById('petSpeed')
  if(speed)speed.textContent=fast?'Тест ×120 · выключить':'Тест ×120 · включить'
 }
 function panel(button){
  home();queueMicrotask(paint)
  return '<div class="p1case"><div class="p1rim"><canvas id="petLCD" width="384" height="312"></canvas></div><div class="p1keys">'+['A','B','C'].map((c,i)=>button('care'+i,'<span>'+c+'</span>','','aria-label="'+c+'"')).join('')+'</div></div>'+button('speed','Тест ×120 · включить','','id="petSpeed"')
 }
 font.Й=font.И;font.A=font.А; font.C=font.С
 return {tick,flush,reset,care,panel}
}
