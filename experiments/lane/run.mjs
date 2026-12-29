import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {simulate} from './model.mjs';
import scene from './lane.json' with {type:'json'};

export function extra(data){
 const d=structuredClone(data),v=d.variation;
 d.needs.push(v.need);d.resources.push(v.resource);d.sources.push(...v.sources);
 d.profiles.forEach((p,i)=>{p.gain.push(v.gains[i]);p.rate.push(v.rates[i])});
 return d;
}
export const arms={A:{level:1},B:{level:2},C:{level:3},D:{level:4},E:{level:5},F:{level:6},G:{},
 scarce:{supply:.7},low:{generosity:.05},high:{generosity:1},anonymous:{noTies:true},
 pulse:{risk:'pulse'},safe:{risk:'off'},extra:{},stay:{consistent:true},feedback:{feedback:true}};
const sum=(a,fn)=>a.reduce((s,x)=>s+fn(x),0);
const round=n=>Math.round(n*1e5)/1e5;
function metrics(data,r){
 const d=r.days,n=sum(data.profiles,p=>p.count),late=d.slice(7);
 const per=(rows,k)=>sum(rows,x=>x[k])/(n*48*rows.length);
 const exposure=rows=>100*sum(rows,x=>x.exposed)/sum(rows,x=>x.atRisk);
 const travel=rows=>100*sum(rows,x=>x.moved)/sum(rows,x=>x.gained);
 const out={reversals:sum(d,x=>x.reversed),moves:sum(d,x=>x.moved),lack:per(d,'lack'),lateLack:per(late,'lack'),travel:travel(d),early:travel(d.slice(0,7)),late:travel(late),
  relief:sum(d,x=>x.gained),gifts:sum(d,x=>x.gifts),repeat:sum(d,x=>x.repeat),pairs:r.distinct,
  repeatPct:100*sum(d,x=>x.repeat)/(sum(d,x=>x.gifts)||1),subject:sum(d,x=>x.subject),reach:r.reach,
  eligible:r.probe.length,prefer:r.probe.filter(x=>x[2]>0).length,baseline:r.probe.filter(x=>x[3]>0).length,
  familiar:sum(d,x=>x.approach),tips:sum(d,x=>x.tips),takes:sum(d,x=>x.takes),sales:sum(d,x=>x.sales),
  unused:sum(r.discarded,x=>x)+sum(r.final,x=>x),input:sum(d,x=>x.supply),spent:sum(d,x=>x.spent),
  before:exposure(d.slice(0,5)),during:exposure(d.slice(5,9)),after:exposure(d.slice(9))};
 for(const [i,p] of data.profiles.entries()){
  out['lack'+i]=sum(d,x=>x.groups[i].lack)/(p.count*48*d.length);
  out['received'+i]=sum(d,x=>x.groups[i].got);
  out['travel'+i]=100*sum(late,x=>x.groups[i].moved)/(sum(late,x=>x.groups[i].gained)||1);
 }
 for(const i of data.needs.keys()){
  out['unmet'+i]=sum(d,x=>x.unmet[i])/(n*48*d.length);
  out['gain'+i]=sum(d,x=>x.relieved[i]);
 }
 return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,round(v)]));
}
export function trial(seed,arm,record){
 if(!Object.hasOwn(arms,arm))throw Error('Unknown arm');
 const data=arm==='extra'?extra(scene):scene;
 const r=simulate(data,seed,{subject:3,...arms[arm]},record);
 return {seed,arm,...metrics(data,r)};
}
async function main(){
 const [mode='batch',path='out',a='1',b='G']=process.argv.slice(2);
 mkdirSync(path,{recursive:true});
 if(mode==='trace'){
  const events=[],row=trial(+a,b,e=>events.push(e));
  writeFileSync(resolve(path,'trace-'+a+'-'+b+'.json'),JSON.stringify({row,events}));
  console.log(row);return;
 }
 if(mode!=='batch')throw Error('Expected batch or trace');
 const jobs=+process.env.JOBS||4;
 const chunks=await Promise.all(Array.from({length:jobs},(_,i)=>new Promise((ok,fail)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{i,jobs}});
  worker.on('message',ok);worker.on('error',fail);worker.on('exit',code=>{if(code)fail(Error('exit '+code))});
 })));
 const rows=chunks.flat().sort((a,b)=>a.seed-b.seed);
 const fields=[...new Set(rows.flatMap(Object.keys))];
 writeFileSync(resolve(path,'seeds.csv'),[fields,...rows.map(r=>fields.map(k=>r[k]))].map(a=>a.join(',')).join('\n')+'\n');
 console.log(rows.length+' trials');
}
if(!isMainThread){
 const rows=[];
 for(let seed=1+workerData.i;seed<=100;seed+=workerData.jobs){
  for(const arm of Object.keys(arms))rows.push(trial(seed,arm));
 }
 parentPort.postMessage(rows);
}else if(process.argv[1]===fileURLToPath(import.meta.url))await main();
