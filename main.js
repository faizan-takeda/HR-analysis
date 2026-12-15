(()=>{
'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const icons={left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',diagonal:'M5 19 19 5M6 5h13v13',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',pause:'M8 5v14M16 5v14',play:'M7 4v16l13-8z',full:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',close:'M6 6l12 12M6 18 18 6',down:'M6 9l6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M3 10a9 9 0 1 1 1.7 8M3 4v6h6',shuffle:'M3 6h3c4 0 8 12 12 12h3m-3-3 3 3-3 3M3 18h3c1.5 0 2.5-1.5 3.5-3M14 9c1.2-1.7 2.4-3 4-3h3m-3-3 3 3-3 3',chevron:'M9 6l6 6-6 6',check:'M5 12l4 4 10-10',people:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a7 7 0 0 1 14 0v1M16 3.4a4 4 0 0 1 0 7.2M22 21v-1a7 7 0 0 0-4.5-6.5'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='pause'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const T=window.T2030,P=T.plan,D=T.planDepth,cover=pages[0],last=pages.length-1;
const VERDICT={strong:'Strong call',mixed:'Mixed result',costly:'Costly call'},FX=['Business result','Capability','Trust'];
const at=id=>pages.findIndex(p=>p.id===id);
let index=0,mode=0,selected,zoom=false,motion=!matchMedia('(prefers-reduced-motion:reduce)').matches;
// cases = situation (or plan view) shown per chapter, picks = chosen option per chapter (null = nothing chosen yet)
const cases=pages.map(()=>0),picks=pages.map(c=>c.kind==='plan'?0:null),panel=document.querySelector('dialog'),pane=$('content'),garden=$('garden'),studio=$('studio'),num=k=>String(k+1).padStart(2,'0');
function norm(key,e){
 const base={source:e.source,date:e.date,url:e.url};
 if(key==='C')return {...base,title:e.org+' · '+e.title,fact:e.did+' What the evidence shows: '+e.evidence,action:e.adapt+' How we would evaluate it: '+e.evaluate,implication:'The problem: '+e.problem+' Limits: '+e.limits};
 if(key==='R')return {...base,title:e.title,fact:e.fact,action:e.move,implication:'Limits: '+e.limits};
 return {...base,title:e.title,fact:e.fact,action:e.move,implication:e.means};
}
const groups={T:['takeda','Takeda today'],C:['companies','Other organizations'],R:['research','Research']};
const sources=Object.entries(groups).flatMap(([key,[g]])=>(T.evidence[g]||[]).map(e=>({key,id:e.id,...norm(key,e)})));
const byId=Object.fromEntries(sources.map(s=>[s.id,s])),measure=Object.fromEntries(T.measures.map(m=>[m.id,m]));
const isGarden=()=>['campus','network','flywheel'].includes(pages[index].scene);
const send=(iframe,packet)=>iframe.contentWindow?.postMessage(packet,'*');
const flags=new URLSearchParams(location.search),opt=flags.has('still')?'?still=1':flags.has('live')?'?live=1':'';
function renderWorld(reset=false){
 const sc=pages[index].scene,wide=isGarden(),active=wide?garden:studio,other=wide?studio:garden;
 const spec={scene:sc,mode,motion,paused:panel.open,reset,zoom:zoom?1.28:1};
 if(sc==='network')Object.assign(spec,{method:'set',args:[{n:20,mode:mode?'reg':'all',keep:10/190,density:40/190}]});
 if(sc==='flywheel')spec.zoom=zoom?1.32:[1,1.13,1.05][mode];
 other.hidden=true;send(other,{paused:true});active.hidden=false;
 const file=wide?sc+(sc==='network'&&mode?'-shared':''):sc+mode;
 $('frame').style.backgroundImage='url("world/assets/'+file+'.webp")';
 if(!active.getAttribute('src'))active.src='world/'+(wide?'index':'studio')+'.html'+opt+'#'+sc;
 else send(active,spec);
 active.title=pages[index].tag+' · 3D illustration';
 $('camera').hidden=!index;
}
window.addEventListener('message',({data:m,source})=>{
 if(source!==garden.contentWindow&&source!==studio.contentWindow)return;
 if(m?.presentationKey&&!panel.open)handle(m.presentationKey);
 if((m?.world==='ready'&&isGarden())||(m?.studio==='ready'&&!isGarden()))renderWorld();
 if(m?.drag&&index===0)$('pins').classList.add('hide');
});
function setZoom(z){zoom=z;let b=$('zoom');b.innerHTML=icon(z?'minus':'plus');b.setAttribute('aria-label',b.title=z?'Zoom out':'Zoom in')}
$('zoom').onclick=()=>{setZoom(!zoom);renderWorld()};$('reset').onclick=()=>{setZoom(false);renderWorld(true)};
function motionButton(){
 document.body.classList.toggle('still',!motion);
 const b=$('motion');b.innerHTML=icon(motion?'pause':'play');b.setAttribute('aria-label',b.title=motion?'Pause animation':'Enable animation');b.setAttribute('aria-pressed',String(motion));
}
$('motion').onclick=()=>{motion=!motion;motionButton();renderWorld()};
$('full').hidden=!document.fullscreenEnabled;
async function screenMode(){if(!document.fullscreenEnabled)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{$('full').hidden=true}}
$('full').onclick=screenMode;
document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-label',$('full').title=document.fullscreenElement?'Exit full screen':'Full screen'));
const planCases=[
 {situation:'The first 90 days',options:P.first90.map(f=>f.when),lines:P.first90.map(f=>[f.title,f.text])},
 {situation:'Three proving grounds',options:P.grounds.map(g=>g.name),lines:P.grounds.map(g=>[g.where+'.',g.work+' Two results: '+g.results.join('; ')+'. '+g.owner])},
 {situation:'At day 90, each ground returns with one recommendation',options:P.gates.map(g=>g.name),lines:P.gates.map(g=>[g.name,g.text])}
];
function situationOf(c){return c.decision.situations[cases[index]]}
function choice(k,reset=false){
 const c=pages[index];picks[index]=k;mode=k==null?0:Math.min(k,2);
 all('#choices button').forEach((a,i)=>a.setAttribute('aria-pressed',String(i===k)));
 let html;
 if(c.decision){
  const d=c.decision,sit=situationOf(c);
  if(k==null)html='<div><b>'+esc(d.you)+'</b> '+esc(d.brief)+' '+esc(sit.note)+'</div>';
  else{
   const o=d.options[k],out=d.outcomes[sit.id][o.id];
   html='<div><b>'+VERDICT[out.verdict]+' · '+esc(out.title)+'</b> '+esc(out.text)+(d.proposed[sit.id].includes(o.id)?' <b>Our proposed call here.</b>':'')+'</div>';
  }
 }else{const [role,remark]=selected.lines[k];html='<div><b>'+esc(role)+'</b> '+esc(remark)+'</div>'}
 $('response').innerHTML=html;
 $('response').classList.remove('quote');
 renderWorld(reset);
}
function scenario(){
 const c=pages[index];
 if(c.decision){
  const d=c.decision,sit=situationOf(c);
  selected={situation:d.name+'  /  '+sit.label,many:d.situations.length>1,options:d.options.map(o=>o.label),hints:d.options.map(o=>o.hint)};
 }else selected=planCases[cases[index]%planCases.length];
 $('situation').textContent=selected.situation;
 $('another').hidden=!c.decision&&c.kind!=='plan';
 $('another').title=c.decision?'Change the circumstances':'Another part of the plan';
 $('choices').innerHTML=selected.options.map((name,k)=>'<button data-k="'+k+'"'+(selected.hints?' title="'+esc(selected.hints[k])+'"':'')+'>'+esc(name)+'</button>').join('');
 choice(picks[index],true);
}
$('choices').onclick=e=>{let b=e.target.closest('[data-k]');if(!b||!index)return;const k=+b.dataset.k;choice(pages[index].decision&&picks[index]===k?null:k)};
$('another').onclick=()=>{const c=pages[index],n=c.decision?c.decision.situations.length:planCases.length;cases[index]=(cases[index]+1)%n;picks[index]=c.decision?null:0;setZoom(false);scenario()};
function names(list){return list.length>1?list.slice(0,-1).join(', ')+' and '+list[list.length-1]:list.join('')}
function draw(i,link=true){
 if(i<0||i>=pages.length)return;
 if(panel.open)panel.close();if(document.activeElement?.tagName==='IFRAME')document.activeElement.blur();
 const c=pages[i],isCover=i===0;
 index=i;mode=picks[i]==null?0:Math.min(picks[i],2);setZoom(false);document.body.classList.toggle('cover',isCover);
 $('respond').hidden=!i;
 $('pins').className='';$('pins').innerHTML=isCover?[['R&D',at('lead'),26,17],['Manufacturing',at('grow'),71,29],['DD&T',at('stronger'),23,56],['Commercial',at('deploy'),78,65]].map(([name,id,x,y])=>'<button data-go="'+id+'" style="left:'+x+'%;top:'+y+'%" title="Explore '+name+': '+esc(pages[id].nav)+'">'+name+' '+icon('diagonal')+'</button>').join(''):'';
 const title='<div class="eyebrow">'+(isCover?'':num(i)+' &nbsp; / &nbsp; ')+esc(c.tag)+'</div><h1>'+esc(c.title[0])+' <em>'+esc(c.title[1])+'</em></h1>';
 const intro='<p class="intro">'+esc(c.intro)+(isCover?' <b>'+esc(c.question)+'</b>':'')+'</p>';
 const action='<div id="method"><h2>'+esc(c.move)+'</h2><p>'+esc(c.how)+'</p></div>';
 const linkText=i===last?'The first 90 days to 2032':'How we’d do it';
 const room=c.decision?'<button data-open="room" class="learning">'+icon('people')+'<span><b>In the room</b> &nbsp;'+esc(names(c.decision.cast.map(p=>p.name)))+'. What each of them sees, and questions you can ask.</span></button>':'';
 const links='<div id="read"><button data-open="more">'+linkText+icon('right')+'</button>'+(i===last?'<a class="brief" href="brief.html" target="_blank" rel="noopener">Executive decision brief '+icon('diagonal')+'</a>':'')+(c.lesson?'<button data-open="related" class="learning">'+icon('book')+'<span><b>'+esc(c.lesson)+'</b> &nbsp;'+esc(c.idea)+'</span></button>':'')+room+'</div>';
 const starter='<div class="actions"><button class="primary" data-go="1">Explore the work '+icon('right')+'</button><button data-go="'+last+'">Our first 90 days '+icon('diagonal')+'</button></div>';
 $('copy').innerHTML='<div class="headline">'+title+intro+'</div>'+(isCover?starter:'<div class="explain">'+action+links+'</div>');
 $('announce').textContent=c.title.join(' ');
 $('chapters').innerHTML='<b>'+num(i)+'</b> '+esc(c.nav)+icon('down');
 all('#route button').forEach((b,k)=>{if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 $('next').innerHTML=i===last?icon('reset'):icon('right');$('next').setAttribute('aria-label',i===last?'Return to opening':'Next chapter');
 $('prev').disabled=!index;
 if(isCover)renderWorld(true);else scenario();
 if(link)history.replaceState(null,'','#'+c.scene);
 window.scrollTo(0,0)
}
$('route').innerHTML=pages.map((s,k)=>'<button data-go="'+k+'"><span>'+num(k)+'</span>'+esc(s.nav)+'</button>').join('');
$('next').onclick=()=>draw((index+1)%pages.length);$('prev').onclick=()=>draw(index-1);
function cards(list){
 return list.filter(Boolean).map(r=>'<article class="ref"><h3>'+esc(r.title)+'</h3><p>'+esc(r.fact)+'</p><p class="adapt"><b>For our teams</b> &nbsp;'+esc(r.action)+'</p><p class="limit">'+esc(r.implication)+'</p><a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+esc(r.source)+' · '+esc(r.date)+icon('diagonal')+'</a></article>').join('')
}
function related(){return pages[index].refs.split(' ').map(k=>byId[k])}
const how=(k,h,p)=>'<div class="how"><span>'+k+'</span><div><h3>'+h+'</h3>'+p+'</div></div>';
const para=s=>'<p>'+esc(s)+'</p>',list=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
const fx=v=>v.map((n,k)=>FX[k]+' '+(n>0?'+':'')+n).join(' · ');
function measures(ids){
 return ids.map(id=>measure[id]).map(m=>how(m.id,esc(m.name),para(m.purpose)+'<p class="limit"><b>How we calculate it</b> &nbsp;'+esc(m.calc)+' <b>Baseline</b> &nbsp;'+esc(m.baseline)+' <b>Owner</b> &nbsp;'+esc(m.owner)+'. '+esc(m.cadence)+'. <b>Watch for</b> &nbsp;'+esc(m.watch)+'</p>')).join('')
}
function proposal(c){
 const d=c.decision,p=d.proposal;
 let h='<h2>'+esc(p.move)+'</h2><p>'+esc(p.line)+'</p>'+p.steps.map(([t,x],k)=>how(num(k),esc(t),para(x))).join('');
 if(p.notes)h+=p.notes.map(([t,x])=>'<div class="how"><span>'+icon('check')+'</span><div><h3>'+esc(t)+'</h3>'+para(x)+'</div></div>').join('');
 if(p.routes)h+='<h2 class="readMore">'+esc(p.routesTitle)+'</h2>'+p.routes.map(([r,w,x],k)=>how(num(k),esc(r),para(w)+'<p class="limit">'+esc(x)+'</p>')).join('');
 if(p.table)h+='<h2 class="readMore">'+esc(p.tableTitle)+'</h2>'+p.table.map(([t,x],k)=>how(num(k),esc(t),para(x))).join('');
 h+='<h2 class="readMore">Who owns what</h2>'+how(icon('chevron'),'HR owns',list(p.owns.hr))+how(icon('chevron'),'Shared',list(p.owns.shared))+how(icon('chevron'),'The function owns',list(p.owns.fn));
 h+='<h2 class="readMore">Where Takeda already stands</h2>'+para(p.today);
 h+='<h2 class="readMore">How we would know</h2>'+measures(p.measures)+'<div class="test"><h3>How we’ll know</h3><p>'+esc(p.check)+'</p></div>';
 return h+'<h2 class="readMore">What informs this approach</h2>'+cards(related());
}
function roomView(c){
 const d=c.decision,sit=situationOf(c),proposed=d.proposed[sit.id];
 const face=p=>'<img alt="" src="assets/portraits/'+d.id+'.'+p.id+'.webp" width="44" height="44" style="border-radius:50%;flex:none;object-fit:cover">';
 const person=(p,body)=>'<div class="how">'+face(p)+'<div><h3>'+esc(p.name)+' · '+esc(p.role)+'</h3>'+body+'</div></div>';
 let h='<h2>'+esc(d.name)+'</h2><p><b>'+esc(d.you)+'</b> '+esc(d.brief)+'</p>';
 h+='<div class="test"><h3>'+esc(d.board.kicker)+' · '+esc(d.board.title)+'</h3><p>'+d.board.lines.map(esc).join('<br>')+'</p></div>';
 h+='<h2 class="readMore">'+esc(sit.label)+'</h2><p>'+esc(sit.note)+'</p>'+d.cast.map(p=>person(p,'<p>“'+esc(sit.lines[p.id])+'”</p>')).join('');
 h+='<h2 class="readMore">Every call in this situation</h2>'+d.options.map((o,k)=>{
  const out=d.outcomes[sit.id][o.id],src=out.ref&&byId[out.ref];
  return how(String.fromCharCode(65+k),esc(o.label),'<p class="limit">'+esc(o.hint)+'</p><p><b>'+VERDICT[out.verdict]+' · '+esc(out.title)+'.</b> '+esc(out.text)+'</p><p class="limit">'+fx(out.fx)+(proposed.includes(o.id)?' · <b>Our proposed call here</b>':'')+(src?' · Evidence: '+esc(src.title):'')+'</p>')
 }).join('');
 h+='<div class="test"><h3>What this tells us</h3><p>'+esc(d.insight)+'</p></div>';
 h+='<h2 class="readMore">Questions you can ask each person</h2>'+d.cast.map(p=>person(p,(d.ask[p.id]||[]).map(([q,a])=>'<p><b>'+esc(q)+'</b><br>'+esc(a)+'</p>').join('<br>'))).join('');
 return h+'<p class="limit">People and events in the scenarios are fictional. Use New case to change the circumstances.</p>';
}
function planView(){
 let h='<h2>'+esc(P.ask.title)+'</h2>'+P.ask.items.map((x,k)=>how(num(k),'',para(x))).join('')+'<div class="test"><p>'+esc(P.ask.not)+'</p></div>';
 h+='<h2 class="readMore">'+esc(P.why.title)+'</h2>'+para(P.why.text);
 h+='<h2 class="readMore">The rule · '+esc(P.rule.name)+'</h2>'+para(P.rule.text);
 h+='<h2 class="readMore">Three proving grounds</h2>'+P.grounds.map((g,k)=>how(num(k),esc(g.name),'<p class="limit">'+esc(g.where)+'</p>'+para(g.work)+'<p><b>Two results</b></p>'+list(g.results)+'<p class="limit">'+esc(g.owner)+' Tests: '+g.tests.map(t=>esc(pages[at(t)].nav)).join(', ')+'.</p>')).join('')+para(P.across);
 h+='<h2 class="readMore">The first 90 days</h2>'+P.first90.map((f,k)=>how(num(k),esc(f.when)+' · '+esc(f.title),para(f.text))).join('');
 h+='<h2 class="readMore">At day 90</h2>'+P.gates.map(g=>how(icon('check'),esc(g.name),para(g.text))).join('');
 h+='<h2 class="readMore">The road to 2032</h2>'+P.roadmap.map((r,k)=>how(num(k),esc(r.when)+' · '+esc(r.title),list(r.points))).join('');
 h+='<h2 class="readMore">What each call moves</h2>'+P.ledger.map(l=>how(icon('chevron'),esc(l.name),para(l.text))).join('')+para(P.debrief.intro)+Object.values(P.debrief.profiles).map(([t,x])=>how(icon('chevron'),esc(t),para(x))).join('');
 const pl=D.pipelines;
 h+='<h2 class="readMore">'+esc(pl.title)+'</h2>'+para(pl.intro)+pl.stages.map(([n,x],k)=>how(num(k),esc(n),para(x))).join('')+pl.rows.map(([n,cells])=>how(icon('chevron'),esc(n),'<p>'+cells.map((x,k)=>'<b>'+esc(pl.stages[k][0])+'</b> &nbsp;'+esc(x)).join('<br>')+'</p>')).join('')+'<p class="limit">'+esc(pl.note)+'</p>';
 h+='<h2 class="readMore">'+esc(D.capabilities.title)+'</h2>'+D.capabilities.rows.map(r=>how(icon('chevron'),esc(r.route),'<p class="limit">'+esc(r.why)+'</p>'+list(r.items))).join('');
 h+='<h2 class="readMore">'+esc(D.shifts.title)+'</h2>'+para(D.shifts.intro)+D.shifts.rows.map((r,k)=>how(num(k),esc(r.title),para(r.text)+'<p class="limit">Evidence: '+esc(byId[r.ref]?byId[r.ref].title:r.ref)+'</p>')).join('');
 h+='<h2 class="readMore">'+esc(D.questions.title)+'</h2>'+para(D.questions.intro)+D.questions.rows.map(r=>how(esc(r.lens),esc(r.q),para(r.a))).join('');
 h+='<h2 class="readMore">'+esc(D.value.title)+'</h2>'+para(D.value.intro)+D.value.rows.map((r,k)=>how(num(k),esc(r.lever),para(r.logic)+'<p class="limit">Evidence: '+r.refs.map(x=>esc(byId[x]?byId[x].title:x)).join(', ')+' · Measures: '+r.measures.map(x=>esc(x+' '+measure[x].name)).join(', ')+'</p>')).join('');
 h+='<h2 class="readMore">How we would know · Thirteen measures</h2>'+measures(T.measures.map(m=>m.id));
 return h+'<h2 class="readMore">What informs this approach</h2>'+cards(related());
}
function show(view){
 const c=pages[index];
 $('name').textContent={more:c.tag,related:'What we can learn',evidence:'Evidence',contents:'Chapters',room:'In the room'}[view];
 if(view==='contents')pane.innerHTML='<p>'+esc(cover.premise)+'</p>'+pages.map((a,i)=>'<button class="item" data-go="'+i+'"><span>'+num(i)+'</span>'+esc(a.nav)+icon('right')+'</button>').join('');
 if(view==='more')pane.innerHTML=c.decision?proposal(c):planView();
 if(view==='room')pane.innerHTML=roomView(c);
 if(view==='related')pane.innerHTML=cards(related());
 if(view==='evidence'){
  pane.innerHTML='<h2>What we can learn</h2><p>Takeda today, other organizations and research. The actions are proposals for discussion. The scenes, people and their outcomes are fictional and illustrative.</p><div class="test"><h3>'+esc(cover.question)+'</h3>'+cover.facts.map(f=>'<p><b>'+esc(f.value)+'</b> &nbsp;'+esc(f.label)+'</p>').join('')+'</div><div class="filters">'+Object.entries({related:'This chapter',T:groups.T[1],C:groups.C[1],R:groups.R[1],all:'All'}).map(([key,txt])=>'<button data-group="'+key+'">'+txt+'</button>').join('')+'</div><input id="search" type="search" aria-label="Search all sources" placeholder="Search all '+sources.length+' sources"><div id="hits" role="status"></div><div id="results"></div>';
  let filter=index?'related':'all';
  function list(){
   const q=$('search').value.trim().toLowerCase();
   all('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(!q&&b.dataset.group===filter)));
   const subset=q?sources.filter(r=>[r.id,r.title,r.fact,r.action,r.source,r.implication].join(' ').toLowerCase().includes(q)):filter==='related'?related().filter(Boolean):sources.filter(r=>filter==='all'||filter===r.key);
   $('hits').textContent=subset.length+' of '+sources.length+' sources · December 2026';
   $('results').innerHTML=cards(subset)||'<p>Try a different topic or company.</p>';
  }
  all('[data-group]').forEach(b=>b.onclick=()=>{filter=b.dataset.group;$('search').value='';list()});
  $('search').oninput=list;list()
 }
 pane.scrollTop=0;panel.showModal();$('close').focus();renderWorld();
}
$('evidence').onclick=()=>show('evidence');$('chapters').onclick=()=>show('contents');$('close').onclick=()=>panel.close();
panel.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();panel.close()}});
panel.addEventListener('close',()=>renderWorld());
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
document.addEventListener('click',e=>{let a=e.target.closest('[data-go],[data-open]');if(!a)return;if(a.dataset.go!==undefined)draw(+a.dataset.go);else show(a.dataset.open)});
function handle(k){
 if(panel.open)return false;
 if(['ArrowRight','PageDown'].includes(k)){if(index<last)draw(index+1)}
 else if(['ArrowLeft','PageUp'].includes(k)){if(index>0)draw(index-1)}
 else if(k==='Home')draw(0);else if(k==='End')draw(last);else if(k==='f')screenMode();else return false;
 return true
}
document.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&handle(e.key))e.preventDefault()});
function fromURL(){draw(Math.max(0,pages.findIndex(c=>c.scene===location.hash.slice(1))),false)}
motionButton();fromURL();addEventListener('hashchange',fromURL);
})();
