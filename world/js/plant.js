/* Packaging training room. Local z faces the visitor, the line runs along x. */
window.makePlant=function(){
 const T=THREE, set=new T.Group(), fixed=new T.Group(),cube=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,28);
 const paint=(color,metalness=.06,roughness=.43)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const lamp=color=>new T.MeshBasicMaterial({color});
 const snow=paint(0xf8fbfe),blue=paint(0x1d4a65),navy=paint(0x123043),steel=paint(0xa9c2d1,.35,.32),silver=paint(0xd7e4e9,.22),slate=paint(0x61879d,.27),aqua=paint(0x0c999b),red=paint(0xe12640),floor=paint(0xc6d8e0),paper=paint(0xfffefd),day=lamp(0xf4ffff),green=lamp(0x2af9ad),amber=lamp(0xffa31d),glass=new T.MeshBasicMaterial({color:0xacf0ff,transparent:true,opacity:.105,depthWrite:false});
 const mesh=(geo,mat,x,y,z,w,h,d,p=fixed)=>{let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true;m.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial;p.add(m);return m};
 const box=(...a)=>mesh(cube,...a);
 const cyl=(mat,x,y,z,r,h,axis='y',p=fixed)=>{const o=mesh(tube,mat,x,y,z,r,h,r,p);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o};
 function pipe(mat,r,...pts){
   let v=pts.map(a=>new T.Vector3(...a)),path=new T.CurvePath();
   let from=v[0];
   for(let j=1;j<v.length-1;j++){
    const a=v[j],b=a.clone().lerp(v[j-1],Math.min(.4,.17/a.distanceTo(v[j-1]))),c=a.clone().lerp(v[j+1],Math.min(.4,.17/a.distanceTo(v[j+1])));
    path.add(new T.LineCurve3(from,b));path.add(new T.QuadraticBezierCurve3(b,a,c));from=c;
   }
   path.add(new T.LineCurve3(from,v[v.length-1]));mesh(new T.TubeGeometry(path,48,r,12,false),mat,0,0,0,1,1,1);
 }
 // Clean-room envelope and overhead services.
 box(floor,0,-.057,1.4,12,.11,9.2);
 for (let x=-5;x<=5;x++) box(steel,x,0,1.4,.008,.002,9.2);
 for(let z=-3;z<6;z++)box(steel,0,0,z,12,.002,.008);
 for(const z of [.46,.53])box(aqua,0,.002,z,12,.003,.026);
 box(snow,0,4.62,1.4,12,.08,9.2);
 for(const x of [-6,6])box(silver,x,2.3,1.4,.05,4.6,9.2);
 box(silver,0,2.3,-3.2,12,4.6,.08);
 box(snow,0,3.91,-2.62,12,1.36,1.13);
 box(blue,0,3.24,-2.04,12,.075,.06);
 box(day,0,3.33,-2.04,12,.075,.065);
 for(const x of [-4,-2,0,2,4]){
   box(steel,x,3.95,-2.038,.015,1.1,.02);
   box(steel,x,4.47,1,.44,.12,6);box(day,x,4.39,1,.37,.05,5.96);
 }
 for(let j=0;j<3;j++){
  let y=3.59+j*.165;
  cyl(j===1?aqua:steel,0,y,-1.9,.052,11.9,'x');
  for(let x=-4;x<=4;x+=2)cyl(blue,x+.5,y,-1.9,.074,.071,'x');
 }
 // Manufacturing gallery behind glass.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=96;
 const g=shadowCanvas.getContext('2d'),fade=g.createRadialGradient(48,48,0,48,48,48);
 fade.addColorStop(0,'rgba(10,28,46,.53)');fade.addColorStop(.55,'rgba(16,43,58,.27)');fade.addColorStop(1,'rgba(17,40,55,0)');
 g.fillStyle=fade;g.fillRect(0,0,96,96);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
 const ground=new T.PlaneGeometry(1,1);
 for(let j=-4;j<=4;j++)mesh(ground,shadow,j*.92,.005,-.67,1.88,1.29,1).rotation.x=-Math.PI/2;
 for(const i of [0,1]){
  const h=3.054-i*.134;
  cyl(i?steel:aqua,0,h,-2.248,.046,11.98,'x');
  for(let x=-4.35;x<=4.8;x+=1.07)cyl(slate,x,h,-2.248,.061,.048,'x');
 }
 for(let x of [-2.17,1.305,3.22]){
  pipe(silver,.038,[x,.80,-2.2],[x,2.73,-2.2],[x+.14,2.73,-2.2],[x+.14,3.24,-2.2]);
  cyl(blue,x,1.985,-2.197,.064,.144);
  cyl(red,x,1.985,-2.142,.082,.032,'z');
 }
 const dome=new T.SphereGeometry(1,32,16);
 for(let x of [-3.62,-2.51,1.64,2.76,3.9]){
  cyl(steel,x,1.52,-2.68,.41,1.59);
  for(let y of [.73,2.31]){
   mesh(dome,silver,x,y,-2.68,.41,.235,.41);cyl(slate,x,y,-2.68,.425,.042);
  }
  for(let y of [1.93,2])cyl(aqua,x,y,-2.68,.412,.027);
  cyl(blue,x,1.58,-2.276,.135,.048,'z');cyl(snow,x,1.58,-2.244,.1,.028,'z');
  box(navy,x,1.60,-2.22,.018,.102,.012).rotation.z=-.72;
  cyl(slate,x,2.56,-2.68,.109,.13);
  pipe(steel,.049,[x,2.57,-2.68],[x,2.94,-2.68],[x+.32,2.94,-2.68],[x+.32,3.35,-2.68]);
  pipe(silver,.045,[x-.23,2.49,-2.65],[x-.23,2.76,-2.65],[x-.23,2.76,-3.18]);
 }
 for(let x of [-1.29,-.05,.71]){
  box(slate,x,1.75,-2.74,.72,2.24,.6);
  for(let i=0;i<4;i++)box(blue,x,2.678+i*.035,-2.43,.57,.014,.056);
  for(let y of [.95,1.42,1.89,2.36]){
   box(silver,x,y,-2.415,.673,.46,.046);
   box(blue,x,y+.06,-2.375,.167,.027,.04);
   box(aqua,x-.213,y+.13,-2.387,.161,.052,.006);
   cyl(slate,x+.252,y+.127,-2.378,.026,.028,'z');
  }
 }
 box(snow,0,.44,-2.09,12,.88,.14);
 for(const y of [.87,3.16])box(slate,0,y,-2.09,12,.07,.16);
 for(let x of [-5,-3,-1.82,.97,3.26,5]){
  box(snow,x,2,-2.09,.12,2.3,.13);box(steel,x,2,-2,.038,2.3,.05);
 }
 box(glass,0,2,-2.08,12,2.24,.02);
 // Extruded conveyor chassis and removable service doors.
 const z=-.67;
 box(navy,0,.452,z,7.8,.64,.539);
 box(steel,0,.769,z,7.85,.135,.67);
 box(blue,0,.878,z,7.9,.098,.57);
 for(let side of [-1,1]){
   box(silver,0,.886,z+side*.30,7.93,.085,.058);
   box(aqua,0,.775,z+side*.338,7.85,.027,.011);
 }
 for(let x=-3.36;x<=3.37;x+=.96){
  box(snow,x,.426,z+.288,.948,.553,.078);
  box(slate,x,.597,z+.332,.244,.03,.03);
  cyl(steel,x-.36,.098,z+.22,.046,.193);cyl(navy,x-.36,.022,z+.22,.072,.044);
  for(let j=0;j<5;j++)box(steel,x+.27,.244+j*.032,z+.329,.244,.012,.01);
  cyl(slate,x+.35,.592,z+.338,.042,.032,'z');
 }
 // Optical inspection bridge and signal tower.
 const gx=-.49;
 box(steel,gx,1.275,z-.32,.214,.83,.112);
 box(blue,gx,1.652,z,.48,.228,.91);
 box(snow,gx,1.685,z,.516,.153,.93);
 box(aqua,gx,1.612,z+.473,.512,.038,.02);
 box(navy,gx,1.518,z,.274,.096,.54);
 for(let d of [-.2,.2])box(day,gx,1.46,z+d,.22,.036,.049);
 for(let x of [gx-.183,gx+.183])cyl(slate,x,1.693,z+.476,.021,.017,'z');
 cyl(steel,gx,1.883,z-.15,.023,.29);
 for(let y of [2.028,2.159,2.29])cyl(navy,gx,y,z-.15,.074,.03);
 const greenBulb=cyl(green,gx,2.092,z-.15,.071,.108,'y',set);
 const amberBulb=cyl(amber,gx,2.224,z-.15,.071,.108,'y',set);
 const scan=box(green,gx,1.679,z+.48,.226,.032,.015,set);
 // Tilting station with a graphical status display.
 const panel=new T.Group();set.add(panel);panel.position.set(.605,1.475,-.217);panel.rotation.x=-.16;panel.rotation.y=-.14;
 cyl(steel,.608,1.077,-.263,.046,.55);
 box(blue,.608,.907,-.263,.19,.124,.192);
 box(silver,0,0,0,.766,.555,.132,panel);box(navy,0,.018,.069,.715,.456,.024,panel);
 cyl(red,.272,-.198,.097,.041,.054,'z',panel);
 for(let n=0;n<3;n++)cyl(steel,-.281+.075*n,-.199,.089,.019,.026,'z',panel);
 function display(stop){
  const c=document.createElement('canvas');c.width=400;c.height=206;let ctx=c.getContext('2d'),accent=stop?'#ffb739':'#36ebbf';
  ctx.fillStyle='#102c40';ctx.fillRect(0,0,400,206);
  ctx.fillStyle=accent;ctx.fillRect(0,0,400,8);
  ctx.lineWidth=10;ctx.lineCap='round';ctx.strokeStyle=accent;ctx.beginPath();ctx.arc(93,109,60,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();if(stop){ctx.moveTo(93,80);ctx.lineTo(93,112);ctx.moveTo(93,135);ctx.lineTo(93,136)}else{ctx.moveTo(63,111);ctx.lineTo(84,132);ctx.lineTo(125,86)}ctx.stroke();
  for(let n=0;n<4;n++){ctx.fillStyle='#20485e';ctx.fillRect(193,49+n*31,178,13);ctx.fillStyle=stop&&n===1?accent:'#87c7dc';ctx.fillRect(193,49+n*31,[132,159,104,77][n],13)}
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:tx,toneMapped:false});
 }
 const ready=display(false),hold=display(true),screen=box(ready,0,.048,.082,.662,.337,.004,panel);
 // Cartons have a white sleeve, a coloured fold and a small matrix seal.
 let packs=[];
 for(let i=-5;i<=5;i++){
  let p=new T.Group();set.add(p);packs.push(p);
  p.position.set(i*.785,.928,z);
  box(paper,0,.126,0,.36,.252,.214,p);
  box(aqua,-.133,.126,0,.057,.255,.219,p);
  box(blue,.014,.178,.108,.154,.026,.004,p);
  box(slate,-.016,.136,.108,.098,.012,.004,p);
  box(red,.111,.051,.108,.068,.025,.004,p);
  box(silver,.13,.18,.108,.042,.042,.004,p);
 }
 const alert=new T.Group();set.add(alert);
 alert.position.set(gx,1.087,z+.132);
 for(let s of [-1,1])for(let d of [-1,1]){
  box(amber,s*.225,d*.134,0,.027,.091,.017,alert);
  box(amber,s*.189,d*.179,0,.091,.027,.017,alert);
 }
 // Batch static parts by material and shape.
 const batches=new Map();
 for(const m of fixed.children){
  let key=m.geometry.id+'/'+m.material.id;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(m);
 }
 for(let group of batches.values()){
  let m=group[0];if(group.length===1){set.add(m);continue}
  const b=new T.InstancedMesh(m.geometry,m.material,group.length);
  b.castShadow=m.castShadow;b.receiveShadow=true;
  group.forEach((o,i)=>{o.updateMatrix();b.setMatrixAt(i,o.matrix)});
  set.add(b);
 }
 set.act=function(t,mode){
  const stopped=mode===1;
  greenBulb.material=stopped?blue:green;amberBulb.material=stopped?amber:blue;
  scan.material=stopped?amber:green;screen.material=stopped?hold:ready;
  alert.visible=stopped;alert.scale.setScalar(1+.036*Math.sin(t*4));
  packs.forEach((p,i)=>{p.position.x=gx+(i-5)*.785+(stopped?0:(t*.36)%.785)});
 };
 set.act(0,0);return set;
};
