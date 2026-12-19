'use strict'
function setupPauseMenu(){
 const panel=$('pauseMenu'),err=$('pauseError')
 function confirmReset(show){
  $('pauseChoices').hidden=show
  $('pauseConfirm').hidden=!show
  $('pauseTitle').textContent=show?'Начать заново?':'Пауза'
  err.hidden=true
  $(show?'cancelNew':'resumePlay').focus()
 }
 function freeze(value){
  paused=value
  clearControls()
  if(net&&mode==='play')transmit({type:'pause',value})
  if(audio){if(value)audio.suspend();else if(!muted)audio.resume()}
  shop.station.muteForPause(value)
  miniGames.pauseSound(value)
  if(playerFrame){
   const emu=playerFrame.contentWindow?.EJS_emulator
   emu?.gameManager?.toggleMainLoop?.(!value)
  }
 }
 function open(){
  if(menuOpen||paused)return
  freeze(true)
  panel.showModal()
  confirmReset(false)
 }
 function resume(){
  panel.close();freeze(false)
  if(playerFrame)playerFrame.focus()
 }
 function error(){
  err.hidden=false;err.textContent='Не удалось записать прогресс. Проверь доступ к хранилищу браузера.'
 }
 function finish(clean){
  if(clean?!save.resetProgress():!save.set('started.v1','1')){error();return}
  panel.close()
  freeze(false)
  rental.reset();returnToTitle(clean)
  if(clean)beginWalk()
 }
 $('pauseToggle').onclick=open
 $('resumePlay').onclick=resume
 $('pauseNew').onclick=()=>confirmReset(true)
 $('cancelNew').onclick=()=>confirmReset(false)
 $('confirmNew').onclick=()=>finish(true)
 $('toTitle').onclick=()=>finish(false)
 panel.oncancel=e=>{e.preventDefault();if(!$('pauseConfirm').hidden)confirmReset(false);else resume()}
 window.addEventListener('keydown',e=>{
  if(menuOpen)return
  if(e.code==='KeyP'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.tagName!=='INPUT'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){if(paused)resume();else open()}
  }else if(paused)e.stopImmediatePropagation()
 },true)
 return {open}
}
