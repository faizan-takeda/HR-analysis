/* Original articulated workplace figurines. All lengths are in metres.
   The actor's root transform belongs to the caller. */
(function(T){
'use strict';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const fabrics=new Map(), forms=new Map();
function mat(c,roughness=.67,metalness=0) {
  const key=[c,roughness,metalness].join('|');
  if(!fabrics.has(key))fabrics.set(key,new T.MeshStandardMaterial({color:c,metalness,roughness}));
  return fabrics.get(key);
}
function geo(k,build){if(!forms.has(k))forms.set(k,build());return forms.get(k);}
function put(p,o,x=0,y=0,z=0){
  o.position.set(x,y,z);p.add(o);return o;
}
const group=(p,...a)=>put(p,new T.Group(),...a);
function mesh(p,g,m,x,y,z){
 const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;return put(p,o,x,y,z);
}
function oval(p,m,x,y,z,w,h,d,rz=0,ry=0,rx=0){
 const o=mesh(p,geo('oval',()=>new T.SphereGeometry(1,20,15)),m,x,y,z);
 o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);return o;
}
function plate(p,m,x,y,z,w,h,d,r=.008){
 const key=['plate',w,h,d,r].join('|');
 const g=geo(key,()=>{
 const a=w/2-r,b=h/2-r,s=new T.Shape();s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.quadraticCurveTo(a+r,-b-r,a+r,-b);s.lineTo(a+r,b);s.quadraticCurveTo(a+r,b+r,a,b+r);s.lineTo(-a,b+r);s.quadraticCurveTo(-a-r,b+r,-a-r,b);s.lineTo(-a-r,-b);s.quadraticCurveTo(-a-r,-b-r,-a,-b-r);
 const ge=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:3});ge.translate(0,0,-d/2);return ge;
 });
 return mesh(p,g,m,x,y,z);
}
function form(p,m,x,y,z,profile,depth=1){
 const g=geo('form'+profile.join('/'),()=>new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24));
 const o=mesh(p,g,m,x,y,z);o.scale.z=depth;return o;
}
function thread(p,m,r,pts){
 const g=geo('cord'+r+'_'+pts.join('/'),()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(9,pts.length*3),r,6,false));
 return mesh(p,g,m,0,0,0);
}
function patch(p,m,pts){
 const g=geo('panel'+pts.join('/'),()=>{
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
   const idx=[];for(let j=1;j<pts.length-1;j++)idx.push(0,j,j+1);
   if(pts[0][0]<0)idx.reverse();geo.setIndex(idx);geo.computeVertexNormals();if(geo.attributes.normal.getZ(0)<0){geo.setIndex(idx.reverse());geo.computeVertexNormals()}return geo;
 });return mesh(p,g,m,0,0,0);
}
const looks=[
 // skin, hair, jacket, trousers, inner layer
 [0xeaad82,0x271a20,0xf9f9f5,0x293345,0xc01b37],
 [0xd38a59,0x2c2222,0x4678ad,0x293149,0xdde8ee],
 [0x884c36,0x241a23,0x027776,0x263046,0xf4e3cb],
 [0xe6ab7d,0x535460,0xf8f9f8,0x39425a,0x537795],
 [0xe7ae86,0x613d32,0x5588b1,0x42668a,0xd3e3ef],
 [0xae6540,0x221c23,0x254467,0x233c5b,0x87b4d0],
 [0xe2a67f,0x69402d,0xb8253a,0x39324a,0xf9e7d8],
 [0xbf7851,0x221a1c,0x38455b,0x263445,0x6cb3a8]
];
window.makeActor=function(i=0){
 i=Math.max(0,Math.min(7,i|0));
 const root=new T.Group();root.name='Colleague '+i;
 const [sk,hc,jc,pc,ic]=looks[i];
 const woman=[0,2,4,6].includes(i),lab=i===0||i===3,plant=i===4||i===5,blazer=[0,2,3,6].includes(i),glasses=i===3||i===7;
 const skin=mat(sk,.74),hair=mat(hc,.54),tint=mat(new T.Color(hc).multiplyScalar(1.5).getHex(),.57),
 top=mat(jc,.77),pants=mat(pc,.83),inner=mat(ic),dark=mat(0x172133),gold=mat(0xe6b25f,.29,.35),white=mat(0xfff9ec),eye=mat(0x291d25,.31),lip=mat(i===2?0x602638:woman?0x9e3e47:0x78382e);
 const base=group(root), chest=group(base,0,.845,0),head=group(chest,0,.688,0),waist=woman?.16:.18,half=woman?.202:.23;
 const legs=[],arms=[],eyes=[],brows=[],points=[],hands=[];
 // Shaped clothing and neckline.
 form(chest,top,0,0,0,[[0,lab?-.183:-.068],[lab?.25:.221,lab?-.183:-.068],[lab?.25:.221,lab?-.17:-.053],[.211,-.008],[.192,.036],[waist,.107],[half-.018,.255],[half+.001,.354],[half,.394],[half-.016,.429],[.133,.464],[.081,.478],[0,.476]],woman?.7:.646);
 oval(chest,skin,0,.492,0,.08,.121,.078);
 const lapel=mat(lab?0xd2dee4:i===2?0x11565e:0x92192b);
 if(blazer){
   patch(chest,inner,[[-.083,.471,.108],[.083,.471,.108],[.078,.408,.157],[-.078,.408,.157]]);
   patch(chest,inner,[[-.078,.408,.157],[.078,.408,.157],[.051,.301,.156],[-.051,.301,.156]]);
   patch(chest,inner,[[-.051,.301,.156],[.051,.301,.156],[0,.183,.14]]);
   for(const s of [-1,1]){
     patch(chest,lapel,[[s*.082,.486,.083],[s*.142,.412,.121],[s*.106,.38,.147],[s*.052,.38,.166]]);
     patch(chest,lapel,[[s*.052,.38,.166],[s*.105,.39,.146],[s*.135,.356,.127],[s*.003,.149,.147]]);
     if(lab)thread(chest,mat(0xc2cfd7),.004,[[s*.165,.018,.094],[s*.117,.012,.129],[s*.073,.008,.146]]);
   }
   for(let j=0;j<2;j++) oval(chest,lab?mat(0xb7c8d7):gold,.008,.119-j*.084,.129,.012,.012,.007);
 }else {
   const line=plant?inner:mat(0x283e5a);
   thread(chest,line,.006,[[0,-.04,.155],[0,.105,.129],[0,.22,.143],[0,.37,.156],[0,.464,.109]]);
   for(const s of [-1,1]){
     patch(chest,plant?mat(i===4?0x376b97:0x173556):inner,[[s*.075,.487,.113],[s*.141,.437,.131],[s*.064,.365,.175],[s*.008,.433,.157]]);
   }
 }
 // Photo badge on a short clip.
 const badge=group(chest,.106,.264,.127);badge.rotation.y=.30;
 plate(badge,white,0,0,0,.081,.091,.009);
 plate(badge,lab?mat(0xc9213f):mat(0x2f658c),0,.031,.007,.081,.021,.004,.003);
 plate(badge,dark,-.017,-.008,.007,.023,.033,.005,.004);
 plate(badge,mat(0x6590a0),.013,-.004,.007,.026,.006,.004,.002);
 // The jaw is narrower than the temples. The hair is formed separately.
 form(head,skin,0,0,0,[[0,-.198],[.065,-.192],[.112,-.168],[.151,-.126],[.174,-.082],[.186,-.018],[.187,.043],[.174,.106],[.145,.155],[.094,.192],[.03,.209],[0,.21]],.952);
 if(!plant)oval(head,hair,0,.059,-.046,.202,.185,.18);
 if(!plant&&i!==2)oval(head,hair,0,.153,.014,.19,.092,.165,0,0,-.12);
 const fringe=group(head);
 if(i===2) {
   oval(head,hair,-.018,.153,-.143,.157,.117,.13);oval(head,hair,0,.137,.003,.182,.09,.16);
   for(let j=-4;j<=4;j++){
     const q=j/4, x=q*.17;
     thread(head,j%2?tint:hair,.026,[[x,.089-.045*q*q,.134-.079*q*q],[x*.93,.195-.07*q*q,.117-.037*q*q],[x*.79,.242-.052*q*q,.008],[x*.69,.204-.064*q*q,-.145],[x*.63,.089-.08*q*q,-.194],[x*.74,-.159-.083*Math.cos(j),-.17]]);
   }
   for(const s of [-1,1])for(let j=0;j<3;j++){
     const x=s*(.167+j*.012);
     thread(head,j%2?hair:tint,.021,[[x,.07,.058],[x*1.02,-.052,.037-.043*j],[x*1.03,-.172,.009-.044*j],[x*.88,-.287+j*.022,.027-.056*j]]);
     oval(head,gold,x*.89,-.264+j*.022,.024-.056*j,.021,.012,.021);
   }
 }else if(plant){
   oval(head,top,0,.083,-.026,.22,.177,.212,0,0,-.12);
   oval(head,inner,0,.085,.012,.22,.052,.21,0,0,-.12);
   oval(head,top,0,.14,.013,.223,.111,.211,0,0,-.12);
   if(woman)oval(head,top,0,-.04,-.147,.153,.126,.11);
 }else if(woman){
   const long=i===0;
   oval(head,hair,0,-.054,-.105,.204,long?.211:.171,.135);
   for(const s of [-1,1]) {
     oval(head,hair,s*.174,-.036,-.026,.055,long?.221:.185,.138,s*.055);
     oval(head,tint,s*.178,.012,.036,.041,.153,.079,s*.094);
   }
   oval(fringe,hair,-.068,.14,.118,.141,.074,.072,.43);
   oval(fringe,hair,.129,.128,.093,.095,.077,.077,-.71);
   oval(fringe,tint,-.068,.16,.145,.118,.032,.046,.42);
   if(i===6)oval(head,hair,0,.057,-.21,.123,.116,.109);
 }else{
   for(const s of [-1,1])oval(head,i===3?mat(0x858795):hair,s*.164,.059,.005,.038,.107,.12);
   oval(head,hair,-.044,.164,.103,.152,.073,.091,.26);
   oval(head,tint,.052,.164,.098,.135,.067,.082,-.23);
   if(i!==3)for(let j=0;j<4;j++)oval(head,j%2?hair:tint,-.122+.071*j,.166+.019*Math.sin(j),.104,.074,.076,.078,.29);
 }
 for(const s of [-1,1]){
   oval(head,skin,s*.178,-.035,-.004,.036,.05,.036);
   if(woman&&!plant)oval(head,gold,s*.186,-.076,.033,.014,.017,.013);
   const eg=group(head,s*.072,-.026,.159);eg.rotation.y=s*.37;eyes.push(eg);
   oval(eg,white,0,0,0,.038,.031,.012);
   oval(eg,eye,-s*.004,0,.008,.024,.028,.011);
   oval(eg,white,-.010,.010,.019,.0061,.0061,.003);
   brows.push(thread(head,hair,woman?.008:.011,[[s*.036,.033,.176],[s*.071,.044,.168],[s*.107,.03,.145]]));
   if(glasses){
     const lens=mesh(head,geo('lens',()=>new T.TorusGeometry(.057,.0065,7,32)),dark,s*.077,-.023,.192);
     lens.scale.y=.84;lens.rotation.y=.19*s;
     thread(head,dark,.005,[[s*.133,-.017,.183],[s*.186,-.002,.111],[s*.19,-.003,-.017]]);
   }
 }
 if(glasses)thread(head,dark,.0055,[[-.019,-.019,.203],[0,-.011,.208],[.019,-.019,.203]]);
 oval(head,skin,0,-.066,.165,.027,.028,.031);
 const mouth=thread(head,lip,.006,[[-.053,-.105,.147],[-.03,-.118,.15],[0,-.123,.15],[.031,-.117,.15],[.052,-.103,.147]]);
 for(const s of [-1,1]){
   const hip=group(base,s*.089,.836,0),knee=group(hip,0,-.378,0),ankle=group(knee,0,-.36,0);
   form(hip,pants,0,0,0,[[0,-.423],[.068,-.413],[.077,-.366],[.084,-.141],[.089,-.051],[.077,.011],[0,.056]],1.07);
   form(knee,pants,0,0,0,[[0,-.377],[.072,-.372],[.067,-.245],[.079,-.063],[.077,.009],[.055,.047],[0,.059]],1.05);
   const shoe=plant?white:dark;
   oval(ankle,shoe,0,-.034,.04,.082,.058,.139);
   oval(ankle,plant?mat(0xa6bdce):mat(0x131e2f),0,-.078,.046,.083,.02,.14);
   legs.push({hip,knee,ankle,s});
   const arm=group(chest,s*half,.377,0),elbow=group(arm,0,-.237,0),hand=group(elbow,0,-.225,0);
   form(arm,top,0,0,0,[[0,-.279],[.051,-.267],[.065,-.222],[.078,-.063],[.074,.007],[.057,.043],[.028,.059],[0,.063]],1.05);
   form(elbow,top,0,0,0,[[0,-.232],[.053,-.229],[.066,-.102],[.064,.005],[.043,.041],[0,.052]],1.02);
   form(elbow,lab?mat(0xe3e9ee):top,0,0,0,[[0,-.229],[.055,-.229],[.055,-.192],[0,-.191]],1.03);
   oval(hand,skin,0,-.048,.004,.044,.071,.051);
   oval(hand,skin,-s*.026,-.04,.038,.022,.041,.022,.37*s);
   const finger=oval(hand,skin,0,-.118,.019,.016,.069,.017);
   finger.visible=false;points.push(finger);
   arms.push({arm,elbow,hand,s});hands.push(hand);
 }
 const pad=group(chest,0,.108,.311);
 pad.rotation.x=-.49;
 plate(pad,dark,0,0,0,.363,.241,.021,.022);
 plate(pad,mat(0x5c6b81),0,0,.013,.337,.219,.008,.016);
 oval(pad,mat(0xc5daeb),0,0,.019,.025,.025,.004);
 oval(pad,dark,-.143,.084,.019,.011,.011,.004);
 const phase=i*1.786;
 root.act=function(t,action='idle'){
   const walk=action==='walk',check=action==='check',point=action==='point',teach=action==='teach',speak=action==='explain'||teach||point,listen=action==='listen';
   const a=t*7.5+phase,beat=Math.sin(t*2.72+phase),breath=Math.sin(t*1.96+phase),sway=Math.sin(t*.82+phase);
   const blink=(t+phase*.74)%4.69;
   eyes.forEach(e=>e.scale.y=Math.min(1,.075+Math.abs(blink-.13)*15));
   brows.forEach((b,k)=>b.position.y=speak?.005+beat*.004:listen&&k===0?.006:0);
   mouth.scale.y=1+(speak?.016*Math.sin(t*12):0);
   head.rotation.set(check?.381:listen?.078+.056*Math.sin(t*3.5):speak?beat*.046:breath*.028,
                     point?.39:sway*(check?.034:.135),listen?-.089:breath*.028);
   chest.rotation.set(walk?-.06:check?.05:0,walk?Math.sin(a)*.08:sway*.052,breath*.012);
   chest.position.y=.845+(walk?0:breath*.005);
   base.position.y=walk?-.064*Math.sin(a)**2:0;
   legs.forEach(({hip,knee,ankle,s})=>{
     const step=Math.sin(a)*s;
     hip.rotation.x=walk?step*.42:-.023;
     knee.rotation.x=walk?Math.max(0,-s*Math.cos(a))*.57:.043;
     ankle.rotation.x=-hip.rotation.x-knee.rotation.x;
     hip.rotation.z=s*.032;
   });
   arms.forEach(({arm,elbow,hand,s},index)=>{
     let upper=-.071,lower=-.22+breath*.036,spread=.129,twist=0;
     if(walk){upper=-Math.sin(a)*s*.42;lower=-.29+Math.sin(a)*s*.112;spread=.079;}
     else if(check){upper=-.07;lower=-1.49;spread=.052;twist=-s*.18;}
     else if(point&&s>0){upper=-1.16+beat*.04;lower=-.34;spread=.14;twist=.74;}
     else if(speak&&(s>0||teach)){upper=-.21+.09*beat*s;lower=-1.31-.31*beat*s;spread=.24+.092*sway*s;twist=s*(.18+breath*.11);}
     else if(listen&&s<0){upper=-.18;lower=-.48;spread=.11;}
     arm.rotation.order='YZX';arm.rotation.set(upper,twist,spread*s);
     elbow.rotation.x=lower;
     hand.rotation.z=speak&&s>0?.082*beat:0;
     points[index].visible=point&&s>0;
   });
   pad.visible=check;
 };
 root.act(0,'idle');return root;
};
})(window.THREE);
