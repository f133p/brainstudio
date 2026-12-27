'use strict'
function createCollector81(story){
 const old=parent,root=group(.32,0,19.43,2.45,scene),hands=[],legs=[]
 root.visible=false
 const cream=0xffe3ab,plum=0x532c57,sea=0x209591
 shade(root,1.32,.92)
 for(const s of [-1,1]){
  parent=group(0,.49,0,0,root)
  C(.112*s,-.196,0,.105,.4,.116,0x364965)
  D(.112*s,-.383,.044,.122,.106,.18,plum)
  C(.112*s,-.296,0,.12,.064,.122,cream)
  legs.push(bake(parent))
 }
 parent=group(0,0,0,0,root)
 D(0,.695,0,.309,.343,.23,sea)
 C(0,.54,0,.288,.158,.211,sea)
 B(0,.671,.218,.028,.38,.023,cream)
 C(0,.956,0,.286,.132,.245,0xf29e32)
 B(-.155,.806,.216,.123,.244,.057,0xe78529).rotation.z=-.16
 bake(parent)
 const head=parent=group(0,1.194,.02,0,root)
 D(0,0,0,.238,.233,.227,0xe8aa78)
 D(0,-.036,.225,.044,.036,.029,0xd88a66)
 for(let s of [-1,1]){
  D(s*.088,.006,.207,.019,.029,.012,ink)
  D(s*.129,-.055,.18,.044,.021,.014,0xd6735d)
  for(let j=0;j<8;j++){
   const a=j*pi/4,b=a+pi/4
   rod(.092*s+.071*cos(a),.008+.065*sin(a),.226,.092*s+.071*cos(b),.008+.065*sin(b),.226,.009,ink)
  }
  D(.225*s,.003,0,.069,.151,.168,plum)
  B(.233*s,-.063,.065,.089,.139,.118,cream)
 }
 B(0,.009,.227,.053,.015,.014,ink)
 D(0,.164,-.018,.275,.176,.257,plum)
 B(0,.136,.197,.428,.116,.096,cream)
 D(.047,.336,-.034,.085,.083,.082,0xf29e32)
 for(let i=-1;i<2;i++)D(.068*i,.085,.206,.046,.052,.022,0x713628)
 bake(head)
 for(const s of [-1,1]){
  const arm=parent=group(.254*s,.855,0,0,root)
  rod(0,0,0,.03*s,-.177,.106,.106,sea)
  rod(.03*s,-.177,.106,-.105*s,-.087,.323,.096,sea)
  D(-.105*s,-.087,.323,.097,.083,.1,plum)
  bake(arm);hands.push(arm)
 }
 const cards=hands.map((h,i)=>{
  parent=group(i?-.145:.145,-.022,.337,0,h)
  B(0,0,0,.158,.13,.01,cream);B(0,.02,.007,.134,.047,.006,i?blue:red)
  B(0,-.031,.007,.106,.01,.006,ink)
  return bake(parent)
 })
 const torch=parent=group(0,0,0,0,scene)
 C(0,0,0,.045,.21,.045,0xe3992e);C(0,.12,0,.069,.068,.069,ink);C(0,.158,0,.057,.012,.057,cream)
 bake(torch);torch.visible=false;parent=old
 const obstacle={x:root.position.x,z:root.position.z,w:.24,d:.24,c:1,s:0}
 const frustum=new T.Frustum(),view=new T.Matrix4(),sphere=new T.Sphere(root.position.clone().setY(.81),1.07)
 const has=story.has,near=()=>root.position.distanceTo(p)
 let greeted=false,exchange=-1
 function tick(dt){
  if(!has('collector81')&&has('tree80')&&toys.every((_,i)=>state(i)>=1)){
   cam.updateMatrixWorld()
   frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   if(near()>2&&!frustum.intersectsSphere(sphere))story.event81('collector81','У «Продуктов» мальчишка перебирает вкладыши.')
  }
  root.visible=has('collector81')
  if(root.visible&&!obstacles.includes(obstacle))obstacles.push(obstacle)
  if(!root.visible){reset();return}
  const d=near()
  if(d>7)greeted=false
  if(!greeted&&!has('asked81')&&d<4.6&&!story.talking){
   greeted=true;message='Блин, опять повторка…';until=t+2.6;story.voice('Коллекционер',message)
  }
  const facing=d<2.4?Math.atan2(p.x-root.position.x,p.z-root.position.z):2.45
  root.rotation.y+=Math.atan2(sin(facing-root.rotation.y),cos(facing-root.rotation.y))*Math.min(1,dt*7)
  head.rotation.x=story.talking?.06:.47+.045*sin(t*3)
  head.rotation.y=.14*sin(t*2.6)
  hands.forEach((h,i)=>{h.rotation.x=-.16+.095*sin(t*3+i*pi);cards[i].rotation.z=.17*sin(3*t+i*pi)})
  if(exchange>=0){
   exchange=Math.min(1,exchange+dt/1.1)
   hero.root.rotation.y=facing+pi
   const u=sin(exchange*pi),arm=hero.arms[0]
   arm.rotation.x=-1.47*u;hands[1].rotation.x=-.16-.3*u
   const a=hands[1].localToWorld(new V(-.105,-.087,.323)),b=arm.localToWorld(new V(0,-.405,.047))
   torch.position.copy(a.lerp(b,T.MathUtils.smoothstep(exchange,.26,.74)))
   torch.visible=exchange<1;cards[1].visible=exchange===1
   if(exchange===1)exchange=-1
  }
 }
 function reset(){
  root.visible=torch.visible=false;exchange=-1;cards[1].visible=true;greeted=false
  const i=obstacles.indexOf(obstacle);if(i>=0)obstacles.splice(i,1)
 }
 const boy='Коллекционер'
 function trade(){
  if(!shop.ferrari())return story.talk([[boy,'Мне только Ferrari Testarossa не хватает. Номер пятьдесят один.']])
  story.talk([['Ты','Смотри, такая нужна?'],[boy,'Да ладно! Она самая! Вот, держи фонарик. Спасибо тебе!'],['Ты','И тебе спасибо! С Новым годом!'],[boy,'С наступающим!']],()=>{
   if(story.event81('flash81','Отдал Ferrari №51. Теперь у меня есть фонарик.',1430)){
    exchange=0;story.talk([['Ты','Ого, уже без десяти двенадцать! Надо успеть звезду найти']])
   }
  })
 }
 function chat(){
  until=0
  if(has('flash81'))return story.talk([[boy,'С наступающим!']])
  if(has('asked81'))return trade()
  story.talk([['Ты','Вкладыши собираешь?'],[boy,'Ага. Мне до полной коллекции Turbo одной Ferrari Testarossa не хватает. Номер пятьдесят один. Уже столько жвачек купил, всё мимо'],['Ты','А если я тебе её найду?'],[boy,'Слушай, давай махнёмся! У меня фонарик карманный есть. Рабочий, с батарейками. Отдам за Ferrari'],['Ты','Договорились!']],()=>{
   if(story.event81('asked81','Найти для коллекционера Ferrari Testarossa №51 из Turbo.')&&shop.ferrari())trade()
  })
 }
 return {root,legs,tick,reset,chat,close:()=>!has("final82")&&root.visible&&near()<1.85}
}
