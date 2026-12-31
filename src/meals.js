/* Meals use game minutes, dinars and the existing world event log. */
const dishes={
 somun:{bs:'Somun',en:'Flatbread',price:5,food:.22},
 sirnica:{bs:'Sirnica',en:'Cheese pie',price:15,food:.44},
 voce:{bs:'Hljeb i smokve',en:'Bread and figs',price:12,food:.35},
 kafa:{bs:'Kafa',en:'Bosnian coffee',price:6,food:.12,cup:true},
 baklava:{bs:'Baklava',en:'Walnut pastry',price:10,food:.20},
 cevap:{bs:'Ćevapi u somunu',en:'Grilled beef in flatbread with onion',price:28,food:.60}
};
function mealRules(w){
 function order(player,stall,key,pack){
  const d=dishes[key],vendor=w.get(stall.owner);
  if(!d||stall.available?.(key)===false||!stall.menu.includes(key)||!vendor||vendor===player||(!pack&&player.sv.food>=1)||
     (pack&&(d.cup||player.sv.pack))||!w.pay(player,vendor,d.price))return false;
  stall.release?.(key);
  if(pack)player.sv.pack=key;
  else player.sv.food=Math.min(1,player.sv.food+d.food);
  w.act(pack?'packed':'ate',{who:player.id,to:vendor.id,place:stall.shop,at:player.at.slice(),
   see:4,loud:1,big:.12,data:{dish:d.bs,price:d.price}});
  return true;
 }
 function eatPack(player){
  const d=dishes[player.sv.pack];if(!d||player.sv.food>=1)return false;
  delete player.sv.pack;player.sv.food=Math.min(1,player.sv.food+d.food);
  w.act('ate',{who:player.id,at:player.at.slice(),see:3,loud:0,big:.1,data:{dish:d.bs}});
  return true;
 }
 function appetite(p){
  const dt=w.now-p.sv?.lastMeal?.at;
  return dt>=0&&dt<180?'full':dt>=180&&dt<300?'peckish':'hungry';
 }
 function refusal(p,player,fasting){
  if(w.waryOf(p,player)||(p.bonds?.[player.id]||0)<-.1)return 'wary';
  if(fasting)return 'fast';
  if(appetite(p)==='full')return 'full';
 }
 function share(player,p,fasting){
  const key=player.sv.pack,d=dishes[key];
  if(!d||refusal(p,player,fasting)||Math.hypot(...p.at.map((x,i)=>x-player.at[i]))>4.5)return false;
  delete player.sv.pack;
  player.sv.food=Math.min(1,player.sv.food+d.food/2);
  const sv=p.sv??={};
  const firstToday=Math.floor(sv.shared?.at/1440)!==Math.floor(w.now/1440);
  const event=w.act('shared food',{who:player.id,to:p.id,at:player.at.slice(),
   see:5,loud:2,big:.55,data:{dish:d.bs}});
  sv.lastMeal=sv.shared={at:w.now,key,with:player.id,event:event.id};
  player.sv.lastMeal={at:w.now,key,with:p.id,event:event.id};
  w.remember(p,event,'saw',.75);
  w.remember(player,event,'saw',.75);
  if(firstToday){
   w.bond(p,player,.14);w.bond(player,p,.10);
   p.touched=player.touched=1;
  }
  return true;
 }
 // Buying for two is a real transfer. One person can host once per day.
 function canHost(host,guest,stall,key){
  const d=dishes[key],vendor=w.get(stall?.owner);
  return !!(d&&vendor&&vendor!==host&&vendor!==guest&&host!==guest&&host.age>=18&&
   stall.menu.includes(key)&&host.purse>=2*d.price&&
   Math.floor(host.sv?.hosted/1440)!==Math.floor(w.now/1440)&&
   !refusal(host,guest,false)&&!refusal(guest,host,false)&&
   Math.hypot(...host.at.map((x,i)=>x-guest.at[i]))<=4.5);
 }
 function treat(host,guest,stall,key){
  if(!canHost(host,guest,stall,key))return false;
  const d=dishes[key],cost=d.price*2,vendor=w.get(stall.owner);
  if(!w.pay(host,vendor,cost))return false;
  const e=w.act('treated',{who:host.id,to:guest.id,place:stall.shop,at:host.at.slice(),
   see:4,loud:1,big:.3,data:{dish:d.bs,price:cost,vendor:vendor.id}});
  for(const [a,b] of [[host,guest],[guest,host]]){
   const sv=a.sv??={};
   sv.lastMeal={key,with:b.id,at:w.now,event:e.id};
   if(a.id==='you')sv.food=Math.min(1,sv.food+d.food);
   w.remember(a,e,'saw',.45);
   w.bond(a,b,a===host?.04:.09);a.touched=1;
  }
  host.sv.hosted=w.now;
  if(host.sv.shared?.with===guest.id)host.sv.shared.repaid=true;
  return true;
 }
 return {order,eatPack,share,appetite,refusal,canHost,treat};

}
const meals=mealRules(WORLD),counters=[];
function breadStands(){
 for(const h of HOUSES){
  if(h.shop?.type!=='cafe')continue;
  const [x,z]=h.at(-h.w*.27,1.32),y=gH(x,z);
  B.at(x,y,z,h.yaw,()=>{
   const wood=[1,.78,.5];
   for(const s of [-1,1]){
    B.box('wood',s*.45,.4,0,.08,.82,.44,wood);
    B.box('wood',0,.9,s*.225,1.08,.1,.04,wood);
   }
   B.box('wood',0,.82,0,1.08,.08,.48,wood);
   B.box('cloth',-.1,.865,0,.84,.015,.42,[1,.93,.78]);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    B.lathe('cloth',-.37+i*.267,.87+j*.07,0,[[0,0],[.12,.01],[.128,.04],[.10,.07],[0,.08]],12,[.78,.41,.12]);
   B.box('paint',.41,.955,0,.18,.19,.22,[.04,.26,.21]);
   B.box('iron',.41,1.052,0,.09,.006,.02,[.06,.06,.06]);
  });
  solidBox(x,z,h.yaw,.54,.24,y,y+1.05);
  cafeShelf(h);
 }
}
function prepareCounters(){
 for(const s of SHOPS){
  const bread=s.e.type==='cafe';
  if(!bread&&s.e.type!=='fruit')continue;
  const [x,z]=s.h.at(bread?-s.h.w*.27:0,bread?1.32:1.25);
  counters.push({x,z,y:s.h.fy,owner:s.e.owner,shop:s.e.id,n:s.who,
    name:s.e.name,bread,get menu(){
     return bread?['somun','sirnica',...(this.open?['kafa','baklava']:[])]:this.open?['voce']:[];
    },get open(){return this.n.here?.k==='work'&&this.n.here.shop===s}});
 }
 const n=NPC.find(n=>ent(n).job==='cevap');
 if(n)counters.push({x:PL.cook.x,z:PL.cook.z,y:gH(PL.cook.x,PL.cook.z),owner:n.id,n,
  name:'Bridge lane grill',shop:'counter/grill',get open(){return n.here===PL.cook},get menu(){return this.open?['cevap']:[]}});
}
const foodDistance=c=>Math.hypot(ME.x-c.x,ME.z-c.z,ME.y-c.y);
function nearestCounter(){
 let best,dist=Infinity;
 for(const c of counters){
  const d=foodDistance(c);
  if(d<dist&&(c.bread||c.open)){best=c;dist=d}
 }
 return best;
}
function counterHere(){
 const c=nearestCounter();
 if(!c||foodDistance(c)>3.3||Math.abs(c.y-ME.y)>2)return;
 return c;
}
const hunger=()=>Math.round(YOU.sv.food*100)+'% full';
function menuDialog(title,sub){
 const dialog=$('foodMenu');
 if(document.pointerLockElement)document.exitPointerLock();
 inp.k={};inp.x=inp.y=0;
 $('foodTitle').textContent=title;
 $('foodSub').textContent=sub;
 $('foodCash').textContent=YOU.purse+' din · '+hunger();
 $('foodChoices').replaceChildren();
 if(!dialog.open)dialog.showModal();
}
function choice(label,fn,disabled=false){
 const b=document.createElement('button');
 b.textContent=label;b.disabled=disabled;b.onclick=fn;
 $('foodChoices').append(b);return b;
}
function orderAt(c){
 if(!c||!c.menu.length||foodDistance(c)>4.5)return;
 const basket=c.bread&&!c.open;
 if(!basket&&(ent(c.n).bonds?.you||0)<-.35){
  say(full(ent(c.n)),'Tebi ne prodajem.','I don’t sell to you.');return;
 }
 menuDialog(c.name,basket?'Self-service · Leave the money in the tin.':full(ent(c.n))+' · Prijatno!');
 for(const key of c.menu){
  const d=dishes[key];
  const row=document.createElement('div');
  row.innerHTML=`<b lang="bs">${d.bs}</b><strong>${d.price} din</strong><small>${d.en} · +${Math.round(d.food*100)}%</small>`;
  $('foodChoices').append(row);
  if(c.available?.(key)===false||key==='kafa'&&noCoffee(c)){row.append(key==='kafa'?'No coffee until the delivery':'Sold out');continue}
  const buy=pack=>{
   where();
   if(foodDistance(c)>4.5||!meals.order(YOU,c,key,pack))return;
   $('foodMenu').close();coin();saveWorld();
   cap(pack?d.bs+' packed. Talk to someone to share it, or use the clock to eat.':d.bs+' · '+hunger()+' · '+YOU.purse+' din',5);
  };
  row.append(choice(d.cup?'Drink':'Eat',()=>buy(false),YOU.purse<d.price||YOU.sv.food>=1));
  if(!d.cup)row.append(choice('Pack',()=>buy(true),YOU.purse<d.price||!!YOU.sv.pack));
 }
 if(YOU.sv.pack&&YOU.sv.food<1)choice('Eat packed '+dishes[YOU.sv.pack].bs,()=>{$('foodMenu').close();eatPacked()});
}
function eatPacked(){
 where();
 if(!meals.eatPack(YOU)){cap('Already full. Keep it for later.');return}
 saveWorld();cap('Prijatno! · '+hunger());
}
function foodNote(){
 const c=nearestCounter();
 return (c?`<p class="ln"><b>Food · orange marks on the map</b><br>${esc(c.name)} · ${Math.round(foodDistance(c))} m · ${c.menu.map(k=>dishes[k].bs).join(', ')}</p>`:'')+
  (YOU.sv.pack?`<button id="eatPacked">Eat packed ${dishes[YOU.sv.pack].bs}</button>`:'');
}
function fastingToday(p){
 if(!ramazan(S.doy)||p.fam!=='a'||p.age<14||p.devout<.25)return false;
 const times=prayers(S.doy);
 return S.min>=times[0].ez&&S.min<times.find(e=>e.k==='aksam').ez;
}
function mealTalk(n){
 where();
 const p=ent(n),pack=YOU.sv.pack;
 const refusal=meals.refusal(p,YOU,fastingToday(p));
 const reply=(bs,en)=>{
  menuDialog(full(p),bs);
  const line=document.createElement('p');line.textContent=en;$('foodChoices').append(line);
 };
 const replies={
  wary:['S tobom neću za isti sto.','I won’t sit at the same table with you.'],
  fast:['Postim. Vidimo se poslije akšama.','I’m fasting. See you after sunset.'],
  full:[p.fem?'Hvala, već sam jela.':'Hvala, već sam jeo.','Thanks, I’ve already eaten.']
 };
 if(refusal)reply(...replies[refusal]);
 else if(p.sv?.shared)reply('Sjećaš se kad smo dijelili užinu?','Remember when we split a snack? We had '+dishes[p.sv.shared.key].en.toLowerCase()+'.');
 else if(meals.appetite(p)==='peckish')reply('Moglo bi se nešto prezalogajiti.','I could go for a bite.');
 else reply(p.fem?'Baš sam gladna.':'Baš sam gladan.','I’m really hungry.');
 if(refusal==='wary')return;
 const c=counterHere(),shared=p.sv?.shared;
 const treat=shared&&!shared.repaid&&!refusal&&YOU.sv.food<1&&c?.menu.find(k=>meals.canHost(p,YOU,c,k));
 if(treat){
  reply('Sad ja častim. Hoćemo li?','My turn to treat you. How about '+dishes[treat].en.toLowerCase()+'?');
  choice('Accept '+dishes[treat].bs,()=>{
   if(!meals.treat(p,YOU,c,treat))return;
   saveWorld();coin();reply('Eto, sad smo kvit.','There, now we’re even.');
   followUp();
  });
 }
 if(pack&&!refusal)choice('Split '+dishes[pack].bs,()=>{
  if(!meals.share(YOU,p,fastingToday(p)))return;
  n.talk=6;saveWorld();
  reply('Hvala ti. Pola tebi, pola meni.','Thank you. Half for you, half for me.');
  followUp();
 });
 function followUp(){
  const line=p.story?.[2];
  if(line)choice('What’s on your mind?',()=>{
   reply(...line);
   if(p.story[3])choice('Tell me more about yourself',()=>reply(...p.story[3]));
  });
 }
 choice('Where can I buy food?',()=>{
  const c=nearestCounter();
  if(c)reply('Najbliže ti je ovdje.',c.name+' · '+Math.round(foodDistance(c))+' m. Look for the orange mark on your map.');
 });
 if(!refusal)followUp();
}

