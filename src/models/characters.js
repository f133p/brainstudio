'use strict';
// Shared procedural character factories. Context controls scene, materials and parent.
function createCharacterFactories(ctx){
const {T,group,shade,D,C,I,B,bake,at,rod,obj,pi,cos,sin,skin,ink,white}=ctx;
// Indoor rig: same face and limb pivots, but no winter gear.
function homePerson(x,z,a,size=1){
 const root=group(x,0,z,a),body=group(0,0,0,0,root),arms=[],legs=[];
 root.scale.setScalar(size);shade(root,1.68,1.12);ctx.parent=body;
 const sweater=0xc18b45,trim=0x9b6037,pants=0x52627c,slippers=0x784a39,hair=0x593b30;
 D(0,.73,0,.265,.326,.183,sweater);C(0,.48,0,.244,.082,.173,trim);
 C(0,.94,0,.132,.075,.123,trim);C(0,.998,0,.10,.12,.10,skin);
 D(0,1.17,0,.254,.249,.244,skin);D(0,1.22,-.075,.256,.218,.194,hair);
 D(0,1.357,-.035,.25,.094,.218,hair);
 for(let s of [-1,1]){D(s*.239,1.16,0,.045,.075,.047,skin);D(.089*s,1.176,.214,.025,.033,.018,ink);I(.147*s,1.116,.17,.036,.018,.017,0xe47968)}
 I(0,1.115,.23,.041,.035,.041,skin);B(.02,1.31,.191,.16,.065,.046,hair).rotation.z=.2;
 for(let y of [.61,.70])B(0,y,.174,.36,.023,.025,trim);
 bake(body);
 for(let s of [-1,1]){
  let l=ctx.parent=group(s*.132,.494,0,0,body);C(0,-.182,0,.104,.365,.108,pants);C(0,-.369,0,.092,.082,.097,white);B(0,-.446,.044,.206,.094,.30,slippers);bake(l);legs.push(l);
  let arm=ctx.parent=group(s*.245,.90,0,0,body);arm.rotation.z=s*.21;D(0,-.153,.008,.096,.205,.099,sweater);C(0,-.31,.018,.081,.07,.08,trim);D(0,-.384,.033,.079,.094,.073,skin);bake(arm);arms.push(arm);
 }
 ctx.parent=ctx.scene;return {root,body,legs,arms};
}
// Adjacent panels share the same edge, including the coloured bands.
function panels(rows){
 for(let n=1;n<rows.length;n++){
  const lower=rows[n-1],upper=rows[n]
  const geo=new T.CylinderGeometry(1,1,1,12,1,true),p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const [y,w,d]=p.getY(i)>0?upper:lower
   p.setXYZ(i,p.getX(i)*w,y,p.getZ(i)*d)
  }
  geo.computeVertexNormals()
  obj(geo,0,0,0,1,1,1,upper[3])
 }
}
function person(x,z,a,coat,hat,size=1,mode='stand',look){if(mode==='home'||(mode==='ward'&&!look))return homePerson(x,z,a,size);let root=group(x,0,z,a),body=group(0,0,0,0,root),arms=[],legs=[],seated=mode==='sit';root.scale.setScalar(size);shade(root,1.68,1.12)
ctx.parent=body;D(0,.71,0,.332,.375,.252,coat);C(0,.52,0,.29,.14,.221,coat);D(0,.97,-.163,.327,.17,.19,coat);D(0,.978,.02,.26,.112,.24,hat);D(0,1.17,0,.254,.249,.244,skin);D(0,1.18,-.083,.269,.23,.205,0x503841)
for(let s of [-1,1]){D(.089*s,1.176,.214,.025,.033,.018,ink);I(.147*s,1.116,.17,.036,.018,.017,0xe47968)}
I(0,1.115,.23,.041,.035,.041,skin);if(mode!=="ward"||look?.[0]===1){D(0,1.336,0,.293,.234,.288,hat);C(0,1.279,0,.289,.092,.286,hat)
}if(mode==='ward'){
if(!look){D(0,1.36,-.035,.294,.191,.273,0x59322a);C(0,1.279,0,.289,.108,.283,0x59322a);for(let j=0;j<3;j++)C(0,.62+j*.097,0,.33,.036,.254,0xae3f2e)}
else{
if(look[0]===1){
B(0,1.383,.223,.475,.16,.16,0xb28865)
for(let a of [-1,1]){D(a*.259,1.19,-.015,.087,.217,.172,hat);D(a*.278,1.105,.012,.076,.108,.139,0xb28865)}
}else{
panels([[1.233,.20,.20],[1.233,.294,.291,hat],[1.325,.298,.292,hat],
 [1.413,.298,.292,look[0]===2?0x90ecee:0xffe1ad],[1.45,.27,.265,hat],
 [1.495,.24,.235,look[0]===2?white:hat],[1.56,.065,.065,hat],[1.565,0,0,hat]])
I(0,1.604,0,.097,.104,.094,hat)
}
if(look[1]===1){C(0,.565,0,.341,.429,.252,coat);for(let x of [-.095,.095])for(let i=0;i<3;i++)D(x,.49+.156*i,.248,.03,.03,.025,0xffdc90)}
else for(let i=0;i<3;i++)D(0,.535+.14*i,0,.334,.121,.251,coat)
if(look[1]===2)panels([[.71,.265,.195],[.78,.344,.261,coat],[.85,.339,.257,0xffd046],[.92,.21,.15,coat]])
}
}else if(mode==='player'||seated){C(0,1.369,0,.298,.088,.292,seated?coat:0xffe1ad);I(0,1.604,0,.097,.104,.094,hat)}else for(let s of [-1,1])B(s*.236,1.202,-.021,.082,.21,.204,hat)
if(mode==='ward'&&look?.[1]===2)B(0,.731,.248,.016,.36,.035,ink)
else B(0,.731,.234,.016,.36,.018,ink);
if(mode==='stand'&&size<1){
 const stripe=coat===0xf29b24?0xd93422:0x83d7e9
 if(coat===0xf29b24){
   C(0,1.333,0,.301,.063,.29,stripe)
   D(0,1.601,0,.087,.091,.089,0xffdd90)
   C(0,.979,0,.313,.13,.291,stripe)
   B(.139,.808,.276,.135,.289,.052,stripe).rotation.z=.21
 }else{
   D(0,1.32,.187,.257,.076,.173,hat)
   for(let s of [-1,1])D(s*.259,1.144,0,.07,.158,.165,hat)
   C(0,.778,0,.327,.081,.249,stripe)
 }
}
if(seated){D(0,.52,0,.405,.276,.324,coat);body.position.y=.014}
bake(body)
for(let s of [-1,1]){
let l=ctx.parent=group(s*.142,.494,0,0,body);C(0,-.163,0,.116,.32,.118,ink);if(look?.[2]){let hue=look[2]===1?0xba937b:0xf3e9de;C(0,-.31,0,.129,.285,.13,hue);C(0,-.204,0,.133,.068,.139,look[2]===1?0x764839:0xd6373a);B(0,-.42,.046,.242,.15,.343,hue)}else{C(0,-.33,0,.12,.21,.122,0x43323b);C(0,-.27,0,.127,.06,.128,0x896a59);B(0,-.425,.043,.213,.133,.326,0x322835)}bake(l);legs.push(l);
if(seated)l.position.z=.28
let arm=ctx.parent=group(s*.276,.911,0,0,body);arm.rotation.z=s*.21;D(0,-.15,.018,.127,.225,.128,coat);C(0,-.32,.028,.107,.076,.108,coat);D(0,-.405,.047,.102,.121,.114,hat);bake(arm);arms.push(arm);if(seated)arm.rotation.x=-.72}
ctx.parent=ctx.scene;return {root,body,legs,arms}}

