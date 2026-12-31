/* ───────── 10. Walking, sound, interface, main loop ───────── */
const ME={x:-33,y:17,z:2.4,car:null,bike:null,cold:0,wet:0,trap:0,dead:0,vx:0,vy:0,vz:0,yaw:PI/2,pitch:.02,air:0,swim:0,bob:0,eye:1.66};
let started=false,simT=0;const inp={x:0,y:0,run:false,k:{}};
function blocked(x,z,y,r=.34){const L=COL.get(Math.floor(x/10)+','+Math.floor(z/10));if(!L)return null;for(const o of L){if(o.off||y+1.6<o.y0||y+.45>o.y1)continue;const dx=x-o.x,dz=z-o.z;if(o.r){const d=Math.hypot(dx,dz);if(d<o.r+r)return[dx/(d||1)*(o.r+r-d),dz/(d||1)*(o.r+r-d)]}else{const l=o.c*dx-o.s*dz,m=o.s*dx+o.c*dz,px=o.hx+r-Math.abs(l),pz=o.hz+r-Math.abs(m);if(px>0&&pz>0){const a=px<pz?Math.sign(l)*px:0,b=px<pz?0:Math.sign(m)*pz;return[o.c*a+o.s*b,-o.s*a+o.c*b]}}}return null}
const onBridge=()=>Math.abs(ME.x)<19.2&&Math.abs(ME.z)<2.3&&ME.y>deckY(ME.x)-.6;
function jump(){if(ME.bike){bell();return}if(ME.car||ME.dead)return;if(JP.st){press();return}if(onBridge()&&Math.abs(ME.z)>.9&&Math.abs(ME.x)<10&&!ME.air){climbOut();return}if(ME.swim){ME.vy=3.2;return}if(ME.air)return;ME.vy=5.1;ME.air=1;if(onBridge()&&Math.abs(ME.z)>.75&&Math.abs(ME.x)<13){const s=Math.sign(ME.z);ME.vy=5.7;ME.vz=s*3.0;ME.vx*=.4;ME.dive=s;$('hint').innerHTML=$('hint')._w=''}}
function walk(dt){
 const k=inp.k,ix=clamp(inp.x+(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),-1,1),iy=clamp(inp.y+(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),-1,1),m=Math.min(1,Math.hypot(ix,iy)),run=inp.run||k.ShiftLeft||k.ShiftRight;
 const grip=ME.trap?.22:1-.62*ME.cold,weak=YOU.sv.food<.1||soreFeet()&&!ME.bike,sp=(ME.swim?1.9*grip:run&&!weak?5.6:weak?1.9:2.5)*m,a=Math.atan2(ix,iy),fx=Math.sin(ME.yaw-a),fz=-Math.cos(ME.yaw-a)*-1;const tx=m?Math.sin(ME.yaw-a)*sp:0,tz=m?Math.cos(ME.yaw-a)*sp:0,ac=ME.air?1.2:ME.swim?3:11;
 if(!ME.dive){ME.vx+=(tx-ME.vx)*Math.min(1,dt*ac);ME.vz+=(tz-ME.vz)*Math.min(1,dt*ac)}
 const br=onBridge();
 const go=(nx,nz)=>{const f=floorAt(nx,nz,ME.y),d=Math.hypot(nx-ME.x,nz-ME.z);if(!ME.air&&f-ME.y>Math.max(ME.y<2.5?.22:.10,d*(ME.y<2.5?3.5:1.5))&&!(ME.swim&&f<.6))return false;if(ME.air&&f>ME.y+.5)return false;ME.x=nx;ME.z=nz;return true};
 const nx=clamp(ME.x+ME.vx*dt,-186,146),nz=clamp(ME.z+(ME.vz+(ME.swim?current():0))*dt,-176,156);if(!go(nx,nz)&&!go(nx,ME.z)&&!go(ME.x,nz)){ME.vx*=.5;ME.vz*=.5}
 if(br&&!ME.dive&&Math.abs(ME.x)<19)ME.z=clamp(ME.z,-1.5,1.5);
 if(Math.abs(ME.x+92)<1.6&&Math.abs(ME.z-50)<7.6&&ME.y>deckK(ME.z)-.6)ME.x=clamp(ME.x,-93.02,-90.98);
 for(let i=0;i<3;i++){const h=blocked(ME.x,ME.z,ME.y);if(!h)break;ME.x+=h[0];ME.z+=h[1]}
 const f=floorAt(ME.x,ME.z,ME.y);
 if(ME.swim){if(f>-.95&&!(ME.trap>4)){ME.swim=0;ME.y=f;ME.trap=0}else{ME.y+=((-1.42-(ME.trap>5?(ME.trap-5)*.5:0)+.05*Math.sin(simT*2))-ME.y)*Math.min(1,dt*1.6)+Math.max(0,ME.vy)*dt;ME.vy*=1-Math.min(1,dt*3)}}
 else if(ME.air||ME.y>f+.35){ME.air=1;ME.vy-=9.81*dt;ME.y+=ME.vy*dt;if(ME.y<=f&&f>-1){ME.y=f;if(ME.vy<-3)step(1);ME.vy=0;ME.air=0;ME.dive=0}else if(f<=-1&&ME.y<-1.2){const big=ME.vy<-9;splashes.push({x:ME.x,z:ME.z,t:0,k:big?1:.45});sndSplash(big?1:.5);if(big&&ME.z<-.5&&Math.abs(ME.x-rc(ME.z))<14){ME.trap=.01;}coldShock(big);ME.swim=1;ME.air=0;ME.dive=0;ME.vy=0;ME.vx*=.2;ME.vz*=.2;ME.y=big?-4.2:-2.2;if(big&&!ME.trap)say('You','Skočio si sa Starog mosta!','You jumped off the Stari Most. Swim for the pebble shore, quickly.')}}
 else{ME.y+=(f-ME.y)*Math.min(1,dt*16);if(f<-1.0){ME.swim=1;ME.vy=0;coldShock(0)}}
 const v=Math.hypot(ME.vx,ME.vz);if(!ME.air&&!ME.swim&&v>.4){const o=ME.bob;ME.bob+=v*dt*1.75/(run?1.45:1);if(Math.floor(o/PI)!=Math.floor(ME.bob/PI))step(run?.8:.5)}
}
/* The Neretva: cold all year, about 8° in November and 12° in August. Downstream of the bridge you can make the divers' shore;
   off the upstream side the current has you before you surface. */
const waterC=()=>8+4*Math.exp(-Math.pow((S.doy-222)/62,2));
const current=()=>{const e=Math.abs(ME.x-rc(ME.z))/hw(ME.z),v=1.15*Math.max(0,1-e*e)+.12;return ME.trap?2.4:v};
function coldShock(big){if(ME.wet>0)return;ME.wet=1;play1('gasp',.8);ME.cold=Math.max(ME.cold,big?.30:.18);if(!big||ME.trap)cap(`The water is ${waterC().toFixed(0)}°. It takes your breath.`,5)}
function riverStep(dt){const u=finMat.uniforms;if(ME.dead){ME.dead+=dt;u.uBlk.value=Math.min(1,ME.dead/3.2);ME.y-=dt*.5;if(ME.dead>3.4&&!$('end').classList.contains('on'))theEnd();return}
 if(ME.swim){const life=waterC()<10?62:88;ME.cold=Math.min(1.02,ME.cold+dt/life);if(ME.trap){ME.trap+=dt;const c=rc(ME.z);ME.x+=(c-ME.x)*dt*.35;if(ME.trap>1.6&&ME.trap-dt<=1.6)cap('Wrong side. The current has you.',4);if(ME.trap>10.5){ME.dead=.01;ME.how='current'}}else if(ME.cold>.55&&ME.cold-dt/life<=.55)cap('Your arms are getting heavy. Get out of the water.',5);if(ME.cold>=1){ME.dead=.01;ME.how='cold'}}
 else{ME.wet=0;ME.cold=Math.max(0,ME.cold-dt*.045)}
 u.uCold.value+=(Math.min(1,ME.cold*(ME.swim?1:.6)+(ME.swim&&ME.y<-1.8?.35:0)+(ME.trap?.25:0))-u.uCold.value)*Math.min(1,dt*3);u.uBlk.value=ME.trap>6?Math.min(.8,(ME.trap-6)*.18):0}
