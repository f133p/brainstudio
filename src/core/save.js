'use strict';
function createDvorSave(getStorage){
 const prefix='fiveMinutes.';
 return Object.freeze({
 importJSON(key,legacy){
   if(this.get(key)!==null)return this.json(key)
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
