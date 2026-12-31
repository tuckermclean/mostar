// Bridge between the town clock, bodies, wallets, and the decision engine.
let street,savedStreet;
function streetLifeSim(){
 const sites=ND.map(([x,z])=>({x,z})),edges=[];
 function point(x,z){return sites.push({x,z})-1}
 for(const {a,b} of SEG){
  const A=sites[a],B=sites[b],steps=Math.ceil(Math.hypot(B.x-A.x,B.z-A.z)/6);
  let prev=a;
  for(let i=1;i<=steps;i++){
   const next=i===steps?b:point(mix(A.x,B.x,i/steps),mix(A.z,B.z,i/steps));
   edges.push([prev,next]);prev=next;
  }
 }
 for(const s of sites)s.y=floorAt(s.x,s.z);
 function nearest(x,z,y,range=Infinity){
  let best=-1,dist=range**2;
  for(let i=0;i<sites.length;i++){
   const s=sites[i],d=(s.x-x)**2+(s.z-z)**2+(y==null?0:(s.y-y)**2);
   if(d<dist){dist=d;best=i}
  }
  return best;
 }
 // Counters and tables lie just off the street centreline.
 function connect(x,z){
  const node=nearest(x,z);
  if(Math.hypot(x-sites[node].x,z-sites[node].z)<1.7)return node;
  const i=point(x,z);sites[i].y=floorAt(x,z);edges.push([node,i]);return i;
 }
 const {profiles,resources,needs}=structuredClone(townTraits);
 const [adult,child,...free]=profiles,entities=[],bodies=[],sources=[];
 for(const p of [adult,child]){
  const residents=NPC.filter(n=>(ent(n).age<18)===(p===child));
  p.count=residents.length;p.homes=[0];
  for(const n of residents)entities.push(ent(n));
 }
 const humans=entities.length,ids=new Map(entities.map((p,i)=>[p.id,i]));
 const stalls=new Map(),products=resources.map(g=>g.key);
 for(const c of counters){
  const owner=ids.get(c.owner);
  if(owner==null||!c.sells.some(k=>products.includes(k)))continue;
  const site=connect(c.x,c.z);
  stalls.set(owner,{site,c});
  for(const [resource,key] of products.entries()){
   if(!key||!c.sells.includes(key))continue;
   const price=dishes[products[resource]].price;
   sources.push({site,owner,resource,price,daily:resources[resource].batch*Math.max(18,c.day(key))});
  }
 }
 const tables=new Set();
 for(const seat of PL.cafe)if(!tables.has(seat.tb)){
  connect(seat.x,seat.z);tables.add(seat.tb);
 }
 // Placement and anatomy are scene data. No destination or encounter is scripted.
 const cast=[
  {type:'cat',bs:'Mačka',homes:[[-26,1],[36,-60],[38,-113],[-87,68],[-45,7],[24,1]]},
  {type:'pigeon',bs:'Golub',lift:1.25,homes:[[-26,1],[-30,1],[26,1],[38,-60],[-46,7],[0,0],[38,-125],[-90,72]]}
 ];
 for(const [i,p] of free.entries()){
  const {type,bs,homes,lift=0}=cast[i];
  p.homes=homes.map(([x,z])=>nearest(x,z));
  for(let j=0;j<p.count;j++){
   const id=type+'/'+j,e=WORLD.add({id,kind:'animal',type,name:bs+' '+(j+1),at:[0,0,0],familiar:[]});
   bodies.push({e,lift,id:entities.length,index:j,yaw:j*2.4-1.1});
   entities.push(e);
  }
 }
 const engine=Neighbourhood.create({sites,edges,profiles,resources,needs,sources},WORLD.seed,
  {world:WORLD,feedback:true},decision);
 const {agents}=engine;
 for(const [owner,{c}] of stalls){
  const stock=new Map(engine.sources.filter(s=>s.owner===owner).map(s=>[products[s.resource],s]));
  c.available=key=>{
   const s=stock.get(key);
   return !s||s.stock>=resources[s.resource].batch;
  };
  c.release=key=>{
   const s=stock.get(key);
   if(s&&!engine.withdraw(s,resources[s.resource].batch))throw Error('unavailable batch');
  };
 }
 for(let i=0;i<humans;i++){
  const p=entities[i],a=agents[i];
  Object.defineProperty(a,'purse',{get:()=>p.purse,set:v=>p.purse=v});
  a.give=a.p.give*p.kind_;
 }
 const signature=[sites.length,...entities.map(e=>e.id)].join('|');
 const restored=savedStreet?.signature===signature&&engine.restore(savedStreet.state);
 let last=restored?savedStreet.last:WORLD.now,clock=restored?savedStreet.clock:0;
 function position(b,site){
  const s=sites[site],angle=b.index*2.4+b.id*.31,r=.42+.22*(b.index%4);
  const x=s.x+Math.cos(angle)*r,z=s.z+Math.sin(angle)*r;
  return [x,floorAt(x,z),z];
 }
 function describe(b){
  const a=agents[b.id];
  b.e.hunger=a.needs[0];
  b.e.familiar=entities.flatMap((e,i)=>a.ties[i]>.12?[e.id]:[]);
 }
 for(const [i,b] of bodies.entries()){
  const a=agents[b.id];
  b.e.at=position(b,a.site);
  if(restored){
   const {at,trip,yaw,action,reason}=savedStreet.motion[i];
   Object.assign(b,{trip,yaw});Object.assign(b.e,{at,action,reason});
  }
  describe(b);
 }
 savedStreet=null;
 const paint=animalRenderer(bodies);
 function decision(d){
  const e=entities[d.id],other=entities[d.other],b=bodies[d.id-humans];
  if(b){
   e.action=d.verb;e.reason=d.tag;
   if(d.verb==='move'){
    const to=position(b,d.to),from=e.at.slice();
    b.trip={from,to,t:0};b.yaw=Math.atan2(to[0]-from[0],to[2]-from[2]);
   }
   if(d.verb==='collect')b.peck=1.6;
  }
  if(d.verb==='give'||d.verb==='use'||d.verb==='collect'){
   const receiver=other||e;
   const event=WORLD.act(d.verb==='give'?'gave a portion':d.verb==='use'?'ate a portion':'picked up',
    {who:e.id,to:other?.id,at:e.at.slice(),see:4,loud:0,big:.1,data:{dish:resources[d.k].label,units:d.q}});
   if(receiver.kind==='person'){
    (receiver.sv??={}).lastMeal={at:WORLD.now,key:products[d.k],with:other?e.id:null,event:event.id};
    if(other){WORLD.bond(other,e,.03);other.touched=1}
   }else if(other)bodies[d.other-humans].peck=1.6;
  }else if(d.verb==='acquire'||d.verb==='take'){
   WORLD.act(d.verb==='take'?'took a portion':other===e?'set a portion aside':'bought a portion',
    {who:e.id,to:other.id,place:stalls.get(d.other).c.shop,at:e.at.slice(),see:3,loud:0,big:.1,
     data:{dish:resources[d.k].label,units:d.q}});
  }
 }
 function place(a){
  if(a.id>=humans)return null;
  const p=entities[a.id],n=BYID[p.id],stall=stalls.get(a.id);
  if(!n.out||n.mode==='cong'||n.task||fastingToday(p))return -1;
  if(stall?.c.open)return stall.site;
  return nearest(n.x,n.z,n.y,3.5);
 }
 function round(){
  where();
  const delta=WORLD.now-last;
  const elapsed=delta>=1?Math.min(72,delta/20):0;
  if(elapsed||delta<0)last=WORLD.now;
  engine.step({day:S.doy,elapsed,decay:.96**(elapsed/4),travel:true,place,open:s=>stalls.get(s.owner).c.open});
  for(const b of bodies)describe(b);
  WORLD.dirty=1;
 }
 // A meal beyond the engine can leave residue just as a 'use' decision can.
 function meal(event){
  const k=products.findIndex(key=>key&&dishes[key].bs===event.data.dish);
  const g=resources[k], [x,y,z]=event.at,site=nearest(x,z,y,4);
  if(site>=0&&g?.loss)engine.supply(site,g.residue,g.loss);
  for(const id of [event.who,...(event.verb==='ate'?[]:[event.to])]){
   const a=agents[ids.get(id)];
   if(a)a.needs[0]=0;
  }
 }
 for(const verb of ['ate','shared food','treated'])(WORLD.on[verb]??=[]).push(meal);
 const interval=6;
 function advance(dt,t){
  clock+=dt;
  for(const b of bodies){
   b.peck=Math.max(0,(b.peck||0)-dt);
   if(!b.trip)continue;
   const tr=b.trip,u=clamp((tr.t+=dt)/5.6);
   const x=mix(tr.from[0],tr.to[0],u),z=mix(tr.from[2],tr.to[2],u);
   b.e.at=[x,floorAt(x,z)+b.lift*Math.sin(PI*u),z];
   if(u>=1)b.trip=null;
  }
  if(clock>=interval){clock%=interval;round()}
  paint(t);
 }
 function save(){
  return {signature,clock,last,state:engine.save(),
   motion:bodies.map(b=>({at:b.e.at.slice(),trip:b.trip,yaw:b.yaw,action:b.e.action,reason:b.e.reason}))};
 }
 if(!restored){where();last=WORLD.now;round()}
 paint(0);
 return {advance,save,engine,entities,bodies,sites};
}
