/* ───────── Town: addresses, households, and where everybody is at every minute ─────────
   Nobody is placed for show. A person lives behind a door, has somewhere to be, and walks there through the streets. When you don't see them they are
   indoors or out of town, and the plan says which. n.plan is today's list of {t,k,pl}; n.here is where they are, n.trip is the walk between. */
/* 1. Getting about: every place knows its way to the street, and the streets know the way to each other */
const SEG=[],EDGEW=new Map(),ALL={};
function streetsReady(){const N=ND.length;ADJ.forEach((L,a)=>L.forEach(([b,w])=>{EDGEW.set(a*N+b,w);if(a<b)SEG.push({a,b,w})}));const D=ND.map(()=>new Float32Array(N).fill(1e9)),X=ND.map(()=>new Int16Array(N).fill(-1));
 for(let i=0;i<N;i++){D[i][i]=0;X[i][i]=i}for(const s of SEG){const d=Math.hypot(ND[s.a][0]-ND[s.b][0],ND[s.a][1]-ND[s.b][1])*(s.w?1:1.05);D[s.a][s.b]=D[s.b][s.a]=d;X[s.a][s.b]=s.b;X[s.b][s.a]=s.a}
 for(let k=0;k<N;k++)for(let i=0;i<N;i++){const a=D[i][k];if(a>1e8)continue;for(let j=0;j<N;j++)if(a+D[k][j]<D[i][j]){D[i][j]=a+D[k][j];X[i][j]=X[i][k]}}ALL.D=D;ALL.X=X}
function onSeg(x,z){let b=null,bd=1e9;for(const s of SEG){const A=ND[s.a],B_=ND[s.b],dx=B_[0]-A[0],dz=B_[1]-A[1],t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz)),X=A[0]+dx*t,Z=A[1]+dz*t,d=Math.hypot(x-X,z-Z)-(s.w||8)*.35;if(d<bd){bd=d;b={a:s.a,b:s.b,w:s.w,x:X,z:Z,d}}}return b}
// open ground around the streets, searched outward from the paving once, so any yard can find its way out
const GND={n:240,s:1.5,par:null};const acOk=(x,z)=>{const y=gH(x,z);if(y<1.0)return false;if(x<-6)for(let k=0;k<STREAM.length-1;k++)if(segD(x,z,STREAM[k],STREAM[k+1])[0]<2.0)return false;return !blocked(x,z,y,.26)};
function openGround(){const N=GND.n,c=GND.s,par=new Int32Array(N*N).fill(-2),Q_=[],id=(x,z)=>Math.floor((x-GX0)/c)+Math.floor((z-GZ0)/c)*N;for(const s of SEG){const A=ND[s.a],B_=ND[s.b],L=Math.hypot(B_[0]-A[0],B_[1]-A[1]),ux=(B_[0]-A[0])/L,uz=(B_[1]-A[1])/L,w=(s.w||8)/2;if(Math.abs(A[1])<1&&Math.abs(B_[1])<1&&Math.abs(A[0])<20&&Math.abs(B_[0])<20)continue;for(let t=0;t<=L;t+=.7)for(let o=-w;o<=w;o+=.7){const x=A[0]+ux*t-uz*o,z=A[1]+uz*t+ux*o,k=id(x,z);if(k>=0&&k<N*N&&par[k]==-2){par[k]=-1;Q_.push(k)}}}
 const lev=new Uint8Array(N*N);for(let q=0;q<Q_.length;q++){const k=Q_[q],i=k%N,j=(k/N)|0,l=lev[k];if(l>40)continue;const x=GX0+(i+.5)*c,z=GZ0+(j+.5)*c,y=gH(x,z);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+a,J=j+b,m=I+J*N;if(I<0||J<0||I>=N||J>=N||par[m]!=-2)continue;const X=x+a*c,Z=z+b*c;if(Math.abs(gH(X,Z)-y)>1.25*c*.8||!acOk(X,Z)||a&&b&&(!acOk(x+a*c,z)||!acOk(x,z+b*c)))continue;par[m]=k;lev[m]=l+1;Q_.push(m)}}GND.par=par}
const clearWay=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.6);let y=gH(a[0],a[1]);for(let i=1;i<n;i++){const x=mix(a[0],b[0],i/n),z=mix(a[1],b[1],i/n),h=gH(x,z);if(Math.abs(h-y)>.75||!acOk(x,z))return false;y=h}return true};
function wayOut(x,z){const N=GND.n,c=GND.s,I=Math.floor((x-GX0)/c),J=Math.floor((z-GZ0)/c);let k=-1,bd=1e9;for(let r=0;r<4&&k<0;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r||I+i<0||J+j<0||I+i>=N||J+j>=N)continue;const m=I+i+(J+j)*N;if(GND.par[m]>-2){const d=Math.hypot(GX0+(I+i+.5)*c-x,GZ0+(J+j+.5)*c-z);if(d<bd){bd=d;k=m}}}if(k<0)return null;
 const P=[];while(k>=0){P.push([GX0+(k%N+.5)*c,GZ0+(((k/N)|0)+.5)*c]);k=GND.par[k]}const R=[];let at=[x,z],i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!clearWay(at,P[j]))j=Math.min(j-1,i+Math.ceil((j-i)*.62));j=Math.max(j,i+1);if(j>=P.length)break;R.push(P[j]);at=P[j];i=j}if(!R.length)R.push(P[P.length-1]);return R}
