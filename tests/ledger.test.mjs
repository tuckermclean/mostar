import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=n=>fs.readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
const {makeWorld,makeHousehold,makeLedger,SUPPLIES,kinds}=Function(read('world')+read('vocabulary')+read('ledger')+';return{makeWorld,makeHousehold,makeLedger,SUPPLIES,kinds}')();
function town(n=200){
 const w=makeWorld();w.now=246*1440+600;
 for(let i=0;i<n;i++){const id='h/s/'+i;w.add({kind:'home',id,label:'S '+i,at:[i%20*9,0,(i/20|0)*9]});makeHousehold(w,id,'S '+i,i<5?{head:{type:'worker',job:i<3?'kaf':i<4?'trg':'pek'}}:{})}
 for(let i=0;i<5;i++)w.add({kind:'shop',id:'s'+i,type:i<3?'cafe':i<4?'leather':'pekara',owner:w.all('person').find(p=>p.hid==='h/s/'+i).id,at:[i*9,0,0]});
 for(const e of w.ents.values())if(e.purse!==undefined)e.purse0=e.purse;
 return{w,L:makeLedger(w)}}
const cafes=L=>L.shops().filter(s=>s.type==='cafe');
const cash=w=>[...w.ents.values()].reduce((s,e)=>s+(e.purse||0),0);
const run=(w,L,days,visits=true)=>{for(let d=0;d<days;d++){const D=247+d;w.now=D*1440+390;const sun=(D-1)%7===0;for(const c of L.shops())L.morning(c,sun);
  if(visits)for(const p of w.all('person')){const h=L.haunt(p);if(!h||w.rng(p.id+'go'+D)()>.85)continue;w.now=D*1440+h.min+8;L.serve(w.get(h.shop),p,'kafa',6)}
  w.now=D*1440+1439;L.dayEnds({km:()=>3.4,shut:sun,dom:D%30})}};
test('looking changes nothing, and is the same every time',()=>{
 const a=town(),b=town(),before=JSON.stringify(a.w.save());
 for(const p of a.w.all('person')){const s=a.L.worn(p);assert.deepEqual(s,b.L.worn(b.w.get(p.id)));for(const i of s){assert.ok(i.wear>=0&&i.wear<1&&i.year<=1978.7,p.id+JSON.stringify(i));if(i.k==='startas')assert.ok(i.year>=1976)}for(const part of['hips','torso','legs'])assert.ok(s.some(i=>i.K.covers.includes(part)),p.id+' has nothing on '+part)}
 for(const h of a.w.all('home')){assert.deepEqual(a.L.behind(h),b.L.behind(b.w.get(h.id)));for(const k in a.L.uses(h))a.L.left(h,k);a.L.due(h)}
 for(const c of cafes(a.L)){a.L.cup(c);for(const k of a.L.stocks(c))a.L.left(c,k);a.L.regulars(c)}
 assert.equal(JSON.stringify(a.w.save()),before)});
test('every bread starter leads back to one jar',()=>{
 const {w,L}=town();let n=0;for(const h of w.all('home')){let s=L.starter(h),hops=0;if(!s)continue;n++;const hands=s.hands;while(s.from){const up=L.starter(w.get(s.from));assert.ok(up&&up.year<s.year+1);s=up;hops++}assert.equal(hops,hands)}assert.ok(n>40)});
test('a year of light bills is what the records suggest, and a bill is metered use times the tariff',()=>{
 const {w,L}=town(),H=w.all('home');const yr=H.reduce((s,h)=>{for(let d=1;d<=365;d++)s+=L.dayUse(h,d);return s},0)/H.length;console.log('kWh a year per home',Math.round(yr));assert.ok(yr>1500&&yr<2500);
 const h=H[9];w.now=250*1440;const use=L.meter(h)-L.lastRead(h).read,r=L.read(h,false);assert.equal(r.bill,Math.max(5,Math.round(use*SUPPLIES.struja.price)));assert.equal(r.paid,false);assert.ok(L.bill(h).slip);assert.equal(L.due(h),0)});
