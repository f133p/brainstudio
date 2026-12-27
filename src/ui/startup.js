'use strict'
const startup=(()=>{
 const screen=document.getElementById('bootScreen'),status=document.getElementById('bootStatus'),retry=document.getElementById('bootRetry')
 const root=document.documentElement
 let active=true,failed=false,timer=0
 function fail(){if(!active)return;failed=true;clearTimeout(timer);status.textContent='Игра не загрузилась. Можно повторить запуск.';retry.hidden=false}
 function begin(message){active=true;failed=false;root.classList.add('starting');screen.hidden=false;status.textContent=message;retry.hidden=true;clearTimeout(timer);timer=setTimeout(fail,45000)}
 function rendered(){if(!active||failed)return;active=false;clearTimeout(timer);screen.hidden=true;root.classList.remove('starting')}
 retry.onclick=()=>location.reload()
 window.addEventListener('error',e=>{if(e.target===window||e.target.tagName==='SCRIPT'||e.target.tagName==='LINK')fail()},true)
 begin('Загружаем игру…')
 return {begin,rendered}
})()