/* A place: where a person can be. via runs from the spot outward to open ground; in means out of sight once there. */
function place(k,x,z,o={}){return{k,x,z,y:o.y,yaw:o.yaw??0,pose:o.pose??0,sit:o.sit?1:0,in:o.in?1:0,door:o.door||null,via:o.via||[],cat:o.cat,ed:o.ed,room:o.room,jit:o.jit,shop:o.shop}}
function ways(p){if(p.ways)return p.ways;const v=p.via,l=v.length?v[v.length-1]:[p.x,p.z],s0=onSeg(l[0],l[1]),out=p.ed||s0.d<-.1&&!p.far?[]:wayOut(l[0],l[1])||[],e=out.length?out[out.length-1]:l;return p.ways={pts:[...v,...out],s:onSeg(e[0],e[1]),e}}
const lenOf=P=>{let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return L};
function walkWay(p,q,off){const A=ways(p),B_=ways(q),a=A.s,b=B_.s,N=ND.length,C=[[a.x,a.z]],W_=[];
 if(a.a==b.a&&a.b==b.b){W_.push(a.w)}else{let best=1e9,bu,bv;const h=(s,n)=>Math.hypot(s.x-ND[n][0],s.z-ND[n][1]);for(const u of[a.a,a.b])for(const v of[b.a,b.b]){const d=h(a,u)+ALL.D[u][v]+h(b,v);if(d<best){best=d;bu=u;bv=v}}let u=bu;W_.push(a.w);C.push(ND[u]);let g=0;while(u!=bv&&g++<60){const v=ALL.X[u][bv];W_.push(EDGEW.get(u*N+v));C.push(ND[v]);u=v}W_.push(b.w)}C.push([b.x,b.z]);
 const P=[[p.x,p.z,p.y],...A.pts];for(let i=0;i<C.length-1;i++){const dx=C[i+1][0]-C[i][0],dz=C[i+1][1]-C[i][1],L=Math.hypot(dx,dz);if(L<.05)continue;const w=W_[i],o=w?off*w*.34:(off>0?4.7:-4.7),t=Math.min(1.2,L*.3);P.push([C[i][0]+dx/L*(i?t:0)-dz/L*o,C[i][1]+dz/L*(i?t:0)+dx/L*o],[C[i+1][0]-dx/L*(i<C.length-2?t:0)-dz/L*o,C[i+1][1]-dz/L*(i<C.length-2?t:0)+dx/L*o])}
 for(let i=B_.pts.length-1;i>=0;i--)P.push(B_.pts[i]);P.push([q.x,q.z,q.y]);return P.filter((c,i)=>!i||i==P.length-1||Math.hypot(c[0]-P[i-1][0],c[1]-P[i-1][1])>.25)}
/* 2. Doors that open: a few leaves, lent to whichever doors are in use */
const DOORS=[];let DLEAF=[];
function doorsReady(){const sv=B.d,m0=B.m.clone();for(let i=0;i<7;i++){B.d={};B.m.identity();B.box('wood',.5,1.03,0,1.0,2.06,.05,W1);for(let a=0;a<2;a++)for(let b=0;b<2;b++)B.box('wood',.27+a*.46,.58+b*.93,.03,.33,.68,.03,[1.2,1.2,1.2]);const leaf=new THREE.Mesh(rawGeo(Object.values(B.d)[0]),M.wood);leaf.castShadow=true;const dark=new THREE.Mesh(new THREE.PlaneGeometry(1.03,2.1),new THREE.MeshBasicMaterial({color:0x070504}));dark.position.set(0,1.05,.012);const g=new THREE.Group();leaf.position.set(-.5,0,.05);g.add(leaf,dark);g.visible=false;scene.add(g);DLEAF.push({g,leaf,dark,for:null})}B.d=sv;B.m.copy(m0)}
const openDoor=(d,s=1.5)=>{if(!d)return;if(!(d.t>0)&&Math.hypot(d.x-ME.x,d.z-ME.z)<16)burst(260,2.2,.10/(1+Math.hypot(d.x-ME.x,d.z-ME.z)*.2),.16,'lowpass');d.t=Math.max(d.t||0,s)};
function stepDoors(dt){const L=DOORS.filter(d=>{if(d.t>0)d.t-=dt;d.a=clamp((d.a||0)+(d.t>0?dt*2.6:-dt*1.7));return d.a>0||d.mine&&Math.hypot(d.x-ME.x,d.z-ME.z)<90});L.sort((a,b)=>Math.hypot(a.x-ME.x,a.z-ME.z)-Math.hypot(b.x-ME.x,b.z-ME.z));DLEAF.forEach((q,i)=>{const d=L[i];if(!d){q.g.visible=false;q.for=null;return}q.g.visible=true;q.g.position.set(d.x,d.y,d.z);q.g.rotation.y=d.yaw;q.leaf.rotation.y=-d.a*1.75;q.dark.visible=!d.mine;if(q.for!=d){q.for=d;const c=q.leaf.geometry.attributes.color;for(let k=0;k<c.count;k++)c.setXYZ(k,...d.col);c.needsUpdate=true}})}
/* 3. Addresses and the people behind them */
const ADDR=[];
function addresses(){const by={};HOUSES.forEach((h,i)=>{if(!h.at)return;const f=h.at(h.dx,.9);let b=null,bd=1e9;for(const s of ST){if(s[1]=='p')continue;let run=0;for(let k=0;k<s[3].length-1;k++){const a=s[3][k],c=s[3][k+1],q=segD(f[0],f[1],a,c),L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(q[0]<bd){bd=q[0];const side=(f[0]-a[0])*(c[1]-a[1])-(f[1]-a[1])*(c[0]-a[0])>0?1:0;b={st:s[0],at:run+q[2]*L,side}}run+=L}}(by[b.st]||(by[b.st]=[[],[]]))[b.side].push([b.at,i])});
 for(const st in by)by[st].forEach((L,side)=>L.sort((a,b)=>a[0]-b[0]).forEach(([,i],k)=>{const h=HOUSES[i],no=k*2+1+side,[dx,dz]=h.at(h.dx,h.shop?-2.33:-.19),d={x:dx,z:dz,y:h.fy+.01,yaw:h.yaw,col:h.shop?[.62,.45,.32]:h.col};DOORS.push(d);
  const hid='h/'+st.toLowerCase().replace(/[^a-zčćžšđ]+/g,'-')+'/'+no,A={i,h,st,no,label:st+' '+no,hid,door:d,fam:[]};A.pl=place('home',...h.at(h.dx,h.shop?-2.7:-.7),{y:h.fy,in:1,door:d,yaw:h.yaw,via:h.shop?[[...h.at(h.dx,-1.9),h.fy+.03],[...h.at(h.dx,1.25)]]:[[...h.at(h.dx,.75)]]});A.step=place('step',...h.at(h.dx+(h.dx>0?-1:1)*.95,h.shop?1.7:.55),{yaw:h.yaw,pose:1});h.addr=A;ADDR.push(A)}));
 for(const A of ADDR)WORLD.add({kind:'home',id:A.hid,label:A.label,street:A.st,no:A.no,at:[A.door.x,A.door.y,A.door.z]})}