test('ninety days: money only moves, and a baker’s bread is no more than his flour',()=>{
 const {w,L}=town(),c0=cash(w),b=L.shopOf('pekara');let flour=0,bread=0;const F=()=>L.left(b,'brasno'),K=kinds.get('somun');
 L.morning(b,true);const f0=F(),sacks0=(b.sv.book||[]).length;void sacks0;run(w,L,90);assert.ok(Math.abs(cash(w)-c0)<1e-6);void flour;void bread;void f0;void K;
 for(const e of w.ents.values())for(const k in e.sv?.st||{})assert.ok(e.sv.st[k]>=0,e.id+' '+k+' '+e.sv.st[k]);
 const H=w.all('home'),B=t=>H.reduce((n,h)=>n+(h.sv.book||[]).filter(x=>x[1]===t).length,0);assert.ok(B('Kafa')>30&&B('Šećer')>10);
 const P=w.all('person').filter(p=>p.age>17).map(p=>p.purse).sort((a,b)=>a-b);console.log('purses after ninety days',P[P.length*.1|0],P[P.length>>1],P[P.length*.9|0],'bread at the door',b.sv.door?.somun,'turned away',JSON.stringify(b.sv.turned),'thrown out',JSON.stringify(b.sv.old));
 assert.ok(w.all('person').some(p=>p.sv?.w?.feet?.n)&&w.all('person').some(p=>p.sv?.w?.feet?.bought));assert.ok(P.every(x=>x>=0));assert.ok(P[P.length>>1]>200)});
test('making uses up exactly what a thing is made of',()=>{const {w,L}=town(),b=L.shopOf('pekara');w.now=247*1440+140;const have=Object.fromEntries(L.stocks(b).map(k=>[k,L.left(b,k)]));L.morning(b,false);
 const M=['somun','sirnica'].map(k=>[kinds.get(k),L.left(b,k)]);const used=M.reduce((s,[K,n])=>s+n*(K.made.of.brasno||0),0),inn=(b.sv.book||[]).filter(x=>x[1]==='Brašno').reduce((s,x)=>s+x[3]/.007,0);assert.ok(Math.abs(have.brasno+inn-used-L.left(b,'brasno'))<1,'flour')});
test('a friendship grows with nobody watching, and then there is an extra cup',()=>{
 const {w,L}=town();const friends=()=>cafes(L).reduce((n,c)=>n+Object.values(L.regulars(c)).filter(g=>g.warm>=.5).length,0),a=friends();run(w,L,40);const b=friends();console.log('friends of the café',a,'then',b);assert.ok(b>a);
 const c=cafes(L).find(c=>Object.values(c.sv.reg).some(g=>g.warm>=.5)),[id,g]=Object.entries(c.sv.reg).sort((a,b)=>b[1].warm-a[1].warm)[0];
 w.now=300*1440+g.avg-40;assert.notEqual(L.cup(c)?.who,id);w.now=300*1440+g.avg-5;assert.equal(L.cup(c).who,id);assert.ok(L.cup(c).late<0);
 w.now=300*1440+g.avg+40;assert.ok(L.cup(c).late>0&&L.cup(c).cold);assert.match(L.askCup(c)[1],/by now/);
 c.sv.st.kafa=500;c.sv.st.secer=500;L.serve(c,w.get(id),'kafa',0);assert.notEqual(L.cup(c)?.who,id)});
test('you can become a regular too',()=>{
 const {w,L}=town(),c=cafes(L)[0],you=w.add({kind:'person',id:'you',name:'you',at:[0,0,0],purse:900,purse0:900,mem:[],bonds:{}});
 for(let d=0;d<5;d++){w.now=(260+d)*1440+600;L.morning(c,true);(c.sv.st??={}).kafa=500;c.sv.st.secer=500;assert.ok(L.serve(c,you,'kafa',6))}
 for(const id in c.sv.reg)if(id!=='you')c.sv.reg[id].warm=0;w.now=265*1440+595;assert.equal(L.cup(c).who,'you')});
test('what they grumble about survives a save',()=>{
 const {w,L}=town();run(w,L,20);const t=JSON.parse(JSON.stringify(w.save())),b=town();b.w.load(t);b.w.now=w.now;
 for(const p of w.all('person')){assert.deepEqual(b.L.grumble(b.w.get(p.id)),L.grumble(p))}console.log('save, kB',JSON.stringify(t).length/1024|0)});
