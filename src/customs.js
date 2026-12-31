/* What is done and what isn't. The customs themselves are in vocabulary.js; this file only knows how they work, on anyone:
   whether a person as they stand, in the place they stand in, is breaking one, and what each witness makes of it.
   Nobody has an assigned reaction. The same sight goes through a person's own temperament, faith, age, history with you, and the weather. */
function makeCustoms(w,ledger){
 const C={};
 /* A body as others see it: from what is worn, which parts are bare and which have only underthings over them */
 C.look=(items,doing=[])=>{const outer=new Set(),under=new Set(),wearing=new Set();for(const k of items){const K=kinds.get(k);for(const a of kinds.up(k))wearing.add(a);for(const part of K.covers||[])(K.layer==='under'?under:outer).add(part)}
  return{doing:new Set(doing),wearing,state:part=>outer.has(part)?'covered':under.has(part)?'under':'bare'}};
 const broken=(N,look,at,when)=>N.at.some(a=>at.includes(a))&&!(N.not||[]).some(a=>at.includes(a))&&(!N.when||when.includes(N.when))&&(!N.wearing||look.wearing.has(N.wearing))&&(!N.bare||look.state(N.bare)==='bare')&&(!N.under||look.state(N.under)==='under')&&(!N.doing||look.doing.has(N.doing));
 // the customs being broken; a grave one swallows the small ones that go with it
 C.breaches=(look,at,when=[])=>{const B=Object.keys(CUSTOMS).filter(id=>broken(CUSTOMS[id],look,at,when)),gone=new Set(B.flatMap(id=>CUSTOMS[id].over||[]));return B.filter(id=>!gone.has(id))};
 // what would be wrong one step further in, and which worn kind would have to come off
 C.before=(look,at,when=[])=>C.breaches(look,at,when).map(id=>CUSTOMS[id]).find(N=>N.wearing)?.wearing||null;
 /* What one witness makes of it. o: cold 0..1, times: how often they have seen this from this person */
 C.feel=(p,actor,id,o={})=>{const N=CUSTOMS[id],age=p.age??35,f=x=>x??.5,bold=f(p.bold),kind=f(p.kind_),chat=f(p.chatty),dev=f(p.devout),b=w.bond(p,actor),times=o.times||0;
  if(age<14)return{feel:N.shield?'shielded':'stares',s:N.g*.4};
  const r=w.rng(p.id+'|'+id),jig=()=>.82+.36*r(),young=1-Math.min(1,Math.max(0,age-16)/50);
  const care=(N.sacred||0)*dev*(p.fam==='a'||p.job==='imam'?1:.5)+(N.decency||0)*(.22+.42*(1-young)+.34*dev);
  const S={anger:N.g*care*(.40+.85*bold)*(1+.35*times)*(1-.4*Math.max(0,b)),horror:N.g*care*(1.18-.80*bold)*(1-.3*Math.max(0,b)),
   pity:N.g*((N.exposed||0)*(1+.5*(o.cold||0))+(N.forgive||0)*(times?.25:1))*kind*(1.05+.6*Math.max(0,b))*Math.pow(.6,times),mirth:N.g*(N.funny||0)*(.38+.95*chat)*(.52+.66*young)*(1-.6*dev)};
  let feel='shrugs',s=.10;for(const k in S){S[k]*=jig();if(S[k]>s){s=S[k];feel=k}}return{feel,s:Math.min(1,s),S}};
 const mark={anger:-.42,horror:-.36,mirth:-.03,pity:.04,shielded:0,stares:0,shrugs:0};
 // it is remembered by the person, as what they felt; the act itself goes into memory and gossip like any other
 C.witness=(p,actor,id,e,o={})=>{const h=((p.sv||(p.sv={})).felt||(p.sv.felt={}))[actor.id]||(p.sv.felt[actor.id]={}),was=h[id],R=C.feel(p,actor,id,{...o,times:was?was.n:0});
  if(e)w.remember(p,e,o.how||'saw',CUSTOMS[id].g*(o.how&&o.how!=='saw'?.5:1));h[id]={f:R.feel,s:Math.round(R.s*100)/100,n:(was?was.n:0)+1,t:w.now,...(was?.sorry?{sorry:was.sorry}:{})};
  w.bond(p,actor,mark[R.feel]*R.s*(o.how&&o.how!=='saw'?.4:1));p.touched=1;w.dirty=1;return R};
 // someone who was not there hears of it and makes up their own mind, more mildly
 C.hears=(p,actor,id,e)=>{if(p.sv?.felt?.[actor.id]?.[id])return null;return C.witness(p,actor,id,null,{how:'told'})};
 /* What stands between two people because of it: the strongest thing not yet mended */
 C.grudge=(p,actor)=>{const h=p.sv?.felt?.[actor.id];let b=null;for(const id in h||{})if(CUSTOMS[id]&&(h[id].f==='anger'||h[id].f==='horror')&&!(h[id].sorry>=h[id].t)&&(!b||h[id].s>b.s))b={id,...h[id]};return b};
 C.recalls=(p,actor)=>{const h=p.sv?.felt?.[actor.id];let b=null;for(const id in h||{})if(CUSTOMS[id]&&mark[h[id].f]!==0&&!h[id].said&&w.now-h[id].t>60&&(!b||h[id].s>b.s))b={id,...h[id]};return b};
 // being sorry works once, better on the kind, worse for a habit
 C.apologise=(p,actor)=>{const g=C.grudge(p,actor);if(!g)return null;const h=p.sv.felt[actor.id][g.id],ok=(p.kind_??.5)*1.1+.45-.28*(h.n-1)-CUSTOMS[g.id].g*.35>.32;h.sorry=w.now;w.bond(p,actor,ok?.30*g.s+.05:.02);if(ok)h.f='pity';p.touched=1;w.dirty=1;return{ok,id:g.id}};
 // what a whole town calls you after enough of it
 C.fame=actor=>{const n={};for(const p of w.all('person')){const h=p.sv?.felt?.[actor.id];for(const id in h||{})if(CUSTOMS[id]&&w.now-h[id].t<1440*60)n[id]=(n[id]||0)+h[id].s}let b=null;for(const id in n)if(n[id]*CUSTOMS[id].g>(b?b.v:2.2))b={id,v:n[id]*CUSTOMS[id].g};return b?{id:b.id,en:CUSTOMS[b.id].en}:null};
 return C}
