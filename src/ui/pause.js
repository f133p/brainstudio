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
 // Keep the original HUD in its normal layout. Block only world input.
 for(const type of ['pointerdown','click','touchstart','wheel'])window.addEventListener(type,e=>{
  if(paused||!(walkStory.talking||$('album11')?.open||rental.mars.active))return
  if(rental.mars.active&&!walkStory.talking&&e.target.tagName==='CANVAS')return
  if(!e.target.closest?.('#walkTalk,#volume12,#pauseToggle,#album11,#signal78'))e.stopImmediatePropagation()
 },true)
 window.pcMix78=()=>paused||muted?0:levels[0]/100
 function freeze(value){
  if(walkStory.talking||walkStory.runningIntro)window.speechSynthesis?.[value?'pause':'resume']()
  rental.club.attic?.reset()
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
  const pc=document.querySelector('iframe[src*="desktop/index"]');if(pc)(pc.contentDocument.querySelector('iframe')||pc).focus()
 }
 function error(){
  err.hidden=false;err.textContent='Не удалось записать прогресс. Проверь доступ к хранилищу браузера.'
 }
 function finish(clean){
  if(clean?!save.resetProgress():!save.set('started.v1','1')){error();return}
  panel.close()
  freeze(false)
  if(!clean)walkStory.checkpoint(true)
  $('walkTalk').close()
  if(homeTape.active)homeTape.eject()
  rental.club.closeSession();rental.reset();returnToTitle(clean)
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
  if(menuOpen||rental.club.active)return
  if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.type!=='text'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat){if(paused)resume();else open()}
  }else if(paused)e.stopImmediatePropagation()
 },true)
 return {open}
}
