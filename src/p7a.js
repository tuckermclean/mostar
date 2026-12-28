/* ───────── 7a. Bodies ─────────
   Meshes come from people/ (MakeHuman's public-domain body and garments, fitted and simplified offline). Every drawn person owns one row of a
   texture: 20 bone matrices, then their colours. Poses are worked out here each frame, hands placed by reach, feet set on the ground. */
const BW=68,BMAX=256,BTX=new Float32Array(BW*BMAX*4),boneT=new THREE.DataTexture(BTX,BW,BMAX,THREE.RGBAFormat,THREE.FloatType);boneT.minFilter=boneT.magFilter=THREE.NearestFilter;boneT.needsUpdate=true;
const HGT={lad:1.80,lad2:1.78,worker:1.75,coat:1.77,elder:1.70,officer:1.82,imam:1.76,smith:1.74,tourist:1.80,lady:1.67,mum:1.65,girl:1.68,nana:1.56,shawl:1.60,boy:1.36,kid:1.28,diver:1.79};
const BODY={},UPB=[-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,0,17,18]; // parent of each bone
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mB=new THREE.Matrix4(),mC=new THREE.Matrix4();
function frameQ(q,dir,ax){const x=frameQ.x.copy(dir).normalize(),z=frameQ.z.crossVectors(x,ax);if(z.lengthSq()<1e-8)z.set(0,0,1);z.normalize();const y=frameQ.y.crossVectors(z,x);return q.setFromRotationMatrix(mB.makeBasis(x,y,z))}frameQ.x=v3();frameQ.y=v3();frameQ.z=v3();
async function loadBodies(dir='ppl/',lo){const j=await fetch(dir+'people.json').then(r=>r.json()),tx=atob(j.bin),by=new Uint8Array(tx.length);for(let i=0;i<tx.length;i++)by[i]=tx.charCodeAt(i);const b=by.buffer;j.bin=0;
 for(const k in j.types){const t=j.types[k],J=[];for(let i=0;i<20;i++)J.push(v3(t.J[i*3],t.J[i*3+1],t.J[i*3+2]));const o={J,h:t.h,face:t.face,wide:{coat:.07,imam:.09,shawl:.08,nana:.06,mum:.06,lad2:.03,kid:.05}[k]||0,off:J.map((p,i)=>i?p.clone().sub(J[UPB[i]]):p.clone())};
  const X=v3(1,0,0),fr=(a,c,ax)=>frameQ(new THREE.Quaternion(),J[c].clone().sub(J[a]),ax).invert();o.arm=[10,6].map((c,s)=>{const u=c+1,ax=v3().crossVectors(J[u+1].clone().sub(J[u]),J[u+2].clone().sub(J[u+1])).normalize(),h=t.hand[1-s];return{c,u,lu:J[u].distanceTo(J[u+1]),lf:J[u+1].distanceTo(J[u+2]),iu:fr(u,u+1,ax),if:fr(u+1,u+2,ax),ih:frameQ(new THREE.Quaternion(),v3(h[0],h[1],h[2]),v3(h[3],h[4],h[5])).invert(),hl:h[6]}});
  o.leg=[17,14].map(c=>({t:c,lt:J[c].distanceTo(J[c+1]),ls:J[c+1].distanceTo(J[c+2]),it:fr(c,c+1,X),is:fr(c+1,c+2,X),ank:J[c+2].y}));
  o.geo=t.lod.map(l=>{const g=new THREE.InstancedBufferGeometry(),n=l.n,a=(nm,A,s,z)=>g.setAttribute(nm,new THREE.BufferAttribute(A,s,z));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,l.I,l.i),1));a('position',new Int16Array(b,l.pos,n*4),4,true);a('normal',new Int8Array(b,l.nr,n*4),4,false);{const N=new Uint8Array(b,l.nr,n*4),Q=new Uint8Array(n*4);for(let i=0;i<n;i++)Q[i*4]=N[i*4+3];a('aL',Q,4,false)}a('uv',new Int16Array(b,l.uv,n*2),2,true);a('bI',new Uint8Array(b,l.ji,n*4),4,false);a('bW',new Uint8Array(b,l.jw,n*4),4,true);const r=new THREE.InstancedBufferAttribute(new Float32Array(BMAX),1);r.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iR',r);g.instanceCount=0;return g});BODY[k]=o}
 const nm=lo?'lo':'hi',R=lo?256:512,[im,mk]=await Promise.all(['skin_','mask_'].map(s=>new Promise((f,x)=>{const i=new Image();i.onload=()=>f(i);i.onerror=x;i.src=dir+s+nm+'.webp'})));const cv=document.createElement('canvas');cv.width=cv.height=R;const c=cv.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(R*R*4*24);
 for(let l=0;l<24;l++){const x=l%4,y=l>>2;c.drawImage(im,x*R,y*R,R,R,0,0,R,R);const a=c.getImageData(0,0,R,R).data;c.drawImage(mk,x*R/2,y*R/2,R/2,R/2,0,0,R,R);const m=c.getImageData(0,0,R,R).data;for(let i=0;i<R*R*4;i+=4)a[i+3]=m[i];if(l==6||l>=11&&l<=13)for(let i=0;i<R;i++)for(let k=0;k<4;k++){if(l!=12||k<3){a[i*4+k]=a[(R*2+i)*4+k];a[(R*(R-1)+i)*4+k]=a[(R*(R-3)+i)*4+k];a[i*R*4+k]=a[(i*R+2)*4+k];a[(i*R+R-1)*4+k]=a[(i*R+R-3)*4+k]}if(l!=12&&k==3)for(let j=0;j<R;j++)a[(i*R+j)*4+3]=255}D.set(a,l*R*R*4)}
 const T=new THREE.DataArrayTexture(D,R,R,24);T.format=THREE.RGBAFormat;T.colorSpace=THREE.SRGBColorSpace;T.wrapS=T.wrapT=THREE.RepeatWrapping;T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.anisotropy=lo?2:8;T.needsUpdate=true;return T}
