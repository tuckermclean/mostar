/* The material side of life: shoes, coffee, electricity, wages, and the backs of cupboards.
   Pure rules, like world.js: no drawing, no clock of its own.

   Two ideas hold it up.
   1. Nothing is made up until someone looks. A description is worked out from the entity's id and from what is already true of it
      (age, trade, household, neighbours), so it is the same every time and cannot contradict the rest. Looking stores nothing.
   2. Only change is stored, in e.sv: metres walked, grams of coffee, kilowatt-hours, who came in for coffee and when.
   Sourced figures and invented ones are listed in ENTITIES.md. */
const TARIFF=.92; // dinars per kWh: the 1978 household average in neighbouring Croatia
const CUP=7,BAG=250,SACK=10000,ROAST=.84; // grams; coffee loses about a sixth of its weight in the roasting
const COST={kafa:140,sirova:100,djon:90}; // dinars: retail coffee per kg, green coffee per kg, a new pair of soles. All invented
const SHOES={
 patike:['Platnene patike','canvas plimsolls','Borovo, Vukovar',450,120,0],
 startas:['Startas','Startas canvas shoes','Borovo, Vukovar',620,190,0],
 borosana:['Borosana','Borosana work shoes','Borovo, Vukovar',1100,260,0],
 cipele:['Kožne cipele','leather lace-ups','Borovo, Vukovar',850,420,1],
 radne:['Radne cipele','work boots','issued at the plant',1300,380,1],
 cizme:['Službene cipele','uniform shoes','issued by the militia',1000,400,1],
 salonke:['Salonke','court shoes','bought on a day trip to Trieste',520,480,1],
 opanci:['Opanci','leather opanci','made by hand in the bazaar',700,180,1],
 sandale:['Sandale','leather sandals','Borovo, Vukovar',600,220,1]};
const APPL={ // name, share of homes in 1978, kWh a day, watts on the plate
 frizider:['fridge',.64,1.05],tv:['television',.66,.42],sporet:['electric cooker',.60,1.0],bojler:['water heater',.42,1.15],masina:['washing machine',.44,.30],
 usisivac:['vacuum cleaner',.35,.05],pegla:['iron',.93,.10],radio:['radio',.92,.06],grijalica:['electric heater',.36,0]};
// what an average household used in a year: Mostar in 1966 and 1967, Bosnia in 1970, then drawn on to 1978
const YEARKWH=y=>y<1960?480:y<1966?600+(y-1960)*42:y<1970?855+(y-1966)*81:1180+(y-1970)*95;

