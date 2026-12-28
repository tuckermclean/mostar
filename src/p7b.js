/* ───────── 7b. The day's prayers ─────────
   Times come from the sun over Mostar: sabah 45 min before sunrise, podne after the zenith, ikindija when a shadow has grown by its own length,
   akšam at sunset, jacija when the sun is 17° down. 1398 AH in 1978: Ramazan from 5 August, Bajrams on 3 September and 10 November (calendars differ by a day). */
const bajramOf=d=>d==314?'Kurban-bajram':d==246?'Ramazanski bajram':0, weekday=d=>(d-1)%7, isFri=d=>weekday(d)==5, ramazan=d=>d>=217&&d<=245;
const DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],EVC=new Map();
function prayers(doy){if(EVC.has(doy))return EVC.get(doy);const s=solar(doy,720),n=s.noon,find=f=>{let a=n,b=n+719;for(let i=0;i<26;i++){const m=(a+b)/2;solar(doy,m).alt>f?a=m:b=m}return a};const z=solar(doy,n).alt,asr=find(Math.atan(1/(1+Math.tan(PI/2-z)))),ish=find(-17*PI/180);
 const L=[{k:'sabah',name:'Sabah',ez:s.rise-45,pr:s.rise-35,rek:2,aloud:1,n:22}];const bj=bajramOf(doy);if(bj)L.push({k:'bajram',name:bj+' namaz',pr:s.rise+42,rek:2,aloud:1,n:126});
 L.push(isFri(doy)?{k:'dzuma',name:'Džuma',ez:n+3,pr:n+16,rek:2,aloud:1,n:126}:{k:'podne',name:'Podne',ez:n+3,pr:n+12,rek:4,n:20});
 L.push({k:'ikindija',name:'Ikindija',ez:asr,pr:asr+9,rek:4,n:18},{k:'aksam',name:'Akšam',ez:s.set+1.5,pr:s.set+6,rek:3,aloud:1,n:30},{k:'jacija',name:ramazan(doy)?'Jacija and teravija':'Jacija',ez:ish,pr:ish+10,rek:4,aloud:1,n:ramazan(doy)?100:20});
 for(const e of L){e.doy=doy;e.seq=buildSeq(e)}EVC.set(doy,L);return L}
function buildSeq(e){const q=[];let t=0;const p=(pose,d,snd,cap)=>{q.push({t,pose,snd,cap});t+=d},bj=e.k=='bajram';
 if(e.k=='dzuma')p(14,42,0,'Hutba, the Friday sermon');p(21,4,0,'The rows close up');
 for(let i=1;i<=e.rek;i++){if(i==1){p(15,1.7,'i_tekbir',e.name+', first rekat');if(bj){p(11,6);for(let k=0;k<3;k++){p(15,1.7,'i_tekbir',k?0:'Three extra tekbirs');p(21,2.6)}}p(11,e.aloud?24:13,0,e.aloud?'The imam recites':0)}
  else{p(11,i==2?(e.aloud?20:11):8,'i_tekbir',['','','Second rekat','Third rekat','Fourth rekat'][i]);if(bj)for(let k=0;k<3;k++){p(15,1.7,'i_tekbir');p(21,2.6)}}
  p(12,5.5,'i_tekbir');p(21,4,'i_semi');p(13,5.2,'i_tekbir');p(14,3,'i_tekbir');p(13,5.2,'i_tekbir');if(i==e.rek)p(14,16,'i_tekbir');else if(i==2)p(14,9,'i_tekbir')}
 p(17,5,'i_selam','Selam to the right');p(18,5,'i_selam','and to the left');
 if(bj){p(14,19,'tekbiri_in','Hutba, with the Bajram tekbiri');p(14,19,'tekbiri_in');p(16,14,0,'Dova');p(20,16,0,'“Bajram šerif mubarek olsun”')}else{p(19,41,'zikr','Zikr after the namaz');p(16,12,0,'Dova')}
 return{q,dur:t}}