function neighbours(x,z,a,coat,hat,seated,variant,standing=false){
 const root=group(x,0,z,a),body=group(0,0,0,0,root),legs=[],arms=[]
 shade(root,1.47,1.08,0,seated&&!standing?.22:0)
 const fur=variant?0x76504a:0xbba18a,face=seated?0xe6a27c:0xdc9061
 const head=standing?1.71:seated?1.42:1.71,shoulder=standing?1.33:seated?1.04:1.35
 ctx.parent=body
 if(standing){
   C(0,.88,.025,.39,.81,.318,coat)
   C(0,.49,.025,.396,.062,.324,fur)
   D(0,1.25,.03,.436,.34,.344,coat)
   D(0,1.415,.09,.406,.155,.333,fur)
   for(let j=0;j<5;j++)D(0,.675+j*.14,.35,.033,.034,.022,0xe6b678)
 }else if(seated){
   D(0,.846,.03,.407,.452,.332,coat)
   D(0,.626,.194,.426,.19,.486,coat)
   C(0,.55,.39,.392,.256,.273,coat)
   C(0,.458,.39,.395,.062,.278,fur)
   for(let j=-2;j<=2;j++)B(j*.133,.569,.622-.014*j*j,.022,.17,.022,hat)
   D(0,1.125,.055,.408,.165,.325,fur)
   for(let i=0;i<9;i++)D(.33*cos(pi*i/8),1.109,.07+.226*sin(pi*i/8),.094,.105,.092,fur)
   for(let i=0;i<3;i++)D(.028,.758+i*.113,.343,.032,.032,.022,0xc69255)
 }else{
   // Padded shell. Keep the pocket faces clear and round the back into the waistband.
   const tint=new T.Color(coat)
   function ring(y,w,depth){
     return [[-w*.78,y,.207],[w*.78,y,.207],[w,y,.14],[w,y,-.133],
       [w*.79,y,-depth*.88],[w*.42,y,-depth],[-w*.42,y,-depth],[-w*.79,y,-depth*.88],[-w,y,-.133],[-w,y,.14]]
   }
   function cloth(rows,colors){
     for(let j=1;j<rows.length;j++){
       const a=rows[j-1],b=rows[j],v=[]
       for(let i=0;i<a.length;i++){
         let n=(i+1)%a.length
         v.push(...a[i],...a[n],...b[n],...a[i],...b[n],...b[i])
         if(j===rows.length-1)v.push(...b[i],...b[n],0,b[i][1]+.044,0)
         if(j===1)v.push(...a[n],...a[i],0,a[i][1],0)
       }
       let geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
       obj(geo,0,0,0,1,1,1,colors[j-1])
     }
   }
   const seam=tint.clone().multiplyScalar(.62).getHex()
   const fold=tint.clone().multiplyScalar(1.21).getHex()
   cloth([ring(.858,.326,.211),ring(.916,.347,.249),ring(1.045,.344,.253),
     ring(1.062,.34,.241),ring(1.106,.348,.258),ring(1.219,.356,.266),
     ring(1.278,.362,.269),ring(1.369,.35,.248),ring(1.422,.299,.21)],
     [seam,coat,seam,fold,coat,variant?coat:0xa4b7bf,variant?fold:0x375483,coat])
   D(0,1.294,0,.439,.265,.267,coat)
   B(0,.827,0,.683,.104,.427,ink)
   B(0,1.13,.218,.023,.51,.023,0x53414a)
   for(let s of [-1,1]){
     B(.205*s,1.018,.221,.187,.175,.036,coat)
     B(.205*s,1.081,.245,.208,.041,.021,ink)
     B(.19*s,1.403,.164,.327,.122,.1,variant?0x98704c:0x404762).rotation.z=s*.48
     if(!variant)B(.2*s,1.235,.225,.274,.058,.033,0x9aafbe)
   }
   C(0,1.486,0,.189,.198,.18,face)
   if(variant){
     // Folded parka hood, with a recessed lining and a sheepskin edge.
     D(0,1.333,-.237,.297,.212,.163,0x827352)
     D(0,1.393,-.298,.225,.125,.109,0x433a33)
     for(let s of [-1,1]){
       rod(s*.223,1.486,-.07,s*.233,1.409,-.285,.079,0xb89a73)
       rod(s*.233,1.409,-.285,s*.143,1.319,-.365,.064,0xd1b48b)
       rod(s*.143,1.319,-.365,0,1.27,-.385,.059,0xc3a782)
       rod(s*.235,1.151,-.237,s*.213,.925,-.229,.009,seam)
     }
   }else{
     // Raised collar and stitched shoulder yoke on the mechanic's jacket.
     C(0,1.458,-.025,.261,.146,.226,0x192c50)
     C(0,1.516,-.025,.266,.044,.231,0x475875)
     for(let s of [-1,1]){
       rod(0,1.307,-.268,.269*s,1.35,-.226,.012,0x1a305c)
       rod(s*.186,1.215,-.258,s*.205,1.076,-.233,.014,0x365586)
     }
     B(0,1.407,-.251,.055,.086,.034,0x1a305c)
   }
 }
 at(0,head,seated?.153:.013,0,()=>{
   D(0,0,0,.245,.262,.225,face)
   D(0,-.113,.046,.195,.139,.166,face)
   D(0,.045,-.065,.254,.251,.207,seated?0xc3b3aa:ink)
   for(let s of [-1,1]){
     D(s*.086,.011,.212,.021,.025,.019,ink)
     D(s*.137,-.043,.174,.052,.033,.021,0xd47563)
     B(s*.093,.064,.206,.085,.019,.017,seated?0x917873:ink).rotation.z=-s*.11
     if(seated){
       D(s*.201,.071,.092,.054,.113,.091,0xd5c5b4)
       if(!variant){
         let ring=new T.TorusGeometry(.071,.01,4,10)
         obj(ring,s*.092,-.005,.236,1,1,1,0x51352c)
       }
     }else if(!variant)D(.069*s,-.082,.218,.081,.046,.044,0x4b3226).rotation.z=-s*.28
   }
   D(0,-.033,.221,.041,.05,.048,face)
   B(0,-.121,.202,.086,.018,.02,0x8e4645)
   if(seated&&!variant){
     B(0,0,.237,.05,.015,.014,0x51352c)
     // Headscarf with a knot and two printed tails.
     D(0,.133,-.053,.317,.24,.293,hat)
     for(let s of [-1,1]){
       D(s*.247,-.05,-.003,.085,.265,.233,hat).rotation.z=-s*.24
       rod(s*.25,-.118,.127,0,-.254,.204,.063,hat)
       D(.087*s,-.333,.22,.073,.156,.042,hat).rotation.z=s*.47
       for(let i=0;i<4;i++)D(s*(.07+i*.059),.207-i*.015,.226-i*i*.009,.023,.023,.018,0xffdfa1)
       for(let i=0;i<3;i++)D(.262*s,.063-i*.082,.201,.019,.021,.019,0xffdf91)
     }
     D(0,-.245,.211,.073,.072,.067,hat)
   }else if(seated){
     D(0,.197,-.032,.338,.229,.31,fur)
     for(let i=0;i<14;i++)D(.277*sin(i*pi/7),.133,.249*cos(i*pi/7),.076,.106,.078,fur)
     D(.215,.153,.239,.049,.047,.039,0xecc187)
   }else if(variant){
     D(0,.159,0,.264,.199,.249,0x39423c)
     C(0,.119,0,.269,.081,.259,0x22262d)
     D(0,-.159,.081,.198,.112,.145,0x473732)
   }else{
     D(0,.158,-.04,.283,.19,.266,ink)
     B(0,.152,.21,.456,.148,.107,0x534744)
     for(let s of [-1,1])D(.237*s,.019,0,.065,.164,.157,ink)
   }
 })
 bake(body)
 for(let s of [-1,1]){
   const leg=ctx.parent=group(s*(seated?.153:.171),seated?.51:.83,standing?0:seated?.431:0,0,body)
   let len=seated?.51:.83
   C(0,-len*.46,0,.139,len*.92,.15,seated?0x514052:0x293345)
   C(0,-len+.209,0,.146,.272,.154,0x382e37)
   B(0,-len+.078,.062,.273,.156,.389,0x302734)
   bake(leg);legs.push(leg)
   const arm=ctx.parent=group((seated?.354:.382)*s,shoulder,0,0,body)
   arm.rotation.z=.14*s
   D(0,-.191,0,.153,.271,.159,coat)
   if(!seated){
     if(!variant)C(0,-.106,0,.151,.058,.154,0xa4b7bf)
     D(0,-.281,-.111,.108,.117,.057,variant?0x534735:0x203051)
   }
   C(0,-.388,.018,.125,.211,.133,coat)
   C(0,-.486,.018,.131,.084,.138,seated?fur:ink)
   D(0,-.568,.038,.118,.139,.127,seated?hat:0x513934)
   bake(arm);arms.push(arm)
 }
 ctx.parent=ctx.scene
 return {root,body,arms,legs}
}

return {person,neighbours};
}
