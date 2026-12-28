/* Town adapter. The daily plan remains the fallback and the hard deadline.
   Enter and leave via the same routes as an ordinary walk. */
const pursuit=makePursuit(WORLD);
const optionalTime=new Set(['walk','cafe','bench','market','step','play','swim']);
const freeToGo=n=>!n.task&&!n.chat&&!(n.talk>0)&&!n.rainHome&&!n.outing
  && n.mode==='spot';
const remaining=n=>Math.min(1440,n.nt)-S.min;

function localOffers(n,p) {
  const offers=[];
  for(const lead of pursuit.leads(p)) {
    const [x,,z]=lead.at;
    const distance=q=>Math.hypot(x-q[0],z-q[1]);
    // Use the nearest public vantage, including the pavement outside each shop.
    // Some events are only visible from a few metres away.
    const fronts=SHOPS.map(({h,e})=>[...h.at(0,2.35),h.yaw+PI,1,1,1,e.id]);
    const spot=PL.way.concat(fronts).reduce((a,b)=>distance(a)<distance(b)?a:b);
    if(distance(spot)>35)continue;
    const r=WORLD.rng(p.id+'@'+WORLD.now+'@'+lead.event);
    offers.push({...lead,spot,pl:wayPlace(spot,r)});
  }
  // Short, paid help is advertised by open shops within sight.
  if(n.out&&p.age>=18&&pursuit.available(p)&&p.goals.some(g=>g.k==='save'&&!WORLD.goalDone(p,g))){
    for(const shop of SHOPS) {
      const keeper=shop.who;
      if(!keeper||keeper===n||!keeper.here||keeper.here.k!=='work')continue;
      const pay=12,owner=ent(keeper);
      if(!pursuit.available(owner)||!pursuit.funded(owner,pay)||shop.helper)continue;
      if(Math.hypot(n.x-keeper.x,n.z-keeper.z)>32)continue;
      const h=shop.h,pl=place('walk',...h.at(0,1.6),{yaw:h.yaw+PI,pose:1});
      if(!clearLine([n.x,n.y,n.z],[pl.x,h.fy,pl.z]))continue;
      offers.push({pl,shop,employer:owner.id,pay,duration:15});
    }
  }
  return offers;
}
const travelMinutes=(n,pl)=>lenOf(walkWay(n.here||herePlace(n),pl,n.off))/(n.sp*60);
function departForGoal(n,choice) {
  const a={k:'walk',pl:choice.pl};
  if(choice.shop)choice.shop.helper=n.id;
  n.outing={choice,worked:0,last:WORLD.now};
  setOut(n,a);
  pursuit.report('depart',ent(n),choice);
}
function tryGoal(n,a) {
  if(!pursuit.enabled||!optionalTime.has(a.k)||!n.here||!freeToGo(n)||remaining(n)<5)return false;
  const p=ent(n);
  WORLD.now=S.doy*1440+S.min;
  const offers=localOffers(n,p);
  if(!offers.length)return false;
  for(const o of offers)o.travel=travelMinutes(n,o.pl);
  const choice=pursuit.choose(p,offers,remaining(n));
  if(!choice)return false;
  // A friend already here can accept or decline, without touching their next appointment.
  if(choice.spot&&pursuit.social&&pursuit.invites) {
    for(const id of Object.keys(p.bonds)) {
      const m=BYID[id];
      if(!m||!freeToGo(m)||!m.here||!optionalTime.has(m.act?.k)||!m.out||
         !n.out||Math.hypot(m.x-n.x,m.z-n.z)>4||Math.abs(m.y-n.y)>2||
         WORLD.bond(p,ent(m))<.25||!clearLine([n.x,n.y,n.z],[m.x,m.y,m.z]))continue;
      const r=WORLD.rng(n.id+'/'+id+'/'+WORLD.now);
      const pl=wayPlace(choice.spot,r);
      if(remaining(m)<travelMinutes(m,pl)+choice.duration||r()>ent(m).chatty)continue;
      departForGoal(m,{pl,guestOf:n.id,event:choice.event,duration:choice.duration});
      pursuit.report('accepted',ent(m),{from:n.id});
      break;
    }
  }
  departForGoal(n,choice);
  return true;
}
function endOuting(n,cancel=false) {
  const o=n.outing;
  if(!o)return;
  const c=o.choice;
  if(c.shop?.helper===n.id)c.shop.helper=null;
  if(!cancel&&c.goal)pursuit.finish(ent(n),c,o.paid);
  n.outing=null;
}
function checkOuting(n) {
  const o=n.outing,c=o.choice;
  WORLD.now=S.doy*1440+S.min;
  const dt=WORLD.now-o.last;
  o.last=WORLD.now;
  if(n.act?.pl!==c.pl||n.task||n.rainHome||dt<0){endOuting(n,true);return}
  if(c.shop&&c.shop.who.here?.k!=='work'){
    endOuting(n);
    if(S.min<n.nt)setOut(n,n.plan[n.pi]);
    return;
  }
  if(n.here===c.pl){
    if(o.started===undefined){o.started=WORLD.now;pursuit.report('arrive',ent(n),c)}
    else if(c.shop&&!o.paid&&S.min<=n.nt&&!(n.talk>0)&&!n.chat){
      o.worked+=Math.max(0,dt);
      if(o.worked>=c.duration){
        where();
        o.paid=pursuit.settle(ent(n),c,o.worked);
        endOuting(n);
        if(S.min<n.nt)setOut(n,n.plan[n.pi]);
        return;
      }
    }
  }
  if(S.min>=n.nt)endOuting(n);
}

// Occasional questions and replies even when the camera is elsewhere.
// Group co-residents at home and nearby pedestrians. No access to global news.
let contactTick=-1;
function backgroundContacts(){
  if(!pursuit.social)return;
  const now=S.doy*1440+S.min,slot=Math.floor(now/10);
  if(slot===contactTick)return;
  contactTick=slot;
  if(S.min<420||S.min>=1320)return;
  WORLD.now=now;
  const groups=new Map();
  for(const n of NPC){
    if(n.task||n.chat||n.talk>0||n.trip||!n.here)continue;
    const p=ent(n),home=n.here===n.home && p.hid;
    if(!home&&(!n.out||!optionalTime.has(n.act?.k)))continue;
    const key=home||Math.floor(n.x/5)+','+Math.floor(n.z/5);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(n);
  }
  for(const group of groups.values()){
    if(group.length<2)continue;
    for(let i=0;i<group.length;i++){
      const a=group[i],b=group[(i+1+slot%(group.length-1))%group.length];
      if(a.out&&(Math.hypot(a.x-b.x,a.z-b.z)>4||Math.abs(a.y-b.y)>2||
        !clearLine([a.x,a.y,a.z],[b.x,b.y,b.z])))continue;
      if(h2(a.i,slot)<.08+.28*ent(a).chatty)pursuit.exchange(ent(a),ent(b));
    }
  }
}
