/* ───────── Life: joins the bodies in the street to the people in the World ─────────
   n is a body (drawn, walks, has a pose); n.id names its person. Bodies ask the World what they know; they never keep facts of their own. */
const WORLD=makeWorld(1978),YOU=WORLD.add({kind:'person',id:'you',name:'you',at:[0,0,0],purse:300,purse0:300,mem:[],bonds:{},feats:{}}),BYID={};
const ent=n=>WORLD.get(n.id);
const townSaveKey='mostar78';
let resetting=false;
function linkWorld(){{const n=NPC.find(n=>ent(n).job=='cevap');if(n)WORLD.add({kind:'shop',id:'counter/grill',type:'grill',at:[PL.cook.x,gH(PL.cook.x,PL.cook.z),PL.cook.z],owner:n.id,name:'Bridge lane grill'})}YOU.wears=['gace','carape','pantalone','kosulja','cipele'];for(const t of WORLD.all('thing')){const s=t.shop&&WORLD.get(t.shop);if(s)t.owner=s.owner;if(t.owner0===undefined)t.owner0=t.owner}
 try{const snapshot=JSON.parse(localStorage.getItem(townSaveKey)||'null');if(WORLD.load(snapshot))savedStreet=snapshot.street}catch(e){}for(const t of WORLD.all('thing'))if(t.held)hideThing(t);restoreThings()}
function saveWorld(){if(resetting||!WORLD.dirty)return;try{localStorage.setItem(townSaveKey,JSON.stringify({...WORLD.save(),street:street?.save()}))}catch(e){}}
const where=()=>{WORLD.now=S.doy*1440+S.min;for(const n of NPC){const p=ent(n);if(p){p.at[0]=n.x;p.at[1]=n.y;p.at[2]=n.z}}YOU.at=[ME.x,ME.y,ME.z]};
// can this person see it: awake and about, not deep in prayer, no house in the way
const clearLine=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),k=Math.min(40,Math.ceil(L/2));for(let i=1;i<k;i++){const t=i/k,x=mix(a[0],b[0],t),z=mix(a[2],b[2],t),y=mix(a[1]+1.6,b[1]+1.6,t);if(gH(x,z)>y+.3)return false;for(const h of COL.get(Math.floor(x/10)+','+Math.floor(z/10))||[]){if(h.r||h.off||y<h.y0||y>h.y1&&y>gH(x,z)+7)continue;const dx=x-h.x,dz=z-h.z;if(Math.abs(h.c*dx-h.s*dz)<h.hx&&Math.abs(h.s*dx+h.c*dz)<h.hz)return false}}return true};
WORLD.sense=(p,e,d,see,loud)=>{const n=BYID[p.id];if(!n||!n.out)return null;const in1=inMosque(n.x,n.z,n.y),in2=inMosque(e.at[0],e.at[2],e.at[1]);if(in1!=in2)return d<loud*.4?'heard':null;return d<=see*(1-.5*nightF)&&clearLine(p.at,e.at)?'saw':d<=loud?'heard':null};
const doAct=(verb,o)=>{where();return WORLD.act(verb,{who:'you',at:[ME.x,ME.y,ME.z],...o})};
/* attention: who or what a person is looking at just now */
const lookAt=(n,x,y,z,s)=>{n.lk={x,y,z,s}};
function attend(n,dt,t,P,pd){const eye=n.y+(n.sit?1.22:1.60)*n.sc;let tx,ty,tz,has=0;
 // A wary witness glances over from farther away, even before introductions.
 if(!n.lk&&!n.chat&&!n.task&&n.mode!='cong'&&pd<7&&(n.watchAt??0)<=t&&WORLD.waryOf(ent(n),YOU)){
  n.watchAt=t+4;
  if(Math.abs(P.y-n.y)<2&&clearLine([n.x,n.y,n.z],[P.x,P.y,P.z]))lookAt(n,P.x,P.y+1.5,P.z,1.8);
 }
 if(n.lk&&(n.lk.s-=dt)>0){tx=n.lk.x;ty=n.lk.y;tz=n.lk.z;has=1}else{n.lk=null;const m=n.chat&&BYID[n.chat.w];if(m){tx=m.x;ty=m.y+1.55*m.sc;tz=m.z;has=1}else if(n.talk>0||pd<3.4&&n.mode!='cong'&&(n.sd*7+t*.11)%1<.62){tx=cam.position.x;ty=cam.position.y;tz=cam.position.z;has=1}}
 let hy=0,hp=0,gx=0,gy=0;if(has){const dy=angD(n.yaw,Math.atan2(tx-n.x,tz-n.z)),dl=Math.hypot(tx-n.x,tz-n.z),pt=Math.atan2(ty-eye,dl);if(Math.abs(dy)<2.2){hy=clamp(dy,-1.15,1.15)*.82;hp=-clamp(pt,-.75,.65)*.75;gx=clamp((dy-(n.hy||0))*.9,-.42,.42);gy=clamp((pt+(n.hp||0))*.9,-.30,.30)}}else{gx=.10*Math.sin(t*.9+n.sd*40)*(Math.sin(t*.31+n.sd*70)>0?1:.2)}
 const k=Math.min(1,dt*(n.lk?7:4.5));n.hy=(n.hy||0)+(hy-(n.hy||0))*k;n.hp=(n.hp||0)+(hp-(n.hp||0))*k;const g=Math.min(1,dt*14);n.gx=(n.gx||0)+(gx-(n.gx||0))*g;n.gy=(n.gy||0)+(gy-(n.gy||0))*g}