const addrOf=p=>p&&p.hid&&ADDR.find(a=>a.hid==p.hid)||null;
/* Places in town, by what they are for */
const PL={cafe:[],bench:[],swim:[],spots:{},exits:[],way:[]};
function placesReady(){for(const s of SEATS){const p=place(s.cafe?'cafe':'bench',s.p.x,s.p.z,{y:s.p.y,yaw:s.yaw,pose:2,sit:1});p.tb=s.tb;p.far=1;(s.cafe?PL.cafe:PL.bench).push(p)}
 for(const s of SPOTS){if(s.swim)PL.swim.push(place('swim',s.p.x,s.p.z,{y:s.p.y,yaw:s.yaw,pose:7,sit:1}));else if(s.cook)PL.cook=place('work',s.p.x,s.p.z,{yaw:s.yaw,pose:6})}
 PL.swim.push(place('swim',-19.6,17.6,{yaw:.9}),place('swim',-18.4,15.7,{yaw:1.5,pose:1}),place('swim',-21,19.6,{yaw:1.4,pose:1}));
 const ex=(x,z,x2,z2)=>PL.exits.push(place('away',x2,z2,{in:1,ed:1}));ex(38,-190,38,-189);ex(34,170,34,169);ex(96,-190,96,-189);ex(95,170,95,169);ex(-200,38,-199,38);ex(-44,170,-44,169);ex(-78,-190,-78,-189);ex(156,-100,155,-100);
 // somewhere worth stopping: [x, z, facing, pose, spread along the wall, weight, name]
 PL.way=[[0,1.28,0,27,8,5,'most'],[0,-1.28,PI,27,8,2,'most'],[37.3,-42,PI/2,1,2.4,2,'trg'],[23.6,1.2,-PI/2,0,1.2,1.5,'tara'],[-24.5,1.6,PI/2,0,1,1.5,'kula'],[6.8,-113,-.6,0,2,1.2,'basta'],[-92,51,PI/2,1,2,1,'kriva'],[88.2,-30,PI/2,1,3,1.2,'ulica'],[-20.4,16,.9,0,2.5,1,'obala'],[-47,5.2,2.2,1,1.5,1.5,'kafana'],[113,24,-1.2,0,1,.4,'crkva']]}