function theEnd(){const e=$('end');$('endT').textContent=ME.how=='current'?'The Neretva took you.':'The cold took you.';$('endP').textContent=ME.how=='current'?`${dateOf(S.doy)} 1978, ${fmt(S.min)}. ${JP.ev&&JP.ev.wit.length?`${WORLD.get(JP.ev.wit[0]).name} saw it, and ${JP.ev.wit.length-1} others. They`:'On the bridge, people'} took off their caps. The divers go off the other side for a reason.`:`${dateOf(S.doy)} 1978, ${fmt(S.min)}. A few strokes from the shore. The river has never been warm.`;e.classList.add('on');$('again').onclick=()=>{e.classList.remove('on');Object.assign(ME,{dead:0,trap:0,cold:0,wet:0,swim:0,air:0});finMat.uniforms.uBlk.value=0;goTo('West gate')}}
/* driving */
const nearCar=()=>{let b=null,d=2.9;for(const c of CARS){if(c.hide||c.drive)continue;const q=Math.hypot(c.x-ME.x,c.z-ME.z);if(q<d&&Math.abs(c.y-ME.y)<2){d=q;b=c}}return b};
function enterCar(c){if(!c)return;if(c.t&&!mineNow(c.t))takeThing(c.t,{see:30});ME.car=c;c.was=c.drive;c.drive=0;c.v=0;c.st=0;if(c.box)c.box.off=1;ME.cam=ME.yaw;$('hint').innerHTML=$('hint')._w='';cap('Push the stick to drive. The arrow button gets you out.',4)}
function leaveCar(){const c=ME.car;if(!c||Math.abs(c.v)>2.5)return;c.v=0;c.st=0;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);ME.x=c.x+k*(KIND[c.kind].hw+.7);ME.z=c.z-s*(KIND[c.kind].hw+.7);ME.y=floorAt(ME.x,ME.z);ME.yaw=c.yaw;ME.car=null;if(c.t){c.t.at=[c.x,c.y,c.z];c.t.held=null;c.t.sv={x:c.x,z:c.z,yaw:c.yaw};home_(c.t);WORLD.dirty=1}c.box=solidBox(c.x,c.z,c.yaw,KIND[c.kind].hw+.08,KIND[c.kind].L+.05)}
function drive(dt){const c=ME.car,K=KIND[c.kind],k=inp.k,ix=clamp(inp.x+(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),-1,1),iy=clamp(inp.y+(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),-1,1);const a=iy>0?(c.v<0?9:3.6*(1-c.v/17)):iy<0?(c.v>.2?-9:c.v>-4?-2.6:0):0;c.v+=(a*Math.abs(iy)-c.v*.22)*dt;if(!iy&&Math.abs(c.v)<.3)c.v*=1-Math.min(1,dt*4);c.st+=(-ix*.52/(1+Math.abs(c.v)*.07)-c.st)*Math.min(1,dt*6);
 const yaw=c.yaw+Math.tan(c.st)*c.v/(K.wz[0]-K.wz[1])*dt,nx=c.x+Math.sin(yaw)*c.v*dt,nz=c.z+Math.cos(yaw)*c.v*dt;let hit=0;for(const f of[-.72,0,.72]){const x=nx+Math.sin(yaw)*K.L*f,z=nz+Math.cos(yaw)*K.L*f;if(blocked(x,z,gH(x,z),K.hw*.92))hit=1;const g=gH(x,z);if(Math.abs(g-gH(c.x+Math.sin(c.yaw)*K.L*f,c.z+Math.cos(c.yaw)*K.L*f))>.12+Math.abs(c.v)*dt*.75||g<3)hit=1;if(Math.abs(x)<25&&Math.abs(z)<4){hit=1;if(!drive.t||simT-drive.t>6){drive.t=simT;say('Militia officer','Stani! Autom se ne može preko Starog mosta.','Stop! No cars over the Old Bridge.')}}for(const o of CARS)if(o!=c&&!o.hide&&Math.hypot(o.x-x,o.z-z)<K.hw+.9)hit=1}
 if(hit||Math.abs(nx+20)>164||Math.abs(nz+10)>164){if(Math.abs(c.v)>1.5)burst(220,.8,.5,.18,'lowpass');c.v*=-.25}else{c.x=nx;c.z=nz;c.yaw=yaw}
 for(const n of NPC)if(n.out&&!n.sit&&n.mode!='cong'){const dx=n.x-c.x,dz=n.z-c.z,d=Math.hypot(dx,dz);if(d<K.L+.7){n.x+=dx/d*(K.L+.7-d);n.z+=dz/d*(K.L+.7-d);if(Math.abs(c.v)>2){c.v*=.8;if((n.bmp||0)<simT){n.bmp=simT+6;where();WORLD.act('bumped',{who:'you',to:n.id,at:[ME.x,ME.y,ME.z],see:14,loud:8,big:.3});WORLD.bond(ent(n),YOU,-.2);mood(n,2.5,{p:23,jaw:.5});say(full(ent(n)),'Čovječe, polako!','Slow down, for heaven’s sake!')}}}}
 ME.x=c.x;ME.z=c.z;ME.y=c.y||gH(c.x,c.z);ME.yaw+=angD(ME.yaw,c.yaw)*Math.min(1,dt*(Math.abs(c.v)>.8?2.2:.0));const D=K.L*2+2.6,cx=c.x-Math.sin(ME.yaw)*D*Math.cos(ME.pitch*.6),cz=c.z-Math.cos(ME.yaw)*D*Math.cos(ME.pitch*.6),cy=Math.max(gH(cx,cz)+.5,(c.y||0)+2.3-ME.pitch*3.5);let f=1;for(let i=1;i<=6;i++){const t=i/6;if(blocked(mix(c.x,cx,t),mix(c.z,cz,t),c.y,.25)){f=Math.max(.35,(i-1)/6);break}}cam.position.set(mix(c.x,cx,f),mix((c.y||0)+1.5,cy,f),mix(c.z,cz,f));cam.up.set(0,1,0);cam.lookAt(c.x,(c.y||0)+1.15,c.z)}
/* sound: water, wind, tools and engines are made here; voices are files in snd/ */
let AC,master,sN={};
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=S.snd?.7:0;master.connect(AC.destination);const len=AC.sampleRate*3,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;sN.buf=b;
 const loop=(type,f,q,g)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=AC.createGain();gn.gain.value=g;s.connect(fl).connect(gn).connect(master);s.start(0,Math.random()*2);return{g:gn.gain,f:fl.frequency}};
 sN.river=loop('lowpass',520,.4,0);sN.riverH=loop('bandpass',1500,.5,0);sN.rain=loop('highpass',2600,.3,0);sN.rainL=loop('bandpass',900,.4,0);sN.wind=loop('bandpass',320,1.4,0);sN.cic=loop('bandpass',5200,14,0);const lfo=AC.createOscillator(),lg=AC.createGain();lfo.type='square';lfo.frequency.value=13;lg.gain.value=0;lfo.connect(lg).connect(sN.cic.g);lfo.start();sN.lg=lg.gain;const o1=AC.createOscillator(),o2=AC.createOscillator(),eg=AC.createGain(),ef=AC.createBiquadFilter(),ep=AC.createPanner();o1.type='sawtooth';o2.type='square';ef.type='lowpass';ef.frequency.value=320;eg.gain.value=0;ep.refDistance=5;o1.connect(ef);o2.connect(ef);ef.connect(eg).connect(ep).connect(master);o1.start();o2.start();sN.eng={o1,o2,g:eg.gain,f:ef.frequency,p:ep};voices()}catch(e){AC=null}}
const VOX={},USERV={};const VF=['ooh','cheer','nono','murmur','ezan','sabah','tekbir','tekbiri','tekbiri_in','zikr','i_tekbir','i_semi','i_selam','gasp'];
async function voices(){for(const n of VF){try{const r=await fetch(`snd/${n}.mp3`);VOX[n]=await AC.decodeAudioData(await r.arrayBuffer())}catch(e){}}
 for(const n of['ezan','sabah','tekbiri']){try{const b=await idb('get',n);if(b){USERV[n]=await AC.decodeAudioData(b.slice(0));const l=$('u_'+n);if(l)l.textContent='your recording'}}catch(e){}}}
