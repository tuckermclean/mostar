/* The town side of the ledger: who drank what where, who is at the door about the bill, and what is standing on the counter.
   ledger.js holds the rules. This file tells it what the bodies in the street really did, and shows what it says. */
const ledger=makeLedger(WORLD);
/* 1. In the plan: the meter reader's round, and the coffee people have where they always have it */
// every address is read once in 21 working days, street by street
let ROUND=null;
function readingRound(doy){ROUND??=ADDR.filter(a=>a.fam.length).sort((a,b)=>a.st<b.st?-1:a.st>b.st?1:a.no-b.no);const n=Math.ceil(ROUND.length/21),w=slotOf(doy);return ROUND.slice(w*n,w*n+n)}
function haveCoffee(n,p,doy,L,r){
 if(L.length<2)return;const h=ledger.haunt(p);if(!h)return;const q=r(),u=r(),v=r();if(q>.84)return; // some days they just don't come
 if(ramazan(doy)&&p.fam=='a'&&p.devout>.25&&h.min<1150)return;
 const t=h.min+(u-.5)*16;let i=0;while(i<L.length-1&&L[i+1].t<=t)i++;const a=L[i];if(!['home','walk','cafe','bench','market','step','visit'].includes(a.k)||a.k=='home'&&i==0&&t<500)return;
 const end=t+24+v*26,pl={spec:'cafe',q:u,haunt:h.shop,x:-40,z:-20};let j=i+1,back=a;while(j<L.length&&L[j].t<end)back=L[j++];if(L.slice(i+1,j).some(b=>!LEIS.has(b.k)&&b.k!='home'))return;
 L.splice(i+1,j-i-1,{t,k:'cafe',pl},{t:end,k:back.k,pl:back.pl})}
/* 2. What really happened. While you are here it is read off the bodies; for hours slept through or skipped it is read off their plans */
const SUP={last:null,tried:null,walk:null};
const isShut=doy=>weekday(doy)==0||!!bajramOf(doy);
const slotOf=doy=>(Math.floor((doy-1)/7)*5+weekday(doy)-1)%21;
function seatShops(){const C=SHOPS.filter(s=>s.e.type=='cafe');for(const p of PL.cafe)p.shopId=C.slice().sort((a,b)=>Math.hypot(a.h.x-p.x,a.h.z-p.z)-Math.hypot(b.h.x-p.x,b.h.z-p.z))[0]?.e.id;for(const s of C)s.e.seats=PL.cafe.filter(p=>p.shopId==s.e.id).length;
 // when the reader last came to each door, before the day the story opens
 readingRound(246);const n=Math.ceil(ROUND.length/21);ROUND.forEach((A,i)=>{const slot=i/n|0;for(let k=1;k<45;k++){const d=246-k,wd=weekday(d);if(wd==0||wd==6||slotOf(d)!=slot)continue;for(const e of[WORLD.get(A.hid),A.h.shop&&WORLD.get(A.h.shop.id)])if(e)e.readAgo=k;break}})}
const legs=n=>{let km=0,a=n.home;for(const b of n.plan){const p=b.pl,c={x:p.x??a.x,z:p.z??a.z};km+=Math.hypot(c.x-a.x,c.z-a.z)*1.4/1000;if(b.k=='away')km+=1.2;if(b.k=='patrol')km+=.12;a=c}return km+.5};
const SIT=Object.keys(dishes).find(d=>dishes[d].lingers); // what one orders to sit with
function coffeeFor(n,shopId,t){const p=ent(n),s=p.sv||(p.sv={});if(s.cup!==undefined&&t-s.cup>=0&&t-s.cup<45)return;const c=WORLD.get(shopId);if(!c||c.owner==p.id)return;const was=WORLD.now;WORLD.now=t;if(ledger.serve(c,p,SIT,dishes[SIT].price))s.cup=t;WORLD.now=was}
function readDoor(A,t,near){const was=WORLD.now;WORLD.now=t;const inside=A.fam.some(i=>{const m=BYID[i];if(!m||ent(m).age<18)return false;if(near!==undefined)return m.here==m.home;const L=planOn(m,Math.floor(t/1440)),q=t%1440;let k=0;while(k<L.length-1&&L[k+1].t<=q)k++;return L[k].k=='home'}),e=WORLD.get(A.hid),R=ledger.read(e,inside),s=A.h.shop&&WORLD.get(A.h.shop.id);if(s)ledger.read(s,SHOPS.find(q=>q.e==A.h.shop)?.open);WORLD.now=was;
 if(near){openDoor(A.door,inside?4:0);const k=near;say(full(ent(k)),R.paid?`Struja! ${R.bill} dinara. Hvala, prijatno.`:'Nema nikog. Ostavljam papirić.',R.paid?`Electricity! ${R.bill} dinars. Thank you, good day.`:'Nobody in. I’m leaving a slip.')}}
