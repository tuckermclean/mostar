// Run in a fresh built town. Stage an unseen theft, then let the real owner catch up.
()=>{
  const m=window.__m,{WORLD:w,ME,YOU,LAW}=m;
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  m.start();
  m.goTo('West gate');
  const street={x:ME.x,y:ME.y,z:ME.z};
  const b=m.RIDE.find(q=>w.get(q.t.owner).kind_<=.5&&Math.hypot(q.x-ME.x,q.z-ME.z)>9),t=b.t;
  const owner=w.get(t.owner),n=m.BYID[owner.id];
  const say=()=>document.querySelector('#say i')?.textContent;
  const click=(actions,label)=>{
    const action=actions.find(([name])=>name===label);
    check(action,'Missing '+label+' in '+actions.map(a=>a[0]));
    action[1]();
  };
  // Isolate this interaction from other bystanders. No introduction or prior bond.
  for(const p of m.NPC)p.out=false;
  check(!owner.met&&!w.bond(owner,YOU),'expected strangers');
  m.getOn(b);
  check(t.taken&&!t.taken.known,'theft should be unseen');
  // Move the bike away from home, then put the owner in clear view.
  Object.assign(ME,street);
  b.x=ME.x;b.z=ME.z;
  check(Math.hypot(b.x-t.home[0],b.z-t.home[1])>9,'too near home');
  Object.assign(n,{x:ME.x+1,y:ME.y,z:ME.z,task:null,mode:'spot',here:null,out:true});
  for(let i=0;i<25&&!LAW.face;i++)m.people(.05,i*.05,ME,{rain:0});
  check(LAW.face?.n===n,'owner did not catch rider');
  const before=w.bond(owner,YOU);
  click(m.acts(),'Give it back');
  const warning=say(),after=w.bond(owner,YOU);
  check(!t.taken&&!t.held,'bike was not returned');
  ME.yaw=Math.atan2(ME.x-n.x,ME.z-n.z);
  click(m.acts(),'Ask '+owner.name);
  const reply=say();

  check(!t.lent,'owner lent the bike immediately: '+reply);
  check(reply.includes('again'),'owner did not refer to the incident');
  check(before<after&&after<0,'return should only partly repair trust');
  check(!owner.met,'recognition is independent of introductions');
  click(m.options(n),'Borrow the bicycle');
  check(!t.lent,'conversation option bypassed refusal');
  ME.yaw=Math.atan2(n.x-ME.x,n.z-ME.z);
  m.talk();
  check(w.bond(owner,YOU)===after,'small talk bypassed wariness');
  const greeting=say();
  check(greeting.includes('face'),'missing recognition before introduction');
  Object.assign(n,{task:null,talk:0,lk:null,chat:null,mode:'spot',x:ME.x+4,z:ME.z,y:ME.y,yaw:-Math.PI/2});
  m.people(.05,10,ME,{rain:0});
  check(n.lk?.x===ME.x&&n.lk?.z===ME.z,'wary owner did not glance over');
  return {owner:m.full(owner),warning,before,after,reply,greeting};
}
