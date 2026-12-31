/* World atlas. Build a read-only index on demand, while the town is paused.
   Streets and landmarks are map records only. Never add them to the simulation. */
function initAtlas(){
 const dialog=$('atlas'),search=$('atlasSearch'),filter=$('atlasKind'),list=$('atlasList'),
       content=$('atlasContent'),mobile=matchMedia('(max-width:820px)');
 const sections={person:'People',animal:'Animals',home:'Homes',shop:'Shops',thing:'Things',dish:'Food',place:'Places',event:'Events',body:'Institutions'};
 const single={person:'Person',animal:'Animal',home:'Home',shop:'Shop',thing:'Thing',dish:'Dish',place:'Place',event:'Event',body:'Institution'};
 const nouns={sto:'table',klupa:'bench',lampa:'lamp',trafika:'kiosk',mačka:'cat',čamac:'boat'};
 const text=v=>esc(String(v)),attr=v=>text(v).replaceAll('"','&quot;');
 const fold=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
 const capWord=s=>s.charAt(0).toUpperCase()+s.slice(1);
 const money=v=>v.toLocaleString('en-GB')+' din';
 const time=t=>dateOf(Math.floor(t/1440))+' · '+fmt(t%1440);
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
 const here=()=>[ME.x,ME.y,ME.z];
 const state=n=>n.task?.k||(n.chat?'Chatting':n.talk>0?'Talking':n.trip?'Walking':n.act?.k||n.mode);
 let records,groups,results,limit,current,history,now,net;
 const network=$('network');
 const label=id=>records.get(id)?.name||id;
 function indexTown(){
  now=S.doy*1440+S.min;
  records=new Map();
  groups=Object.fromEntries(Object.keys(sections).map(k=>[k,[]]));
  const shops=new Map(SHOPS.map(s=>[s.e.id,s]));
  const vehicles=new Map([...RIDE,...CARS].filter(v=>v.t).map(v=>[v.t.id,v]));
  function add(e,kind,name,sub,at,extra=''){
   const r={id:e.id,e,kind,name,sub,at,extra};
   records.set(r.id,r);
   groups[kind].push(r);
   return r;
  }
  for(const e of WORLD.ents.values()){
   if(e.kind==='person'){
    const n=BYID[e.id],car=vehicles.get(e.at_wheel);
    const pos=e===YOU?here():n?[n.x,n.y,n.z]:car?[car.x,car.y,car.z]:e.at;
    const role=e===YOU?'Player':LORE.job[e.job]?.[0]||e.job||'Resident';
    const home=e===YOU?HOMEA.a?.label:e.home;
    add(e,e.kind,e===YOU?'You':full(e),[capWord(role),home].filter(Boolean).join(' · '),pos);
   }else if(e.kind==='animal')add(e,e.kind,e.name,capWord(e.type),e.at);
   else if(e.kind==='home')add(e,e.kind,e.label,'Home',e.at);
   else if(e.kind==='shop'){
    const shop=shops.get(e.id);
    const r=add(e,e.kind,TRADES[e.type]?.en||capWord(e.type),e.name||e.id,e.at,e.type);
    r.home=shop?.h.addr?.hid;r.open=shop?.open;r.helper=shop?.helper;
   }else if(e.kind==='thing'){
    const en=PRICE[e.type]?.[2]||nouns[e.type]||e.type;
    const v=vehicles.get(e.id);
    add(e,e.kind,capWord(en),e.id,v?[v.x,v.y,v.z]:e.at,[e.type,PRICE[e.type]?.[1],e.why].join(' '));
   }else add(e,'body',e.name||e.id,'Institution',e.at);
  }
  // The grill is a free-standing counter, outside the generated shop buildings.
  for(const c of counters){
   const r=records.get(c.shop)||add({id:c.shop,owner:c.owner,type:'grill'},'shop',c.name,'Bridge lane',[c.x,c.y,c.z]);
   r.open=c.open;r.menu=c.menu;
   r.extra+=' '+r.menu.map(k=>'food '+dishes[k].bs+' '+dishes[k].en).join(' ');
  }
  for(const [key,d] of Object.entries(dishes)){
   add({id:'dish/'+key,...d},'dish',d.bs,d.en,null,'food '+key);
  }
  for(const r of groups.thing){
   const e=r.e;
   if(e.held&&records.get(e.held)?.at)r.at=records.get(e.held).at;
   r.sub=[label(e.owner),e.id].filter(Boolean).join(' · ');
  }
  for(const [name,surface,width,line] of ST){
   const [x,z,y]=line[Math.floor(line.length/2)];
   add({id:'street/'+name,name,surface,width,line},'place',name,'Street',[x,y,z]);
  }
  for(const [x,z,radius,name] of PLACES){
   add({id:'landmark/'+name,name,radius},'place',name,'Landmark',[x,gH(x,z),z]);
  }
  for(const e of [...WORLD.log].reverse()){
   add(e,'event',capWord(e.verb),[label(e.who),time(e.t)].join(' · '),e.at,
    [label(e.to),label(e.data?.thing),e.data?.thing].join(' '));
  }
  for(const r of records.values()){
   const e=r.e;
   r.key=fold([r.id,r.name,r.sub,r.extra,label(e.owner),label(e.shop),e.hid,e.data?.dish].join(' '));
  }
  const cmp=new Intl.Collator('bs',{numeric:true});
  for(const [k,group] of Object.entries(groups))if(k!=='event')
   group.sort((a,b)=>cmp.compare(a.name,b.name)||cmp.compare(a.sub,b.sub));
 }
 const link=(id,title=label(id))=>records.has(id)?
  `<button class="link" data-ref="${attr(id)}">${text(title)}</button>`:text(title||'—');
 const row=(key,value)=>`<div class="row"><span>${text(key)}</span><span>${value}</span></div>`;
 const entry=(left,right='')=>`<div class="entry"><div>${left}</div><small>${right}</small></div>`;
 const section=(title,body)=>body?`<section><h2>${text(title)}</h2>${body}</section>`:'';
 const columns=(a,b)=>`<div class="columns"><div>${a}</div><div>${b}</div></div>`;
 const items=(arr,render)=>arr.map(render).join('');
 const pct=x=>Math.round(x*100)+'%';
 const recordsOf=(type,fn)=>groups[type].filter(({e})=>fn(e));
 const eventLink=e=>link(e.id,capWord(e.verb)+' · '+time(e.t));
 const detailList=(title,arr,render)=>arr.length?section(title+' · '+arr.length,items(arr.slice(0,8),render)+
  (arr.length>8?`<details><summary>Show ${arr.length-8} more</summary>${items(arr.slice(8),render)}</details>`:'')):'';
 const objects=(title,arr)=>detailList(title,arr,r=>entry(link(r.id),text(r.id)));
 const people=(title,arr)=>detailList(title,arr,r=>entry(link(r.id),text(r.sub.split(' · ')[0])));
 const events=(title,arr)=>detailList(title,arr,({e})=>entry(eventLink(e),link(e.who)));
 const playerTrust=p=>p===YOU?'':row('Introduced',p.met?'Yes':'No')+
   row('Recognises your face',p.met||p.faces?.[YOU.id]?'Yes':'No')+
   row('Attitude',WORLD.waryOf(p,YOU)?'Wary':(p.bonds?.you||0)<-.05?'Distrustful':(p.bonds?.you||0)>.1?'Friendly':'Neutral');
 const doyText=d=>dateOf(d>365?d-365:d<1?d+365:d);
 const hands=q=>q[2]?(q[3]!==undefined?'Bread starter, from '+link(q[2],homeName(q[2]))+', '+q[3]+' pair'+(q[3]===1?'':'s')+' of hands from the first jar.':text(q[1])+' '+link(q[2])):text(q[1]);
 const looked=(title,L)=>section(title,items(L,q=>`<p class="found"><small class="muted">${text(q[0])}</small><br>${hands(q)}</p>`));
 const bookOf=e=>detailList('Money out',e.sv?.book||[],b=>entry(text(b[2])+`<small class="muted">${text(b[1])} · ${doyText(Math.floor(b[0]/1440))}</small>`,b[3]?money(b[3]):'—'));
 const meter=e=>items(Object.entries(SUPPLIES),([id,U])=>{const P=ledger.power(e,id),l=ledger.lastRead(e,id),v=ledger.bill(e,id);return section(capWord(U.en),
  row('Meter no. '+P.no,Math.round(ledger.meter(e,id)).toLocaleString('en-GB')+' '+U.unit)+row('Connected',P.wired)+
  row('Last read',doyText(l.day))+(v.bill?row('Last bill',money(v.bill)+' for '+v.used+' '+U.unit):'')+row('Since then',money(ledger.due(e,id)))+
  (v.owed?row('Unpaid slip',money(v.owed)):'')+(v.cut?row('Supply','Cut off'):'')+
  (P.has.length?`<p class="found"><small class="muted">Plugged in</small><br>${text(capWord(P.has.map(k=>kinds.get(k).en).join(', ')))}</p>`:''))});
 const amount=(K,g)=>K.unit==='g'?(g>=1000?(g/1000).toFixed(1)+' kg':Math.round(g)+' g'):K.unit==='ml'?(g/1000).toFixed(1)+' l':Math.round(g)+' '+K.unit;
 const wearing=p=>section(p===YOU?'What you have on':'Wearing',items(ledger.worn(p),i=>{const off=p===YOU&&p.sv.off?.[i.slot];
  return `<p class="found"><b>${text(capWord(i.K.en))}</b> <span class="muted">${text(i.K.bs)}${i.size?', size '+i.size:''}</span><br><small class="muted">${text(i.K.maker)} · ${i.got!=null?doyText(i.got):Math.floor(i.year)} · ${i.wear>=1?'worn through':pct(i.wear)+' worn'}${i.n?' · mended '+(i.n===1?'once':i.n===2?'twice':i.n+' times'):''}${i.away?' · being mended until '+doyText(i.away):''}${off?' · not on you':''}</small><br><small>${text(i.side)}</small></p>`}));
 const kitchen=e=>section('In the cupboard',items(Object.keys(ledger.uses(e)),k=>{const K=kinds.get(k),o=e.sv?.owes?.[k];return K.keeps&&K.keeps<=1440?row(K.en,'fresh each day'):row(capWord(K.en),amount(K,ledger.left(e,k))+(o?' · owes some to '+text(label(o.by)):''))}));
 const seen=p=>{const h=p.sv?.felt?.you;if(!h)return'';const F={anger:'Angry',horror:'Horrified',pity:'Felt for you',mirth:'Laughed',shielded:'Was taken indoors',stares:'Stared',shrugs:'Shrugged'};return section('What they saw you do',items(Object.keys(h).filter(id=>CUSTOMS[id]),id=>`<p class="found">${text(capWord(CUSTOMS[id].en))}${h[id].n>1?', '+h[id].n+' times':''}<br><small class="muted">${F[h[id].f]} · ${time(h[id].t)}${h[id].sorry?' · you said sorry':''}</small></p>`))};
 function person(p){
  const n=BYID[p.id],you=p===YOU,home=you?HOMEA.a?.hid:p.hid;
  const lastMeal=p.sv?.lastMeal;
  const dining=(p.sv?.pack?row('Packed',text(dishes[p.sv.pack].bs)):'')+
   (lastMeal?row('Shared',link(lastMeal.event,dishes[lastMeal.key].bs))+
    row('With',link(lastMeal.with))+row('When',time(lastMeal.at)):'');
  const bio=(you?'':row('Age',p.age+' · born '+p.born))+
   row('Home',home?link(home):text(p.home||'Away'))+
   row('Purse',money(p.purse))+
   (you?row('Standing',text(WORLD.standing(p.id).word))+row('Food',pct(p.sv.food))+
    row('Rent due',dateOf(p.sv.rent)):
    row('Now',text(n?capWord(state(n)):'Driving'))+playerTrust(p));
  const traits=you?'':items([['Boldness',p.bold],['Curiosity',p.curious],['Kindness',p.kind_],['Sociability',p.chatty],['Devotion',p.devout]],([key,v])=>row(key,pct(v)));
  const goals=items(p.goals||[],g=>{
   const what=g.k==='save'?'Save '+money(g.need):g.k==='see'?'Witness “'+g.verb+'”':'Wait for '+(g.of||'news');
   const attempt=p.pursuit?.attempts?.[JSON.stringify(g)];
   return row(what,WORLD.goalDone(p,g)?'Fulfilled':g.k==='save'?pct(p.purse/g.need):'Open')+
    (attempt?row('Last attempt',time(attempt.at)+' · '+attempt.misses+' misses'):'');
  })+(p.pursuit?.pending?row('Wants to tell',link(p.pursuit.pending.to)):'')+
   (n?.outing?row('Current outing',n.outing.choice.employer?link(n.outing.choice.employer):link(n.outing.choice.event)):'');
  const kin=items(p.kin||[],id=>entry(link(id),text(LORE.job[WORLD.get(id)?.job]?.[0]||'')));
  const bonds=Object.entries(p.bonds||{}).sort((a,b)=>b[1]-a[1]);
  const memories=detailList('Memories',[...(p.mem||[])].sort((a,b)=>b.t-a.t),m=>
   entry(link(m.e,capWord(m.verb))+' · '+link(m.who)+(m.from?' via '+link(m.from):'')+
    `<small class="muted">${time(m.t)}</small>`,text(m.how)));
  const schedule=n?.plan?`<details><summary>Today’s planned activities</summary>${items(n.plan,a=>row(fmt(Math.max(0,a.t)),text(capWord(a.k))))}</details>`:'';
  const story=items(p.story||[],([bs,en])=>`<p class="quote"><i lang="bs">${text(bs)}</i><small class="muted">${text(en)}</small></p>`);
  const faces=items(Object.entries(p.faces||{}),([id,f])=>entry(link(id)+' · '+link(f.thing),time(f.at)));
  const job=you&&p.sv.job;
  return columns(section('Profile',bio)+section('Meals',dining)+section('Goals',goals)+(job?section('Current job',row('From',link(job.by))+row('To',link(job.to))+row('Pay',money(job.pay))):'')+schedule,
   section('In their words',story)+section('Household',kin))+
   columns(section('Temperament',traits)+section('Personal belongings',text((p.has||[]).join(', ')))+wearing(p)+seen(p)+
    ((h=>h?section('Their café',row('Goes to',link(h.shop))+row('Usually around',fmt(h.min))):'')(ledger.haunt(p)))+
    detailList('Bonds',bonds,([id,v])=>entry(link(id),v.toFixed(2))),
    objects('Businesses',recordsOf('shop',e=>e.owner===p.id))+
    objects('Owns',recordsOf('thing',e=>e.owner===p.id))+
    objects('Carrying',recordsOf('thing',e=>e.held===p.id))+
    section('Recognised during a theft',faces)+
    (you?detailList('Who remembers your face',recordsOf('person',q=>q!==YOU&&(q.met||q.faces?.[p.id])),
     ({e,id,sub})=>entry(link(id)+'<small class="muted">'+text(sub)+'</small>',WORLD.waryOf(e,p)?'Wary':e.met?'Introduced':'Recognises you')):'')+
    memories);
 }
 function thing(e){
  const borrowed=e.lent&&e.lent.till>now;
  return columns(section('Ownership',row('Owner',link(e.owner))+
   row('Held by',e.held?link(e.held):'Nobody')+
   (e.owner0&&e.owner0!==e.owner?row('Original owner',link(e.owner0)):'')+
   (e.shop?row('Shop of origin',link(e.shop,[label(e.shop),records.get(e.shop)?.sub].filter(Boolean).join(' · '))):'')+
   (borrowed?row('On loan to',link(e.lent.to))+row('Due',time(e.lent.till)):'')+
   (e.taken?row('Taken by',link(e.taken.by))+row('Taken at',time(e.taken.t))+row('Known theft',e.taken.known?'Yes':'No'):'')
  ),section('Details',row('Bosnian',text(PRICE[e.type]?.[1]||e.type))+row('Value',money(e.price))+
   (e.why?row('Context',text(e.why)):'')+(e.home?row('Usual spot',text(nearStreet(...e.home).s[0])):''))+looked('If you looked closer',ledger.under(e)));
 }
 function nearby(at,exclude){
  return [...records.values()].filter(r=>r.at&&r.id!==exclude&&r.kind!=='event'&&r.kind!=='body')
   .map(r=>({r,d:dist(r.at,at)})).sort((a,b)=>a.d-b.d);
 }
 const storeRoom=e=>{const T=ledger.trade(e);if(!T.serves)return'';const v=e.sv||{};
  return section('Store room',items(ledger.stocks(e),k=>{const K=kinds.get(k),q=v.order?.[k],own=ledger.makes(e).includes(K);return row(capWord(K.en),amount(K,ledger.left(e,k))+(own?' · made here':q?' · '+amount(K,q.g)+' ordered for '+doyText(q.day):''))}))+
   section('Sold today',items(Object.keys(T.serves),d=>row(dishes[d].bs,(v.sold?.[d]||0)+(v.yest?.[d]!==undefined?' · '+v.yest[d]+' yesterday':''))))};
 const regularsOf=e=>{if(!ledger.trade(e).haunt)return'';const c=ledger.cup(e),L=Object.entries(ledger.regulars(e)).filter(([,g])=>g.n>2).sort((a,b)=>b[1].warm-a[1].warm);
  return (c?section('On the counter',`<p class="quote">One cup of coffee, ${c.cold?'cold':'poured'}. ${c.late>0?'Usually here by now: ':'Waiting for '}${link(c.who)}.</p>`):'')+
   detailList('Regulars',L,([id,g])=>entry(link(id)+`<small class="muted">around ${fmt(g.avg)}</small>`,g.warm>=.5?'Friend':g.warm>.3?'Warming to them':'Knows the order'))};
 const benchOf=e=>detailList('On the bench',ledger.bench(e),b=>entry(link(b.p)+`<small class="muted">${text(kinds.get(b.k).en)}</small>`,'Ready '+doyText(b.till)));
 function places(r){
  const {e,id,kind}=r;
  if(kind==='home'){
   const shops=groups.shop.filter(s=>s.home===id);
   return columns(section('Address',row('Street',link('street/'+e.street,e.street))+row('Number',e.no)+
    (id===HOMEA.a?.hid?row('Your room','Rented here'):'')+
    items(shops,s=>row('Business',link(s.id)))),people('Residents',recordsOf('person',p=>p.hid===id||(p===YOU&&HOMEA.a?.hid===id))))+(ledger.people(id).length?columns(meter(e)+kitchen(e),bookOf(e))+looked('Where nobody looks',ledger.behind(e)):'');
  }
  if(kind==='shop'){

   const food=r.menu?section('Food now',
    items(r.menu,key=>entry(link('dish/'+key),money(dishes[key].price)))):'';
   const stock=recordsOf('thing',t=>t.shop===id&&!t.held&&!t.taken&&t.owner===e.owner);
   return columns(section('Business',row('Proprietor',link(e.owner))+row('Address',r.home?link(r.home):link('street/'+r.sub,r.sub))+
    row('Doors',r.open?'Open':'Closed')+(r.helper?row('Helper',link(r.helper)):'')+
    row('Goods on display',stock.length))+food+storeRoom(e)+meter(e),regularsOf(e)+benchOf(e)+bookOf(e)+objects('Stock',stock));
  }
  if(e.line){
   const homes=recordsOf('home',h=>h.street===e.name);
   return columns(section('Street',row('Surface',({a:'Asphalt',c:'Cobbles',p:'Stone'})[e.surface]||text(e.surface))+
    row('Width',e.width+' m'))+objects('Businesses',groups.shop.filter(s=>(records.get(s.home)?.e.street||s.sub)===e.name)),
    objects('Addresses',homes));
  }
  const near=nearby(r.at,id);
  const stops=near.filter(x=>['shop','home','place'].includes(x.r.kind)).slice(0,6);
  return columns(section('Nearby places',items(stops,({r,d})=>entry(link(r.id,r.kind==='shop'?r.name+' · '+r.sub:r.name),Math.round(d)+' m'))),
   people('People within '+e.radius+' m',near.filter(x=>x.r.kind==='person'&&x.d<=e.radius).map(x=>x.r)));
 }
 function eventPage(e){
  return columns(section('Event',row('When',time(e.t))+row('Actor',link(e.who))+
   (e.to?row('Recipient',link(e.to)):'')+(e.place?row('Place',link(e.place)):'')+
   items(Object.entries(e.data||{}),([k,v])=>row(capWord(k),records.has(v)?link(v):text(typeof v==='object'?JSON.stringify(v):v)))),
   detailList('Witnesses',e.wit,id=>entry(link(id),text(WORLD.get(id)?.mem?.find(m=>m.e===e.id)?.how||''))));
 }
 const mapView=caption=>`<div class="atlasMap"><canvas aria-label="Town map"></canvas><span class="mapCaption">${text(caption)}</span></div>`;
 function overview(){
  const near=nearby(here(),YOU.id);
  const cards=items(['person','animal','home','shop','thing','place','event'],k=>
   `<button class="category" data-kind="${k}"><b>${groups[k].length.toLocaleString('en-GB')}</b>${sections[k]}</button>`);
  const nearLinks=(title,accept)=>section(title,items(near.filter(({r})=>accept(r)).slice(0,5),
   ({r,d})=>entry(link(r.id,r.kind==='shop'?r.name+' · '+r.sub:r.name),Math.round(d)+' m')));
  return `<p class="kicker">World overview</p><h1>Mostar, 1978</h1>
   <p class="sub">${link('you','Your record')} · ${link(HOMEA.a.hid,'Your home')} · ${link('opstina','Municipality')}</p>
   <div class="counts">${cards}</div>`+
   mapView('Your position · '+nearStreet(ME.x,ME.z).s[0])+
   columns(nearLinks('People nearby',r=>r.kind==='person'),nearLinks('Around you',r=>r.kind==='shop'||r.kind==='place'&&!r.e.line))+
   events('Recent events',groups.event.slice(0,6));
 }
 function detail(r){
  const {id,kind,e,name,sub,at}=r;
  let info;
  if(kind==='person')info=person(e);
  else if(kind==='animal')info=columns(section('In the street',
   row('Hunger',pct(e.hunger/100))+row('Last choice',text(e.action||'Resting'))+
   (e.reason?row('Reason',text(e.reason)):'')),
   section('Recognises',items(e.familiar,id=>row('Familiar',link(id)))||'No familiar faces yet'));
  else if(kind==='thing')info=thing(e);
  else if(kind==='dish'){
   const sellers=groups.shop.filter(s=>s.menu?.includes(id.slice(5)));
   info=columns(section('Portion',row('Price',money(e.price))+row('Fullness',pct(e.food))+row('Takeaway',e.cup?'No':'Yes')),
    section('Available now',items(sellers,s=>entry(link(s.id,s.name+' · '+s.sub),Math.round(dist(here(),s.at))+' m'))||'<p>No counter is serving this right now.</p>'));
  }
  else if(kind==='event')info=eventPage(e);
  else if(kind==='body')info=(SUPPLIES[id]?section('Meters',row('Households connected',groups.home.filter(h=>ledger.people(h.id).length).length)+row('Unpaid slips',groups.home.filter(h=>ledger.bill(h.e,id).slip).length)+row('Tariff',SUPPLIES[id].price+' din per '+SUPPLIES[id].unit))+people('Reads the meters',recordsOf('person',p=>p.job==='ink')):'')+objects('Public property',recordsOf('thing',q=>q.owner===id));
  else info=places(r);
  const street=at?nearStreet(at[0],at[2]).s[0]:null;
  const hero=`<div class="hero"><div><p class="kicker">${single[kind]}</p><h1>${text(name)}</h1>
   <p class="sub">${text(kind==='thing'?PRICE[e.type]?.[1]||e.type:sub)}</p><p class="id">${text(id)}</p></div>
   ${at?mapView(street):''}</div>`;
  if(kind!=='event'){
   info+=events('Related events',recordsOf('event',q=>q.who===id||q.to===id||q.place===id||q.data?.thing===id||q.data?.by===id||q.data?.vendor===id||kind==='dish'&&q.data?.dish===name));
  }
  return hero+info+`<details id="atlasRaw"><summary>Record data</summary><pre></pre></details>`;
 }
 // The same map and metre grid as the in-game compass. Use current positions
 // for moving people, vehicles and anything being carried.
 function drawAtlasMap(){
  const c=content.querySelector('canvas');
  if(!dialog.open||!c||!c.clientWidth)return;
  const r=records.get(current),at=r?.at||here(),w=c.clientWidth,h=c.clientHeight;
  c.width=w*2;c.height=h*2;
  const g=c.getContext('2d'),scale=r?Math.max(w/112,h/80):Math.min(w/300,h/155);
  const cx=r?at[0]:clamp(0,ME.x-w/scale*.42,ME.x+w/scale*.42);
  const cz=r?at[2]:clamp(-14,ME.z-h/scale*.40,ME.z+h/scale*.40);
  const X=x=>w/2+(x-cx)*scale,Y=z=>h/2+(z-cz)*scale;
  g.scale(2,2);
  g.drawImage(mapBg,X(GX0),Y(GZ0),GS*scale,GS*scale);
  if(!r){
   g.font='bold 12px Georgia, serif';g.textBaseline='middle';
   for(const [x,z,,name] of PLACES){
    if(!['Stari Most','Kriva Ćuprija','Bazaar square','Clock tower','Hill church','Tabačica mosque'].includes(name))continue;
    const a=X(x),b=Y(z),width=g.measureText(name).width;
    if(a-width/2<7||a+width/2>w-7||b<15||b>h-44)continue;
    g.fillStyle='#fff9e9ec';g.fillRect(a-width/2-5,b-10,width+10,20);
    g.fillStyle='#173730';g.fillText(name,a-width/2,b);
   }
  }else if(r.e.line){
   g.strokeStyle='#b53c20';g.lineWidth=3;g.beginPath();
   for(const [x,z] of r.e.line)g.lineTo(X(x),Y(z));
   g.stroke();
  }
  const x=X(at[0]),y=Y(at[2]);
  for(const [radius,color] of [[14,'#96251040'],[9,'#fffbed'],[6,'#c9371f']]){
   g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  g.fillStyle='#163e36';g.font='bold 11px sans-serif';g.fillText('N',w-21,20);
  g.beginPath();g.moveTo(w-17,24);g.lineTo(w-22,39);g.lineTo(w-17,35);g.lineTo(w-12,39);g.fill();
 }
 function renderList(){
  const matches=results.slice(0,limit);
  $('atlasCount').textContent=results.length.toLocaleString('en-GB')+(results.length===1?' record':' records');
  list.innerHTML=items(matches,r=>`<button data-ref="${attr(r.id)}" aria-current="${r.id===current}"><b>${text(r.name)}</b>
   <small>${text(r.sub===single[r.kind]?r.sub:single[r.kind]+' · '+r.sub)}</small></button>`)+
   (results.length>limit?'<button class="more" data-more>Show more ↓</button>':'')||
   '<p class="none">No records found. Try a different search or record type.</p>';
 }
 function query(){
  const words=fold(search.value.trim()).split(/\s+/);
  const all=groups[filter.value]||Object.values(groups).flat();
  results=all.filter(r=>words.every(w=>r.key.includes(w)));
  limit=70;renderList();list.scrollTop=0;
 }
 function browse(on,focus=search){
  dialog.classList.toggle('showList',on);
  $('atlasBrowse').textContent=on?'View':'Search';
  if(on)focus.focus();else drawAtlasMap();
 }
 function show(id,remember=true,graph=!network.hidden,prior){
  if(id&&!records.has(id))return;
  if(remember&&current!==id)history.push({id:current,scroll:content.scrollTop,graph:!network.hidden,state:net.state()});
  current=id;
  $('atlasBack').disabled=!history.length;
  const r=records.get(id);
  graph=!!r&&graph;
  network.hidden=!graph;
  content.hidden=graph;
  $('netTab').setAttribute('aria-pressed',graph);
  $('recordTab').setAttribute('aria-pressed',!graph);
  $('recordTab').textContent=r?'Record':'Town';
  content.innerHTML=graph?'':r?detail(r):overview();
  if(graph)net.open(id,prior);
  content.scrollTop=0;
  const raw=$('atlasRaw');
  if(raw)raw.ontoggle=()=>{
   if(raw.open)raw.querySelector('pre').textContent=JSON.stringify({...r.e,at:r.at},null,2);
  };
  for(const b of list.querySelectorAll('[data-ref]'))b.setAttribute('aria-current',b.dataset.ref===id);
  browse(false);(graph?network:content).focus({preventScroll:true});
 }
 function open(){
  if(dialog.open)return;
  panel(0);$('cp').classList.remove('on');
  if(document.pointerLockElement)document.exitPointerLock();
  inp.k={};inp.x=inp.y=0;
  indexTown();current=null;history=[];
  $('atlasDate').textContent='Paused · '+time(now);
  filter.innerHTML='<option value="">All records</option>'+items(Object.keys(sections),k=>
   `<option value="${k}">${sections[k]} (${groups[k].length})</option>`);
  search.value='';query();
  net?.destroy();
  net=atlasNetwork({records,groups,home:HOMEA.a.hid,now,w:WORLD,nearby,attr,text,single});
  dialog.showModal();show(YOU.id,false,true);
 }
 $('openAtlas').onclick=open;
 $('atlasClose').onclick=()=>dialog.close();
 $('atlasBrowse').onclick=()=>browse(!dialog.classList.contains('showList'));
 $('atlasHome').onclick=()=>show(null);
 $('netTab').onclick=()=>show(current||YOU.id,true,true);
 $('recordTab').onclick=()=>show(current,true,false);
 $('atlasBack').onclick=()=>{
  const prev=history.pop();if(!prev)return;
  show(prev.id,false,prev.graph,prev.state);content.scrollTop=prev.scroll;
 };
 search.oninput=filter.onchange=query;
 search.onkeydown=e=>{if(e.key==='Enter'&&results.length)show(results[0].id)};
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.ref)show(b.dataset.ref);
  if(b.hasAttribute('data-record'))show(current,true,false);
  if(b.dataset.kind){filter.value=b.dataset.kind;search.value='';query();browse(mobile.matches,filter);if(!mobile.matches)search.focus()}
  if(b.hasAttribute('data-more')){limit+=70;renderList()}
 });
 dialog.onclose=()=>{
  if(dialog.open)return; // reopened before this event arrived
  content.replaceChildren();list.replaceChildren();
  net.destroy();net=records=groups=results=history=null;
  $('menuB').focus({preventScroll:true});
 };
 new ResizeObserver(drawAtlasMap).observe(content);
}
