'use strict';
function createDvorSave(getStorage){
 const prefix='fiveMinutes.';
 const progress=['pet.v1','rental.v1','flake','tree','toy1','toy2','toy3','toy4','wear','school.puck.v1','shop.v1','started.v1','story.v1']
 const slot=prefix+'walk.v1'
 let bundle=null
 try{bundle=JSON.parse(getStorage().getItem(slot))?.values||null}catch{}
 function write(patch,clean=false){
  try{
   const store=getStorage()
   const values=clean?{}:{...(bundle||Object.fromEntries(progress.map(k=>[k,store.getItem(prefix+k)])))}
   Object.assign(values,patch)
   store.setItem(slot,JSON.stringify({version:1,values}))
   bundle=values;return true
  }catch{return false}
 }
 return Object.freeze({write,
 hasProgress(){
  return progress.some(key=>this.get(key)!==null)||this.jsonLegacyShop()
 },
 jsonLegacyShop(){
  try{return !!JSON.parse(getStorage().getItem('dvor.shop.test1'))}catch{return false}
 },
 resetProgress(){return write({'started.v1':'1'},true)},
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
 get(key){if(bundle&&progress.includes(key))return bundle[key]??null;try{return getStorage().getItem(prefix+key)}catch{return null}},set(key,value){if(progress.includes(key))return write({[key]:String(value)});try{getStorage().setItem(prefix+key,String(value));return true}catch{return false}},json(key){try{return JSON.parse(this.get(key))}catch{return null}}});
}
