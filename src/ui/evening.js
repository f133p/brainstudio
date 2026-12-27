'use strict'
;(()=>{
 const body=document.body,nav=menuPanel.querySelector('nav'),panel=$('pauseMenu')
 const phone=()=>body.classList.contains('touchUI')
 const icons={
  pause:'M8 5v14M16 5v14',bag:'M9 6V4q3-2 6 0v2M5 20V10a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v10q-7 2-14 0ZM8 20v-6h8v6M10 10h4',
  play:'m8 5 10 7-10 7Z',arrow:'M4 12h16m-7-7 7 7-7 7',
  gear:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 9h8M8 15h8M11 7v4M14 13v4',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 7.8v.3',
  keys:'M3 6h18v12H3zM7 10h.2m3 0h.2m3 0h.2m3 0h.2M8 14h8',
  jump:'M12 18V4m-7 7 7-7 7 7M5 21h14',back:'m14 6-6 6 6 6',
  snow:'M12 2v20m-8-5L20 7M4 7l16 10M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M17 19l-1-4 4-1M4 14l4 1-1 4M17 5l-1 4 4 1'}
 const icon=k=>'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
 function label(id,k,title,key=''){
  const el=$(id);el.title=title+(key?' · '+key:'');el.setAttribute('aria-label',title)
  el.innerHTML=icon(k)+'<span>'+title+'</span>'+(key?'<kbd>'+key+'</kbd>':'')
 }
 label('menuStart','play','Продолжить');label('menuNew','arrow','Новая игра')
 label('menuSettings','gear','Настройки');label('menuControls','keys','Управление');label('menuAbout','info','Об игре')
 label('pauseToggle','pause','Меню','M');$('pauseToggle').querySelector('svg').remove();$('pauseToggle').setAttribute('aria-keyshortcuts','M');label('bag11','bag','Карманы','I');label('jump','jump','Прыжок')
 menuPanel.querySelector('.menu-date').innerHTML=icon('snow')+'31 декабря <em></em> 16:40'
 menuPanel.querySelector('h1').innerHTML='<img alt="Ещё пять минут!" src="src/ui/title.svg" draggable="false">' 
 const btn=(text,fn,holder)=>{
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;holder.append(b);return b
 }
 const pauseTools=document.createElement('div')
 pauseTools.id='pauseTools';$('pauseChoices').insertBefore(pauseTools,$('pauseNew'))
 const soundSettings=holder=>{
  const box=document.createElement('section');box.className='soundSliders'
  const toggle=btn($('sound').textContent,()=>{$('sound').click();toggle.textContent=$('sound').textContent},box)
  for(const input of mixer.querySelectorAll('input')){
   const row=input.parentNode.cloneNode(true),slider=row.querySelector('input')
   slider.value=input.value
   slider.oninput=()=>{input.value=slider.value;input.dispatchEvent(new Event('input'));row.querySelector('output').textContent=input.value+'%'}
   box.append(row)
  }
  holder.append(box)
 }
 function closeDetails(){
  menuDetails.hidden=true;menuDetails.replaceChildren();nav.hidden=false;menuSection=''
  $(lastItem).focus({preventScroll:true})
 }
 let lastItem='menuNew'
 function help(where){
  where.insertAdjacentHTML('beforeend','<div class="guide">'+(phone()?
   '<p><strong>Слева</strong> Веди пальцем, чтобы идти. Отведи дальше для бега.</p><p><strong>Справа</strong> Проведи по двору для обзора. Нажми на подсказку рядом с предметом.</p><p><strong>Сверху</strong> Карманы и пауза.</p>':
   [['W A S D','Идти'],['Shift','Бежать'],['Мышь + зажатая кнопка','Осмотреться'],['E','Действие'],['Пробел','Прыжок'],['F / G','Снежок / ангел'],['I / P','Карманы / пауза'],['R','Вернуться во двор']].map(([k,v])=>'<p><kbd>'+k+'</kbd>'+v+'</p>').join(''))+'</div>')
 }
 for(const id of ['menuSettings','menuControls','menuAbout'])$(id).onclick=()=>{
  lastItem=id;menuSection=id;nav.hidden=true;menuDetails.hidden=false
  menuDetails.innerHTML='<h2>'+$(id).getAttribute('aria-label')+'</h2>'
  if(id==='menuSettings')soundSettings(menuDetails)
  else if(id==='menuControls')help(menuDetails)
  else menuDetails.insertAdjacentHTML('beforeend','<p>31 декабря. За окном уже темнеет, а во дворе ещё играют в снежки. Одевайся потеплее и выходи гулять.</p>')
  const back=btn('Назад',closeDetails,menuDetails);back.className='goBack';back.focus({preventScroll:true})
 }
 menuPanel.addEventListener('keydown',e=>{
  if(!menuDetails.hidden){if(e.code==='Escape'&&menuSection!=='reset')closeDetails();return}
  const list=[...nav.querySelectorAll('button:enabled')],i=list.indexOf(document.activeElement)
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(e.code)){
   e.preventDefault();list[i<0?0:(i+list.length+(['ArrowUp','KeyW'].includes(e.code)?-1:1))%list.length].focus()
  }else if(e.code==='Enter'&&i<0&&!e.repeat)list[0]?.click()
 })
 const tools=document.createElement('details')
 tools.innerHTML='<summary>Звук и управление</summary>';pauseTools.append(tools)
 const rescue=btn('Вернуться в центр двора',()=>{$('resumePlay').click();$('rescue').click()},pauseTools)
 new MutationObserver(()=>{
  if(!panel.open)return
  tools.open=false;tools.replaceChildren(tools.firstChild);soundSettings(tools);help(tools)
  rescue.hidden=!!(indoors||mode||miniGames.active||hockey.active||shop.active||rental.inside()||rental.club.inside()||rental.shelf.active)
 }).observe(panel,{attributes:true,attributeFilter:['open']})
 // Keep the game input handlers, including their scene checks.
 const press=(code)=>{for(const type of ['keydown','keyup'])body.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))}
 const rack=document.createElement('div');rack.id='rackNav';body.append(rack)
 for(const [text,code] of [['←','KeyA'],['↑','KeyW'],['↓','KeyS'],['→','KeyD'],['Осмотр','KeyE'],['Выйти','Escape']])btn(text,()=>press(code),rack)
 const rink=$('rinkHud'),stickActions=document.createElement('div')
 stickActions.id='rinkActions';rink.append(stickActions)
 btn('Пас',()=>press('KeyE'),stickActions);btn('Бросок',()=>press('Space'),stickActions)
 btn('Выйти',()=>press('Escape'),rink).id='iceLeave'
 const hint=$('hint')
 function prompt(){
   const text=hint.textContent.trim(),action=text.match(/^E\s*·\s*(.+)/i)
   body.classList.toggle('offered',!!action&&hint.style.display!=='none')
   $('act').textContent=action?action[1]:'Действие'
   if(action)hint.setAttribute('role','button');else hint.removeAttribute('role')
 }
 new MutationObserver(prompt).observe(hint,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']})
 hint.addEventListener('click',e=>{if(!e.target.closest('button')&&body.classList.contains('offered'))press('KeyE')})
 $('act').onclick=()=>press('KeyE')
 const isTouch=matchMedia('(pointer:coarse)')
 function device(touch){
  body.classList.toggle('touchUI',touch)
  if(!touch)release()
 }
 let finger=null
 device(isTouch.matches)
 function release(){
  if(finger===null)return
  finger=null;joy=[0,0];$('stick').style.transform='';pad.style.removeProperty('left');pad.style.removeProperty('top')
 }
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'){device(false);return}
  device(true)
  if(finger!==null||menuOpen||paused||dressing||shop.inspect||miniGames.active||rental.shelf.active||shop.collection.active||rental.club.active||!$('retro').hidden||homeTape.active)return
  if(e.target!==body&&e.target!==canvas&&e.target!==pad&&e.target!==$('stick')&&e.target!==rink&&e.target!==$('flat'))return
  if(e.target!==pad&&e.target!==$('stick')&&(e.clientX>innerWidth*.44||e.clientY<innerHeight*.35))return
  if(!pad.offsetWidth)return
  e.preventDefault();e.stopImmediatePropagation();unlock()
  const radius=pad.offsetWidth/2
  pad.style.left=clamp(e.clientX-radius,3,innerWidth-2*radius-3)+'px'
  pad.style.top=clamp(e.clientY-radius,3,innerHeight-2*radius-3)+'px'
  finger=e.pointerId;pad.setPointerCapture(finger);moveStick(e)
 },true)
 document.addEventListener('pointermove',e=>{if(e.pointerId===finger){e.stopImmediatePropagation();moveStick(e)}},true)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(e.pointerId===finger&&(type!=='lostpointercapture'||e.target===pad))release()},true)
 window.addEventListener('blur',release)
})()
;(()=>{
 for(const id of ['pack','wings']){
  const b=$(id),refresh=()=>b.dataset.action=b.textContent.split('·').pop().trim()
  new MutationObserver(refresh).observe(b,{childList:true});refresh()
 }
})()
