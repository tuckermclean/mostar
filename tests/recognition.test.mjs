import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/world.js',import.meta.url),'utf8');
const {makeWorld,makeThing}=Function(src+';return {makeWorld,makeThing}')();

function scene(save){
  const w=makeWorld();
  w.now=600;
  function person(id,x){
    return w.add({kind:'person',id,kind_:.9,at:[x,0,0],mem:[],bonds:{},met:0});
  }
  const you=person('you',0),owner=person('owner',100),neighbour=person('neighbour',1);
  const item=makeThing(w,'pot','dzezva',[0,0,0],1,owner.id);
  const bike=makeThing(w,'ride','bicikl',[5,0,0],1,owner.id);
  if(save)assert.ok(w.load(save));
  return {w,you,owner,neighbour,item,bike};
}
const snapshot=w=>JSON.parse(JSON.stringify(w.save()));

test('seeing the rider later counts once and returning the item only partly repairs trust',()=>{
  const {w,you,owner,bike}=scene();
  assert.ok(w.canLend(owner,you,bike));
  w.take(you,bike,you.at);
  assert.equal(w.bond(owner,you),0);
  w.now+=30;
  w.seeTheft(owner,bike);
  const loss=w.bond(owner,you);
  assert.equal(loss,-.62);
  w.seeTheft(owner,bike);
  assert.equal(w.bond(owner,you),loss);
  w.giveBack(you,bike,you.at);
  assert.equal(w.bond(owner,you),-.50);
  assert.equal(owner.met,0);
  assert.ok(w.waryOf(owner,you));
  assert.ok(!w.canLend(owner,you,bike));
});
test('firsthand recognition transfers across possessions and outlives the event log and two reloads',()=>{
  const {w,you,owner,item}=scene();
  owner.at=you.at;
  w.take(you,item,you.at);
  w.giveBack(you,item,you.at);
  owner.mem=[];w.log=[];
  const copy=scene(snapshot(scene(snapshot(w)).w));
  assert.equal(copy.owner.met,0);
  assert.equal(copy.w.bond(copy.owner,copy.you),-.50);
  assert.ok(!copy.w.canLend(copy.owner,copy.you,copy.bike));
  assert.ok(copy.w.canLend(copy.owner,copy.neighbour,copy.bike));
});
test('an eyewitness recognises the thief but a report or a sound cannot supply a face',()=>{
  const {w,you,owner,neighbour,item}=scene();
  const listener=w.add({kind:'person',id:'listener',at:[3,0,0],mem:[]});
  w.sense=p=>p===listener?'heard':p===neighbour?'saw':null;
  w.take(you,item,you.at);
  assert.ok(w.gossip(neighbour,owner));
  assert.ok(w.waryOf(neighbour,you));
  assert.ok(!w.waryOf(listener,you));
  assert.ok(!w.waryOf(owner,you));
  w.giveBack(you,item,you.at);
  assert.equal(w.bond(owner,you),0);
  assert.ok(!scene(snapshot(w)).owner.faces);
});
test('an old save can recover recognition from a sighting without replaying the penalty',()=>{
  const {w,you,owner,item}=scene();
  owner.at=you.at;
  w.take(you,item,you.at);
  const save=snapshot(w);
  delete save.p.owner.faces;
  delete save.p.pot.taken.seen;
  const c=scene(save);
  assert.ok(c.w.waryOf(c.owner,c.you));
  c.w.seeTheft(c.owner,c.item);
  assert.equal(c.w.bond(c.owner,c.you),-.62);
});
test('an established friendship cannot override a fresh theft, but trust can recover',()=>{
  const {w,you,owner,bike}=scene();
  w.bond(owner,you,1);
  owner.at=you.at;
  w.take(you,bike,you.at);
  w.giveBack(you,bike,you.at);
  for(let i=0;i<30;i++)w.greet(owner,you);
  assert.equal(w.bond(owner,you),.5);
  assert.ok(!w.canLend(owner,you,bike));
  w.now+=1440;
  assert.ok(w.canLend(owner,you,bike));
});
test('repeated greetings cannot instantly repair trust with a stranger',()=>{
  const {w,you,owner,item,bike}=scene();
  owner.at=you.at;
  w.take(you,item,you.at);
  w.giveBack(you,item,you.at);
  w.now+=1440;
  for(let i=0;i<20;i++)w.greet(owner,you);
  assert.equal(w.bond(owner,you),-.44);
  assert.ok(!w.canLend(owner,you,bike));
  w.bond(owner,you,.6);
  assert.ok(w.canLend(owner,you,bike));
});
test('an honest loan leaves no suspicion and a pending theft cannot turn into a loan',()=>{
  const {w,you,owner,bike}=scene();
  owner.at=you.at;
  bike.lent={to:you.id,till:w.now+60};
  assert.equal(w.take(you,bike,you.at),null);
  assert.ok(!w.waryOf(owner,you));
  bike.held=bike.lent=null;
  owner.at=[100,0,0];
  w.take(you,bike,you.at);
  bike.held=null;
  assert.ok(!w.canLend(owner,you,bike));
});
