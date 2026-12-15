'use strict';
function createDvorSave(getStorage){
 const prefix='fiveMinutes.';
 return Object.freeze({get(key){try{return getStorage().getItem(prefix+key)}catch{return null}},set(key,value){try{getStorage().setItem(prefix+key,String(value));return true}catch{return false}},json(key){try{return JSON.parse(getStorage().getItem(prefix+key))}catch{return null}}});
}
