'use strict'
function createYardHockey(school){
 const iceCenter=school.yard.localToWorld(new T.Vector3(21,0,6))
 const rink=school.yard,view=new T.OrthographicCamera(-12,12,12,-12,.1,90)
 view.position.set(21,22,23);view.rotation.x=-Math.atan2(22,17);rink.add(view)
 const panel=document.createElement('div')
 panel.id='rinkHud';panel.hidden=true
 panel.innerHTML=`<div class="tally"></div><div class="back">Escape · Во двор</div><div class="count" hidden></div>
 <div class="rinkCard"><small>ШКОЛЬНАЯ КОРОБКА　 /　 2 × 2</small><h2></h2><p></p><div class="teams"></div></div>
 <div class="legend">WASD · движение　 E · пас　 Пробел · бросок</div>`
 document.body.append(panel)
 const el=s=>panel.querySelector('.'+s),card=el('rinkCard'),board=el('tally')
 let state='',team=0,holder=-1,pause=0,lock=0,clock=0,recover=0,action='',buffer=0
 const kits=[],score=[0,0],colors=[0x225fcd,0xd03435],names=['Синие','Красные']
 const puck={x:21,z:6,vx:0,vz:0}
 function button(text,fn,color){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn
  if(color)b.style.background=color
  el('teams').append(b)
 }
 function message(title,line){
  card.hidden=false;card.querySelector('h2').textContent=title;card.querySelector('p').textContent=line
  el('teams').replaceChildren()
 }
 function open(){
  if(!walkStory.requireGrans()||walkStory.restoreToy(2))return
  clearControls();el('back').hidden=false;state='choose';panel.hidden=false;document.body.classList.add('rinkMode')
  board.hidden=el('legend').hidden=true
  message('— Можно с вами?','— Конечно! Играем до трёх. Ты за кого?')
  button('1 · Синие',()=>start(0),'#285aba');button('2 · Красные',()=>start(1),'#b53332')
 }
 function makeKit(color){
  const old=parent,root=parent=group(0,0,0,0,rink),players=[]
  for(let i=0;i<4;i++){
   parent=root
   const hue=colors[i<2?color:1-color]
   const kid=person(0,0,0,hue,i===0?0xffcb40:hue,.94)
   kid.root.position.y=.184;kid.root.children[1].position.y=-.084
   for(const l of kid.legs){
    parent=group(0,-.49,.04,0,l)
    B(0,-.044,0,.06,.083,.22,ink);B(0,-.088,0,.038,.028,.39,white);bake(parent)
   }
   fitHockeyStick(kid)
   if(!i){
    const ring=new T.Mesh(new T.RingGeometry(.56,.64,32),new T.MeshBasicMaterial({color:0xffcc32,side:T.DoubleSide}))
    ring.rotation.x=-pi/2;ring.position.y=-.075;kid.root.add(ring)
   }
   players.push({kid,i,x:0,z:0,vx:0,vz:0,face:0,time:0})
  }
  const disk=parent=group(21,.153,6,0,root)
  C(0,0,0,.19,.12,.19,0x111423);bake(disk)
  parent=old
  return {players,root,disk}
 }
 function start(color){
  team=color;state='match';clearControls();unlock()
  if(!kits[color])kits[color]=makeKit(color)
  kits[color].root.visible=true;hero.root.visible=school.dogRoot.visible=false
  school.skaters.forEach(k=>k.visible=false)
  card.hidden=true;board.hidden=el('legend').hidden=false
  score.fill(0);faceoff()
  state='count';pause=3;el('count').hidden=false;el('count').textContent='3'
  el('back').hidden=false
 }
 function leave(){
  if(!state)return
  school.resumeSkating()
  if(state!=='choose'){
   kits[team].root.visible=false;hero.root.visible=school.dogRoot.visible=true
   school.skaters.forEach(k=>k.visible=true)
  }
  el('back').hidden=el('count').hidden=true;state='';panel.hidden=true;document.body.classList.remove('rinkMode');clearControls()
 }

 function tally(note=''){
  board.textContent=names[team]+'   '+score[0]+' : '+score[1]+'   '+names[1-team]+(note?'   ·   '+note:'')
 }
 function faceoff(){
  kits[team].players.forEach((a,i)=>{
   a.x=i%2?24:19.8;a.z=[8.45,10.4,3.55,1.6][i];a.vx=a.vz=a.time=0;a.face=i<2?pi:0
  })
  Object.assign(puck,{x:21,z:6,vx:0,vz:0})
  holder=-1;lock=0;pause=1.15;recover=buffer=0;action='';tally('Ваши ворота внизу')
 }
 function key(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  e.preventDefault()
  if(e.repeat)return
  const k=e.code
  if(k==='Escape'){leave();return}
  if(state==='choose'&&['Digit1','Digit2'].includes(k)){start(k==='Digit1'?0:1);return}
  if(state!=='match')return
  keys[k]=true
  if(k==='KeyE'||k==='Space'){action=k;buffer=.33}
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 function sound(goal){
  if(!audio||muted)return
  if(goal){tone(495,510,.18,.06);tone(740,750,.29,.06,.15)}
  else tone(380,84,.075,.11)
 }
 function shoot(a,pass){
  const friend=kits[team].players[a.i^1],sign=a.i<2?-1:1
  const targetX=pass?friend.x+.16*friend.vx:21+clamp(a.vx*.1,-.54,.54)
  const targetZ=pass?friend.z+.16*friend.vz:6+sign*8
  const dx=targetX-a.x,dz=targetZ-a.z,ds=Math.hypot(dx,dz)||1
  a.face=Math.atan2(dx,dz);puck.x=a.x+.56*dx/ds;puck.z=a.z+.56*dz/ds
  puck.vx=dx/ds*(pass?11:16);puck.vz=dz/ds*(pass?11:16)
  holder=-1;lock=.095;recover=.26;buffer=0;sound(false)
 }
 function goal(side){
  score[side]++;sound(true)
  if(score[side]===3){
   const fresh=!prizes[2]&&claimToy(2)
   state='done';tally();message(side?'Ребята выиграли':'Победа!',score.join(' : ')+(fresh?' · Получен ёлочный конёк!':''))
   el('back').hidden=true;el('legend').hidden=true
   button('Сыграть ещё раз',()=>start(team),'#285aba')
   button('Вернуться во двор',leave)
  }else{faceoff();tally('Гол!')}
 }
 function stepGame(dt){
  if(pause>0){pause-=dt;if(pause<=0)tally();return}
  const P=kits[team].players
  lock-=dt;recover-=dt;buffer-=dt
  const held=(a,b)=>keys[a]||keys[b]?1:0
  for(const a of P){
   const i=a.i,side=i>>1,dir=side?1:-1,friend=P[i^1]
   const ours=holder>=0&&(holder>>1)===side
   let dx,dz
   if(!i){
    dx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joy[0]
    dz=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+joy[1]
   }else{
    let tx,tz
    if(holder===i){
     tx=21+1.4*sin(clock*1.6+i);tz=6+dir*6.8
    }else if(ours){
     tx=friend.x<21?24.4:17.6;tz=clamp(friend.z+dir*3,-.8,12.8)
    }else if(distance(a,puck)<=distance(friend,puck)+.22){
     tx=puck.x+puck.vx*.07;tz=puck.z+puck.vz*.07
    }else{
     tx=21+(puck.x-21)*.55;tz=clamp(puck.z-dir*3.3,-.6,12.6)
    }
    dx=tx-a.x;dz=tz-a.z
   }
   const gain=1-Math.exp(-dt*5.1),v=(i?4.45:5.95)/Math.max(1,Math.hypot(dx,dz))
   a.vx+=(v*dx-a.vx)*gain;a.vz+=(v*dz-a.vz)*gain
   a.x+=a.vx*dt;a.z+=a.vz*dt
   if(Math.hypot(a.vx,a.vz)>.25)a.face=Math.atan2(a.vx,a.vz)
   for(let j=0;j<i;j++){
    const b=P[j],d=distance(a,b)
    if(d<.73&&d>.001){
     const f=(.73-d)*.5/d,u=(a.x-b.x)*f,w=(a.z-b.z)*f
     a.x+=u;a.z+=w;b.x-=u;b.z-=w
    }
   }
  }
  for(const a of P){
   a.x=clamp(a.x,14.48,27.52);a.z=clamp(a.z,-3.49,15.49)
   if(Math.abs(a.x-21)<1.4&&Math.abs(a.z-6)>7.52)a.z=6+Math.sign(a.z-6)*7.52
  }
  if(holder>=0){
   const a=P[holder];a.time+=dt
   puck.x=clamp(a.x+.48*sin(a.face),14.22,27.78);puck.z=clamp(a.z+.48*cos(a.face),-3.78,15.78)
   if(!holder&&buffer>0)shoot(a,action==='KeyE')
   else if(holder>0&&a.time>.43){
    const friend=P[holder^1],target=holder<2?-2:14
    if(Math.abs(a.z-target)<5.2||a.time>2.7)shoot(a,false)
    else if(a.time>1.05&&Math.abs(friend.z-target)+1.5<Math.abs(a.z-target))shoot(a,true)
   }
   if(holder>=0&&recover<=0){
    const rival=P.find(b=>(b.i>>1)!==(holder>>1)&&distance(b,puck)<.83)
    if(rival){holder=rival.i;rival.time=0;recover=.7;sound(false)}
   }
  }else{
   const old=puck.z
   puck.x+=puck.vx*dt;puck.z+=puck.vz*dt
   if(Math.abs(puck.x-21)<.99){
    if(old>-2&&puck.z<=-2){goal(0);return}
    if(old<14&&puck.z>=14){goal(1);return}
   }
   if(puck.x<14.2||puck.x>27.8){puck.vx*=-.83;puck.x=clamp(puck.x,14.2,27.8);sound(false);yardAudio.board()}
   if(puck.z< -3.8||puck.z>15.8){puck.vz*=-.83;puck.z=clamp(puck.z,-3.8,15.8);sound(false);yardAudio.board()}
   puck.vx*=Math.exp(-.42*dt);puck.vz*=Math.exp(-.42*dt)
   if(lock<=0){
    let best=.81
    for(const a of P){const d=distance(a,puck);if(d<best){holder=a.i;best=d}}
    if(holder>=0){P[holder].time=0;recover=.57;puck.vx=puck.vz=0}
   }
  }
 }
 function frame(dt){
  if(state==='choose')return
  if(state==='count'){
   pause=Math.max(0,pause-dt)
   el('count').textContent=Math.ceil(pause)
   if(!pause){el('count').hidden=true;state='match';tally()}
  }
  clock+=dt
  const {players,disk}=kits[team]
  for(let rest=dt;rest>0&&state==='match';rest-=.012)stepGame(Math.min(rest,.012))
  for(const a of players){
   const b=a.kid;b.root.position.set(a.x,.184,a.z);b.root.rotation.y=a.face
   const speed=Math.min(1,Math.hypot(a.vx,a.vz)/5)
   b.body.rotation.x=.09*speed
   b.legs.forEach((l,j)=>l.rotation.z=speed*.32*sin(clock*8+j*pi))
   b.grip()
  }
  disk.position.set(puck.x,.153,puck.z)
  const ratio=innerWidth/innerHeight,h=Math.max(11.3,8.4/ratio)
  view.left=-h*ratio;view.right=h*ratio;view.top=h;view.bottom=-h;view.updateProjectionMatrix()
  dome.position.set(-50,26,-.5)
  trackMoon(iceCenter)
  streetLights.follow(players[0].kid.root,1/60)
  renderer.render(scene,view)
 }
 return {leave,open,key,frame,get active(){return !!state}}
}
