/* One scene per location. The still is the first frame on every device, and
   remains interactive if hardware acceleration is unavailable. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), body = document.body;
  const canvas = $('view'), image = $('image'), params = new URLSearchParams(location.search);
  const limit = (n,lo,hi) => Math.min(hi, Math.max(lo,n));
  const TK = window.TK = { Stage: {motion:!matchMedia('(prefers-reduced-motion: reduce)').matches} };
  const stage = TK.Stage, names = ['campus','tools','allocation','tower','route','journey','team','network','ownership','gates','flywheel'];
  const defaults = { allocation:['set',[12,6,4]], network:['set',[{n:20,density:.35,keep:.15,mode:'all'}]], ownership:['setScenario',[false,10]], gates:['setDecision',['refine']], team:['setMode',[2]], journey:['go',[0]] };
  let scene, world, renderer, fx, gl, booted = false, visible = true, paused = false, dirty = true, requested = false;
  let drag, generation = 0, frameCount = 0, last = 0, elapsed = 0, zoom = 1, yaw = 0, pitch = 0, cx = 0, focus = 1;
  const state = {}, cache = new Map();
  function send(status) { if (parent !== window) parent.postMessage({world:status,scene},'*'); }
  function visualState() {
    body.classList.toggle('static', !stage.motion);
    body.classList.toggle('paused', paused || !visible);
    body.style.setProperty('--zoom',Math.max(1,zoom+(Math.abs(yaw)+Math.abs(pitch))*.22));
    body.style.setProperty('--x',limit(50+yaw*48,0,100)+'%');
    body.style.setProperty('--y',limit(50-pitch*85,0,100)+'%');
    dirty = true;
    schedule();
  }
  // World-space routes traced on the matching pre-rendered views. Keep the
  // paths inside the same cover-fit box as the corresponding photograph.
  function traces(file) {
    const paths=[];
    const red='#eb3149', aqua='#1a9f97';
    if(file==='campus') {
      paths.push(['M328 120 Q593 3 942 183',aqua],
        ['M328 120 Q270 138 305 303',red],
        ['M311 303 Q663 241 1028 369',aqua],
        ['M942 183 Q1025 217 1028 369',red]);
    } else if(file==='network-shared') {
      [[224,278],[395,113],[708,76],[979,166],[1047,259],[1030,377],[895,480],[655,524],[414,489],[259,392]].forEach(p=>paths.push(['M'+p.join(' ')+' L640 213',aqua]));
    } else if(file==='network') {
      [[224,278,979,166],[395,113,895,480],[708,76,414,489],[979,166,259,392],[1047,259,224,278],[1030,377,395,113],[895,480,280,181],[655,524,708,76],[414,489,1047,259],[259,392,1030,377]].forEach(([x,y,u,v])=>paths.push(['M'+x+' '+y+'L'+u+' '+v,red]));
    } else if(file==='flywheel'){
      paths.push(['M306 280 Q298 318 324 367',aqua],['M371 413 Q435 454 544 468',aqua],['M649 474 Q766 469 853 437',aqua],
        ['M921 400 Q969 369 977 316',aqua],['M966 266 Q947 230 890 199',aqua],['M834 174 Q763 156 704 148',aqua],
        ['M577 146 Q526 149 494 161',aqua],['M436 178 Q357 207 333 238',aqua]);
    }
    if(!paths.length)return '';
    return '<svg aria-hidden="true" viewBox="0 0 1280 720">'+paths.map(([path,color],i)=>{
      const arc=file==='flywheel', lines=file.startsWith('network');
      return '<g style="--duration:'+(arc?2.75:lines?3.7+(i%2):4.1)+'s;--delay:-'+(arc?(8-i)*.344:i*1.27)+'s;--tint:'+color+'"><path d="'+path+'" style="opacity:'+(lines ? .14 : .26)+'"/><path class="trace" pathLength="100" d="'+path+'"/></g>';
    }).join('')+'</svg>';
  }
  function still() {
    let file=scene;
    const a=state[scene] || {};
    if(scene==='network' && a.set?.[0]?.mode==='reg') file='network-shared';
    if(scene==='team') file=['team-hire','team-develop','team'][a.setMode?.[0] ?? 2];
    if(scene==='ownership'&&a.setScenario?.[0]) file='ownership-defined';
    if(scene==='gates'&&a.setDecision?.[0]!=='refine')file='gates-'+a.setDecision[0];
    if(scene==='route'&&a.twist)file=a.pick?.[0]===1?'route-redirect':'route-twist';
    if(scene==='tools'&&a.setEra?.[0])file='tools-new';
    if(scene==='journey'&&focus!==1)file='journey-'+a.go[0];
    if(file!==image.dataset.view){
      image.dataset.view=file;
      image.style.backgroundImage='url("assets/'+file+'.webp")';
      image.innerHTML=traces(file);
    }
    visualState();
  }
  function go(id) {
    if(!names.includes(id)) id='campus';
    if(id===scene) return;
    generation++;
    scene=id; world=null; drag=null; elapsed=last=yaw=pitch=cx=0; zoom=focus=1;
    body.classList.remove('live','drag');
    body.dataset.scene=scene;
    state[scene] ||= defaults[scene] ? {[defaults[scene][0]]:defaults[scene][1]} : {};
    if(scene==='journey') frameStep(state.journey.go[0]);
    still();
    send('ready');
    if (booted) prepare();
  }
  function frameStep(i) { cx=(i-2)*3.35; focus=1.83; }
  function call(method,args) {
    if(!Array.isArray(args)) return;
    const key=scene+'.'+method, index=(i,max)=>limit(Math.round(+args[i]||0),0,max);
    switch(key) {
      case 'network.set': {
        const o=args[0]||{}, density=limit(+o.density||.35,0,1);
        args=[{n:limit(Math.round(+o.n||20),4,40),keep:limit(o.keep==null ? .15 : +o.keep||0,0,density),density,mode:o.mode==='reg'?'reg':'all'}]; break;
      }
      case 'allocation.set': args=[index(0,20),index(1,20),index(2,20)];break;
      case 'team.setMode': args=[index(0,2)];break;
      case 'ownership.setScenario': args=[!!args[0],index(1,100)||10];break;
      case 'route.setContext': args=[index(0,2)];state.route={};break;
      case 'route.pick':args=[index(0,1)];break;
      case 'route.reset':delete state.route.twist;delete state.route.pick;args=[];break;
      case 'route.twist':delete state.route.reset;delete state.route.pick;args=[];break;
      case 'tools.setEra':args=[!!args[0]];break;
      case 'journey.go':args=[index(0,4)];frameStep(args[0]);break;
      case 'gates.setDecision':if(!['scale','refine','stop'].includes(args[0]))return;break;
      default:return;
    }
    state[scene][method]=args;
    if(world?.api?.[method])world.api[method](...args);
    still();
  }
  addEventListener('message',({data:m,source,origin})=>{
    if(source!==parent || !m || typeof m!=='object' || (location.protocol!=='file:' && origin!==location.origin))return;
    if(names.includes(m.scene)&&scene!==m.scene){location.replace('#'+m.scene);go(m.scene);}
    if(typeof m.motion==='boolean') {
      stage.motion=m.motion;
      if(!stage.motion)window.gsap?.globalTimeline.getChildren(true,true,false).forEach(t=>t.progress(1));
    }
    if(typeof m.paused==='boolean'){paused=m.paused;last=0;}
    if(m.reset){zoom=focus=1;cx=yaw=pitch=0;still();}
    if(Number.isFinite(m.zoom))zoom=limit(m.zoom,.75,2.5);
    if(typeof m.method==='string')call(m.method,m.args||[]);
    visualState();
  });
  addEventListener('hashchange',()=>go(location.hash.slice(1)));
  addEventListener('resize',visualState);
  document.addEventListener('visibilitychange',visualState);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;visualState()}).observe(body);
  body.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};body.setPointerCapture(e.pointerId);body.classList.add('drag');
  });
  body.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    yaw=limit(drag.yaw-(e.clientX-drag.x)*2.45/innerWidth,-1.04,1.04);
    pitch=limit(drag.pitch+(e.clientY-drag.y)*1.05/innerHeight,-.35,.59);visualState();
  });
  body.addEventListener('lostpointercapture',()=>{drag=null;body.classList.remove('drag')});
  body.addEventListener('dblclick',()=>{zoom=zoom===1?1.4:1;visualState()});
  function schedule(){
    if(requested||!world||paused||!visible||document.hidden)return;
    requested=true;requestAnimationFrame(tick);
  }
  function fallback() {
    booted=false;world=null;
    body.classList.remove('live');
    canvas.style.display='none';send('illustrated');
  }
  function prepare(){
    const stamp=generation;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(stamp!==generation||!booted)return;
      try{
        let sc=cache.get(scene);
        if(!sc) {
          sc=TK.SCENES[scene]({label(){}});
          sc.labels=[];TK.Immersive.batch(sc);
          sc.update?.(0,0);cache.set(scene,sc);
        }
        for(const [key,args] of Object.entries(state[scene]))sc.api?.[key]?.(...args);
        // Free expensive GPU-only buffers for off-screen dioramas.
        for(const old of cache.values())if(old!==sc)old.scene.traverse(o=>{
          if(o.shadow?.map){o.shadow.map.dispose();o.shadow.map=null;}
        });
        sc.rig={yaw,pitch,cx,zoom:zoom*focus};
        world=sc;last=elapsed=0;dirty=true;frameCount=0;fx?.hold();schedule();
      }catch(e){console.warn('Illustrated view',e);fallback();}
    }));
  }
  // Zoom and crane movement operate on a 3D target so the illustration
  // keeps depth and stable scale across side-by-side and full-screen views.
  const directions={
    campus:[.26,.51,1.23],tools:[-.12,.46,1.10],allocation:[-.19,.53,1.13],
    tower:[.16,.49,1.14],route:[-.12,.48,1.08],journey:[.05,.44,1.04],
    team:[.13,.51,1.14],network:[.08,.63,1.08],ownership:[-.15,.49,1.13],
    gates:[-.12,.43,1.09],flywheel:[.10,.56,1.08]
  };
  function point(sc,w,h,dt) {
    const rig=sc.rig, aspect=w/h;
    const [azimuth,elevation,scale]=directions[scene];
    const k=stage.motion?1-Math.exp(-dt*6.4):1;
    rig.cx+=(cx-rig.cx)*k;rig.zoom+=(zoom*focus-rig.zoom)*k;
    rig.yaw+=(yaw-rig.yaw)*k;rig.pitch+=(pitch-rig.pitch)*k;
    const incoming=stage.motion?Math.pow(Math.max(0,1-elapsed/3.4),3):0;
    const drift=stage.motion?Math.sin(elapsed*.17)*.035:0;
    const th=azimuth+rig.yaw, phi=limit(elevation+rig.pitch,.14,1.28);
    const fitted=TK.Visual.frame(sc,aspect,th,phi);
    const a=th+drift+incoming*(azimuth>0?-.23:.23), b=phi+incoming*.13;
    const dist=fitted*(1+incoming*.11)/scale/rig.zoom;
    const target=(sc._frameTarget||sc.view.target).clone();
    if(scene==="campus")target.y+=1.55;
    target.x+=rig.cx;
    if(scene==='journey')target.z+=Math.sin(Math.abs(rig.cx)*Math.PI/3.35-Math.PI/2)*1.2;
    const camera=sc.camera;
    camera.aspect=aspect;
    camera.position.set(target.x+dist*Math.cos(b)*Math.sin(a),target.y+dist*Math.sin(b),target.z+dist*Math.cos(b)*Math.cos(a));
    camera.lookAt(target);camera.updateProjectionMatrix();
    return target;
  }
  function tick(now) {
    requested=false;
    if(!world||paused||!visible||document.hidden||(!dirty&&!stage.motion))return;
    try{
      const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
      const raw=last?now-last:16;
      const dt=stage.motion?limit(raw*.001,0,.08):0;
      last=now;elapsed+=dt;
      if(fx&&stage.motion&&raw<1000&&fx.tune(raw,now))dirty=true;
      if(dirty){
        const dpr=Math.min(devicePixelRatio||1,fx?.quality===0?1:1.6,Math.sqrt(2100000/(w*h)));
        if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
        if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
      }
      const t=elapsed+4.18, sc=world;
      sc.update?.(t,dt);
      const target=point(sc,w,h,dt);
      TK.Immersive.beforeRender(sc,t,dt,target,canvas.height);
      renderer.shadowMap.needsUpdate=dirty||frameCount%2===0;
      if(fx){fx.setSize(canvas.width,canvas.height);fx.render(sc.scene,sc.camera,sc.look,dt);}
      else renderer.render(sc.scene,sc.camera);
      if(!frameCount){body.classList.add('live');send('live');}
      frameCount++;dirty=false;
      if(stage.motion)schedule();
    }catch(e){console.warn('Illustrated view',e);fallback();}
  }
  function script(src) {
    return new Promise((ok,fail)=>{
      const el=document.createElement('script');el.async=false;el.src=src;el.onload=ok;el.onerror=fail;document.head.append(el);
    });
  }
  async function boot() {
    if(params.has('still'))return fallback();
    const force=params.has('live');
    gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!force});
    if(!gl)return fallback();
    const dbg=gl.getExtension('WEBGL_debug_renderer_info');
    if(!force&&/swiftshader|llvmpipe|software|basic render|lavapipe/i.test(gl.getParameter(dbg?dbg.UNMASKED_RENDERER_WEBGL:gl.RENDERER)))return fallback();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
    await Promise.all(['vendor/three.min.js','vendor/gsap.min.js',...['kit','scenes','world-upgrade','visual-finish','cinematic-director','fx','garden','immersive'].map(k=>'js/'+k+'.js')].map(script));
    renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
    renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    TK.K.env=TK.K.makeEnvironment(renderer);fx=TK.FX.create(renderer);TK.Immersive.attach(renderer,fx);
    booted=true;prepare();
  }
  go(location.hash.slice(1));
  boot().catch(fallback);
})();
// Restore presentation shortcuts after direct interaction with the model.
addEventListener('keydown', event => {
 if (parent===window || event.altKey || event.ctrlKey || event.metaKey) return;
 if (['arrowleft','arrowright','pagedown','pageup','home','end','n','f','escape'].includes(event.key.toLowerCase())) {
   event.preventDefault();
   parent.postMessage({presentationKey:event.key},'*');
 }
});