/* Joint angles for each pose: hips R,L  knees R,L · shoulders R,L  elbows R,L · arms out R,L  lean  nod · turn  forearms in  foot */
function poseA(o,ps,ph,am,sd,t){const br=Math.sin(t*1.6+sd*20)*.02,sw=Math.sin(t*.45+sd*30)*(1-am),K=(k,...a)=>{for(let i=0;i<4;i++)o[k+i]=a[i]};
 // a stride: hip, then a knee that yields a little on landing and folds on the way through
 const g=p=>{const c=Math.cos(p),s=Math.sin(p);return[(.37*s+.045)*am,-(.10+.16*Math.max(0,Math.sin(p*2-.5))*(c<0?1:.15)+.70*Math.pow(Math.max(0,c+.12)/1.12,1.6))*am-.03]};const R=g(ph),L=g(ph+PI);
 K(0,R[0]+.03*sw*0,L[0],R[1]-.05*Math.max(0,sw),L[1]-.05*Math.max(0,-sw));K(4,-R[0]*.78+br,-L[0]*.78+br,.22+.20*am+.14*am*Math.max(0,-Math.sin(ph)),.22+.20*am+.14*am*Math.max(0,Math.sin(ph)));K(8,.055,.055,.035*am,.02);K(12,.35*Math.sin(t*.37+sd*40)*(1-am),.16,0,.05*sw*0);
 const st=()=>K(0,0,0,-.04,-.04),kn=()=>K(0,1.36,1.36,-2.66,-2.66);
 if(ps==1){const q=.5+.5*Math.sin(t*1.9+sd*30);K(4,.12,.36+.20*q,.45,1.15+.5*q);o[8]=.10;o[9]=.08}
 else if(ps==2){K(0,1.46,1.40,-1.44,-1.36);o[10]=.06;o[11]=.06}
 else if(ps==3){K(0,1.38,1.38,-1.30,-1.30);o[10]=.26;o[11]=.30;o[12]=0}
 else if(ps==4){o[12]=0}
 else if(ps==5){K(4,.1,.1,.05,.05);K(8,1.45+.05*Math.sin(t*2),1.45+.05*Math.sin(t*2+1),0,.25);o[12]=0;o[13]=0}
 else if(ps==6){K(4,.35,.70+.12*Math.sin(t*2.2),1.1,.8);o[10]=.16;o[11]=.3}
 else if(ps==7){K(0,1.62,1.30,-1.0,-.25);K(4,-.75,-.75,.02,.02);o[10]=-.42;o[11]=.2}
 else if(ps==8){K(0,0,0,-.02,-.02);K(4,2.95,2.95,.05,.05);K(8,-.05,-.05,0,0);K(12,0,0,1.1,0)}
 else if(ps==9){K(0,Math.sin(t*9)*.3,-Math.sin(t*9)*.3,-.2,-.2);K(4,t*4,t*4+PI,.3,.3);K(8,.07,.07,0,-.6);K(12,0,0,1.1,0)}
 else if(ps==11){st();K(8,.1,.1,0,.18);o[12]=0}
 else if(ps==12){K(0,-.12,-.12,-.03,-.03);K(8,.1,.1,1.45,-.06);o[12]=0}
 else if(ps==13){K(0,.22,.22,-1.74,-1.74);K(8,.2,.2,2.02,.02);K(12,0,0,.15,0)}
 else if(ps==14||ps==16){kn();K(8,.1,.1,.06,ps==14?.20:.12);K(12,0,0,1.25,0)}
 else if(ps==17||ps==18){kn();K(8,.1,.1,.05,.02);K(12,ps==17?-1.05:1.05,0,1.25,0)}
 else if(ps==19){const r=Math.sin(t*1.35+sd*1.2);kn();K(8,.1,.1,.10+.07*r,.20+.10*r);K(12,.10*Math.sin(t*.67+sd),0,1.25,0)}
 else if(ps==15){st();o[12]=0}
 else if(ps==20){st();K(4,.2,.05,.35,.15);o[10]=.07;o[12]=0}
 else if(ps==21){st();K(4,.03,.03,.16,.16);K(8,.07,.07,0,.05);o[12]=0}
 else if(ps>=22){st();o[12]=0;if(ps==27){o[10]=.17;o[11]=.10}else if(ps==25){o[10]=.03;K(12,.25*Math.sin(t*.8+sd*9),0,0,0)}else if(ps==24){o[10]=-.06;K(0,.04*Math.sin(t*7+sd*9),-.04*Math.sin(t*7+sd*9),-.10-.08*Math.max(0,Math.sin(t*7+sd*9)),-.10-.08*Math.max(0,Math.sin(t*7+sd*9)))}else if(ps==28){o[10]=.05}else if(ps==26&&am>.1){const r=g(ph),l=g(ph+PI);K(0,r[0],l[0],r[1],l[1])}}
 return o}
