/* ───────── World: who and what exists, what happened, and who knows about it ─────────
   Plain data and rules only: nothing here draws, makes sound or reads the clock on the wall, so it can be tested on its own, saved as text,
   and later moved to a server or worker unchanged. Everything that exists is an entity with a stable id; everything that happens goes through act().
   Bodies on screen, geometry and sounds point at entities by id, never the other way round. See ENTITIES.md. */
function makeWorld(seed=1978){
 const w={v:1,seed,now:0,ents:new Map(),log:[],n:0,dirty:0,sense:null,on:{}};
 const rnd=s=>{let a=(s>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const hash=s=>{let h=seed^0x9e3779b9;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),0x01000193)}return h>>>0};w.rng=id=>rnd(hash(id));
 w.add=e=>{if(w.ents.has(e.id))throw new Error('duplicate entity '+e.id);w.ents.set(e.id,e);return e};w.get=id=>w.ents.get(id);w.all=k=>[...w.ents.values()].filter(e=>e.kind==k);
 /* An act: who did what, where, to whom. see and loud are how far (m) it can be seen and heard; big (0..1) is how much it matters.
    w.sense(person,event) may refuse a witness (walls, asleep, indoors) or say 'saw' / 'heard'. */
 w.act=(verb,o)=>{const e={id:'e'+(++w.n),t:w.now,verb,who:o.who,to:o.to??null,at:o.at,place:o.place??null,big:o.big??.2,data:o.data||{},wit:[]};const see=o.see??12,loud=o.loud??6;
  for(const p of w.ents.values()){if(p.kind!='person'||p.id==o.who||!p.at)continue;const d=Math.hypot(p.at[0]-e.at[0],p.at[1]-e.at[1],p.at[2]-e.at[2]);if(d>Math.max(see,loud))continue;let how=d<=see?'saw':'heard';if(w.sense){how=w.sense(p,e,d,see,loud);if(!how)continue}
   e.wit.push(p.id);w.remember(p,e,how,e.big*(how=='saw'?1:.55))}
  w.log.push(e);if(w.log.length>600){const i=w.log.findIndex(q=>q.big<.25);w.log.splice(i<0?0:i,1)}w.dirty=1;(w.on[verb]||[]).forEach(f=>f(e));(w.on['*']||[]).forEach(f=>f(e));return e};
 w.event=id=>w.log.find(e=>e.id==id);
 // memory: how strongly something is held fades with time, slower the more it mattered; hearsay fades faster than sight
 w.remember=(p,e,how,big,from)=>{if(!p.mem)p.mem=[];const o=p.mem.find(m=>m.e==e.id);if(o){if(big>o.big){o.big=big;o.how=how}return o}const m={e:e.id,verb:e.verb,who:e.who,t:w.now,how,big,from:from??null};p.mem.push(m);if(p.mem.length>24){p.mem.sort((a,b)=>w.hold(b)-w.hold(a));p.mem.length=24}w.dirty=1;return m};
 w.hold=m=>m.big*Math.pow(2,-Math.max(0,w.now-m.t)/(1440*(.4+m.big*m.big*60)*(m.how=='told'?.5:m.how=='heard'?.7:1)));
 w.recall=(p,f=()=>1,min=.05)=>(p.mem||[]).filter(m=>w.hold(m)>min&&w.event(m.e)&&f(m,w.event(m.e))).sort((a,b)=>w.hold(b)-w.hold(a))[0]||null;
 // news travels: the strongest thing a knows and b does not
 w.gossip=(a,b)=>{const m=(a.mem||[]).filter(m=>w.hold(m)>.12&&m.who!=b.id&&w.event(m.e)&&!(b.mem||[]).some(q=>q.e==m.e)).sort((x,y)=>w.hold(y)-w.hold(x))[0];if(!m)return null;return w.remember(b,w.event(m.e),'told',w.hold(m)*.75,a.id)};
 w.bond=(a,b,d)=>{const k=a.bonds||(a.bonds={});if(d)k[b.id]=Math.max(-1,Math.min(1,(k[b.id]||0)+d));return k[b.id]||0};
 w.pay=(a,b,din)=>{if((a.purse||0)<din)return false;a.purse-=din;b.purse=(b.purse||0)+din;w.dirty=1;return true};
 w.buy=(p,th,at)=>{const s=w.get(th.owner);if(!s||th.held||!w.pay(p,s,th.price))return null;th.owner=p.id;th.held=p.id;return w.act('bought',{who:p.id,to:s.id,at:at||th.at,see:9,loud:4,big:.3,data:{thing:th.id,type:th.type,price:th.price}})};
 /* Whose is it? Every thing has an owner. Taking changes who holds it, not whose it is; only buying, giving or a gift changes that. */
 // Recognising a face and being introduced are separate. Only a direct sighting
 // can create this association. Keep it when the short event log rolls over.
 w.seeTheft=(observer,th)=>{
  const theft=th.taken,actor=theft&&w.get(theft.by);
  if(!actor||actor===observer)return;
  const seen=theft.seen??=[];
  if(seen.includes(observer.id))return;
  seen.push(observer.id);
  const owner=observer.id===th.owner;
  if(owner)theft.known=1;
  (observer.faces??={})[actor.id]={at:w.now,thing:th.id};
  observer.touched=1;
  w.bond(observer,actor,owner||observer.kin?.includes(th.owner)?-.62:-.22);
  w.dirty=1;
 };
 w.recentTheft=(observer,actor)=>{
  const face=observer.faces?.[actor.id];
  return !!face&&(w.now-face.at+365*1440)%(365*1440)<1440;
 };
 w.waryOf=(observer,actor)=>!!observer.faces?.[actor.id]&&
  (w.recentTheft(observer,actor)||w.bond(observer,actor)<=.10);
 // Only the first greeting per day helps repair a strained relationship.
 w.greet=(observer,actor)=>{
  const wary=w.waryOf(observer,actor);
  if(wary){
   const face=observer.faces[actor.id],day=Math.floor(w.now/1440);
   if(w.recentTheft(observer,actor)||face.lastGreeting===day)return;
   face.lastGreeting=day;
  }
  if(actor.id==='you'){
   const sv=observer.sv??={},day=Math.floor(w.now/1440);
   if(sv.greeted===day)return;
   sv.greeted=day;
  }
  w.bond(observer,actor,.06);
  observer.touched=w.dirty=1;
 };
 w.canLend=(owner,borrower,th)=>{
  if(th.owner!==owner.id||th.held||th.taken||w.waryOf(owner,borrower))return false;
  if(th.lent&&w.now<th.lent.till)return false;
  const b=w.bond(owner,borrower);
  return b>.10||owner.kind_>.62&&b>-.1;
 };
 w.take=(p,th,at,o={})=>{
  th.held=p.id;
  const lent=th.lent&&th.lent.to==p.id&&w.now<th.lent.till;
  if(th.owner==p.id||lent)return null;
  th.taken={by:p.id,t:w.now,known:0};
  w.dirty=1;
  const e=w.act('took',{who:p.id,to:th.owner,at,see:o.see??18,loud:o.loud??5,big:.62,data:{thing:th.id,type:th.type,price:th.price}});
  th.taken.ev=e.id;
  for(const id of e.wit){
   const observer=w.get(id);
   if(observer.mem.some(m=>m.e===e.id&&m.how==='saw'))w.seeTheft(observer,th);
  }
  return e;
 };
 w.giveBack=(p,th,at)=>{
  th.held=null;
  const late=th.taken;
  th.taken=null;
  w.dirty=1;
  if(!late)return null;
  const e=w.act('returned',{who:p.id,to:th.owner,at,see:14,loud:4,big:.4,data:{thing:th.id,type:th.type,known:late.known}});
  const owner=w.get(th.owner);
  if(owner&&late.known){
   // act() already recorded actual witnesses. A distant owner hears about the return.
   if(!e.wit.includes(owner.id))w.remember(owner,e,'told',.4);
   if(late.seen?.includes(owner.id)&&late.by===p.id)w.bond(owner,p,.12);
  }
  return e;
 };
 w.knows=(p,verb,who,to)=>(p.mem||[]).find(m=>m.verb==verb&&m.who==who&&(to===undefined||w.event(m.e)?.to==to)&&w.hold(m)>.03);
 // what the town makes of someone: the feelings of those who have any
 w.standing=id=>{let n=0,s=0;for(const p of w.ents.values())if(p.kind=='person'&&p.id!=id&&p.bonds&&p.bonds[id]){n++;s+=p.bonds[id]}const a=n?s/Math.sqrt(n):0;return{n,a,word:!n?'Nobody knows you yet':a<-1.2?'Mothers call their children in when you pass':a<-.4?'People keep a hand on their purse':a<.25?'A few people know your face':a<.9?'You are greeted in the street':'They speak well of you in the bazaar'}};
 // goals are data too: progress is worked out from the world, not stored as a finished flag
 w.goalDone=(p,g)=>g.k=='save'?(p.purse||0)>=g.need:g.k=='see'?!!w.recall(p,m=>m.verb==g.verb&&m.how=='saw',0):false;
 // only what differs from the generated town is saved
 w.save=()=>{const o={v:1,now:w.now,n:w.n,log:w.log,p:{}};for(const e of w.ents.values()){const q={};if(e.mem&&e.mem.length)q.mem=e.mem;if(e.bonds&&e.touched)q.bonds=e.bonds;if(e.faces)q.faces=e.faces;if(e.purse!==undefined&&e.purse!==e.purse0)q.purse=e.purse;if(e.met)q.met=e.met;if(e.kind=='thing'&&(e.held||e.owner!=e.owner0))q.held=e.held||null,q.owner=e.owner;if(e.taken)q.taken=e.taken;if(e.lent)q.lent=e.lent;if(e.pursuit)q.pursuit=e.pursuit;if(e.sv)q.sv=e.sv;if(e.feats)q.feats=e.feats;if(Object.keys(q).length)o.p[e.id]=q}w.dirty=0;return o};
 w.load=o=>{
  if(!o||o.v!=1)return false;
  if(o.now>w.now)w.now=o.now;
  w.n=o.n;w.log=o.log||[];
  for(const id in o.p){
   const p=w.get(id);
   if(!p)continue;
   Object.assign(p,o.p[id]);
   if(o.p[id].bonds)p.touched=1;
  }
  // Older saves can still have an eyewitness account. Never infer a face
  // from a report, or replay the bond penalty on each reload.
  for(const p of w.all('person')){
   if(p.faces)continue;
   for(const m of p.mem||[]){
    if(m.verb!=='took'||m.how!=='saw')continue;
    const e=w.event(m.e),item=w.get(e?.data?.thing);
    if(!item||e.who!==m.who)continue;
    const faces=p.faces??={};
    if(!faces[m.who]||faces[m.who].at<m.t)faces[m.who]={at:m.t,thing:item.id};
    if(item.taken?.ev===e.id){
     const seen=item.taken.seen??=[];
     if(!seen.includes(p.id))seen.push(p.id);
    }
   }
  }
  return true;
 };
 return w}