// a listener's own recordings stay in their browser
const idb=(op,k,v)=>new Promise((res,rej)=>{const o=indexedDB.open('mostar',1);o.onupgradeneeded=()=>o.result.createObjectStore('a');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const s=o.result.transaction('a',op=='get'?'readonly':'readwrite').objectStore('a'),q=op=='get'?s.get(k):op=='del'?s.delete(k):s.put(v,k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}});
const LIVE=[];
function play1(n,g=1){const b=VOX[n];if(!AC||!b)return;const s=AC.createBufferSource(),q=AC.createGain();s.buffer=b;q.gain.value=g;s.connect(q).connect(master);s.start()}
// one voice at one place: falls off with distance as 1/r, loses its top end in the air, arrives at the speed of sound
function at3(n,p,o={}){const b=USERV[n]||VOX[n];if(!AC||!b)return null;const s=AC.createBufferSource(),g=AC.createGain(),lp=AC.createBiquadFilter(),pn=AC.createPanner();s.buffer=b;s.playbackRate.value=o.rate||1;lp.type='lowpass';lp.frequency.value=9000;pn.panningModel=o.hr?'HRTF':'equalpower';pn.distanceModel='inverse';pn.refDistance=o.ref||26;pn.rolloffFactor=1;pn.maxDistance=2000;pn.positionX?(pn.positionX.value=p.x,pn.positionY.value=p.y,pn.positionZ.value=p.z):pn.setPosition(p.x,p.y,p.z);g.gain.value=o.g||1;s.connect(g).connect(lp).connect(pn).connect(master);
 if(o.echo){const d=AC.createDelay(3),eg=AC.createGain(),el=AC.createBiquadFilter();d.delayTime.value=o.echo;eg.gain.value=.16;el.type='lowpass';el.frequency.value=1500;pn.connect(d).connect(el).connect(eg).connect(master)}
 const dist=Math.hypot(p.x-cam.position.x,p.y-cam.position.y,p.z-cam.position.z);s.start(AC.currentTime+(o.wait||0)+dist/343);const L={s,g,lp,pn,p,out:!!o.out,k:n,g0:o.g||1,end:0};s.onended=()=>L.end=1;LIVE.push(L);return L}
const hornsUp=()=>MINARETS.map((p,i)=>({p,i,d:p.distanceTo(cam.position)})).sort((a,b)=>a.d-b.d);
function callAll(n,quick){hornsUp().forEach(({p,i,d},r)=>{if(quick&&r>2||coarse&&r>4)return;at3(n,p,{hr:r<2,g:1.25,rate:USERV[n]?1:1-.035+.07*h2(i,5),wait:quick?r*.25:(i?1.2+h2(i,9)*8:0),out:1,echo:r<3?1.1+.5*h2(i,3):0})})}
const hush=k=>LIVE.forEach(l=>{if(!k||l.k==k)try{l.g.gain.setTargetAtTime(0,AC.currentTime,.25);l.s.stop(AC.currentTime+1)}catch(e){}});
function ears(){if(!AC)return;const l=AC.listener,f=new V3(0,0,-1).applyQuaternion(cam.quaternion),c=cam.position,n=AC.currentTime;if(l.positionX){l.positionX.setTargetAtTime(c.x,n,.03);l.positionY.setTargetAtTime(c.y,n,.03);l.positionZ.setTargetAtTime(c.z,n,.03);l.forwardX.setTargetAtTime(f.x,n,.03);l.forwardY.setTargetAtTime(f.y,n,.03);l.forwardZ.setTargetAtTime(f.z,n,.03)}else{l.setPosition(c.x,c.y,c.z);l.setOrientation(f.x,f.y,f.z,0,1,0)}
 const ins=indF,uw=c.y<-.05;for(const q of LIVE){const d=q.p.distanceTo(c);q.lp.frequency.setTargetAtTime(uw?260:q.out?(ins>.5?900:Math.max(1300,9000-d*16)):(ins>.5?9000:750),n,.15);q.g.gain.setTargetAtTime(q.g0*(q.out?(ins>.5?.35:1):(ins>.5?1:.30)),n,.2)}for(let i=LIVE.length-1;i>=0;i--)if(LIVE[i].end)LIVE.splice(i,1)}
function svcCue(c){const near=Math.hypot(ME.x-MQ.x,ME.z-MQ.z)<26;if(near&&c.cap)cap(c.cap,Math.min(9,5.5));if(c.snd&&near&&S.rate<.5){const[x,z]=mqW(0,-4.6);at3(c.snd,new V3(x,18.6,z),{ref:7,g:c.snd=='zikr'?.8:1})}}
function horn(c){if(!AC)return;const n=AC.currentTime,d=1/(1+Math.hypot(c.x-ME.x,c.z-ME.z)*.12);for(const f of[392,494]){const o=AC.createOscillator(),q=AC.createGain();o.type='square';o.frequency.value=f;q.gain.setValueAtTime(.05*d,n);q.gain.setValueAtTime(0,n+.28);o.connect(q).connect(master);o.start(n);o.stop(n+.3)}}
/* the calls: whole at normal speed, a single tekbir when time is running fast */
let lastMin=null,tekT=0;
function calls(dt){const L=prayers(S.doy);if(lastMin!==null&&S.min>lastMin&&S.min-lastMin<40)for(const e of L)if(e.ez&&lastMin<e.ez&&S.min>=e.ez){const slow=S.rate<=.06;hush('ezan');hush('sabah');callAll(slow?(e.k=='sabah'?'sabah':'ezan'):'tekbir',!slow);if(ramazan(S.doy)&&e.k=='aksam'){burst(90,.6,1.4,2.4,'lowpass');cap('The iftar cannon. Akšam.',6)}else cap(slow?`Ezan, ${e.name.toLowerCase()} · ${fmt(e.ez)}`:`${e.name} · ${fmt(e.ez)}`,slow?7:3)}
 lastMin=S.min;const b=L.find(e=>e.k=='bajram');if(b&&!indF){const on=S.min>b.pr-32&&S.min<b.pr-1||S.min>evEnd(b)&&S.min<evEnd(b)+10;tekT-=dt;if(on&&tekT<0&&S.rate<.5){tekT=26;callAll('tekbiri')}}}
const burst=(f,q,g,t,type='bandpass',at=0)=>{if(!AC)return;const n=AC.currentTime+at,s=AC.createBufferSource();s.buffer=sN.buf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,n);fl.Q.value=q;const gn=AC.createGain();gn.gain.setValueAtTime(g,n);gn.gain.exponentialRampToValueAtTime(.0004,n+t);s.connect(fl).connect(gn).connect(master);s.start(n,Math.random()*2,t+.05);return fl};
const step=k=>{const y=ME.y;burst(ME.y<3?700:1500+Math.random()*700,1.2,.10*k,.07);burst(210,1,.16*k,.06,'lowpass');if(wet>.4)burst(3600,.8,.05*k,.13)};
const sndSplash=k=>{burst(500,.5,.9*k,1.5,'lowpass');burst(2600,.4,.35*k,1.0)};
function thunder(d){setTimeout(()=>{burst(110,.6,1.3,3.6,'lowpass');burst(75,.5,1.2,2.9,'lowpass',.35);burst(900,.4,.10,.5)},d*1000)}
function ping(v){if(!AC)return;const n=AC.currentTime;for(const[f,g,t]of[[2150,.09,.35],[3420,.06,.22],[5230,.03,.12]]){const o=AC.createOscillator(),q=AC.createGain();o.frequency.value=f*(.97+Math.random()*.06);q.gain.setValueAtTime(g*v,n);q.gain.exponentialRampToValueAtTime(.0003,n+t);o.connect(q).connect(master);o.start(n);o.stop(n+t+.02)}burst(3000,1,.06*v,.03)}
let beat=0;
function sound(){if(!AC)return;const n=AC.currentTime,set=(p,v)=>p.setTargetAtTime(v,n,.3),dr=Math.max(0,Math.abs(ME.x-rc(ME.z))-hw(ME.z)),rv=1/(1+dr*.09+Math.max(0,ME.y)*.035),ds=Math.min(...STREAM.map(q=>Math.hypot(q[0]-ME.x,q[1]-ME.z))),r=U.uRain.value,under=ME.y+1.6<0;
 const hu=1-.82*JP.hush;if(JP.st=='fall'){sN.wind.g.setTargetAtTime(.05+1.25*JP.rush*JP.rush,n,.05);sN.wind.f.setTargetAtTime(300+900*JP.rush,n,.05);return}if(under){for(const k of['riverH','rain','rainL','wind','cic'])sN[k].g.setTargetAtTime(0,n,.05);sN.river.g.setTargetAtTime(.7,n,.05);sN.river.f.setTargetAtTime(190,n,.05);sN.mur&&sN.mur.g.setTargetAtTime(0,n,.05);return}sN.river.f.setTargetAtTime(520,n,.2);
 if(VOX.murmur&&!sN.mur){const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createPanner();s.buffer=VOX.murmur;s.loop=true;g.gain.value=0;p.refDistance=5;s.connect(g).connect(p).connect(master);s.start();sN.mur={g:g.gain,p}}if(sN.mur){let x=0,z=0,c=0;for(const q of NPC)if(q.out&&q.mode!='cong'){const d=Math.hypot(q.x-ME.x,q.z-ME.z);if(d<18){x+=q.x;z+=q.z;c++}}sN.mur.g.setTargetAtTime(c>2?.42*clamp((c-2)/10)*(JP.st=='ledge'?hu*.6:1)*(indF>.5?.1:1):0,n,.5);if(c&&sN.mur.p.positionX){sN.mur.p.positionX.setTargetAtTime(x/c,n,.4);sN.mur.p.positionY.setTargetAtTime(ME.y+1.5,n,.4);sN.mur.p.positionZ.setTargetAtTime(z/c,n,.4)}}
 set(sN.river.g,.42*rv*hu);set(sN.riverH.g,(.05*rv+.12/(1+ds*.12))*hu);set(sN.rain.g,under?0:.11*r);set(sN.rainL.g,.10*r);set(sN.wind.g,.03+.30*wx[5]*wx[5]);sN.wind.f.setTargetAtTime(260+160*Math.sin(simT*.4)+140*wx[5],n,.6);
 const warm=sst(130,190,S.doy)*(1-sst(240,262,S.doy))*(1-r),c=warm*(nightF<.5?.085*sst(.15,.5,sol.dir.y)*sunVis:.05);set(sN.cic.g,c);set(sN.lg,c*.7);
 {const E=sN.eng,c=stepCars.near;if(E&&c&&!indF){const v=Math.abs(c.v),f=(c.kind==1?26:34)+((v*7.5)%46)*.9+(c==ME.car?6:0);E.o1.frequency.setTargetAtTime(f,n,.08);E.o2.frequency.setTargetAtTime(f*.5,n,.08);E.f.setTargetAtTime(220+v*38,n,.1);E.g.setTargetAtTime(c==ME.car?.22:.20,n,.2);E.p.positionX&&(E.p.positionX.setTargetAtTime(c.x,n,.05),E.p.positionY.setTargetAtTime(c.y+.5,n,.05),E.p.positionZ.setTargetAtTime(c.z,n,.05))}else if(E)E.g.setTargetAtTime(0,n,.2)}if(indF>.5){set(sN.river.g,.02);set(sN.riverH.g,0);set(sN.rain.g,.02*r);set(sN.wind.g,.01);set(sN.cic.g,0);return}
 let best=99;for(const q of NPC)if(q.role=='smith'&&q.out&&q.pose==3){const d=Math.hypot(q.x-ME.x,q.z-ME.z);if(d<best)best=d,beat=q}if(best<34){const b=Math.floor((simT*9+beat.sd)/(2*PI)-.25);if(b!=sN.b&&Math.sin(simT*.6+beat.sd*9)>-.35)ping(1.3/(1+best*.28));sN.b=b}}
