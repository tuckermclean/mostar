import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const {makeWorld,mealRules}=Function(read('world')+read('vocabulary')+read('meals').split('const meals=')[0]+
  ';return {makeWorld,mealRules}')();

function scene(){
 const w=makeWorld();
 w.now=500;
 const person=(id,x)=>w.add({id,kind:'person',age:32,at:[x,0,0],purse:100,purse0:100,sv:{food:.25},mem:[],bonds:{}});
 const you=person('you',0),friend=person('neighbour',1),seller=person('seller',3);
 const stall={owner:seller.id,menu:['somun','kafa','sirnica','baklava']};
 return {w,you,friend,seller,stall,m:mealRules(w)};
}
test('buying a meal transfers the listed price and hunger is capped',()=>{
 const {w,you,seller,stall,m}=scene();
 assert.ok(!m.order(you,stall,'cevap',false));
 assert.ok(!m.order(you,stall,'kafa',true));
 assert.equal(w.n,0);
 you.sv.food=.9;
 assert.ok(m.order(you,stall,'sirnica',false));
 assert.equal(you.sv.food,1);
 assert.equal(you.purse,85);
 assert.equal(seller.purse,115);
 assert.ok(!m.order(you,stall,'somun',false));
 you.purse=4;
 assert.ok(!m.order(you,stall,'somun',true));
 assert.equal(w.n,1);
});
test('a packed meal survives a reload and can be eaten only once',()=>{
 const {m,w,you,stall}=scene();
 assert.ok(m.order(you,stall,'somun',true));
 assert.ok(!m.order(you,stall,'somun',true));
 const b=scene();
 b.w.load(JSON.parse(JSON.stringify(w.save())));
 assert.equal(b.you.purse,95);
 assert.ok(b.m.eatPack(b.you));
 assert.equal(b.you.sv.food,.47);
 assert.ok(!b.m.eatPack(b.you));
});
test('an offer cannot erase a theft, break a fast or feed someone across town',()=>{
 const {w,m,friend,you,stall}=scene();
 m.order(you,stall,'somun',true);
 assert.ok(!m.share(you,friend,true));
 friend.at[0]=80;
 assert.ok(!m.share(you,friend,false));
 friend.at[0]=1;
 w.seeTheft(friend,{id:'tool',owner:friend.id,taken:{by:you.id}});
 const trust=w.bond(friend,you);
 assert.ok(!m.share(you,friend,false));
 assert.equal(w.bond(friend,you),trust);
 assert.equal(you.sv.pack,'somun');
});
test('sharing builds a two-way memory and a later treat actually costs the host',()=>{
 const {w,m,friend,you,stall,seller}=scene();
 m.order(you,stall,'sirnica',true);
 assert.ok(m.share(you,friend,false));
 assert.equal(you.sv.food,.47);
 assert.ok(!m.treat(friend,you,stall,'baklava'));
 const b=scene();
 b.w.load(JSON.parse(JSON.stringify(w.save())));
 assert.ok(b.w.bond(b.friend,b.you)>0&&b.w.bond(b.you,b.friend)>0);
 assert.equal(b.friend.sv.shared.key,'sirnica');
 assert.ok(b.w.recall(b.friend,x=>x.verb==='shared food'));
 b.w.now+=240;
 assert.ok(b.m.treat(b.friend,b.you,stall,'baklava'));
 assert.equal(b.seller.purse,seller.purse+20);
 assert.equal(b.friend.purse,80);
 assert.ok(b.friend.sv.shared.repaid);
 b.w.now+=300;
 assert.ok(!b.m.treat(b.friend,b.you,stall,'baklava'));
});
test('repeating a greeting on the same day does not build unlimited trust',()=>{
 const {w,friend,you}=scene();
 for(let i=0;i<30;i++)w.greet(friend,you);
 assert.equal(w.bond(friend,you),.06);
 w.now+=1440;w.greet(friend,you);
 assert.equal(w.bond(friend,you),.12);
});

test('a sale removes one available batch and a sold-out order never charges the player',()=>{
 const {m,stall,you,seller}=scene();
 let batches=1;
 stall.available=()=>batches>0;
 stall.release=()=>batches--;
 assert.ok(!m.order(you,stall,'voce',false));
 assert.equal(batches,1);
 assert.ok(m.order(you,stall,'somun',false));
 assert.equal(batches,0);
 assert.ok(!m.order(you,stall,'somun',true));
 assert.equal(you.purse,95);
 assert.equal(seller.purse,105);
 assert.equal(you.sv.pack,undefined);
});
