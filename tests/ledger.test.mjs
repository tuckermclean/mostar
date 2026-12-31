import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=n=>fs.readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
const {makeWorld,makeHousehold,makeLedger,TARIFF}=Function(read('world')+read('ledger')+';return{makeWorld,makeHousehold,makeLedger,TARIFF}')();
function town(n=200){
 const w=makeWorld();w.now=246*1440+600;
 for(let i=0;i<n;i++){const id='h/s/'+i;w.add({kind:'home',id,label:'S '+i,at:[i%20*9,0,(i/20|0)*9]});makeHousehold(w,id,'S '+i,i<4?{head:{type:'worker',job:i<3?'kaf':'trg'}}:{})}
 for(let i=0;i<4;i++)w.add({kind:'shop',id:'s'+i,type:i<3?'cafe':'leather',owner:w.all('person').find(p=>p.hid==='h/s/'+i).id,at:[i*9,0,0]});
 for(const e of w.ents.values())if(e.purse!==undefined)e.purse0=e.purse;
 return{w,L:makeLedger(w)}}
const cash=w=>[...w.ents.values()].reduce((s,e)=>s+(e.purse||0),0);
const run=(w,L,days,visits=true)=>{for(let d=0;d<days;d++){const D=247+d;w.now=D*1440+390;const sun=(D-1)%7===0;for(const c of L.cafes())L.morning(c,sun);
  if(visits)for(const p of w.all('person')){const h=L.haunt(p);if(!h||w.rng(p.id+'go'+D)()>.85)continue;w.now=D*1440+h.min+8;L.serve(w.get(h.shop),p,6)}
  w.now=D*1440+1439;L.dayEnds({km:()=>3.4,shut:sun,dom:D%30})}};
test('looking changes nothing, and is the same every time',()=>{
 const a=town(),b=town(),before=JSON.stringify(a.w.save());
 for(const p of a.w.all('person')){const s=a.L.shoes(p);assert.deepEqual(s,b.L.shoes(b.w.get(p.id)));assert.ok(s.wear>=0&&s.wear<1&&s.year<=1978.7,p.id+JSON.stringify(s));if(s.k==='startas')assert.ok(s.year>=1976)}
 for(const h of a.w.all('home')){assert.deepEqual(a.L.behind(h),b.L.behind(b.w.get(h.id)));a.L.tin(h);a.L.due(h)}
 for(const c of a.L.cafes()){a.L.cup(c);a.L.store(c);a.L.regulars(c)}
 assert.equal(JSON.stringify(a.w.save()),before)});
test('every bread starter leads back to one jar',()=>{
 const {w,L}=town();let n=0;for(const h of w.all('home')){let s=L.starter(h),hops=0;if(!s)continue;n++;const hands=s.hands;while(s.from){const up=L.starter(w.get(s.from));assert.ok(up&&up.year<s.year+1);s=up;hops++}assert.equal(hops,hands)}assert.ok(n>40)});
test('a year of light bills is what the records suggest, and a bill is metered use times the tariff',()=>{
 const {w,L}=town(),H=w.all('home');const yr=H.reduce((s,h)=>{for(let d=1;d<=365;d++)s+=L.kwhDay(h,d);return s},0)/H.length;console.log('kWh a year per home',Math.round(yr));assert.ok(yr>1500&&yr<2500);
 const h=H[9];w.now=250*1440;const use=L.meter(h)-L.lastRead(h).read,r=L.read(h,false);assert.equal(r.bill,Math.max(5,Math.round(use*TARIFF)));assert.equal(r.paid,false);assert.ok(h.sv.slip);assert.equal(L.due(h),0)});
test('ninety days: no money or coffee is made from nothing',()=>{
 const {w,L}=town(),c0=cash(w);const C=L.cafes()[0];L.morning(C,true);const s=C.sv,all=()=>s.green*.84+s.tin+s.sold*7,g0=all();let sacks=0;const o=w.on;void o;
 const base=s.sold;void base;const b0=(s.book||[]).length;run(w,L,90);assert.ok(Math.abs(cash(w)-c0)<1e-6);
 // whatever came in was bought in sacks of ten kilos
 const inKg=(all()-g0)/8400;sacks=Math.round(inKg);assert.ok(Math.abs(inKg-sacks)<.02,'sacks '+inKg);assert.ok(s.sold>50);void b0;
 const kg=w.all('home').reduce((n,h)=>n+(h.sv.book||[]).filter(b=>b[1].startsWith('Kafa')).length,0);assert.ok(kg>100);
 assert.ok(w.all('person').some(p=>p.sv?.shoe?.n)&&w.all('person').some(p=>p.sv?.shoe?.bought));for(const p of w.all('person'))assert.ok(p.purse>=0)});
test('a friendship grows with nobody watching, and then there is an extra cup',()=>{
 const {w,L}=town();const friends=()=>L.cafes().reduce((n,c)=>n+Object.values(L.regulars(c)).filter(g=>g.warm>=.5).length,0),a=friends();run(w,L,40);const b=friends();console.log('friends of the café',a,'then',b);assert.ok(b>a);
 const c=L.cafes().find(c=>Object.values(c.sv.reg).some(g=>g.warm>=.5)),[id,g]=Object.entries(c.sv.reg).sort((a,b)=>b[1].warm-a[1].warm)[0];
 w.now=300*1440+g.avg-40;assert.notEqual(L.cup(c)?.who,id);w.now=300*1440+g.avg-5;assert.equal(L.cup(c).who,id);assert.ok(L.cup(c).late<0);
 w.now=300*1440+g.avg+40;assert.ok(L.cup(c).late>0&&L.cup(c).cold);assert.match(L.askCup(c)[1],/by now/);
 L.serve(c,w.get(id),0);assert.notEqual(L.cup(c)?.who,id)});
test('you can become a regular too',()=>{
 const {w,L}=town(),c=L.cafes()[0],you=w.add({kind:'person',id:'you',name:'you',at:[0,0,0],purse:900,purse0:900,mem:[],bonds:{}});
 for(let d=0;d<5;d++){w.now=(260+d)*1440+600;c.sv&&(c.sv.tin=500);assert.ok(L.serve(c,you,6))}
 for(const id in c.sv.reg)if(id!=='you')c.sv.reg[id].warm=0;w.now=265*1440+595;assert.equal(L.cup(c).who,'you')});
test('what they grumble about survives a save',()=>{
 const {w,L}=town();run(w,L,20);const t=JSON.parse(JSON.stringify(w.save())),b=town();b.w.load(t);b.w.now=w.now;
 for(const p of w.all('person')){assert.deepEqual(b.L.grumble(b.w.get(p.id)),L.grumble(p))}console.log('save, kB',JSON.stringify(t).length/1024|0)});