// one stretch of time nobody saw, on one day
const planOn=(n,doy)=>doy==S.doy&&n.plan||planFor(n,doy);
function skipped(doy,from,to){if(to<=from)return;const E=[],busy={};
 for(const n of NPC){const plan=planOn(n,doy);plan.forEach((a,i)=>{if((a.k=='cafe'||a.k=='meter')&&a.t<=to&&a.t>from)E.push([a.t+(a.k=='cafe'?6:0),n,a,plan[i+1]?.t??1440])})}
 // in the order it happened: a full café serves nobody new
 for(const[t,n,a,end]of E.sort((x,y)=>x[0]-y[0])){if(a.k=='meter'){const A=ADDR.find(q=>q.hid==a.hid);if(A)readDoor(A,doy*1440+a.t);continue}
  const id=a.pl.haunt||PL.cafe[Math.min(PL.cafe.length-1,a.pl.q*PL.cafe.length|0)]?.shopId,c=WORLD.get(id);if(!c)continue;const B_=busy[id]=(busy[id]||[]).filter(e=>e>t);if(B_.length>=c.seats)continue;B_.push(end);coffeeFor(n,id,doy*1440+t)}}
// shopkeepers can’t leave the shop: a boy goes round with a tray, mid-morning and mid-afternoon
const TRAY=[602,872];
function tray(doy,m,live){const c=ledger.shops().find(c=>ledger.trade(c).haunt);if(!c)return;for(const s of SHOPS){const n=s.who;if(!n||s.e.type==c.type)continue;if(live?n.here?.k!='work':!planOn(n,doy).some((a,i,L)=>a.k=='work'&&a.t<=m&&(L[i+1]?.t??1440)>m))continue;coffeeFor(n,c.id,doy*1440+m)}}
// each trade opens at its own hour, the baker first, since others are waiting for the bread
const opensAt=c=>(ledger.trade(c).hours?.[0]??390)-5;
function opening(doy,m){const was=WORLD.now;WORLD.now=doy*1440+m;for(const c of ledger.shops())if(opensAt(c)==m){ledger.morning(c,isShut(doy));ledger.fetch(c)}WORLD.now=was}
let OPENS=null;const opens=()=>OPENS||(OPENS=[...new Set(ledger.shops().map(opensAt))].sort((a,b)=>a-b));
function stretch(d,a,b){let t=a;for(const m of opens())if(t<m&&b>=m){skipped(d,t,m);opening(d,m);t=m}skipped(d,t,b);for(const m of TRAY)if(a<m&&b>=m)tray(d,m)}
function closing(doy){const was=WORLD.now,dom=new Date(Date.UTC(1978,0,doy)).getUTCDate(),plans=doy==S.doy;WORLD.now=doy*1440+1439;ledger.dayEnds({doy,dom,shut:isShut(doy),km:p=>{const n=BYID[p.id];return n?legs(plans?n:{home:n.home,plan:planFor(n,doy)}):0}});WORLD.now=was}
function stepSupplies(dt,t){
 const now=S.doy*1440+S.min,L=SUP.last;if(L===null){const v=YOU.sv.sup;SUP.last=v!==undefined&&v<=now&&now-v<1440*3?v:now;if(YOU.sv.sup===undefined)for(const m of opens())if(S.min>m)opening(S.doy,m);return}
 supplyLook(t);
 // your own soles
 if(started&&!ME.car&&!ME.bike&&!ME.swim&&onFoot()){const w=SUP.walk,d=w?Math.hypot(ME.x-w[0],ME.z-w[1]):0;if(d>.5||!w){if(d>.5&&d<12)ledger.walk(YOU,d/1000);if(d>.5)SUP.m=(SUP.m||0)+d;SUP.walk=[ME.x,ME.z]}}else SUP.walk=null;
 let gap=now-L;if(gap<-180*1440)gap+=365*1440;if(gap<0){SUP.last=YOU.sv.sup=now;return}if(gap<.5)return;
 const d0=Math.floor(L/1440),d1=S.doy,m0=L-d0*1440;
 if(gap>40*1440){SUP.last=YOU.sv.sup=now;return} // the calendar was set, not lived through
 if(gap>12||d1!=d0){ // slept, waited, or midnight
  if(d1==d0){stretch(d1,m0,S.min-1)}
  else{const N=(d1-d0+365)%365;for(let k=0;k<=N;k++){const d=(d0-1+k)%365+1,a=k?0:m0,b=k==N?S.min-1:1440;if(gap>12)stretch(d,a,b);else for(const m of opens())if(a<m&&b>=m)opening(d,m);if(k<N)closing(d)}}
 }else{
  for(const m of opens())if(m0<m&&S.min>=m)opening(d1,m);for(const m of TRAY)if(m0<m&&S.min>=m)tray(d1,m,1);
  for(const n of NPC){const h=n.here;if(!h)continue;if(h.k=='cafe'&&n._cof!==n.act&&h.shopId){n._cof=n.act;coffeeFor(n,h.shopId,now)}
   else if(n.act&&n.act.k=='meter'&&h.k=='step'&&n._red!==n.act){n._red=n.act;const A=ADDR.find(q=>q.hid==n.act.hid);if(A)readDoor(A,now,Math.hypot(n.x-ME.x,n.z-ME.z)<14?n:null)}}}
 SUP.last=YOU.sv.sup=now;WORLD.dirty=1}
