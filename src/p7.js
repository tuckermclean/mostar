/* ───────── 7. Townspeople ───────── */
const MQ={x:20,z:-122,yaw:-2.409,c:Math.cos(-2.409),s:Math.sin(-2.409),y:17.12}; // Koski Mehmed-pašina, turned so the mihrab faces Mecca (bearing 138°)
U.uMq.value.set(MQ.x,MQ.z,MQ.c,MQ.s);
const mqW=(lx,lz)=>[MQ.x+MQ.c*lx+MQ.s*lz,MQ.z-MQ.s*lx+MQ.c*lz], mqL=(x,z)=>{const dx=x-MQ.x,dz=z-MQ.z;return[MQ.c*dx-MQ.s*dz,MQ.s*dx+MQ.c*dz]};
const inMosque=(x,z,y=17)=>{const[l,m]=mqL(x,z);return Math.abs(l)<5.32&&Math.abs(m)<5.45&&y>15};
function floorAt(x,z,yr=1e9){let y=gH(x,z);if(Math.abs(x)<19&&Math.abs(z)<2.0){const d=deckY(x);if(yr>d-2.2)y=Math.max(y,d)}if(Math.abs(x+92)<1.4&&Math.abs(z-50)<8.2){const d=deckK(z);if(yr>d-1.6)y=Math.max(y,d)}if(Math.abs(x-MQ.x)<16&&Math.abs(z-MQ.z)<16){const[l,m]=mqL(x,z);if(Math.abs(l)<6.3&&m>-6.3&&m<10.9)y=Math.max(y,MQ.y)}return y}
function personGeo(o){const P=[],T=[],I=[];
 // rings [x,y,z,rx,rz,squareness]; limb id, colour slot
 const tube=(l,s,R,seg=12,open)=>{const b=P.length/3;if(!open)R=[[...R[0].slice(0,3),.001,.001],...R,[...R[R.length-1].slice(0,3),.001,.001]];const up=R[0][1]<R[R.length-1][1];R.forEach(([x,y,z,a,c,q])=>{for(let i=0;i<=seg;i++){const t=i/seg*2*PI,e=q||1,S=Math.sin(t),C=Math.cos(t);P.push(x+Math.sign(S)*Math.pow(Math.abs(S),e)*a,y,z+Math.sign(C)*Math.pow(Math.abs(C),e)*(c??a));T.push(l,s)}});for(let j=0;j<R.length-1;j++)for(let i=0;i<seg;i++){const a=b+j*(seg+1)+i,c=a+seg+1;up?I.push(a,a+1,c,a+1,c+1,c):I.push(a,c,a+1,a+1,c,c+1)}};
 const blob=(l,s,x,y,z,a,b,c,seg=8,n=5,t0=0,t1=1)=>{const R=[];for(let i=0;i<=n;i++){const t=(t0+(t1-t0)*i/n)*PI;R.push([x,y-Math.cos(t)*b,z,Math.max(.002,Math.sin(t)*a),Math.max(.002,Math.sin(t)*c)])}tube(l,s,R,seg)};
 const flat=(l,s,pts)=>{const b=P.length/3;pts.forEach(p=>{P.push(...p);T.push(l,s)});for(let i=1;i<pts.length-1;i++)I.push(b,b+i,b+i+1)};
 const F=o.fem,W=F?.90:1,bare=o.trunks,long=o.coat||o.robe,cover=o.skirt||o.robe; // anything under a long skirt is simply not built, so nothing can show through it
 for(const s of[-1,1]){const lt=s<0?1:3,ls=lt+1,x=s*.092,ps=o.shorts||bare?0:o.skirt?(o.stock?9:0):2;
  if(o.dimije){tube(lt,2,[[x*1.35,.96,0,.12,.13],[x*1.5,.80,0,.155,.16],[x*1.5,.62,0,.16,.16],[x*1.4,.48,0,.145,.145]]);tube(ls,2,[[x*1.4,.54,0,.146,.146],[x*1.35,.36,.004,.15,.148],[x*1.2,.20,.006,.12,.12],[x,.12,0,.052,.056]])}
  else if(!cover||o.shorts){tube(lt,o.shorts||bare?2:ps,[[x,.97,0,.098,.108],[x*1.04,.86,0,.099,.106],[x*1.03,.72,0,.088,.095],[x,.63,.002,o.shorts?.092:.077,o.shorts?.096:.083]]);tube(lt,ps,[[x,.67,.002,.074,.080],[x,.55,.004,.062,.068],[x,.49,.004,.060,.064]])}
  if(!o.robe&&!(o.skirt&&o.long)){const f=o.flare?1:0,t=ps==2;tube(ls,ps,[[x,.545,.004,.060,.065],[x,.46,-.002,t?.062:.056,t?.069:.060],[x,.36,-.010,t?.064:.058,t?.074:.066],[x,.24,-.008,f?.078:t?.063:.046,f?.090:t?.072:.052],[x,.12,-.002,f?.096:t?.066:.036,f?.116:t?.078:.040],...(t?[[x,.055,.004,f?.108:.068,f?.134:.084]]:[])])}
  const sh=bare?0:4;tube(ls,sh,[[x,.0,.030,.036,.110],[x,.022,.032,.043,.120],[x,.050,.022,.041,.096],[x,.085,-.012,.034,.050]],10);if(o.heel)blob(ls,4,x,.025,-.052,.024,.034,.026,6,3)}
 const top=bare?0:1,wa=F?.122:.146,hp=F?.172:.160;
 if(!o.robe&&!o.dress)tube(0,o.skirt?2:2,[[0,.83,0,hp*.92,.112],[0,.90,0,hp,.122],[0,.98,0,(hp+wa)/2+.004,.114],[0,1.035,0,wa+.006,.104]],16);
 // trunk
 const ck=o.coat||o.robe?.016:o.jacket?.012:0;
 if(!(o.jacket||long)||1)tube(0,o.jacket||long?6:top,[[0,1.0,0,wa+.006,.108],[0,1.12,.002,wa,.100],[0,1.24,F?.012:.004,.158*W,F?.122:.112],[0,1.34,.002,.182*W,.110],[0,1.41,-.006,.178*W,.090],[0,1.450,-.010,.140*W,.070],[0,1.478,-.010,.075,.060],[0,1.505,-.008,.057,.058]],16);
 if(o.jacket||long){const h=o.jacket?.86:.93;tube(0,1,[[0,h,0,hp+(o.skirt?.034:.020),o.skirt?.158:.140,.92],[0,.97,0,(hp+wa)/2+.024+ck,.130,.92],[0,1.12,0,wa+.022+ck,.120,.92],[0,1.26,.004,.176*W+ck,.130,.92],[0,1.36,0,.198*W+ck,.122,.94],[0,1.42,-.006,.190*W+ck,.100],[0,1.462,-.012,.140*W+ck*.6,.082],[0,1.492,-.020,.080,.070]],18,1);
  for(const y of[1.06,.97])blob(0,7,.004,y,.146+ck+(y<1?.006:0),.009,.009,.004,6,3)}
 else if(!bare){for(const s of[-1,1])flat(0,o.vest?6:1,s>0?[[.004,1.462,.072],[.070,1.448,.066],[.082,1.488,.030],[.022,1.500,.052]]:[[-.004,1.462,.072],[-.022,1.500,.052],[-.082,1.488,.030],[-.070,1.448,.066]]);if(!o.dress&&!o.skirt)tube(0,4,[[0,1.0,0,wa+.015,.116],[0,1.030,0,wa+.012,.113]],16,1)}
 if(o.vest)tube(0,5,[[0,.98,-.002,wa+.022,.123],[0,1.12,-.004,wa+.014,.112],[0,1.26,-.006,.176,.122],[0,1.36,-.012,.184,.114],[0,1.43,-.020,.140,.082]],16,1);
 if(o.apron)tube(0,6,[[0,.62,.02,.176,.14],[0,.95,.014,.172,.124],[0,1.24,.012,.126,.116]],14,1);
 if(cover||o.coat){const y1=o.robe?.045:o.long?.14:o.coat?.42:.46,m=o.coat&&!o.skirt||o.robe?1:o.dress?1:2,w1=o.robe?.27:o.long?.29:o.coat?.225:.245,n=9,R=[];for(let i=0;i<=n;i++){const t=i/n,y=mix(1.0,y1,t);R.push([0,y,0,mix(hp+(long?.030:o.jacket?-.012:.008),w1,Math.pow(t,.85)),mix(.128+(long?.018:o.jacket?-.012:0),w1*.92,Math.pow(t,.8))])}tube(10,m,R,22,1);if(o.coat&&o.skirt)tube(10,2,[[0,.46,0,.215,.20],[0,o.long?.14:.36,0,.24,.225]],20,1)}
 // arms
 for(const s of[-1,1]){const u=s<0?5:7,f=u+1,x=s*.186*W,k=(o.jacket||long)?.010:0,ls=o.longS||o.jacket||long;tube(u,top,[[x*.90,1.458,-.004,.026,.036],[x*.98,1.440,-.004,.048+k,.052+k],[x*1.05,1.385,-.002,.056+k,.058+k],[x*1.12,1.28,0,.049+k,.052+k],[x*1.15,1.225,0,.050+k,.053+k]],10);tube(u,ls?1:0,[[x*1.14,1.245,0,.043+k,.045+k],[x*1.19,1.13,0,.038+k,.040+k]],10);
  tube(f,ls?1:0,[[x*1.19,1.170,0,.039+k,.041+k],[x*1.215,1.06,.002,.037+k,.038+k],[x*1.235,.93,.004,(ls?.034:.026)+k,(ls?.036:.029)+k],...(ls?[[x*1.236,.915,.004,.030+k,.032+k]]:[])],10);
  const hx=x*1.24;tube(f,0,[[hx,.925,.004,.021,.026],[hx,.885,.008,.019,.037],[hx*.995,.845,.010,.016,.040],[hx*.985,.800,.012,.013,.034],[hx*.975,.758,.012,.009,.022]],8);tube(f,0,[[hx,.895,.034,.010,.013],[hx*.99,.860,.050,.010,.011],[hx*.98,.832,.052,.007,.008]],6);if(o.watch&&s<0)tube(f,6,[[hx,.945,.004,.035,.037],[hx,.925,.004,.035,.037]],10,1)}
 // head: chin to crown, then features
 tube(9,0,[[0,1.46,-.012,.055,.056],[0,1.52,-.008,.050,.053],[0,1.575,-.004,.050,.055]],12);
 tube(9,0,[[0,1.545,.042,.022,.026],[0,1.556,.036,.037,.040],[0,1.575,.026,.049,.056],[0,1.600,.015,.0575,.071],[0,1.630,.007,.064,.082],[0,1.660,.001,.069,.088],[0,1.690,-.004,.0715,.0905],[0,1.720,-.007,.0705,.0890],[0,1.748,-.009,.063,.079],[0,1.770,-.010,.046,.059],[0,1.783,-.010,.022,.030]],18);
 tube(9,0,[[0,1.632,.088,.0145,.012],[0,1.642,.095,.0150,.015],[0,1.656,.093,.0105,.013],[0,1.682,.086,.0075,.009],[0,1.700,.082,.006,.006]],8);
 for(const s of[-1,1]){tube(9,0,[[s*.069,1.632,.002,.008,.012],[s*.076,1.655,-.002,.009,.018],[s*.077,1.678,-.004,.008,.019],[s*.071,1.692,-.002,.006,.011]],7);blob(9,6,s*.0295,1.6825,.0735,.0125,.0078,.0100,9,5);blob(9,7,s*.0295,1.6825,.0795,.0058,.0058,.0056,8,4);
  tube(9,0,[[s*.0295,1.6865,.0735,.0165,.0125],[s*.0295,1.6925,.0735,.0160,.0110]],9)}
 if(o.must)tube(9,3,[[0,1.611,.081,.034,.006],[0,1.618,.086,.032,.012],[0,1.626,.086,.022,.010]],10);
 if(o.beard)tube(9,3,[[0,1.515,.052,.022,.020],[0,1.545,.046,.046,.044],[0,1.575,.030,.0555,.060],[0,1.600,.016,.0625,.0735],[0,1.622,.004,.0685,.0790]],16,1);
 if(o.glasses)for(const s of[-1,1])blob(9,7,s*.031,1.681,.086,.024,.018,.007,9,4);
 if(!o.scarf&&!o.turban){const h=o.hair=='long'?.010:.004;tube(9,3,[[0,1.640,-.044,.066+h,.056],[0,1.672,-.034,.076+h,.072],[0,1.700,-.022,.0795+h,.082+h],[0,1.722,-.010,.0800+h,.0935],[0,1.746,-.008,.0755+h,.090],[0,1.772,-.010,.058+h,.071],[0,1.794,-.012,.026,.034]],18);for(const s of[-1,1])tube(9,3,[[s*.0665,1.635,.022,.008,.012],[s*.070,1.665,.022,.009,.020],[s*.0725,1.70,.024,.010,.026]],7);tube(9,3,[[0,1.714,.052,.056,.034],[0,1.734,.046,.062,.044],[0,1.752,.030,.056,.050]],14);
  if(o.hair=='long')tube(9,3,[[0,1.44,-.055,.082,.034],[0,1.52,-.046,.092,.050],[0,1.60,-.036,.092,.062],[0,1.69,-.030,.088,.074]],14);if(o.hair=='bob')tube(9,3,[[0,1.565,-.024,.080,.060],[0,1.585,-.022,.091,.072],[0,1.64,-.022,.090,.076],[0,1.69,-.022,.086,.082]],16);if(o.hair=='bun')blob(9,3,0,1.728,-.106,.042,.042,.040,10,6)}
 if(o.scarf){tube(9,5,[[0,1.500,-.030,.086,.080],[0,1.560,-.034,.079,.074],[0,1.620,-.036,.082,.076],[0,1.680,-.030,.087,.086],[0,1.722,-.014,.0855,.1000],[0,1.752,-.012,.078,.094],[0,1.784,-.014,.055,.068],[0,1.804,-.016,.020,.026]],18);for(const s of[-1,1])tube(9,5,[[s*.050,1.545,.022,.030,.044],[s*.064,1.60,.020,.021,.046],[s*.071,1.66,.018,.015,.044],[s*.068,1.715,.024,.016,.042]],9);tube(9,5,[[0,1.505,.030,.066,.052],[0,1.538,.036,.050,.046],[0,1.552,.030,.050,.040]],12);tube(0,5,[[0,1.350,-.022,.176,.136],[0,1.40,-.022,.172,.124],[0,1.455,-.020,.125,.098],[0,1.51,-.016,.080,.078]],16,1)}
 if(o.hat=='beret'){tube(9,5,[[0,1.738,-.010,.0845,.099],[0,1.752,-.010,.0860,.100],[.008,1.768,-.014,.112,.116],[.012,1.784,-.016,.118,.120],[.012,1.800,-.016,.098,.100],[.012,1.809,-.016,.050,.052]],20);blob(9,5,.012,1.814,-.016,.005,.009,.005,5,3)}
 if(o.hat=='fez')tube(9,5,[[0,1.735,-.012,.086,.098],[0,1.84,-.018,.070,.076]],16);
 if(o.turban){tube(9,5,[[0,1.735,-.012,.084,.098],[0,1.832,-.016,.074,.082]],16);tube(9,6,[[0,1.722,-.010,.086,.100],[0,1.732,-.010,.102,.116],[0,1.752,-.011,.108,.121],[0,1.772,-.012,.105,.116],[0,1.786,-.012,.090,.100]],20)}
 if(o.hat=='sun'){tube(9,6,[[0,1.735,-.005,.165,.175],[0,1.745,-.005,.160,.170]],18);tube(9,6,[[0,1.74,-.008,.090,.104],[0,1.80,-.010,.084,.094],[0,1.838,-.01,.070,.078]],16)}
 if(o.hat=='cap'){tube(9,1,[[0,1.735,-.010,.086,.100],[0,1.768,-.010,.088,.102],[0,1.792,-.004,.122,.130],[0,1.806,-.008,.118,.124],[0,1.813,-.010,.070,.074]],20);tube(9,7,[[0,1.736,-.010,.0875,.1015],[0,1.752,-.010,.0880,.1020]],18,1);tube(9,7,[[0,1.728,.075,.060,.062],[0,1.736,.062,.068,.052]],14);blob(9,8,0,1.777,.112,.010,.011,.005,6,3)}
 if(o.cam){tube(0,7,[[0,1.12,.150,.062,.026,.5],[0,1.19,.146,.062,.026,.5]],12);tube(0,7,[[0,1.135,.185,.026,.022],[0,1.180,.185,.026,.022]],10);for(const s of[-1,1])tube(0,7,[[s*.055,1.19,.138,.005,.005],[s*.090,1.34,.118,.005,.005],[s*.075,1.462,.042,.005,.005]],5)}
 if(o.bag){tube(0,5,[[.232,.82,.02,.038,.115,.6],[.232,.99,.02,.034,.105,.6]],12);tube(0,5,[[.225,.99,.02,.007,.007],[.165,1.30,.10,.007,.007],[.072,1.475,.036,.007,.007]],5)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aPart',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();
 {// close the seam where each ring meets itself
  const n=g.attributes.normal,m=new Map();for(let i=0;i<n.count;i++){const k=P[i*3].toFixed(4)+P[i*3+1].toFixed(4)+P[i*3+2].toFixed(4)+T[i*2]+'|'+T[i*2+1];const q=m.get(k);if(q)q.push(i);else m.set(k,[i])}for(const q of m.values())if(q.length==2){const v=new V3();q.forEach(i=>v.add(new V3().fromBufferAttribute(n,i)));if(v.length()>.6){v.normalize();q.forEach(i=>n.setXYZ(i,v.x,v.y,v.z))}}}
 return g}
/* Poses are sets of joint angles, so any two can be blended; the prayer moves from one to the next this way. */
const POSE=`attribute vec2 aPart;attribute vec4 iA;attribute vec2 iB;uniform float uT;
vec3 rX(vec3 p,vec3 o,float a){p-=o;float c=cos(a),s=sin(a);return o+vec3(p.x,p.y*c+p.z*s,p.z*c-p.y*s);}
vec3 rZ(vec3 p,vec3 o,float a){p-=o;float c=cos(a),s=sin(a);return o+vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);}
vec3 rY(vec3 p,vec3 o,float a){p-=o;float c=cos(a),s=sin(a);return o+vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
void pz(float ps,out vec4 a,out vec4 b,out vec4 c,out vec4 d){ // a hips,knees  b shoulders,elbows  c out,lean,nod  d turn,drop,forearm in
 float ph=iA.x,am=iA.y,sd=iA.w,br=sin(uT*1.6+sd*20.)*.02;
 a=vec4(sin(ph)*.46*am,-sin(ph)*.46*am,-(max(0.,cos(ph))*.92*am+.05),-(max(0.,-cos(ph))*.92*am+.05));b=vec4(-a.x*.8+br,-a.y*.8+br,vec2(.20+.26*am));c=vec4(.06,.06,.03*am,0.);d=vec4(.35*sin(uT*.37+sd*40.)*(1.-am),0.,.12,0.);
 vec4 st=vec4(0.,0.,-.05,-.05),kn=vec4(1.40,1.40,-2.62,-2.62);
 if(ps==1.){float g=.5+.5*sin(uT*1.9+sd*30.);b=vec4(.12,.40+.22*g,.35,1.25+.5*g);c.xy=vec2(.08,.05);}
 if(ps==2.){a=vec4(1.50,1.46,-1.45,-1.38);float dr=smoothstep(.86,1.,sin(uT*.35+sd*50.));b=vec4(.55,.45+.55*dr,1.0,1.0+1.25*dr);c.z=.06;}
 if(ps==3.){float h=pow(.5+.5*sin(uT*9.+sd),3.)*step(-.35,sin(uT*.6+sd*9.));a=vec4(1.42,1.42,-1.30,-1.30);b=vec4(.60,.50+.55*h,.75,.75+.85*h);c.zw=vec2(.24,.35);d.x=0.;}
 if(ps==4.){b=vec4(1.0,1.0,1.80,1.80);c.xy=vec2(-.10);d=vec4(0.,0.,.35,0.);}
 if(ps==5.){b=vec4(.1,.1,.05,.05);c=vec4(vec2(1.45+.05*sin(uT*2.)),0.,.25);d=vec4(0.);}
 if(ps==6.){b=vec4(.35,.70+.12*sin(uT*2.2),1.1,.8);c.zw=vec2(.16,.3);}
 if(ps==7.){a=vec4(1.62,1.30,-1.0,-.25);b=vec4(-.75,-.75,-.02,-.02);c.z=-.42;}
 if(ps==8.){a=vec4(0.,0.,-.02,-.02);b=vec4(2.95,2.95,.05,.05);c=vec4(-.05,-.05,0.,0.);d=vec4(0.);}
 if(ps==9.){a=vec4(sin(uT*9.)*.3,-sin(uT*9.)*.3,-.2,-.2);b=vec4(uT*4.,uT*4.+3.14,.3,.3);c=vec4(.07,.07,0.,-.6);d=vec4(0.);}
 if(ps==11.){a=st;b=vec4(.06,.10,1.42,1.48);c=vec4(.10,.10,0.,.16);d=vec4(0.,0.,1.12,0.);} // kijam, hands folded
 if(ps==12.){a=vec4(-.10,-.10,-.02,-.02);b=vec4(1.05,1.05,.06,.06);c=vec4(.10,.10,1.46,-.10);d=vec4(0.,-.01,.05,0.);} // ruku
 if(ps==13.){a=vec4(.12,.12,-1.70,-1.70);b=vec4(2.05,2.05,1.30,1.30);c=vec4(.26,.26,1.98,.10);d=vec4(0.,-.485,.10,0.);} // sedzda
 if(ps==14.){a=kn;b=vec4(.30,.30,.62,.62);c=vec4(.06,.06,.07,.18);d=vec4(0.,-.695,.10,0.);} // sitting back on the heels
 if(ps==15.){a=st;b=vec4(.75,.75,2.30,2.30);c=vec4(.42,.42,0.,0.);d=vec4(0.,0.,.0,0.);} // hands raised for the tekbir
 if(ps==16.){a=kn;b=vec4(.42,.42,1.55,1.55);c=vec4(.04,.04,.05,.10);d=vec4(0.,-.695,.30,0.);} // dova
 if(ps==17.){a=kn;b=vec4(.30,.30,.62,.62);c=vec4(.06,.06,.05,0.);d=vec4(-1.05,-.695,.10,0.);} // selam right
 if(ps==18.){a=kn;b=vec4(.30,.30,.62,.62);c=vec4(.06,.06,.05,0.);d=vec4(1.05,-.695,.10,0.);} // selam left
 if(ps==19.){float r=sin(uT*1.35+sd*1.2);a=kn;b=vec4(.30,.30,.62,.62);c=vec4(.06,.06,.10+.07*r,.22+.10*r);d=vec4(.10*sin(uT*.67+sd),-.695,.10,0.);} // zikr
 if(ps==21.){a=st;b=vec4(.03,.03,.14,.14);c=vec4(.05,.05,0.,.04);d=vec4(0.,0.,.05,0.);}
 if(ps==20.){a=st;b=vec4(.20,.95,.35,.35);c=vec4(.06,.16,.10,.05);d=vec4(0.,0.,.10,0.);} // handshake
}
vec4 qa,qb,qc,qd;
void poseIn(){vec4 a2,b2,c2,d2;pz(floor(iA.z+.5),qa,qb,qc,qd);if(iB.y>.001){pz(floor(iB.x+.5),a2,b2,c2,d2);qa=mix(qa,a2,iB.y);qb=mix(qb,b2,iB.y);qc=mix(qc,c2,iB.y);qd=mix(qd,d2,iB.y);}}
vec3 bodyP(vec3 p,float k){float L=floor(aPart.x+.5),am=iA.y,ph=iA.x;
 if(L==2.)p=rX(p,vec3(-.092,.51,0.)*k,qa.z);if(L==4.)p=rX(p,vec3(.092,.51,0.)*k,qa.w);
 if(L==1.||L==2.)p=rX(p,vec3(-.092,.93,0.)*k,qa.x);if(L==3.||L==4.)p=rX(p,vec3(.092,.93,0.)*k,qa.y);
 if(L==10.){ // cloth: the front follows whichever leg is forward, the back whichever trails, so the legs stay inside
  float w=smoothstep(.98,.62,position.y),f=smoothstep(-.09,.09,position.z),side=smoothstep(-.10,.10,position.x);float hi=max(qa.x,qa.y),lo=min(qa.x,qa.y),own=mix(qa.x,qa.y,side);float a=mix(lo,hi,f);a=mix(a,own,.25);float knee=max(0.,-(qa.z+qa.w)*.5-.55);
  float yb=max(0.,.51-position.y);if(k>.5&&knee>.0){p.y+=yb*min(1.,knee*.62);p.z-=yb*min(1.,knee*.5)*(1.-f*.5);}
  p=rX(p,vec3(0.,.95,0.)*k,a*w*1.04);if(k>.5)p.x+=.012*sin(uT*1.7+iA.w*7.)*w;}
 if(L==6.){p=rX(p,vec3(-.225,1.155,0.)*k,qb.z);p=rY(p,vec3(-.225,1.155,0.)*k,qd.z);}if(L==8.){p=rX(p,vec3(.225,1.155,0.)*k,qb.w);p=rY(p,vec3(.225,1.155,0.)*k,-qd.z);}
 if(L==5.||L==6.){p=rX(p,vec3(-.182,1.41,0.)*k,qb.x);p=rZ(p,vec3(-.182,1.41,0.)*k,-qc.x);}if(L==7.||L==8.){p=rX(p,vec3(.182,1.41,0.)*k,qb.y);p=rZ(p,vec3(.182,1.41,0.)*k,qc.y);}
 if(L==9.){p=rX(p,vec3(0.,1.54,0.)*k,-qc.w);p=rY(p,vec3(0.),qd.x);}
 if(L==0.||L>=5.&&L<10.)p=rX(p,vec3(0.,.95,0.)*k,-qc.z);
 p.y+=k*(abs(cos(ph))*.022*am+qd.y);return p;}`;
const PT={lad:{flare:1,must:1,jacket:1,tie:1},coat:{coat:1,flare:1,must:1,hat:'beret'},elder:{jacket:1,hat:'beret',must:1},lady:{fem:1,skirt:1,jacket:1,hair:'bob',heel:1,stock:1},nana:{fem:1,dimije:1,scarf:1,longS:1},shawl:{fem:1,coat:1,skirt:1,long:1,scarf:1},girl:{fem:1,flare:1,jacket:1,hair:'long',bag:1},boy:{longS:1,flare:1},kid:{fem:1,coat:1,skirt:1,hair:'bob',stock:1},diver:{trunks:1},tourist:{shorts:1,hat:'sun',cam:1,glasses:1},officer:{hat:'cap',jacket:1,tie:1},smith:{apron:1,vest:1,hat:'beret',must:1,longS:1},mum:{fem:1,coat:1,skirt:1,hair:'bun',bag:1,stock:1},imam:{robe:1,turban:1,beard:1,must:1}};
const CROWD={},NPC=[];let umb;
const SKIN=[[.60,.37,.25],[.66,.42,.29],[.53,.32,.21],[.70,.46,.33]],HAIR=[[.03,.02,.015],[.06,.035,.02],[.12,.07,.035],[.20,.13,.07],[.40,.385,.37]],
 SHIRT=[[.85,.83,.78],[.45,.22,.08],[.18,.28,.40],[.50,.10,.07],[.60,.44,.14],[.20,.28,.18],[.42,.30,.21],[.65,.50,.38],[.11,.19,.21],[.70,.65,.50]],WOOL=[[.055,.06,.075],[.16,.11,.075],[.10,.10,.105],[.24,.19,.13],[.07,.085,.12],[.19,.17,.14],[.13,.08,.06],[.30,.27,.22]],PANTS=[[.07,.08,.12],[.17,.12,.075],[.20,.18,.14],[.09,.09,.095],[.26,.21,.15],[.08,.12,.22]],ACC=[[.04,.04,.05],[.11,.07,.05],[.28,.07,.06],[.22,.13,.07],[.09,.11,.17]],FLOR=[[.30,.08,.09],[.12,.16,.28],[.28,.22,.12],[.14,.20,.13],[.22,.12,.24]];
const wool=t=>PT[t].jacket||PT[t].coat;
// walking graph from the street list
const ND=[],ADJ=[];
{const id=(x,z)=>{for(let i=0;i<ND.length;i++)if(Math.hypot(ND[i][0]-x,ND[i][1]-z)<1)return i;ND.push([x,z]);ADJ.push([]);return ND.length-1},link=(a,b,w)=>{if(a!=b&&!ADJ[a].some(q=>q[0]==b)){ADJ[a].push([b,w]);ADJ[b].push([a,w])}};
 for(const s of ST){let p=null;for(const q of s[3]){const i=id(q[0],q[1]);if(p!==null)link(p,i,s[1]=='a'?0:s[2]);p=i}}link(id(-19,0),id(17,0),3);link(id(-92,42),id(-92,58),1.8);link(id(-92,58),id(-90,72),3)}
const nearNode=(x,z)=>{let b=0,d=1e9;ND.forEach((n,i)=>{const e=Math.hypot(n[0]-x,n[1]-z);if(e<d){d=e;b=i}});return b};
function route(a,b){const D=ND.map(()=>1e9),Pv=[],S=new Set(ND.keys());D[a]=0;while(S.size){let u=-1;for(const i of S)if(u<0||D[i]<D[u])u=i;S.delete(u);if(u==b)break;for(const[v]of ADJ[u]){const w=D[u]+Math.hypot(ND[u][0]-ND[v][0],ND[u][1]-ND[v][1]);if(w<D[v]){D[v]=w;Pv[v]=u}}}const R=[b];while(R[0]!=a&&Pv[R[0]]!==undefined)R.unshift(Pv[R[0]]);return R}
const SMALL={boy:.72,kid:.68};
function addNPC(type,o){const r=o.r,pick=a=>a[r()*a.length|0],v=c=>{const k=.8+r()*.4;return c.map(x=>x*k)},old=type=='elder'||type=='nana'||type=='shawl';const n={type,x:o.x,z:o.z,y:o.y??0,yaw:o.yaw??0,ph:r()*6,am:0,pose:o.pose??0,pose2:0,mixP:0,sd:r(),sc:(SMALL[type]??(PT[type].fem?.94:1))*(.96+r()*.08),sp:old?.8:1.05+r()*.35,mode:o.mode||'spot',role:o.role||type,off:(r()-.5)*2,...o.x_,sit:o.sit,
  col:[v(pick(SKIN)),v(o.shirt||(type=='imam'?[.05,.055,.065]:type=='kid'?pick([[.45,.08,.07],[.12,.20,.34],[.42,.30,.12]]):type=='lady'?pick([[.40,.10,.10],[.16,.24,.30],[.42,.33,.20],[.12,.20,.16]]):wool(type)||type=='nana'?pick(WOOL):pick(SHIRT))),v(o.pants||(type=='nana'||type=='shawl'?pick(FLOR):type=='lady'?pick(WOOL):pick(PANTS))),v(o.hair||(type=='elder'||type=='imam'?HAIR[4]:HAIR[r()*4|0])),v(o.acc||(type=='nana'||type=='shawl'?pick([[.75,.72,.66],[.55,.50,.46],[.16,.14,.17],[.42,.16,.14],[.62,.58,.40]]):type=='imam'?[.30,.03,.03]:pick(ACC)))]};n.i=NPC.length;NPC.push(n);return n}
let DIV;const CONG=[];
function people(){const r=rng(230);
 const w=['lad','coat','lady','elder','nana','girl','mum','coat','lad','boy','shawl','lady','elder','mum','officer','kid','lad','nana','coat','girl'];
 const near=[nearNode(38,-30),nearNode(38,-60),nearNode(-46,7),nearNode(-30,1),nearNode(17,0),nearNode(38,-95),nearNode(-70,20),nearNode(26,1),nearNode(-90,72),nearNode(62,-42),nearNode(40,45),nearNode(40,-125),nearNode(-47,-45)];
 const fix=(p,yaw,pose,type,role,x={})=>addNPC(type,{r,x:p.x,z:p.z,y:p.y,yaw,pose,role,...x});
 for(const s of SPOTS){if(s.smith)fix(s.p,s.yaw,3,'smith','smith',{sit:1,shirt:SHIRT[0],acc:[.09,.06,.05]});else if(s.cook)fix(s.p,s.yaw,6,'smith','cook',{shirt:SHIRT[0],acc:[.10,.10,.11]});else if(s.swim)fix(s.p,s.yaw,7,'diver','bather',{sit:1,pants:[[.5,.05,.04],[.05,.12,.35],[.6,.4,.05]][r()*3|0]});else fix(s.p,s.yaw,1,r()<.5?'lad':'mum','towns')}
 const seats=SEATS.filter(()=>r()<.50);seats.slice(0,34).forEach(s=>fix(s.p,s.yaw,2,['elder','lad','girl','elder','coat','lad','lady'][r()*7|0],s.cafe?'cafe':'towns',{sit:1}));
 const at=(x,z,yaw,pose,type,role,o={})=>addNPC(type,{r,x,z,y:floorAt(x,z),yaw,pose,role,...o});
 at(-1.6,.75,0,4,'tourist','tourist');at(1.6,1.1,-.5,1,'lady','watch');at(2.6,.9,-1,0,'lad','watch');at(-2.7,1.2,.7,0,'girl','watch');at(3.6,-1.2,PI,0,'boy','watch');at(-26.8,3.5,1.2,1,'coat','watch');
 at(-19.6,17.6,.9,0,'diver','diver',{pants:[.45,.05,.05]});at(-18.4,15.7,1.5,1,'diver','diver',{pants:[.05,.1,.3]});at(-21,19.6,1.4,1,'boy','towns');at(87.4,-36.5,1.2,0,'officer','officer',{shirt:[.10,.14,.20],pants:[.09,.12,.17],acc:[.05,.06,.09]});at(37.2,-20,-PI/2,1,'nana','towns');at(38.1,-20.2,PI/2,1,'shawl','towns');at(39.2,-127.5,-PI/2,0,'elder','towns');at(-91.2,50.6,PI/2,4,'girl','tourist');
 for(let i=0;i<4;i++)at(-88+Math.sin(i*1.6)*2.2+3,71+Math.cos(i*1.6)*2,i*1.6+PI,0,i%2?'kid':'boy','kid',{x_:{play:i}});
 DIV=addNPC('diver',{r,x:0,z:1.98,y:deckY(0)+.92,yaw:0,pose:5,role:'jumper',pants:[.5,.04,.04],mode:'dive'});DIV.t=0;DIV.st='stand';
 for(let i=0;i<60;i++){const type=w[i%w.length],k=near[r()*near.length|0],nb=ADJ[k][r()*ADJ[k].length|0][0],t=r();const n=addNPC(type,{r,x:mix(ND[k][0],ND[nb][0],t),z:mix(ND[k][1],ND[nb][1],t),mode:'walk',role:type=='officer'?'officer':'towns',...(type=='officer'?{shirt:[.10,.14,.20],pants:[.09,.12,.17],acc:[.05,.06,.09]}:{})});n.from=k;n.to=nb;n.y=floorAt(n.x,n.z)}
 congregation(r);
 const cnt={};NPC.forEach(n=>cnt[n.type]=(cnt[n.type]||0)+1);
 for(const t in cnt){const g=personGeo(PT[t]),N=cnt[t];const A=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*k),k);a.setUsage(THREE.DynamicDrawUsage);return a};const ia=A(4),ib=A(2);g.setAttribute('iA',ia);g.setAttribute('iB',ib);const cs=[0,1,2,3,4].map(i=>{const a=A(3);g.setAttribute('i'+i,a);return a});
  const m=new THREE.MeshStandardMaterial({roughness:.8,side:PT[t].skirt||PT[t].coat||PT[t].robe||PT[t].jacket?THREE.DoubleSide:THREE.FrontSide});const V=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+POSE).replace('#include <begin_vertex>','vec3 transformed=bodyP(position,1.);').replace('#include <beginnormal_vertex>','poseIn();vec3 objectNormal=bodyP(normal,0.);').replace('void main() {','void main() {\n#ifndef FLAT_SHADED\n#endif\n')};
  m.onBeforeCompile=s=>{V(s);s.uniforms.tLN={value:TEX.linen.N};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 i0,i1,i2,i3,i4;varying vec3 vC,vWP,vT;varying vec4 vK;').replace('vec3 transformed=bodyP(position,1.);','vec3 transformed=bodyP(position,1.);float sl=floor(aPart.y+.5);vT=i4;vC=sl==0.?i0:sl==1.?i1:sl==2.?i2:sl==3.?i3:sl==4.?vec3(.035,.025,.020):sl==5.?i4:sl==6.?vec3(.78,.76,.71):sl==7.?vec3(.012):sl==9.?mix(i0,vec3(.10,.07,.06),.55):vec3(.50,.36,.10);vK=vec4(position,sl+iA.w*.4);').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vC,vT;varying vec4 vK;uniform float uWet,uT;uniform sampler2D tLN;
#undef HEADP\n${PBR_HEAD.replace('uniform float uWet,uT,uRain;','uniform float uRain;')}`).replace('#include <map_fragment>',`float sl=floor(vK.w),sd=fract(vK.w)/.4;vec3 cc=vC;bool cloth_=sl==1.||sl==2.||sl==5.||sl==6.;
    vec2 fu=vec2(vK.x*1.2+vK.z*.8,vK.y);
    if(sl==1.){float k=floor(sd*5.);if(k==1.)cc*=.80+.20*step(.42,fract(fu.x*46.));else if(k==2.)cc*=1.-.26*(step(.86,fract(fu.x*17.))+step(.86,fract(fu.y*17.)));else if(k==3.)cc*=.86+.28*texture2D(tNoise,fu*2.6).g;}
    if(sl==2.||sl==5.){float l=max(cc.r,max(cc.g,cc.b))-min(cc.r,min(cc.g,cc.b));if(l>.10&&${PT[t].scarf?'true':'false'}){vec2 g=fu*vec2(17.,17.);vec2 id=floor(g),q=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);q+=(vec2(h,fract(h*7.))-.5)*.35;float an=atan(q.y,q.x),rr=length(q);float pet=smoothstep(.02,-.02,rr-.17-.07*cos(5.*an+h*6.));cc=mix(cc,mix(vec3(.72,.60,.42),vec3(.62,.16,.12),step(.5,h)),pet*.85);cc=mix(cc,vec3(.70,.52,.12),smoothstep(.07,.05,rr));}}
    ${wool(t)&&t!='imam'?`if(sl==1.&&vK.z>.02&&vK.y>1.10&&abs(vK.x)<.13){float vy=vK.y-1.115,w=vy*.155+.004,ax=abs(vK.x);float aw=fwidth(vK.x)*.9+.0006,kw=smoothstep(w+aw,w-aw,ax);vec3 jc=cc;if(kw>.5)sl=6.;{vec3 sw=vec3(.78,.76,.72);${PT[t].tie?'sw=mix(sw,vT,smoothstep(aw,-aw,ax-.010-.010*smoothstep(1.44,1.16,vK.y))*step(vK.y,1.46));':''}float lw=w+.020+.030*smoothstep(1.13,1.36,vK.y)*step(vK.y,1.385);jc*=ax<lw?1.10:1.;jc*=1.-.55*smoothstep(.0035,.0,abs(ax-lw))-.45*smoothstep(.005,.0,abs(ax-w));cc=mix(jc,sw,kw);}}else if(sl==1.&&vK.z>.05&&vK.y>.4&&vK.y<=1.12)cc*=1.-.5*smoothstep(.004,.0,abs(vK.x-.012));`:''}
    float fold=texture2D(tNoise,vec2(vK.x*.9+vK.z*.7+sd,vK.y*.30)).g,fine=texture2D(tNoise,fu*3.1).r;if(cloth_)cc*=(.58+.80*fold)*(.86+.28*fine);
    if(sl==3.)cc*=.45+1.15*texture2D(tNoise,vec2(vK.x*7.+vK.z*7.,vK.y*.9)).r;
    float ro_=.88;if(sl==0.||sl==9.){ro_=.50;if(vK.y>1.52&&sl==0.){vec2 f=vec2(abs(vK.x),vK.y-1.6825);float fr=smoothstep(.02,.06,vK.z);
      float lip=smoothstep(1.,.55,length(vec2(f.x/.0235,(f.y+.0755+.004*cos(f.x*150.))/.0085)))*fr;cc=mix(cc,cc*vec3(.86,.48,.46),lip*.8);cc*=1.-.45*smoothstep(.0014,.0,abs(f.y+.0755+f.x*f.x*3.))*step(f.x,.0215)*fr;
      float brow=smoothstep(1.,.45,length(vec2((f.x-.030)/.0195,(f.y-.0215+f.x*.06)/.0046)))*fr;cc=mix(cc,cc*.20,brow*.85);
      float sock=smoothstep(1.,.2,length(vec2((f.x-.0295)/.022,(f.y-.004)/.017)))*fr;cc*=1.-.26*sock;
      cc=mix(cc,cc*vec3(1.12,.82,.78),smoothstep(1.,.1,length(vec2((f.x-.040)/.024,(f.y+.036)/.022)))*fr*.45);cc=mix(cc,cc*vec3(1.10,.80,.76),smoothstep(.016,.004,f.x)*smoothstep(-.06,-.045,f.y)*smoothstep(-.02,-.035,f.y)*fr*.4);
      ${PT[t].fem||SMALL[t]?'':'cc*=1.-.30*smoothstep(-.050,-.075,f.y)*fr*(.6+.5*texture2D(tNoise,vK.xy*21.).g);'}
      cc*=1.-.30*smoothstep(1.555,1.530,vK.y);}cc*=.92+.16*texture2D(tNoise,vK.xy*5.+vK.z).r;}
    else if(sl==3.)ro_=.48;else if(sl==4.)ro_=.34;else if(sl==7.)ro_=.12;
    diffuseColor.rgb=cc*mix(1.,.68,uWet*step(.5,sl));vec2 nn_=cloth_?texture2D(tLN,fu*5.5).rg*2.-1.:vec2(0.);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=ro_;')
    .replace('#include <normal_fragment_maps>','if(cloth_){vec2 fg=vec2(texture2D(tNoise,vec2(vK.x*.9+vK.z*.7+sd+.012,vK.y*.30)).g-fold,texture2D(tNoise,vec2(vK.x*.9+vK.z*.7+sd,vK.y*.30+.012)).g-fold)*3.2;normal=pertN(-vViewPosition,normal,fu,vec3(nn_*.55-fg,1.),faceDirection);}')
    .replace('#include <emissivemap_fragment>','if(sl==0.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.055,.018,.010)*max(max(directionalLights[0].color.r,directionalLights[0].color.g)*.5,.02);')
    .replace('#include <aomap_fragment>','{float ind_=mix(1.,.40,indoor(vWP));reflectedLight.indirectDiffuse*=ind_;reflectedLight.indirectSpecular*=ind_;}')};m.customProgramCacheKey=()=>'person'+(PT[t].scarf?1:0)+(PT[t].fem||SMALL[t]?1:0)+(wool(t)&&t!='imam'?1:0)+(PT[t].tie?1:0);
  const im=new THREE.InstancedMesh(g,m,N);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{V(s);s.vertexShader=s.vertexShader.replace('vec3 transformed=bodyP(position,1.);','poseIn();vec3 transformed=bodyP(position,1.);')};d.customProgramCacheKey=()=>'persond';im.customDepthMaterial=d;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);CROWD[t]={im,ia,ib,cs,n:0}}
 B.d={};const sv=B.m.clone();B.m.identity();const pr=[];for(let k=0;k<=5;k++)pr.push([.56*Math.cos(k/5*1.5),.30*Math.sin(k/5*1.5)]);B.lathe('cloth',0,2.02,.10,pr,8,[.09,.09,.10],0,2*PI,1);B.lathe('cloth',0,2.0,.10,pr.map(p=>[p[0]*.99,p[1]]).reverse(),8,[.05,.05,.055],0,2*PI,1);const b=Object.values(B.d)[0];B.d={};B.m.copy(sv);umb=new THREE.InstancedMesh(rawGeo(b),M.cloth,64);umb.frustumCulled=false;umb.castShadow=true;umb.count=0;scene.add(umb);
}
const rawGeo=b=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);return g};
const angD=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
let splashes=[];
const warmF=()=>sst(125,165,S.doy)*(1-sst(262,285,S.doy)); // is anyone swimming at this time of year
function stepPeople(dt,t,P,env){ // env: {night, rain, frozen}
 for(const k in CROWD)CROWD[k].n=0;let un=0;const fz=env.frozen;
 const share=clamp(1-.80*env.night-.55*env.rain-(S.min<390&&!bajramOf(S.doy)?.5:0),.06,1),limit=Q.npc,warm=warmF()>.4,call=servicePull();let drawn=0;
 stepCong(dt,t);
 for(const n of NPC){
  if(fz&&n.mode!='cong')continue;
  const dx=P.x-n.x,dz=P.z-n.z,pd=Math.hypot(dx,dz);
  if(n.mode!='cong')n.out=n.mode=='walk'?n.sd<share*(1-call*.6):n.role=='bather'||n.role=='jumper'||n.role=='diver'?warm&&env.rain<.25&&env.night<.35:n.type=='tourist'?warm&&env.night<.4&&n.sd<share*1.3:n.role=='cafe'||n.role=='watch'?n.sd<share*1.25*(1-call*.7)&&S.min>420:n.role=='smith'||n.role=='cook'?env.night<.75&&S.min>465&&call<.3&&!(bajramOf(S.doy)):n.role=='kid'?env.night<.5&&env.rain<.4&&S.min>(bajramOf(S.doy)?380:470):n.sd<share*1.4;
  if(n.talk>0){n.talk-=dt;if(!n.sit&&n.mode!='dive'&&n.mode!='cong'){n.yaw+=angD(n.yaw,Math.atan2(dx,dz))*Math.min(1,dt*6);n.am+=(0-n.am)*Math.min(1,dt*8);n.pose=1}if(n.talk<=0)n.pose=n.pose0??n.pose}
  else if(n.mode=='walk'){const A=ND[n.from],C=ND[n.to],L=Math.hypot(C[0]-A[0],C[1]-A[1])||1,ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L,lw=(ADJ[n.from].find(q=>q[0]==n.to)||[0,3])[1],o=lw?n.off*lw*.36:(n.off>0?4.7:-4.7);
   const ahead=Math.min(L,((n.x-A[0])*ux+(n.z-A[1])*uz)+1.6),tx=A[0]+ux*ahead-uz*o,tz=A[1]+uz*ahead+ux*o;let gx=tx-n.x,gz=tz-n.z;if((n.x-A[0])*ux+(n.z-A[1])*uz>L-1){const nb=ADJ[n.to].filter(q=>q[0]!=n.from),nx=nb.length?nb[(h2(n.i*7+n.to,t|0)*nb.length)|0][0]:n.from;n.from=n.to;n.to=nx}
   let sp=n.sp*(env.rain>.4?1.35:1);if(pd<1.5){const s=(dx*Math.cos(n.yaw)-dz*Math.sin(n.yaw))>0?-1:1;gx+=Math.cos(n.yaw)*s*2;gz-=Math.sin(n.yaw)*s*2;if(pd<.75)sp=0}
   n.yaw+=angD(n.yaw,Math.atan2(gx,gz))*Math.min(1,dt*4);n.x+=Math.sin(n.yaw)*sp*dt;n.z+=Math.cos(n.yaw)*sp*dt;const fy=floorAt(n.x,n.z,n.y+1);n.y+=(fy-n.y)*Math.min(1,dt*12);n.am+=((sp?1:0)-n.am)*Math.min(1,dt*6);n.ph+=dt*sp*4.6/n.sc}
  else if(n.play!==undefined){const a=t*.9+n.play*1.57;const tx=-86+Math.cos(a)*(2.4+Math.sin(t*.7+n.play)),tz=74+Math.sin(a*1.3)*2.2;const gx=tx-n.x,gz=tz-n.z,d=Math.hypot(gx,gz);if(d>.2){n.yaw+=angD(n.yaw,Math.atan2(gx,gz))*Math.min(1,dt*6);const s=Math.min(2.4,d*2);n.x+=Math.sin(n.yaw)*s*dt;n.z+=Math.cos(n.yaw)*s*dt;n.am=Math.min(1,s/2);n.ph+=dt*s*6}n.y=floorAt(n.x,n.z)}
  else if(n.mode=='dive')stepDiver(n,dt,t);
  if(!n.out||pd>150||drawn>=limit)continue;
  const C=CROWD[n.type],i=C.n++;drawn++;_p.set(n.x,n.y-(n.sit?(n.pose==7?.88:.90)*n.sc:0),n.z);_e.set(n.pitch||0,n.yaw,0,'YXZ');_s.setScalar(n.sc);_m.compose(_p,_q.setFromEuler(_e),_s);C.im.setMatrixAt(i,_m);C.ia.setXYZW(i,n.ph%(2*PI),n.am,n.pose,n.sd);C.ib.setXY(i,n.pose2,n.mixP);
  if(C.id?.[i]!==n.i){(C.id||(C.id=[]))[i]=n.i;n.col.forEach((c,k)=>{C.cs[k].setXYZ(i,...c);C.cs[k].needsUpdate=true})}
  if(env.rain>.25&&(n.mode=='walk'||n.walking)&&n.sd%.1<.075&&un<64)umb.setMatrixAt(un++,_m);
 }
 for(const k in CROWD){const C=CROWD[k];C.im.count=C.n;C.im.visible=C.n>0;C.im.instanceMatrix.needsUpdate=true;C.ia.needsUpdate=C.ib.needsUpdate=true}umb.count=un;umb.visible=un>0;umb.instanceMatrix.needsUpdate=true;_s.setScalar(1);
}
function stepDiver(n,dt,t){n.t+=dt;
 if(n.st=='stand'){n.x=0;n.z=2.07;n.y=deckY(0)+.92;n.yaw=0;n.pose=n.t<11?0:5;n.am=0;n.pitch=0;if(n.t>17&&n.out){n.st='fly';n.t=0;n.vy=2.6;n.pose=8}}
 else if(n.st=='fly'){n.vy-=9.81*dt;n.y+=n.vy*dt;n.z+=2.1*dt;const f=clamp(n.t/1.9);n.pitch=f*PI*.94;n.pose=n.t<1.1?5:8;if(n.y<1.2){splashes.push({x:n.x,z:n.z+.3,t:0,k:1});n.st='under';n.t=0;n.y=-4}}
 else if(n.st=='under'){if(n.t>1.6){n.st='swim';n.y=-1.35;n.z+=3;n.pose=9;n.pitch=1.35}}
 else if(n.st=='swim'){const tx=-14.6,tz=17,gx=tx-n.x,gz=tz-n.z,d=Math.hypot(gx,gz);n.yaw=Math.atan2(gx,gz);n.x+=gx/d*1.25*dt;n.z+=gz/d*1.25*dt;n.y=-.12+.05*Math.sin(t*3);n.pitch=1.42;if(d<.6){n.st='walk';n.pitch=0;n.pose=0;n.path=route(nearNode(-22,19),nearNode(-19,0)).map(i=>ND[i]).concat([[-6,0],[0,1.2]]);n.path.unshift([-18,18])}}
 else if(n.st=='walk'){const q=n.path[0],gx=q[0]-n.x,gz=q[1]-n.z,d=Math.hypot(gx,gz);if(d<.35){n.path.shift();if(!n.path.length){n.st='stand';n.t=0;return}}else{n.yaw+=angD(n.yaw,Math.atan2(gx,gz))*Math.min(1,dt*6);n.x+=gx/d*1.7*dt;n.z+=gz/d*1.7*dt;n.am=1;n.ph+=dt*8;n.y=floorAt(n.x,n.z,n.y+1)}}
}
const LINES={
 towns:[['Dobar dan! Lijep dan za šetnju.','Good day! A fine day for a walk.'],['Pazi kako staješ, kamen je klizav k’o staklo.','Mind your step, the stone is as slippery as glass.'],['Svrati na kafu, tek je skuhana.','Come in for coffee, it’s just been made.'],['Smokve su ove godine slatke k’o med.','The figs are sweet as honey this year.'],['Autobus za Sarajevo ide s one strane mosta.','The Sarajevo bus goes from across the bridge.'],['Velež igra u nedjelju. Ideš li na utakmicu?','Velež play on Sunday. Are you going to the match?']],
 cafe:[['Polako. Kafa se ne pije s nogu.','Slowly now. You don’t drink coffee standing up.'],['Odavde se vidi svaki skok.','You can see every dive from here.'],['Još jednu s rahat-lokumom, molim.','One more, with Turkish delight, please.']],
 smith:[['Djed mi je kucao za istim ovim nakovnjem.','My grandfather hammered at this same anvil.'],['Džezva mora biti od bakra. Sve drugo je lonac.','A coffee pot must be copper. Anything else is a saucepan.'],['Svaki čekić ima svoj glas. Slušaj.','Every hammer has its own voice. Listen.']],
 cook:[['Deset u pola, s lukom?','Ten in a half loaf, with onion?'],['Samo ćumur. Nikakav plin!','Charcoal only. No gas!']],
 diver:[['Voda je hladna k’o led. Prvo se skvasi!','The water is cold as ice. Wet yourself down first!'],['S mosta se skače otkad je mosta.','People have dived from the bridge as long as there’s been one.'],['Hoćeš probati? Stani uz ogradu i skoči.','Want to try? Stand at the parapet and jump.']],
 watch:[['Tiho, sad će skočiti!','Hush, he’s about to jump!'],['Gledaj mu ruke. K’o lastavica.','Watch his arms. Like a swallow.']],
 officer:[['Dobar dan. Autom se ne može u čaršiju.','Good day. No cars in the old bazaar.'],['Kriva ćuprija? Preko mosta pa lijevo, uz potok.','The crooked bridge? Over the big one, then left along the stream.']],
 tourist:[['Entschuldigung, ist das hier der Weg zur Moschee?','Excuse me, is this the way to the mosque?'],['Three rolls of film already, and it’s only noon!',''],['C’est plus beau que sur la carte postale.','It’s lovelier than on the postcard.']],
 kid:[['Dodaj loptu!','Pass the ball!'],['Kad porastem, i ja ću s mosta!','When I grow up I’ll dive off the bridge too!']],
 jumper:[['Samo da se umiri vjetar…','Just waiting for the wind to drop…']],bather:[['Pusti radio malo glasnije.','Turn the radio up a bit.']],
 rain:[['Bježi pod strehu, sad će pljusak!','Get under the eaves, it’s going to pour!'],['Dobro je došla kiša, ljeto je bilo suho.','The rain is welcome, it’s been a dry summer.']],
 night:[['Laku noć. Pazi na stepenice.','Good night. Mind the steps.'],['Najljepši je most po mjesečini.','The bridge is loveliest by moonlight.']],
 cup:[['Jesi li gledao finale? Argentina u produžecima!','Did you see the final? Argentina, in extra time!']]};
