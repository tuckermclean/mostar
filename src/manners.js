/* The town side of customs: what you have on, where you left the rest, who can see you, and what they do about it.
   customs.js decides what each person feels. This file gives the feeling a body and a voice, and lets it be remembered, passed on and mended. */
const customs=makeCustoms(WORLD,ledger),MAN={t:0,voice:0,later:[],q:[],doing:{}},EPIS={};
/* 1. How you stand there */
const bits=()=>YOU.sv.off||(YOU.sv.off={});
const youWear=()=>ledger.worn(YOU).filter(i=>!YOU.sv.off?.[i.slot]).map(i=>i.k).concat(YOU.sv.cover?[YOU.sv.cover.k]:[]);
const youLook=()=>customs.look(youWear(),Object.keys(MAN.doing).filter(k=>MAN.doing[k]>simT));
const onFoot=()=>youLook().wearing.has('footwear');
let sore=0,soreT=-1;const soreFeet=()=>{if(simT>soreT||simT<soreT-2){soreT=simT+.5;const f=ledger.item(YOU,'feet');sore=started&&!inMosque(ME.x,ME.z,ME.y)&&!inRoom(ME.x,ME.z,ME.y)&&(!onFoot()||f&&f.wear>=1.15)?1:0}return sore};
// the kinds of place customs speak of
function placeTags(x,z,y){if(inMosque(x,z,y))return['mosque'];if(inRoom(x,z,y))return['home'];{const[l,m]=mqL(x,z);if(Math.abs(l)<6.4&&m>=5.4&&m<10.8&&y>15)return['porch']}if(Math.abs(x)<19.2&&Math.abs(z)<2.3&&y>deckY(x)-.6)return['bridge'];if(y<4.5&&(PL.swim.some(p=>Math.hypot(p.x-x,p.z-z)<16)||y<2.6))return['shore'];return['street']}
const ahead=()=>placeTags(ME.x,ME.z,ME.y)[0]=='porch'?['mosque']:null;
const dayTags=()=>{if(!ramazan(S.doy))return[];const q=prayers(S.doy);return S.min>=q[0].ez&&S.min<q.find(e=>e.k=='aksam').ez?['fasting']:[]};
// how someone in the street stands, by the same rules: shoes off to pray, trunks at the river
function npcLook(n){const at=n.here&&n.here.k=='mosque'||inMosque(n.x,n.z,n.y);if(n.trunks)return customs.look(['gace']);return customs.look(ledger.worn(ent(n)).filter(i=>!(at&&i.K.slot=='feet')).map(i=>i.k))}
/* 2. Taking off and putting on. What you take off stays where you left it */
const over=slot=>{const K=ledger.item(YOU,slot)?.K;if(!K)return null;if(YOU.sv.cover)return'cover';return K.layer=='under'?ledger.worn(YOU).find(i=>i.slot!=slot&&i.K.layer!='under'&&!YOU.sv.off?.[i.slot]&&K.covers.every(c=>i.K.covers.includes(c)))?.slot||null:null};
const thing=slot=>ledger.item(YOU,slot)?.K.en.replace(/^an? /,'')||'';
function takeOff(slot){if(over(slot)&&over(slot)!='cover')return;const i=ledger.item(YOU,slot);if(!i||YOU.sv.off?.[slot])return;const n=Object.keys(bits()).length;bits()[slot]=[ME.x+Math.sin(ME.yaw)*.55+(n-1)*.16,floorAt(ME.x,ME.z,ME.y+1),ME.z+Math.cos(ME.yaw)*.55+(n%2)*.2];WORLD.dirty=1;dropLook();burst(500,.8,.05,.12,'lowpass');saveWorld()}
const fromMe=slot=>{const p=YOU.sv.off?.[slot];return p?Math.hypot(p[0]-ME.x,p[2]-ME.z)+Math.abs(p[1]-ME.y):0};
function putOn(slot){if(!YOU.sv.off?.[slot]||fromMe(slot)>3.2)return;delete YOU.sv.off[slot];WORLD.dirty=1;dropLook();burst(420,.8,.05,.12,'lowpass');saveWorld()}
function coverUp(){if(customs.breaches(youLook(),['street']).length&&!YOU.sv.cover)YOU.sv.cover={k:'cebe',from:null,t:WORLD.now};WORLD.dirty=1}
const DROP={g:null,sig:''};
function dropLook(){const O=YOU.sv.off||{},sig=JSON.stringify(O);if(sig==DROP.sig)return;DROP.sig=sig;if(DROP.g)scene.remove(DROP.g);const G=DROP.g=new THREE.Group();const hue=[0x6d7a8c,0xb9b2a2,0x3f4650,0xcfc6b2,0x2b1a12];
 Object.keys(O).forEach((slot,i)=>{const K=ledger.item(YOU,slot)?.K,p=O[slot];if(!K)return;const q=new THREE.Group();q.position.set(...p);q.rotation.y=i*1.3;const mat=new THREE.MeshStandardMaterial({color:hue[SLOTS.findIndex(s=>s[0]==slot)]??0x777777,roughness:.92});
  if(K.shape=='pair'){for(const s of[-1,1]){const m=new THREE.Mesh(shoeGeo(),new THREE.MeshStandardMaterial({color:0x2a1810,roughness:.45}));m.position.set(s*.07,0,s*.02);m.rotation.y=s*.12;q.add(m)}}
  else{const g=new THREE.IcosahedronGeometry(1,4),P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),f=1+.22*Math.sin(x*7+i)*Math.cos(z*6)+.12*Math.sin(y*13+x*9);P.setXYZ(k,x*f*.19,Math.max(0,y*f*.055+.035),z*f*.14)}g.computeVertexNormals();q.add(new THREE.Mesh(g,mat))}
  q.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});G.add(q)});scene.add(G)}