/* 3. What you can see of it: a shelf by each café door, the sack on a delivery morning, the tray on the grill, and the extra cup */
const CUPSHELF=[];
function cafeShelf(h){const lx=-h.w*.27-.86,[x,z]=h.at(lx,1.30),y=gH(x,z);B.at(x,y,z,h.yaw,()=>{B.box('wood',0,.45,0,.50,.90,.34,[.62,.45,.32]);B.box('slab',0,.925,0,.58,.05,.42,[1,.98,.94]);B.box('wood',0,.30,.175,.40,.42,.02,[.8,.6,.44])});solidBox(x,z,h.yaw,.29,.21,y,y+.95);CUPSHELF.push({h,x,y:y+.95,z,yaw:h.yaw})}
let GRILL=null;const SACKS=kinds.all(K=>K.keepsake=='sack').map(K=>K.k);
// ten kilos of green coffee: a sewn jute sack, full at the belly, pinched flat at the seam, with two ears
function coffeeSack(){const G=new THREE.BoxGeometry(2,2,2,16,20,8),P=G.attributes.position,uv=G.attributes.uv;
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const v=(y+1)/2,fat=Math.pow(Math.max(0,1-Math.pow(Math.abs(v*1.16-.42)/.76,3.2)),.55),edge=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x),3.4)));
  const lump=.012*Math.sin(x*5+y*4)+.009*Math.sin(y*11-x*7+z*3)+.006*Math.sin(x*17+y*13);uv.setXY(i,(x+1)/2,v);
  P.setXYZ(i,x*(.185+.03*fat-(v>.9?0:.0))+(v>.93?Math.sign(x)*Math.pow(Math.abs(x),6)*.03:0),v*.50-(v>.9?.018*Math.cos(x*2.4):0),z*(.012+.125*fat*(.25+.75*edge))+lump*(z>0?1:-.6)*fat+.02*v)}
 G.computeVertexNormals();
 const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle='#8d7146';g.fillRect(0,0,256,384);for(let y=0;y<384;y+=3)for(let x=0;x<256;x+=3){const k=((x+y)/3%2?26:-14)+(h2(x,y)-.5)*34;g.fillStyle=`rgb(${141+k},${113+k*.9},${70+k*.7})`;g.fillRect(x,y,2.4,2.4)}
 g.fillStyle='rgba(38,30,24,.72)';g.textAlign='center';g.font='bold 40px Georgia';g.fillText('BRASIL',128,190);g.font='bold 24px Georgia';g.fillText('SIROVA KAFA',128,226);g.fillText('10 kg',128,258);g.strokeStyle='rgba(235,220,180,.8)';g.lineWidth=3;g.setLineDash([9,6]);g.beginPath();g.moveTo(4,26);g.lineTo(252,26);g.stroke();
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{sackG:G,jute:new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.2,roughness:.97,color:0xb9bdc6})}}
function supplyMeshes(){seatShops();
 const std=(c,r,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),china=std(0xf1ece0,.22),cop=std(0xb5673a,.34,.85),brew=std(0x1c0e07,.12),dry=std(0x3a2417,.8),meat=std(0x3d1d12,.62);
 const lathe=(pts,m,n=20)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),m);
 const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const{sackG,jute}=coffeeSack();
 for(const s of CUPSHELF){s.shop=SHOPS.find(q=>q.h==s.h);const g=new THREE.Group();g.position.set(s.x,s.y,s.z);g.rotation.y=s.yaw;
  const cup=new THREE.Group();cup.add(lathe([[0,.004],[.052,.006],[.062,.014],[.058,.017],[.03,.011],[0,.011]],china),lathe([[0,.013],[.017,.014],[.020,.024],[.031,.046],[.034,.062],[.0315,.062],[.028,.046],[.016,.026],[0,.024]],china));
  const c=new THREE.Mesh(new THREE.CircleGeometry(.0305,20),brew);c.rotation.x=-PI/2;c.position.y=.055;cup.add(c);
  const pot=lathe([[0,.002],[.040,.004],[.043,.012],[.036,.045],[.025,.066],[.029,.078],[.026,.078],[.022,.066],[0,.06]],cop);pot.position.set(-.13,0,-.03);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.004,.0055,.15,7),cop);arm.position.set(-.205,.085,-.03);arm.rotation.z=1.15;cup.add(pot,arm);cup.position.set(.05,0,.05);
  const st=[0,1,2].map(()=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:0}));cup.add(p);return p});
  const sack=new THREE.Mesh(sackG,jute);const[X,Z]=s.h.at(-s.h.w*.27-.86,1.80);sack.position.set(0,gH(X,Z)-s.y,.50);sack.rotation.set(-.10,.35,.03);
  for(const m of[...cup.children,sack])if(m.isMesh)m.castShadow=m.receiveShadow=true;cup.visible=sack.visible=false;g.add(cup,sack);scene.add(g);Object.assign(s,{cup,brew:c,mats:[brew,dry],steam:st,sack})}
 const g=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.015,.065,3,8),meat,18),o=new THREE.Object3D();o.rotation.x=PI/2;for(let i=0;i<18;i++){const a=2.6,x=-.5+(i%9)*.12,z=-.115+Math.floor(i/9)*.22;o.position.set(-39.6+x*Math.cos(a)+z*Math.sin(a),gH(-39.6,12.4)+.93,12.4-x*Math.sin(a)+z*Math.cos(a));o.rotation.set(PI/2,0,-a,'XYZ');o.updateMatrix();g.setMatrixAt(i,o.matrix)}g.frustumCulled=false;g.castShadow=true;g.count=0;scene.add(g);GRILL=g;
 breadMeshes(soft);SUP.cook=NPC.find(n=>ent(n).job=='cevap')}
