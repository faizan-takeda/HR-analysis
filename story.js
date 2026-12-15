// Builds the nine chapters from the Takeda 2030 content in content/ (loaded unchanged).
// Each chapter keeps its own scene; only the wording comes from the content files.
(()=>{
const T=window.T2030,ev={};
['takeda','companies','research'].forEach(g=>(T.evidence[g]||[]).forEach(e=>ev[e.id]=e));
const scenes={people:'campus',choose:'hiring',discover:'network',deploy:'staff',grow:'plant',lead:'lab',recognize:'credit',stronger:'digital',plan:'flywheel'};
window.pages=T.chapters.map(ch=>{
 const page={id:ch.id,kind:ch.kind,nav:ch.nav,scene:scenes[ch.id],title:ch.title,refs:ch.refs.join(' ')};
 if(ch.kind==='cover')return Object.assign(page,{tag:ch.eyebrow,intro:ch.intro,question:ch.question,premise:ch.premise,facts:ch.facts});
 if(ch.kind==='plan')return Object.assign(page,{tag:ch.eyebrow,intro:ch.intro,move:T.plan.rule.name,how:T.plan.rule.text});
 const d=T.decisions[ch.decision];
 return Object.assign(page,{tag:ch.pillar,intro:ch.opportunity,move:d.proposal.move,how:d.proposal.line,lesson:ev[ch.whyRef]&&ev[ch.whyRef].title,idea:ch.why,decision:d});
});
})();