const SV={ev:null,t:0,lock:null,i:-1,in:0};
const evEnd=e=>e.done??(e.pr+e.seq.dur/60);
function liveEv(){let b=null;for(const e of prayers(S.doy)){if(S.min>e.pr-24&&S.min<evEnd(e)+(e.k=='sabah'||e.k=='aksam'?26:e.k=='bajram'?16:9))b=b&&S.min>evEnd(b)+2?e:b||e}return b}
/* Places on the carpet, then the gallery and the portico. A place is given to a person for one prayer; they walk to it and walk away from it. */
let MSLOT=null;function mosqueSlots(){const r=rng(77),slots=[];for(let j=0;j<8;j++)for(let i=0;i<14;i++){const x=(i-6.5)*.68,z=-3.51+j*1.12;if(x>2.2&&x<3.7&&z<-1.0||z>2.9&&Math.abs(Math.abs(x)-1.62)<.28)continue;slots.push([x,z,0,j*3+Math.abs(x)+r()*1.6])}
 const w=[];for(let i=0;i<7;i++)w.push([(i<4?-4.6+i*.75:2.4+(i-4)*.8),4.3,3.42]);for(let j=0;j<2;j++)for(let i=0;i<14;i++){const x=(i-6.5)*.78;if(Math.abs(x)<1.15)continue;slots.push([x,7.35+j*1.25,-.02,99+j])}slots.sort((a,b)=>a[3]-b[3]);MSLOT={m:slots,w}}
function prayerPlace(n,e){if(!MSLOT)mosqueSlots();const S_=e.slots||(e.slots={m:0,w:0,out:0}),p=ent(n);let s,ci;if(p.job=='imam'){s=[0,-4.62,0];ci=0}else if(p.fem){s=MSLOT.w[S_.w++];if(!s)return null;ci=20+S_.w}else{s=MSLOT.m[S_.m++];if(!s){const k=S_.out++;if(k>30)return null;s=[(k%10-4.5)*.8,9.9+(k/10|0)*1.2,-.02,101]}ci=S_.m}
 const[x,z]=mqW(s[0],s[1]),d=n.off*.5,W_=(a,b,y)=>[...mqW(a,b),y],via=[];if(p.fem)via.push(W_(s[0]*.6,4.9,MQ.y+1.8),W_(d*.3,5.0,MQ.y));if(s[1]<7){if(!p.fem&&s[1]<3.4)via.push(W_(d*.6,Math.max(s[1]+.55,3.2)));via.push(W_(d*.5,5.2),W_(d*.6,6.4))}via.push(W_(d*.8+(s[1]>7?0:0),9.4),W_(d*.9,12.2),[24+d,-134.6+d*.5],[33,-128.6+d],[36.8,-127.5+d*.4],[39,-127.5+d*.4]);
 return Object.assign(place('mosque',x,z,{y:MQ.y+.02+s[2],yaw:MQ.yaw+PI,pose:14,via,ed:1}),{ci,up:s[2]>1})}
