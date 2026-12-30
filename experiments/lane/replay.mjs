// Pack real decisions from three verified runs into a standalone, offline report.
import {readFileSync,writeFileSync} from 'node:fs';
import {trial} from './run.mjs';
import data from './lane.json' with {type:'json'};
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const [header,...rows]=file('results/seeds.csv').trim().split('\n').map(s=>s.split(','));
const records=rows.map(row=>Object.fromEntries(header.map((h,i)=>[h,h==='arm'?row[i]:Number(row[i])])));
const results={};
for(const arm of new Set(records.map(r=>r.arm))){
 const sample=records.filter(r=>r.arm===arm);
 if(sample.length!==100)throw Error('missing seeds');
 results[arm]=['lack','reversals','gifts','repeatPct','during','late','lack3'].map(k=>
  +(sample.reduce((s,r)=>s+r[k],0)/sample.length).toFixed(2));
}
const actors=data.profiles.flatMap(p=>Array.from({length:p.count},(_,i)=>p.label+' '+(i+1)));
const traces={};
for(const arm of ['G','anonymous','feedback']){
 const frames=Array.from({length:14*48},()=>[]);
 const row=trial(1,arm,e=>{
  frames[e.tick][e.id]=[e.origin,e.to,e.verb,e.tag,e.lead,e.other,e.k,e.q,Math.round(e.needs[0]),+e.best.toFixed(3),e.alt,+e.second.toFixed(3),Math.round(e.relieved)];
 });
 const check=records.find(x=>x.seed===1&&x.arm===arm);
 for(const [k,v] of Object.entries(row))if(check[k]!==v)throw Error('stale replay '+arm+' '+k);
 traces[arm]=frames;
}
const payload={actors,results,traces,sites:data.sites,edges:data.edges,items:data.resources.map(r=>r.label)};
writeFileSync(process.argv[2]||'Bridge-lane.html', file('viewer.html').replace('/*DATA*/',()=>JSON.stringify(payload).replaceAll('<','\\u003c')));
