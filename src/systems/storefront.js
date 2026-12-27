'use strict';
// Printed signs stay separate from the batches of vertex-coloured geometry.
function shopPrint(g,s,x,y,z,w,h,fg,bg,turn=0){
 const sheet=document.createElement('canvas');sheet.width=512;sheet.height=Math.max(48,Math.round(512*h/w))
 const q=sheet.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,sheet.height)
 q.fillStyle=fg;q.font='900 '+sheet.height*.77+'px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(s,256,sheet.height*.53,480)
 const tx=new T.CanvasTexture(sheet);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}))
 panel.position.set(x,y,z);panel.rotation.y=turn;g.add(panel);return panel
}
function shopTrim(x,y,z,w){
 let last
 for(let j=0;j<=24;j++){
 let u=j/24,pt=[x+w*(u-.5),y-.165*Math.abs(sin(u*2*pi)),z]
 if(last)rod(...last,...pt,.026,j%12<6?0xa92738:0x146059)
 if(j%2===0)D(...pt,.042,.049,.042,[0xffce59,0xff5747,0x6fe9ec][j%3],glow)
 last=pt
 }}
function buildStorefront(){
const shopPane=new T.Mesh(new T.PlaneGeometry(1.31,.95),new T.MeshBasicMaterial({color:0xffefd7}))
function panePatch(mesh,x,y){
 const geo=mesh.geometry,uv=geo.attributes.uv,pos=geo.attributes.position
 for(let j=0;j<uv.count;j++)uv.setXY(j,(x+pos.getX(j)+3.7)/7.4,(y+pos.getY(j)-.76)/1.84)
 mesh.position.set(x,y,.595)
}
function shopFront(){
 const hub=group(3,0,23,pi,scene),teal=0x285858,rim=0x6c4937
 parent=group(0,0,0,0,hub)
 B(0,1.42,.145,7.57,2.83,.29,0x826356)
 for(let k=0;k<3;k++){
 let d=2.58-k*.36
 B(0,.08+.16*k,d/2,2.94,.16,d,0x675e68)
 B(0,.151+.16*k,d/2,2.95,.024,d+.01,snow)
 }
 for(let s of [-1,1]){
 let x=s*2.35
 const sidePane=new T.Mesh(new T.PlaneGeometry(2.61,1.77),shopPane.material)
 panePatch(sidePane,x,1.66);hub.add(sidePane)
 for(let i of [-1,0,1])B(x+i*1.263,1.68,.61,.068,1.78,.085,teal)
 B(x,.814,.58,2.73,.105,.52,white)
 shopTrim(x,2.56,.67,2.46)
 C(s*1.29,1.64,.98,.049,2.39,.049,teal)
 for(let z of [1.52,2.45])C(s*1.37,z===1.52?.891:.56,z,.041,.92,.041,teal)
 rod(s*1.37,1.36,1.52,s*1.37,.99,2.52,.054,teal)
 block(3+s*1.37,21.23,.09,1.58)
 }
 B(0,1.56,.39,1.8,2.21,.2,0x423d39);B(0,1.55,.52,1.6,2.15,.12,teal)
 
 for(let i=-3;i<=3;i++)B(i*.2,.985,.587,.017,.91,.021,0x214143)
 B(-.59,1.36,.66,.06,.31,.1,0xffbf67)
 B(0,2.85,.71,7.94,.15,1.52,teal);B(0,2.97,.72,7.98,.12,1.59,white)
 for(let i=-12;i<=12;i++)D(i*.31,3,1.41,.28,.09+.049*sin(i*4),.18,white)
 B(0,3.34,1.03,4.67,.72,.17,rim)
 D(0,2.72,.95,.19,.098,.16,0xffecb4,glow)
 bake(parent,false);parent=scene
 shopPrint(hub,'П Р О Д У К Т Ы',0,3.34,1.122,4.59,.63,'#a72d19','#ffe5ac')
 shopPrint(hub,'ОТКРЫТО',0,1.91,.62,.83,.24,'#693531','#fff0cb')
 streetLights.register(heat(3,2.58,22.05,20,5.4),0,-.08,2.35);halo(3,2.66,22.05,.96)
 panePatch(shopPane,0,1.98);hub.add(shopPane)
 cameraBlocks.push(hub)
}
shopFront()
return {shopExterior:cameraBlocks.at(-1),shopPane}
}

