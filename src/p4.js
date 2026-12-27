/* ───────── 4. Landmarks ───────── */
const deckY=x=>19.95-2.65*Math.pow(Math.min(1,Math.abs(x)/18.5),1.4);       // crown of the Stari Most deck
const deckK=z=>16.2-1.4*Math.pow(Math.min(1,Math.abs(z-50)/8),1.4);          // Kriva Ćuprija
const tint=(r,a=.12,base=1)=>{const k=base*(1-a+2*a*r()),w=(r()-.5)*.05;return[k*(1+w),k,k*(1-w)]};
const TV3=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
function hip(w,d,ov,pitch,mat='slab',n=6,r=Math.random,ridge=.32){ // stepped courses give the roof its real stone edge
 const A=w/2+ov,Bb=d/2+ov,K=Math.min(A,Bb),lip=mat=='slab'?.075:.035;const S=[[1,1],[0,0]];
 for(let i=0;i<n;i++){const k0=K*i/n,k1=K*(i+1)/n*(i==n-1?1:1.0),y0=k0*pitch+lip,y1=k1*pitch+(i==n-1?lip:0);const a0=A-k0,b0=Bb-k0,a1=A-k1,b1=Bb-k1;const sl=Math.hypot(1,pitch),q=k=>k*sl;
  const P=[[-a0,b0,a0,b0,a1,b1,-a1,b1],[a0,b0,a0,-b0,a1,-b1,a1,b1],[a0,-b0,-a0,-b0,-a1,-b1,a1,-b1],[-a0,-b0,-a0,b0,-a1,b1,-a1,-b1]];
  P.forEach((p,s)=>{const c=tint(r,.07),L=s%2?b0:a0,l=s%2?b1:a1;B.quad(mat,[p[0],y0,p[1]],[p[2],y0,p[3]],[p[4],y1,p[5]],[p[6],y1,p[7]],c,[-L+s*3.3,q(k0),L+s*3.3,q(k0),l+s*3.3,q(k1),-l+s*3.3,q(k1)]);B.quad(mat,[p[0],y0-lip-(i?0:.06),p[1]],[p[2],y0-lip-(i?0:.06),p[3]],[p[2],y0,p[3]],[p[0],y0,p[1]],TV3(c,.8))})}
 B.quad('wood',[-A,-.02,-Bb],[A,-.02,-Bb],[A,-.02,Bb],[-A,-.02,Bb],[.8,.8,.8]);
 if(ridge){const L=A-K,Z=Bb-K,H=K*pitch+lip;B.box(mat,0,H+.03,0,L*2+ridge,.13,Z*2+ridge,[.95,.95,.92])}
 return K*pitch;
}
function humpback(p){ // single-span bridge along local x
 const{a,rise,spring,th,W,deck,ext,base,par,rib}=p,r=rng(1566),N=Math.round(a*3.6)*1;
 const F=(s,mat,A,Bq,C,D,col)=>s>0?B.quad(mat,A,Bq,C,D,col):B.quad(mat,Bq,A,D,C,col);
 const pt=(t,o)=>[-(a+o)*Math.cos(t),spring+(rise+o)*Math.sin(t)],ex=x=>Math.abs(x)<a+th?spring+(rise+th)*Math.sqrt(1-(x/(a+th))**2):spring;
 for(let i=0;i<N;i++){const t0=PI*i/N,t1=PI*(i+1)/N,A=pt(t0,0),Bq=pt(t1,0),C=pt(t1,th),D=pt(t0,th),c=tint(r,.10,1.04);
  B.quad('ashlar',[...A,-W],[...Bq,-W],[...Bq,W],[...A,W],TV3(c,.95));
  for(const s of[1,-1]){const z=s*W,zi=s*(W-.12);F(s,'ashlar',[...A,z],[...Bq,z],[...C,z],[...D,z],c);F(s,'ashlar',[...D,z],[...C,z],[...C,zi],[...D,zi],c);
   const j=.012;F(s,'iron',[A[0],A[1],z+s*.002],[A[0]+j*2,A[1],z+s*.002],[D[0]+j*2,D[1],z+s*.002],[D[0],D[1],z+s*.002],[.35,.33,.3])}}
 const X=[];const step=.6;for(let x=-ext;x<=ext+1e-4;x+=ext*2/Math.round(ext*2/step))X.push(x);
 const sweep=(mat,prof,col,rr)=>{for(let i=0;i<X.length-1;i++){const x0=X[i],x1=X[i+1],y0=deck(x0),y1=deck(x1),c=rr?TV3(col,.93+.12*h2(i>>1,rr)):col;for(const s of[1,-1])for(let k=0;k<prof.length-1;k++){const[p,q]=[prof[k],prof[k+1]];F(s,mat,[x0,y0+p[1],s*p[0]],[x1,y1+p[1],s*p[0]],[x1,y1+q[1],s*q[0]],[x0,y0+q[1],s*q[0]],c)}}};
 for(let i=0;i<X.length-1;i++){const x0=X[i],x1=X[i+1],y0=deck(x0),y1=deck(x1);for(const s of[1,-1]){const z=s*(W-.12),b0=Math.abs(x0)>a+th?base:ex(x0),b1=Math.abs(x1)>a+th?base:ex(x1);F(s,'ashlar',[x0,b0,z],[x1,b1,z],[x1,y1-.2,z],[x0,y0-.2,z],W1)}
  B.quad('pave',[x0,y0,W],[x1,y1,W],[x1,y1,-W],[x0,y0,-W],[1.06,1.04,1]);
  if(rib&&i%1==0){const m=(x0+x1)/2,y=deck(m);B.tilt(m,y,0,0,0,Math.atan2(y1-y0,x1-x0),()=>B.box('ashlar',0,.005,0,.17,.075,W*2-.3,[1.0,.97,.92],'d'))}}
 if(p.cornice){sweep('ashlar',[[W-.12,-.70],[W+.03,-.66],[W+.08,-.50],[W-.12,-.48]],[1.05,1.02,.97],1);sweep('ashlar',[[W-.12,-.44],[W+.10,-.40],[W+.20,-.24],[W+.20,-.16],[W-.1,-.12]],[1.1,1.06,1],2)}
 if(par)sweep('ashlar',[[W-.12,-.14],[W+.12,-.14],[W+.12,par-.10],[W+.15,par-.10],[W+.15,par],[W-.15,par],[W-.15,par-.10],[W-.12,par-.10],[W-.12,0]],[1.08,1.05,1],3);
 for(const s of[1,-1]){const L=ext-a;B.box('ashlar',s*(a+L/2),(base-5+spring)/2,0,L,spring-base+5,W*2,W1);B.box('ashlar',s*(a+L/2-.08),spring-.05,0,L+.16,.32,W*2+.3,[1.08,1.05,1])}
}
// thick wall with an arched way through it; local z is the direction of travel
function gate(w,th,aw,spring,rise,top,o={}){const c=o.col||W1,m=o.mat||'ashlar',b=o.base??-1,pw=(w-aw)/2;for(const s of[1,-1])B.box(m,s*(aw/2+pw/2),(b+spring)/2,0,pw,spring-b,th,c,'t');
 B.archFace(m,-aw/2,aw/2,spring,rise,top,th/2,c,0,14,th);B.archFace(m,-aw/2,aw/2,spring,rise,top,-th/2,c,1,14);
 for(const s of[1,-1])B.box(m,s*(aw/2+pw/2),(spring+top)/2,0,pw,top-spring,th,c);
 B.box(m,0,top+.12,0,w+.3,.26,th+.3,[1.06,1.03,.98])}
