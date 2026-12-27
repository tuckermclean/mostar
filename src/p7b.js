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
function servicePull(){const e=SV.ev;if(!e)return 0;const big=e.k=='bajram'||e.k=='dzuma';return(sst(e.pr-28,e.pr-10,S.min)*(1-sst(evEnd(e)+1,evEnd(e)+7,S.min)))*(big?1:.22)}
function congregation(r){ // places on the carpet, then the portico; every person knows their way there
 const slots=[];for(let j=0;j<8;j++)for(let i=0;i<14;i++){const x=(i-6.5)*.68,z=-3.51+j*1.12;if(x>2.2&&x<3.7&&z<-1.0||z>2.9&&Math.abs(Math.abs(x)-1.62)<.28)continue;slots.push([x,z,0,j*3+Math.abs(x)+r()*1.6])}
 const w=[];for(let i=0;i<7;i++)w.push([(i<4?-4.6+i*.75:2.4+(i-4)*.8),4.3,3.42,20+r()*9]);const p=[];for(let j=0;j<2;j++)for(let i=0;i<14;i++){const x=(i-6.5)*.78;if(Math.abs(x)<1.15)continue;p.push([x,7.35+j*1.25,-.02,99+j])}
 slots.sort((a,b)=>a[3]-b[3]);const all=[[0,-4.62,0,0,'imam'],...slots.slice(0,16),...w.map(s=>[...s,'w']),...slots.slice(16),...p];const gate=nearNode(40,-125),cache={},starts=[nearNode(38,-30),nearNode(38,-60),nearNode(-46,7),nearNode(-30,1),nearNode(62,-42),nearNode(40,45),nearNode(39,80),nearNode(38,-190),nearNode(-47,-45),nearNode(-70,20)];
 const M_=['coat','lad','elder','worker','lad2','elder','coat','boy','worker','lad'],W_=['nana','shawl','nana','shawl','nana','shawl','nana'];let wi=0;
 all.slice(0,128).forEach((s,i)=>{const st=starts[r()*starts.length|0],type=s[4]=='imam'?'imam':s[4]=='w'?W_[wi++%7]:M_[(r()*M_.length)|0];const n=addNPC(type,{r,x:0,z:0,mode:'cong',role:type=='imam'?'imam':'cong'});const P=(cache[st]||(cache[st]=route(st,gate))).map(k=>[ND[k][0]+n.off*1.1,ND[k][1]+n.off*.7]);const dx=(r()-.5)*1.2;P.push([39,-127.5+dx*.4],[36.8,-127.5+dx*.4],[33,-128.6+dx],[24+dx,-134.6+dx*.5]);for(const[a,b]of[[dx*.8,12.2],[dx*.7,8.6],[dx*.5,5.2]])P.push(mqW(a,b));if(s[1]>7&&s[4]===undefined)P.pop();P.push(mqW(s[0],s[1]));
  const C=[0];for(let k=1;k<P.length;k++)C.push(C[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));const[x,z]=mqW(s[0],s[1]);Object.assign(n,{P,C,len:C[C.length-1],sx:x,sz:z,sy:MQ.y+.02+s[2],arr:i?2+r()*19:21,lin:i<14?22+r()*3:.4+r()*7,lag:i?.15+r()*.55:0,ci:i,up:s[2]>1});CONG.push(n)})}
