/* The material side of life. Pure rules, like world.js: no drawing, no clock of its own, and nothing in here knows what any particular thing is.
   What exists is in vocabulary.js. This file knows only what properties mean: worn, mended, made of, used up, cooling, read off a meter.

   1. Nothing is made up until someone looks. A description is worked out from the entity's id and from what is already true of it
      (age, trade, household, neighbours), so it is the same every time and cannot contradict the rest. Looking stores nothing.
   2. Only change is stored, in e.sv: distance walked, what is left of what, meter readings, who came in and when. */
// what an average household used in a year: Mostar in 1966 and 1967, Bosnia in 1970, then drawn on to 1978
const YEARKWH=y=>y<1960?480:y<1966?600+(y-1960)*42:y<1970?855+(y-1966)*81:1180+(y-1970)*95;
/* What a kind of thing is, with everything it gets from the broader kinds above it */
function makeKinds(V){const memo={};const get=k=>memo[k]||(memo[k]=V[k]?{...(V[k].is?get(V[k].is):{}),...V[k],k}:null);const up=k=>{const L=[];while(k){L.push(k);k=V[k]?.is}return L};
 return{get,up,is:(k,a)=>up(k).includes(a),all:(f=()=>1)=>Object.keys(V).map(get).filter(f)}}
const kinds=makeKinds(KINDS);
// how hot something is after so many minutes, in a room at 20
const heatAt=(K,min)=>K.heat?20+(K.heat.from-20)*Math.exp(-Math.max(0,min)/K.heat.tau):20;
const heatWord=t=>t>62?'hot':t>38?'warm':'cold';