/* The people of the town. Each is generated from the seed and their id, so they are the same person on every visit. */
const LORE={
 m:['Hasan','Mustafa','Alija','Salko','Ibrahim','Mirsad','Zijad','Emir','Safet','Ante','Ivan','Mate','Stipe','Jozo','Zvonko','Milan','Dragan','Jovan','Slobodan','Nikola','Petar','Enver','Fahro','Meho'],
 f:['Fatima','Emina','Hatidža','Zumra','Senija','Azra','Mirsada','Ajša','Marija','Ana','Ivka','Kata','Ruža','Jelena','Milica','Vera','Nada','Ljubica','Desa','Ševala','Munevera','Jasna'],
 // families: given names and surnames that go together. All invented pairings; nobody here is a real person
 fam:{a:{m:['Hasan','Mustafa','Alija','Salko','Ibrahim','Mirsad','Zijad','Emir','Safet','Enver','Fahro','Meho','Osman','Ismet','Nedžad','Adem'],f:['Fatima','Emina','Hatidža','Zumra','Senija','Azra','Mirsada','Ajša','Ševala','Munevera','Jasna','Đula','Sabaheta','Amra'],s:['Alić','Memić','Begić','Hadžić','Bajrić','Omeragić','Zukić','Kapić','Ćatić','Šehić','Mujkić','Tanović']},
  b:{m:['Ante','Ivan','Mate','Stipe','Jozo','Zvonko','Marko','Pero','Luka','Slavko'],f:['Marija','Ana','Ivka','Kata','Ruža','Zdenka','Mara','Iva'],s:['Marić','Zovko','Raguž','Vidović','Ljubić','Pavlović','Šarac','Bilić']},
  c:{m:['Milan','Dragan','Jovan','Slobodan','Nikola','Petar','Vaso','Đorđe','Branko','Rade'],f:['Jelena','Milica','Vera','Nada','Ljubica','Desa','Stana','Gordana'],s:['Savić','Popović','Đurić','Kovač','Ilić','Vuković','Lazić','Janjić']}},
 mah:['Brankovcu','Luci','Cernici','Donjoj Mahali','Mazoljicama','Carini','Podhumu','Zaliku'],mahE:['Brankovac','Luka','Cernica','Donja Mahala','Mazoljice','Carina','Podhum','Zalik'],
 from:[['Nevesinja','Nevesinje'],['Stoca','Stolac'],['Konjica','Konjic'],['Jablanice','Jablanica'],['Čapljine','Čapljina'],['Blagaja','Blagaj'],['Lištice','Lištica'],['Počitelja','Počitelj']],
 // key, title, male, female, English, monthly pay in dinars (placeholder)
 job:{pek:['baker','Pekar sam. Kad ti ustaneš, ja sam već gotov.','Pekarka sam. Kad ti ustaneš, ja sam već gotova.','I’m a baker. By the time you’re up, I’m finished.',4200],kaf:['café keeper','Držim ovu kafanu. Kafa je svježa.','Držim ovu kafanu. Kafa je svježa.','I run the café. The coffee’s fresh.',4300],trafik:['kiosk keeper','Držim trafiku. Novine, cigare, žvake.','Držim trafiku. Novine, cigare, žvake.','I keep the kiosk. Papers, cigarettes, chewing gum.',3600],taksi:['taxi driver','Taksiram. Gdje ćemo?','Taksiram. Gdje ćemo?','I drive a taxi. Where to?',4500],voza:['bread van driver','Razvozim hljeb od četiri ujutro.','Razvozim hljeb od četiri ujutro.','I’ve been delivering bread since four this morning.',3900],soko:['aircraft worker','Radim u Sokolu, na avionima.','Radim u Sokolu, u montaži.','I work at Soko, on the aircraft.',5200],duhan:['tobacco worker','Radim u Fabrici duhana.','Radim u Fabrici duhana, na pakovanju.','I work at the tobacco factory.',3900],salaj:['mill hand','Radim u „Đuri Salaju“, kod razboja.','Tkam u „Đuri Salaju“, tri smjene.','I work the looms at the cotton mill, three shifts.',3700],voz:['railwayman','Na željeznici sam, pruga Sarajevo–Ploče.','Prodajem karte na stanici.','I’m on the railway, the Sarajevo to Ploče line.',4300],ucit:['teacher','Učitelj sam, četvrti razred.','Učiteljica sam, četvrti razred.','I teach the fourth grade.',4600],stud:['student','Studiram ovdje, univerzitet je tek otvoren.','Studiram ovdje, univerzitet je tek otvoren.','I’m a student. The university has only just opened.',900],gast:['guest worker','Radim u Stuttgartu. Kući sam do ponedjeljka.','Radim u Münchenu. Kući sam do ponedjeljka.','I work in Germany. I’m home until Monday.',14000],penz:['pensioner','U penziji sam. Sad radim samo na sebi.','U penziji sam, ali unuci ne daju mira.','I’m retired. The grandchildren disagree.',2600],kuca:['at home','Kod kuće sam.','Kod kuće sam, a to je dva posla.','I keep house, which is two jobs.',600],kaz:['coppersmith','Kazandžija sam, treće koljeno.','Kazandžija sam, treće koljeno.','I’m a coppersmith, third generation.',4100],trg:['shopkeeper','Držim dućan u čaršiji.','Držim dućan u čaršiji.','I keep a shop in the bazaar.',4400],cevap:['ćevapi cook','Roštilj je moj zanat.','Roštilj je moj zanat.','The grill is my trade.',4000],ink:['meter reader','Čitam brojila. Znam svaka vrata u ovom gradu.','Čitam brojila. Znam svaka vrata u ovom gradu.','I read the electricity meters. I know every door in this town.',4200],mil:['militia officer','U miliciji sam dvanaest godina.','U miliciji sam.','Twelve years in the militia.',4800],imam:['imam','Služim ovu džamiju.','','I serve this mosque.',2900],skola:['pupil','Idem u školu. Nažalost.','Idem u školu. Odlikašica sam!','I go to school, sadly.',40],skak:['diver','Skačem s mosta od četrnaeste.','Skačem s mosta od četrnaeste.','I’ve been diving off the bridge since I was fourteen.',1500],putn:['visitor','','','Just passing through, with too much luggage.',9000]},
 // what they want: kind, dinars or event, male, female, English
 want:[['save',42000,'Štedim za fiću. Još malo pa ću ga i vidjeti.','Štedim za fiću. Muž misli da je za njega.','I’m saving for a Fićo.'],['save',9000,'Hoću televizor u boji prije zime.','Hoću televizor u boji prije zime.','I want a colour television before winter.'],['save',15000,'Kćerka se udaje na proljeće. Svadba košta.','Kćerka se udaje na proljeće. Svadba košta.','My daughter marries in spring. Weddings cost money.'],['save',60000,'Sprat po sprat, zidam kuću. Već sedam godina.','Sprat po sprat, zidamo kuću. Već sedam godina.','I’m building a house, floor by floor. Seven years now.'],['see','jumped','Volio bih još jednom vidjeti pravu lastu s mosta.','Voljela bih još jednom vidjeti pravu lastu s mosta.','I’d love to see one more proper swallow dive off the bridge.'],['wait','son','Čekam sina iz Njemačke. Piše, ali ne dolazi.','Čekam sina iz Njemačke. Piše, ali ne dolazi.','I’m waiting for my son to come home from Germany. He writes, but he doesn’t come.'],['wait','sea','Šezdeset kilometara do mora, a nikako da odem.','Šezdeset kilometara do mora, a nikako da odem.','Sixty kilometres to the sea, and I never get there.']],
 wantK:[['see','jumped','Hoću vidjeti skok. Pravi!','Hoću vidjeti skok. Pravi!','I want to see a jump. A real one!'],['save',350,'Skupljam za loptu, onu kožnu.','Skupljam za rošule.','I’m saving up for a proper ball.']],
 past:[['Otac mi je skočio s mosta ’36. O tome se i danas priča.','Otac mi je skočio s mosta ’36. O tome se i danas priča.','My father dived off the bridge in ’36. People still talk about it.'],['Tu sam prvi put poljubio ženu. Nasred mosta.','Tu me je muž zaprosio. Nasred mosta.','The middle of that bridge is where my marriage began.'],['Brata mi je uzela Neretva. S one druge strane.','Brata mi je uzela Neretva. S one druge strane.','The Neretva took my brother. From the other side.'],['Pamtim zadnji uski voz. Plakao je cijeli peron.','Pamtim zadnji uski voz. Plakao je cijeli peron.','I remember the last narrow-gauge train. The whole platform wept.'],['Ovu kaldrmu je slagao moj djed, kamen po kamen.','Ovu kaldrmu je slagao moj djed, kamen po kamen.','My grandfather laid these cobbles, stone by stone.'],['Jednom sam ovdje sreo Titu. Mahnuo mi je. Ili onom iza mene.','Jednom sam ovdje vidjela Titu. Mahnuo mi je. Ili onoj iza mene.','I saw Tito here once. He waved at me. Or at someone behind me.'],['Kad je mraz, most se noću čuje kako pucketa.','Kad je mraz, most se noću čuje kako pucketa.','On frosty nights you can hear the bridge ticking.']]};