let SHOEG=null;function shoeGeo(){if(SHOEG)return SHOEG;const sv=B.d,m0=B.m.clone();B.d={};B.m.identity();loft('paint',[[-.135,.036,.055],[-.10,.040,.082],[-.03,.036,.074],[.04,.044,.052],[.10,.046,.044],[.145,.026,.026]].map(([z,w,h])=>[[-w,0,z],[w,0,z],[w,h*.55,z],[w*.55,h,z],[-w*.55,h,z],[-w,h*.55,z]].reverse()),[1,1,1]);SHOEG=rawGeo(Object.values(B.d)[0]);B.d=sv;B.m.copy(m0);return SHOEG}
// as many pairs by the mosque door as there are people inside
let DOORSHOES=null;function mannersReady(){const g=shoeGeo(),n=150,m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.5}),n*2),o=new THREE.Object3D(),c=new THREE.Color();for(let i=0;i<n;i++){const b=MQSHOES[i%MQSHOES.length],k=i/MQSHOES.length|0,yaw=b[1],dx=k*.0,out=k*.62;for(const s of[0,1]){const e=(s-.5)*.12,x=b[0].x+Math.cos(b[1])*(e+dx)+Math.sin(MQ.yaw)*out,z=b[0].z-Math.sin(b[1])*(e+dx)+Math.cos(MQ.yaw)*out;o.position.set(x,b[0].y,z);o.rotation.set(0,yaw+(s-.5)*.16,0);o.updateMatrix();m.setMatrixAt(i*2+s,o.matrix);m.setColorAt(i*2+s,c.setRGB(b[2][0]*1.3,b[2][1]*1.3,b[2][2]*1.3))}}
 m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);DOORSHOES=m;dropLook()}
