'use strict'
function createStoreStory76(story){
 const x=5.46,z=20.37
 let actor,depart=null,rise=0
 function visible(){return story.has('med75')&&!story.has('flashback76')}
 function close(){return visible()&&Math.hypot(p.x-x,p.z-z)<1.92}
 function interact(){
  if(!close())return
  if(story.has('treated76'))return story.listen76(go)
  story.talk([["Ты","Ты чего?"],["Парень","Да поскользнулся! Похоже, ногу подвернул."],["Ты","Хочешь аптечку? Я её из компьютерной игры вытащил."],["Парень","Из игры? И сколько там, плюс сто здоровья?"]],()=>{if(close()&&story.treat76())story.listen76(go)},'Дать аптечку',['Не сейчас',null,()=>document.getElementById('walkTalk').close()])
 }
 function go(){depart=walkHome78(actor,[[7,19.85],[12.8,19.85],[14.15,18.85],[15.9,18.85],[17.45,19.94],[19,20],[24,23],[29,26],[30.3,26.7]])}
 function separate(){
  if(!visible())return
  const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
  if(d<.74){p.x=x+dx*.74/(d||1);p.z=z+(d?dz/d:-1)*.74}
 }
 function tick(){
  if(depart&&t-rise>=.88){actor.root.rotation.z=0;if(depart())depart=null;return}
  if(!visible()&&!depart){if(actor)actor.root.visible=false;return}
  if(!actor){
   const old=parent;parent=scene;actor=person(0,0,0,0xc06a32,0x264755,1,'stand',undefined,false,true,3);parent=old
   actor.root.scale.setScalar(1.13)
  }
  const {root,arms,legs}=actor
  root.visible=true
  const hurt=!story.has('treated76')
  if(hurt)rise=t
  const a=hurt?1:1-T.MathUtils.smoothstep(t-rise,0,.88)
  root.rotation.set(0,a?pi-.34:Math.atan2(p.x-x,p.z-z),a*1.535,'YXZ')
  root.position.set(x-.65*a,.36*a,z+.15*a)
  legs[0].rotation.x=-.48*a;legs[1].rotation.x=-.13*a
  arms[0].rotation.x=-.71*a;arms[1].rotation.x=-.49*a
  arms[0].rotation.z=-.21+.29*a
 }
 return {close,interact,separate,tick}
}
// The existing entrance is at boulevard coordinates (10,11.75).
function walkHome78(actor,points){
 const {root,arms,legs}=actor,r=root.position,s=Math.SQRT1_2
 const pos=(u,v)=>[19+(u+v)*s,20+(v-u)*s]
 points.push(pos(5.05,11.75),pos(9.35,11.75))
 let last=t,stride=0,arrived=null
 return ()=>{
  if(arrived!==null){root.visible=t-arrived<.48;return !root.visible}
  const [x,z]=points[0],dx=x-r.x,dz=z-r.z,d=Math.hypot(dx,dz)
  const step=Math.max(0,Math.min(.12,(t-last)*1.84,d));last=t;stride+=step*5
  const angle=Math.atan2(dx,dz)-root.rotation.y
  root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*.34
  r.x+=dx*step/(d||1);r.z+=dz*step/(d||1);r.y=.034*Math.abs(Math.sin(stride))
  for(let i=0;i<2;i++){legs[i].rotation.x=.43*Math.sin(stride+i*pi);arms[i].rotation.x=-legs[i].rotation.x}
  if(d<=step+.001)points.shift()
  if(!points.length){root.rotation.y=3*pi/4;root.position.y=0;for(const limb of arms.concat(legs))limb.rotation.x=0;arrived=t}
  return false
 }
}