const atLen=(n,d)=>{let k=1;while(k<n.C.length-1&&n.C[k]<d)k++;const f=clamp((d-n.C[k-1])/(n.C[k]-n.C[k-1]||1)),a=n.P[k-1],b=n.P[k];return[mix(a[0],b[0],f),mix(a[1],b[1],f),Math.atan2(b[0]-a[0],b[1]-a[1])]};
function stepCong(dt,t){
 const e=SV.lock||liveEv();SV.ev=e;SV.t=SV.lock?SV.t+dt:e?(S.min-e.pr)*60:0;if(e&&!SV.lock&&e.done!==undefined)SV.t=e.seq.dur+(S.min-e.done)*60;
 let cur=null,nx=null;if(e&&SV.t>=0&&SV.t<e.seq.dur){const q=e.seq.q;let i=q.length-1;while(i&&q[i].t>SV.t)i--;cur=q[i];if(i!=SV.i){SV.i=i;if(SV.t-cur.t<1.5)svcCue(cur)}}else SV.i=-1;
 if(SV.lock&&SV.t>=e.seq.dur){e.done=S.min;SV.lock=null}
 for(const n of CONG){n.walking=0;const w=n.sp*66; // metres a minute
  if(!e||n.ci>=e.n){n.out=!e&&(n.ci==6||n.ci==11)&&S.min>400&&S.min<1290;if(n.out){n.x=n.sx;n.z=n.sz;n.y=n.sy;n.yaw=MQ.yaw+PI;n.pose=n.pose2=14;n.mixP=0;n.am=0}continue}
  const end=evEnd(e),rem=SV.lock?0:(e.pr-n.arr-S.min)*w,gone=SV.lock?0:(S.min-end-(e.k=='sabah'||e.k=='aksam'?n.lin:n.lin*(e.k=='bajram'?1.6:.4)))*w;
  if(rem>n.len||gone>n.len||n.sd<.02&&0){n.out=false;continue}n.out=true;
  if(rem>0||gone>0){const[x,z,y]=atLen(n,rem>0?n.len-rem:n.len-gone);n.x=x;n.z=z;n.yaw+=angD(n.yaw,rem>0?y:y+PI)*Math.min(1,dt*7);const f=floorAt(x,z,(n.y||20)+3);n.y=Math.abs(f-n.y)>4?f:n.y+(f-n.y)*Math.min(1,dt*10);n.am=S.speed>.5?0:1;n.ph+=dt*n.sp*5;n.pose=0;n.mixP=0;n.walking=1;continue}
  n.x=n.sx;n.z=n.sz;n.y=n.sy;n.am=0;let yaw=MQ.yaw+PI,want=14;if(n.talk>0)want=14;else if(SV.t<0)want=n.ci?14:14;else if(cur){const q=e.seq.q,tt=SV.t-n.lag;let i=q.length-1;while(i&&q[i].t>tt)i--;want=q[i].pose;if(want==20)yaw+=(n.ci%2?1:-1)*PI/2;if(!n.ci&&(want==14&&q[i].cap?.startsWith('Hutba')))want=1,yaw=MQ.yaw}
  else if(SV.t>=e.seq.dur)want=n.ci<14&&(e.k=='sabah'||e.k=='aksam')?19:e.k=='bajram'?20:14;
  if(want==20&&!cur)yaw+=(n.ci%2?1:-1)*PI/2;
  if(n.pose2!=want){if(n.mixP>.5||n.pose2===undefined)n.pose=n.pose2??want;n.pose2=want;n.mixP=0}n.mixP=Math.min(1,n.mixP+dt/(want==13||n.pose==13?1.15:.75));n.yaw+=angD(n.yaw,yaw)*Math.min(1,dt*4)}
}
const LINES_RB=[['Bajram šerif mubarek olsun!','A blessed Bajram to you!'],['Trideset dana posta, pa baklava. Zaslužili smo.','Thirty days of fasting, then baklava. We’ve earned it.'],['Prvo rodbina, pa komšije. Svrati i ti.','First the family, then the neighbours. Drop in too.'],['Kafa ujutro, prvi put za mjesec dana!','Coffee in the morning, for the first time in a month!']],LINES_B=[['Bajram šerif mubarek olsun!','A blessed Bajram to you!'],['Svrati na ručak, kurban je već podijeljen.','Come for lunch, the meat has already been shared out.'],['Prvo rodbina, pa komšije, pa baklava.','First the family, then the neighbours, then the baklava.'],['Obišli smo mezarje, sad idemo kući na kafu.','We’ve been to the graves, now home for coffee.']],
 LINES_BK=[['Dao mi je amidža deset dinara!','My uncle gave me ten dinars!'],['Nova mi je jakna. Bajramska!','My jacket’s new. For Bajram!']],LINES_R=[['Ne pijem do akšama. Sjedi ti, slobodno.','I’m not drinking till sunset. You sit, please.'],['Kad pukne top, dođi na iftar.','When the cannon goes, come for iftar.']],
 LINES_IN=[['Selam alejkum.','Peace be upon you.'],['Sjedi gdje ima mjesta.','Sit wherever there’s room.']];
