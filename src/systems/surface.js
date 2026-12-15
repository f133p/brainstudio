'use strict';
function createDvorSurface(obstacles,clamp){
function topAt(o,x,z){
 switch(o.kind){
 case 'garage':return 3.106-.182*Math.abs(x)
 case 'sand':return Math.abs(x)>1.505?.34:Math.abs(z)>1.19?.383:.23
 case 'car':return .965
 case 'metal':return z<-1.04?clamp((z+1.84)*2.22+.14,.14,1.64):clamp(.936-(z-.165)*.61,.225,1.64)
 case 'ice':{
   const v=1.5*(z-1)
   const h=v< -3.75?.076+.212*clamp(Math.ceil((v+6)*4),0,9):v< -3?1.98:.064+1.89*(1-clamp((v+3)/6,0,1))**2
   return h*clamp((1.82-Math.abs(x))/.45,0,1)
 }
 case 'wall':return x<-.94?.43:.78
 default:return o.kind
 }
}
function surfaceAt(x,z){
 let h=0
 for(const o of obstacles){
   if(!o.kind)continue
   const a=x-o.x,b=z-o.z,X=a*o.c-b*o.s,Z=a*o.s+b*o.c
   if(Math.abs(X)<=o.w+.07&&Math.abs(Z)<=o.d+.07)h=Math.max(h,topAt(o,X,Z))
 }
 return h
}

return {topAt,surfaceAt};
}