/* 3. Being seen */
const praying=n=>n.mode=='cong'&&SV.ev&&SV.t>0&&SV.t<SV.ev.seq.dur;
// people talk one after another, whoever is nearest first; what nobody gets to say in time stays unsaid
const speak=(n,L,s=2.7,first=0)=>{if(L)MAN.q.push({n,L,s,first,till:simT+(first?20:13)})};
function speakUp(){MAN.q=MAN.q.filter(q=>q.till>simT&&q.n.out);if(!MAN.q.length||simT<MAN.voice)return;const w=q=>(q.first?-50:0)+Math.hypot(q.n.x-ME.x,q.n.z-ME.z);const q=MAN.q.sort((a,b)=>w(a)-w(b))[0];if(w(q)>20)return;MAN.q=MAN.q.filter(o=>o.n!=q.n);MAN.voice=simT+q.s;q.n.talk=Math.max(q.n.talk||0,q.n.sit||q.n.task?1.5:2.2);say(full(ent(q.n)),...q.L)}
const words=(id,f,n)=>{const L=CUSTOMS[id].say?.[f]||FEELINGS[f];return L&&L[(n.i+(MAN.n=(MAN.n||0)+1))%L.length]};
function awayFrom(n,far){const dx=n.x-ME.x,dz=n.z-ME.z,d=Math.hypot(dx,dz)||1;lookAt(n,n.x+dx/d*6,n.y+1.1,n.z+dz/d*6,5+3*n.sd);n.smile=-.6;n.brow=.8;if(far&&n.home?.a?.step&&!n.sit&&n.job?.k!='shop')sendTo(n,n.home.a.step.x,n.home.a.step.z,{run:1,until:2.5,yaw:n.home.yaw+PI,k:'away'})}
function take(n,id,e,ep){const p=ent(n),N=CUSTOMS[id],d=Math.hypot(n.x-ME.x,n.z-ME.z),R=customs.witness(p,YOU,id,e,{cold:ep.cold}),f=R.feel;ep.n[f]=(ep.n[f]||0)+1;
 if(praying(n)){MAN.later.push({n,id,f});return} // nobody turns round in the middle of a prayer
 if(N.law&&p.job=='mil'){if(!LAW.wanted){LAW.wanted={t0:WORLD.now,seen:0,ids:[],why:id};n.task=null;pursue(n,null,1)}return}
 if(n.task||n.mode=='dive')return;const cong=n.mode=='cong';
 if(f=='shielded'){awayFrom(n,1);const w=(p.kin||[]).map(i=>BYID[i]).find(q=>q&&q.out&&!q.task&&Math.hypot(q.x-n.x,q.z-n.z)<14&&ent(q).age>17);if(w)awayFrom(w,1);return}
 if(f=='shrugs'||f=='stares'){lookAt(n,ME.x,ME.y+1.3,ME.z,2+2*n.sd);return}
 if(f=='horror'){awayFrom(n,R.s>.55&&!cong);if(d<14)speak(n,words(id,f,n));return}
 lookAt(n,ME.x,ME.y+1.5,ME.z,6);
 if(f=='mirth'){joy(n,n.pose,4.5,{smile:1,jaw:.45,brow:.5});if(d<17)speak(n,words(id,f,n));return}
 if(f=='anger'){mood(n,4,{p:n.sit||cong?undefined:23,jaw:.5});if(d<17)speak(n,words(id,f,n));
  if(N.law&&!ep.told&&p.age>17&&p.job!='mil'&&!n.sit&&!cong){const o=officers()[0];if(o&&sendTo(n,o.x+1.2,o.z+.4,{run:1,until:3,pose:23,k:'report',then:()=>wantFor(id)}))ep.told=1}
  else if(!n.sit&&!cong&&R.s>.4&&(ep.close=ep.close||0)<2&&d<16){ep.close++;const a=Math.atan2(n.x-ME.x,n.z-ME.z);sendTo(n,ME.x+Math.sin(a)*1.5,ME.z+Math.cos(a)*1.5,{until:5,pose:23,yaw:a+PI,k:'scold'})}return}
 // sorry for you: they come over, and the kindest bring something
 if(d<15&&!n.sit&&!cong&&!(ep.help&&BYID[ep.help].task)){const a=Math.atan2(n.x-ME.x,n.z-ME.z);if(sendTo(n,ME.x+Math.sin(a)*1.15,ME.z+Math.cos(a)*1.15,{until:9,yaw:a+PI,k:'help'})){ep.help=n.id;n.helps=id;return}}
 if(d<9)speak(n,words(id,f,n))}