// how long someone stays after the last selam, in minutes: some leave at once, the old sit on for the evening zikr
const leaveAfter=(n,e)=>{const c=n.ci||9;return e.k=='sabah'||e.k=='aksam'?(c<14?14+n.sd*8:.15+n.sd*2.5):(e.k=='bajram'?.5+c*.035+n.sd*3:.12+n.sd*1.8+c*.012)};
// you have come in and the prayer is due: those on their way arrive now, through the door, and the imam waits for them
function gatherIn(e){for(const n of NPC){let i=n.plan.findIndex(a=>a.k=='mosque'&&a.e==e);if(i<0||n.here&&n.here.k=='mosque'||n.pi>i)continue;if(n.pi<i||!(n.goal&&n.goal.k=='mosque')){n.task=n.chat=null;n.talk=0;nextAct(n,i)}const T=n.trip;if(!T||!n.goal||n.goal.k!='mosque')continue;let left=0;for(let k=T.i;k<T.p.length;k++){const a=k==T.i?[n.x,n.z]:T.p[k-1];left+=Math.hypot(T.p[k][0]-a[0],T.p[k][1]-a[1])}const keep=16+n.sd*30;if(left>keep){const sp=S.speed;carry(n,left-keep)}n.hurry=n.sd<.5?1:0}}
function stepService(dt,t,fz){
 const e=SV.lock||liveEv();SV.ev=e;if(SV.lock){const late=SV.t>-4&&SV.t<0&&SV.w<45&&NPC.some(n=>n.goal&&n.goal.k=='mosque');if(late)SV.w+=dt;else SV.t+=dt}else SV.t=e?(S.min-e.pr)*60:0;if(e&&!SV.lock&&e.done!==undefined){SV.post=(SV.post||0)+(fz?dt:0);SV.t=e.seq.dur+(S.min-e.done)*60+SV.post}
 let cur=null;if(e&&SV.t>=0&&SV.t<e.seq.dur){const q=e.seq.q;let i=q.length-1;while(i&&q[i].t>SV.t)i--;cur=q[i];if(i!=SV.i){SV.i=i;if(SV.t-cur.t<1.5)svcCue(cur)}}else SV.i=-1;
 if(SV.lock&&SV.t>=e.seq.dur){e.done=S.min;SV.lock=null;SV.post=0}
 for(const n of NPC){if(n.mode!='cong')continue;n.am=0;let yaw=MQ.yaw+PI,want=14;
  if(n.talk>0||!e||n.act.e!=e||SV.t<0)want=14;else if(cur){const q=e.seq.q,tt=SV.t-(n.ci?.15+n.sd*.55:0);let i=q.length-1;while(i&&q[i].t>tt)i--;want=q[i].pose;if(want==20)yaw+=(n.ci%2?1:-1)*PI/2;if(!n.ci&&(want==14&&q[i].cap?.startsWith('Hutba')))want=1,yaw=MQ.yaw}
  else if(SV.t>=e.seq.dur){const left=leaveAfter(n,e)*60-(SV.t-e.seq.dur);want=left<1.4?0:left<3&&left>=1.4?21:n.ci<14&&(e.k=='sabah'||e.k=='aksam')?19:e.k=='bajram'?20:14}
  if(want==20&&!cur)yaw+=(n.ci%2?1:-1)*PI/2;
  if(n.pose2!=want){if(n.mixP>.5||n.pose2===undefined)n.pose=n.pose2??want;n.pose2=want;n.mixP=0}n.mixP=Math.min(1,n.mixP+dt/(want==13||n.pose==13?1.15:.75));n.yaw+=angD(n.yaw,yaw)*Math.min(1,dt*4)}
}
const LINES_RB=[['Bajram šerif mubarek olsun!','A blessed Bajram to you!'],['Trideset dana posta, pa baklava. Zaslužili smo.','Thirty days of fasting, then baklava. We’ve earned it.'],['Prvo rodbina, pa komšije. Svrati i ti.','First the family, then the neighbours. Drop in too.'],['Kafa ujutro, prvi put za mjesec dana!','Coffee in the morning, for the first time in a month!']],LINES_B=[['Bajram šerif mubarek olsun!','A blessed Bajram to you!'],['Svrati na ručak, kurban je već podijeljen.','Come for lunch, the meat has already been shared out.'],['Prvo rodbina, pa komšije, pa baklava.','First the family, then the neighbours, then the baklava.'],['Obišli smo mezarje, sad idemo kući na kafu.','We’ve been to the graves, now home for coffee.']],
 LINES_BK=[['Dao mi je amidža deset dinara!','My uncle gave me ten dinars!'],['Nova mi je jakna. Bajramska!','My jacket’s new. For Bajram!']],LINES_R=[['Ne pijem do akšama. Sjedi ti, slobodno.','I’m not drinking till sunset. You sit, please.'],['Kad pukne top, dođi na iftar.','When the cannon goes, come for iftar.']],
 LINES_IN=[['Selam alejkum.','Peace be upon you.'],['Sjedi gdje ima mjesta.','Sit wherever there’s room.']];