const wayPlace=(w,r)=>{const o=(r()-.5)*2*w[4],b=w[6]=='most';return place('walk',w[0]+(b?o:Math.cos(w[2])*o),w[1]+(b?0:-Math.sin(w[2])*o+(r()-.5)*.6),{yaw:w[2]+(b?0:(r()-.5)*1.4),pose:b?(r()<.55?27:0):w[3]})};
/* 4. The day. Times are minutes after midnight; places are looked up when the person sets out. */
const LEIS=new Set(['cafe','bench','walk','market','visit','step','play','swim','dive']);
const PRAYS=(p,k)=>p.fam=='a'&&(p.fem?p.age>50&&(k=='bajram'?p.devout>.35:k=='dzuma'?0:p.devout>.82):k=='bajram'?p.age>7&&p.devout>.06:k=='dzuma'?p.age>13&&p.devout>.30:p.age>16&&p.devout>(p.age>58?.52:.84));
function planFor(n,doy){const p=ent(n),r=WORLD.rng(p.id+'@'+doy),A=n.home,J=p.job,L=[{t:-1,k:'home',pl:A}],wd=weekday(doy),bj=bajramOf(doy),warm=doy>=150&&doy<=262,hot=doy>=165&&doy<=250,sun=wd==0,sat=wd==6,kid=p.age<14,old=p.age>61,feast=bj&&p.fam=='a',P0=q=>q?q.spec?q:q:A;let last=A;
 const far=(a,b)=>Math.hypot((a.x??40)-(b.x??40),(a.z??-20)-(b.z??-20))*1.4/(n.sp*60),go=(t,k,pl,dw)=>{t=Math.max(t,L[L.length-1].t+.5);L.push({t,k,pl});const d=far(last,pl);last=pl;return t+d+dw};
 const fun=(c,end)=>{ // what they like doing with free time, one thing after another until they are due home
  while(c<end-14){const q=r(),d=c>390&&c<1290,m=c/60;let k;if(kid)k=q<.72?'play':q<.9?'walk':'step';else if(old)k=p.fem?(q<.38?'step':q<.66?'visit':q<.82?'market':'bench'):(q<.42?'cafe':q<.76?'bench':q<.92?'walk':'step');else if(p.age<27)k=hot&&m>11&&m<18&&!p.fem&&q<.28?'swim':q<.52?'walk':q<.84?'cafe':'step';else k=p.fem?(q<.34?'walk':q<.62?'market':q<.82?'visit':q<.92?'cafe':'step'):(q<.46?'cafe':q<.78?'walk':q<.90?'market':'bench');
   if(k=='market'&&(m<8.2||m>19.2))k='walk';if(!d)break;
   if(k=='walk'){const s=1+(r()*3|0);for(let i=0;i<s&&c<end-8;i++){let w=r()*PL.way.reduce((a,b)=>a+b[5],0),j=0;while((w-=PL.way[j][5])>0)j++;c=go(c,'walk',wayPlace(PL.way[j],r),1.5+r()*6)}}
   else if(k=='market'){const s=1+(r()*3|0);for(let i=0;i<s&&c<end-6;i++){c=go(c,'market',{spec:'market',q:r(),x:38,z:-50},2+r()*5)}}
   else if(k=='visit'){let v=null;for(let i=0;i<8&&!v;i++){const a=ADDR[r()*ADDR.length|0];if(a!=A.a&&a.fam.length&&Math.hypot(a.pl.x-A.x,a.pl.z-A.z)<70)v=a}if(!v){k='walk';continue}c=go(c,'visit',v.pl,25+r()*50)}
   else if(k=='step')c=go(c,'step',A.a.step,8+r()*30);
   else if(k=='play')c=go(c,'play',{spec:'play',x:-86,z:74},35+r()*60);
   else c=go(c,k,{spec:k,q:r(),x:k=='swim'?-20:k=='cafe'?-40:20,z:k=='swim'?17:0},k=='cafe'?28+r()*50:k=='bench'?18+r()*35:45+r()*80);
   if(r()<.25)c=go(c,'home',A,15+r()*35)}return c};
 const home=t=>go(t,'home',A,0);
 if(J=='putn'){let c=560+r()*120;c=fun(c,1080+r()*120);home(c)}
 else if(n.job){const Sh=n.job.k=='shop',off=feast&&p.devout>.06?(r()<.45?660+r()*60:0):0,shut=feast&&p.devout>.06&&!off;let a=(sun||bj?555:440)+r()*35;if(off)a=off;
  if(J=='mil'){const s=p.shift|0,b=[400,870,1290][s];if(s==2){L[0]={t:-1,k:'patrol',pl:n.job.pl};last=n.job.pl;let c=0;while(c<400){const w=PL.way[r()*6|0];c=go(c,'patrol',wayPlace(w,r),6+r()*14)}home(c)}else{let c=b;const e=b+475;while(c<e){const w=r()<.45?null:PL.way[r()*PL.way.length|0];c=go(c,'patrol',w?wayPlace(w,r):n.job.pl,8+r()*22)}c=home(c)+40;if(s==0)fun(1040,1240+r()*60)}}
  else if(J=='ink'){if(sun||sat||bj){fun(620,1180);home(1190)}else{let c=465+r()*20;for(const q of readingRound(doy)){c=go(c,'meter',q.step,2.5+r()*2);L[L.length-1].hid=q.hid}home(Math.max(c,700));fun(990,1230);home(1240)}}
  else if(J=='imam'){fun(600,680)<720&&home(700);fun(1000,1060);home(1070)}
  else if(J=='skak'){if(warm){let c=630+r()*50;const e=1090+r()*50;while(c<e){c=go(c,n.job.dive?'dive':'swim',n.job.dive?n.job.pl:{spec:'swim',q:r(),x:-20,z:17},n.job.dive?400:70+r()*90);if(c<e&&r()<.4)c=go(c,'walk',wayPlace(PL.way[0],r),6)}home(c);fun(1180,1310+r()*60);home(1360)}else{fun(620,1130);home(1140)}}
  else if(TRADES[n.job.pl?.shop?.e.type]?.hours){const T=TRADES[n.job.pl.shop.e.type],[h0,h1]=T.hours;go(h0+r()*8,'work',n.job.pl,0);home(h1+r()*12);if(ramazan(doy)&&T.before){const e=prayers(doy).find(e=>e.k==T.before).pr;go(e-170,'work',n.job.pl,0);home(e+3)}else fun(990,1120);home(1150)}
  else if(shut){fun(690+r()*90,1180);home(1190)}
  else{go(a,'work',n.job.pl,0);const cl=(sun?960:J=='kaf'||J=='cevap'?1330:1150)+r()*25;if(!sun&&J!='kaf'&&J!='cevap'&&r()<.6){home(765+r()*20);go(845+r()*25,'work',n.job.pl,0)}let c=home(cl);if(J!='kaf'&&J!='cevap')fun(Math.max(c+45,1150),1290);home(1300)}}
 else{const works={soko:1,duhan:1,salaj:1,voz:1}[J]&&!sun&&!sat&&!feast,school=(J=='skola'||J=='ucit')&&!sun&&!sat&&!feast&&(doy<167||doy>=244),uni=J=='stud'&&!sun&&!sat&&doy>272&&r()<.7;const late=works&&WORLD.rng(p.id+'w'+(doy/7|0))()<.24;let free=(old?430:kid?540:sun||sat||bj?530:510)+r()*70,bed=kid?1165:old?1200:1275+r()*70;
  if(works&&!late){const b=325+r()*22;go(b,'away',n.exit,0);const e=855+r()*30;home(e);free=e+110+r()*50}
  else if(works){free=520+r()*60;const c=fun(free,720);home(Math.max(c,730));go(795+r()*15,'away',n.exit,0);home(1335+r()*15);free=1440}
  else if(school||uni){go(432+r()*14,'away',n.exit,0);home(775+r()*35);free=885+r()*60}
  if(free<1440){let c=free;if(free<700){c=fun(c,(p.fem?690:735)+r()*30);c=home(c);c=Math.max(c+70,930+r()*70)}fun(c,bed);home(Math.min(bed+10,1400))}}
 haveCoffee(n,p,doy,L,r); // the café they always go to, at the hour they always go
 // prayers cut into the day for those who go; afterwards they pick up where they were
 for(const e of prayers(doy)){if(p.job!='imam'&&(!PRAYS(p,e.k)||e.n<40&&WORLD.rng(p.id+e.k+doy)()<.25))continue;const te=e.pr+e.seq.dur/60+1,arr=p.job=='imam'?20:e.k=='bajram'||e.k=='dzuma'?1.5+r()*r()*13:1.5+r()*9;let i=0;while(i<L.length-1&&L[i+1].t<=e.pr-arr)i++;if(L[i].k=='away'||L[i].k=='mosque'||L[i].k=='patrol'&&e.k!='dzuma')continue;const from=L[i],tl=Math.max(from.t+.3,e.pr-arr-far(P0(from.pl),{x:20,z:-122}));let j=i+1,res=from;while(j<L.length&&L[j].t<te)res=L[j++];if(L[j]&&L[j].t<tl)continue;L.splice(i+1,j-i-1,{t:tl,k:'mosque',pl:{spec:'mosque',x:20,z:-122},e},{t:te+.2,k:res.k,pl:res.pl})}
 for(let i=1;i<L.length;i++)if(L[i].t<=L[i-1].t)L[i].t=L[i-1].t+.3;return L}
