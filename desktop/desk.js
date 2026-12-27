const $=s=>document.querySelector(s),win=$('article'),menu=$('nav'),content=$('section'),task=$('#task')
const key='baza.pc03.wallpaper'
try{document.body.dataset.bg=localStorage.getItem(key)||'1'}catch{}
function clock(){$('time').textContent=new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}
clock();setInterval(clock,1000)
let current,interval,savedFolder
function close(){document.exitPointerLock?.();win.classList.remove('play','picker');clearInterval(interval);current=null;content.replaceChildren();win.hidden=task.hidden=true}
function leave(){parent.postMessage('desk:leave',location.origin)}
function open(app){
 menu.hidden=true
 if(current!==app){
  close();current=app;task.textContent=$('header span').textContent=app.name;app.show()
 }
 win.hidden=task.hidden=false;task.className='down'
 if(app.name==='Dave')content.querySelector('iframe').focus()
}
function properties(){
 content.innerHTML='<div id="preview"></div><label>Фон рабочего стола<select><option>Морская волна</option><option>Холмы</option><option>Синяя ткань</option></select></label><aside><button id="ok">ОК</button> <button id="cancel">Отмена</button></aside>'
 const select=$('select'),body=document.body
 select.value=select.options[Number(body.dataset.bg||0)].value
 select.onchange=()=>{const prev=body.dataset.bg||'0';body.dataset.bg=select.selectedIndex;$('#preview').style.background=getComputedStyle(body).background;body.dataset.bg=prev}
 select.onchange()
 $('#ok').onclick=()=>{body.dataset.bg=select.selectedIndex;try{localStorage.setItem(key,body.dataset.bg)}catch{}close()}
 $('#cancel').onclick=close
}
function play(title,path){
 win.classList.add(title==='Quake II'?'picker':'play')
 const frame=document.createElement('iframe');frame.title=title;frame.src=path;content.append(frame)
 content.firstChild.focus()
}
window.addEventListener('message',e=>{
 const frame=content.querySelector('iframe')
 if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return
 if(current?.name==='Dave'&&e.data==='dave:code'){parent.postMessage('desk:code',location.origin);return}
 if(current?.name==='Dave'&&e.data==='leavePC'){open(apps[0]);if(savedFolder){content.replaceChildren(...savedFolder);savedFolder=null}return}
 if(['quitQ2','leavePC'].includes(e.data))return close()
 if(e.data==='q2:ready'&&win.classList.contains('picker')){
  win.hidden=false;task.className='down'
  win.classList.replace('picker','play')
  requestAnimationFrame(()=>{if(frame.isConnected)frame.contentWindow.postMessage('q2:start',location.origin)})
 }
})
function explorer(path=''){
 const files={'':['C:','D:'],'C:':['WINDOWS','Документы','AUTOEXEC.BAT'],'D:':['GAMES','MUSIC','readme.txt'],'D:/GAMES':['Dave','config.ini']}
 content.replaceChildren()
 const bar=document.createElement('div');bar.className='address'
 const back=document.createElement('button');back.textContent='↑';back.disabled=!path;back.onclick=()=>explorer(path.split('/').slice(0,-1).join('/'))
 bar.append(back,'  ',path.replaceAll('/',String.fromCharCode(92))||'Мой компьютер')
 const list=document.createElement('div');list.className='files'
 for(const f of files[path]||[]){
  const b=document.createElement('button'),sub=path?path+'/'+f:f
  const game=f==='Dave',file=f.includes('.')
  b.className=game?'exe':file?'file':path?'folder':'disk'
  b.textContent=f
  b.onclick=()=>{if(game){savedFolder=Array.from(content.childNodes);open({name:'Dave',show:()=>play('Dave','dave.html')})}
   else if(file)bar.lastChild.textContent='  '+f+' — системный файл'
   else explorer(sub)}
  list.append(b)
 }
 if(!list.children.length)list.append('Папка пуста')
 content.append(bar,list)
}
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===parent&&e.data==='desk:deny'&&current?.name==='Dave')content.querySelector('iframe')?.contentWindow.postMessage('deny',location.origin)
})
const apps=[
 {name:'Мой компьютер',show:()=>explorer(),icon:'<path fill="#ccc" stroke="#222" d="M2 1H38V29H23V32H36V38H4V32H17V29H2Z"/><path fill="#094771" d="M6 5H34V25H6Z"/><path fill="#52cbd2" d="M7 6H32L7 21Z"/>'},
 {name:'Quake II',show:()=>play('Quake II','../qwasm2/index.html'),icon:'<rect x="2" y="2" width="36" height="36" fill="#271c17" stroke="#bc9d71"/><text x="20" y="26" font-size="18" font-family="Georgia" fill="#edb760" text-anchor="middle">Q II</text><path fill="white" stroke="black" d="M0 27h12v12H0z"/><path d="M2 37l7-7H4m5 0v5" stroke="black" fill="none"/>'},
 {name:'LibreQuake',show:()=>play('LibreQuake','../clubpc/start.html'),icon:'<circle cx="20" cy="20" r="18" fill="#172932" stroke="#8af6e9"/><text x="20" y="25" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="17" fill="#9afbe5">LQ</text>'},
 {name:'Свойства экрана',show:properties,icon:'<path fill="#ccc" stroke="#222" d="M3 3H37V29H24V33H32V37H8V33H16V29H3Z"/><path fill="#008080" stroke="#444" d="M7 7H33V24H7Z"/><path fill="#fff" d="M9 9H25L9 18Z"/>'}
]
for(const app of apps)for(const parent of [$('main'),menu]){
 const b=document.createElement('button');b.innerHTML='<svg viewBox="0 0 40 40">'+app.icon+'</svg>'+app.name;b.onclick=()=>open(app);parent.append(b)
}
$('main').oncontextmenu=e=>{e.preventDefault();open(apps.at(-1))}
$('#close').onclick=close;$('#leave').onclick=leave
task.onclick=()=>{if(win.classList.contains("play"))return;win.hidden=!win.hidden;task.classList.toggle('down',!win.hidden)}
$('#start').onclick=()=>menu.hidden=!menu.hidden
document.onpointerdown=e=>{if(!e.target.closest('nav,#start'))menu.hidden=true}
document.onkeydown=e=>{if(e.key==='Escape'&&!e.repeat){if(win.classList.contains("play")){const q=content.querySelector("iframe").contentDocument;q.exitPointerLock?.();const back=q.querySelector("#back");if(back)back.hidden=false;else close();return}if(!menu.hidden)menu.hidden=true;else if(current)close();else leave()}}