const KP=[...Array(20)].map(()=>v3()),KQ=[...Array(20)].map(()=>new THREE.Quaternion()),kA=new Float32Array(16),kB=new Float32Array(16),XA=v3(1,0,0),YA=v3(0,1,0),ZA=v3(0,0,1),k1=v3(),k2=v3(),k3=v3(),k4=v3(),k5=v3(),kq=new THREE.Quaternion(),kr=new THREE.Quaternion();
const HT={w:v3(),h:v3(),d:v3(),n:v3()},HU={w:v3(),h:v3(),d:v3(),n:v3()};
// where a hand goes: wrist w, elbow hint h, finger direction d, palm normal n
function reach(o,ps,s,b,A,t,sd,carry){const i=s<0?0:1,a=b.arm[i],S=KP[a.u],ch=KQ[3],hd=KP[5],kn=KP[i?15:18],hp=KP[i?14:17],F=b.h/1.78,V=(v,x,y,z)=>v.set(x*F,y*F,z*F),at=(p,x,y,z,q)=>{V(o.w,x,y,z);if(q)o.w.applyQuaternion(q);o.w.add(p)};
 if(carry&&s<0){at(KP[3],-.17,.02,.27,ch);o.h.set(-.5,-1,-.4);o.d.set(.1,.5,.85);o.n.set(1,0,0);return}
 switch(ps){
 case 11:at(KP[1],s*.055,s<0?.085:.065,s<0?.215:.185,ch);o.h.set(s,-.5,-.5);o.d.set(-s,-.18,.12);o.n.set(0,-.1,-1);return;
 case 12:at(kn,s*.005,.085,.075);o.h.set(s*.9,-.1,.5);o.d.set(s*.12,-1,.10);o.n.set(0,-.1,-1);return;
 case 13:o.w.set(s*.215*F,KP[18].y-.03*F,hd.z+.00*F);o.h.set(s*.9,.35,-.6);o.d.set(-s*.08,-.05,1);o.n.set(0,-1,-.05);return;
 case 14:case 17:case 18:case 19:o.w.lerpVectors(hp,kn,.58);o.w.y+=.115*F;o.w.x+=s*.005;o.h.set(s*.8,-.5,-.9);o.d.subVectors(kn,hp).normalize();o.d.y-=.14;o.d.x-=s*.15;o.n.set(0,-1,-.1);return;
 case 15:at(hd,s*.135,-.105,.045);o.h.set(s*.8,-.9,.1);o.d.set(s*.06,1,-.04);o.n.set(0,.1,1);return;
 case 16:at(KP[3],s*.085,-.02,.315,ch);o.h.set(s*.5,-1,-.4);o.d.set(-s*.10,.55,.83);o.n.set(-s*.12,.85,-.5);return;
 case 4:at(hd,s*.088,-.030,.165);o.h.set(s*.7,-1,.1);o.d.set(-s*.40,.80,.42);o.n.set(-s*.9,-.1,-.3);return;
 case 2:{o.w.lerpVectors(hp,kn,.50);o.w.y+=.125*F;o.h.set(s*.8,-.4,-.9);o.d.subVectors(kn,hp).normalize();o.d.x-=s*.35;o.n.set(0,-1,0);if(s<0){const c=Math.sin(t*.35+sd*50),q=c>.86?Math.min(1,(c-.86)/.08):0,e=q*q*(3-2*q);if(e>0){at(hd,-.075,-.155,.150);HT.q=e;V(k5,0,0,0);o.w.lerpVectors(k4.lerpVectors(hp,kn,.50).add(k5.set(0,.125*F,0)),k3.copy(o.w),e);o.d.lerp(k3.set(.45,.80,.25),e);o.n.lerp(k3.set(.2,.1,-1),e)}}return}
 case 3:if(s>0){at(KP[0],.10,.10,.46);o.h.set(.8,-.6,-.4);o.d.set(-.4,-.1,.9);o.n.set(0,-1,0)}else{const h=Math.pow(.5+.5*Math.sin(t*9+sd),3)*(Math.sin(t*.6+sd*9)>-.35?1:0);at(KP[0],-.13,.16+.24*h,.42-.06*h);o.h.set(-.8,-.6,-.4);o.d.set(.25,.25+.5*h,.8);o.n.set(1,0,0)}return;
 case 20:if(s<0){at(KP[3],-.05,-.20,.36,ch);o.h.set(-.6,-.9,-.3);o.d.set(.15,.05,1);o.n.set(1,0,0);return}}
 switch(ps){
 case 22:{const op=Math.abs(Math.sin(t*(8.5+sd*2)+sd*9));at(KP[3],s*(.028+.13*op),.01,.30,ch);o.h.set(s*.8,-.9,-.3);o.d.set(-s*.15,.55,.8);o.n.set(-s,.1,.1);return}
 case 23:if(s<0){at(KP[3],-.10,.17,.50,ch);o.h.set(-.5,-1,-.2);o.d.set(0,.12,1);o.n.set(0,-1,0);o.d.applyQuaternion(ch);return}break;
 case 24:at(hd,s*(.24+.05*Math.sin(t*5+sd*20)),.27+.07*Math.sin(t*7.5+sd*12+i),.05);o.h.set(s*.9,-.8,.1);o.d.set(s*.12,1,.1);o.n.set(0,.1,1);return;
 case 25:at(KP[3],s*.085,-.17,.31,ch);o.h.set(s*.7,-1,-.4);o.d.set(-s*.25,.10,.95);o.n.set(-s*.5,.85,0);return;
 case 26:if(s<0){at(hd,-.05,.235,.07);o.h.set(-1,-.1,.4);o.d.set(.95,-.05,.15);o.n.set(0,-1,0);return}break;
 case 27:at(KP[0],s*.23,.045,.33);o.h.set(s*.7,-.3,-.8);o.d.set(-s*.12,-.05,1);o.n.set(0,-1,0);return;
 case 28:if(s<0){at(hd,-.055,-.075,.150);o.h.set(-.6,-1,0);o.d.set(.55,.80,.12);o.n.set(.1,.05,-1);return}break;
 case 29:if(s<0){at(hd,-.27+.07*Math.sin(t*8+sd*9),.10,.12);o.h.set(-.8,-1,0);o.d.set(.35*Math.sin(t*8+sd*9),1,.05);o.n.set(0,0,1);return}break}
 // everything else swings from the shoulder
 const f=A[4+i],e=f+A[6+i],ou=A[8+i]*s,c=Math.cos(ou),z=Math.sin(ou);k1.set(z*1,-Math.cos(f)*c,Math.sin(f)*c);if(Math.abs(ou)>.6)k1.set(z,-c*Math.cos(f),Math.sin(f)*.3);k2.set(z*.8-s*Math.sin(A[13])*Math.sin(Math.min(1.5,A[6+i])),-Math.cos(e)*c,Math.sin(e)*c);if(Math.abs(ou)>.6)k2.copy(k1);k1.normalize().applyQuaternion(ch);k2.normalize().applyQuaternion(ch);
 o.w.copy(S).addScaledVector(k1,a.lu).addScaledVector(k2,a.lf);o.h.copy(S).addScaledVector(k1,a.lu).sub(k3.addVectors(S,o.w).multiplyScalar(.5)).normalize().multiplyScalar(2).add(k3.set(s*.05,-.05,-.25));o.d.copy(k2);o.n.set(-s,0,-.25).applyQuaternion(ch);
 if(ps==1&&A[6+i]>.8)o.n.set(-s*.6,.8,-.1);if(ps==5||ps==8)o.n.set(0,ps==5?-1:0,ps==5?0:1);if(ps==7){o.d.set(s*.3,-.1,-1);o.n.set(0,-1,0)}}