function makeLedger(w){
 const L={},memo=new Map(),D=1440;
 const once=(k,f)=>{if(!memo.has(k))memo.set(k,f());return memo.get(k)};
 const day=()=>Math.floor(w.now/D),sv=e=>e.sv||(e.sv={}),pick=(r,a)=>a[r()*a.length|0];
 const body=(id,name)=>w.get(id)||w.add({kind:'body',id,name,purse:5e6,purse0:5e6});
 const struja=body('struja','Elektro-Hercegovina'),razvitak=body('razvitak','Razvitak, department store and wholesaler'),carsija=body('privreda','Employers and shops across town');
 const pay=(a,b,din)=>din>0&&w.pay(a,b,din);
 const full=p=>p.name+(p.sur?' '+p.sur:'');
 const homes=()=>once('homes',()=>w.all('home'));
 const people=hid=>once('hh/'+hid,()=>w.all('person').filter(p=>p.hid===hid));
 const shops=()=>once('shops',()=>w.all('shop'));
 const cafes=()=>once('cafes',()=>shops().filter(s=>s.type==='cafe'));
 const cobbler=()=>once('cobbler',()=>shops().find(s=>s.type==='leather')||null);
 // whoever in the house has the money: a child's shoes come out of a parent's purse
 const payer=(p,din)=>p.age>=18&&p.purse>=din?p:people(p.hid).filter(q=>q.age>=18&&q.purse>=din).sort((a,b)=>b.purse-a.purse)[0]||null;
 const book=(e,bs,en,din)=>{const s=sv(e);(s.book||(s.book=[])).unshift([Math.floor(w.now),bs,en,din]);if(s.book.length>10)s.book.length=10;w.dirty=1};

 /* ── Shoes ── */
 L.shoes=p=>{
  const b=once('shoe/'+p.id,()=>{
   const r=w.rng('shoe/'+p.id),f=p.fem,a=p.age,j=p.job,q=r();
   const k=a<14?(q<.7?'patike':'sandale'):j==='mil'?'cizme':(j==='soko'||j==='voz'||j==='ink')&&q<.6?'radne':f&&['salaj','duhan','ucit','trg'].includes(j)&&q<.6?'borosana':
    p.type==='shawl'||p.type==='elder'&&q<.12?'opanci':a<27?(q<.55?'startas':f?'sandale':'cipele'):f&&p.type==='lady'?(q<.5?'salonke':'sandale'):q<.88?'cipele':'sandale';
   const S=SHOES[k],daily=a<14?4.2:a>61?2.1:3.4,made=k==='opanci'&&cobbler();
   // how far they have gone, and so how old they are and how often they have been under the hammer
   const total=r()*S[3]*(S[5]?2.6:.96),n=Math.floor(total/S[3]),yr=1978+(246-total/daily)/365;
   const size=a<14?Math.round(27+(a-7)*1.35):f?36+(r()*4|0):41+(r()*5|0);
   const side=pick(r,['The left heel is worn on the outside. The right one isn’t.','The lace on the left has been broken and knotted.','A folded piece of newspaper under the insole, for the fit.',
    'Lime dust in the welt that no brush gets out.','A name inked under the tongue: '+full(p)+'.','One eyelet is missing and has been for some time.','Newer laces than shoes.','A size too big. They were on offer.',
    ...(p.kin||[]).map(i=>w.get(i)).filter(q=>q&&!!q.fem===!!f&&q.age>a&&a<17).map(q=>'Handed down from '+q.name+'. The initials inside are not theirs.')]);
   return{k,size,n,km:total-n*S[3],got:k==='startas'?Math.max(1976.3,yr):yr,side,made:made?made.id:null}});
  const s=p.sv?.shoe||{},k=s.k||b.k,S=SHOES[k],km=(s.km??b.km)+(p.sv?.km||0);
  return{k,bs:S[0],en:S[1],maker:b.made&&!s.bought?null:S[2],madeBy:s.bought?null:b.made,size:b.size,km,life:S[3],wear:km/S[3],mends:s.n??b.n,sole:!!S[5],
   got:s.bought!=null?s.bought:null,year:b.got,side:s.bought!=null?'Still stiff at the heel. A week of blisters in them yet.':b.side,mend:s.mend>day()-1?s.mend:null}};
 L.walk=(p,km)=>{const s=sv(p);s.km=Math.round(((s.km||0)+km)*100)/100;w.dirty=1};
 // worn through: a leather pair goes to be resoled, anything else is replaced. No money, and they go on being worn
 L.mend=(p,must)=>{
  const s=L.shoes(p);if(s.wear<1&&!must||s.mend)return null;
  const c=cobbler(),o=c&&w.get(c.owner),st=sv(p);
  if(s.sole&&s.mends<4&&o&&o!==p){
   const q=p.id==='you'?(p.purse>=COST.djon?p:null):payer(p,COST.djon+40);if(!q||!pay(q,o,COST.djon))return null;
   st.shoe={...st.shoe,k:s.k,n:s.mends+1,km:0,mend:day()+2};st.km=0;
   const l=sv(c).bench||(sv(c).bench=[]);l.unshift({p:p.id,k:s.k,till:day()+2});if(l.length>14)l.length=14;
   if(p.hid&&w.get(p.hid))book(w.get(p.hid),'Đon, '+p.name,'New soles, '+p.name,COST.djon);return'mended'}
  if(p.id==='you')return null;
  const S=SHOES[s.k],q=payer(p,S[4]+60);if(!q||!pay(q,razvitak,S[4]))return null;
  st.shoe={k:s.k,n:0,km:0,bought:day()};st.km=0;if(w.get(p.hid))book(w.get(p.hid),S[0]+', '+p.name,'Shoes for '+p.name,S[4]);return'bought'};
 L.bench=c=>(c.sv?.bench||[]).filter(b=>b.till>=day());

 /* ── Electricity ── */
 L.power=e=>once('pow/'+e.id,()=>{
  const r=w.rng('pow/'+e.id),shop=e.kind==='shop',F=shop?[]:people(e.id),n=F.length||1,kids=F.some(p=>p.age<18),rich=F.some(p=>p.job==='gast')?.25:0;
  const has=shop?[]:Object.keys(APPL).filter(k=>r()<APPL[k][1]+rich+(k==='masina'&&kids?.12:0));
  const wired=shop?1954+(r()*14|0):1949+Math.floor(r()*r()*20),rooms=shop?1:2+(r()*3|0),lamp=shop?.25:.10*rooms;
  const base=shop?(e.type==='cafe'?7.5:e.type==='fruit'?1.6:.8):has.reduce((s,k)=>s+APPL[k][2],0)+n*(has.includes('sporet')?.42:.05)+n*(has.includes('bojler')?.55:0);
  let read=0;for(let y=wired;y<1978;y++)read+=YEARKWH(y)*(shop?base/5:(base+.5)/4.6);
  return{has,wired,rooms,base,lamp,heat:has.includes('grijalica'),no:String(100000+(r()*899999|0)),read0:Math.round(read+YEARKWH(1978)*.67*(shop?base/5:(base+.5)/4.6))}});
 L.kwhDay=(e,doy)=>{const P=L.power(e),c=Math.cos((doy-15)/365*2*Math.PI); // 1 in January, -1 in July
  return e.sv?.cut?0:P.base+P.lamp*(2.6+1.9*c)+(P.heat?Math.max(0,c-.35)*7:0)};
 L.meter=e=>{const P=L.power(e);return P.read0+(e.sv?.kwh||0)};
 L.lastRead=e=>e.sv?.last||once('last/'+e.id,()=>{const k=e.readAgo??Math.floor(w.rng('read/'+e.id)()*28)+1;return{day:246-k,read:L.power(e).read0-k*L.kwhDay(e,230)}});
 L.due=e=>Math.round((L.meter(e)-L.lastRead(e).read)*TARIFF);
 const settle=(e,q,din)=>{if(!q||!pay(q,struja,din))return false;const s=sv(e);s.owed=0;s.slip=0;if(s.cut)s.cut=0;book(e,'Struja','Electricity',din);return true};
 const owner=e=>e.kind==='shop'?w.get(e.owner):null;
 const holder=(e,din)=>e.kind==='shop'?(owner(e)?.purse>=din?owner(e):null):people(e.id).filter(p=>p.age>=18&&p.purse>=din).sort((a,b)=>b.purse-a.purse)[0]||null;
 // the reader writes down the number. If somebody with money is in, they pay on the step; if not, a slip goes under the door
 L.read=(e,inside)=>{
  const s=sv(e),kwh=L.meter(e)-L.lastRead(e).read,bill=Math.max(5,Math.round(kwh*TARIFF));s.last={day:day(),read:L.meter(e)};s.bill=bill;s.used=Math.round(kwh);s.owed=(s.owed||0)+bill;w.dirty=1;
  const q=holder(e,s.owed);const paid=!!(inside&&settle(e,q,s.owed));if(!paid&&!s.slip)s.slip=day();return{kwh:s.used,bill,paid,owed:s.owed||0}};

 /* ── Coffee at home. A household drinks what it drinks, buys a quarter kilo when the tin is empty, and on a Sunday knocks next door ── */
 L.tin=e=>e.sv?.kafa??once('tin/'+e.id,()=>Math.round(20+w.rng('tin/'+e.id)()*380));
 const thirst=e=>once('thirst/'+e.id,()=>people(e.id).filter(p=>p.age>=16).length*6.3*(.5+w.rng('thirst/'+e.id)()));
 const next=(e,k=0)=>once('next/'+e.id,()=>homes().filter(h=>h!==e&&people(h.id).length).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,6))[k];
 const dist=(a,b)=>Math.hypot(a.at[0]-b.at[0],a.at[2]-b.at[2]);
 const coffeeDay=(e,shut)=>{
  if(!people(e.id).length)return;const s=sv(e);s.kafa=Math.round(L.tin(e)-thirst(e)*(.7+.6*w.rng(e.id+'c'+day())()));
  if(s.kafa>0)return;
  if(!shut){const din=Math.round(COST.kafa*BAG/1000),q=people(e.id).filter(p=>p.age>=16&&p.purse>=din).sort((a,b)=>b.purse-a.purse)[0];
   if(q&&pay(q,razvitak,din)){s.kafa=BAG;book(e,'Kafa, četvrt kile','Coffee, a quarter kilo',din);
    if(s.owes){const h=w.get(s.owes.to);if(h){sv(h).kafa=L.tin(h)+s.owes.g;s.kafa-=s.owes.g}delete s.owes}}else s.kafa=0;return}
  s.kafa=0;if(s.owes)return;
  for(let k=0;k<6;k++){const h=next(e,k);if(!h||L.tin(h)<120)continue;const a=people(e.id).find(p=>p.age>=16),b=people(h.id).find(p=>p.age>=16);if(!a||!b||w.bond(a,b)<-.1)continue;
   sv(h).kafa=L.tin(h)-60;s.kafa=60;s.owes={to:h.id,by:b.id,g:60,day:day()};w.bond(a,b,.05);w.bond(b,a,.03);a.touched=b.touched=1;book(e,'Fildžan kafe od '+full(b),'Borrowed a cup of ground coffee from '+full(b),0);return}};

 /* ── The café’s store: green coffee in a sack, roasted in a tin, seven grams to a cup ── */
 L.store=c=>c.sv?.green!=null?c.sv:once('store/'+c.id,()=>{const r=w.rng('store/'+c.id);return{green:2600+(r()*7600|0),tin:250+(r()*900|0),got:246-(r()*18|0),cups:0,sold:0}});
 const store=c=>{const s=sv(c);if(s.green==null)Object.assign(s,{...L.store(c)});return s};
 L.hasCoffee=c=>L.store(c).tin>=CUP;
 L.morning=(c,shut)=>{const s=store(c),o=w.get(c.owner);s.yest=s.cups;const want0=((s.yest||0)+(s.turned||0))*CUP;s.cups=s.turned=0;s.in=0;
  if(s.order&&s.order<=day()&&!shut){const din=COST.sirova*SACK/1000;if(o&&pay(o,razvitak,din)){s.green+=SACK;s.got=day();s.in=day();s.order=0;book(c,'Sirova kafa, vreća','Green coffee, one sack',din)}}
  // roast enough for a day like the last few, a kilo or so at a time in the drum
  s.need=Math.round(s.need?s.need*.6+Math.max(280,want0)*.4:(c.seats||5)*11*CUP);const want=s.need*1.5-s.tin;
  if(want>120&&s.green>0){const g=Math.round(Math.min(want/ROAST,s.green,3000));s.green-=g;s.tin=Math.round(s.tin+g*ROAST);s.roast=day()}
  if(s.green<Math.max(2500,s.need*4)&&!s.order)s.order=day()+1;w.dirty=1};

 /* ── Regulars. Some people have a café and an hour. Coming in day after day is what makes a friend of the keeper; nobody has to be watching ── */
 L.haunt=p=>once('haunt/'+p.id,()=>{
  if(p.id==='you'||p.job==='putn'||p.age<20||p.job==='kaf'||!p.hid)return null;const C=cafes().filter(c=>c.seats!==0);if(!C.length)return null;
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
 // one coffee over the counter: money one way, seven grams the other
 L.serve=(c,p,price)=>{const s=store(c),k=w.get(c.owner);if(s.tin<CUP){s.turned=(s.turned||0)+1;return false}if(p!==k&&price&&!pay(p,k,price))return false;s.tin-=CUP;s.cups++;s.sold=(s.sold||0)+1;w.dirty=1;L.visit(c,p);return true};
 /* The extra cup. A keeper sets one out for a friend a little before their hour. Nothing says it will be drunk. */
 L.cup=c=>{const d=day(),m=w.now%D,R=L.regulars(c);let b=null;
  for(const id in R){const g=R[id];if(g.warm<.5||g.n<5||g.last===d)continue;const t=m-(g.avg-14);if(t<0||t>170)continue;if(!b||g.warm>b.g.warm)b={who:id,g,since:g.avg-14,late:m-g.avg-12,cold:t>48}}return b};
 L.waited=c=>{const d=day(),R=c.sv?.reg;if(!R)return null;for(const id in R)if(R[id].missed===d-1||R[id].missed===d&&R[id].last!==d)return id;return null};
 L.evening=c=>{const d=day();for(const id in L.regulars(c)){const g=L.regulars(c)[id];if(g.warm>=.5&&g.n>=5&&g.last!==d)fresh(c,id).missed=d}w.dirty=1};

 /* ── A day goes by. km(p) is how far their own plan took them ── */
 L.dayEnds=o=>{const doy=o.doy??day();
  for(const p of w.all('person')){if(p.id==='you'||p.job==='putn')continue;L.walk(p,o.km(p));if(L.shoes(p).wear>=1)L.mend(p)}
  for(const e of homes()){if(!people(e.id).length)continue;const s=sv(e);s.kwh=Math.round(((s.kwh||0)+L.kwhDay(e,doy))*10)/10;coffeeDay(e,o.shut);
   if(s.slip&&day()-s.slip>=4&&!o.shut)settle(e,holder(e,s.owed+40),s.owed);if(s.slip&&day()-s.slip>62)s.cut=day()}
  for(const e of shops()){const s=sv(e);s.kwh=Math.round(((s.kwh||0)+L.kwhDay(e,doy))*10)/10;if(s.slip&&day()-s.slip>=4&&!o.shut)settle(e,holder(e,s.owed),s.owed)}
  for(const c of cafes())L.evening(c);
  if(o.dom===10)L.payday();w.dirty=1};
 // wages in, and most of them out again on food and everything else this file does not follow
 L.payday=()=>{for(const p of w.all('person')){const j=LORE.job[p.job];if(p.id==='you'||p.job==='putn'||!j||p.age<18)continue;const wage=j[4];w.pay(carsija,p,wage);const out=Math.round(wage*(.84+.1*w.rng('sp/'+p.id)()));pay(p,carsija,Math.min(out,p.purse));p.touched=1}w.dirty=1};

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
  const r=w.rng('under/'+e.id),o=w.get(e.owner0||e.owner),y=1978-(1+r()*r()*24|0),out=[],shop=e.shop&&w.get(e.shop),smith=shop?.type==='copper'&&w.get(shop.owner);
  const P={fildzan:[['Made',pick(r,['Porcelain, Jugokeramika, Zaprešić','Porcelain, Titov Veles']),'A thumbprint in the glaze under the foot, from whoever dipped it.','A hair crack that has been there since the kiln.','The seconds mark, half rubbed off.']],
   dzezva:[['Made','','The tinning inside was done in one go and shows where he turned it.','Two hammer strokes closer together than the rest. Somebody spoke to him.','A tiny punch mark by the handle: his, not his father’s.']],
   bicikl:[['Made',pick(r,['Rog, Ljubljana','Partizan, Subotica']),'Frame number '+(120000+(r()*700000|0))+' under the crank, under the dirt.','A coin wedged beneath the saddle clip to stop it squeaking.','The back tyre is newer than the front. It always is.']],
   auto:[['Made','Zastava, Kragujevac','Under the driver’s seat: a comb, a hotel pencil, forty-one dinars nobody knows about.','The spare has never been out of the boot.','Someone has written a mileage on the door post and the word “ulje”.']],
   cilim:[['Woven','By hand, '+pick(r,['Stolac','Sarajevo','Gacko']),'On the back you can see where she ran out of one red and started another.','One row goes the wrong way. It was left in on purpose, or that is what is said.']],
   sto:[['Made','A joiner’s shop across the river','Underneath in pencil: “kafana, 6 kom.”','A folded beer mat under one foot.','A ring from every glass since '+y+'.']],
   klupa:[['Made','The town workshop','The boards were painted on the side you can see.','Two sets of initials, one crossed out.']],
   lampa:[['Made','Cast in Ilijaš','The hatch at the bottom is held by a screw that doesn’t belong to it.','A swallow’s nest was scraped off the bracket in the spring.']]}[e.type]||[['Made',pick(r,['Here in the bazaar','In a factory nobody here has seen']),'The side against the wall is a different colour.','A price in pencil, older than the money.']];
  const q=P[0];if(smith||['dzezva','ibrik','tepsija'].includes(e.type)){const a=smith||null;out.push(['Made',a?'By '+full(a)+', here, '+pick(r,['this spring','in the winter, when it is quiet','last month']):'In the bazaar, '+y,a?.id])}else out.push([q[0],q[1]+(shop?'':', '+y)]);
  const n=q.slice(2);out.push([['bicikl','auto'].includes(e.type)?'If you got down and looked':'Underneath',pick(r,n)]);
  if(!shop&&o&&o.kind==='person'&&['bicikl','auto'].includes(e.type)&&y<1977){const h=homes()[r()*homes().length|0],was=people(h.id).find(p=>p.age>30);if(was&&was!==o)out.push(['Before '+o.name,'It was '+full(was)+'’s until '+Math.min(1977,y+3+(r()*5|0))+'. They have never mentioned it to each other since.',was.id])}
  return out});

 /* ── What is on their mind, if any of this is. Always true, or not said ── */
 L.grumble=p=>{
  const h=w.get(p.hid),f=p.fem,s=L.shoes(p),d=day(),shop=shops().find(q=>q.owner===p.id);
  if(shop?.type==='cafe'){const c=L.cup(shop),m=L.waited(shop),q=m&&w.get(m);if(c&&c.who!=='you')return L.askCup(shop);if(q&&m!=='you')return[`${q.name} jučer nije ${q.fem?'svratila':'svratio'}. Nadam se da je sve u redu.`,`${q.name} didn’t come by yesterday. I hope everything’s all right.`];
   const g=L.store(shop);if(g.tin<120&&g.green<200)return['Kafe više nema. Čekam robu.','There’s no more coffee. I’m waiting for the delivery.'];if(g.order)return[`Ostalo mi je ${(g.green/1000).toFixed(1).replace('.',',')} kila sirove kafe. Sutra stiže vreća.`,`I’m down to ${(g.green/1000).toFixed(1)} kilos of green coffee. A sack comes tomorrow.`]}
  if(shop?.type==='leather'){const b=L.bench(shop);if(b.length)return[`Čeka me ${b.length} ${b.length===1?'par':b.length<5?'para':'pari'} cipela. Cijeli grad hoda na mojim đonovima.`,`I’ve ${b.length} pair${b.length===1?'':'s'} of shoes waiting. The whole town walks on my soles.`]}
  if(h?.sv?.slip&&p.age>17)return[`Ostavili nam papirić za struju. ${h.sv.owed} dinara.`,`They left us a slip for the electricity. ${h.sv.owed} dinars.`];
  if(s.mend)return['Dobre su mi cipele kod majstora. Ove me žuljaju.','My good shoes are being resoled. These ones pinch.'];
  if(s.wear>=1)return['Propao mi đon. Čuvaj se kiše, kažu.','I’ve gone through the sole. Stay out of the rain, they tell me.'];
  if(h?.sv?.owes&&p.age>15){const q=w.get(h.sv.owes.by);return[`Ostali smo bez kafe u nedjelju. Hvala Bogu za komšiluk.`,`We ran out of coffee with the shops shut. ${q?full(q)+' lent us some. ':''}Thank God for neighbours.`]}
  if(h?.sv?.last&&h.sv.bill&&d-h.sv.last.day<8&&p.age>24)return[`Struja ${h.sv.bill} dinara! ${L.power(h).has.includes('bojler')?'To je onaj bojler.':'A ugasim svako svjetlo.'}`,`${h.sv.bill} dinars for electricity! ${L.power(h).has.includes('bojler')?'It’s that water heater.':'And I turn off every light.'}`];
  return null};
 const oclock=m=>{m=Math.round(m/15)*15;return String(m/60|0)+':'+String(m%60).padStart(2,'0')};
 L.askCup=c=>{const q=L.cup(c);if(!q)return null;if(q.who==='you')return q.cold?['Tvoja je. Ohladila se.','It’s yours. It’s gone cold.']:['Tvoja je. Sjedi.','It’s yours. Sit down.'];
  const p=w.get(q.who),n=full(p);return q.late>0?[`${p.name}? Obično je dosad tu.`,`${n}? … Usually here by now.`]:[`To čeka na nekog. ${p.name} dođe oko ${oclock(q.g.avg)}.`,`That’s for ${n}. Comes in around ${oclock(q.g.avg)}.`]};
 Object.assign(L,{homes,people,shops,cafes,cobbler,struja,razvitak,carsija,day,full,next});return L}