const JOBS={lad:['soko','duhan','stud','gast','voz'],lad2:['stud','soko','duhan','gast'],worker:['soko','duhan','voz','trg'],coat:['penz','trg','ucit','voz'],elder:['penz'],lady:['ucit','salaj','duhan','trg'],nana:['penz','kuca'],shawl:['penz','kuca'],girl:['stud','salaj'],mum:['salaj','kuca','duhan','ucit'],boy:['skola'],kid:['skola'],officer:['mil'],imam:['imam'],smith:['kaz'],diver:['skak'],tourist:['putn']};
const FEMT=new Set(['lady','nana','shawl','girl','mum','kid']);
// what people carry and keep: it shows in the notes you keep about them
const BELONG={m:['a Darwil wristwatch','a cigarette case','a pocketknife','a transistor radio','a good hat','a set of files','a fishing rod','a chess set'],f:['a gold chain','a sewing machine','a handbag from Trieste','a coffee mill','a record player','a radio','a set of fildžani'],y:['jeans from Trieste','a cassette player','a guitar','a Velež scarf','a stack of comics'],k:['a leather ball','marbles','a slingshot','a Tito pioneer scarf','a skipping rope']};
function makePerson(w,id,type,role,o={}){const r=w.rng(id),pick=a=>a[r()*a.length|0],f=FEMT.has(type),kid=type=='boy'||type=='kid',old=type=='elder'||type=='nana'||type=='shawl';
 const jk=o.job||(role=='cook'?'cevap':role=='tourist'?'putn':role=='bather'?'stud':pick(JOBS[type]||['trg'])),J=LORE.job[jk],age=o.age??(kid?8+(r()*5|0):old?62+(r()*20|0):type=='coat'||type=='imam'||type=='smith'?44+(r()*18|0):19+(r()*24|0)),mi=r()*LORE.mah.length|0,W=kid?pick(LORE.wantK):pick(LORE.want),visitor=jk=='putn';
 const p={kind:'person',id,name:visitor?pick(f?['Ingrid','Claire','Hannah']:['Klaus','Peter','Jean']):o.fam?pick(LORE.fam[o.fam][f?'f':'m'].filter(x=>!(o.not||[]).includes(x))):pick(f?LORE.f:LORE.m),sur:o.sur||'',fam:o.fam||null,fem:f,age,born:1978-age,job:jk,home:o.home??(visitor?null:LORE.mahE[mi]),hid:o.hid??null,kin:[],has:[],at:null,purse:Math.round(J[4]*(.15+r()*.5)),
  // temperament, 0..1: decides who comes to look, who talks, who steps in
  bold:r(),chatty:r(),curious:kid?.7+.3*r():.25+.75*r(),kind_:r(),devout:type=='imam'?1:r(),goals:visitor?[]:[{k:W[0],need:W[0]=='save'?W[1]:undefined,verb:W[0]=='see'?W[1]:undefined,of:W[0]=='wait'?W[1]:undefined}],bonds:{},mem:[],met:0,story:[]};p.purse0=p.purse;{const y=w.rng(id+'#'),q=kid?BELONG.k:age<30?BELONG.y.concat(BELONG[f?'f':'m']):BELONG[f?'f':'m'];const a=q[y()*q.length|0],b=q[y()*q.length|0];p.has=a==b?[a]:[a,b]}
 const g=f?1:0,L=p.story;if(visitor)return p;
 if(o.hid&&!kid&&r()<.7)L.push([`${f?'Rođena':'Rođen'} sam u ovoj ulici i tu ću ostati.`,`I was born on this street and I’m staying on it.`]);else if(r()<.55||kid)L.push([kid?`Ja sam ${p.name}. Imam ${age} godina.`:`${f?'Rođena':'Rođen'} sam u ${LORE.mah[mi]} i tu ću ostati.`,kid?`I’m ${p.name}. I’m ${age}.`:`I was born in ${LORE.mahE[mi]} and that’s where I’ll stay.`]);else{const v=pick(LORE.from);L.push([`${f?'Došla':'Došao'} sam iz ${v[0]} ${1978-age+17+(r()*6|0)}. i nikad nisam ${f?'otišla':'otišao'}.`,`I came from ${v[1]} as a youngster and never left.`])}
 L.push([J[1+g],J[3]]);L.push([W[2+g],W[4]]);if(!kid&&age>30){const q=pick(LORE.past);L.push([q[g],q[2]])}return p}