const SITS=p=>p==2||p==3||p==7;
/* n: x,y,z,yaw,pitch,pose,pose2,mixP,ph,am,sd,sit; writes the 20 bones of row r */
function poseBody(b,n,t,r,sc,carry,lx,lz){const m=n.mixP>.001?n.mixP:0,ps=n.pose|0,p2=n.pose2|0,A=poseA(kA,ps,n.ph,n.am,n.sd,t);if(m){const Z=poseA(kB,p2,n.ph,n.am,n.sd,t);for(let i=0;i<16;i++)A[i]+=(Z[i]-A[i])*m}
 if(ps<2||ps==21||ps>21){A[8]+=b.wide;A[9]+=b.wide}A[12]+=n.hy||0;A[11]+=n.hp||0;const J=b.J,F=b.h/1.78,am=n.am,lean=A[10],sway=am*Math.sin(n.ph),set=(q,p,y=0,z=0)=>q.setFromEuler(BSET.set(p,y,z,'YXZ'));
 set(KQ[0],lean*.55+.04*am,sway*-.09,am*.035*Math.cos(n.ph));set(KQ[1],lean*.80,sway*-.02);set(KQ[2],lean*.95,sway*.05);set(KQ[3],lean*1.02,sway*.10);set(KQ[4],lean+A[11]*.45-(am*.02),A[12]*.45);set(KQ[5],lean+A[11]-(lean>1?0:lean*.5),A[12]);
 KP[0].set(am*.012*Math.cos(n.ph),0,0);const kid=(i)=>KP[i].copy(b.off[i]).applyQuaternion(KQ[UPB[i]]).add(KP[UPB[i]]);for(let i=1;i<6;i++)kid(i);
 let low=1e9;for(let i=0;i<2;i++){const L=b.leg[i],s=i?1:-1,a=A[i],k=a+A[2+i],ks=a>.9?.10:.028;kid(L.t);k1.set(s*ks,-Math.cos(a),Math.sin(a));frameQ(KQ[L.t],k1,XA).multiply(L.it);KP[L.t+1].copy(k1).normalize().multiplyScalar(L.lt).add(KP[L.t]);k2.set(s*(ps==13||a>.9?.0:.012),-Math.cos(k),Math.sin(k));frameQ(KQ[L.t+1],k2,XA).multiply(L.is);KP[L.t+2].copy(k2).normalize().multiplyScalar(L.ls).add(KP[L.t+1]);
  // the foot lies flat, except as it lands and pushes off, or tucks under when kneeling
  const p=n.ph+(i?PI:0),walk=am*(-.28*Math.pow(Math.max(0,Math.sin(p+.35)),4)+.75*Math.pow(Math.max(0,-Math.sin(p-.15)),3)),knl=A[14],fp=knl>0?(-k)+knl:walk;set(KQ[L.t+2],fp,s*-.04);
  const q=KP[L.t+2],c=Math.cos(fp),z=Math.sin(fp),an=L.ank;low=Math.min(low,q.y-an*c+.05*F*z,q.y-an*c-.17*F*z,KP[L.t+1].y-.062*F);if(knl>.5)low=Math.min(low,q.y-.05*F)}
 let up=n.sit?0:-low;if(!n.sit&&(ps==8||ps==9))up=J[0].y;if(n.sit)up=(ps==7?.105:.10)*F;for(let i=0;i<20;i++)KP[i].y+=up;
 for(let i=0;i<2;i++){const a=b.arm[i],s=i?1:-1;KQ[a.c].copy(KQ[3]);kid(a.c);kid(a.u);reach(HT,ps,s,b,A,t,n.sd,carry);if(m){reach(HU,p2,s,b,A,t,n.sd,carry);HT.w.lerp(HU.w,m);HT.h.normalize().lerp(HU.h.normalize(),m);HT.d.normalize().lerp(HU.d.normalize(),m);HT.n.normalize().lerp(HU.n.normalize(),m)}
  const S=KP[a.u],hi=clamp((HT.w.y-S.y)/(.5*F));if(hi>0){KQ[a.c].multiply(kr.setFromAxisAngle(ZA,s*hi*.45));kid(a.u)}
  k1.subVectors(HT.w,S);const D=Math.min(k1.length(),(a.lu+a.lf)*.998),d=k1.normalize();k2.copy(HT.h).addScaledVector(d,-HT.h.dot(d));if(k2.lengthSq()<1e-6)k2.set(0,0,-1);k2.normalize();const x=(a.lu*a.lu-a.lf*a.lf+D*D)/(2*D),h=Math.sqrt(Math.max(0,a.lu*a.lu-x*x));k3.crossVectors(k2,d); // hinge
  KP[a.u+1].copy(S).addScaledVector(d,x).addScaledVector(k2,h);KP[a.u+2].copy(S).addScaledVector(d,D);frameQ(KQ[a.u],k4.subVectors(KP[a.u+1],S),k3).multiply(a.iu);frameQ(KQ[a.u+1],k4.subVectors(KP[a.u+2],KP[a.u+1]),k3).multiply(a.if);frameQ(KQ[a.u+2],HT.d,HT.n).multiply(a.ih)}
 // to the world
 kq.setFromEuler(BSET.set(n.pitch||0,n.yaw,0,'YXZ'));let w=r*BW*4;for(let i=0;i<20;i++){kr.multiplyQuaternions(kq,KQ[i]);mC.makeRotationFromQuaternion(kr);const e=mC.elements,h1=(n.sd*37%1-.5),h2_=(n.sd*91%1-.5),X=i==5?1+.09*h1:i<4?1+.10*h2_:i==4?1+.05*h2_:1,Y=i==5?1+.08*h2_:1,Zz=i==5?1+.05*h1:i<4?1+.14*h2_:i==4?1+.05*h2_:1,p=k1.copy(KP[i]).applyQuaternion(kq),j=J[i];for(let k=0;k<3;k++){const a=e[k]*sc*X,c=e[4+k]*sc*Y,d=e[8+k]*sc*Zz;BTX[w++]=a;BTX[w++]=c;BTX[w++]=d;BTX[w++]=(k==0?p.x*sc+n.x:k==1?p.y*sc+n.y:p.z*sc+n.z)-(a*j.x+c*j.y+d*j.z)}}}

const BSET=new THREE.Euler();
const BODYV=`attribute vec4 bI,bW,aL;attribute float iR;uniform highp sampler2D tBone;
mat4 bM_;void bones(){int r=int(iR+.5);vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int k=0;k<4;k++){float w=bW[k];if(w<=0.)continue;int i=int(bI[k]+.5)*3;a+=w*texelFetch(tBone,ivec2(i,r),0);b+=w*texelFetch(tBone,ivec2(i+1,r),0);c+=w*texelFetch(tBone,ivec2(i+2,r),0);}bM_=mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
vec4 pal(int k){return texelFetch(tBone,ivec2(60+k,int(iR+.5)),0);}
`;