/* Turning "a seat in a café" into this chair, for this person, while they want it */
function claim(n,a){const q=a.pl;if(!q.spec)return q;const F=L=>{const f=L.filter(p=>!p.by||p.by==n.id),g=q.haunt&&f.filter(p=>p.shopId==q.haunt);return g&&g.length?g:f};
 if(q.spec=='cafe'||q.spec=='bench'||q.spec=='swim'){const L=F(PL[q.spec]);if(!L.length)return null;let c=L[Math.min(L.length-1,q.q*L.length|0)];if(q.spec=='cafe'&&q.q<.6){const m=PL.cafe.find(p=>p.by&&p.by!=n.id&&(ent(n).bonds[p.by]||0)>.2);const s=m&&L.find(p=>p.tb==m.tb);if(s)c=s}c.by=n.id;return c}
 if(q.spec=='market'){const O=SHOPS.filter(s=>s.open&&(s.cust|0)<2);const s=O[q.q*O.length|0];if(!s)return null;const side=(s.cust|0)?.55:-.45,h=s.h;s.cust=(s.cust|0)+1;const p=place('market',...h.at(-h.w*.12+side,1.55),{yaw:h.yaw+PI+side*.5,pose:1,shop:s});p.free=()=>{s.cust--};return p}
 if(q.spec=='play'){const u=new Set(NPC.filter(m=>m!=n&&(m.goal||m.here)?.k=='play').map(m=>(m.goal||m.here).i));let i=0;while(u.has(i))i++;if(i>7)return null;const p=place('play',-86+Math.cos(i)*3,74+Math.sin(i)*3);p.i=i;return p}
 if(q.spec=='mosque')return prayerPlace(n,a.e)}
const release=p=>{if(!p)return;if(p.free){p.free();p.free=null}if(p.by)p.by=null};
/* 5. Moving */
const herePlace=n=>{const p=place('here',n.x,n.z,{y:n.y});return p};
function setDress(n,on){if(on==!!n.trunks)return;n.trunks=on;n.type=on?'diver':n.type0;const c=n.col;if(on){n.col0=c;n.col=c.slice();n.col[2]=[[.5,.05,.04],[.05,.12,.35],[.6,.4,.05],[.06,.28,.16]][n.i%4]}else if(n.col0)n.col=n.col0}
function setOut(n,a){const from=n.here||herePlace(n);let to=claim(n,a);if(!to)to=a.k=='mosque'&&n.here?n.here:n.home;n.act=a;if(n.here&&to==n.here)return;release(n.here!=to?n.here:null);if(n.goal&&n.goal!=to)release(n.goal);
 if(from.in){if(from.door)openDoor(from.door);n.x=from.x;n.z=from.z;n.y=from.y??floorAt(n.x,n.z);const v=ways(from).pts[0];if(v)n.yaw=Math.atan2(v[0]-n.x,v[1]-n.z)}n.out=true;n.sit=0;if(n.trunks&&to.k!='swim'&&to.k!='dive')setDress(n,false);delete n.play;
 const same=to.shop&&to.k=='work'&&from==n.home?to:from.shop&&from.k=='work'&&to==n.home?from:null;let P=same&&n.home.a.h==same.shop.h?[[same.x,same.z,same.y],same.via[0],n.home.via[0],[n.home.x,n.home.z,n.home.y]]:null;if(P&&same==to)P.reverse();P=P||from.k=='here'&&nearWay(n,to)||walkWay(from,to,n.off);n.mode='walk';n.here=null;n.goal=to;n.trip={p:P,i:1,L:lenOf(P),done:0};n.pose=0;n.mixP=0;n.am=0}