/* A household: who lives behind one door. Every house has one, every person belongs to one. */
function makeHousehold(w,hid,home,o={}){const r=w.rng(hid),fam=o.fam||(r()<.52?'a':r()<.55?'b':'c'),sur=LORE.fam[fam].s[r()*LORE.fam[fam].s.length|0],out=[],n={};
 const add=(type,age,job,role)=>{const k=n[type]=(n[type]||0)+1,p=w.add(makePerson(w,hid+'/'+type+k,type,role||'towns',{fam:mixed&&out.length==1?(fam=='a'?'b':'a'):fam,sur,home,hid,age,job,not:out.map(q=>q.name)}));p.type=type;out.push(p);return p};
 const mixed=r()<.12,q=r(),H=o.head,j=a=>a[r()*a.length|0];
 const couple=H?q<.86:q<.70,old=!H&&q>=.70&&q<.88||couple&&r()<.22;
 if(H){add(H.type,H.age??(H.type=='smith'||H.type=='coat'||H.type=='imam'?45+(r()*16|0):28+(r()*22|0)),H.job,H.role)}
 else if(couple){const a=27+(r()*30|0);add(a>45?'coat':r()<.6?'worker':'lad',a,j(a>45?['soko','voz','ucit','duhan','trg2']:['soko','duhan','voz','soko','gast']).replace('trg2','soko'))}
 if(couple){const a=Math.max(23,out[0].age-2-(r()*4|0));add(a>58?(fam=='a'?'nana':'shawl'):r()<.5?'lady':'mum',a,j(a>58?['penz','kuca']:['kuca','salaj','duhan','ucit','kuca']));const kids=a<30?r()*2|0:a<48?1+(r()*2.6|0):r()*2|0;for(let i=0;i<kids;i++){const g=r()<.5,c=Math.max(8,Math.min(26,a-23-i*3-(r()*3|0)));if(a-c<18)continue;c<14?add(g?'kid':'boy',c,'skola'):add(g?'girl':r()<.5?'lad2':'lad',c,c<19?'skola':j(['stud','stud','soko','salaj','duhan']))}}
 if(old){const a=63+(r()*17|0);if(r()<.75)add('elder',a,'penz');if(r()<.8||out.length==0)add(fam=='a'?'nana':'shawl',a-3,r()<.5?'penz':'kuca')}
 if(!out.length){const g=r()<.5;add(g?'girl':'lad2',20+(r()*6|0),'stud');add(g?'girl':'lad',20+(r()*6|0),j(['stud','soko','duhan']))}
 for(const a of out)for(const b of out)if(a!=b){a.kin.push(b.id);a.bonds[b.id]=.8}return out}
