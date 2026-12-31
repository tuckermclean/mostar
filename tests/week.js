arm=>{
  const m=window.__m, {NPC,ent,WORLD:w,S,pursuit:brain}=m;
  const shops=arm.startsWith('shops-');
  brain.enabled=shops||arm==='tips'||arm==='solo'||arm==='social';
  brain.social=shops||arm==='tips'||arm==='passive'||arm==='social';
  brain.invites=arm==='social';
  const start=196, dt=.25, offstage={x:9999,y:0,z:9999};
  Object.assign(m.ME,offstage);
  m.jumpTo(start,0,1);console.log("started",arm);
  m.placeAll();
  const cohort=k=>NPC.map(ent).filter(p=>p.goals.some(g=>g.k===k));
  const seekers=cohort('see'), savers=cohort('save');
  // Alternative experiment: change only the observation goal data. Keep both
  // work and conversations on. Suppress just the observation trips in the control.
  if(shops){
    for(const p of seekers)for(const g of p.goals)if(g.k==='see')g.verb='worked';
    if(arm==='shops-control')brain.leads=()=>[];
  }
  // Shops, bills and wages move money between people and institutions, never out of the world
  const cash=()=>[...w.ents.values()].reduce((s,p)=>s+(p.purse||0),0),before=cash();
  const counters={},seen=new Set(),paid=new Set(),tipped=new Set(),onTrip=new Set(),departed=new Set();
  const stops={},visits=new Map(),days=[],events={},first={},earned={};
  // Keep enough evidence to inspect an individual's choices in the social run.
  const history={};
  function note(p,type,event,other) {
    if(arm!=='social')return;
    const h=history[p.id]??={name:m.full(p),actions:[]};
    h.actions.push([Math.floor(S.doy*1440+S.min),type,event,other&&m.full(w.get(other))]);
  }
  brain.observe=(type,p,o)=>{
    if(type==='tip')note(p,type,o.event,o.from);
    if(type==='shared')note(p,type,o.event,o.to);
    if(o.goal?.k==='see')note(p,type,o.event);
    const key=type+(o.guestOf?':guest':o.goal?':'+o.goal.k:'');
    counters[key]=(counters[key]||0)+1;
    if(type==='tip')tipped.add(p.id);
    if(type==='shared'&&seekers.some(q=>q.id===o.to))tipped.add(o.to);
    if(type==='depart'&&o.goal?.k==='see')departed.add(p.id);
    if(type==='paid'){paid.add(p.id);earned[p.id]=(earned[p.id]||0)+o.pay}
    if(type==='depart'&&o.goal?.k==='see'){
      const place=o.spot[6];
      stops[place]=(stops[place]||0)+1;
      const k='lead:'+o.source;
      counters[k]=(counters[k]||0)+1;
    }
    if(type==='depart'){
      const n=m.BYID[p.id];
      if(!['walk','cafe','bench','market','step','play','swim'].includes(n.plan[n.pi].k))throw Error('protected time');
    }
  };
  w.on['*'].push(e=>{
    events[e.verb]=(events[e.verb]||0)+1;
    let count=0;
    for(const p of seekers){
      if(!p.goals.some(g=>g.verb===e.verb)||!p.mem.some(x=>x.e===e.id&&x.how==='saw'))continue;
      count++;
      if(!seen.has(p.id)){
        const n=m.BYID[p.id];
        if(n.outing?.choice.goal?.verb===e.verb)onTrip.add(p.id);
        note(p,"saw",e.id,e.who);
        first[p.id]=Math.floor(w.now);
        seen.add(p.id);
      }
    }
    if(count)visits.set(e.id,count);
  });
  let t=0;
  for(let d=start;d<start+7;d++){
    for(let step=0;step<1440/dt;step++){
      S.doy=d;S.min=step*dt;
      if(S.min%30===0)m.sky(0,t,false);
      m.people(dt,t+=dt,offstage,{rain:0});
    }
    if(cash()!==before)throw Error('cash drift');
    if(NPC.some(n=>!Number.isFinite(n.x+n.y+n.z)))throw Error('invalid position');
    days.push({day:d,seen:seen.size,earners:paid.size,tipped:tipped.size,tried:departed.size});
    console.log(arm,JSON.stringify(days.at(-1)));
  }
  if(arm==='social') {
    for(const [id,h] of Object.entries(history)){
      const types=new Set(h.actions.map(a=>a[1]));
      if(['miss','saw','shared'].every(k=>types.has(k))&&onTrip.has(id))
        console.log('story',id,JSON.stringify(h));
    }
  }
  return {arm,people:NPC.length,seekers:seekers.length,savers:savers.length,days,counters,events,stops,
    savingsMet:savers.filter(p=>p.goals.some(g=>g.k==='save'&&w.goalDone(p,g))).length,
    seen:seen.size,onTrip:onTrip.size,departed:departed.size,paid:paid.size,cashDelta:cash()-before,
    peak:Math.max(0,...visits.values()),first,earned};
}