// after an errand: back to where they were, or on to where they were going
const nearWay=(n,g)=>{const l=g.via.length&&g.via[g.via.length-1];return l&&Math.hypot(l[0]-n.x,l[1]-n.z)<5?[[n.x,n.z],...g.via.slice().reverse(),[g.x,g.z,g.y]]:null};
function resume(n){const g=n.goal||n.here||n.home,P=nearWay(n,g)||walkWay(herePlace(n),g,n.off);n.here=null;n.goal=g;n.mode='walk';n.trip={p:P,i:1,L:lenOf(P),done:0};n.pose=0}
function arrive(n){const p=n.goal;n.mq=0;n.mode='spot';n.trip=null;n.goal=null;n.here=p;n.pose=p.pose;n.sit=p.sit;n.mixP=0;if(p.in){n.out=false;n.x=p.x;n.z=p.z}else{n.out=true;n.x=p.x;n.z=p.z;n.y=p.y??floorAt(p.x,p.z)}if(p.k=='play')n.play=p.i;if(p.k=='swim')setDress(n,true);if(p.k=='dive'){setDress(n,true);n.mode='dive';n.st='stand';n.t=0}if(p.k=='mosque'){n.mode='cong';n.ci=p.ci;n.up=p.up;n.pose=n.pose2=14}}
// move a distance along the way at once: used when time runs fast and when the clock is set
function carry(n,ds){const T=n.trip;while(ds>0&&T.i<T.p.length){const q=T.p[T.i],dx=q[0]-n.x,dz=q[1]-n.z,d=Math.hypot(dx,dz);if(d<=ds){n.x=q[0];n.z=q[1];n.y=q[2]??floorAt(n.x,n.z,n.y+2);ds-=d;T.i++}else{const f=ds/d;n.x+=dx*f;n.z+=dz*f;n.yaw=Math.atan2(dx,dz);n.y=q[2]!==undefined?mix(n.y,q[2],f):floorAt(n.x,n.z,n.y+2);ds=0}}if(T.i>=T.p.length)arrive(n)}
function stepTrip(n,dt,t,P,env){const T=n.trip;const wet=env.rain>.25&&!(n.sd%.1<.075);let sp=n.sp*(n.hurry?1.9:wet?1.9:env.rain>.4?1.2:1)*(T.run?2:1);n.pose=wet?26:0;n.run=T.run?1:0;
 if(S.rate>.06){n.am=S.rate>.5?0:1;carry(n,n.sp*60*S.rate*dt);return}
 const q=T.p[T.i],dx=q[0]-n.x,dz=q[1]-n.z,d=Math.hypot(dx,dz),last=T.i==T.p.length-1;if(d<(last?.10:q[2]!==undefined||T.i>T.p.length-4?.22:.7)){T.i++;if(T.i>=T.p.length){if(n.goal.in&&!n.goal.door&&Math.hypot(P.x-n.x,P.z-n.z)<32){T.i--;const g=n.goal,s=onSeg(n.x,n.z);n.x+=Math.sin(n.yaw)*sp*dt;n.z+=Math.cos(n.yaw)*sp*dt;T.i=T.p.length-1;T.p[T.i]=[n.x+Math.sin(n.yaw)*3,n.z+Math.cos(n.yaw)*3];return}arrive(n)}return}
 let ax=dx/d,az=dz/d;const px=P.x-n.x,pz=P.z-n.z,pd=Math.hypot(px,pz);if(last)sp=Math.min(sp,d*2.4+.3);if(!last&&pd<2&&Math.hypot(q[0]-P.x,q[1]-P.z)<.95&&Math.abs(P.y-n.y)<2){T.i++;return} // you are standing on the spot they were making for: go round, to the next one
 if(pd<1.5&&Math.abs(P.y-n.y)<2&&px*ax+pz*az>0&&!last){const s=(px*az-pz*ax)>0?-1:1;ax+=az*s*1.5;az-=ax*s*1.5;if(pd<.7)sp*=.55}
 if(n.goal.door&&T.i>=T.p.length-1&&d<2.2)openDoor(n.goal.door);const l=Math.hypot(ax,az);n.yaw+=angD(n.yaw,Math.atan2(ax,az))*Math.min(1,dt*6);n.x+=ax/l*sp*dt;n.z+=az/l*sp*dt;const f=q[2]!==undefined?n.y+(q[2]-n.y)*Math.min(1,sp*dt/Math.max(d,.05)):floorAt(n.x,n.z,n.y+1);n.y+=(f-n.y)*Math.min(1,dt*12);n.am+=(1-n.am)*Math.min(1,dt*6);n.ph+=dt*sp*4.6/n.sc}
/* 6. Keeping to the plan */
const CLK={doy:-1,min:0,t:0};
function actAt(n){const L=n.plan;let i=0;while(i<L.length-1&&L[i+1].t<=S.min)i++;return i}
function nextAct(n,i){n.pi=i;n.nt=n.plan[i+1]?n.plan[i+1].t:1e9;const a=n.plan[i];if(n.rainHome&&LEIS.has(a.k)&&a.k!='visit'){if(n.here!=n.home&&n.goal!=n.home)setOut(n,{k:'home',pl:n.home});return}if(!tryGoal(n,a))setOut(n,a)}
function keepPlan(n,env){if(n.trip&&n.goal.k!='mosque'&&n.mq&&n.nt>S.min)return;const h=n.here;
 if(h&&h.k=='mosque'){const e=n.act.e;if(SV.ev==e&&SV.t<e.seq.dur+leaveAfter(n,e)*60)return;n.mq=1;nextAct(n,Math.min(n.plan.length-1,n.pi+1));return}
 if(n.mode=='dive'&&n.st!='stand')return;
 if(S.min>=n.nt){if(n.mode=='dive'){if(n.t>10)return;n.z=1.2;n.y=deckY(0);n.here=null}let i=n.pi;while(i<n.plan.length-1&&n.plan[i+1].t<=S.min)i++;nextAct(n,i);return}
 const w=env.rain>.35&&!n.trunks0;if(w&&!n.rainHome){n.rainHome=1+n.sd*0;if(n.act&&LEIS.has(n.act.k)&&n.act.k!='visit'&&n.sd%.1>.03&&!(h&&h.k=='cafe'))setOut(n,{k:'home',pl:n.home})}else if(env.rain<.12&&n.rainHome){n.rainHome=0;const a=n.plan[n.pi];if(a&&LEIS.has(a.k)&&n.here==n.home&&n.nt-S.min>12)setOut(n,a)}}