const atWork=s=>s.shop&&s.shop.who&&s.shop.who.here&&s.shop.who.here.k=='work';
function supplyLook(t){if(!GRILL)return;breadLook(t);if((SUP.lk=(SUP.lk??0)-1)>0){for(const s of CUPSHELF)if(s.cup.visible)steam(s,t);return}SUP.lk=20;
 WORLD.now=S.doy*1440+S.min;const stall=counters.find(c=>c.shop=='counter/grill');GRILL.count=SUP.cook&&SUP.cook.here==PL.cook?(stall&&(stall.available?.(stall.sells[0])===false||!ledger.canServe(stall.e,stall.sells[0]))?0:18):0;
 for(const s of CUPSHELF){const e=s.shop?.e,q=e&&atWork(s)&&ledger.cup(e);s.q=q||null;s.cup.visible=!!q;if(q)s.brew.material=s.mats[q.cold?1:0];s.hot=q?clamp(1-(S.min-q.since)/45):0;
  // the van leaves the sack by the door; it goes in when the keeper comes
  s.sack.visible=!!e&&!atWork(s)&&S.min>330&&S.min<640&&SACKS.some(k=>e.sv?.order?.[k]?.day<=S.doy||e.sv?.in?.[k]==S.doy)&&!isShut(S.doy);steam(s,t)}}
