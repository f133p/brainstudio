'use strict'
// Local field recordings decoded once by the existing audio context.
const roomSamples={}
function loadRoomSamples(){
 for(const [type,count] of [['floor',6],['keys',4],['mouse',2]]){
  const list=roomSamples[type]=[]
  for(let i=0;i<count;i++)fetch('assets/audio/'+type+i+'.wav')
   .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
   .then(b=>audio.decodeAudioData(b)).then(b=>list.push(b))
   .catch(e=>console.warn('Audio',type,i,e))
 }
}
function clubDeskSounds(){
 let mix,fan,nextKey=0,nextClick=0
 function stop(){
  if(!mix)return
  mix.gain.value=0;fan.stop();mix.disconnect();mix=fan=null
 }
 function tick(x,z){
  if(!audio||muted||audio.state!=='running'){stop();return}
  const now=audio.currentTime
  if(!mix){
   mix=bus();mix.gain.value=1

   fan=audio.createBufferSource();fan.buffer=noise;fan.loop=true
   const f=audio.createBiquadFilter(),level=audio.createGain()
   f.type='lowpass';f.frequency.value=490;level.gain.value=.043
   fan.connect(f).connect(level).connect(mix);fan.start()
   nextKey=now+.24;nextClick=now+.56
  }
  const at=k=>1/(1+.065*((x+3.6+1.9*(k%3))**2+(z+(k<3?5.85:2.16))**2))
  if(now>nextKey&&roomSamples.keys?.length){
   const sample=pick(roomSamples.keys),desk=1+Math.floor(Math.random()*5)
   play(sample,.28*at(desk),1,mix)
   nextKey=now+sample.duration+.2+1.55*Math.random()
  }
  if(now>nextClick&&roomSamples.mouse?.length){
   play(pick(roomSamples.mouse),.25*at(Math.random()<.5?1:3),1,mix)
   nextClick=now+.6+1.9*Math.random()
  }
 }
 return {tick,stop}
}