/* Things with a price. Dinar prices are placeholders until someone who remembers corrects them. */
const PRICE={fildzan:[22,'Fildžan','coffee cup'],dzezva:[85,'Džezva','coffee pot'],ibrik:[260,'Ibrik','ewer'],tepsija:[140,'Tepsija','copper tray'],boca:[38,'Boca','bottle'],cilim:[1900,'Ćilim','rug'],bicikl:[1400,'Bicikl','bicycle'],auto:[42000,'Auto','car'],hljeb:[9,'Hljeb','loaf'],paket:[120,'Paket','parcel']};
const makeThing=(w,id,type,at,size,owner)=>{const P=PRICE[type],r=w.rng(id);return w.add({kind:'thing',id,type,at,size,owner,price:Math.max(5,Math.round(P[0]*size*size*(.85+.3*r())/5)*5)})};
/* What someone says when a memory is on their mind; speaker's grammar follows the speaker, and the listener is never gendered. */
function tellMemory(w,p,m,you='you'){const e=w.event(m.e);if(!e)return null;const mine=e.who==you,f=p.fem,saw=f?'Vidjela':'Vidio',heard=f?'Čula':'Čuo',src=m.from&&w.get(m.from),d=(w.now-e.t)/1440,when=d<.5?['danas','today']:d<1.5?['jučer','yesterday']:['neki dan','the other day'],who=w.get(e.who),nm=who?who.name:'neko';
 if(e.verb=='jumped'){const good=e.data.form>.6,big=e.data.side>0;if(mine)return m.how=='told'?[`${src?src.name:'Neko'} kaže da je ono ${when[0]} s mosta tvoj skok. Je li istina?`,`${src?src.name:'Someone'} says that was you off the bridge ${when[1]}. Is it true?`]:m.how=='heard'?[`${heard} sam pljusak čak ovdje. To si ti?`,'I heard the splash from here. That was you?']:!big?['S one strane?! Ti si živ čovjek samo greškom.','From that side?! You’re only alive by mistake.']:good?[`${saw} sam tvoj skok. K’o lastavica!`,'I saw your dive. Like a swallow!']:[`${saw} sam tvoj skok. Boli li? Izgledalo je kao da boli.`,'I saw your jump. Does it hurt? It looked like it hurt.'];
  return m.how=='told'?[`Kaže ${src?src.name:'svijet'} da je ${nm} opet ${who&&who.fem?'skočila':'skočio'}.`,`${src?src.name:'They'} say ${nm} went off the bridge again.`]:[`${saw} sam ${when[0]} kako ${nm} skače. Svaki put mi stane dah.`,`I watched ${nm} dive ${when[1]}. It stops my breath every time.`]}
 if(e.verb=='climbed_back'&&mine)return[m.how=='told'?`Pričaju da je neko sišao s ograde. Pametno.`:`${saw} sam te na ogradi. I sići treba hrabrosti.`,m.how=='told'?'They say somebody climbed back down. Sensible.':'I saw you on the railing. Climbing back takes courage too.'];
 if(e.verb=='bought'&&mine){const P=PRICE[e.data.type];return e.to==p.id?[`Kako te služi ${P[1].toLowerCase()}? Ne peri deterdžentom!`,`How is the ${P[2]} treating you? No washing powder on it!`]:[`Dobra ti je ona ${P[1].toLowerCase()}. ${e.data.price} dinara, je li?`,`Nice ${P[2]} you got. ${e.data.price} dinars, was it?`]}
 if(e.verb=='took'&&mine){const P=PRICE[e.data.type]||['','Stvar','thing'],o=w.get(e.to),_=0;if(e.to==p.id)return m.how=='told'?[`Kaže ${src?src.name:'svijet'} da je ono moje kod tebe. Je li?`,`${src?src.name:'People'} say you have my ${P[2]}. Do you?`]:[`${saw} sam ko mi je uzeo stvari. Nećemo se praviti.`,`I saw who took my ${P[2]}. Let’s not pretend.`];return m.how=='told'?[`Priča se da ti se tuđe lijepi za ruke.`,`They say other people’s things stick to your hands. ${o?o.name+'’s '+P[2]+', wasn’t it?':''}`]:[`${saw} sam sve. Tuđe je to. Vrati.`,`I saw you take ${o?o.name+'’s':'that'} ${P[2]}. Give it back.`]}
 if(e.verb=='returned'&&mine)return e.to==p.id?['Vraćeno je. Dobro. Ne pitam ništa.',`It came back. Good. I’m not asking anything.`]:['Kažu da je stvar vraćena. I to nešto govori o čovjeku.','They say it was given back. That says something about a person too.'];
 if(e.verb=='delivered'&&mine)return e.to==p.id?['Hvala još jednom, stiglo je u jednom komadu.','Thanks again, it arrived in one piece.']:['Čujem da raznosiš po čaršiji. Pošten posao.','I hear you’re carrying for the bazaar. Honest work.'];
 if(e.verb=='fined'&&mine)return['Vodili su te u stanicu, je li? Čitav grad zna.','They took you to the station, didn’t they? The whole town knows.'];
 if(e.verb=='bumped'&&mine)return['Gledaj kuda voziš! Zamalo pa ispod točkova.','Watch where you’re going! I was nearly under the wheels.'];
 if(e.verb=='drove_at'&&mine)return['Polako s tim autom! Ovdje se živi.','Slow down in that car! People live here.'];
 if(e.verb=='swam'&&mine)return['Mokri se ne sjeda na moju stolicu.','No sitting on my chair while you’re wet.'];
 return null}