function steam(s,t){s.steam.forEach((p,i)=>{const k=(t*.22+i/3)%1;p.position.set(Math.sin(t*1.3+i*2.1+k*3)*.014*k*2,.075+k*.15,0);p.scale.set(.022+k*.05,.06+k*.10,1);p.material.color.setScalar(mix(.75,.10,nightF));p.material.opacity=s.hot*.075*Math.sin(k*PI)})}
/* 4. What you can ask and do about it */
const shelfHere=()=>CUPSHELF.find(s=>s.q&&Math.hypot(s.x-ME.x,s.z-ME.z)<2.1&&Math.abs(s.y-.95-ME.y)<1.6);
function askAbout(s){const n=s.shop.who,A=(WORLD.now=S.doy*1440+S.min,ledger.askCup(s.shop.e)),q=s.q;if(!A)return;n.talk=5;if(q.late>0&&q.who!='you'){n.talk=0;lookAt(n,-26,30,-6,1.7);setTimeout(()=>{n.talk=3;say(full(ent(n)),...A)},1500)}else say(full(ent(n)),...A)}
function drinkMine(s){WORLD.now=S.doy*1440+S.min;const e=s.shop.e,n=s.shop.who;if(!ledger.serve(e,YOU,SIT,0))return;YOU.sv.food=Math.min(1,YOU.sv.food+dishes[SIT].food);WORLD.bond(ent(n),YOU,.04);ent(n).touched=1;s.q=null;s.cup.visible=false;n.talk=4;joy(n,3);say(full(ent(n)),'Prijatno. Danas ne plaćaš.','Enjoy it. Today you don’t pay.');saveWorld()}
// anyone who mends for a living, and whatever you have on that is their trade
function supplyActs(){const s=shelfHere(),A=[];if(s)A.push(s.q.who=='you'?['Drink your coffee',()=>drinkMine(s)]:['Who is the coffee for?',()=>askAbout(s)]);
 const c=SHOPS.find(q=>q.who?.here?.k=='work'&&Math.hypot(q.who.x-ME.x,q.who.z-ME.z)<3.6);if(!c)return A;
 for(const i of ledger.worn(YOU)){const M=i.K.mend;if(!M||M.by!=c.e.type||i.wear<.6||YOU.sv.off?.[i.slot])continue;A.push([`Have your ${i.K.en} mended, ${M.din} din`,()=>{WORLD.now=S.doy*1440+S.min;const k=c.who;k.talk=5;if(YOU.purse<M.din){say(full(ent(k)),`Fali ti ${M.din-YOU.purse} dinara.`,`You’re ${M.din-YOU.purse} dinars short.`);return}if(!ledger.renew(YOU,i,true))return;delete YOU.sv.w[i.slot].back;WORLD.bond(ent(k),YOU,.04);coin();say(full(ent(k)),'Sjedi, gotovo za čas. Ovo je više rupa nego đon.','Sit down, it won’t take long. This is more hole than sole.');saveWorld()}])}return A}
// what is on their mind, once a day each and only if it is so
function countAsk(n,who){const p=ent(n);if(p.job=='putn'||p.age<15||indF>.5||n.mode=='cong'||p.sv?.moan===S.doy||!p.met||Math.random()>.45)return false;const L=ledger.grumble(p);if(!L)return false;(p.sv??={}).moan=S.doy;say(who,...L);return true}
// whatever crosses a counter came out of that shop's stores, whoever ate it
const DISHKEY=Object.fromEntries(Object.entries(dishes).map(([k,d])=>[d.bs,k]));
for(const[verb,n]of[['ate',1],['packed',1],['treated',2],['bought a portion',1],['set a portion aside',1]])(WORLD.on[verb]??=[]).push(e=>{const c=WORLD.get(e.place),d=DISHKEY[e.data.dish]||(dishes[e.data.dish]?e.data.dish:Object.keys(dishes).find(k=>dishes[k].bs.startsWith(e.data.dish)));if(c&&d)for(let i=0;i<n;i++)ledger.serve(c,e.who=='you'?YOU:null,d,0)});
let BACK=0;function lookBehind(){const L=ledger.behind(WORLD.get(HOMEA.a.hid)),q=L[BACK++%L.length];cap(q[0]+'. '+q[1]+(q[2]?` It came from the ${homeName(q[2])}, ${q[3]} pair${q[3]==1?'':'s'} of hands from the first.`:''),9)}
const homeName=id=>{const h=WORLD.get(id),p=ledger.people(id)[0];return(p&&p.sur?p.sur+' household, ':'')+(h?.label||'')};