function gateSolid(x,z,yaw,w,th,aw){const pw=(w-aw)/2;for(const s of[1,-1]){const o=s*(aw/2+pw/2);solidBox(x+Math.cos(yaw)*o,z-Math.sin(yaw)*o,yaw,pw/2,th/2)}}
function lantern(x,y,z,yaw,wall=1){B.at(x,y,z,yaw,()=>{if(wall){B.rod('iron',[0,.32,0],[0,.32,.5],.018);B.rod('iron',[0,.05,0],[0,.30,.38],.012);B.at(0,0,.5,0,lampHead)}else lampHead()});
 const wx=x+(wall?Math.sin(yaw)*.5:0),wz=z+(wall?Math.cos(yaw)*.5:0);const e=B.m.elements;LAMPS.push(new V3(e[0]*wx+e[4]*y+e[8]*wz+e[12],e[1]*wx+e[5]*y+e[9]*wz+e[13],e[2]*wx+e[6]*y+e[10]*wz+e[14]))}
function lampHead(){B.lathe('lamp',0,-.16,0,[[.075,0],[.115,.30]],6,W1,0,2*PI,1);B.lathe('iron',0,.14,0,[[.15,0],[.10,.08],[.02,.16],[0,.2]],6);B.cyl('iron',0,-.2,0,.05,.085,.05,6);for(let i=0;i<6;i++){const a=i*PI/3;B.rod('iron',[Math.sin(a)*.078,-.16,Math.cos(a)*.078],[Math.sin(a)*.118,.14,Math.cos(a)*.118],.007,W1,3)}}
function winUnit(x,y,w,h,z,o,r){ // glass, frame, bars, sill, shutters; sits in an opening of the wall
 const lit=[o.dark?0:r(),r(),r()],f=o.frame||[.55,.5,.45],q=z-.13;B.quad('glass',[x,y,q],[x+w,y,q],[x+w,y+h,q],[x,y+h,q],lit);
 const t=.06;const D0=B.fine;B.fine=D0||1;B.box('wood',x+t/2,y+h/2,q+.03,t,h,.07,f,'bltd');B.box('wood',x+w-t/2,y+h/2,q+.03,t,h,.07,f,'brtd');B.box('wood',x+w/2,y+t/2,q+.03,w,t,.07,f,'bdlr');B.box('wood',x+w/2,y+h-t/2,q+.03,w,t,.07,f,'btlr');
 B.box('wood',x+w/2,y+h/2,q+.03,.045,h,.05,f,'btd');if(h>.9)B.box('wood',x+w/2,y+h*.64,q+.03,w,.04,.05,f,'blr');B.fine=D0;
 B.fine=D0||1;if(o.sill!==0)B.box(o.sillM||'wood',x+w/2,y-.04,z+.04,w+.2,.08,.2,o.sillM?W1:f,'b');
 if(o.bars)for(let i=1;i<5;i++)B.rod('iron',[x+w*i/5,y,z-.03],[x+w*i/5,y+h,z-.03],.011,[.5,.5,.5],4);B.fine=D0;
 if(o.shut){const sw=w/2,op=o.closed?0:1;for(const s of[-1,1])B.at(x+(s<0?0:w),y,z+.03,op?s*(.10+r()*.35):-s*2.95*0,()=>{const cx=s*sw/2*(op?1:-1);B.box('wood',cx,h/2,.02,sw,h,.035,o.shut,'td');B.fine=D0||1;for(const v of[.2,.8])B.box('wood',cx,h*v,.05,sw-.04,.07,.02,TV3(o.shut,.85),'blrd');B.fine=D0})}
}
function landmarks(){
 const r=rng(1557);
 // Stari Most: 28.7 m span, 12.02 m rise from springers 6.53 m above the summer water, just under 4 m wide
 humpback({a:14.35,rise:12.02,spring:6.53,th:.8,W:1.98,deck:deckY,ext:19,base:6.4,par:.92,cornice:1,rib:1});
 for(const sx of[1,-1])for(const sz of[1,-1]){B.box('quay',sx*20.4,7.4,sz*5.9,8.2,19.2,8.0,[.98,.96,.92]);solidBox(sx*20.4,sz*5.9,0,4.1,4,-9,16.6);if(sz>0)solidBox(sx*17,0,0,2.6,2,-9,13)}
 railing();
 // Halebija, west
 B.at(-21.6,0,-7.6,0,()=>{for(const[y0,y1,s]of[[-3,12,9.4],[12,30,8.8]]){B.at(0,0,0,0,()=>{for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>{const ops=y0>0?[{x0:-.35,x1:.35,y0:18.2,y1:19.6,dep:.6},{x0:-2.4,x1:-1.7,y0:23.5,y1:25,dep:.6},{x0:1.7,x1:2.4,y0:23.5,y1:25,dep:.6},{x0:-.4,x1:.4,y0:26.6,y1:28.2,dep:.6}]:[];B.wall('ashlar',-s/2,s/2,y0,y1,s/2,ops,[.96,.94,.9]);for(const o of ops)B.quad('glass',[o.x0,o.y0,s/2-.55],[o.x1,o.y0,s/2-.55],[o.x1,o.y1,s/2-.55],[o.x0,o.y1,s/2-.55],[r()*.8,r(),r()])})})}
  B.box('ashlar',0,12,0,9.6,.35,9.6,[1.05,1.02,.97]);B.box('ashlar',0,29.9,0,9.2,.3,9.2,[1.05,1.02,.97]);B.at(0,30.1,0,0,()=>hip(8.8,8.8,.45,.62,'slab',9,r,.4))});
 solidBox(-21.6,-7.6,0,4.7,4.7);
 // Tara, east: the round one, once the powder store
 B.at(21.4,0,10.2,0,()=>{B.lathe('ashlar',0,-3,0,[[6.0,0],[5.75,13],[5.75,13.3],[5.6,13.35],[5.5,29]],36,[.97,.95,.9]);B.lathe('ashlar',0,25.6,0,[[5.5,0],[5.8,.2],[5.8,.55],[5.4,.6]],36,[1.05,1.02,.96]);
  for(let i=0;i<9;i++){const a=i*2*PI/9+.2;B.at(Math.sin(a)*5.5,21+(i%3)*1.6,Math.cos(a)*5.5,a,()=>{B.box('ashlar',0,.55,0,1.0,1.5,.22,[1.05,1.02,.97],'b');B.quad('glass',[-.22,0,.13],[.22,0,.13],[.22,1.1,.13],[-.22,1.1,.13],[r()*.8,r(),r()])})}
  const pr=[];for(let k=0;k<9;k++){const R=6.0*(1-k/9),R1=6.0*(1-(k+1)/9);pr.push([R,k*.42+.02],[R,k*.42+.10],[R1,(k+1)*.42])}B.lathe('slab',0,26.2,0,pr,18,W1,0,2*PI,1)});
 solidPost(21.4,10.2,5.9);
 // gatehouses at both ends
 B.at(-22.4,17.1,0,PI/2,()=>{gate(5.6,3.2,3.3,2.0,1.65,5.2);B.at(0,5.4,0,0,()=>hip(5.6,3.2,.4,.55,'slab',4,r))});gateSolid(-22.4,0,PI/2,5.6,3.2,3.3);
 B.at(21,17.1,0,PI/2,()=>{gate(7.4,2.6,3.3,2.0,1.65,4.8);B.at(0,5,0,0,()=>hip(7.4,2.6,.4,.55,'slab',4,r))});gateSolid(21,0,PI/2,7.4,2.6,3.3);
 lantern(-20.7,19.5,2.2,PI/2);lantern(19.6,19.5,-2.2,-PI/2);lantern(-24.1,19.5,2.2,-PI/2);lantern(22.4,19.5,-2.2,PI/2);
 // keeper's house on the south-west quay, guardhouse north-east
 // Kriva Ćuprija, the little rehearsal
 B.at(-92,0,50,PI/2,()=>humpback({a:4.28,rise:4.15,spring:11.4,th:.45,W:1.35,deck:x=>deckK(50+x),ext:8.2,base:11,par:.42,rib:1}));
 mosque();smallMosque();clockTower();church();
}
function domeP(R,k=1,n=12){const p=[];for(let i=0;i<=n;i++){const a=i/n*PI/2;p.push([Math.cos(a)*R,Math.sin(a)*R*k])}return p}
const alem=(y,s=1)=>{B.rod('copper',[0,y-.2,0],[0,y+1.3*s,0],.03*s,[.95,.72,.3]);B.lathe('copper',0,y+.1,0,[[0,0],[.16*s,.14*s],[0,.3*s]],8,[.95,.72,.3]);B.lathe('copper',0,y+.55*s,0,[[0,0],[.1*s,.1*s],[0,.2*s]],8,[.95,.72,.3]);const n=12;for(let i=0;i<n;i++){const a=-.9+i/n*4.94,b=-.9+(i+1)/n*4.94;B.rod('copper',[Math.cos(a+PI)*.2*s,y+1.45*s+Math.sin(a+PI)*.2*s,0],[Math.cos(b+PI)*.2*s,y+1.45*s+Math.sin(b+PI)*.2*s,0],.025*s,[.95,.72,.3],4)}};
const LEAD=[.40,.44,.46];
function minaret(h1,R,sc=1){B.box('ashlar',0,h1/2-1,0,R*2.5,h1+2,R*2.5,[1,.98,.94]);B.lathe('ashlar',0,h1,0,[[R*1.55,0],[R*1.05,1.6],[R,1.7],[R*.94,16*sc]],12,[1.05,1.03,.98],0,2*PI,1);const y=h1+16*sc;const p=[[R*.94,0]];for(let i=0;i<4;i++){const q=R*(1.02+.2*(i+1));p.push([q,i*.28+.02],[q,i*.28+.26])}p.push([R*1.95,1.15],[R*1.95,1.3],[R*.8,1.32]);B.lathe('ashlar',0,y,0,p,12,[1.08,1.05,1],0,2*PI,1);
 B.lathe('ashlar',0,y+1.3,0,[[R*1.8,0],[R*1.8,.95],[R*1.9,.95],[R*1.9,1.08],[R*1.7,1.08],[R*1.7,0]],12,[1.08,1.05,1],0,2*PI,1);B.lathe('ashlar',0,y+1.2,0,[[R*.78,0],[R*.76,4.6*sc],[R*.95,4.7*sc],[R*.95,5*sc]],12,[1.05,1.03,.98],0,2*PI,1);{const f=B.fine;B.fine=4;for(let i=0;i<14;i++){const a=i/14*2*PI;B.lathe('lamp',Math.sin(a)*R*1.95,y+2.45,Math.cos(a)*R*1.95,[[0,0],[.05,.06],[0,.13]],6,[.55,0,0])}B.fine=f}B.lathe('lead',0,y+1.2+5*sc,0,[[R*1.05,0],[R*.62,1.9*sc],[.06,5*sc]],12,LEAD);B.at(0,y+1.2+10*sc,0,.5,()=>alem(0,.9))}