function wantFor(id){if(LAW.wanted||!CUSTOMS[id].law)return;LAW.wanted={t0:WORLD.now,seen:0,ids:[],why:id};cap('Someone has told the militia about you.',5)}
function lendCoat(n,id){const p=ent(n);speak(n,words(id,'pity',n),4,1);if(CUSTOMS[id].exposed>.5&&CUSTOMS[id].g>.5&&!YOU.sv.cover&&p.kind_>.45){YOU.sv.cover={k:'kaput',from:p.id,t:WORLD.now};WORLD.bond(YOU,p,.2);WORLD.dirty=1;cap(`${full(p)} has put a coat round you. It’s ${p.fem?'hers':'his'}. Bring it back.`,7);n.task.until=2.5;saveWorld()}}
function stepManners(dt,t){
 if((MAN.sh=(MAN.sh||0)-dt)<0){MAN.sh=1.5;if(DOORSHOES)DOORSHOES.count=2*Math.min(150,NPC.filter(n=>n.here&&n.here.k=='mosque').length)}
 if(!started)return;speakUp();for(const id in EPIS){const h=EPIS[id].help&&BYID[EPIS[id].help];if(h?.helps&&h.task?.k=='help'&&!h.task.path.length){const q=h.helps;h.helps=null;h.task.yaw=Math.atan2(ME.x-h.x,ME.z-h.z);if(Math.hypot(h.x-ME.x,h.z-ME.z)<4)lendCoat(h,q)}}
 if(MAN.later.length&&!(SV.ev&&SV.t>0&&SV.t<SV.ev.seq.dur)){const L=MAN.later.filter(q=>q.f!='shrugs'&&q.f!='shielded'&&Math.hypot(q.n.x-ME.x,q.n.z-ME.z)<9).sort((a,b)=>(ent(b.n).job==CUSTOMS[b.id].sorry)-(ent(a.n).job==CUSTOMS[a.id].sorry)||Math.hypot(a.n.x-ME.x,a.n.z-ME.z)-Math.hypot(b.n.x-ME.x,b.n.z-ME.z))[0];if(L&&simT>MAN.voice){lookAt(L.n,ME.x,ME.y+1.5,ME.z,5);speak(L.n,words(L.id,L.f,L.n),5,1)}if(L||!NPC.some(n=>n.mode=='cong'))MAN.later=[]}
 if((MAN.t-=dt)>0||ME.dead||ME.car||JP.st)return;MAN.t=.45;
 if(ME.bike)MAN.doing.riding=simT+.6;if(!ME.bike&&Math.hypot(ME.vx,ME.vz)>4.2)MAN.doing.running=simT+.6;
 const at=placeTags(ME.x,ME.z,ME.y),when=dayTags(),B_=ME.swim?[]:customs.breaches(youLook(),at,when);
 for(const id in EPIS)if(!B_.includes(id)&&simT-EPIS[id].t>12)delete EPIS[id];
 for(const id of B_){const N=CUSTOMS[id],see=7+N.g*27;let ep=EPIS[id];where();
  if(!ep){const month=Math.cos((S.doy-15)/365*2*PI),cold=clamp(.3+.5*month+(nightF>.5?.25:0)+(U.uRain.value>.15?.35:0));
   const e=WORLD.act('broke a custom',{who:YOU.id,at:[ME.x,ME.y,ME.z],see,loud:0,big:N.g,data:{custom:id,where:at[0]=='street'?nearStreet(ME.x,ME.z).s[0]:at[0]=='bridge'?'the bridge':at[0]=='mosque'||at[0]=='porch'?'the mosque':'the river'}});ep=EPIS[id]={e,seen:new Set(),n:{},cold,t:simT};for(const w of e.wit)if((ent(BYID[w])?.mem||[]).find(m=>m.e==e.id)?.how=='saw'){ep.seen.add(w);take(BYID[w],id,e,ep)}saveWorld()}
  ep.t=simT;const now={at:[ME.x,ME.y,ME.z]};
  for(const n of NPC){if(!n.out||ep.seen.has(n.id))continue;const p=ent(n),d=Math.hypot(n.x-ME.x,n.z-ME.z);if(d>see||WORLD.sense(p,now,d,see,0)!='saw')continue;ep.seen.add(n.id);ep.e.wit.push(n.id);take(n,id,ep.e,ep)}}}
WORLD.on.ate=(WORLD.on.ate||[]).concat(e=>{if(e.who==YOU.id)MAN.doing.eating=simT+8});
/* 4. It gets about, and it comes up again */
{const g=WORLD.gossip;WORLD.gossip=(a,b)=>{const m=g(a,b);if(m&&m.verb=='broke a custom'){const e=WORLD.event(m.e),w=e&&WORLD.get(e.who);if(w&&b.id!=w.id&&CUSTOMS[e.data.custom])customs.hears(b,w,e.data.custom,e)}return m}}
function mannersTalk(n,who){const p=ent(n);if(praying(n)||p.age<14)return false;const r=customs.recalls(p,YOU);if(!r)return false;const h=p.sv.felt.you[r.id],N=CUSTOMS[r.id];h.said=1;WORLD.dirty=1;
 const own=(p.mem||[]).some(m=>m.verb=='broke a custom'&&m.how=='saw'&&WORLD.event(m.e)?.data.custom==r.id);
 if(r.f=='anger'||r.f=='horror')mood(n,3);else if(r.f=='mirth')joy(n,n.pose,3);
 if(own&&N.later?.[r.f])say(who,...N.later[r.f]);else if(own)say(who,...(words(r.id,r.f,n)));
 else say(who,`Kažu da su te vidjeli ${N.told[0]}. Je li istina?`,`They say you were seen ${N.told[1]}. Is it true?`);return true}