/* 5. The baker's counter: as many loaves as there are, and steam while they are hot */
const BREAD=[];
function breadMeshes(soft){for(const id in LOAVES){const L=LOAVES[id],s=SHOPS.find(q=>q.e.id==id);if(!s)continue;
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,10,128,128,126);q.addColorStop(0,'#d9a55c');q.addColorStop(.7,'#c98d45');q.addColorStop(.92,'#a9682c');q.addColorStop(1,'#8a5222');g.fillStyle=q;g.fillRect(0,0,256,256);
 for(let i=0;i<260;i++){g.fillStyle=`rgba(${70+h2(i,1)*60},${35+h2(i,2)*30},12,${.10+h2(i,3)*.25})`;g.beginPath();g.arc(h2(i,4)*256,h2(i,5)*256,2+h2(i,6)*7,0,7);g.fill()}g.strokeStyle='rgba(120,66,24,.55)';g.lineWidth=5;for(let i=-6;i<16;i++){g.beginPath();g.moveTo(i*26,0);g.lineTo(i*26+110,256);g.stroke();g.beginPath();g.moveTo(i*26+110,0);g.lineTo(i*26,256);g.stroke()}
 for(let i=0;i<300;i++){g.fillStyle='rgba(18,14,10,.8)';g.fillRect(h2(i,7)*256,h2(i,8)*256,3,2)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const G=new THREE.LatheGeometry([[0,0],[.09,0],[.112,.010],[.116,.020],[.106,.033],[.07,.040],[0,.041]].map(p=>new THREE.Vector2(...p)),26),P=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,P.getY(i)+.0022*Math.sin(x*140+z*60)*Math.sin(z*150));uv.setXY(i,.5+x/.236,.5+z/.236)}G.computeVertexNormals();
 const m=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.5,roughness:.78}),L.length),o=new THREE.Object3D();L.forEach((p,i)=>{o.position.copy(p);o.rotation.y=h2(i,9)*6;o.scale.setScalar(.95+h2(i,2)*.1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);
 const st=[0,1,2,3,4].map(i=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,transparent:true,depthWrite:false,opacity:0}));scene.add(p);return{p,at:L[(i*7+2)%L.length]}});// the fire: brick-red at the edges, brighter low down
 const[A,Z]=L.fire,fc=document.createElement('canvas');fc.width=64;fc.height=32;{const g=fc.getContext('2d'),q=g.createRadialGradient(32,30,1,32,26,36);q.addColorStop(0,'#ffb347');q.addColorStop(.35,'#f0641e');q.addColorStop(.75,'#7a1c08');q.addColorStop(1,'#1a0502');g.fillStyle=q;g.fillRect(0,0,64,32)}const ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(A.distanceTo(Z),.31),new THREE.MeshBasicMaterial({map:ft}));f.position.set((A.x+Z.x)/2,A.y+.155,(A.z+Z.z)/2);f.rotation.y=s.h.yaw;scene.add(f);BREAD.push({m,s,st,f,k:s.e,n:L.length})}}
function breadLook(t){for(const b of BREAD){const c=b.c||(b.c=counters.find(c=>c.shop==b.k.id)),d=c&&c.sells[0];if((b.t=(b.t||0)-1)<0){b.t=25;b.m.count=c&&c.open?Math.min(b.n,Math.ceil(ledger.left(b.k,Object.keys(dishes[d].uses)[0])/5)):0;b.hot=b.m.count?clamp(1-sinceBaked(c)/26):0}
 b.f.material.color.setScalar((c&&c.open?1:.05)*(.55+.09*Math.sin(t*9)*Math.sin(t*5.3))*mix(1.5,.75,nightF));
 b.st.forEach((q,i)=>{const k=(t*.19+i*.23)%1;q.p.visible=b.hot>0&&b.m.count>10;q.p.position.set(q.at.x+Math.sin(t+i*2)*.03*k,q.at.y+.08+k*.38,q.at.z);q.p.scale.set(.10+k*.22,.18+k*.3,1);q.p.material.color.setScalar(mix(.8,.12,nightF));q.p.material.opacity=b.hot*.06*Math.sin(k*PI)})}}
