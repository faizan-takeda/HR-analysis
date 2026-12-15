// Three distinct settings for staffing, leadership, delivery and recognition.
window.makeSpace=function(name){
 const T=THREE, set=new T.Group(),mats=new Map(), pi=Math.PI;
 const mat=(c,metalness=0)=>{if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.64,metalness}));return mats.get(c)};
 const flat=c=>new T.MeshBasicMaterial({color:c});
 const put=(parent,g,m,x,y,z)=>{let a=new T.Mesh(g,mat(m));a.position.set(x,y,z);parent.add(a);a.receiveShadow=true;return a};
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9);
 function box(m,x,y,z,w,h,d,p=set){let a=put(p,cube,m,x,y,z);a.scale.set(w,h,d);return a}
 function orb(m,x,y,z,w,h,d,p=set){let a=put(p,ball,m,x,y,z);a.scale.set(w,h,d);return a}
 function cylinder(m,x,y,z,r,h,p=set,b=r){return put(p,new T.CylinderGeometry(r,b,h,40),m,x,y,z)}
 function ring(m,x,y,z,r,w,p=set){const a=put(p,new T.TorusGeometry(r,w,8,64),m,x,y,z);a.rotation.x=-pi/2;return a}
 let seed=4621;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const ice=0xd9e6df,wood=0xb87b4a,stone=0xece7db,ink=0x172932,teal=0x147568,red=0xb20b30,white=0xfffdf9;
 const yard=name==='credit',digital=name==='digital',interview=name==='hiring';
 const floor=yard?0xdacdb5:interview?0xc9986f:digital?0xb9c9d0:0xf0eee6;
 box(floor,0,-.075,0,19,.15,15);
 for(let i=-12;i<=12;i++)box(yard?0xb7a998:interview?0xb08060:0xa4b0b1,i*(interview?.43:1.25),.001,0,.006,.002,12);
 if(!interview)for(let i=-5;i<=5;i++)box(0xb1b2a9,0,.002,i*1.15,17,.002,.008);
 // Distant garden, trees and the adjacent building.
 box(flat(0xd6eafd),0,3,-10,40,18,.2);
 for(let x=-12;x<=12;x+=4){
  const h=3+rnd()*2;
  box(0xa7bfc2,x,h/2-1,-8,3.95,h,.2);
  for(let k=0;k<=4;k++){box(0xeeefe7,x,.7*k,-7.8,4,.095,.32);box(0xdde7e8,x+k*.8-2,1.45,-7.838,.042,3,.2)}
 }
 function tree(x,z,y,flower){
  const a=cylinder(0x69503d,x,y/2,z,.075,y,set,.115);
  for(let k=0;k<5;k++){
   let b=cylinder(0x644f39,x+(k-2)*.16,y-.52,z,.03,1.3);b.rotation.z=(2-k)*.39
  }
  const colors=flower?[0xe8859f,0xffb8be,0xffc9c7,0xe89caa,0xffddd8]:[0x438468,0x719a5e,0x94ad62,0x689753];
  for(let j=0;j<38;j++){
   let th=rnd()*6.28,r=Math.sqrt(rnd())*1.62;
   let a=orb(colors[j%colors.length],x+r*Math.cos(th),y+.61-r*.42+rnd()*.62,z+r*Math.sin(th),.32+rnd()*.46,.2+rnd()*.32,.49);a.rotation.z=rnd()-.5
  }
 }
 if(!digital){
  box(0x76934c,0,.11,-5,22,.4,4);
  for(let i=-2;i<=2;i++)tree(i*2.84,-5.3,1.7+rnd()*.8,i===1||i===-1);
  for(let x=-8;x<8;x+=.22)orb([0x367052,0x859859,0x5d8e52][Math.round(rnd()*2)],x,.42+rnd()*.3,-4,.3,.22+rnd()*.21,.4);
 }
 const pots=[];
 function potted(x,z,y=0){
  cylinder(0xf4f1e9,x,y+.26,z,.29,.52,set,.205);cylinder(0x423825,x,y+.525,z,.265,.02);
  for(let i=0;i<17;i++){
   let th=i*2.4,s=.5+rnd()*.57,l=orb(i%2?0x348568:0x46775c,x+Math.sin(th)*.18,y+.44+s*.42,z+Math.cos(th)*.19,.086,s*.5,.055);
   l.rotation.z=-Math.sin(th)*.56;l.rotation.x=Math.cos(th)*.52;
  }
 }
 if(!yard&&!digital){
  for(let i=-5;i<=5;i++){
   box(0x47616b,i*1.34+.48,2,-3.2,.044,4.8,.09)
  }
  box(0x4a635d,0,2.56,-3.2,14,.06,.09);box(stone,0,.2,-3.2,14,.4,.14);
  for(let i=0;i<17;i++)box(wood,-4+i*.105,1.8,-2.92,.068,4.5,.22);
  box(0xdfd9cc,0,4,-.45,20,.5,9);
  potted(-2.15,-1.18);potted(2.33,-1.88);
 }
 function seat(x,z){
  box(0x366669,x,.41,z,.56,.13,.51);box(0x366669,x,.75,z-.25,.57,.62,.085);
  for(let i of [-1,1])for(let k of [-1,1])box(ink,x+i*.21,.21,z+k*.19,.025,.42,.025)
 }
 let screen,ctx,tex,last=-1;
 function display(x,y,z,w,h){
  const c=document.createElement('canvas');c.width=900;c.height=500;ctx=c.getContext('2d');tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  box(ink,x,y,z,w+.08,h+.08,.1);screen=put(set,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z+.055);
 }
 function diagram(n){
  if(!ctx||n===last)return;last=n;
  const c=ctx;c.fillStyle=digital?'#102c40':'#fbfaf7';c.fillRect(0,0,900,500);
  c.lineWidth=10;c.lineJoin=c.lineCap='round';
  const txt=(s,x,y,size,col)=>{c.font='bold '+size+'px Arial';c.fillStyle=col;c.textAlign='center';c.fillText(s,x,y)};
  const line=(color,coords)=>{c.strokeStyle=color;c.beginPath();coords.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.stroke()};
  if(digital){
   txt(['Weekly status','User test','Team takes over'][n],450,107,54,'#ffffff');
   for(let x=0;x<3;x++){
    const px=x*252+198,py=265,color=n===1&&x===2?'#ffaf54':x===2&&n===0?'#6fbadb':'#50dec6';
    if(x<2)line('#457586',[[px+72,py],[px+180,py]]);
    c.strokeStyle=color;c.beginPath();c.arc(px,py,64,0,pi*2);c.stroke();
    if(n===1&&x===2){line(color,[[px-20,245],[px+20,285]]);line(color,[[px-20,285],[px+20,245]])}
    else if(n===0&&x===2){for(let i=-1;i<2;i++){c.fillStyle=color;c.beginPath();c.arc(px+i*24,py,6,0,pi*2);c.fill()}}
    else line(color,[[px-26,py],[px-7,py+17],[px+28,py-24]]);
    txt(['Build','Review','Run'][x],px,404,33,'#b1dfeb');
   }
  }else {
   txt(['The brief','A new risk','The response'][n],450,103,60,'#1e3948');
   for(let i=0;i<3;i++){
    c.fillStyle=(n===1&&i===1)?'#d14048':'#287e7e';c.beginPath();c.arc(174,190+i*92,19,0,2*pi);c.fill();
    line(i===1&&n===1?'#e59588':'#9eb3b9',[[229,190+92*i],[730-i*62,190+92*i]]);
   }
  }
  tex.needsUpdate=true
 }
 const halos=[];
 if(interview){
  display(-.12,1.59,-2.88,2.45,1.36);
  for(let side of [-1,1])seat(side*1.35,-1.5);
  const tbl=cylinder(0xcc945f,0,.78,0,.69,.076);tbl.castShadow=true;
  cylinder(ink,0,.39,0,.11,.77);cylinder(ink,0,.03,0,.39,.06);
  for(const s of [-1,1]){box(0xf8f9ed,.33*s,.828,.01,.22,.022,.306).rotation.y=-s*.21;cylinder(0xf6f4ec,.33*s,.89,-.29,.059,.136);cylinder(0x6b4632,.33*s,.959,-.29,.048,.005)}
 }else if(digital){
  box(0x284356,0,1.8,-3,20,6,.2);
  for(let k of [-1,1])for(let i=0;i<18;i++){box(0x527381,k*(2.08+i*.115),1.8,-2.78,.046,5,.1)}
  box(flat(0xacebf2),0,3,-2.59,14,.025,.03);
  display(0,1.81,-1.9,3.04,1.68);
  box(0x436379,0,.42,-1.93,3,.8,.36);box(0x91b1b9,0,.84,-1.89,3.15,.06,.47);
  for(let s of [-1,1]){potted(s*2.15,-1.38);box(0x263843,s*3.27,.7,-1.4,1.18,.085,1.32)}
 }else{
  if(yard){
   tree(-3.45,-1,2.3,true);tree(3.65,-1.84,2.38,true);
   for(let s of [-1,1]){
    box(0xe2dccc,s*3.12,.18,-.28,1.24,.34,2.02);box(0x60804f,s*3.12,.37,-.28,1.18,.06,1.98);
    const bench=box(wood,s*1.4,.48,-1.97,2.5,.13,.48);bench.castShadow=true;
    for(let k of [-1,1])box(ink,s*1.4+k*.9,.22,-1.97,.095,.45,.38);
   }
   for(let i=0;i<75;i++){let p=orb(0xf6a5ae,(rnd()-.5)*7,.012,rnd()*5-2.5,.034,.007,.014);p.rotation.y=6*rnd()}
  }else{
   for(let i of [-1,0,1]){let x=i*1.5;box(stone,x,.38,-2.44,1.36,.76,.66);box(wood,x,.79,-2.44,1.42,.06,.7);for(let k=0;k<6;k++)box([ink,0xb45052,0x4f7973,0xa6b4aa][k%4],x-.4+.075*k,.993,-2.44,.064,.35,.26)}
  }
  for(let x of [-1.22,0,1.22]){const b=ring(flat(0xb2bfbf),x,.029,x===0?.27:-.06,.462,.018);halos.push(b)}
 }
 set.act=(t,n)=>{diagram(n);halos.forEach((h,i)=>{h.material.color.setHex(n===i?0xe00034:0x9bb9b2);h.scale.setScalar(n===i?1.02+.036*Math.sin(t*3):1)})};
 return set
};
