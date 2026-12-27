'use strict'
function medicalKit75(){
 const g=new T.Group()
 function part(x,y,z,w,h,d,color,glow=0){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color,emissive:glow}))
  m.position.set(x,y,z);g.add(m)
 }
 part(0,.15,0,.46,.3,.23,0xfff3d9,0x564a37)
 part(0,.325,0,.2,.05,.08,0x302a37)
 for(const s of [-1,1]){
  part(0,.15,.117*s,.19,.058,.006,0xdb192e,0x770009)
  part(0,.15,.117*s,.058,.19,.006,0xdb192e,0x770009)
 }
 part(0,.304,.064,.15,.005,.043,0xcf1835)
 part(0,.304,.064,.043,.005,.095,0xcf1835)
 return g
}
function makeAttic75(finish){
 const hud=document.createElement('dialog')
 hud.id='attic75'
 hud.style.cssText='display:grid;place-content:center;justify-items:center;background:#090918;padding:0;overflow:hidden'
 hud.innerHTML='<canvas width="320" height="200" style="position:static;display:block;z-index:auto;inset:auto;image-rendering:pixelated"></canvas><section style="font:clamp(10px,1.65vw,15px) monospace;text-align:center">← → идти　↓ присесть　↑ прицел вверх　ЛКМ огонь　Пробел прыжок　·　Прыгни к аптечке <button data-key="exit">Esc ×</button></section><nav><button data-key="ArrowLeft">◀</button><button data-key="ArrowRight">▶</button><button data-key="ArrowDown">↓</button><button data-key="ArrowUp">↑</button><button data-key="Space">Прыжок</button><button data-key="fire">Огонь</button></nav>'
 const canvas=hud.querySelector('canvas'),nav=hud.querySelector('nav')
 nav.hidden=matchMedia('(pointer:fine)').matches
 document.body.append(hud);hud.showModal()
 function resize(){
  const size=Math.min(innerWidth/320,(innerHeight-(nav.hidden?66:125))/200)
  const scale=size>=1?Math.floor(size):Math.max(.2,size)
  canvas.style.width=320*scale+'px';canvas.style.height=200*scale+'px'
 }
 resize();window.addEventListener('resize',resize)
 let intro=true,closed=false
 function sound(id){
  if(!audio)return
  if(id==='shot')tone(180,28,.19,.16,0,master,'sawtooth')
  if(id==='hit')tone(78,37,.21,.22,.12,master,'triangle')
  if(id==='hurt')tone(360,77,.35,.1,0,master,'square')
 }
 function leave(taken){
  if(closed||intro||!finish(taken))return false
  dispose();return true
 }
 const game=runDave90(canvas,outfit,sound,leave)
 function input(e){
  if(intro||paused||e.code==='KeyM'||e.target.closest?.('#global78'))return
  e.stopImmediatePropagation();e.preventDefault()
  if(e.repeat)return
  if(e.code==='Escape'&&e.type==='keydown')leave(false)
  else game.key(e.code,e.type==='keydown')
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,input,true)
 window.addEventListener('blur',game.reset)
 hud.oncancel=e=>{e.preventDefault();leave(false)}
 hud.onpointerdown=e=>{
  if(intro||paused||e.button!==0)return
  const key=e.target.dataset.key
  if(key==='exit')leave(false)
  else if(!key||key==='fire')game.shoot()
  else{e.target.setPointerCapture(e.pointerId);game.key(key,true)}
 }
 hud.onlostpointercapture=e=>game.key(e.target.dataset.key,false)
 function dispose(){
  closed=true;hud.remove();clearControls()
  for(const type of ['keydown','keyup'])window.removeEventListener(type,input,true)
  window.removeEventListener('blur',game.reset);window.removeEventListener('resize',resize)
 }
 walkStory.talk([["Ты","Эй, я что, внутри игры?! Мамочки, как отсюда выйти?"]],()=>{intro=false;game.reset();hud.focus()},'Осмотреться')
 return {dispose,reset:game.reset,step(dt){if(!intro&&!closed&&!document.hidden)game.step(Math.min(dt,.05))}}
}