/* talk */
let sayT=0;const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
let capT=0;function cap(t,s=5){$('cap').textContent=t;capT=s}
const NAME={imam:'Imam',cong:'Townsperson',smith:'Coppersmith',cook:'Ćevapi cook',diver:'Diver',jumper:'Diver on the parapet',officer:'Militia officer',tourist:'Visitor',cafe:'Café guest',watch:'Onlooker',kid:'Boy',bather:'Bather',towns:'Townsperson'};
function say(who,a,b){$('say').innerHTML=`<div><b>${esc(who)}</b> ${esc(a)}${b?`<i>${esc(b)}</i>`:''}</div>`;sayT=6.5}
function closest(){let b=null,bd=3.1;const fx=Math.sin(ME.yaw),fz=Math.cos(ME.yaw);for(const n of NPC){if(!n.out)continue;const dx=n.x-ME.x,dz=n.z-ME.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(n.y-ME.y)<2.2&&(dx*fx+dz*fz)/d>.45){bd=d;b=n}}return b}
// what you can do with the person you are talking to
function options(n){const p=ent(n),A=mannersOptions(n),j=YOU.sv.job,at=n.here||{};if(j&&j.to==p.id)A.push([j.k=='carry'?'Hand over the parcel':'Pass on the message',()=>handOver(n)]);
 const stall=counters.find(c=>c.n===n&&c.open&&foodDistance(c)<=4.5);
 if(stall)A.push(['Buy food',()=>orderAt(stall)]);
 if(HOMEA.a&&p.id==landlady().id&&YOU.sv.rent-S.doy<4)A.push([`Pay the rent, ${RENT} din`,payRent]);
 const w=wheelsOf(p);if(w&&w.owner==p.id&&!w.held&&!w.taken&&!mineNow(w)){A.push(['Borrow the bicycle',()=>askBorrow(n)]);if(YOU.purse>=w.price)A.push([`Buy it, ${w.price} din`,()=>askBuy(n)])}
 if(!j&&p.job!='putn'&&p.age>15&&offerWork(n))A.push(['Any work?',()=>askWork(n)]);if(n.mode!=='cong'&&!n.task?.chase)A.push(['Have you eaten?',()=>mealTalk(n)]);
 if(A.length<=3)return A;
 const more=(rest)=>{LAW.opt={n,t:simT+10,A:rest.length<=3?rest:[...rest.slice(0,2),['More…',()=>more(rest.slice(2))]]}};
 return [...A.slice(0,2),['More…',()=>more(A.slice(2))]]}
const speakTo=n=>{n.talk=9;LAW.opt={n,A:options(n),t:simT+9}};
function talk(){const n=closest();if(!n||n.task&&n.task.chase)return;where();speakTo(n);YOU.known=(YOU.sv.known||[]).filter(i=>i!=n.id);YOU.known.unshift(n.id);YOU.sv.known=YOU.known.slice(0,24);const p=ent(n),r=Math.random(),bj=bajramOf(S.doy),kid=SMALL[n.type],local=p.job!='putn';p.touched=1;WORLD.dirty=1;const who=`${full(p)}, ${LORE.job[p.job][0]}`,met=p.met++;
 const wary=WORLD.waryOf(p,YOU);
 WORLD.greet(p,YOU);
 if(wary){
  mood(n,2);
  say(who,...(!met?['Ne znam kako se zoveš, ali lice ti dobro pamtim.','I don’t know your name, but I remember that face.']
   :['Opet ti? Ništa mi ne diraj.','You again? Keep your hands off my things.']));
  return;
 }
 if(mannersTalk(n,who)||countAsk(n,who))return;
 const shared=p.sv?.shared;
 if(shared&&!shared.repaid&&!shared.thanked&&WORLD.now>shared.at+10){
  shared.thanked=true;
  say(who,'Hvala još jednom za užinu.','Thanks again for the '+dishes[shared.key].en.toLowerCase()+'.');
  return;
 }
 // first, whatever they know about you that they have not yet brought up; then news of others now and then
 if(indF<.5){const m=WORLD.recall(p,m=>m.who=='you'&&!m.said&&m.verb!='climbed',.10)||r<.35&&WORLD.recall(p,m=>m.who!='you'&&m.who!=p.id&&!m.said,.15);if(m){const L=tellMemory(WORLD,p,m);m.said=1;if(L){say(who,...L);return}}}
 const lost=['bicikl','auto'].map(k=>WORLD.get(p.wheels||'')).find(t=>t&&t.taken&&!t.taken.known&&t.taken.miss);if(lost){say(who,lost.type=='auto'?'Nestao mi je auto. Je li ga iko vidio?':'Nestao mi je bicikl. Je li ga iko vidio?',lost.type=='auto'?'My car’s gone. Has anyone seen it?':'My bicycle’s gone. Has anyone seen it?');return}
 const rl=n.here&&n.here.k=='cafe'?'cafe':n.here&&n.here.k=='walk'&&Math.abs(n.x)<14&&Math.abs(n.z)<2?'watch':n.here&&n.here.k=='swim'&&n.role=='towns'?'bather':n.here&&n.here.k!='work'&&(n.role=='smith'||n.role=='cook')?'towns':n.role;let L=LINES[rl]||LINES.towns,own=0;if(n.mode=='cong'||n.role=='imam')L=indF>.5?LINES_IN:bj?(bj[0]=='K'?LINES_B:LINES_RB):LINES.towns;if(bj&&local&&n.role!='officer'&&indF<.5&&!met)L=kid?LINES_BK:bj[0]=='K'?LINES_B:LINES_RB;else if(local&&p.story.length&&indF<.5&&(met%2==1||r<.55)&&(p.told||0)<p.story.length){L=[p.story[p.told=(p.told||0)]];p.told++;own=1}else if(ramazan(S.doy)&&(rl=='cafe'||r<.25)&&local&&nightF<.4)L=LINES_R;else if(U.uRain.value>.2&&r<.6&&local)L=LINES.rain;else if(nightF>.6&&r<.6&&local)L=LINES.night;else if(rl=='towns'&&S.doy>176&&S.doy<250&&r<.14)L=LINES.cup;
 n.li=((n.li??(n.i%L.length))+1)%L.length;say(who,...L[own?0:n.li])}
