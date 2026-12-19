'use strict';
function createDvorSave(getStorage){
 const prefix='fiveMinutes.';
 const progress=['pet.v1','rental.v1','flake','tree','toy1','toy2','toy3','toy4','wear','school.puck.v1','shop.v1','started.v1']
 return Object.freeze({
 hasProgress(){
  return progress.some(key=>this.get(key)!==null)||this.jsonLegacyShop()
 },
 jsonLegacyShop(){
  try{return !!JSON.parse(getStorage().getItem('dvor.shop.test1'))}catch{return false}
 },
 resetProgress(){
  // Only gameplay keys. Leave audio preferences and original migration sources intact.
  let store,previous
  try{
   store=getStorage()
   previous=progress.map(key=>[prefix+key,store.getItem(prefix+key)])
   for(const [key] of previous)store.removeItem(key)
   store.setItem(prefix+'started.v1','1')
   return true
  }catch{
   try{for(const [k,v] of previous)if(v!==null)store.setItem(k,v);else store.removeItem(k)}catch{}
   return false
  }
 },
 importJSON(key,legacy){
   if(this.get(key)!==null)return this.json(key)
   if(key==='shop.v1'&&this.get('started.v1')==='1')return null
   try{
     const value=JSON.parse(getStorage().getItem(legacy))
     if(!value||typeof value!=='object')return null
     if(key==='shop.v1')value.version=1
     this.set(key,JSON.stringify(value))
     return value
   }catch{return null}
 },
 get(key){try{return getStorage().getItem(prefix+key)}catch{return null}},set(key,value){try{getStorage().setItem(prefix+key,String(value));return true}catch{return false}},json(key){try{return JSON.parse(getStorage().getItem(prefix+key))}catch{return null}}});
}