// the clock was set, the page was opened, or a day began: everyone is where their plan puts them, some of them on the way
function placeAll(){for(const n of NPC)endOuting(n,true);for(const p of PL.cafe.concat(PL.bench,PL.swim))p.by=null;for(const s of SHOPS)s.cust=0;for(const e of prayers(S.doy))e.slots=null;
 const L=NPC.map(n=>{n.plan=planFor(n,S.doy);n.task=n.chat=null;n.talk=0;n.trip=null;n.rainHome=0;n.mq=0;delete n.play;n.mode='spot';n.goal=null;if(n.pose0!==undefined)n.pose0=undefined;const i=actAt(n);n.pi=i;n.nt=n.plan[i+1]?n.plan[i+1].t:1e9;return[n,i]});
 for(const s of SHOPS)s.open=!!(s.who&&s.who.plan[s.who.pi].k=='work');
 for(const[n,i]of L){const a=n.plan[i],pr=n.plan[i-1];n.act=a;let from=n.home;if(pr&&!pr.pl.spec)from=pr.pl;else if(pr&&pr.k=='mosque'){from=place('here',24,-134.6);from.ways={pts:[[33,-128.6],[36.8,-127.5],[39,-127.5]],s:onSeg(39,-127.5)}}else if(pr&&pr.pl.spec){from=place('here',pr.pl.x+(n.sd-.5)*6,pr.pl.z+(n.sd*7%1-.5)*4);from.ways={pts:[],s:onSeg(from.x,from.z)}}if(n.trunks)setDress(n,false);n.here=null;const to=claim(n,a)||n.home;n.goal=to;const ds=(S.min-a.t)*60*n.sp;const quick=Math.hypot(to.x-from.x,to.z-from.z);if(i&&ds<quick*2.6){const W0=walkWay(from,to,n.off),len=lenOf(W0);if(ds<len){n.x=from.x;n.z=from.z;n.y=from.y??floorAt(from.x,from.z);n.out=true;n.sit=0;n.pose=0;n.am=1;n.mode='walk';n.trip={p:W0,i:1,L:len,done:0};carry(n,ds);continue}}arrive(n)}
 CLK.doy=S.doy;CLK.min=S.min;stepShops(1)}
function townClock(dt){const jumped=S.doy!=CLK.doy&&!(S.doy==CLK.doy%365+1&&S.min<8&&CLK.min>1425)||S.doy==CLK.doy&&(S.min<CLK.min-.01||S.min-CLK.min>Math.max(4,S.rate*dt*3+1));if(jumped){placeAll();return}
 if(S.doy!=CLK.doy){for(const n of NPC){endOuting(n,true);n.plan=planFor(n,S.doy);n.pi=0;n.nt=n.plan[1]?n.plan[1].t:1e9;if(n.here!=n.home&&n.goal!=n.home&&n.act?.k!='patrol'&&!(n.here&&n.here.k=='mosque'))setOut(n,n.plan[0])}}CLK.doy=S.doy;CLK.min=S.min}
/* 7. Shops open when someone is there to open them */
const SHOPS=[];let SHUT=null,shopT=0;
function shopsReady(){for(const h of HOUSES)if(h.shop)SHOPS.push({h,e:h.shop,open:false,cust:0,who:null});const sv=B.d,m0=B.m.clone();B.d={};B.m.identity();
 for(let i=0;i<7;i++)B.box('wood',-3+.43+i*.857,.72,0,.835,1.44,.05,tint(rng(i+5),.12));B.box('wood',0,.22,.035,6,.10,.03,[.7,.6,.5]);B.box('wood',0,1.2,.035,6,.10,.03,[.7,.6,.5]);B.box('iron',0,.72,.05,.10,.14,.06,[.3,.3,.3]);const L=Object.values(B.d);SHUT=L.map(b=>{const m=new THREE.InstancedMesh(rawGeo(b),M[b.mat],SHOPS.length*3);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m});B.d=sv;B.m.copy(m0)}
function stepShops(dt){if((shopT-=dt)>0)return;shopT=.8;let k=0;const put=(h,lx,lz,ry,sx,sy,y)=>{const[x,z]=h.at(lx,lz);_p.set(x,h.fy+y,z);_e.set(0,h.yaw+ry,0,'YXZ');_s.set(sx/6,sy/1.44,1);_m.compose(_p,_q.setFromEuler(_e),_s);for(const m of SHUT)m.setMatrixAt(k,_m);k++};
 for(const s of SHOPS){const n=s.who;s.open=!!n&&!!n.here&&n.here.k=='work';s.e.open=s.open;if(!s.open){const h=s.h;put(h,0,.96,0,h.w-.35,h.gh-.95,.55);for(const q of[-1,1])put(h,q*(h.w/2-.18),.5,PI/2,.94,h.gh-.95,.55)}}for(const m of SHUT){m.count=k;m.instanceMatrix.needsUpdate=true}_s.setScalar(1)}