/* interface */
const fmt=m=>{m=Math.round((m+1440)%1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dateOf=d=>new Date(Date.UTC(1978,0,d)).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'});
const chips=(id,items,get,set)=>{const el=$(id);el.innerHTML='';items.forEach(([v,label])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{set(v);sync()};b._v=v;el.appendChild(b)});el._g=get};
const GO={'West gate':[-33,2.4,PI/2],'On the bridge':[-4,.4,PI/2],'Coppersmiths':[38,-22,PI*.98],'Mosque door':[11.4,-134.2,2.4],'Mosque garden':[5.4,-117,-.10],'Divers’ shore':[-18.2,17.5,PI*.80],'Kriva Ćuprija':[-92,40.2,.02],'High street':[92.5,-6,PI],'Hill church':[127,20,-1.9]};
function setQ(v){qName=v;Q=QUAL[v];sun.shadow.mapSize.set(Q.sh,Q.sh);for(const l of[sun,sunN]){l.shadow.mapSize.set(Q.sh,Q.sh);if(l.shadow.map){l.shadow.map.dispose();l.shadow.map=null}}U.uShOn.value=0;U.tShadow.value=blackTex;dyn=1;load=0;PACE.wait=2;fr=0;sizeAll()}
function goTo(k){const g=GO[k];ME.x=g[0];ME.z=g[1];ME.yaw=g[2];ME.pitch=.03;ME.y=floorAt(ME.x,ME.z);ME.vx=ME.vy=ME.vz=0;ME.air=ME.swim=ME.dive=0;ME.car=null;if(ME.bike)getOff(1);ME.x=g[0];ME.z=g[1];ME.yaw=g[2];ME.y=floorAt(ME.x,ME.z);ME.trap=0;ME.cold=0}
function sync(){for(const id of['cSpeed','cWeather','cFilm','cQual','cSnd'])for(const b of $(id).children)b.setAttribute('aria-pressed',b._v===$(id)._g());$('oTime').textContent=fmt(S.min);$('oDate').textContent=dateOf(S.doy);if(document.activeElement!=$('iTime'))$('iTime').value=S.min|0;$('iDate').value=S.doy;
 if(sol)$('oSun').textContent=`Sunrise ${fmt(sol.rise)}, sunset ${fmt(sol.set)}. Sun now ${Math.abs(Math.round(sol.alt*180/PI))}° ${sol.alt>0?'above':'below'} the horizon, bearing ${Math.round(sol.az*180/PI)}°. Moon ${Math.round(lun.lit*100)}% lit.`}
const SPD=[[1/60,'Real time'],[1,'1 min a second'],[6,'6 min a second'],[30,'Time-lapse'],[0,'Stop']];
const setSpeed=v=>{S.speed=v};
function jumpTo(doy,min,sp=1/60){hush();S.doy=doy;S.min=min;S.speed=S.rate=sp;envT=0;lastMin=min;tekT=2;sky(0,simT,true);sync()}
const nextEz=()=>{for(let d=0;d<3;d++){const q=(S.doy-1+d)%365+1;for(const e of prayers(q))if(e.ez&&(d||e.ez>S.min+.2))return[q,e]}},nextDay=f=>{for(let d=0;d<370;d++){const q=(S.doy-1+d)%365+1,e=prayers(q).find(f);if(e&&(d||e.pr-20>S.min))return[q,e]}};
const plain=t=>(PRICE[t.type]||['','','thing'])[2];
function lifeNote(){const y=YOU.sv,L=pocket(),st=stolen(),W=RIDE.filter(b=>b.t.owner=='you'),j=y.job,a=HOMEA.a,f=y.food,sd=WORLD.standing('you'),R=y.rent-S.doy;const by=j&&WORLD.get(j.by),to=j&&WORLD.get(j.to);
 return `<p class="ln">You rent a room at <b>${esc(a.label)}</b> from ${esc(full(landlady()))}. ${y.late?`<em>The rent is late: ${RENT} dinars.</em>`:`Rent, ${RENT} dinars, is due in ${R} day${R==1?'':'s'}.`}</p><p class="ln"><b>${YOU.purse} dinars.</b> ${f>.6?'You’ve eaten well.':f>.3?'You could eat.':f>.1?'<em>You’re hungry.</em>':'<em>You’re faint with hunger.</em>'} ${sd.word}.${YOU.feats.jumps?` Jumps: ${YOU.feats.jumps}.`:''}</p>${j?`<p class="ln">${j.k=='carry'?`Parcel for <b>${esc(full(to))}</b>, ${esc(j.label)}, from ${esc(full(by))}. ${j.pay} dinars on delivery.`:`Tell <b>${esc(full(to))}</b> the food is ready at ${esc(by.home)}.`}</p>`:''}${L.length||W.length?`<p class="ln">Yours: ${esc([...W.map(()=>'a bicycle'),...L.filter(t=>t.owner=='you').map(plain)].join(', ')||'nothing yet')}.${st.length?` <em>Not yours: ${esc(st.map(t=>`${plain(t)} (${full(own(t))})`).join(', '))}.</em>`:''}</p>`:st.length?`<p class="ln"><em>Not yours: ${esc(st.map(t=>`${plain(t)} (${full(own(t))})`).join(', '))}.</em></p>`:''}${LAW.wanted?'<p class="ln"><em>The militia are looking for you.</em></p>':''}`}
function peopleNote(){const K=(YOU.sv.known||[]).map(i=>WORLD.get(i)).filter(Boolean).slice(0,12);if(!K.length)return'<h2>People you’ve met</h2><p class="ln">No one yet. Say good day to somebody.</p>';return'<h2>People you’ve met</h2>'+K.map(p=>{const b=WORLD.bond(p,YOU),kin=p.kin.map(i=>WORLD.get(i)).filter(Boolean),w=p.wheels&&WORLD.get(p.wheels);return`<p class="ln"><b>${esc(full(p))}</b>, ${p.age}, ${LORE.job[p.job][0]}. ${esc(p.home||'')}${kin.length?`, with ${esc(kin.map(q=>q.name).join(', '))}`:''}. Owns ${esc([...p.has,...(w&&w.owner==p.id?[w.type=='auto'?'a car':'a bicycle']:[])].join(', '))}. <i>${b<-.3?'Won’t forgive you soon.':WORLD.waryOf(p,YOU)||b<-.05?'Wary of you.':b<.15?'Knows your face.':b<.45?'Likes you.':'Your friend.'}</i></p>`}).join('')}
function clockUI(){const el=$('cp');const q=prayers(S.doy),bj=bajramOf(S.doy);el.innerHTML=`<h2>${DAYN[weekday(S.doy)]}, ${dateOf(S.doy)} 1978</h2>${bj||ramazan(S.doy)?`<p>${bj||'Ramazan'}</p>`:''}<div class="purse">${lifeNote()}${wearNote()}${foodNote()}</div><div class="chips" id="cp1"></div><ul>${q.map(e=>`<li class="${S.min>e.pr+15?'past':''}"><span>${e.name}</span><b>${fmt(e.ez||e.pr)}</b></li>`).join('')}</ul><div class="chips" id="cp2"></div>`;
 bindWear();
 if($('eatPacked'))$('eatPacked').onclick=()=>{eatPacked();clockUI()};
 SPD.forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.setAttribute('aria-pressed',S.speed==v);b.onclick=()=>{setSpeed(v);clockUI();sync()};$('cp1').appendChild(b)});
 const go=(l,f)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{f();$('cp').classList.remove('on')};$('cp2').appendChild(b)};const nz=nextEz();{const d=document.createElement('div');d.className='ppl';d.innerHTML=peopleNote();$('cp').appendChild(d)}
 go(`Next ezan: ${nz[1].name.toLowerCase()}, ${fmt(nz[1].ez)}`,()=>jumpTo(nz[0],nz[1].ez-.12));go('Next Džuma',()=>{const[d,e]=nextDay(e=>e.k=='dzuma');jumpTo(d,e.ez-.12)});go('Next Bajram',()=>{const[d,e]=nextDay(e=>e.k=='bajram');jumpTo(d,e.pr-13)});go('A Ramazan evening',()=>{const d=ramazan(S.doy)?S.doy%365+1:224,e=prayers(d).find(e=>e.k=='aksam');jumpTo(d,e.ez-1)});go('Summer afternoon',()=>jumpTo(196,16*60+30))}
