/* The planner has no map, player, timetable of other people or list of future events.
   Providers describe possible outcomes. Only the World can confirm them. */
function makePursuit(w) {
  const day=()=>Math.floor(w.now/1440);
  const state=p=>p.pursuit||(p.pursuit={});
  const report=(type,p,detail={})=>api.observe?.(type,p,detail);
  const unmet=p=>(p.goals||[]).filter(g=>!w.goalDone(p,g));
  const recent=(m,e)=>m.t<=w.now && e && e.t<=w.now && w.now-e.t<7*1440 && w.hold(m)>.08;

  // One tip per verb, favoring strong memories around this time.
  function leads(p) {
    const wants=unmet(p).filter(g=>g.k==='see');
    if(!wants.length)return [];
    const best=new Map();
    for(const m of p.mem) {
      if(!wants.some(g=>g.verb===m.verb))continue;
      const e=w.event(m.e);
      if(!recent(m,e))continue;
      const delta=(w.now-e.t)%1440;
      const offset=Math.min(delta,1440-delta);
      if(offset>180)continue;
      const quality=(.55+w.hold(m)*.6)*(1-offset/240);
      const prev=best.get(m.verb);
      if(!prev||quality>prev.quality)
        best.set(m.verb,{verb:m.verb,at:e.at.slice(),source:m.how,event:e.id,quality,duration:5});
    }
    return [...best.values()];
  }

  // After a first-hand success, some residents want to tell a particular friend.
  // Store a reference, never a copy of the global event or an invented encounter.
  function followUp(e) {
    if(!api.enabled||!api.social)return;
    for(const id of e.wit) {
      const p=w.get(id);
      if(!p.goals?.some(g=>g.k==='see'&&g.verb===e.verb)||
         !p.mem.some(m=>m.e===e.id&&m.how==='saw'))continue;
      const s=state(p);
      if(s.shared?.includes(e.verb)||s.pending)continue;
      const to=Object.keys(p.bonds).find(k=>p.bonds[k]>.25&&k!==e.who&&w.get(k)?.kind==='person');
      if(!to)continue;
      s.pending={event:e.id,to,verb:e.verb};
      report('followUp',p,s.pending);
    }
  }
  (w.on['*']??=[]).push(followUp);

  // Directed questions in a real encounter. Only share an actual memory.
  function exchange(speaker,listener) {
    const s=speaker.pursuit, next=s?.pending;
    if(next){
      const m=speaker.mem.find(x=>x.e===next.event);
      if(!m||!recent(m,w.event(next.event))){
        delete s.pending;
        w.dirty=1;
      }else if(next.to===listener.id){
        if(!listener.mem.some(x=>x.e===m.e)) {
          w.remember(listener,w.event(m.e),'told',w.hold(m)*.75,speaker.id);
          report('shared',speaker,next);
        }else report('alreadyKnew',speaker,next);
        (s.shared??=[]).push(next.verb);
        delete s.pending;
        w.dirty=1;
        return;
      }
    }
    const wants=unmet(listener).filter(g=>g.k==='see');
    if(!wants.length)return;
    const m=w.recall(speaker,(m,e)=>recent(m,e)&&wants.some(g=>g.verb===m.verb)
      && m.who!==listener.id && !listener.mem.some(q=>q.e===m.e),.12);
    if(!m)return;
    w.remember(listener,w.event(m.e),'told',w.hold(m)*.75,speaker.id);
    report('tip',listener,{from:speaker.id,event:m.e});
  }

  // Goal kinds describe utility, not places or scripts. A person can have several.
  const value={
    see:(p,g,o)=>o.verb===g.verb ? (.6+p.curious)*o.quality : 0,
    save:(p,g,o)=>o.pay>0 ? .65+Math.min(1,o.pay/(g.need-p.purse)) : 0
  };
  function choose(p,offers,minutes) {
    let best=null,score=.18;
    for(const g of unmet(p)){
      const history=p.pursuit?.attempts?.[JSON.stringify(g)];
      if(history && w.now>=history.at && w.now-history.at<120)continue;
      for(const o of offers) {
        if(!(o.travel>=0 && o.duration>0 && o.travel+o.duration<=minutes))continue;
        const benefit=value[g.k]?.(p,g,o)||0;
        const u=(g.weight??1)*benefit-.03*o.travel-.04*(history?.misses||0);
        if(u>score){best={...o,goal:g,score:u};score=u}
      }
    }
    return best;
  }

  function finish(p,choice,progress=false) {
    const s=state(p), key=JSON.stringify(choice.goal);
    const attempts=s.attempts||(s.attempts={});
    const success=progress||w.goalDone(p,choice.goal);
    attempts[key]={at:w.now,misses:success?0:Math.min(4,1+(attempts[key]?.misses||0))};
    w.dirty=1;
    report(success?'progress':'miss',p,choice);
  }

  const available=p=>p.pursuit?.shiftDay!==day();
  // Never spend the keeper's last working capital on casual help.
  const funded=(owner,pay)=>owner.purse-pay>=.75*(owner.purse0||0);
  function settle(p,job,worked) {
    const owner=w.get(job.employer);
    if(!owner||owner===p||!available(owner)||!available(p)||!(worked>=job.duration&&job.duration>0)
       ||!Number.isSafeInteger(job.pay)||job.pay<=0||!funded(owner,job.pay)||!w.pay(owner,p,job.pay))return false;
    state(owner).shiftDay=state(p).shiftDay=day();
    w.act('worked',{who:p.id,to:owner.id,at:p.at.slice(),see:6,loud:2,big:.16,data:{pay:job.pay}});
    report('paid',p,job);
    return true;
  }
  const api={leads,choose,exchange,finish,settle,available,funded,report,invites:true,enabled:true,social:true,observe:null};
  return api;
}
