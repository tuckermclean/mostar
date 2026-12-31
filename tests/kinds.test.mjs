import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=n=>fs.readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
const bare=n=>read(n).replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'');
const make=x=>Function(read('world')+read('vocabulary')+(x||'')+read('ledger')+read('customs')+';return{makeCustoms,makeWorld,makeHousehold,makeLedger,KINDS,CUSTOMS,TRADES,dishes,kinds}')();
const V=make();
test('the rules name nothing in the vocabulary',()=>{
 for(const f of['ledger','customs'])for(const k of[...Object.keys(V.KINDS),...Object.keys(V.CUSTOMS),...Object.keys(V.dishes)]){if(['thing','anything'].includes(k))continue;
  assert.ok(!new RegExp(`['"\`]${k}['"\`]|\\.${k}\\b`).test(bare(f)),`${f}.js names ${k}`)}});
test('a kind of thing nobody wrote rules for lives by them anyway',()=>{
 // clogs, honey, a bicycle pump that draws current: added as data, nothing else
 const N=make(`;KINDS.nanule={is:'leathered',bs:'Nanule',en:'wooden clogs',wear:{by:'km',life:5},mend:{by:'leather',din:30,max:1},price:60,who:[{w:1e6}]};KINDS.med={is:'provision',bs:'Med',en:'honey',price:.09,pack:400,home:{adult:30},out:['Nema meda.','No honey.']};KINDS.pumpa={is:'appliance',en:'electric pump',share:1,draws:9};`);
 const w=N.makeWorld();w.now=246*1440+600;for(let i=0;i<60;i++){w.add({kind:'home',id:'h'+i,label:''+i,at:[i*5,0,0]});N.makeHousehold(w,'h'+i,''+i,i?{}:{head:{type:'worker',job:'trg'}})}
 w.add({kind:'shop',id:'s',type:'leather',owner:w.all('person')[0].id,at:[0,0,0]});for(const p of w.all('person'))p.purse=9000;const L=N.makeLedger(w),P=w.all('person');
 assert.ok(P.filter(p=>L.item(p,'feet')?.k==='nanule').length>P.length*.9);assert.ok(L.power(w.get('h3')).has.includes('pumpa'));
 for(let d=0;d<12;d++){w.now=(247+d)*1440+1439;L.dayEnds({km:()=>3,shut:false})}
 assert.ok(L.bench(w.get('s')).some(b=>b.k==='nanule'));assert.ok(w.all('home').some(h=>(h.sv.book||[]).some(b=>b[1]==='Med')))});

const crowd=()=>{const w=V.makeWorld();w.now=246*1440+700;for(let i=0;i<220;i++){w.add({kind:'home',id:'h'+i,label:''+i,at:[i*5,0,0]});V.makeHousehold(w,'h'+i,''+i)}const you=w.add({kind:'person',id:'you',name:'you',at:[0,0,0],purse:100,mem:[],bonds:{}});return{w,you,C:V.makeCustoms(w)}};
const mix=(P,C,you,id,o)=>{const n={};for(const p of P){const f=C.feel(p,you,id,o).feel;n[f]=(n[f]||0)+1}return n};
const dressed=['gace','carape','pantalone','kosulja','cipele'];
test('right and wrong depend on where you are',()=>{const {C}=crowd(),B=(k,at,when)=>C.breaches(C.look(k),at,when);
 assert.deepEqual(B(dressed,['street']),[]);assert.deepEqual(B(dressed,['mosque']),['shod']);assert.deepEqual(B(dressed.slice(0,4),['mosque']),[]);assert.equal(C.before(C.look(dressed),['mosque']),'footwear');
 assert.deepEqual(B([],['street']),['naked']);assert.deepEqual(B(['gace'],['shore']),[]);assert.deepEqual(B(['gace'],['street']),['undressed']);assert.deepEqual(B([],['home']),[]);assert.deepEqual(B(['cebe'],['street']),['barefoot']);
 const eat=C.look(dressed,['eating']);assert.deepEqual(C.breaches(eat,['street'],[]),[]);assert.deepEqual(C.breaches(eat,['street'],['fasting']),['fastbreaker'])});
test('nobody reacts by assignment: some pity, some laugh, some are angry, some horrified, and children are taken away',()=>{const {w,you,C}=crowd(),P=w.all('person').filter(p=>p!==you),A=P.filter(p=>p.age>=14);
 const n=mix(A,C,you,'naked');console.log('naked',JSON.stringify(n));for(const f of['anger','horror','pity','mirth'])assert.ok(n[f]>A.length*.08,f+' '+n[f]);
 for(const p of P.filter(p=>p.age<14))assert.equal(C.feel(p,you,'naked').feel,'shielded');
 const M=A.filter(p=>p.fam==='a'&&p.devout>.5);const s=mix(M,C,you,'shod');console.log('shod, the devout',JSON.stringify(s));assert.ok((s.anger||0)+(s.horror||0)>M.length*.6);assert.ok(s.pity>0);
 console.log('undressed',JSON.stringify(mix(A,C,you,'undressed')),'barefoot',JSON.stringify(mix(A,C,you,'barefoot')))});
test('they remember, it wears on them, and sorry works once',()=>{const {w,you,C}=crowd(),A=w.all('person').filter(p=>p!==you&&p.age>20);
 const e=w.act('broke a custom',{who:'you',at:[1e5,0,0],big:.74,data:{custom:'shod'}});let forgave=0,not=0;
 for(const p of A){const R=C.witness(p,you,'shod',e);assert.equal(p.mem.length?p.mem.some(m=>m.e===e.id):true,true);if(R.feel==='anger'||R.feel==='horror'){assert.ok(w.bond(p,you)<0);const b=w.bond(p,you),r=C.apologise(p,you);r.ok?forgave++:not++;assert.ok(w.bond(p,you)>b);assert.equal(C.grudge(p,you),null)}}
 assert.ok(forgave>5&&not>0,forgave+'/'+not);assert.equal(C.fame(you).id,'shod');
 const p=A.find(p=>p.sv.felt.you.shod.f==='anger');w.now+=900;const a=C.feel(p,you,'shod',{times:0}).S.anger,b=C.feel(p,you,'shod',{times:3}).S.anger;assert.ok(b>a);
 const far=V.makeWorld();far.load;const save=JSON.parse(JSON.stringify(w.save()));assert.ok(save.p[p.id].sv.felt.you.shod)});
