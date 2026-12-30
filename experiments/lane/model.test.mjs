import test from 'node:test';
import assert from 'node:assert/strict';
import {create,simulate,routes} from './model.mjs';
import {extra,trial} from './run.mjs';
import data from './lane.json' with {type:'json'};

test('renaming every group, need, site and product preserves the entire seed 1 trace',()=>{
 const other=structuredClone(data);
 other.needs[0]='charge';
 for(const sites of other.sites)sites[0]='unknown';
 for(const item of [...other.resources,...other.profiles])item.label='unknown';
 const trace=[];
 const ref=simulate(data,1,{},event=>trace.push(event));
 let i=0;
 const replay=simulate(other,1,{},event=>assert.deepEqual(event,trace[i++]));
 assert.equal(i,46*48*14);
 assert.deepEqual(replay,ref);
});
test('observing a particular actor never changes the world',()=>{
 const a=simulate(data,8,{days:3}),b=simulate(data,8,{subject:3,days:3});
 assert.ok(b.reach>0);
 assert.equal(a.distinct,b.distinct);
 for(const day of b.days)day.subject=0;
 b.reach=a.reach;
 assert.deepEqual(b,a);
});
test('stock in each material balances after processing, across all arms',()=>{
 for(const arm of ['A','B','C','G','extra','scarce','feedback','stay']){
  const r=trial(2,arm);
  assert.ok(r.unused>=0&&r.unused<=r.input);
  assert.ok(r.repeat<=r.gifts);
  if(arm==='extra')assert.ok(r.gain1>0);
 }
});
test('no supply, no benefit and no unilateral transfer from an empty store',()=>{
 const r=simulate(data,3,{days:2,supply:0});
 for(const d of r.days)assert.equal(d.gained+d.gifts+d.spent,0);
});
test('independent fixture with no people, no merchants and a different topology',()=>{
 const scene={sites:[['east'],['west']],edges:[[0,1,1]],needs:['power'],
  resources:[{need:0,batch:2,loss:0}],sources:[{site:1,resource:0,daily:24,price:0,hours:[0,48]}],
  profiles:[{count:1,homes:[0],rate:[4],gain:[10],portion:1,capacity:2,money:0,
   mobility:0,risk:0,signal:0,give:0,property:0,access:false,communicate:false}]};
 assert.equal(routes(scene,0).dist[0][1],Infinity);
 assert.equal(simulate(scene,5,{days:1}).days[0].gained,0);
 scene.profiles[0].mobility=1;
 assert.ok(simulate(scene,5,{days:1}).days[0].gained>0);
});
test('risk pulse leaves the matched control unchanged before day six',()=>{
 const a=simulate(data,1,{days:6,risk:'pulse'}),b=simulate(data,1,{days:6,risk:'off'});
 assert.deepEqual(a.days.slice(0,5),b.days.slice(0,5));
 assert.notDeepEqual(a.days[5],b.days[5]);
});

test('a hosted round cannot consume a resource until the body arrives',()=>{
 const profile={...data.profiles[2],count:1,homes:[0],rate:[1],gain:[20]};
 const scene={sites:[['a'],['b']],needs:['charge'],edges:[[0,1]],sources:[],
  profiles:[profile],resources:[{label:'cell',need:0,loss:0}]};
 const frame={day:1,place:()=>null,elapsed:0,travel:true};
 const events=[],sim=create(scene,17,{},e=>events.push(e));
 sim.step(frame);
 const start=sim.agents[0].site,target=1-start;
 sim.agents[0].needs[0]=80;
 sim.supply(target,0,1);
 sim.step(frame);
 assert.equal(events.at(-1).verb,'move');
 assert.equal(sim.sites[target].here.length,0);
 assert.equal(sim.sites[target].loose[0],1);
 sim.step(frame);
 assert.equal(events.at(-1).verb,'collect');
 assert.equal(sim.agents[0].needs[0],60);
 assert.equal(sim.sites[target].loose[0],0);
});

test('hosted decisions resume with the same stock, relationships and turn order',()=>{
 const trace=[],replay=[],a=create(data,42,{},e=>trace.push(e)),b=create(data,42,{},e=>replay.push(e));
 const host={day:10,elapsed:1,decay:.99,open:()=>true,place:agent=>agent.duty?.site,travel:true};
 for(let i=0;i<50;i++)a.step(host);
 const saved=JSON.parse(JSON.stringify(a.save()));
 assert.ok(saved.agents.some(x=>x[4].length));
 assert.ok(b.restore(saved));
 // In Mostar the world save restores wallets, independently of the decision state.
 for(const agent of b.agents)agent.purse=a.agents[agent.id].purse;
 trace.length=0;
 for(let i=0;i<15;i++){a.step(host);b.step(host)}
 assert.deepEqual(trace,replay);
 assert.deepEqual(a.save(),b.save());
});