function restartTown(){
 resetting=true;
 location.reload();
}
function ui(){
 initAtlas();
 const reset=$('resetPrompt');
 $('resetGame').onclick=()=>{
  $('resetError').hidden=true;
  reset.showModal();
 };
 $('cancelReset').onclick=()=>reset.close();
 $('confirmReset').onclick=()=>{
  try{localStorage.removeItem(townSaveKey)}
  catch{
   $('resetError').textContent='Could not erase the save. Check your browser’s storage permissions.';
   $('resetError').hidden=false;
   return;
  }
  restartTown();
 };
 // Stop other tabs from writing the old town back after a reset.
 addEventListener('storage',e=>{
  if(e.key===townSaveKey&&e.newValue===null&&e.storageArea===localStorage)restartTown();
 });
 $('clock').onclick=()=>{const o=$('cp').classList.toggle('on');if(o)clockUI();panel(0)};
 for(const n of['ezan','sabah','tekbiri'])$('f_'+n).onchange=async e=>{const f=e.target.files[0];if(!f)return;audio();try{const b=await f.arrayBuffer();USERV[n]=await AC.decodeAudioData(b.slice(0));$('u_'+n).textContent=f.name.slice(0,26);idb('put',n,b).catch(()=>{})}catch(_){$('u_'+n).textContent='could not read that file'}};
 chips('cSpeed',SPD,()=>S.speed,setSpeed);
 chips('cWeather',Object.keys(WX).map(k=>[k,k]),()=>S.weather,v=>S.weather=v);chips('cFilm',Object.keys(FILM).map(k=>[k,k]),()=>S.film,v=>S.film=v);
 chips('cGo',Object.keys(GO).map(k=>[k,k]),()=>0,v=>{goTo(v);panel(0)});chips('cQual',Object.keys(QUAL).map(k=>[k,k]),()=>qName,setQ);chips('cSnd',[[1,'On'],[0,'Off']],()=>S.snd,v=>{S.snd=v;if(master)master.gain.value=v?.7:0});
 $('iTime').oninput=e=>{S.min=+e.target.value;envT=0;sync()};$('iDate').oninput=e=>{S.doy=+e.target.value;envT=0;sync()};
 $('menuB').onclick=()=>panel(!$('panel').classList.contains('on'));$('close').onclick=()=>panel(0);
 $('aRun').onclick=()=>{inp.run=!inp.run;$('aRun').setAttribute('aria-pressed',inp.run)};$('aJump').onclick=()=>ME.car?leaveCar():jump();$('aTalk').onclick=()=>closest()?talk():doActN(0);$('aPhoto').onclick=()=>document.body.classList.add('photo');
 addEventListener('keydown',e=>{if(reset.open||$('foodMenu').open||$('atlas').open||e.target.tagName=='INPUT'||!started)return;if(e.code=='KeyO'&&!e.repeat){$('openAtlas').click();return}inp.k[e.code]=1;if(e.code=='Space'){ME.car?0:jump();e.preventDefault()}if(e.repeat)return;if(JP.st){if(e.code=='KeyF')leap('noge');if(e.code=='KeyS'||e.code=='Backspace')stepBack();return}if(e.code=='KeyE'||e.code=='Digit1')doActN(0);if(e.code=='KeyF'||e.code=='Digit2')doActN(1);if(e.code=='KeyG'||e.code=='Digit3')doActN(2);if(e.code=='KeyT')$('clock').click();if(e.code=='KeyP')document.body.classList.toggle('photo');if(e.code=='KeyM')panel(!$('panel').classList.contains('on'));if(e.code=='Escape'){panel(0);$('cp').classList.remove('on')}});
 addEventListener('keyup',e=>{inp.k[e.code]=0});addEventListener('blur',()=>{inp.k={}});
 // touch: left half steers, the rest looks; mouse: drag, or click for pointer lock
 const v=$('view'),st=$('stick'),kn=$('knob');let sid=null,lid=null,sx,sy,lx,ly,mv=0;
 v.addEventListener('pointerdown',e=>{if(!started)return;if(JP.st=='fall')press();if(document.body.classList.contains('photo')&&e.pointerType=='touch'&&e.clientY<innerHeight*.5){document.body.classList.remove('photo')}panel(0);$('cp').classList.remove('on');try{v.setPointerCapture(e.pointerId)}catch(_){}
  if(e.pointerType=='touch'&&e.clientX<innerWidth*.45&&e.clientY>innerHeight*.35&&sid===null){sid=e.pointerId;sx=e.clientX;sy=e.clientY;st.style.left=sx-62+'px';st.style.bottom=innerHeight-sy-62+'px'}else if(lid===null){lid=e.pointerId;lx=e.clientX;ly=e.clientY;mv=0}});
 const look=(dx,dy,k)=>{ME.yaw-=dx*k;ME.pitch=clamp(ME.pitch-dy*k,-1.45,1.45)};
 v.addEventListener('pointermove',e=>{if(document.pointerLockElement==v){look(e.movementX,e.movementY,.0022);return}if(e.pointerId===sid){let dx=(e.clientX-sx)/48,dy=(e.clientY-sy)/48;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}inp.x=dx;inp.y=-dy;kn.style.transform=`translate(${dx*37}px,${dy*37}px)`}else if(e.pointerId===lid){const dx=e.clientX-lx,dy=e.clientY-ly;mv+=Math.abs(dx)+Math.abs(dy);look(dx,dy,e.pointerType=='touch'?.0056:.0040);lx=e.clientX;ly=e.clientY}});
 const end=e=>{if(e.pointerId===sid){sid=null;inp.x=inp.y=0;kn.style.transform='';st.style.left=st.style.bottom=''}if(e.pointerId===lid){lid=null;if(mv<5&&e.pointerType=='mouse'&&e.type=='pointerup'){try{const q=v.requestPointerLock();q&&q.catch&&q.catch(()=>{})}catch(_){}}}};v.addEventListener('pointerup',end);v.addEventListener('pointercancel',end);
 addEventListener('resize',sizeAll);sync()}
function panel(on){$('panel').classList.toggle('on',!!on);if(on&&document.pointerLockElement)document.exitPointerLock();if(on)sync()}
let mapBg;function makeMap(){const c=document.createElement('canvas');c.width=c.height=1440;const g=c.getContext('2d'),k=4;g.setTransform(k,0,0,k,-GX0*k,-GZ0*k);g.fillStyle='#ddd0b0';g.fillRect(GX0,GZ0,GS,GS);g.fillStyle='#2b7f72';g.beginPath();for(let z=-190;z<=170;z+=3)g.lineTo(rc(z)-hw(z),z);for(let z=170;z>=-190;z-=3)g.lineTo(rc(z)+hw(z),z);g.fill();g.strokeStyle='#2b7f72';g.lineWidth=3;g.beginPath();STREAM.forEach(p=>g.lineTo(p[0],p[1]));g.stroke();g.strokeStyle='#fbf5e6';g.lineCap=g.lineJoin='round';for(const s of ST){g.lineWidth=s[2];g.beginPath();s[3].forEach(p=>g.lineTo(p[0],p[1]));g.stroke()}g.lineWidth=4;g.beginPath();g.moveTo(-19,0);g.lineTo(19,0);g.moveTo(-92,42);g.lineTo(-92,58);g.stroke();for(const h of HOUSES){g.save();g.translate(h.x,h.z);g.rotate(-Math.atan2(h.s,h.c));g.fillStyle='#a98f68';g.fillRect(-h.hx,-h.hz,h.hx*2,h.hz*2);g.restore()}g.fillStyle='#c9371f';for(const[x,z,r]of[[20,-122,6],[21.4,10.2,5.5],[-21.6,-7.6,4.6],[-53,61.5,4],[112,-62,2.5],[138,10,7]]){g.beginPath();g.arc(x,z,r,0,7);g.fill()}mapBg=c}
const PLACES=[[0,0,17,'Stari Most'],[-22,-7,9,'Halebija tower'],[22,9,9,'Tara tower'],[20,-122,5.6,'Inside the mosque'],[18,-126,24,'Koski Mehmed-pašina'],[-92,50,11,'Kriva Ćuprija'],[-19,18,12,'Divers’ shore'],[-53,61,10,'Tabačica mosque'],[138,10,18,'Hill church'],[112,-62,9,'Clock tower'],[38,-44,8,'Bazaar square']];
const addrHere=()=>{let b=null,bd=5;for(const a of ADDR){const x=a.door.x-ME.x,z=a.door.z-ME.z,d=Math.hypot(x,z)+(x*Math.sin(ME.yaw)+z*Math.cos(ME.yaw)<0?2.5:0);if(d<bd){bd=d;b=a}}return b&&b.label};
const jobAt=()=>{const j=YOU.sv.job;if(!j)return null;const n=BYID[j.to];if(!n)return null;return j.k=='carry'&&!(n.out&&Math.hypot(n.x-ME.x,n.z-ME.z)<25)?[n.home.a.door.x,n.home.a.door.z]:n.out?[n.x,n.z]:[n.home.a.door.x,n.home.a.door.z]};
function mapDots(c){const dot=(x,z,col,r)=>{let dx=(x-ME.x)*4,dz=(z-ME.z)*4;const d=Math.hypot(dx,dz),R=(104)/.52;if(d>R){dx*=R/d;dz*=R/d}c.beginPath();c.arc(dx,dz,r,0,7);c.fillStyle=col;c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.stroke()};for(const f of counters)if(f.open&&foodDistance(f)<=55)dot(f.x,f.z,'#d36118',10);if(HOMEA.a)dot(HOMEA.a.door.x,HOMEA.a.door.z,'#2b5fa8',13);const j=jobAt();if(j)dot(j[0],j[1],'#e0a21b',17)}
function hud(){const pl=PLACES.find(q=>Math.hypot(ME.x-q[0],ME.z-q[1])<q[2]);const s=nearStreet(ME.x,ME.z);$('place').textContent=inRoom(ME.x,ME.z,ME.y)?'Your room':ME.swim?`In the Neretva, ${waterC().toFixed(0)}°`:pl?pl[3]:s.d<14?addrHere()||s.s[0]:'Mostar';{const z=S.rate==0?'paused':S.rate!=S.speed?'normal speed inside':S.speed>.06?'fast':'';$('clockT').textContent=`${fmt(S.min)}, ${dateOf(S.doy)}${z?' · '+z:''}`}
 const c=$('map').getContext('2d');c.save();c.clearRect(0,0,224,224);c.beginPath();c.arc(112,112,112,0,7);c.clip();c.fillStyle='#ddd0b0';c.fillRect(0,0,224,224);c.translate(112,112);c.rotate(ME.yaw-PI);c.scale(.52,.52);c.drawImage(mapBg,-(ME.x-GX0)*4,-(ME.z-GZ0)*4);mapDots(c);c.restore();c.fillStyle='#c9371f';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(112,96);c.lineTo(123,124);c.lineTo(112,117);c.lineTo(101,124);c.closePath();c.stroke();c.fill();{const a=ME.yaw-PI;c.fillStyle='#1c2421';c.font='bold 22px Jost,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',112+Math.sin(a)*96,112-Math.cos(a)*96)}
 const g=$('sunbox').getContext('2d');g.clearRect(0,0,256,128);const X=m=>8+m/1440*240,Y=a=>84-a*180/PI*.98;g.strokeStyle='#f3ead8cc';g.lineWidth=2;g.beginPath();g.moveTo(8,84);g.lineTo(248,84);g.stroke();g.beginPath();for(let m=0;m<=1440;m+=30)g.lineTo(X(m),Y(solar(S.doy,m).alt));g.strokeStyle='#f3ead888';g.lineWidth=3;g.stroke();g.beginPath();for(let m=Math.ceil(sol.rise);m<=sol.set;m+=15)g.lineTo(X(m),Y(solar(S.doy,m).alt));g.strokeStyle='#ffd27a';g.stroke();g.fillStyle=sol.alt>0?'#ffdf8c':'#c9d6e6';g.beginPath();g.arc(X(S.min),Y(sol.alt),sol.alt>0?10:7,0,7);g.fill();if($('panel').classList.contains('on'))sync()}
