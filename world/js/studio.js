(()=>{
const T=THREE,b=document.body,cv=document.querySelector('canvas'),figure=document.querySelector('figure'),im=figure.firstElementChild,params=new URLSearchParams(location.search),force=params.has('live');
let live=false,model,renderer,scene='',mode=0,paused=false,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,dirty=true,raf=0,active=true,clock=0,cut=0,angle=0,tilt=0,zoom=1,drag,last=0;
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),pool=new Map(),v=(x,y,z)=>new T.Vector3(x,y,z);
const cast={lab:[0,3],plant:[4,5],hiring:[2,1],digital:[7,6],staff:[1,2,6],credit:[0,7,2]};
const moves={
 lab:[['explain','listen'],['listen','check'],['check','teach']],
 plant:[['teach','listen'],['listen','check'],['listen','explain']],
 hiring:[['explain','listen'],['listen','check'],['listen','explain']],
 digital:[['explain','listen'],['listen','check'],['check','explain']]
};
function tell(o){if(parent!==window)parent.postMessage(o,'*')}
function shot(){
 const file='assets/'+scene+mode+'.webp';im.style.backgroundImage='url('+file+')';
 im.style.setProperty('--size',Math.max(1,zoom+(Math.abs(angle)+Math.abs(tilt))*.4));
 im.style.setProperty('--where',50+angle*70+'%');
 if(motion&&im.dataset.file!==file&&im.dataset.file&&!live)im.animate([{opacity:.36},{opacity:1}],{duration:320});
 im.dataset.file=file;
}
function init(){
 if(params.has('still'))return;
 let gl=cv.getContext('webgl2',{antialias:true,alpha:false,failIfMajorPerformanceCaveat:!force,preserveDrawingBuffer:force});if(!gl)return;
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 if(!force&&/swiftshader|llvmpipe|software|basic render|lavapipe/i.test(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))return;
 renderer=new T.WebGLRenderer({canvas:cv,context:gl,antialias:true});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 cv.addEventListener('webglcontextlost',fallback);live=true;
}
function fallback(e){live=false;b.classList.remove('live');if(e?.message)console.warn(e.message)}
function build(id){
 const sc=new T.Scene(),camera=new T.PerspectiveCamera(34,1.6,.06,70);
 sc.background=new T.Color(0xc8deee);
 const set=id==='lab'?makeLab():id==='plant'?makePlant():makeSpace(id);sc.add(set);
 sc.add(new T.HemisphereLight(0xfffbf6,0xe9e0df,1.95));
 function light(x,y,z,c,l){const a=new T.DirectionalLight(c,l);a.position.set(x,y,z);sc.add(a);return a}
 const sun=light(-3.5,7,4,0xfff2da,1.78);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,far:23});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.005;sun.shadow.bias=-.00018;sun.shadow.radius=2;
 light(3,3,-4,0xe2f5ff,1.65);light(3,2,3,0xf0f5ff,.55);
 const actors=cast[id].map((k,j)=>{const a=makeActor(k);sc.add(a);
  let canvas=document.createElement('canvas');canvas.width=canvas.height=96;let ctx=canvas.getContext('2d'),gr=ctx.createRadialGradient(48,48,1,48,48,48);
  gr.addColorStop(0,'#24202599');gr.addColorStop(1,'#24202500');ctx.fillStyle=gr;ctx.fillRect(0,0,96,96);
  let sh=new T.Mesh(new T.PlaneGeometry(.82,.58),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.015;a.add(sh);
  return a
 });
 return {sc,camera,set,actors,sun,f:0,m:0}
}
function change(s,n){
 if(!Object.hasOwn(cast,s))return;
 let first=s!==scene;
 if(first){angle=tilt=0;zoom=1;clock=0;scene=s;b.dataset.scene=s;b.classList.remove('live')}
 mode=clamp(+n||0,0,2);cut=0;b.dataset.mode=mode;shot();if(!live)return;
 try{
  if(!pool.has(s))pool.set(s,build(s));
  model=pool.get(s);if(first)model.f=mode;model.m=mode;request();
 }catch(e){fallback(e)}
}
function request(){dirty=true;if(!paused&&!raf&&active&&live&&model)raf=requestAnimationFrame(render)}
function render(now){
 raf=0;if(paused||!model||!active||!live)return;
 const dt=Math.min(.08,(now-last)/1000);last=now;if(motion){clock+=dt;cut+=dt}
 try{
  const {actors,sc,camera,set,sun}=model,w=innerWidth,h=innerHeight;if(!h||!w)return;
  let ratio=w/h,tri=actors.length===3,plant=scene==='plant',digital=scene==='digital',hiring=scene==='hiring';
  const t=clock+1.24,lag=motion?Math.pow(Math.max(0,1-cut/1.25),3):0;
  model.f+=(mode-model.f)*(motion?1-Math.exp(-dt*5.4):1);
  let focus=tri?model.f-1:(model.f-1)*.45;
  let rad=tri?4.51:plant?4.56:digital?4.63:hiring?3.93:4.2;
  rad*=Math.max(1,1.57/ratio)/zoom;
  let a=angle+focus*.15+(motion?.033*Math.sin(t*.5):0)+lag*.105;
  let cx=focus*.265,cy=(tri?1.01:digital?1.24:1.13)+tilt;
  camera.position.set(cx+Math.sin(a)*rad,cy+rad*(.134-tilt*.36+lag*.05),Math.cos(a)*rad*(1+lag*.067));
  camera.aspect=ratio;camera.lookAt(cx,cy,0);camera.updateProjectionMatrix();
  set.act(t,mode);
  actors.forEach((actor,j)=>{
   let side=j?1:-1;
   if(tri){
    let highlight=j===mode,dist=Math.abs(model.f-j),start=actor.position.z;
    actor.position.set((j-1)*1.22,0,(j===1?.27:-.06)+Math.max(0,1-dist)*.04);
    actor.rotation.y=clamp((model.f-j)*.39,-.74,.74);
    actor.act(t+j*.6,highlight?(scene==='staff'?['explain','teach','check'][mode]:['check','explain','teach'][mode]):'listen')
   }else{
    actor.position.set(side*(plant?1.37:hiring?.99:digital?1.25:1.18),0,digital?-.05:plant?.16:0);
    actor.rotation.y=-side*(hiring?.94:.80)+Math.sin(t*.66+j)*.045;
    actor.act(t+j*.47,moves[scene][mode][j]);
   }
  });
  if(dirty){renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));renderer.setSize(w,h,false)}
  renderer.shadowMap.needsUpdate=true;renderer.render(sc,camera);dirty=false;
  b.classList.add('live');b.dataset.draw=scene+mode;
  if(motion&&!paused&&active)raf=requestAnimationFrame(render)
 }catch(e){fallback(e)}
}
try{init()}catch(e){fallback(e)}
addEventListener('message',e=>{
 if(e.source!==parent||(location.protocol!=='file:'&&e.origin!==location.origin))return;
 const m=e.data||{};if(typeof m.motion==='boolean')motion=m.motion;
 if(typeof m.paused==='boolean')paused=m.paused;
 if(m.scene&&(scene!==m.scene||mode!==m.mode))change(m.scene,m.mode);
 if(m.reset){angle=tilt=0;zoom=1}
 if(typeof m.zoom==='number')zoom=clamp(m.zoom,1,1.5);
 shot();request()
});
addEventListener('resize',request);
addEventListener('visibilitychange',()=>{active=!document.hidden;request()});
b.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,tilt];b.setPointerCapture(e.pointerId)};
b.onpointermove=e=>{if(!drag)return;angle=clamp(drag[2]+(drag[0]-e.clientX)/innerWidth*1.6,-.61,.61);tilt=clamp(drag[3]+(e.clientY-drag[1])/innerHeight,-.27,.21);shot();request()};
b.onlostpointercapture=()=>drag=null;
addEventListener('keydown',e=>{if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&['ArrowRight','ArrowLeft','Home','End','Escape','PageDown','PageUp','f'].includes(e.key)){e.preventDefault();tell({presentationKey:e.key})}});
change(location.hash.slice(1)||'lab',Number(params.get('m'))||0);tell({studio:'ready'});
})();
