'use strict';
function createDvorWorld(){
 const zones=new Map();let current=null;
 function register(id,{scene=null,bounds=null,obstacles=[],cameraBlocks=[],spots=[]}={}){
  if(zones.has(id))throw new Error('Duplicate zone: '+id);
  const zone={id,scene,bounds,obstacles,cameraBlocks,spots};zones.set(id,zone);return zone;
 }
 function get(id){const z=zones.get(id);if(!z)throw new Error('Unknown zone: '+id);return z}
 return Object.freeze({register,get,enter(id){current=get(id);return current},get current(){return current},ids(){return [...zones.keys()]},
  zonesAt(x,z){return [...zones.values()].filter(a=>a.bounds&&x>=a.bounds.minX&&x<=a.bounds.maxX&&z>=a.bounds.minZ&&z<=a.bounds.maxZ)},
  nearest(zone,p,limit=2.2,accept=()=>true){let best=limit,found=null;for(const spot of get(zone).spots){if(!accept(spot))continue;const d=Math.hypot(p.x-spot[0],p.z-spot[1]);if(d<best){best=d;found=spot}}return found}
 });
}
