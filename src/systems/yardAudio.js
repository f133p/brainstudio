'use strict'
const yardAudio=(()=>{
 const cooldown={},turn={}
 let pending=null,current=null,next=0,slide=0,bark=0,snuffle=0,call=0,hit=0
 const ready=()=>audio?.state==='running'&&!muted
 const distance=(x,z)=>Math.hypot(p.x-x,p.z-z)
 function load(){
  for(let i=0;i<22;i++)fetch('assets/audio/talk'+i+'.wav')
   .then(r=>r.arrayBuffer()).then(data=>audio.decodeAudioData(data))
   .then(b=>voices['local'+i]=b).catch(()=>{})
 }
 function chat(key,d,r,rate,count=2){
  if(!ready()||walkStory.talking||d>r||speaker)return
  const now=audio.currentTime
  if(pending&&pending.key!==key)return
  if(now<next||(!pending&&now<(cooldown[key]||0)))return
  const reply=!!pending
  const i=reply?pending.i:key+2*((turn[key]||0)%count)
  const id='local'+i
  if(!voices[id]||(!reply&&!voices['local'+(i+1)]))return
  rate*=reply?1.048:.97
  speak(id,.82*(1-.78*(d/r)**2),rate)
  current={i,source:speaker,market:shop.active}
  next=now+voices[id].duration/rate+(reply?5:.49)
  if(reply)pending=null
  else{
   turn[key]=(turn[key]||0)+1
   pending={key,i:i+1,limit:next+1.8}
   cooldown[key]=now+31+Math.random()*12
  }
 }
 function pauseChat(){
  if(current?.source===speaker&&speaker)speaker.stop()
  current=pending=null
 }
 function tick(){
  if(!audio)return
  const blocked=walkStory.talking||menuOpen||indoors||(!shop.active&&(rental.inside()||rental.club.inside()))||mode||hockey.active||miniGames.active||shop.collection.active
  if(blocked||current&&current.market!==shop.active){
   if(current&&current.source===speaker&&speaker)speaker.stop()
   current=pending=null
  }
  if(pending&&audio.currentTime>pending.limit)pending=null
 }
 function hiss(hz,len,amp,delay=0,q=1.4){
  const time=audio.currentTime+delay,s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain()
  s.buffer=noise;f.type='bandpass';f.frequency.value=hz;f.Q.value=q
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(amp,time+len*.23)
  g.gain.exponentialRampToValueAtTime(.0001,time+len)
  s.connect(f).connect(g).connect(master);s.start(time,Math.random()*.35);s.stop(time+len)
 }
 function dog(d,sniff,state){
  if(!outsideMix)return
  if(!ready()||d>=11)return
  const now=audio.currentTime,v=1-d/11
  if(state==='look'||state==='lead'){
   if(now<call)return
   call=now+12;bark=now+9
   for(let n of [1,2,3]){
    tone(530*n,840*n,.145,.045*v/n,0,master,'triangle')
    tone(815*n,522*n,.43,.052*v/n,.106,master,'triangle')
   }
  }else if(sniff&&now>snuffle){
   hiss(1300,.16,.17*v);hiss(1700,.19,.14*v,.23);snuffle=now+5
  }else if(!sniff&&now>bark&&!speaker){
   bark=now+24+Math.random()*18
   hiss(870,.18,.26*v)
   for(let n=1;n<=6;n++){
    tone(285*n,483*n,.07,.058*v/n,0,master,'triangle')
    tone(465*n,192*n,.21,.079*v/n,.037,master,'triangle')
   }
  }
 }
 function rink(q,riders,stop){
  if(!outsideMix)return
  if(!ready())return
  const d=Math.hypot(q.x-12.75,q.z-8.68)
  const near=Math.min(...riders.map(({root:{position:a}})=>Math.hypot(q.x-a.x,q.z-a.z)))
  chat(16,d,6,1.14,1)
  chat(18,near,8,1.19)
  if(!stop&&near<9&&audio.currentTime>slide){
   slide=audio.currentTime+.74+Math.random()*.6
   hiss(3400,.47,.069*(1-near/9),0,.76)
  }
 }
 return {get talking(){return speaker&&current?.source===speaker?current.i:-1},load,tick,pauseChat,dog,rink,get busy(){return !!pending},
  street(){
   chat(0,distance(-6.9,-11.2),6,.96)
   chat(4,distance(0,-1.6),6,1.21)
   if(!walkStory.has("given80"))chat(8,distance(11,-11),6,.95)
  },
  shop(){chat(12,distance(-2,-.67),5,1)},
  board(){
   if(!ready()||audio.currentTime<hit)return
   hit=audio.currentTime+.09;hiss(960,.09,.21);tone(220,96,.115,.069)
  }
 }
})()
