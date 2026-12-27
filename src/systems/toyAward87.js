'use strict'
const toyNames=['Снежинка','Санки','Конёк','Машинка','Сосулька']

function claimToy(id){
 if(!walkStory.grantToy(id))return false
 if(id===0)earned=true
 else prizes[id]=1
 awardLabel()
 toyAward.show(id)
 return true
}

function createToyAward(){
 const dialog=document.createElement('dialog')
 dialog.id='toyAward87'
 dialog.setAttribute('aria-labelledby','giftName87')
 dialog.innerHTML='<div class="gift87"><h2>Ты получил ёлочную игрушку</h2><div class="model87"></div><strong id="giftName87"></strong><button type="button">Продолжить</button></div>'
 document.body.append(dialog)
 const holder=dialog.querySelector('.model87'),button=dialog.querySelector('button')
 const stage=new T.Scene(),eye=new T.OrthographicCamera(-.65,.65,.65,-.65,.01,9)
 eye.position.set(0,.84,4);eye.lookAt(0,0,0)
 stage.add(new T.HemisphereLight(0xfff6ea,0xb9d7ff,1.9))
 const key=new T.DirectionalLight(0xffe5b0,1.65)
 key.position.set(2,3,4);stage.add(key)
 const pivot=new T.Group()
 stage.add(pivot)
 let view,age=0,after=null
 // One reusable preview context. Meshes share the tree's geometry and materials.
 function show(id){
  if(!view){
   view=new T.WebGLRenderer({antialias:true,alpha:true})
   view.setSize(600,600,false);holder.append(view.domElement)
  }
  pivot.clear()
  const model=pendants[id].clone()
  model.visible=true;model.position.set(0,.49,0);model.rotation.set(0,0,0)
  pivot.add(model)
  age=0;after=null
  dialog.querySelector('strong').textContent=toyNames[id]
  clearControls();dialog.showModal();button.focus();frame(0)
 }
 function frame(dt){
  age+=dt
  pivot.rotation.y=-.25+age*.58
  pivot.position.y=.016*sin(age*1.9)
  view.render(stage,eye)
 }
 function close(){
  if(!dialog.open)return
  dialog.close();pivot.clear();clearControls()
  const next=after;after=null;next?.()
 }
 button.onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return
  e.stopImmediatePropagation()
  if(e.code==='Tab')return
  e.preventDefault()
  if(!e.repeat&&['Enter','Space','KeyE','Escape'].includes(e.code))close()
 },true)
 return {show,frame,get open(){return dialog.open},onContinue(fn){after=fn}}
}