/* 8. Who lives here */
function people(){const r=rng(230);streetsReady();openGround();addresses();placesReady();shopsReady();doorsReady();
 const body=(p,A)=>{const o={};if(p.job=='mil')Object.assign(o,{shirt:[.10,.14,.20],pants:[.09,.12,.17],acc:[.05,.06,.09]});if(p.job=='cevap')Object.assign(o,{shirt:SHIRT[0],acc:[.10,.10,.11]});if(p.job=='kaz')Object.assign(o,{shirt:SHIRT[0],acc:[.09,.06,.05]});const n=addNPC(p.type,{r,x:A.pl.x,z:A.pl.z,role:{mil:'officer',imam:'imam',kaz:'smith',cevap:'cook',skak:'diver',putn:'tourist',skola:p.age<14?'kid':'towns'}[p.job]||'towns',...o});n.id=p.id;BYID[p.id]=n;n.type0=n.type;n.home=A.pl;n.home.a=A;n.out=false;p.at=[n.x,0,n.z];
   let b=null,bd=1e9;const w=[.9,1.1,1,1,1,1.2,1.2,3];PL.exits.forEach((e,i)=>{const d=Math.hypot(e.x-n.x,e.z-n.z)*w[i]*(.6+.8*r());if(d<bd){bd=d;b=e}});n.exit=b;return n};
 const job=(n,k,pl,x)=>{n.job={k,pl,...x}};
 const need=[];const street=(st,no)=>ADDR.find(a=>a.st==st&&!a.head&&!a.h.shop&&(no===undefined||a.no>=no));const set=(a,H)=>{if(a){a.head=H}};
 const near=(x,z,k=0)=>ADDR.filter(a=>!a.h.shop&&!a.head&&!a.you).sort((a,b)=>Math.hypot(a.pl.x-x,a.pl.z-z)-Math.hypot(b.pl.x-x,b.pl.z-z))[k];
 // your own door first: a room to let near the old bridge
 const mine=ADDR.find(a=>a.h.mine)||near(26,16);mine.you=1;HOMEA.a=mine;if(ROOM){const R=ROOM,y=R.y+.035;mine.door.mine=1;mine.pl=place('home',...R.at(R.sx,R.z1-.7),{y,in:1,door:mine.door,yaw:mine.h.yaw,via:[[...R.at(R.sx,R.z1+.7),y],[...R.at(R.bx,-1.4),y],[...R.at(R.bx,.8)]]})}
 set(near(30,-140),{type:'imam',job:'imam',fam:'a'});set(near(-70,-20),{type:'worker',job:'ink'});set(near(-39,12),{type:'smith',job:'cevap',at:'cook',fam:'a'});KIOSKS.forEach((k,i)=>set(near(k.x,k.z),{type:i?'lady':'worker',job:'trafik',at:i}));for(let i=0;i<3;i++)set(near([60,-50,40][i],[-40,-30,60][i]),{type:'officer',job:'mil',at:i});for(let i=0;i<5;i++)set(near(-36,-10+i*3),{type:i%2?'lad2':'lad',job:'skak',age:17+i*2,at:i});
 for(const A of ADDR){if(A.h.shop){const k=A.h.shop.type;A.head=k=='copper'?{type:'smith',job:'kaz'}:{type:['worker','elder','mum','coat'][r()*4|0],job:TRADES[k]?.job||(k=='cafe'?'kaf':'trg')};if(A.head.type=='elder')A.head.age=62+r()*8|0}
  const F=makeHousehold(WORLD,A.hid,A.label,{head:A.head,fam:A.head&&A.head.fam});A.fam=F.map(p=>p.id);const B_=F.map(p=>body(p,A)),n=B_[0],H=A.head;if(!H)continue;const h=A.h;
  if(h.shop){const c=h.shop.type=='copper',x0=-h.w/2+.35,W=h.w-1.1,lx=c?x0+W*.35:x0+.1+W*.31,s=SHOPS.find(q=>q.h==h);s.who=n;h.shop.owner=n.id;h.shop.name=A.label;job(n,'shop',place('work',...h.at(lx,c?-.9:-.62),{y:h.fy+(c?.40:.02),yaw:h.yaw,pose:c?3:H.type=='elder'?0:1,sit:c,via:[[...h.at(h.dx,-.95),h.fy+.03],[...h.at(h.dx,1.25)]],shop:s}));}
  else if(H.job=='cevap')job(n,'cook',PL.cook);else if(H.job=='trafik'){const k=KIOSKS[H.at];job(n,'kiosk',place('work',k.x-Math.sin(k.yaw)*1.0,k.z-Math.cos(k.yaw)*1.0,{in:1,via:[[k.x-Math.sin(k.yaw)*1.9,k.z-Math.cos(k.yaw)*1.9]]}));k.who=n.id}
  else if(H.job=='mil'){ent(n).shift=H.at;job(n,'mil',place('patrol',88.6,-36.5,{yaw:1.2}))}else if(H.job=='imam')job(n,'imam',null);else if(H.job=='ink')job(n,'ink',null);else if(H.job=='skak'){job(n,'skak',place('dive',0,1.2,{}),{dive:H.at==0});if(H.at==0){DIV=n;n.t=0;n.st='stand'}}}
 // visitors sleep at the hotel across town and come in by the high street
 const hotel={st:'Hotel Neretva',label:'Hotel Neretva',hid:'hotel',fam:[],pl:PL.exits[2]};for(let i=0;i<9;i++){const p=WORLD.add(makePerson(WORLD,'hotel/'+(i+1),i%3==2?'girl':'tourist','tourist',{job:'putn',home:'Hotel Neretva, room '+(11+i)}));p.type=i%3==2?'girl':'tourist';const A={...hotel,pl:place('home',i%2?96:-199,i%2?-189:38,{in:1,ed:1})};A.step=A.pl;const n=body(p,A)}
 ownThings();crowdMaterial()}