// the bridge's original iron railing: forged posts leaded into the parapet, two rails and a hand rail, following the hump
function railing(){const c=[.30,.29,.28],c2=[.44,.40,.36];for(const s of[1,-1]){const z=s*1.90;let p=null;const n=26;for(let i=0;i<=n;i++){const x=mix(-18.4,18.4,i/n),y=deckY(x)+.92,k=.016;
   B.box('iron',x,y+.27,z,k*2,.56,k*2,c);B.box('ashlar',x,y+.008,z,.10,.022,.10,[.8,.78,.74],'d');B.rod('iron',[x,y+.30,z-s*.012],[x,y+.012,z-s*.115],.010,c,4);B.lathe('iron',x,y+.555,z,[[0,0],[.024,.012],[.026,.028],[.014,.046],[0,.052]],7,c);
   const q=[x,y,z];if(p){for(const[h,r]of[[.20,.010],[.38,.010],[.53,.016]])B.rod('iron',[p[0],p[1]+h,z],[x,y+h,z],r,h>.5?c2:c,5)}p=q}}}
function mosque(){const r=rng(1618),H=8.8,S=6.2,D=.95,I=S-D,wc=[1.05,1.03,.98],pl=[1.02,1.0,.95]; // Koski Mehmed-pašina džamija
 B.at(MQ.x,16.95,MQ.z,MQ.yaw,()=>{ // local +z is the entrance, -z the mihrab
  for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>{const door=k==0,mih=k==2,ops=[];if(door)ops.push({x0:-.95,x1:.95,y0:0,y1:2.95,dep:D});for(const x of[-3.9,2.7])ops.push({x0:x,x1:x+1.2,y0:1.0,y1:3.0,dep:D});for(const x of mih?[-3.6,2.9]:[-3.6,-.35,2.9])ops.push({x0:x,x1:x+.7,y0:5.2,y1:6.8,dep:D});
   B.wall('ashlar',-S,S,-2.5,H,S,ops,wc);
   ops.forEach((o,i)=>{if(door&&!i)return;const w=o.x1-o.x0,h=o.y1-o.y0,q=S-.45;for(const f of[1,-1])f>0?B.quad('stain',[o.x0,o.y0,q],[o.x1,o.y0,q],[o.x1,o.y1,q],[o.x0,o.y1,q],[r(),o.y0>2?1:0,r()],[0,0,1,0,1,1,0,1]):B.quad('stain',[o.x1,o.y0,q-.01],[o.x0,o.y0,q-.01],[o.x0,o.y1,q-.01],[o.x1,o.y1,q-.01],[r(),o.y0>2?1:0,r()],[0,0,1,0,1,1,0,1]);
    if(o.y0<2){for(let i=1;i<5;i++)B.rod('iron',[o.x0+i*.24,o.y0,S-.1],[o.x0+i*.24,o.y1,S-.1],.018,[.5,.5,.5],4);for(let i=1;i<6;i++)B.rod('iron',[o.x0,o.y0+i*.33,S-.1],[o.x1,o.y0+i*.33,S-.1],.018,[.5,.5,.5],4);B.box('ashlar',o.x0+.6,o.y1+.14,S+.03,1.6,.28,.16,[1.1,1.07,1])}
    B.at(0,0,0,PI,()=>{const m=[-(o.x0+o.x1)/2,o.y0,-I];if(o.y0<2){MOS(m[0],m[1]+h/2+.25,-I+.012,w+.75,h+1.15,3)}else MOS(m[0],m[1]+h/2,-I+.012,w+.55,h+.5,4)})});
   B.box('ashlar',0,H-.1,S+.06,S*2+.4,.35,.4,[1.1,1.07,1.02]);
   // the same wall from inside
   B.at(0,0,0,PI,()=>{const io=ops.map(o=>({x0:-o.x1,x1:-o.x0,y0:o.y0,y1:o.y1,dep:.02}));if(mih)io.push({x0:-.62,x1:.62,y0:.14,y1:3.3,dep:.02});B.wall('plaster',-I,I,0,8.0,-I,io,pl);MOS(0,.72,-I+.010,I*2,1.2,0,mih||door?[[-.98,.98]]:null);MOS(0,4.35,-I+.010,I*2,.62,1);MOS(0,7.45,-I+.010,I*2,.62,1)});
   if(door){for(const s of[-1,1])B.at(s*.93,0,I+.02,s*1.45,()=>{B.box('wood',-s*.47,1.45,0,.93,2.86,.07,[.85,.66,.48]);for(let a=0;a<3;a++)B.box('wood',-s*.47,.52+a*.92,.045,.70,.74,.03,[1.05,.80,.56]);for(let a=0;a<3;a++)B.box('wood',-s*.47,.52+a*.92,-.045,.70,.74,.03,[1.05,.80,.56])});B.box('ashlar',0,3.16,S+.05,2.7,.42,.22,[1.1,1.07,1]);for(const s of[-1,1])B.box('ashlar',s*1.12,1.45,S+.05,.32,2.95,.2,[1.1,1.07,1]);B.box('ashlar',0,.09,S-.45,1.9,.2,1.0,[1.05,1.02,.97])}
   if(mih){ // mihrab: a half-round niche under stepped muqarnas, in a painted stone frame
    B.at(0,.14,-0,PI,()=>{B.lathe('plaster',0,0,-I,[[.62,2.35],[.62,0]],16,[.92,.96,.92],PI/2,PI*1.5);for(let j=0;j<6;j++){const R=.62*(1-j*.155),y=2.35+j*.155;B.lathe('plaster',0,y,-I,[[R*.84,.155],[R*.90,.10],[R,.03],[R,0]],12,j%2?[.86,.72,.42]:[.80,.88,.84],PI/2,PI*1.5,1)}
     for(const s of[-1,1])B.box('ashlar',s*.80,1.72,-I+.06,.34,3.44,.14,[1.12,1.09,1.03]);B.box('ashlar',0,3.62,-I+.06,2.0,.46,.14,[1.12,1.09,1.03]);B.box('ashlar',0,3.93,-I+.08,2.2,.16,.20,[1.16,1.12,1.05]);MOS(0,3.62,-I+.136,1.8,.38,1);for(const s of[-1,1])MOS(s*2.0,4.0,-I+.02,1.0,1.0,s<0?5:6)})}
  });
  const fl=.17;B.box('wood',0,fl-.09,0,I*2,.18,I*2,[.8,.7,.6],'d');
  for(let i=0;i<9;i++){const z=-I+.62+i*1.12;if(z>I-.3)break;const u=[0,.5,.5,1];for(const s of[-1,1]){const w=I-.02;B.quad('mosq',[s*w/2-w/2,fl+.004,z+.55],[s*w/2+w/2,fl+.004,z+.55],[s*w/2+w/2,fl+.004,z-.55],[s*w/2-w/2,fl+.004,z-.55],i%2?[1,1,1]:[.86,.82,.80],[0,.5,1.0,.5,1.0,.75,0,.75])}}
  B.quad('slab',[-S,H,S],[S,H,S],[S,H,-S],[-S,H,-S]);
  // pendentives carry the round drum on the square room
  const y0=5.7,y1=8.0,R=I-.02;for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>{const N=8,c=[R,y0,R];for(let i=0;i<N;i++){const a=i/N*PI/2,b=(i+1)/N*PI/2,f=t=>[Math.sin(t)*R,y1,Math.cos(t)*R],g=t=>{const q=t/(PI/2);return[Math.min(R,Math.sin(t)*R*1.0+(1-Math.abs(q*2-1))*(R-Math.sin(t)*R)*.9),mix(y0,y1,.30+.70*Math.pow(Math.abs(q*2-1),1.6)),Math.min(R,Math.cos(t)*R+(1-Math.abs(q*2-1))*(R-Math.cos(t)*R)*.9)]};B.quad('plaster',f(a),f(b),g(b),g(a),[1.0,.985,.94])}});
  for(let i=0;i<64;i++){const a=i/64*2*PI,b=(i+1)/64*2*PI,e=t=>{const s=Math.sin(t),c=Math.cos(t),k=(I+.3)/Math.max(Math.abs(s),Math.abs(c));return[s*k,y1-.01,c*k]},f=t=>[Math.sin(t)*(R-.05),y1-.01,Math.cos(t)*(R-.05)];B.quad('plaster',f(a),f(b),e(b),e(a),[1,.985,.94]);B.quad('plaster',e(a),e(b),f(b),f(a),[1,.985,.94])}
  B.lathe('mosq',0,y1,0,[[R,2.65],[R,0]],32,W1);B.lathe('ashlar',0,y1-.02,0,[[R-.02,.22],[R-.12,.20],[R-.14,.06],[R+.02,0]],32,[1.1,1.07,1.0]);B.lathe('domein',0,y1+2.6,0,domeP(R,.88,14).reverse(),32,W1);
  B.lathe('ashlar',0,H,0,[[6.35,0],[6.2,.25],[6.0,.3],[6.0,2.2],[6.25,2.3],[6.25,2.55],[5.8,2.6]],8,[1.06,1.03,.98],PI/8,PI/8+2*PI,1);
  for(let i=0;i<8;i++){const a=i*PI/4;B.at(Math.sin(a)*5.56,H+.6,Math.cos(a)*5.56,a,()=>{B.quad('stain',[-.35,0,.03],[.35,0,.03],[.35,1.3,.03],[-.35,1.3,.03],[r(),1,r()],[0,0,1,0,1,1,0,1]);B.box('ashlar',0,1.38,.03,.95,.16,.12,[1.1,1.07,1],'b')});B.at(Math.sin(a)*(R-.03),y1+1.0,Math.cos(a)*(R-.03),a+PI,()=>B.quad('stain',[-.35,0,.0],[.35,0,.0],[.35,1.3,.0],[-.35,1.3,.0],[r(),1,r()],[0,0,1,0,1,1,0,1]))}
  B.lathe('lead',0,H+2.55,0,domeP(5.75,.86,16),32,LEAD);for(let i=0;i<16;i++){const a=i*PI/8;for(let j=0;j<8;j++){const p=k=>{const t=k/8*PI/2;return[Math.sin(a)*Math.cos(t)*5.77,H+2.55+Math.sin(t)*5.77*.86,Math.cos(a)*Math.cos(t)*5.77]};B.rod('lead',p(j),p(j+1),.035,TV3(LEAD,.9),4)}}
  B.at(0,H+7.45,0,0,()=>alem(0,1.2));
  // minber, to the right of the mihrab
  B.at(2.95,fl,0,0,()=>{const w=.92,z0=-1.35,z1=-I+.1,n=9,c=[1.12,1.09,1.02],top=2.35;for(let i=0;i<n;i++){const z=mix(z0,z1+.95,i/n),y=(i+1)*top/n;B.box('ashlar',0,y/2,z-(z0-z1-.95)/n/2,w-.12,y,(z0-z1-.95)/n+.01,c,'d')}B.box('ashlar',0,top/2,z1+.46,w-.12,top,.98,c,'d');
   for(const s of[-1,1]){const x=s*w/2,q=[[x,0,z0],[x,0,z1],[x,top+.75,z1],[x,top+.75,z1+.95],[x,.75,z0]];s>0?(B.quad('ashlar',q[0],q[1],q[2],q[3],c),B.quad('ashlar',q[0],q[3],q[4],q[4],c)):(B.quad('ashlar',q[1],q[0],q[3],q[2],c),B.quad('ashlar',q[3],q[0],q[4],q[4],c));B.rod('ashlar',[x,.78,z0],[x,top+.78,z1+.95],.05,c,6);for(let i=0;i<4;i++)B.box('plaster',x+s*.006,.55+i*.12,mix(z0-.5,z1+.6,i/3),.012,.42+i*.22,.42,i%2?[.62,.72,.66]:[.80,.62,.34]);B.box('ashlar',x*.94,1.25,z0+.04,.12,2.5,.12,c);B.box('ashlar',x*.94,top+1.1,z1+.92,.09,2.2,.09,c);B.box('ashlar',x*.94,top+1.1,z1+.08,.09,2.2,.09,c)}
   B.archFace('ashlar',-w/2,w/2,1.95,.40,2.62,z0+.09,c,0,12,.10);B.box('ashlar',0,2.68,z0+.04,w+.16,.12,.2,c);B.at(0,top+2.25,z1+.5,0,()=>{B.box('ashlar',0,0,0,w+.1,.12,1.05,c);B.lathe('lead',0,.06,0,[[.60,0],[.36,.7],[.05,1.55]],8,[.32,.46,.40],PI/8,PI/8+2*PI,1);alem(1.6,.4)})});
  // mahfil, the timber gallery over the entrance, and what stands about the room
  {const w=[.80,.62,.45],y=3.35;for(const s of[-1,1]){B.box('wood',s*3.35,y,I-1.05,3.7,.12,2.1,w);for(const q of[1.62,5.0])B.box('wood',s*q,(y+fl)/2,I-2.05,.13,y-fl,.13,w);B.box('wood',s*3.35,y+.92,I-2.06,3.7,.07,.09,w);for(let i=0;i<19;i++)B.box('wood',s*(1.55+i*.2),y+.48,I-2.06,.045,.84,.045,w,'td')}B.box('wood',0,y+.02,I-.55,3.2,.10,1.1,w);
   B.lathe('wood',-3.9,fl,-I+1.0,[[.34,0],[.34,.9],[.42,.95],[.42,1.5],[.40,1.5]],8,[.9,.66,.44],PI/8,PI/8+2*PI,1);
   for(const[x,z]of[[-4.7,-2.2],[-4.7,.2],[4.75,.6]]){B.at(x,fl,z,.3,()=>{for(const s of[-1,1])B.tilt(0,.2,0,0,0,s*.75,()=>B.box('wood',0,0,0,.03,.52,.30,[.8,.55,.35]));B.box('sign',0,.40,0,.30,.04,.24)})}
   B.at(-I+.08,2.15,1.2,PI/2,()=>{B.box('wood',0,0,.06,.42,.95,.18,[.55,.35,.22]);B.tilt(0,.18,.16,PI/2,0,0,()=>B.cyl('plaster',0,0,0,.15,.15,.012,18,[1.1,1.08,1]))})}
  // brass chandelier on a long chain
  B.rod('iron',[0,14.9,0],[0,4.4,0],.012,[.7,.6,.4],4);for(const[R2,y,n]of[[1.55,3.55,16],[.95,3.95,10]]){let p=null;for(let i=0;i<=24;i++){const a=i/24*2*PI,q=[Math.sin(a)*R2,y,Math.cos(a)*R2];if(p)B.rod('copper',p,q,.018,[.95,.72,.3],5);p=q}for(let i=0;i<n;i++){const a=i/n*2*PI;B.lathe('lamp',Math.sin(a)*R2,y+.04,Math.cos(a)*R2,[[.02,0],[.045,.05],[.04,.10],[.0,.13]],7,[.8,.8,0]);if(i%2==0)B.rod('iron',[Math.sin(a)*R2,y,Math.cos(a)*R2],[0,4.6,0],.006,[.9,.7,.35],3)}}
  // portico of three bays, matting, and the shoes left at the door
  const C=[-5.7,-1.95,1.95,5.7],zf=S+4;for(const x of C)B.lathe('plaster',x,0,zf,[[.36,0],[.36,.16],[.24,.24],[.215,3.1],[.30,3.2],[.38,3.5],[.40,3.6]],16,[.98,.95,.89]);
  for(let i=0;i<3;i++){B.archFace('ashlar',C[i]+.2,C[i+1]-.2,3.6,1.75,6,zf+.22,[1.08,1.05,1],0,14,.44);B.archFace('ashlar',C[i]+.2,C[i+1]-.2,3.6,1.75,6,zf-.22,[1.08,1.05,1],1,14);const cx=(C[i]+C[i+1])/2;B.lathe('lead',cx,6.25,S+2,[[1.95,0],...domeP(1.8,.8,8).map(p=>[p[0],p[1]+.3])],20,LEAD);B.at(cx,7.9,S+2,0,()=>alem(0,.5))}
  for(const x of C)B.box('ashlar',x,4.8,zf,.42,2.4,.44,[1.08,1.05,1]);for(const s of[1,-1])B.at(s*5.7,0,S+2,s*PI/2,()=>{B.archFace('ashlar',-1.95,1.8,3.6,1.7,6,.2,[1.08,1.05,1],0,12,.4);B.archFace('ashlar',-1.95,1.8,3.6,1.7,6,-.2,[1.08,1.05,1],1,12)});
  B.box('ashlar',0,6.12,S+2.05,12.3,.28,4.7,[1.1,1.07,1.02]);B.box('pave',0,-.03,S+2.2,12.4,.36,4.8);for(const s of[-1,1])B.box('cloth',s*3.9,.16,S+2,3.8,.02,3.4,[.30,.10,.08]);
  for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*(1.35+r()*1.1),z=S+.25+r()*.75,a=(r()-.5)*.9,c=[[.05,.035,.03],[.13,.07,.04],[.03,.03,.035]][r()*3|0];for(const q of[-1,1])B.at(x+q*.055,.155,z,a,()=>loft('paint',[[-.12,.035,.05],[-.05,.045,.07],[.05,.05,.045],[.13,.03,.025]].map(([z,w,h])=>[[-w,0,z],[w,0,z],[w*.8,h,z],[-w*.8,h,z]].reverse()),c))}
  for(const s of[-1,1])lantern(s*1.7,3.0,S+.02,0);
  B.at(7.6,0,4.2,0,()=>{minaret(H+.4,1.06);const y=H+.4+16+1.2+1.3;for(let i=0;i<4;i++)hornSp(0,y,0,i*PI/2+.4,1.75)})
 });
 const wl=(lx,lz,hx,hz)=>{const[x,z]=mqW(lx,lz);solidBox(x,z,MQ.yaw,hx,hz)};wl(0,-S+.45,S,.5);wl(-S+.45,0,.5,S);wl(S-.45,0,.5,S);wl(-S/2-.5,S-.45,S/2-.45,.5);wl(S/2+.5,S-.45,S/2-.45,.5);wl(7.6,4.2,1.4,1.4);wl(2.95,-3.25,.5,1.95);wl(-3.9,-I+1.0,.4,.4);
 for(const x of[-5.7,-1.95,1.95,5.7]){const[a,b]=mqW(x,10.2);solidPost(a,b,.4)}for(const s of[-1,1])for(const q of[1.62,5.0]){const[a,b]=mqW(s*q,I-2.05);solidPost(a,b,.1)}
 MINARETS.push(new V3(...((p)=>[p[0],44.5,p[1]])(mqW(7.6,4.2))));
 // šadrvan, before the portico
 const[sx,sz]=mqW(0,16.4);B.at(sx,17,sz,0,()=>{B.lathe('ashlar',0,-.3,0,[[1.35,0],[1.35,1.15],[1.45,1.2],[1.45,1.32],[1.15,1.32],[1.1,.9],[0,.9]],8,[1.1,1.07,1],0,2*PI,1);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;B.box('wood',Math.sin(a)*2.3,1.35,Math.cos(a)*2.3,.16,2.9,.16,[.8,.7,.6]);B.at(Math.sin(a+PI/8)*1.42,.62,Math.cos(a+PI/8)*1.42,a+PI/8,()=>{B.rod('copper',[0,0,0],[0,0,.16],.02,[.8,.6,.3]);B.box('ashlar',0,-.45,.7,.5,.35,.35)})}
  B.lathe('wood',0,2.75,0,[[2.5,0],[2.5,.2]],8,[.7,.6,.5],PI/8,PI/8+2*PI,1);const pr=[];for(let k=0;k<6;k++)pr.push([2.95*(1-k/6),k*.27],[2.95*(1-k/6),k*.27+.07],[2.95*(1-(k+1)/6),(k+1)*.27]);B.lathe('slab',0,2.9,0,pr,8,W1,PI/8,PI/8+2*PI,1);B.at(0,4.6,0,0,()=>alem(0,.5))});solidPost(sx,sz,1.5);
 const wall=(x0,z0,x1,z1,h=1.5,y=17)=>{const L=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(-(z1-z0),x1-x0);B.at((x0+x1)/2,y,(z0+z1)/2,yaw,()=>{B.box('rubble',0,h/2-1.5,0,L,h+3,.42);B.box('slab',0,h+.05,0,L+.1,.11,.62)});solidBox((x0+x1)/2,(z0+z1)/2,yaw,L/2,.3,-9,y+h)};
 wall(36.8,-143,36.8,-129.6);wall(36.8,-125.4,36.8,-112.5);wall(36.8,-112.5,8,-110.3,1.3);wall(2.6,-140.5,2.6,-112,.85);wall(3,-140.6,30,-143.5,1.4);
 B.at(36.8,17,-127.5,PI/2,()=>{gate(4.2,.9,2.4,1.9,1.2,3.7,{mat:'rubble'});B.at(0,3.95,0,0,()=>hip(4.2,.9,.35,.6,'slab',3,r))});gateSolid(36.8,-127.5,PI/2,4.2,.9,2.4);
 for(let i=0;i<14;i++){const x=22+r()*12,z=-141+r()*3.2;B.at(x,17,z,r()*.4-.2,()=>B.tilt(0,0,0,(r()-.5)*.14,0,(r()-.5)*.16,()=>{const h=.8+r()*.7;if(i%2){B.box('ashlar',0,h/2,0,.17,h,.17,[1.12,1.1,1.05]);B.lathe('ashlar',0,h,0,[[.1,0],[.17,.08],[.2,.2],[.17,.33],[0,.42]],10,[1.12,1.1,1.05])}else B.box('ashlar',0,h/2,0,.38,h,.09,[1.12,1.1,1.05])}))}
}
const MINARETS=[];
// grey horn loudspeaker, the kind bolted to minarets in those years
function hornSp(x,y,z,a,R){B.at(x+Math.sin(a)*R,y,z+Math.cos(a)*R,a,()=>B.tilt(0,0,0,PI/2-.12,0,0,()=>{B.lathe('iron',0,-.12,0,[[.0,0],[.07,0],[.07,.14],[.045,.16],[.06,.26],[.12,.38],[.24,.50],[.25,.51]],14,[1.1,1.12,1.12]);B.lathe('iron',0,-.12,0,[[.24,.505],[.11,.38],[.05,.26],[.0,.22]],14,[.55,.56,.57])}))}
// one painted panel from the ornament sheet, facing the room; gaps leave doors and niches clear
function MOS(x,y,z,w,h,k,gap){const R=[[0,.25,1,.40],[0,.40,1,.50],0,[.0,.75,.25,1],[.25,.75,.5,1],[.5,.75,.75,1],[.75,.75,1,1]][k],rep=k<2?w/2.6:1,seg=gap?[[-w/2,gap[0][0]],[gap[0][1],w/2]]:[[-w/2,w/2]];for(const[a,b]of seg){const n=k<2?Math.max(1,Math.round((b-a)/2.6)):1;for(let i=0;i<n;i++){const p=x+mix(a,b,i/n),q=x+mix(a,b,(i+1)/n);B.quad('mosq',[p,y-h/2,z],[q,y-h/2,z],[q,y+h/2,z],[p,y+h/2,z],W1,[R[0],R[1],R[2],R[1],R[2],R[3],R[0],R[3]])}}}
function smallMosque(){B.at(-53,13.5,61.5,MQ.yaw,()=>{const r=rng(9);for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>{const ops=k==0?[{x0:-.65,x1:.65,y0:0,y1:2.3}]:[{x0:-2.6,x1:-1.7,y0:1,y1:2.5},{x0:1.7,x1:2.6,y0:1,y1:2.5}];B.wall('rubble',-4.2,4.2,-3,5.4,4.2,ops);ops.forEach((o,i)=>k==0?B.box('wood',0,1.15,4.05,1.3,2.3,.08):winUnit(o.x0,o.y0,.9,1.5,4.2,{bars:1},r))});B.at(0,5.4,0,0,()=>hip(8.4,8.4,.7,.62,'tile',8,r));B.at(-3.2,0,-3.2,0,()=>{minaret(5.6,.75,.55);for(let i=0;i<3;i++)hornSp(0,5.6+8.8+2.2,0,i*2.1,1.25)})});solidBox(-53,61.5,MQ.yaw,4.3,4.3);MINARETS.push(new V3(-53,31,61.5))}
function clockTower(){B.at(112,28.8,-62,.3,()=>{const r=rng(4);for(let k=0;k<4;k++)B.at(0,0,0,k*PI/2,()=>{const o=[{x0:-.7,x1:.7,y0:12.6,y1:14.8,dep:.5}];B.wall('rubble',-2.1,2.1,-3,16,2.1,o,[1,.98,.94]);B.box('ashlar',0,12.2,2.12,4.4,.2,.2);if(k==0){B.tilt(0,10.4,2.12,PI/2,0,0,()=>B.cyl('plaster',0,0,0,.95,.95,.08,24,[1.1,1.08,1]));B.box('iron',0,10.7,2.24,.06,.6,.02,[.1,.1,.1]);B.box('iron',.2,10.4,2.24,.42,.06,.02,[.1,.1,.1])}});B.at(0,16,0,0,()=>hip(4.2,4.2,.5,.85,'slab',7,r))});solidBox(112,-62,.3,2.2,2.2)}
function church(){B.at(138,34.4,10,-PI/2,()=>{const r=rng(1873),c=[1.02,1,.95];for(let k=0;k<2;k++)B.at(0,0,0,k*PI+PI/2,()=>{const o=[];for(let i=0;i<4;i++)o.push({x0:-8+i*4.4,x1:-6.9+i*4.4,y0:3,y1:6.6});B.wall('ashlar',-10,10,-3,9.4,6,o,c);o.forEach(q=>B.quad('glass',[q.x0,q.y0,5.8],[q.x1,q.y0,5.8],[q.x1,q.y1,5.8],[q.x0,q.y1,5.8],[r()*.6,.5,r()]))});for(const s of[1,-1])B.at(0,0,s*10,s>0?0:PI,()=>{B.wall('ashlar',-6,6,-3,9.4,0,s>0?[{x0:-1.2,x1:1.2,y0:0,y1:3.8}]:[],c);if(s>0)B.box('wood',0,1.9,-.25,2.4,3.8,.1)});
  B.at(0,9.4,0,0,()=>hip(12,20,.4,.42,'tile',6,r));const dr=(x,z,R,h,y)=>{B.lathe('ashlar',x,y,z,[[R,0],[R,h],[R*1.1,h+.1],[R*1.1,h+.35]],8,c,0,2*PI,1);B.lathe('lead',x,y+h+.3,z,domeP(R*1.05,1,10),20,[.36,.46,.42]);const Y=y+h+.3+R*1.05;B.box('copper',x,Y+.7,z,.07,1.5,.07,[.95,.75,.3]);B.box('copper',x,Y+.95,z,.6,.07,.07,[.95,.75,.3])};
  dr(0,0,3,3.4,10.4);for(const a of[-1,1])for(const b of[-1,1])dr(a*4,b*5.6,1.3,2.6,10);B.box('ashlar',0,9,11.6,4.2,24,4.2,c);dr(0,11.6,1.9,2.6,21)});solidBox(138,10,0,12.5,6.3);solidBox(126.4,10,0,2.2,2.2)}
