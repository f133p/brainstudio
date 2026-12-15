'use strict';
function createDvorResources(shared=[]){
 const retained=new Set(shared);
 function keep(...items){for(const i of items)retained.add(i)}
 function disposeTree(root,{extras=[]}={}){
  const owned=new Set(extras.filter(Boolean));
  root.traverse(o=>{if(o.geometry)owned.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)owned.add(m)});
  for(const r of owned)if(!retained.has(r)&&typeof r.dispose==='function')r.dispose();
 }
 return {keep,disposeTree};
}