// inside the mosque the town waits; a prayer that is due begins once you have come in
function waitPrayer(){for(let d=0;d<2;d++){const q=(S.doy-1+d)%365+1;for(const e of prayers(q))if(d||e.pr>S.min){S.doy=q;S.min=e.pr-2;lastMin=S.min;envT=0;cap('The rows are forming. Stand at the back.',6);$('hint').innerHTML=$('hint')._w='';return}}}
// a short list of what is possible here, nearest first: each is [label, what it does]
function acts(){if(ME.dead)return[];if(LAW.face){const F=LAW.face,A=[[F.law?LAW.wanted?.why?'Go along with it':'Hand it all over':'Give it back',giveNow]];if(F.t&&YOU.purse>=F.t.price&&F.t.type!='auto'&&F.t.owner!='you')A.push([`Pay ${F.t.price} din`,payNow]);return A}
 if(ME.car)return Math.abs(ME.car.v)<2.5?[['Get out',leaveCar]]:[];if(ME.bike)return ME.bike.v<2.4?[['Get off',()=>getOff()]]:[];if(ME.swim||ME.air)return[];
 const O=LAW.opt;if(O){if(simT>O.t||Math.hypot(O.n.x-ME.x,O.n.z-ME.z)>4.2||O.n.task&&O.n.task.chase){LAW.opt=null}else return O.A.map(([l,f])=>[l,()=>{LAW.opt=null;f()}])}
 if(inRoom(ME.x,ME.z,ME.y)){const b=ROOM.bed;return[...mannersActs(),...(Math.hypot(b[0]-ME.x,b[1]-ME.z)<1.9?[['Sleep until morning',sleep]]:[]),['Look behind the cupboard',lookBehind]]}
 if(onBridge()&&Math.abs(ME.z)>.9&&Math.abs(ME.x)<10)return[['Climb over the railing',climbOut]];
 const A=mannersActs(),n=closest(),j=YOU.sv.job;if(n&&j&&j.to==n.id)A.push([j.k=='carry'?'Hand over the parcel':'Pass on the message',()=>handOver(n)]);
 const counter=indF<.5?counterHere():null;
 if(counter)A.push(['Buy food · '+counter.name,()=>orderAt(counter)]);
 A.push(...supplyActs());
 const th=indF<.5?thingAhead():null;if(th){const P=PRICE[th.type],k=BYID[th.owner];return[...A,[`${P[1]}, ${th.price} din · Buy`,()=>buyThing(th)],['Take it',()=>{takeThing(th,{see:9,loud:3});hideThing(th);cap(th.taken&&th.taken.known?'':'In your pocket. Nobody said anything.',3)}]]}
 const b=RIDE.map(b=>[Math.hypot(b.x-ME.x,b.z-ME.z),b]).sort((a,b)=>a[0]-b[0])[0],c=nearCar(),d=indF<.5?doorNear():null;
 if(n&&!(b&&b[0]<1.1))A.push([`Talk to ${ent(n).met?ent(n).name:'them'}`,talk]);
 if(b&&b[0]<1.9){const t=b[1].t,o=own(t);if(mineNow(t))A.push(['Ride',()=>getOn(b[1])]);else{A.push([`Take ${full(o)}’s bicycle`,()=>getOn(b[1])]);const q=BYID[t.owner];if(q&&q.out&&Math.hypot(q.x-ME.x,q.z-ME.z)<6&&q!=n)A.push([`Ask ${o.name}`,()=>{speakTo(q);askBorrow(q)}])}}
 else if(c&&!n)A.push([c.t&&!mineNow(c.t)?`Take ${full(own(c.t))}’s car`:'Drive',()=>enterCar(c)]);
 if(d&&A.length<3){if(!d.you&&!(n&&n.home&&n.home.a==d))A.push([`Knock at ${d.label}`,knock])}
 if(inMosque(ME.x,ME.z,ME.y)&&!(SV.ev&&SV.t>-180&&SV.t<0)&&!(SV.ev&&SV.t<SV.ev.seq.dur+240)&&!A.length)A.push(['Wait for the next prayer',waitPrayer]);return A.slice(0,3)}