function mannersOptions(n){const p=ent(n),A=[];if(p.age<14)return A;const g=customs.grudge(p,YOU),c=YOU.sv.cover;
 if(c&&c.from==p.id)A.push(['Give the coat back',()=>{YOU.sv.cover=null;WORLD.bond(p,YOU,.16);p.touched=1;n.talk=5;say(full(p),'Nije trebalo žuriti. Hvala.','There was no hurry. Thank you.');saveWorld()}]);
 if(g)A.push(['Say sorry',()=>{where();const r=customs.apologise(p,YOU);n.talk=5;if(!r)return;if(r.ok){n.smile=.3;say(full(p),p.job=='imam'?'Ko prizna, pola mu je oprošteno. Dođi opet, čista srca.':'Dobro. Neka ti je prosto.',p.job=='imam'?'Owning up is half of it. Come again, with a clean heart.':'All right. It’s forgiven.');
   // the one whose place it is puts in a word with the others
   if(p.job==CUSTOMS[r.id].sorry){for(const q of WORLD.all('person')){const h=q.sv?.felt?.you?.[r.id];if(h&&q!=p&&!(h.sorry>=h.t)&&(q.kind_??.5)>.3){h.sorry=WORLD.now;WORLD.bond(q,YOU,.16*h.s);q.touched=1}}cap('The imam will tell the others you came.',5)}}
  else{mood(n,2);say(full(p),'Riječi su lake.','Words are easy.')}saveWorld()}]);return A}
/* 5. What you can do about it yourself */
function mannersActs(){const A=[];if(ME.bike||ME.car||ME.swim)return A;const at=placeTags(ME.x,ME.z,ME.y),L=youLook(),k=customs.before(L,at)||ahead()&&customs.before(L,['mosque']);
 if(k){const i=ledger.worn(YOU).find(i=>kinds.is(i.k,k)&&!YOU.sv.off?.[i.slot]);if(i)A.push([`Take off your ${i.K.shape=='pair'?'shoes':thing(i.slot)}`,()=>takeOff(i.slot)])}
 else if(!ahead()&&at[0]!='mosque'||ahead()){const near=Object.keys(YOU.sv.off||{}).filter(s=>fromMe(s)<2.2);if(near.length&&at[0]!='mosque'&&!(ahead()&&simT<(MAN.just||0)))A.push([near.length>1?'Get dressed':'Put on your '+(ledger.item(YOU,near[0])?.K.shape=='pair'?'shoes':thing(near[0])),()=>near.forEach(putOn)])}
 if(at[0]=='home'&&!YOU.sv.cover&&customs.breaches(L,['street']).length)A.push(['Take the coat from the hook',()=>{YOU.sv.cover={k:'kaput',from:null,t:WORLD.now};WORLD.dirty=1;saveWorld()}]);return A}
function wearNote(){const O=YOU.sv.off||{},c=YOU.sv.cover,F=customs.fame(YOU),W=ledger.worn(YOU);
 return (F?`<p class="ln"><em>Around here you’re known for ${esc(F.en)}.</em></p>`:'')+`<details id="wearBox"${MAN.open?' open':''}><summary>What you have on</summary><p class="ln">${[...W.filter(i=>!O[i.slot]).map(i=>esc(i.K.en)+(i.wear>=1?' (worn through)':i.wear>.6&&i.K.slot=='feet'?' (wearing thin)':'')),...(c?[kinds.get(c.k).en+(c.from?', '+esc(full(WORLD.get(c.from)))+'’s':'')]:[])].join(', ')||'<em>Nothing at all.</em>'}</p><div class="chips">${c?'<button data-wear="cover">Take off the '+thingK(c.k)+'</button>':W.slice().reverse().map(i=>O[i.slot]?(fromMe(i.slot)<3.2?`<button data-wear="+${i.slot}">Put on ${esc(i.K.en)}</button>`:`<button disabled>${esc(i.K.en)}, ${Math.round(fromMe(i.slot))} m away</button>`):over(i.slot)?'':`<button data-wear="-${i.slot}">Take off ${esc(i.K.en)}</button>`).join('')}</div></details>`}
const thingK=k=>kinds.get(k).en.replace(/^an? /,'');
function bindWear(){const b=$('wearBox');if(!b)return;b.ontoggle=()=>{MAN.open=b.open};for(const q of b.querySelectorAll('[data-wear]'))q.onclick=()=>{const v=q.dataset.wear;if(v=='cover'){if(YOU.sv.cover.from)cap('It isn’t yours to leave about. Take it back to '+full(WORLD.get(YOU.sv.cover.from))+'.',5);else YOU.sv.cover=null;WORLD.dirty=1}else v[0]=='-'?takeOff(v.slice(1)):putOn(v.slice(1));MAN.open=true;clockUI()}}
