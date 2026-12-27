'use strict';
// Shared procedural character factories. Context controls scene, materials and parent.
function createCharacterFactories(ctx){
const {T,group,shade,D,C,I,B,bake,at,rod,obj,pi,cos,sin,skin,ink,white}=ctx;
// Indoor rig: same face and limb pivots, but no winter gear.
function homePerson(x,z,a,size=1,contact=true){
 const root=group(x,0,z,a),body=group(0,0,0,0,root),arms=[],legs=[];
 root.scale.setScalar(size);if(contact)shade(root,1.68,1.12);ctx.parent=body;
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
function person(x,z,a,coat,hat,size=1,mode='stand',look,contact=true,yardKid=false,portrait=0){if(mode==='home'||(mode==='ward'&&!look))return homePerson(x,z,a,size,contact);let root=group(x,0,z,a),body=group(0,0,0,0,root),arms=[],legs=[],seated=mode==='sit';root.scale.setScalar(size);if(contact)shade(root,1.68,1.12)
const nina=portrait==='nina'
const ginger=coat===0xf29b24,hair=ginger?0x874323:0x362731
let gaze
ctx.parent=body;D(0,.71,0,.332,.375,.252,coat);C(0,.52,0,.29,.14,.221,coat);D(0,.97,-.163,.327,.17,.19,coat);D(0,nina?.947:.978,.02,.26,nina?.084:.112,.24,hat);D(0,1.17,0,.254,.249,.244,skin);D(0,1.18,-.083,.269,.23,.205,yardKid?hair:0x503841)
for(let s of [-1,1]){D(.089*s,1.176,.214,.025,.033,.018,ink);I(.147*s,1.116,.17,.036,.018,.017,0xe47968)}
I(0,1.115,.23,.041,.035,.041,skin);if(!nina&&(mode!=="ward"||look?.[0]===1)){D(0,1.336,0,.293,.234,.288,hat);C(0,1.279,0,.289,.092,.286,hat)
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
}else if(mode==='player'||seated){C(0,1.369,0,.298,.088,.292,seated?coat:0xffe1ad);I(0,1.604,0,.097,.104,.094,hat)}else if(!nina)for(let s of [-1,1])D(s*.233,1.211,-.02,.051,.112,.116,hat)
if(mode==='ward'&&look?.[1]===2)B(0,.731,.248,.016,.36,.035,ink)
else B(0,.731,.234,.016,.36,.018,ink);
if(mode==='stand'&&size<1){
 const stripe=coat===0xf29b24?0xd93422:0x83d7e9
 if(coat===0xf29b24){
   C(0,1.32,0,.291,.046,.287,stripe)
   D(0,1.601,0,.087,.091,.089,0xffdd90)
   D(0,.972,.018,.297,.113,.268,stripe)
   rod(.094,.948,.236,.153,.713,.219,.062,stripe)
 }else{
   D(0,1.32,.187,.257,.076,.173,hat)
   for(let s of [-1,1])D(s*.259,1.144,0,.07,.158,.165,hat)
   D(0,.764,.004,.325,.085,.251,stripe)
 }
}
if(yardKid){
 const trim=ginger?0xf7d597:0xa8cacf
 for(const s of [-1,1]){
   D(s*.199,1.178,.106,.04,ginger?.068:.089,.062,hair)
   B(s*.09,1.217,.208,.062,.014,.021,hair).rotation.z=s*(ginger?.16:-.12)
   rod(s*.13,.585,.219,s*.216,.689,.18,.014,trim)
 }
 for(let i=0;i<(ginger?4:2);i++)I(-.13+i*.066,1.23,.202,.046,.041+i*.004,.038,hair)
 B(0,1.072,.223,ginger?.054:.072,.012,.018,0x92453c)
 if(ginger)for(let s of [-1,1])for(let j=0;j<3;j++)I(s*(.107+j*.018),1.121+j%2*.012,.207-j*.012,.009,.009,.009,0xac5933)
 gaze=group(0,1.17,0,0,root)
 for(const part of [...body.children])if(part.position.y>1.04){gaze.add(part);part.position.y-=1.17}
 gaze.scale.set(ginger?1.03:.96,ginger?.97:1.04,1)
 bake(gaze)
 D(0,.979,-.182,.288,.122,.181,coat)
 C(0,.476,0,.291,.048,.222,ginger?0xb3512a:0x204f65)
}
if(nina){
 const chestnut=0x633932
 D(0,1.231,-.106,.278,.246,.201,chestnut)
 D(0,1.379,-.019,.287,.183,.277,hat)
 C(0,1.31,0,.288,.052,.279,0xfff3e3)
 for(const sign of [-1,1]){
   D(sign*.226,1.173,-.013,.078,.143,.166,chestnut)
   D(sign*.175,1.266,.137,.089,.048,.069,chestnut)
   rod(sign*.054,1.226,.231,sign*.094,1.233,.214,.008,0x875042)
   rod(sign*.094,1.233,.214,sign*.128,1.223,.199,.007,0x875042)
   rod(0,1.066,.226,sign*.038,1.071,.223,.009,0xa1423b)
   rod(sign*.038,1.071,.223,sign*.057,1.081,.218,.008,0xa1423b)
 }
 gaze=group(0,1.17,0,0,root)
 for(const part of [...body.children])if(part.position.y>1.04){gaze.add(part);part.position.y-=1.17}
 bake(gaze)
}else if(portrait){
 const hair=[0x462d27,0x874630,0x352638,0x9c663c][portrait%4]
 const brim=[0x283449,0x94532e,0x563641,0x334369][portrait%4]
 for(const sign of [-1,1]){
   D(sign*.204,1.178,.111,.043,.068+.011*(portrait%3),.054,hair)
   B(sign*.089,1.219,.207,.06,.013,.022,hair).rotation.z=sign*.11
 }
 D(.036,1.223,.172,.174,.055,.065,hair)
 B(0,1.072,.222,.064,.014,.017,0x873e37)
 C(0,1.286,0,.294,.054,.291,brim)
 if(portrait%3===1)D(0,1.566,0,.081,.076,.081,brim)
 gaze=group(0,1.17,0,0,root)
 for(const part of [...body.children])if(part.position.y>1.04){gaze.add(part);part.position.y-=1.17}
 bake(gaze)
}
if(seated){D(0,.52,0,.405,.276,.324,coat);body.position.y=.014}
bake(body)
if(gaze)body.add(gaze)
for(let s of [-1,1]){
let l=ctx.parent=group(s*.142,.494,0,0,body);C(0,-.163,0,.116,.32,.118,ink);if(look?.[2]){let hue=look[2]===1?0xba937b:0xf3e9de;C(0,-.31,0,.129,.285,.13,hue);C(0,-.204,0,.133,.068,.139,look[2]===1?0x764839:0xd6373a);B(0,-.42,.046,.242,.15,.343,hue)}else if(yardKid){
 const boot=ginger?0x663829:0x283752
 C(0,-.335,0,.121,.224,.123,boot)
 C(0,-.246,0,.126,.049,.131,ginger?0xd9bb8e:0x698396)
 B(0,-.414,.041,.224,.115,.332,boot)
 B(0,-.472,.042,.23,.038,.345,ink)
 for(let j=0;j<2;j++)B(0,-.32-j*.038,.122,.121,.015,.021,ginger?0xfed4a2:0x93a9bb)
}else{C(0,-.33,0,.12,.21,.122,0x43323b);C(0,-.27,0,.127,.06,.128,0x896a59);B(0,-.425,.043,.213,.133,.326,0x322835)}bake(l);legs.push(l);
if(seated)l.position.z=.28
let arm=ctx.parent=group(s*.276,.911,0,0,body);arm.rotation.z=s*.21;D(0,-.15,.018,.127,.225,.128,coat);C(0,-.32,.028,.107,.076,.108,coat);D(0,-.405,.047,.102,.121,.114,hat);bake(arm);arms.push(arm);if(seated)arm.rotation.x=-.72}
ctx.parent=ctx.scene;return {root,body,legs,arms,gaze}}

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
   D(0,1.302,0,.377,.212,.205,coat)
   C(0,.841,0,.344,.099,.235,ink)
   B(0,1.127,.209,.018,.495,.013,0x53414a)
   for(let s of [-1,1]){
     B(.158*s,1.006,.209,.172,.154,.016,coat)
     B(.158*s,1.08,.22,.174,.026,.012,seam)
     B(.19*s,1.403,.164,.327,.122,.1,variant?0x98704c:0x404762).rotation.z=s*.48
     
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
 const gaze=group(0,head,seated?.153:.013,0,root)
 ctx.parent=gaze
 {
   if(!standing){
     gaze.scale.x=variant?.959:1.035
     for(const s of [-1,1]){
       D(s*.215,-.004,.058,.045,variant?.098:.07,.084,seated?(variant?0x96857e:0xd2c7bb):(variant?0x734530:0x362932))
       if(seated)B(s*.151,-.014,.185,.045,.009,.017,0xb7715a).rotation.z=s*.24
     }
   }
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
     D(0,.16,.181,.242,.115,.081,0x534744)
     for(let s of [-1,1])D(.237*s,.019,0,.065,.164,.157,ink)
   }
 }
 bake(gaze)
 ctx.parent=body
 bake(body)
 body.add(gaze)
 for(let s of [-1,1]){
   const leg=ctx.parent=group(s*(seated?.153:.171),seated?.51:.83,standing?0:seated?.431:0,0,body)
   let len=seated?.51:.83
   C(0,-len*.46,0,.139,len*.92,.15,seated?0x514052:0x293345)
   C(0,-len+.209,0,.146,.272,.154,0x382e37)
   B(0,-len+.078,.062,.273,.156,.389,variant?0x493335:0x302734)
   if(!standing){
     B(0,-len+.023,.065,.279,.044,.398,ink)
     C(0,-len+.311,0,.15,.054,.163,seated?0x806261:variant?0x947650:0x485976)
   }
   bake(leg);legs.push(leg)
   const arm=ctx.parent=group((seated?.354:.382)*s,shoulder,0,0,body)
   arm.rotation.z=.14*s
   D(0,-.191,0,.153,.271,.159,coat)
   if(!seated){
     if(!variant)C(0,-.123,0,.148,.051,.152,0xa4b7bf)
     D(0,-.281,-.111,.108,.117,.057,variant?0x534735:0x203051)
   }
   C(0,-.388,.018,.125,.211,.133,coat)
   C(0,-.486,.018,.131,.084,.138,seated?fur:ink)
   D(0,-.568,.038,.118,.139,.127,seated?hat:0x513934)
   bake(arm);arms.push(arm)
 }
 ctx.parent=ctx.scene
 return {root,body,arms,legs,gaze}
}

function indoorAdult(x,z,a,role){
 const old=ctx.parent, winterMom=role==='winterMom',mom=winterMom||role==='mother',root=group(x,0,z,a,old),body=group(0,0,0,0,root),arms=[],legs=[]
 const shirt=winterMom?0x973951:mom?0x685255:0x547373, hem=mom?0x593b45:0x344653, hair=mom?0x513324:0x3c302b
 root.name=role;ctx.parent=body
 D(0,1.075,0,mom?.285:.344,.36,.191,shirt);C(0,1.386,0,.125,.09,.116,shirt);C(0,1.443,0,.087,.16,.084,skin)
 D(0,1.661,0,.216,.256,.207,skin);D(0,1.761,-.043,.221,.17,.199,hair)
 D(0,1.642,-.126,.208,mom?.237:.16,.142,hair)
 for(const s of [-1,1]){
  D(.084*s,1.686,.181,.027,.027,.015,ink);D(.199*s,1.64,.02,.035,.057,.044,skin)
  if(mom)D(.205*s,1.594,.052,.018,.020,.017,0xd9bb6a)
 }
 D(0,1.624,.195,.027,.036,.036,skin);B(0,1.543,.184,.071,.015,.018,mom?0xa05d5d:0x794c49)
 if(mom){
  D(0,1.793,-.198,.146,.126,.119,hair);D(-.105,1.803,.137,.112,.082,.076,hair).rotation.z=.32
  if(winterMom){
   C(0,.88,0,.319,.87,.248,shirt);C(0,.466,0,.33,.08,.255,0xffddba)
   C(0,1.382,0,.265,.153,.249,0x3ca59e);B(.118,1.18,.25,.13,.39,.055,0x3ca59e)
   D(0,1.91,-.04,.252,.205,.252,0xffdab1);C(0,1.826,0,.263,.093,.258,0xffeacc)
   D(0,2.108,-.049,.077,.079,.077,shirt)
   for(let j=0;j<4;j++)D(0,.622+j*.19,.249,.028,.028,.023,0xffda92)
  }else{
  C(0,.689,0,.28,.25,.199,hem);C(0,.487,0,.295,.21,.21,hem)
  B(0,.985,.184,.355,.36,.035,0xdacaac);B(0,.695,.19,.44,.285,.035,0xdacaac);B(.072,.712,.215,.156,.115,.014,0xb99b83)}
 }else{
  B(.068,1.846,.103,.258,.065,.146,hair).rotation.z=-.13;B(0,1.083,.193,.111,.54,.018,0xc7bba7)
  B(-.18,1.209,.17,.16,.14,.034,0x426364);B(0,.759,0,.58,.12,.34,hem)
 }
 bake(body)
 for(const s of [-1,1]){
  const l=ctx.parent=group(.127*s,.76,0,0,body)
  if(!mom)C(0,-.341,0,.126,.676,.122,hem)
  else C(0,-.515,0,.077,.38,.074,0x48444b)
  if(winterMom){C(0,-.553,0,.11,.319,.117,0x372336);D(0,-.666,.056,.115,.095,.17,0x372336)}
  B(0,-.71,.07,.185,.095,.28,mom?0x855954:0x292b36);bake(l);legs.push(l)
  const arm=ctx.parent=group((mom?.268:.331)*s,1.315,0,0,body);arm.rotation.z=s*.16
  D(-s*.031,-.092,0,.12,.155,.101,shirt);D(0,-.22,0,.097,.273,.101,shirt);C(0,-.413,0,.078,.065,.078,hem);D(0,-.496,.031,.074,.109,.061,winterMom?0x3ca59e:skin);bake(arm);arms.push(arm)
 }
 ctx.parent=old;return {root,body,arms,legs}
}
return {person,neighbours,indoorAdult};
}
