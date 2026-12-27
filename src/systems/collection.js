'use strict';
function createCollection(bag){
const {goods,owned,counts,save}=bag,photos=albumPhotos
 const sets=[
 ['Turbo','Автомобили',[51,68,77,90,98,100,102,111],['Ferrari Testarossa','Lamborghini Countach','Porsche 959','Nissan Skyline GTS Turbo','Toyota Supra','BMW 635 CSi','Mazda RX-7','Lotus Esprit Turbo']],
 ['Love is…','Серия 3',[12,17,23,31,47,58],[]],
 ['Kinder','Peppy Pingos',[1,2,3,4,5,6,7,8,9,10],["Snowboard Siggi","Knut Kohldampf","Willi Wagemut","Ralf Rotznase","Pinguita","Eddy Eigentor","Charly Schnappschuss","Kalle Kaltzunge","Ole Ohrwurm","Tommy Tollpatsch"]]]
 const dlg=document.createElement('dialog'),toggle=document.createElement('button')
 dlg.id='album11';dlg.setAttribute('aria-label','Карманы и коллекции')
 const cash=document.createElement('output');cash.id='wallet74';document.body.append(cash);toggle.id='bag11';toggle.textContent='I · Карманы';toggle.setAttribute('aria-keyshortcuts','I')
 const journalButton=document.createElement('button')
 journalButton.id='journal11';journalButton.textContent='Журнал';journalButton.type='button';journalButton.hidden=true
 document.body.append(toggle,dlg,journalButton)
 journalButton.onclick=()=>{if(can())show('journal')}
 let videoKey,fromBag,reply=-1;let view='bag',series=0,card=0,fresh=false,warning=''
 const name=i=>goods[i+3][0],unopened=i=>owned[name(i)]||0
 const code=(s,i)=>s+'-'+sets[s][2][i],qty=(s,i)=>counts[code(s,i)]||0
 const found=s=>sets[s][2].filter((_,i)=>qty(s,i)).length
 const pickButton=(action,label,cls='',extra='')=>'<button type="button" data-do="'+action+'" class="'+cls+'" '+extra+'>'+label+'</button>'
 const mark=i=>'<i class="pack11 p'+i+'">'+['Turbo','Love is…','Kinder','Koukou','★','●'][i]+'</i>'
 function imageOf(s,i){
 if(s!==2)return '<img alt="" draggable="false" src="'+photos[(s?8:0)+i]+'">'
 return '<img class="pingo92" draggable="false" alt="'+sets[2][3][i]+'" style="box-sizing:border-box;padding:4%;object-fit:contain" src="assets/kinder-peppy-pingos/'+(i===9?'10.png':'0'+(i+1)+'.webp')+'">'

 }
 function can(){return !walkStory.runningIntro&&!menuOpen&&!mode&&!miniGames.active&&!dressing&&$('retro').hidden&&!shop.inspect&&!air&&ride<0&&angel<0&&!frosty.busy}
 function close(){dlg.close();clearControls();toggle.blur();warning='';bag.close()}
 function show(v){
 view=v
 if(!dlg.open){clearControls();if(v==='video')dlg.show();else dlg.showModal()}
 render()
 }
 const missing=s=>sets[s][2].map((_,i)=>i).filter(i=>!qty(s,i))
 function offers(){
  return bag.present===null&&walkStory.has('final82')&&walkStory.midnight&&!finale82.active?[0,1,2].filter(s=>missing(s).length):[]
 }
 function takePresent(s){
  if(!offers().includes(s))return false
  bag.present=s
  if(save())return true
  bag.present=null
  return false
 }
 function openPack(gift=false){
 if(series>2||(gift?bag.present!==series:!unopened(series))||!['bag','offer'].includes(view))return
 const old={...bag.turbo}
 const previous=bag.present,pool=gift?missing(series):null
 if(gift&&!pool.length)return
 card=gift?pool[Math.floor(Math.random()*pool.length)]:series===0&&old.slot===1?0:Math.floor(Math.random()*sets[series][2].length)
 const id=code(series,card),n=qty(series,card)
 if(!gift&&series===0&&old.slot)bag.turbo.slot--
 if(id==='0-51')bag.turbo.found=true
 if(!gift)owned[name(series)]--
 counts[id]=n+1;bag.serial++
 if(previous===series&&(gift||!missing(series).length))bag.present=null
 if(!save()){Object.assign(bag.turbo,old);bag.present=previous;if(!gift)owned[name(series)]++;counts[id]=n;bag.serial--;warning='Не удалось сохранить. Упаковка осталась в кармане.';render();return}
 fresh=!n;warning=''
 if(audio){tone(660,720,.15,.045);tone(990,1100,.23,.04,.1)}
 show('reveal')
 }
 function render(){
 const [title,sub,numbers,names]=sets[series]
 let head='',content='',foot=''
 if(view==='journal'){
 head='31 декабря'
 content=walkStory.journal()
 }else if(view==='pet'){
 head='Тамагочи'
 content=pocketPet.panel(pickButton)
 foot=pickButton('bag','‹ Карманы')
 }else if(view==='bag'){
 head='Карманы'
 let rows=walkStory.item()+(walkStory.has('flash81')?'<div class="row11">Карманный фонарик с батарейками<b>× 1</b></div>':'')+(walkStory.has('star81')&&!walkStory.has('final82')?'<div class="row11">Звезда для ёлки<b>× 1</b></div>':'')+(walkStory.has('bulb79')&&!walkStory.has('given80')?'<div class="row11"><span>Лампочка для гирлянды</span><b>× 1</b></div>':'')+(walkStory.petHeld()?'<div class="row11"><span>Тамагочи</span>'+pickButton('pet','Открыть','sun11')+'</div>':'')+(walkStory.hasMedkit()?'<div class="row11"><span>Аптечка</span><b>× 1</b></div>':'')+(school.hasPuck?'<div class="row11">Шайба · С. К.</div>':'')+rental.films.map(([title,id],i)=>rental.owned().includes(id)?'<div class="row11"><span>VHS · '+title+'</span>'+pickButton('tape'+i,'Открыть')+'</div>':'').join('')
 if(bag.present!==null)rows+='<div class="row11">'+mark(bag.present)+'<span>'+name(bag.present)+' · Подарок Нины</span>'+pickButton('present','Открыть','sun11')+'</div>'
 for(const [i,label] of toyNames.entries())if(state(i)===1)rows+='<div class="row11"><span>'+label+'</span><small>На ёлку</small></div>'
 for(let i=0;i<6;i++)if(unopened(i)){
 rows+='<div class="row11">'+mark(i)+'<span>'+name(i)+' <small>× '+unopened(i)+'</small></span>'+(i<3?pickButton('open'+i,'Открыть','sun11'):'<small>В запасе</small>')+'</div>'
 }
 for(const i of [0,1,2,9]){const item=goods[i][0];if(owned[item])rows+='<div class="row11"><span>'+item+' × '+owned[item]+'</span><small>В запасе</small></div>'}
 content='<div class="money11">Карманные деньги <b>'+bag.wallet+' ₽</b></div>'+(rows||'<p class="empty11">Пока пусто. Загляни в «Продукты».</p>')
 foot=pickButton('gallery','Коллекции　'+sets.reduce((sum,_,s)=>sum+found(s),0)+' / 24','wide11')
 }else if(view==='offer'){
 head=name(series);content='<div class="offer11">'+mark(series)+'</div><p>Открыть сейчас?</p>'
 foot=pickButton('close','Оставить в кармане')+pickButton('unwrap','E · Открыть','sun11')
 }else if(view==='grid'){
 head='Коллекции'
 content='<nav>'+sets.map(([label],s)=>pickButton('set'+s,label+'  '+found(s)+'/'+sets[s][2].length,s===series?'sun11':'')).join('')+'</nav><div class="grid11">'
 numbers.forEach((num,i)=>{
 const n=qty(series,i)
 content+=n?pickButton('card'+i,'<div>'+imageOf(series,i)+'</div><span>№ '+num+(n>1?'　× '+n:'')+'</span>','tile11','aria-label="'+title+' № '+num+'"'):'<div class="slot11"><span>№ '+num+'</span></div>'
 })
 content+='</div>'
 foot=pickButton('bag','‹ Карманы')+'<small>'+sub+'</small>'
 }else{
 head=view==='reveal'?(fresh?'Новинка!':'Ещё один экземпляр'):title
 let label=(names[card]||'Love is…')+' · № '+numbers[card]
 let arrows=view==='detail'&&found(series)>1
 content='<div class="zoom11">'+(arrows?pickButton('prev','‹','','aria-label="Предыдущий"'):'')+'<div>'+imageOf(series,card)+'</div>'+(arrows?pickButton('next','›','','aria-label="Следующий"'):'')+'</div><strong>'+label+'</strong><small>'+sub+'　·　В коллекции × '+qty(series,card)+'</small>'
 foot=pickButton('gallery','К коллекции')+pickButton('close','Готово','sun11')
 }
 const tariff=()=> 'Прокат · '+rental.price+' ₽ (тест)　 В карманах · '+bag.wallet+' ₽'
 if(view==='checkout'){
  head='Взять напрокат?'
  content='<p>«'+rental.films[videoKey][0]+'»</p><p>'+tariff()+'</p>'
  foot=pickButton('close','Отмена')+pickButton('rent','Взять напрокат · '+rental.price+' ₽','sun11')
 }
 if(view==='video'){
  if(typeof videoKey==='number'){
   const [title,id,cover]=rental.films[videoKey]
   head='VHS · '+title
   content=cover?'<div style="text-align:center"><img style="width:auto;height:48vh;max-width:90%;object-fit:contain" src="assets/covers/'+id+'.png" alt="'+title+'"></div>':'<p class="vhsSpine">'+title+'</p><small>Только корешок</small>'
   if(!fromBag&&videoKey===1)content+='<p>Проверить запись у продавца · бесплатно</p>';else if(!fromBag)content+='<p>'+tariff()+'</p>'
   foot=fromBag?pickButton('bag','‹ Карманы'):pickButton('shelf','К полке')+(videoKey!==1&&rental.owned().includes(id)?'<small>Уже в карманах</small>':pickButton('choose','Выбрать коробку','sun11'))
  }else{
   const lines=rental.lines[videoKey]
   head=videoKey==='seller'?'Продавец':'У стеллажа'
   content='<p>'+(reply<0?'Что спросить?':'— '+lines[reply])+'</p>'
   foot=(videoKey==='seller'&&walkStory.petHeld()?pickButton('askPet','Спросить про тамагочи','sun11'):'')+pickButton('line1',lines[0])+pickButton('line3',lines[2])+pickButton('close','Пока!')
  }
 }
 dlg.dataset.seller=String(view==='video'&&videoKey==='seller');dlg.dataset.view=view
 dlg.innerHTML='<header><h2>'+head+'</h2>'+pickButton('close','×','close11','aria-label="Закрыть"')+'</header><section>'+content+'</section>'+(warning?'<p>'+warning+'</p>':'')+(foot?'<footer>'+foot+'</footer>':'')
 dlg.scrollTop=0
 }
 function video(key,bagMode){videoKey=key;fromBag=bagMode;reply=-1;show('video')}
 function run(a){
 if(a==='journal')return show('journal')
 if(a==='askPet'){close();walkStory.askPet();return}
 if(a==='pet'&&walkStory.petHeld())return show('pet')
 if(view==='pet'&&(a==='speed'||a.startsWith('care')))return pocketPet.care(a)
 if(a==='shelf')return close()
 if(a==='rent'&&view==='checkout'){
  warning=rental.issue(videoKey)
  if(warning)return render()
  return close()
 }
 if(a.startsWith('tape'))return video(+a.slice(4),true)
 if(a.startsWith('line')){reply=+a.slice(4);render();return}
 if(a==='choose'){rental.choose(videoKey);close();return}
 if(a==='close')return close()
 if(a==='present'&&bag.present!==null){series=bag.present;return openPack(true)}
 if(a==='unwrap')return openPack()
 if(a==='gallery')return show('grid')
 if(a==='bag')return show('bag')
 if(a.startsWith('open')){series=+a.slice(4);return openPack()}
 if(a.startsWith('set')){series=+a.slice(3);return show('grid')}
 if(a.startsWith('card')){card=+a.slice(4);return show('detail')}
 if(a==='next'||a==='prev'){
 const n=sets[series][2].length
 do{card=(card+n+(a==='next'?1:-1))%n}while(!qty(series,card))
 render()
 }}
 toggle.onclick=()=>{if(can())show('bag')}
 dlg.onclick=e=>{let b=e.target.closest('button');if(b)run(b.dataset.do);else if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}}
 dlg.oncancel=e=>{e.preventDefault();close()}
 dlg.addEventListener('wheel',e=>e.stopPropagation())
 function input(e){
 if(!dlg.open){
 if(e.code!=='KeyI'||e.ctrlKey||e.metaKey||e.altKey||!can())return false
 if(!e.repeat)show('bag');return true
 }
 const k=e.code
 if(k==='Tab'||(k==='Enter'||k==='Space')&&e.target.tagName==='BUTTON'&&dlg.contains(e.target)&&!e.repeat)return true
 e.preventDefault();if(e.repeat)return true
 if(view==='pet'&&['KeyA','KeyB','KeyC'].includes(k)){run('care'+['KeyA','KeyB','KeyC'].indexOf(k));return true}
 if(view==='video'&&typeof videoKey==='number'&&!fromBag&&k==='Escape'){close();return true}
 if(view==='video'&&typeof videoKey==='number'&&!fromBag&&k==='KeyE'&&(videoKey===1||!rental.owned().includes(rental.films[videoKey][1]))){run('choose');return true}
 if(k==='KeyI')close()
 else if(k==='Escape'){if(view==='journal')close();else if(view==='detail')show('grid');else if(view==='grid')show('bag');else close()}
 else if(k==='KeyE'||k==='Enter'){if(view==='offer')openPack();else if(view==='reveal')close()}
 else if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(k)){
 let d=['KeyA','ArrowLeft'].includes(k)?-1:1
 if(view==='grid'){series=(series+3+d)%3;render()}
 else if(view==='detail')run(d<0?'prev':'next')
 }
 return true
 }
 return {offers,takePresent,close,input,video,journalButton,checkout(i){videoKey=i;warning='';show('checkout')},offer(i){series=i;show('offer')},get active(){return dlg.open}}
}
