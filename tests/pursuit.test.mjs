import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = name => fs.readFileSync(new URL('../src/'+name+'.js', import.meta.url),'utf8');
const {makeWorld, makePursuit} = Function(read('world')+read('pursuit')+';return {makeWorld,makePursuit}')();

function scene() {
  const w=makeWorld(8);
  w.now=600;
  const add=(id,x)=>w.add({id,kind:'person',at:[x,0,0],goals:[],mem:[],kin:[],bonds:{},
    curious:1,chatty:1,age:28,purse:50,purse0:50});
  const a=add('a',0), b=add('b',100), c=add('c',101);
  const brain=makePursuit(w);
  const g={k:'see',verb:'recited'};
  a.goals=[g];
  const event=()=>w.act(g.verb,{who:c.id,at:c.at,see:10,loud:5,big:.8});
  return {w,a,b,c,brain,g,event};
}
test('evidence must reach the person, then travel must fit their free time',()=>{
  const {a,b,brain,w,g,event}=scene();
  event();
  assert.deepEqual(brain.leads(a),[]);
  brain.exchange(b,a);
  const lead=brain.leads(a)[0];
  assert.equal(lead.verb,g.verb);
  assert.equal(lead.source,'told');
  assert.equal(w.goalDone(a,g),false);
  assert.equal(brain.choose(a,[{...lead,travel:10}],5),null);
  assert.equal(brain.choose(a,[{...lead,travel:1}],30).goal,g);
  assert.equal(brain.choose(a,[{...lead,verb:'sold',travel:1}],30),null);
  a.at=[101,0,0];event();
  assert.equal(w.goalDone(a,g),true);
  assert.equal(brain.choose(a,[{...lead,travel:1}],30),null);
});
test('expired and future news cannot guide a decision',()=>{
  const {a,b,brain,w,event}=scene();
  event();brain.exchange(b,a);
  w.now=590;assert.deepEqual(brain.leads(a),[]);
  w.now=600+1440*12;assert.deepEqual(brain.leads(a),[]);
});
test('failed trips discourage an immediate retry, survive saving and expire',()=>{
  const {a,b,brain,event,w}=scene();
  event();brain.exchange(b,a);
  const offers=()=>brain.leads(a).map(x=>({...x,travel:1}));
  const choice=brain.choose(a,offers(),30);
  brain.finish(a,choice);
  assert.equal(brain.choose(a,offers(),30),null);
  const copy=scene();copy.w.load(JSON.parse(JSON.stringify(w.save())));
  assert.equal(copy.brain.choose(copy.a,offers(),30),null);
  w.now+=1440;assert.ok(brain.choose(a,offers(),30));
});
test('rank competing opportunities by goal value, evidence and cost',()=>{
  const {a,b,brain,event}=scene();
  a.goals.push({k:'save',need:60,weight:10});
  event();brain.exchange(b,a);
  const task={pay:12,travel:2,duration:10};
  const options=[{...brain.leads(a)[0],travel:1},task,{...task,travel:7}];
  assert.equal(brain.choose(a,options,20).pay,12);
  assert.equal(brain.choose(a,options,20).travel,2);
  a.purse=60;
  assert.equal(brain.choose(a,options,20).verb,'recited');
});
test('a shift requires completed work, a solvent employer and a unique day',()=>{
  const {w,a,b,brain}=scene();
  a.goals=[{k:'save',need:60}];
  const job={employer:b.id,pay:12,duration:10};
  assert.equal(brain.settle(a,job,9),false);
  b.purse=5;assert.equal(brain.settle(a,job,10),false);
  b.purse=50;assert.equal(brain.settle(a,job,10),true);
  assert.equal(brain.settle(a,job,10),false);
  assert.equal(brain.settle(b,{...job,employer:a.id},10),false);
  assert.equal(a.purse+b.purse,100);assert.ok(w.goalDone(a,a.goals[0]));
  const copy=scene();copy.w.load(JSON.parse(JSON.stringify(w.save())));
  assert.equal(copy.brain.settle(copy.a,job,10),false);
});
test('no private schedule or event oracle, and no advantage for a particular verb',()=>{
  for(const verb of ['sang','arrived','sold','test-421']){
    const {w,a,brain,event,g}=scene();
    g.verb=verb;
    a.at=[98,0,0];w.sense=()=> 'heard';
    event();
    assert.ok(!w.goalDone(a,g));
    const lead=brain.leads(a)[0];
    assert.equal(lead.verb,verb);assert.equal(lead.source,'heard');
    assert.equal(brain.choose(a,[{...lead,travel:1}],15).goal,g);
    w.now+=360;assert.deepEqual(brain.leads(a),[]);
  }
});
test('a waiting wish without any matching action stays unresolved',()=>{
  const {a,brain}=scene();
  a.goals=[{k:'wait',of:'something'}];
  assert.equal(brain.choose(a,[{pay:40,duration:5,travel:1}],30),null);
});
test('a fulfilled observer can pursue telling a friend, once, when they meet',()=>{
  const {w,a,b,c,brain,event}=scene();
  a.bonds[b.id]=.8;
  a.at=[101,0,1];b.at=[0,0,0];
  const e=event();
  assert.equal(a.pursuit.pending.to,b.id);
  assert.equal(b.mem.length,0);
  brain.exchange(a,c);
  assert.ok(a.pursuit.pending);
  brain.exchange(a,b);
  assert.equal(b.mem[0].how,'told');
  assert.equal(b.mem[0].from,a.id);
  assert.equal(b.mem[0].e,e.id);
  assert.equal(a.pursuit.pending,undefined);
  event();assert.equal(a.pursuit.pending,undefined);
  assert.equal(w.goalDone(b,{k:'see',verb:e.verb}),false);
});
test('funding and cooldown prevent spending a shop into the ground',()=>{
  const {a,b,brain,w}=scene();
  const job={pay:12,employer:b.id,duration:8};
  assert.equal(brain.settle(a,job,8),true);
  w.now+=1440;
  assert.equal(brain.settle(a,job,8),false);
});