let ACTS=[];function showActs(A){const s=A.map(a=>a[0]).join('|');ACTS=A;const h=$('hint');if(h._w==s)return;h._w=s;h.innerHTML='';A.forEach(([l],i)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>doActN(i);h.appendChild(b)})}
const doActN=i=>{const a=ACTS[i];if(!a)return;a[1]();hintT=0;$('hint')._w=''};
const HT_={t:null};let last=0,acc=0,nf=0,hudT=0,hintT=0;
const introCam=t=>{const a=t*.02;cam.position.set(-6.5+3*Math.sin(a),8.2+.8*Math.sin(a*1.7),-47+4*Math.sin(a*.7));cam.up.set(0,1,0);cam.lookAt(1.5,15.6,0)};
function tick(dt){if(JP.st=='fall')dt*=JP.t<.5?.62:.80;capProp();if((tick.sv=(tick.sv||0)+dt)>15){tick.sv=0;saveWorld()}simT+=dt;U.uT.value=simT%3600;const ins=started&&!ME.swim&&(inMosque(ME.x,ME.z,ME.y)||inRoom(ME.x,ME.z,ME.y));indF+=((ins?1:0)-indF)*Math.min(1,dt*2.2);{const r=ins?1/60:S.speed;if(r>.06&&S.rate<=.06&&AC)hush();S.rate=r}S.min+=S.rate*dt;if(S.min>=1440){S.min-=1440;S.doy=S.doy%365+1;lastMin=-1}
 if(started&&ME.car){stepCars(dt,ME);drive(dt)}else if(started&&ME.bike&&!ME.dead){rideStep(dt);riverStep(dt)}else if(started){if(ME.dead);else if(JP.st)stepJump(dt);else{walk(dt);jumpPay();if(JP.fov){JP.fov*=1-Math.min(1,dt*4);if(JP.fov<.1)JP.fov=0;setFov()}const u=finMat.uniforms;u.uTun.value*=1-Math.min(1,dt*4);u.uRush.value*=1-Math.min(1,dt*6)}if(JP.st!='under')riverStep(dt);const b=ME.air||ME.swim?0:Math.abs(Math.sin(ME.bob))*.035*Math.min(1,Math.hypot(ME.vx,ME.vz)/2);cam.position.set(ME.x,ME.y+(JP.eye??ME.eye)+(JP.st?0:b),ME.z);cam.quaternion.setFromEuler(new THREE.Euler(ME.pitch,ME.yaw-PI,JP.st?JP.roll:0,'YXZ'))}else introCam(simT);
 sky(dt,simT);stepPeople(dt,simT,started?ME:{x:0,y:0,z:0},{night:nightF,rain:U.uRain.value});if(!ME.car)stepCars(dt,ME);if(started){street.advance(dt,simT);calls(dt);ears()}if(capT>0&&(capT-=dt)<=0)$('cap').textContent='';flyBirds(simT,nightF>.4||U.uRain.value>.3);
 for(const s of splashes){if(s.t==0){W.uSpl.value.unshift(W.uSpl.value.pop());sprayM.material.uniforms.uS.value=s.v=W.uSpl.value[0];sprayM.visible=true;if(s.k==1&&ME.swim!=1)sndSplash(.5/(1+Math.hypot(s.x-ME.x,s.z-ME.z)*.03))}s.t+=dt;s.v.set(s.x,s.z,s.t,s.k)}splashes=splashes.filter(s=>s.t<9);
 // the nearest few lanterns are real lights; the rest just glow
 if((tick.n=(tick.n||0)+1)%6==1){const o=cam.position,f=new V3(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(5).add(o);LAMPS.forEach(l=>l.d=l.distanceToSquared(f));const N=LAMPS.slice().sort((a,b)=>a.d-b.d);const on=sst(.3,.6,U.uNight.value);lampL.forEach((l,i)=>{const q=N[i];if(i>=Q.lamps||!q){l.intensity=0;return}l.position.copy(q);const e=Math.sqrt(N[Q.lamps]?.d||900);l.intensity=6.5*on*sst(e,e*.7,Math.sqrt(q.d))});FG.uL.value.forEach((v,i)=>N[i]?v.copy(N[i]):0)}
 if(sayT>0&&(sayT-=dt)<=0)$('say').innerHTML='';
 if((hintT-=dt)<0&&started&&!JP.st){JP.h=null;hintT=.2;showActs(acts())}
 if((hudT-=dt)<0){hudT=.12;if(started)hud();sound()}}
/* Keep it smooth without making it blurry. Browsers often hold pages at 30 frames a second, so that alone is not a struggle.
   When it is one: first thin out work nobody sees, then trade a little sharpness (never below MINPX), then drop a tier. If less sharpness didn't help, take it back. */
const PACE={wait:3,prev:0,did:'',no:0,good:0},MINPX=()=>coarse?1.15:.72;
function pace(ms){if(ms>400)return;const p=PACE;if(p.wait-->0)return;const px=()=>Math.min(devicePixelRatio||1,Q.px)*dyn;
 if(ms>41){p.good=0;if(p.did=='px'&&ms>p.prev*.93){dyn=Math.min(1,dyn/.85);p.no=1;p.did='';sizeAll();p.wait=1}
  if(load<3){load++;p.did='load'}else if(!p.no&&px()*.85>=MINPX()){p.prev=ms;p.did='px';dyn*=.85;sizeAll()}else if(qName!='Low'){const l=load;setQ(qName=='High'?'Medium':'Low');load=l;p.no=0;p.did=''}p.wait=2}
 else if(ms<24&&++p.good>8&&dyn<1&&p.did!='px'){dyn=Math.min(1,dyn/.85);sizeAll();p.good=-40;p.wait=2}else if(p.did=='px')p.did=''}
function loop(now){if(!loop.stop)requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||resetting||$('foodMenu').open||$('resetPrompt').open||$('atlas').open)return;const dt=Math.min(.06,Math.max(.001,raw));tick(dt);draw(started?ME:{y:0});
 acc+=raw;if(++nf==45){const ms=acc/45*1000;$('oFps').textContent=Math.round(1000/ms)+' fps';acc=0;nf=0;pace(ms)}}
const BAR=(p,t)=>{document.querySelector('#bar i').style.width=p*100+'%';$('go').textContent=t;return new Promise(r=>setTimeout(r,16))};
async function boot(saved){
 try{const dir=coarse?'lo':'hi';makeNoise();makeSurf('copper',256);let dn=0;await BAR(.04,'Cutting the stone…');await Promise.all([loadBodies('ppl/',coarse).then(t=>peopleT=t),...SCAN.concat('linen').map(n=>scanSurf(n,dir).then(()=>BAR(.04+.36*++dn/13,'Cutting the stone…')))]);if(!TEX.linen)TEX.linen=TEX.copper;TEX.cloth=TEX.linen
  makeMats();await BAR(.42,'Raising the bridge…');landmarks();await BAR(.52,'Building the bazaar…');placeHouses();buildTerrain();await BAR(.66,'Setting out the copper…');streetLife();cafeShelves();buildCars();plant();await BAR(.76,'Planting the figs…');beyond();B.flush();people();linkWorld();prepareCounters();supplyMeshes();mannersReady();airLife();buildWater();makeMap();await BAR(.88,'Waiting for the light…');
  if(saved&&saved.S){Object.assign(S,saved.S);Object.assign(ME,saved.P);if(saved.q)Q=QUAL[qName=saved.q]}  else S.min=prayers(S.doy).find(e=>e.k=='bajram').pr-13;
  street=streetLifeSim();sizeAll();ui();sky(0,0,true);tick(.016);
  await BAR(.94,'Opening the shutters…');draw({y:0});draw({y:0});$('intro').classList.remove('dark');document.querySelector('#bar').remove();$('go').disabled=false;$('go').textContent='Walk in';
  $('go').onclick=()=>{started=true;document.body.classList.remove('pre');$('intro').style.opacity=0;setTimeout(()=>$('intro').remove(),600);audio();if(!saved?.P){goTo('West gate');setTimeout(()=>{const b=prayers(S.doy).find(e=>e.k=='bajram');if(b)cap(`${bajramOf(S.doy)} morning. The namaz begins at ${fmt(b.pr)}. Follow the tekbiri over the bridge.`,12);setTimeout(()=>cap(`You rent a room at ${HOMEA.a.label}, the blue dot on the map. Tap the clock to see your life here.`,10),14000)},1600)}};
  if(saved?.P&&saved.on)$('go').onclick();
  window.claude?.hot?.snapshot?.(()=>({S:{...S},P:{x:ME.x,y:ME.y,z:ME.z,yaw:ME.yaw,pitch:ME.pitch},q:qName,on:started}));
  window.__m={LAW,clockUI,acts,customs,MAN,takeOff,putOn,npcLook,placeTags,EPIS,youLook,counters,mannersActs,ledger,SUP,CUPSHELF,stepSupplies,readingRound,askAbout,street,pursuit,WORLD,YOU,BYID,ent,JP,climbOut,leap,press,stepBack,where,talk,closest,thingAhead,buyThing,saveWorld,lookAt,joy,sendTo,ST,SV,CARS,prayers,jumpTo,enterCar,leaveCar,MQ,mqW,LAW,RIDE,getOn,getOff,acts,doActN,knock,options,speakTo,askWork,handOver,takeThing,stolen,sleep,landlady,full,lifeNote,peopleNote,get ROOM(){return ROOM},HOMEA,inRoom,inp,own,mineNow,officers,pursue,passTime,ADDR,PL,SHOPS,planFor,placeAll,townClock,setOut,PRAYS,indoor:()=>indF,riverStep,drive,VOX,ME,walkT:walk,jump,people:stepPeople,near:nearStreet,S,P:ME,W,U,FG,cam,scene,renderer,tick,draw,loop,sky,compMat,finMat,fogMat,FILM,NPC,HOUSES,gH,GO,goTo,setQ,pace,PACE,get px(){return[VW,VH,dyn,load,qName]},start(){started=true;$('intro')?.remove();document.body.classList.remove('pre')},DIV,THREE,B,floorAt,LAMPS,sizeAll,get fr(){return fr},get tri(){return renderer.info.render}};
  last=performance.now();if(!window.__hold)requestAnimationFrame(loop)}
 catch(e){console.error(e);$('go').textContent='This browser could not start the 3D view';const p=document.createElement('p');p.textContent=String(e.message||e).slice(0,160);$('intro').appendChild(p)}}
document.body.classList.add('pre');
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data);
