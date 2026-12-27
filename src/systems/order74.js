function checkoutBag(kind){
 const root=new T.Group(),pic=new Image()
 pic.onload=()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=320;const c=cv.getContext('2d');const crop=kind?[.012,.168,.976,.820]:[.266,.133,.454,.844];c.drawImage(pic,crop[0]*pic.width,crop[1]*pic.height,crop[2]*pic.width,crop[3]*pic.height,0,0,256,320);
const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const face=new T.MeshLambertMaterial({map:tex}),edge=new T.MeshLambertMaterial({color:kind?0x17171a:0xdad8cf});const b=new T.Group();b.add(new T.Mesh(new T.BoxGeometry(kind?.199:.18,.225,.052),[edge,edge,edge,edge,face,face]));const a=new T.Shape();a.moveTo(-.103,0);a.lineTo(-.096,.079);a.lineTo(-.051,.108);a.lineTo(.051,.108);a.lineTo(.096,.079);a.lineTo(.103,0);a.lineTo(.065,0);a.lineTo(.061,.059);a.lineTo(.034,.076);a.lineTo(-.034,.076);a.lineTo(-.061,.059);a.lineTo(-.065,0);a.closePath();const h=new T.Mesh(new T.ExtrudeGeometry(a,{depth:.012,bevelEnabled:false}),edge);h.scale.setScalar(.46);h.position.y=.112;b.add(h);
 b.scale.setScalar(2);b.position.y=-.31;root.add(b)}
 pic.src='assets/print'+kind+'.png';return root
}
function orderPanel(node,goods,idx,qty,basket,wallet,key,total,notice){
 const order=document.createElement('div'),nav=document.createElement('div')
 order.className='shopDraftOrder';nav.className='shopDraftNav'
 function btn(el,text,action,disabled=false,hot=false){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.className=hot?'gold':'';b.onclick=()=>key(action);el.append(b)
 }
 const row=()=>{const r=document.createElement('div');r.className='row';order.append(r);return r}
 btn(nav,'A ‹','KeyA');nav.append(goods[idx][0]);btn(nav,'› D','KeyD')
 const price=goods[idx][1],sum=total(basket)
 function count(i,q,current){
 const r=row(),id=current?'':':'+i
 r.append(goods[i][0]+' · '+goods[i][1]+' ₽')
 btn(r,'−','minus'+id,q<=1);r.append(String(q));btn(r,'+','plus'+id,(current?q*price:sum)+goods[i][1]>wallet)
 if(!current)btn(r,'×','remove'+id)
 }
 if(price){count(idx,qty,true);const r=row()
 const gift=idx===3&&shop.giftAvailable()
 btn(r,gift?'Попросить Turbo у тёти Нины':'Купить за '+price*qty+' ₽','KeyE',!gift&&price*qty>wallet,true);btn(r,'В корзину','add',sum+qty*price>wallet)
 if(price>wallet&&!gift)order.append(idx===3&&shop.guaranteed?'Открой Turbo в карманах (I).':'Не хватает карманных денег.')}
 else order.append('Нет в наличии · Завезут на следующей неделе')
 if(sum){for(const i of Object.keys(basket))count(+i,basket[i],false)
 const r=row();r.append('Итого');btn(r,'Купить всё за '+sum+' ₽','all',sum>wallet,true)}
 if(notice)order.append(notice)
 btn(order,'Esc · Отойти от витрины','Escape')
 node.append(nav,order)
}