function makeLedger(w){
 const L={},memo=new Map(),D=1440;
 const once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
 const day=()=>Math.floor(w.now/D),sv=e=>e.sv||(e.sv={}),pick=(r,a)=>a[r()*a.length|0],R2=x=>Math.round(x*100)/100;
 const body=id=>w.get(id)||w.add({kind:'body',id,name:HOUSES_OF[id]||id,purse:5e6,purse0:5e6});
 for(const id in HOUSES_OF)body(id);
 const pay=(a,b,din)=>din>0&&w.pay(a,b,din);
 const full=p=>p.name+(p.sur?' '+p.sur:'');
 const homes=()=>once('homes',()=>w.all('home'));
 const people=hid=>once('hh/'+hid,()=>w.all('person').filter(p=>p.hid===hid));
 const shops=()=>once('shops',()=>w.all('shop'));
 const trade=e=>TRADES[e.type]||{};
 const shopOf=t=>once('trade/'+t,()=>shops().find(s=>s.type===t)||null);
 // whoever in the house has the money: a child's things come out of a parent's purse
 const richest=(hid,din)=>people(hid).filter(q=>q.age>=18&&q.purse>=din).sort((a,b)=>b.purse-a.purse)[0]||null;
 const payer=(p,din)=>(p.age>=18||p.age===undefined)&&p.purse>=din?p:p.hid?richest(p.hid,din):null;
 const book=(e,bs,en,din)=>{if(!e)return;const s=sv(e);(s.book||(s.book=[])).unshift([Math.floor(w.now),bs,en,din]);if(s.book.length>10)s.book.length=10;w.dirty=1};
 // where a kind comes from: a trade in town has an owner to pay and a counter that can be empty; anything else is an institution
 const source=K=>{const c=TRADES[K.from]&&shopOf(K.from);return c?{shop:c,who:w.get(c.owner)}:{who:body(TRADES[K.from]?'privreda':K.from||'privreda')}};

 /* ── What people have on ── */
 const fits=(p,q)=>(!q.age||(p.age??35)>=q.age[0]&&(p.age??35)<=q.age[1])&&(q.fem===undefined||!!q.fem===!!p.fem)&&(!q.fam||q.fam.includes(p.fam))&&(!q.type||q.type.includes(p.type))&&(!q.job||q.job.includes(p.job));
 const WORN=kinds.all(K=>K.slot&&K.who);
 const base=p=>once('worn/'+p.id,()=>{
  const r=w.rng('worn/'+p.id),out=[],hid=new Set(),a=p.age??35;
  for(const[slot,chance]of SLOTS){const bother=r()<chance,q0=r(),q1=r(),q2=r(),q3=r();
   const C=WORN.filter(K=>K.slot===slot).map(K=>[K,Math.max(0,...K.who.filter(q=>fits(p,q)).map(q=>q.w))]).filter(c=>c[1]>0);let W=C.reduce((s,c)=>s+c[1],0)*q0,K=null;for(const c of C)if((W-=c[1])<=0){K=c[0];break}K=p.wears?kinds.get(p.wears.find(k=>kinds.get(k).slot===slot)):K;
   if(!K||!bother&&!p.wears||K.layer!=='under'&&K.covers.every(c=>hid.has(c)))continue;if(K.layer!=='under')K.covers.forEach(c=>hid.add(c));
   // how much it has been through, and so how old it is and how often it has been put right
   const life=K.wear.life,pace=K.wear.by==='km'?(a<14?4.2:a>61?2.1:3.4):.5,m=K.mend?.max||0;let total=q1*life*(m?1+Math.min(m,3)*.55:.96);if(a<14)total=Math.min(total,pace*330);
   const n=Math.min(m,Math.floor(total/life)),size=K.size==='foot'?(a<14?Math.round(27+(a-7)*1.35):p.fem?36+(q2*4|0):41+(q2*5|0)):null;
   const elder=(p.kin||[]).map(i=>w.get(i)).find(q=>q&&!!q.fem===!!p.fem&&q.age>a&&a<17),M=(K.marks||[]).filter(s=>elder||!s.includes('{elder}'));
   out.push({slot,k:K.k,n,used:total-n*life,size,year:Math.max(K.since||0,1978+(246-total/pace)/365),side:M[q3*M.length|0]?.replace('{name}',full(p)).replace('{elder}',elder?.name)||''})}
  return out});
 L.worn=p=>base(p).map(b=>{const s=p.sv?.w?.[b.slot]||{},K=kinds.get(b.k),n=s.n??b.n;
  const used=(s.at===undefined?b.used:0)+(K.wear.by==='km'?(p.sv?.km||0)-(s.km||0):Math.max(0,day()-(s.at??246))*.5);
  return{...b,K,n,used,wear:used/K.wear.life,got:s.bought??null,side:s.bought!=null?'New enough that it still smells of the shop.':b.side,away:s.back>=day()?s.back:null}});
 L.item=(p,slot)=>L.worn(p).find(i=>i.slot===slot)||null;
 L.walk=(p,km)=>{const s=sv(p);s.km=Math.round(((s.km||0)+km)*1000)/1000;w.dirty=1};
 // worn through: put right by whoever can, or replaced. No money, and it goes on being worn
 L.renew=(p,i,must)=>{
  if(i.wear<1&&!must||i.away)return null;const K=i.K,M=K.mend,st=sv(p),set=o=>{(st.w||(st.w={}))[i.slot]={km:st.km||0,at:day(),...o};w.dirty=1};
  if(M&&i.n<M.max){const c=M.by==='home'?null:shopOf(M.by),o=c&&w.get(c.owner);
   if(M.by==='home'){if(p.hid&&(p.id!=='you'||must)){set({n:i.n+1,...(i.got!=null?{bought:i.got}:{})});return'mended'}}
   else if(o&&o!==p){const q=p.id==='you'?(p.purse>=M.din?p:null):payer(p,M.din+40);if(!q||!pay(q,o,M.din))return null;
    set({n:i.n+1,back:day()+2,...(i.got!=null?{bought:i.got}:{})});const l=sv(c).bench||(sv(c).bench=[]);l.unshift({p:p.id,k:K.k,till:day()+2});if(l.length>14)l.length=14;
    book(w.get(p.hid),'Popravka, '+p.name,'Mending '+K.en+' for '+p.name,M.din);return'mended'}}
  if(p.id==='you')return null;const src=source(K),q=payer(p,K.price+60);if(!q||q===src.who||!pay(q,src.who,K.price))return null;
  set({n:0,bought:day()});book(w.get(p.hid),K.bs+', '+p.name,p.name+': '+K.en,K.price);return'bought'};
 L.bench=c=>(c.sv?.bench||[]).filter(b=>b.till>=day());

 /* ── What comes down a wire and is read off a meter ── */
 const S0=Object.keys(SUPPLIES)[0]; // one so far; every figure below is kept per supply
 const met=(e,s)=>{const v=sv(e);return(v.met||(v.met={}))[s]||(v.met[s]={})},got=(e,s)=>e.sv?.met?.[s]||{};
 L.power=(e,s=S0)=>once('pow/'+s+e.id,()=>{
  const r=w.rng('pow/'+e.id),shop=e.kind==='shop',F=shop?[]:people(e.id),n=F.length||1,kids=F.some(p=>p.age<18),rich=F.some(p=>p.job==='gast')?.25:0;
  const has=shop?[]:kinds.all(K=>K.supply===s&&K.share).filter(K=>r()<K.share+rich+(kids?K.kids||0:0));
  const wired=shop?1954+(r()*14|0):1949+Math.floor(r()*r()*20),rooms=shop?1:2+(r()*3|0),lamp=shop?.25:.10*rooms;
  const base=shop?trade(e).draws||.8:has.reduce((q,K)=>q+K.draws+n*(K.each??.012),0);
  const k=shop?base/5:(base+.5)/4.6;let read=0;for(let y=wired;y<1978;y++)read+=YEARKWH(y)*k;
  return{has:has.map(K=>K.k),wired,rooms,base,lamp,cold:has.reduce((q,K)=>q+(K.cold||0),0),no:String(100000+(r()*899999|0)),read0:Math.round(read+YEARKWH(1978)*.67*k)}});
 L.dayUse=(e,doy,s=S0)=>{const P=L.power(e,s),c=Math.cos((doy-15)/365*2*Math.PI); // 1 in January, -1 in July
  return got(e,s).cut?0:P.base+P.lamp*(2.6+1.9*c)+P.cold*Math.max(0,c-.35)};
 L.meter=(e,s=S0)=>L.power(e,s).read0+(got(e,s).q||0);
 L.lastRead=(e,s=S0)=>got(e,s).last||once('last/'+s+e.id,()=>{const k=e.readAgo??Math.floor(w.rng('read/'+e.id)()*28)+1;return{day:246-k,read:L.power(e,s).read0-k*L.dayUse(e,230,s)}});
 L.due=(e,s=S0)=>Math.round((L.meter(e,s)-L.lastRead(e,s).read)*SUPPLIES[s].price);
 const holder=(e,din)=>e.kind==='shop'?(w.get(e.owner)?.purse>=din?w.get(e.owner):null):richest(e.id,din);
 const settle=(e,s,q,din)=>{if(!q||!pay(q,body(s),din))return false;const v=met(e,s);v.owed=v.slip=v.cut=0;book(e,SUPPLIES[s].bs,'The '+SUPPLIES[s].en+' bill',din);return true};
 // the reader writes down the number. If somebody with money is in, they pay on the step; if not, a slip goes under the door
 L.read=(e,inside,s=S0)=>{const v=met(e,s),use=L.meter(e,s)-L.lastRead(e,s).read,bill=Math.max(5,Math.round(use*SUPPLIES[s].price));
  Object.assign(v,{last:{day:day(),read:L.meter(e,s)},bill,used:Math.round(use),owed:(v.owed||0)+bill});w.dirty=1;
  const paid=!!(inside&&settle(e,s,holder(e,v.owed),v.owed));if(!paid&&!v.slip)v.slip=day();return{used:v.used,bill,paid,owed:v.owed||0}};
 L.bill=(e,s=S0)=>got(e,s);

 /* ── What gets used up ── */
 const dist=(a,b)=>Math.hypot(a.at[0]-b.at[0],a.at[2]-b.at[2]);
 const next=e=>once('next/'+e.id,()=>homes().filter(h=>h!==e&&people(h.id).length).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,6));
 // what this household gets through in a day, kind by kind
 L.uses=e=>once('uses/'+e.id,()=>{const n=people(e.id).filter(p=>p.age>=16).length,o={};if(!n)return o;for(const K of kinds.all(K=>K.home)){const r=w.rng('uses/'+K.k+e.id),q=r(),v=r();if(q>(K.home.share??1)||K.home.without&&L.power(e).has.includes(K.home.without))continue;o[K.k]=((K.home.adult||0)*n+(K.home.house||0))*(.6+.8*v)}return o});
 const goesOff=K=>K.keeps&&K.keeps<=D;
 L.left=(e,k)=>e.sv?.st?.[k]??once('st/'+e.id+k,()=>{const K=kinds.get(k),r=w.rng('st/'+e.id+k)();if(e.kind==='shop'){const q=perDay(e,k);return Math.round(goesOff(K)||K.made&&trade(e)===TRADES[K.made.by]?q*(.7+.5*r):K.keeps?q*(.9+.7*r):Math.max(K.bulk||K.pack,q*8)*(.3+.6*r))}return goesOff(K)?0:Math.round(K.pack*(.08+.9*r))});
 const put=(e,k,v)=>{const s=sv(e);(s.st||(s.st={}))[k]=R2(v);w.dirty=1};
 const useUp=(e,shut)=>{const U=L.uses(e);
  for(const k in U){const K=kinds.get(k),have=L.left(e,k)*(goesOff(K)?0:1)-U[k]*(.7+.6*w.rng(e.id+k+day())());if(have>0){put(e,k,have);continue}
   const n=Math.max(1,Math.ceil(-have/K.pack)),din=Math.max(1,Math.round(K.price*K.pack*n)),src=source(K);
   const open=src.shop?!src.shop.sv?.shutToday:!shut,q=open&&(!src.shop||L.left(src.shop,k)>=n*K.pack)&&people(e.id).filter(p=>p.age>=16&&p.purse>=din&&p!==src.who).sort((a,b)=>b.purse-a.purse)[0];
   if(q&&pay(q,src.who,din)){if(src.shop){put(src.shop,k,L.left(src.shop,k)-n*K.pack);const z=sv(src.shop).door||(src.shop.sv.door={});z[k]=(z[k]||0)+n}
    put(e,k,goesOff(K)?0:have+n*K.pack);if(!goesOff(K))book(e,K.bs,K.en[0].toUpperCase()+K.en.slice(1),din);if(e.sv.without)delete e.sv.without[k];
    const o=e.sv.owes?.[k];if(o){const h=w.get(o.to);if(h)put(h,k,L.left(h,k)+o.g);put(e,k,Math.max(0,L.left(e,k)-o.g));delete e.sv.owes[k]}continue}
   put(e,k,0);if(src.shop)(sv(src.shop).turned||(src.shop.sv.turned={}))[k]=(src.shop.sv.turned[k]||0)+n;
   // the shops are shut or there is none: next door, if it is the sort of thing one asks for
   if(K.lend&&!e.sv.owes?.[k]){const g=Math.round(U[k]*2);let ok=0;for(const h of next(e)){if(L.left(h,k)<g*2)continue;const a=people(e.id).find(p=>p.age>=16),b=people(h.id).find(p=>p.age>=16);if(!a||!b||w.bond(a,b)<-.1)continue;
     put(h,k,L.left(h,k)-g);put(e,k,g);(e.sv.owes||(e.sv.owes={}))[k]={to:h.id,by:b.id,g,day:day()};w.bond(a,b,.05);w.bond(b,a,.03);a.touched=b.touched=1;book(e,K.bs+', u komšiluku','Borrowed '+K.en+' from '+full(b),0);ok=1;break}if(ok)continue}
   if(K.out)(e.sv.without||(e.sv.without={}))[k]=day()}};

 /* ── Shops: what they offer, what that takes, making it, and sending for more ── */
 const demand=(c,d)=>{const q=trade(c).serves[d];return c.sv?.need?.[d]??Math.round((q.day||0)+(q.seat||0)*(c.seats||6))};
 // how much of a kind this shop goes through in a day, directly, over the doorstep to households, or inside something it makes
 const perDay=(c,k)=>{const T=trade(c);let q=0;for(const d in T.serves||{})q+=(dishes[d].uses[k]||0)*demand(c,d);const K=kinds.get(k);if(TRADES[K.from]===T)q+=c.sv?.door0?.[k]??townUse(k);for(const M of makes(c))if(M.made.of[k])q+=perDay(c,M.k)*M.made.of[k];return q};
 const makes=c=>once('makes/'+c.type,()=>kinds.all(K=>K.made&&TRADES[K.made.by]===trade(c)));
 const townUse=k=>once('town/'+k,()=>homes().reduce((s,h)=>s+(L.uses(h)[k]||0),0));
 L.stocks=c=>once('stocks/'+c.type,()=>{const o=new Set();const add=k=>{o.add(k);const K=kinds.get(k);if(K.made&&TRADES[K.made.by]===trade(c))Object.keys(K.made.of).forEach(add)};for(const d in trade(c).serves||{})Object.keys(dishes[d].uses).forEach(add);return[...o]});
 const buysIn=c=>L.stocks(c).filter(k=>!(kinds.get(k).made&&TRADES[kinds.get(k).made.by]===trade(c)));
 L.canServe=(c,d)=>!!trade(c).serves?.[d]&&Object.entries(dishes[d].uses).every(([k,n])=>L.left(c,k)>=n);
 // one portion over the counter: money one way, what it is made of the other
 L.serve=(c,p,d,price)=>{const s=sv(c),k=w.get(c.owner);if(!L.canServe(c,d)){(s.turned||(s.turned={}))[d]=(s.turned[d]||0)+1;return false}if(p&&p!==k&&price&&!pay(p,k,price))return false;
  for(const[i,n]of Object.entries(dishes[d].uses))put(c,i,L.left(c,i)-n);(s.sold||(s.sold={}))[d]=(s.sold[d]||0)+1;w.dirty=1;if(p&&dishes[d].lingers)L.visit(c,p);return true};
 L.sold=(c,d)=>c.sv?.sold?.[d]||0;
 L.morning=(c,shut)=>{const T=trade(c),s=sv(c),o=w.get(c.owner);if(!T.serves||!o)return;const smooth=(a,b,min)=>Math.round(a*.6+Math.max(min,b)*.4);
  const need={};for(const d in T.serves){const first=s.sold===undefined;need[d]=first?demand(c,d):smooth(demand(c,d),(s.sold[d]||0)+(s.turned?.[d]||0),demand(c,d)*.5)}
  const D0={};for(const k of L.stocks(c))if(TRADES[kinds.get(k).from]===T)D0[k]=s.door===undefined?townUse(k):smooth(s.door0?.[k]??townUse(k),(s.door[k]||0)+(s.turned?.[k]||0),4);
  Object.assign(s,{need,door0:D0,yest:s.sold||{},sold:{},door:{},turned:{},in:s.in||{},old:{}});
  // yesterday's bread is yesterday's
  for(const k of L.stocks(c)){const K=kinds.get(k);if(goesOff(K)&&L.left(c,k)>0){s.old[k]=Math.round(L.left(c,k));put(c,k,0)}}
  for(const k in s.order||{}){const q=s.order[k];if(q.day>day()||shut&&!shopOf(kinds.get(k).from))continue;const K=kinds.get(k),din=Math.round(K.price*q.g),src=source(K);
   if(o!==src.who&&(!src.shop||L.left(src.shop,k)>=q.g)&&pay(o,src.who,din)){if(src.shop)put(src.shop,k,L.left(src.shop,k)-q.g);put(c,k,L.left(c,k)+q.g);s.in[k]=day();delete s.order[k];book(c,K.bs,K.en[0].toUpperCase()+K.en.slice(1)+', delivered',din)}}
  // make what it takes for a day like the last few, as far as the stores go
  for(const K of makes(c)){const want=Math.round(perDay(c,K.k)*(goesOff(K)?1.12:1.5))-L.left(c,K.k);if(want<=0)continue;let g=want;for(const i in K.made.of)g=Math.min(g,L.left(c,i)/K.made.of[i]);g=K.unit==='pieces'?Math.floor(g):g;if(g<=0)continue;for(const i in K.made.of)put(c,i,L.left(c,i)-g*K.made.of[i]);put(c,K.k,L.left(c,K.k)+g);(s.made||(s.made={}))[K.k]=day()}
  for(const k of buysIn(c)){const K=kinds.get(k),q=perDay(c,k),soon=TRADES[K.from]&&goesOff(K);if(s.order?.[k])continue;if(soon||L.left(c,k)<q*(K.keeps?1.1:3.5)){const P=K.bulk||K.pack;(s.order||(s.order={}))[k]={day:day()+1,g:soon?Math.ceil(q):Math.ceil(Math.max(q*(K.keeps?1.6:6),1)/P)*P}}}
  w.dirty=1};
 // a cook who needs bread this morning fetches it this morning
 L.fetch=(c)=>{const s=sv(c),o=w.get(c.owner);for(const k of buysIn(c)){const K=kinds.get(k),src=source(K);if(!src.shop||!goesOff(K))continue;const q=Math.ceil(perDay(c,k)-L.left(c,k));if(q<=0)continue;const g=Math.min(q,L.left(src.shop,k)),din=Math.round(g*K.price);if(g>0&&pay(o,src.who,din)){put(src.shop,k,L.left(src.shop,k)-g);put(c,k,L.left(c,k)+g);const z=src.shop.sv.door||(src.shop.sv.door={});z[k]=(z[k]||0)+g;book(c,K.bs,K.en[0].toUpperCase()+K.en.slice(1)+', this morning’s',din)}if(s.order)delete s.order[k]}};

 /* ── Regulars. Some people have a café and an hour. Coming in day after day is what makes a friend of the keeper; nobody has to be watching ── */
 L.haunt=p=>once('haunt/'+p.id,()=>{
  if(p.id==='you'||p.job==='putn'||p.age<20||shops().some(s=>s.owner===p.id)||!p.hid)return null;const C=shops().filter(c=>trade(c).haunt&&c.seats!==0);if(!C.length)return null;
  const r=w.rng('haunt/'+p.id),q=r(),old=p.age>61,works=['soko','duhan','salaj','voz','ink'].includes(p.job);
  if(q>(p.fem?.05:old?.34:.13))return null;const h=w.get(p.hid),c=C.slice().sort((a,b)=>dist(a,h)*(.5+w.rng(p.id+a.id)())-dist(b,h)*(.5+w.rng(p.id+b.id)()))[0];
  const m=old?(r()<.6?525+r()*120:985+r()*75):works?1000+r()*110:(r()<.5?1010+r()*120:560+r()*90);return{shop:c.id,min:Math.round(m/5)*5}});
 L.regulars=c=>(c.sv?.reg)||once('reg/'+c.id,()=>{const o={};for(const p of w.all('person')){const h=L.haunt(p);if(!h||h.shop!==c.id)continue;const r=w.rng('reg/'+p.id);
   o[p.id]={n:3+(r()*60|0),avg:h.min+8,last:0,warm:Math.round((.05+.52*r()*(.6+.4*(p.chatty??.5)))*100)/100}}return o});
 const fresh=(c,id)=>{const s=sv(c);if(!s.reg)s.reg=structuredClone(L.regulars(c));return s.reg[id]||(s.reg[id]={n:0,avg:w.now%D,last:0,warm:0})};
 L.visit=(c,p)=>{const k=w.get(c.owner),d=day(),m=w.now%D;if(!k||k===p)return;
  const known=L.regulars(c)[p.id];if(!known&&p.id!=='you'&&!(w.bond(k,p)>.2)){return}
  const g=fresh(c,p.id);if(g.last===d)return;g.missed=0;g.n++;g.last=d;g.avg=Math.round(g.n<3?m:g.avg+(m-g.avg)*.18);
  // not everybody clicks: each pair has a warmth it will settle at, and most settle short of friendship
  const top=p.id==='you'?1:.12+.72*Math.pow(w.rng('click/'+k.id+p.id)(),1.3);
  g.warm=Math.round(Math.max(g.warm,Math.min(top,g.warm+(p.id==='you'?.13:.008+.018*(k.kind_??.5)*(.5+(p.chatty??.5)))))*1000)/1000;w.dirty=1;
  if(g.warm>=.5&&!g.friend){g.friend=d;w.bond(k,p,Math.max(0,.3-w.bond(k,p)));w.bond(p,k,Math.max(0,.3-w.bond(p,k)));k.touched=p.touched=1}};
 /* The extra cup. A keeper sets one out for a friend a little before their hour. Nothing says it will be drunk. */
 L.cup=c=>{const d=day(),m=w.now%D,R=L.regulars(c);let b=null;
  for(const id in R){const g=R[id];if(g.warm<.5||g.n<5||g.last===d)continue;const t=m-(g.avg-14);if(t<0||t>170)continue;if(!b||g.warm>b.g.warm)b={who:id,g,since:g.avg-14,late:m-g.avg-12,cold:t>48}}return b};
 L.waited=c=>{const d=day(),R=c.sv?.reg;if(!R)return null;for(const id in R)if(R[id].missed===d-1||R[id].missed===d&&R[id].last!==d)return id;return null};
 L.evening=c=>{const d=day();for(const id in L.regulars(c)){const g=L.regulars(c)[id];if(g.warm>=.5&&g.n>=5&&g.last!==d)fresh(c,id).missed=d}w.dirty=1};


 /* ── A day goes by. km(p) is how far their own plan took them ── */
 L.dayEnds=o=>{const doy=o.doy??day();
  for(const p of w.all('person')){if(p.id==='you'||p.job==='putn')continue;L.walk(p,o.km(p));for(const i of L.worn(p))if(i.wear>=1)L.renew(p,i)}
  for(const e of homes())if(people(e.id).length)useUp(e,o.shut);
  for(const e of[...homes().filter(h=>people(h.id).length),...shops()])for(const s in SUPPLIES){const v=met(e,s);v.q=Math.round(((v.q||0)+L.dayUse(e,doy,s))*10)/10;
   if(v.slip&&day()-v.slip>=4&&!o.shut)settle(e,s,holder(e,v.owed+40),v.owed);if(v.slip&&day()-v.slip>62)v.cut=day()}
  for(const c of shops())if(trade(c).haunt)L.evening(c);
  if(o.dom===10)L.payday();w.dirty=1};
 // wages in, and most of them out again on rent and everything else nothing here follows
 L.payday=()=>{const J=body('privreda');for(const p of w.all('person')){const j=LORE.job[p.job];if(p.id==='you'||p.job==='putn'||!j||p.age<18)continue;const wage=j[4];w.pay(J,p,wage);const out=Math.round(wage*(.52+.14*w.rng('sp/'+p.id)()));pay(p,J,Math.min(out,p.purse));p.touched=1}w.dirty=1};

 /* ── What nobody has looked at ── */
 const starter=e=>once('kvas/'+e.id,()=>{const H=homes().filter(h=>people(h.id).length),i=H.indexOf(e),r=w.rng('kvas/'+e.id);if(i<0||i&&r()>.42)return null;
   if(!i)return{hands:0,from:null,year:1911};let j=-1;for(let k=0;k<40&&j<0;k++){const q=r()*i|0;if(q===0||starter(H[q]))j=q}const from=H[Math.max(0,j)],up=starter(from);return{from:from.id,hands:up.hands+1,year:Math.min(1977,up.year+1+(r()*14|0))}});
 L.starter=starter;
 // the back of the cupboard at an address
 L.behind=e=>once('back/'+e.id,()=>{
  const r=w.rng('back/'+e.id),F=people(e.id),out=[],kids=F.filter(p=>p.age<20),M=F.find(p=>!p.fem&&p.age>27),W_=F.find(p=>p.fem&&p.age>23),yr=1958+(r()*18|0);
  out.push(['Behind the cupboard','The boards are lined with '+pick(r,['Oslobođenje','Sloboda','Sport'])+' from '+pick(r,['March','June','October','January'])+' '+yr+'. Someone has done half the crossword.']);
  if(kids.length&&r()<.75){const k=kids[0],a=Math.max(3,k.age-1-(r()*4|0));out.push(['Pencil marks on the door frame',k.name+' at '+a+', '+(88+(a-3)*6.4|0)+' cm'+(kids[1]?'. '+kids[1].name+' is on the other side, because they argued':'')+'.'])}
  if(M&&W_&&r()<.6){const y=1978-Math.min(M.age,W_.age)+20+(r()*5|0);if(y<1978)out.push(['Slid down behind the drawer','A photograph, '+M.name+' and '+W_.name+', '+y+'. Nobody has missed it.'])}
  out.push(['At the back of a drawer',pick(r,['A key that opens nothing in this house.','Eleven buttons, no two alike, and a tooth.','A tram ticket from Sarajevo with a phone number on it.','The guarantee for a radio that was thrown out in 1969.','Two candles and a dead battery, for power cuts.','A wrapped sugar cube from the Hotel Neretva.','A ration book, kept in case.','String. All the pieces too short to be of use.'])]);
  out.push(['Under the table',pick(r,['The joiner wrote “3 od 7” in pencil. The other six are somewhere.','A matchbox folded small, under the short leg.','A dried drip of the varnish, which never got sanded.','A child has written their own name, and then a rude word.','Chewing gum, two colours, two generations.'])]);
  const s=starter(e);if(s)out.push(['A jar at the back, under a cloth',s.from?'Bread starter.':'Bread starter. As far as anyone can say, this street’s began here, in '+s.year+'.',s.from,s.hands]);return out});
 // and the underside of a thing
 L.under=e=>once('under/'+e.id,()=>{
  const r=w.rng('under/'+e.id),o=w.get(e.owner0||e.owner),y=1978-(1+r()*r()*24|0),out=[],shop=e.shop&&w.get(e.shop),K=kinds.get(e.type)||kinds.get('anything'),smith=K.craft&&shop?.type===K.craft&&w.get(shop.owner);
  if(K.craft)out.push(['Made',smith?'By '+full(smith)+', here, '+pick(r,['this spring','in the winter, when it is quiet','last month']):'In the bazaar, '+y,smith?.id]);else out.push(['Made',[].concat(K.maker||'')[r()*[].concat(K.maker||'').length|0]+(shop?'':', '+y)]);
  if(K.marks)out.push([K.vehicle?'If you got down and looked':'Underneath',pick(r,K.marks).replace('#',120000+(r()*700000|0)).replace('{y}',y)]);
  if(!shop&&o&&o.kind==='person'&&K.vehicle&&y<1977){const h=homes()[r()*homes().length|0],was=people(h.id).find(p=>p.age>30);if(was&&was!==o)out.push(['Before '+o.name,'It was '+full(was)+'’s until '+Math.min(1977,y+3+(r()*5|0))+'. They have never mentioned it to each other since.',was.id])}
  return out});

 /* ── What is on their mind, if any of this is. Always true, or not said ── */
 L.grumble=p=>{
  const h=w.get(p.hid),d=day(),shop=shops().find(q=>q.owner===p.id),kg=(g,K)=>K.unit==='g'?[(g/1000).toFixed(1).replace('.',',')+' kg',(g/1000).toFixed(1)+' kg']:[String(Math.round(g)),String(Math.round(g))];
  if(shop){const T=trade(shop);
   if(T.haunt){const c=L.cup(shop),m=L.waited(shop),q=m&&w.get(m);if(c&&c.who!=='you')return L.askCup(shop);if(q&&m!=='you')return[`${q.name} jučer nije ${q.fem?'svratila':'svratio'}. Nadam se da je sve u redu.`,`${q.name} didn’t come by yesterday. I hope everything’s all right.`]}
   for(const k in shop.sv?.order||{}){const K=kinds.get(k),q=shop.sv.order[k];if(K.from in TRADES)continue;const g=kg(L.left(shop,k),K);return[`${K.bs}: ostalo ${g[0]}. ${q.day>d?'Sutra stiže još.':'Kasne s robom.'}`,`I’m down to ${g[1]} of ${K.en}. ${q.day>d?'More comes tomorrow.':'The delivery’s late.'}`]}
   const b=L.bench(shop);if(b.length)return[`Na popravci mi je ${b.length} ${b.length===1?'komad':b.length<5?'komada':'komada'}. Cijeli grad hoda na mojim rukama.`,`I’ve ${b.length} thing${b.length===1?'':'s'} here to mend. The whole town walks on my work.`]}
  for(const s in SUPPLIES){const v=h&&got(h,s);if(v?.slip&&p.age>17)return[`Ostavili su nam papirić, ${SUPPLIES[s].bs.toLowerCase()}. ${v.owed} dinara.`,`They left us a slip for the ${SUPPLIES[s].en}. ${v.owed} dinars.`]}
  for(const i of L.worn(p)){if(i.away)return['Dobre su mi kod majstora. Ove me žuljaju.',`My good ${i.K.en} are being mended. These ones pinch.`];if(i.wear>=1&&i.K.worn)return i.K.worn}
  if(p.age>15&&h?.sv){for(const k in h.sv.owes||{}){const q=w.get(h.sv.owes[k].by),K=kinds.get(k);return[`Ostali smo bez toga usred nedjelje, ${K.bs.toLowerCase()}. Hvala Bogu za komšiluk.`,`We ran out of ${K.en} with the shops shut. ${q?full(q)+' lent us some. ':''}Thank God for neighbours.`]}
   for(const k in h.sv.without||{})if(d-h.sv.without[k]<3)return kinds.get(k).out}
  for(const s in SUPPLIES){const v=h&&got(h,s);if(v?.last&&v.bill&&d-v.last.day<8&&p.age>24){const b=L.power(h,s).has.map(kinds.get).find(K=>K.blame)?.blame||['A ugasim svako svjetlo.','And I turn off every light.'];return[`${SUPPLIES[s].bs} ${v.bill} dinara! ${b[0]}`,`${v.bill} dinars for ${SUPPLIES[s].en}! ${b[1]}`]}}
  return null};
 const oclock=m=>{m=Math.round(m/15)*15;return String(m/60|0)+':'+String(m%60).padStart(2,'0')};
 L.askCup=c=>{const q=L.cup(c);if(!q)return null;if(q.who==='you')return q.cold?['Tvoja je. Ohladila se.','It’s yours. It’s gone cold.']:['Tvoja je. Sjedi.','It’s yours. Sit down.'];
  const p=w.get(q.who),n=full(p);return q.late>0?[`${p.name}? Obično je dosad tu.`,`${n}? … Usually here by now.`]:[`To čeka na nekog. ${p.name} dođe oko ${oclock(q.g.avg)}.`,`That’s for ${n}. Comes in around ${oclock(q.g.avg)}.`]};
 Object.assign(L,{homes,people,shops,trade,shopOf,body,day,full,perDay,demand,makes,townUse,trades:TRADES});return L}