// eyelids, jaw, mouth corners, brows for one drawn person
function faceOf(n,b,w,t){const c=3.1+2.4*n.sd,f=((t+n.sd*50)%c),bl=f<.16?1-Math.abs(f-.08)/.08:0;let j=n.jaw||0,sm=n.smile||0,br=n.brow||0;const speaking=n.talk>1.2||n.chat&&n.chat.me==(Math.floor(t/2.3+n.chat.ph)&1);if(speaking)j=Math.max(j,.52*Math.max(0,.35+.65*Math.sin(t*13+n.sd*30)*Math.sin(t*7.7+n.sd*11)));if(n.talk>0)sm=Math.max(sm,.45);
 const F=b.face;BTX[w]=F[0];BTX[w+1]=F[1];BTX[w+2]=F[2];BTX[w+3]=F[3];BTX[w+4]=bl*(n.pose==13?0:1);BTX[w+5]=n.gx||0;BTX[w+6]=n.gy||0;BTX[w+7]=j;BTX[w+8]=br+(n.lk?.25:0);BTX[w+9]=sm}
/* errands: a body leaves what it was doing, walks somewhere through the streets, does something, and goes back */
function sendTo(n,x,z,o={}){if(n.task||!n.out||n.sit||n.mode=='cong'||n.mode=='dive'||n.play!==undefined||n.goal&&n.goal.k=='mosque')return false;const L=Math.hypot(x-n.x,z-n.z);n.chat=null;
 let path=L<14&&(Math.abs(n.x)<19)==(Math.abs(x)<19)?[]:walkWay(herePlace(n),place('to',x,z,{ed:Math.abs(x)<19&&Math.abs(z)<2.1?1:0}),n.off).slice(1,-1);if(n.here){n.goal=n.here;n.here=null}n.trip=null;n.mode='walk';
 path.push([x,z]);n.task={path,yaw:o.yaw??0,run:o.run||0,until:o.until||60,pose:o.pose??0,then:o.then,follow:o.follow,k:o.k||'go'};n.pose0=undefined;n.talk=0;return true}
function stepTask(n,dt,t,P){const T=n.task;if(T.chase){stepChase(n,dt,t);return}let at=1;if(T.path.length){at=0;const q=T.path[0],gx=q[0]-n.x,gz=q[1]-n.z,d=Math.hypot(gx,gz),last=T.path.length==1;if(d<(last?.12:1.1)||last&&(T.tm=(T.tm||0)+dt)>9&&d<1.5)T.path.shift();else{let sp=Math.min(T.run?3.1:n.sp*1.25,last?d*2.2+.25:9);const pdx=P.x-n.x,pdz=P.z-n.z,pd=Math.hypot(pdx,pdz);let ax=gx/d,az=gz/d;if(pd<1.1&&!last){const s=(pdx*az-pdz*ax)>0?-1:1;ax+=az*s*1.4;az-=ax*s*1.4}
   n.yaw+=angD(n.yaw,Math.atan2(ax,az))*Math.min(1,dt*7);const l=Math.hypot(ax,az)||1;n.x+=ax/l*sp*dt;n.z+=az/l*sp*dt;const f=floorAt(n.x,n.z,n.y+1);n.y+=(f-n.y)*Math.min(1,dt*12);n.am+=(1-n.am)*Math.min(1,dt*6);n.ph+=dt*sp*4.6/n.sc;n.pose=0;n.run=T.run?1:0}}
 if(at){n.am+=(0-n.am)*Math.min(1,dt*7);n.yaw+=angD(n.yaw,T.yaw)*Math.min(1,dt*5);if(!T.set){T.set=1;n.pose=T.pose}T.until-=dt;if(T.until<=0||T.end){n.task=null;n.pose=0;const f=T.then;f&&f(n);if(!n.task)resume(n)}}}