// A table is an encounter, not a global match. Check occupied seats every five
// game minutes. The same rules apply if the player is the guest.
let lastTableSlot=-1;
function tableCompany(){
 const slot=Math.floor((S.doy*1440+S.min)/5);
 if(lastTableSlot===slot)return;
 lastTableSlot=slot;
 const seated=new Map();
 for(const seat of PL.cafe){
  const n=BYID[seat.by];
  if(!n||n.here!==seat||n.task||n.talk>0||n.chat||!n.out||fastingToday(ent(n)))continue;
  if(!seated.has(seat.tb))seated.set(seat.tb,[]);
  seated.get(seat.tb).push(n);
 }
 let ready=false;
 for(const [tb,group] of seated){
  if(group.length<2)continue;
  const {x,z}=group[0];
  const c=counters.find(c=>c.bread&&c.open&&Math.hypot(c.x-x,c.z-z)<17);
  if(!c)continue;
  if(!ready){where();ready=true}
  for(const n of group){
   const p=ent(n);
   // Generosity and an existing friendship both make an offer more likely.
   const other=group.find(m=>m!==n&&ent(m).age>=18&&meals.canHost(p,ent(m),c,'baklava'));
   if(!other)continue;
   const q=ent(other);
   if(h2(n.i+tb,slot)>.04+.14*p.kind_+.25*(p.bonds[q.id]||0))continue;
   if(!meals.treat(p,q,c,'baklava'))continue;
   lookAt(n,other.x,other.y+1,other.z,4);lookAt(other,n.x,n.y+1,n.z,4);
   joy(n,3);joy(other,3);
   pursuit.exchange(p,q);pursuit.exchange(q,p);
   if(Math.hypot(ME.x-x,ME.z-z)<6&&!$('foodMenu').open&&sayT<=0)
    say(full(p),'Baklava je danas na moj račun.','I’m treating '+q.name+' to baklava today.');
   break;
  }
 }
}
