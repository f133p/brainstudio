'use strict'
const homeTape=(()=>{
 const id='495d066ddad79728924c601b6dadad9d',origin='https://rutube.ru'
 const dlg=document.createElement('dialog')
 dlg.id='homeTape'
 dlg.innerHTML='<header>VHS　·　Иван Васильевич меняет профессию</header><section></section><p role="status"></p><footer><a href="'+origin+'/video/'+id+'/" target="_blank" rel="noopener">Мосфильм · RUTUBE ↗</a><button type="button">Переключить телевизор</button><button type="button">Извлечь кассету</button></footer>'
 document.body.append(dlg)
 const slot=dlg.querySelector('section'),note=dlg.querySelector('p')
 let player,timeout
 const owns=()=>rental.owned().includes(187)
 function error(){
  clearTimeout(timeout)
  note.textContent='Ошибка воспроизведения. Вставь кассету снова или открой официальный источник.'
 }
 window.addEventListener('message',e=>{
  if(!player||e.origin!==origin||e.source!==player.contentWindow)return
  let data=e.data
  if(typeof data==='string'){try{data=JSON.parse(data)}catch{return}}
  if(data?.type==='player:error')error()
  if(data?.type==='player:ready'){clearTimeout(timeout);note.textContent='Нажми ▶ в плеере для просмотра.'}
  if(data?.type==='player:currentTime'&&data.data?.time>0)note.textContent=''
 })
 function eject(){
  clearTimeout(timeout);player=null;slot.replaceChildren();dlg.close()
  shop.station.muteForPause(false);clearControls();window.focus()
 }
 dlg.oncancel=e=>{e.preventDefault();eject()}
 const buttons=dlg.querySelectorAll('button')
 buttons[0].onclick=()=>{eject();television()}
 buttons[1].onclick=eject
 window.addEventListener('keydown',e=>{
  if(!dlg.open||paused||e.code==="KeyM"||e.target.closest?.("#global78"))return
  e.stopImmediatePropagation()
  if(e.code==='Escape'){e.preventDefault();eject()}
 },true)
 function insert(){
  if(!indoors||!owns()||dlg.open)return
  clearControls();endLook();shop.station.muteForPause(true)
  note.textContent='Загрузка RUTUBE…'
  player=document.createElement('iframe')
  player.title='Иван Васильевич меняет профессию · Мосфильм'
  player.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'
  player.allowFullscreen=true;player.onerror=error
  player.src=origin+'/play/embed/'+id+'/'
  timeout=setTimeout(()=>{note.textContent='Если плеер не загрузился, проверь соединение или открой официальный источник.'},20000)
  dlg.showModal();slot.replaceChildren(player);buttons[1].focus()
 }
 return {eject,owns,insert,get active(){return dlg.open}}
})()