/* two people who meet may stop and talk; whatever is on one's mind passes to the other */
let chatT=0;function stepChats(dt,t,P){if((chatT-=dt)>0)return;chatT=.6;where();const L=NPC.filter(n=>n.out&&(n.trip&&!(n.goal&&n.goal.k=='mosque')||n.here&&!n.sit&&(n.here.k=='walk'||n.here.k=='step'||n.here.k=='market'))&&!n.task&&!(n.talk>0)&&Math.hypot(n.x-P.x,n.z-P.z)<70);
 for(const n of L){if(n.chat){n.chat.s-=.6;if(n.chat.s<=0||!BYID[n.chat.w].out){const m=BYID[n.chat.w];n.chat=null;n.pose=0;n.chatN=t+50+n.sd*60;if(m&&m.chat&&m.chat.w==n.id){m.chat=null;m.pose=0;m.chatN=t+50+m.sd*60}}continue}if(U.uRain.value>.2||(n.chatN||0)>t)continue;
  for(const m of L){if(m==n||m.chat||(m.chatN||0)>t)continue;const d=Math.hypot(m.x-n.x,m.z-n.z);if(d>2.3||d<.55||Math.abs(m.y-n.y)>1)continue;const a=ent(n),b=ent(m);if(a.job=='putn'||b.job=='putn'||(a.chatty+b.chatty)*.5+WORLD.bond(a,b)<.42+.4*h2(n.i,m.i+(t/60|0)))continue;const s=5+6*a.chatty;n.chat={w:m.id,s,me:0,ph:0};m.chat={w:n.id,s,me:1,ph:0};WORLD.gossip(a,b);WORLD.gossip(b,a);WORLD.bond(a,b,.05);WORLD.bond(b,a,.05);n.yaw0=n.yaw;break}}}
const joy=(n,p,s,o={})=>{n.joy={p,s};n.smile=o.smile??.9;n.jaw=o.jaw??0;n.brow=o.brow??.4};
/* goods: each piece on a counter is a thing with a price, and knows which triangles are its own */
let SHOPNOW=null;
function sell(type,x,y,z,size,f){if(!SHOPNOW)return f();const q=wp(x,y,z),a={};for(const k in B.d)a[k]=B.d[k].i.length;const sv=SHOPNOW;SHOPNOW=null;f();SHOPNOW=sv;const g=[];for(const k in B.d){const n=B.d[k].i.length;if(n>(a[k]||0))g.push([k,a[k]||0,n])}const t=makeThing(WORLD,sv.id+'/'+type+'/'+(sv.n[type]=(sv.n[type]||0)+1),type,[q.x,q.y,q.z],size,null);t.shop=sv.id;Object.defineProperty(t,'geo',{value:g,enumerable:false})}
function showThing(t){for(const g of t.geo||[]){const m=B.mesh&&B.mesh[g[0]];if(!m||!g[3])continue;m.geometry.index.array.set(g[3],g[1]);m.geometry.index.needsUpdate=true;g[3]=null}}
function hideThing(t){for(const g of t.geo||[]){const[k,a,b]=g,m=B.mesh&&B.mesh[k];if(!m||g[3])continue;const I=m.geometry.index;g[3]=I.array.slice(a,b);I.array.fill(I.array[a],a,b);I.needsUpdate=true}}
let THINGS=null;
function thingAhead(){if(!THINGS)THINGS=WORLD.all('thing').filter(t=>t.shop);const o=cam.position,f=FWD;let b=null,bd=.985;for(const t of THINGS){if(t.held||!WORLD.get(t.shop).open)continue;const dx=t.at[0]-o.x,dy=t.at[1]+.05-o.y,dz=t.at[2]-o.z,d=Math.hypot(dx,dy,dz);if(d>2.7)continue;const c=(dx*f.x+dy*f.y+dz*f.z)/d-(d*.004);if(c>bd){bd=c;b=t}}return b}
function buyThing(t){const P=PRICE[t.type],s=WORLD.get(t.owner);if(WORLD.bond(s,YOU)<-.35){say(full(s),'Tebi ne prodajem.','I don’t sell to you.');return}if(YOU.purse<t.price){say(full(s),`Fali ti ${t.price-YOU.purse} dinara.`,`You’re ${t.price-YOU.purse} dinars short.`);return}where();if(WORLD.buy(YOU,t,[ME.x,ME.y,ME.z])){hideThing(t);const n=BYID[s.id];if(n){n.talk=4;if(n.pose0===undefined)n.pose0=n.pose}say(full(s),'Sa srećom ti bilo!',`May it bring you luck. ${P[1]}, ${t.price} dinars. You have ${YOU.purse} left.`);coin();saveWorld()}}
