// The batch runner and the street both advance this engine one decision at a time.
// Scenario profiles describe capabilities. Labels never enter a bid.
const Neighbourhood=(()=>{
function routes(data,level){
 const n=data.sites.length, adj=Array.from({length:n},()=>[]);
 for(const [a,b,k=0] of data.edges)if(level>=k){adj[a].push(b);adj[b].push(a)}
 const next=[],dist=[];
 for(let i=0;i<n;i++){
  const row=dist[i]=Array(n).fill(Infinity),via=next[i]=[],queue=[i];
  row[i]=0;
  for(const x of queue)for(const y of adj[x])if(row[y]===Infinity){
   row[y]=row[x]+1;via[y]=x===i?y:via[x];queue.push(y);
  }
 }
 return {adj,dist,next};
}

// Draws keyed to agent, tick and option keep counterfactuals aligned after divergence.
function noise(t,a,b){
 let x=Math.imul(t+1,0x9e3779b1)^Math.imul(a+1,0x85ebca6b)^Math.imul(b+1,0xc2b2ae35);
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
function expectation(a,site,need,others,recognise){
 let v=need*a.map[site];
 if(recognise)for(const b of others)v=Math.max(v,need*a.ties[b.id]);
 return v;
}

function create(data,seed,cfg={},record=null){
 const w=cfg.world??makeWorld(seed),level=cfg.level??7,learn=level>=3,recognise=level>=5&&!cfg.noTies;
 const count=data.needs.length,goods=data.resources,plans=new Map(),agents=[];
 const sites=data.sites.map((_,i)=>({i,here:[],loose:goods.map(()=>0),sources:[],danger:0}));
 const sources=data.sources.map((s,i)=>{
  const obj={...s,i,stock:0,active:false};sites[s.site].sources.push(obj);return obj;
 });
 const total=data.profiles.reduce((sum,p)=>sum+p.count,0);
 data.profiles.forEach((p,group)=>{
  if(!plans.has(p.mobility))plans.set(p.mobility,routes(data,p.mobility));
  for(let j=0;j<p.count;j++){
   const id=agents.length,r=w.rng('agent/'+id),site=p.homes[j%p.homes.length];
   const a={id,kind:'agent',group,p,site,purse:p.money,route:plans.get(p.mobility),
    duty:sources.find(s=>s.owner===id),needs:p.rate.map(()=>15+r()*45),
    rate:p.rate.map(v=>v*(.85+.3*r())),give:p.give*(.25+.75*r()),
    carry:goods.map(()=>0),load:0,mem:data.needs.map(()=>new Float64Array(sites.length)),
    ties:new Float64Array(total),givers:new Map(),travel:0,relief:0,helped:new Set(),departed:-2,previous:-1};
   if(id===cfg.subject&&cfg.generosity!==undefined)a.give=cfg.generosity;
   agents.push(a);sites[site].here.push(a);
  }
 });
 const money=()=>agents.reduce((sum,a)=>sum+a.purse,0);
 let initial=money();
 const supplied=goods.map(()=>0),consumed=goods.map(()=>0),discarded=goods.map(()=>0);
 const pairs=new Set(),days=[],probe=[];
 const order=agents.slice(),N=agents.length;
 const fresh=()=>({moved:0,gained:0,lack:0,exposed:0,atRisk:0,gifts:0,repeat:0,subject:0,
   tips:0,takes:0,sales:0,waste:0,supply:0,spent:0,approach:0,reversed:0,
   groups:data.profiles.map(()=>({moved:0,gained:0,lack:0,got:0,missing:0})),
   relieved:data.needs.map(()=>0),unmet:data.needs.map(()=>0)});
 let tick,day,hour,m,signal=0;
 function move(a,to){
  const from=sites[a.site],dest=sites[to];
  if(a.route.dist[a.site][to]!==1)throw Error('invalid move');
  from.here.splice(from.here.indexOf(a),1);dest.here.push(a);
  from.danger-=a.p.signal;dest.danger+=a.p.signal;
  if(a.departed===tick-1&&a.previous===to)m.reversed++;
  a.previous=a.site;a.departed=tick;
  m.moved++;m.groups[a.group].moved++;a.travel++;a.site=to;
 }
 for(const a of agents)sites[a.site].danger+=a.p.signal;
 function effect(a,k,q){
  const g=goods[k],d=g.need,amount=Math.min(a.needs[d],a.p.gain[k]*q);
  if(!(amount>0&&q>0))throw Error('invalid relief');
  a.needs[d]-=amount;a.relief+=amount;m.gained+=amount;
  m.groups[a.group].gained+=amount;m.relieved[d]+=amount;consumed[k]+=q;
  return amount;
 }
 function balance(){
  if(money()!==initial||agents.some(a=>a.purse<0||!Number.isSafeInteger(a.purse)))throw Error('cash drift');
  const remaining=goods.map(()=>0);
  function check(k,n){
   if(!Number.isSafeInteger(n)||n<0)throw Error('invalid stock');remaining[k]+=n;
  }
  for(const s of sources)check(s.resource,s.stock);
  for(const site of sites)site.loose.forEach((v,k)=>check(k,v));
  for(const a of agents){
   if(a.load!==a.carry.reduce((x,y)=>x+y,0)||a.load>a.p.capacity)throw Error('invalid inventory');
   if(!a.needs.every(x=>x>=0&&x<=100))throw Error('invalid state');
   a.carry.forEach((v,k)=>check(k,v));
  }
  for(let k=0;k<goods.length;k++)
   if(supplied[k]!==remaining[k]+consumed[k]+discarded[k])throw Error('balance '+k);
  return remaining;
 }
 function expire(k,v){discarded[k]+=v;m.waste+=v}
 function dawn(){
  for(const a of agents){a.load=0;a.carry.forEach((v,k)=>{expire(k,v);a.carry[k]=0})}
  for(const s of sites)s.loose.forEach((v,k)=>{expire(k,v);s.loose[k]=0});
  for(const s of sources){
   expire(s.resource,s.stock);
   s.stock=Math.round(s.daily*(cfg.supply??1));supplied[s.resource]+=s.stock;m.supply+=s.stock;
  }
 }
 function turn(a){
  const p=a.p,origin=a.site,here=sites[origin],links=a.route.adj[origin],base=tick+seed*100003;
  const duty=a.duty?.active?a.duty:null;
  const risk=p.risk*signal,pressure=Math.max(...a.needs)/100;
  let best=-Infinity,verb,who,k,q,via,second=-Infinity,alt,tag,slot=0;
  function bid(u,action,target=null,kind=null,units=0,to=origin,why=''){
   const draw=noise(base,a.id,++slot);
   const score=level===1?draw:u+.035*draw;
   if(score>best){
    second=best;alt=verb;best=score;verb=action;who=target;k=kind;q=units;via=to;tag=why;
   }else if(score>second){second=score;alt=action}
  }
  const danger=risk*(here.danger-p.signal);
  let remain=.09;
  if(cfg.consistent)for(let d=0;d<count;d++){
   const local=expectation({map:a.mem[d],ties:a.ties},origin,a.needs[d]/100,here.here,recognise);
   remain=Math.max(remain,local-.12);
  }
  bid(remain-danger,'stay',null,null,0,origin,remain>.09?'expectation':'');
  // Observation is local. Remember the availability, not an oracle for future stock.
  function inspect(place,local){
   const site=sites[place];
   let potential=0;
   if(learn&&local)for(const row of a.mem)row[place]*=.52;
   for(let i=0;i<goods.length;i++){
    const g=goods[i],d=g.need,y=p.gain[i],need=a.needs[d];
    if(!y||need<1)continue;
    const weight=need/100;
    if(local&&a.carry[i]){
     const used=Math.min(p.portion,a.carry[i],Math.ceil(need/y));
     const loss=Math.min(used-1,g.loss);
     bid(weight+.2*Math.min(1,(used-loss)*y/need)-danger,'use',null,i,used);
    }
    if(site.loose[i]){
     const units=Math.min(p.portion,site.loose[i],Math.ceil(need/y));
     if(learn)a.mem[d][place]=1;
     if(local)bid(weight+.16-danger,'collect',null,i,units);
     potential=Math.max(potential,weight+.09);
    }
   }
   for(const s of site.sources){
    const i=s.resource,g=goods[i],d=g.need;
    if(!s.active||(s.owner!=null&&!site.here.includes(agents[s.owner]))||!s.stock||!p.gain[i]||a.carry[i]||a.load>=p.capacity)continue;
    const owned=s.owner===a.id||s.owner==null;
    const price=owned?0:s.price;
    if(!owned&&!p.access)continue;
    const units=Math.min(s.stock,g.batch,p.capacity-a.load);
    if(units<g.batch&&price)continue;
    const need=a.needs[d]/100;
    if(price<=a.purse){
     if(learn)a.mem[d][place]=.87;
     const appeal=need-.10-price*.008;
     if(local)bid(appeal-danger,'acquire',s,i,units);
     potential=Math.max(potential,appeal);
    }
    // Only physically accessible stock is a candidate. Taking risks a confrontation.
    if(!owned&&price>0&&local){
     const cost=.24+.03*Math.min(6,site.here.length)+(level>=6?p.property:0);
     bid(need-cost-danger,'take',s,i,units);
    }
   }
   return potential;
  }
  inspect(origin,true);
  if(level>=6&&a.give&&a.load){
   for(const b of here.here)if(a!==b){
    for(let i=0;i<goods.length;i++)if(a.carry[i]&&b.p.gain[i]){
     const d=goods[i].need;
     // Others' state is only observed as a coarse signal.
     const distress=Math.floor(b.needs[d]/25)/4;
     if(distress<.5)continue;
     const amount=Math.min(a.carry[i],b.p.portion,Math.ceil(25/b.p.gain[i]));
     const cost=.07+amount/a.load*a.needs[d]/100;
     bid(a.give*distress-cost-danger,'give',b,i,amount);
    }
   }
  }
  // Only observed neighbours, decaying maps and identified individuals can attract a move.
  if(!a.fixed&&(!duty||origin!==duty.site)){
   for(const to of links){
    const site=sites[to];
    if(duty&&a.route.next[origin][duty.site]!==to)continue;
    const seen=inspect(to,false);
    let expected=0,reason='explore';
    for(let d=0;d<count;d++){
     const need=a.needs[d]/100;
     const known=expectation({map:a.mem[d],ties:a.ties},to,need,site.here,recognise);
     if(known>expected){
      expected=known;reason=known>need*a.mem[d][to]?'familiar':'memory';
     }
    }
    const curiosity=.015+noise(base,a.id,1000+to)*.12+.04*pressure;
    let value=Math.max(seen-.07,expected-.12,curiosity);
    if(value===curiosity)reason='explore';else if(value===seen-.07)reason='visible';
    if(duty){value=5;reason='duty'}
    bid(value-risk*site.danger,'move',null,null,0,to,reason);
   }
   if(learn&&!duty){
    for(let d=0;d<count;d++){
     const row=a.mem[d];
     for(let j=0;j<row.length;j++){
      if(row[j]<.16)continue;
      const hops=a.route.dist[origin][j],step=a.route.next[origin][j];
      if(hops<=1||!Number.isFinite(hops))continue;
      bid(row[j]*a.needs[d]/100-.09*hops-risk*sites[step].danger,'move',null,null,0,step,'memory');
     }
    }
   }
  }
  let relieved=0,lead=null;
  if(tag==='familiar'){
   // Attribute a choice to the strongest cue at decision time, before anyone moves.
   for(const b of sites[via].here)if(lead===null||a.ties[b.id]>a.ties[lead])lead=b.id;
  }
  if(verb==='move'){
   move(a,via);
   // A physical body is unavailable for exchanges until it arrives.
   if(frame?.travel){sites[via].here.pop();sites[via].danger-=p.signal}
   if(tag==='familiar')m.approach++;
  }else if(verb==='use'){
   a.carry[k]-=q;a.load-=q;
   const g=goods[k],loss=Math.min(q-1,g.loss);
   if(loss){
    here.loose[g.residue]+=loss;
    supplied[k]-=loss;supplied[g.residue]+=loss;
   }
   relieved=effect(a,k,q-loss);
  }else if(verb==='collect'){
   here.loose[k]-=q;relieved=effect(a,k,q);
  }else if(verb==='give'){
   a.carry[k]-=q;a.load-=q;
   relieved=effect(who,k,q);
   const pair=a.id*N+who.id;
   if(pairs.has(pair))m.repeat++;
   pairs.add(pair);m.gifts++;a.helped.add(who.id);
   if(a.id===cfg.subject)m.subject++;
   m.groups[who.group].got++;
   who.givers.set(a.id,[origin,goods[k].need]);
   if(who.pending===a.id)who.pending=null;
   if(recognise)who.ties[a.id]=Math.min(1.5,who.ties[a.id]+.8);
   if(learn)who.mem[goods[k].need][origin]=1;
  }else if(verb==='acquire'||verb==='take'){
   if(verb==='take')m.takes++;
   else if(who.owner!=null&&who.owner!==a.id&&who.price){
    if(!w.pay(a,agents[who.owner],who.price))throw Error('payment');
    m.sales++;m.spent+=who.price;
    if(recognise)a.ties[who.owner]=Math.min(1,a.ties[who.owner]+.18);
   }
   who.stock-=q;a.carry[k]+=q;a.load+=q;
  }
  if(cfg.feedback){
   if(a.pending!=null&&!(verb==='acquire'&&who.owner===a.pending))a.ties[a.pending]*=.5;
   a.pending=lead;
  }
  if(record)record({tick,lead,id:a.id,origin,to:via,verb,tag,other:verb==='give'?who.id:who?.owner,
   k,q,relieved,best,second,alt,needs:[...a.needs],load:a.load,purse:a.purse});
 }
 function exchange(){
  for(const s of sites)for(const b of s.here)if(b.p.communicate)
   for(const a of s.here)if(a!==b&&a.p.communicate){
    for(let d=0;d<count;d++)if(b.needs[d]>=50){
     const row=a.mem[d],dest=b.mem[d];
     let i=-1;
     for(let j=0;j<row.length;j++)if(row[j]>.72&&dest[j]<.25&&(i<0||row[j]>row[i]))i=j;
     if(i>=0){dest[i]=.7*row[i];m.tips++}
    }
   }
 }
 // A host can supply positions and opening times. Without a host, days
 // consist of 48 twenty-minute turns and all motion is instantaneous.
 let cursor=0,frame;
 function step(host=null){
  frame=host;
  tick=cursor++;
  const nextDay=host?.day??Math.floor(tick/48),newDay=nextDay!==day;
  day=nextDay;hour=tick%48;
  const elapsed=host?.elapsed??1;
  if(newDay){
   m=fresh();
   if(!host)days.push(m);
   dawn();
  }
  signal=level<4||cfg.risk==='off'?0:cfg.risk==='pulse'&&(day<5||day>=9)?0:.7;
  if(!host)w.now=day*1440+300+hour*20;
  else {
   for(const s of sites){s.here.length=0;s.danger=0}
   for(const a of agents){
    const location=host.place(a);
    a.fixed=location!=null;
    if(a.fixed)a.site=location;
    if(a.site<0)continue;
    sites[a.site].here.push(a);sites[a.site].danger+=a.p.signal;
   }
   // Outside transactions may have occurred since the previous round.
   initial=money();
  }
  for(const s of sources)s.active=host?host.open(s):hour>=s.hours[0]&&hour<s.hours[1];
  for(const a of agents){
   for(let d=0;d<count;d++)a.needs[d]=Math.min(100,a.needs[d]+a.rate[d]*elapsed);
   if(learn&&(host?elapsed>0:hour%4===0)){
    const decay=host?.decay??.96;
    for(const row of a.mem)for(let j=0;j<row.length;j++)row[j]*=decay;
   }
   if(recognise&&newDay)for(let j=0;j<N;j++)a.ties[j]*=.8;
  }
   // Random serial execution prevents two agents claiming the same unit.
   for(let i=N-1;i;i--){
    const j=Math.floor(noise(seed,tick,i)*(i+1));
    const a=order[i];order[i]=order[j];order[j]=a;
   }
   for(const a of order)if(a.site>=0)turn(a);
   if(level>=7)exchange();
   for(const a of agents){
    if(a.site<0)continue;
    if(a.p.risk){m.atRisk++;if(sites[a.site].danger>0)m.exposed++}
    m.lack+=a.needs[0];m.groups[a.group].lack+=a.needs[0];
    for(let d=0;d<count;d++)m.unmet[d]+=a.needs[d];
   }
  if(host||hour===47)balance();
 }
 // Transfers from outside (for example, a portion of a purchased item).
 function supply(site,k,n,recipient=null){
  if(!Number.isInteger(n)||n<=0||!goods[k])throw Error('invalid supply');
  if(recipient){
   if(recipient.load+n>recipient.p.capacity)return false;
   recipient.load+=n;recipient.carry[k]+=n;
  }else sites[site].loose[k]+=n;
  supplied[k]+=n;
  return true;
 }
 // An external actor can take a batch from exactly the same stock.
 function withdraw(s,n){
  if(!Number.isInteger(n)||n<=0||s.stock<n)return false;
  s.stock-=n;consumed[s.resource]+=n;
  return true;
 }
 function result(){
 // Separate choice probe. The same two options, held at equal travel cost and risk.
 for(const a of agents)for(const [id,[site,d]] of a.givers){
  const familiar=agents[id];
  const state={map:[a.mem[d][site],0],ties:a.ties};
  const past=expectation(state,0,1,[],true);
  probe.push([a.id,id,expectation(state,1,1,[familiar],true)-past,
   expectation(state,1,1,[familiar],false)-past]);
 }
 return {days,probe,distinct:pairs.size,reach:agents[cfg.subject??0].helped.size,
  final:balance(),supplied,discarded,consumed,initial};
 }
 // Only decision state crosses a save boundary. Balances restart with the
 // restored stock as input. The host owns the clock, bodies and wallets.
 const sparse=row=>{
  const out=[];
  for(let i=0;i<row.length;i++)if(row[i])out.push([i,row[i]]);
  return out;
 };
 function save(){
  return {cursor,day,order:order.map(a=>a.id),stock:sources.map(s=>s.stock),
   loose:sites.flatMap(s=>s.loose.some(Boolean)?[[s.i,s.loose.slice()]]:[]),
   agents:agents.map(a=>[a.site,a.needs.slice(),a.carry.slice(),a.mem.map(sparse),sparse(a.ties),a.pending??null])};
 }
 function restore(snapshot){
  if(cursor||!snapshot||snapshot.agents.length!==N||snapshot.stock.length!==sources.length)return false;
  cursor=snapshot.cursor;day=snapshot.day;m=fresh();
  snapshot.order.forEach((id,i)=>order[i]=agents[id]);
  sources.forEach((s,i)=>{s.stock=snapshot.stock[i];supplied[s.resource]+=s.stock});
  for(const [i,row] of snapshot.loose)row.forEach((n,k)=>{if(n)supply(i,k,n)});
  for(const [i,[site,needs,carry,maps,ties,pending]] of snapshot.agents.entries()){
   const a=agents[i];
   a.site=site;a.needs=needs.slice();a.pending=pending;
   carry.forEach((n,k)=>{if(n)supply(null,k,n,a)});
   maps.forEach((row,d)=>{for(const [j,v] of row)a.mem[d][j]=v});
   for(const [j,v] of ties)a.ties[j]=v;
  }
  return true;
 }
 return {step,result,agents,sites,sources,supply,withdraw,save,restore};
}
return {create,routes,expectation};
})();
