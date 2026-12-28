/* ───────── 9. Water, rain, mirrors and the film pipeline ───────── */
const SHADOW=`#include <packing>
uniform sampler2D tShadow;uniform mat4 uShM;uniform float uShOn;
float sunShade(vec3 p){vec4 c=uShM*vec4(p,1.);if(uShOn<.5||c.x<.002||c.x>.998||c.y<.002||c.y>.998||c.z>1.)return 1.;return step(c.z-.0012,unpackRGBAToDepth(texture2D(tShadow,c.xy)));}
float sunSoft(vec3 p){vec4 c=uShM*vec4(p,1.);if(uShOn<.5||c.x<.004||c.x>.996||c.y<.004||c.y>.996||c.z>1.)return 1.;vec2 S=vec2(textureSize(tShadow,0)),u=c.xy*S-.5,f=fract(u);u=(floor(u)+.5)/S;float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float w=(x==-1?1.-f.x:x==2?f.x:1.)*(y==-1?1.-f.y:y==2?f.y:1.);s+=w*step(c.z-.0014,unpackRGBAToDepth(texture2D(tShadow,u+vec2(x,y)/S)));}return s/9.;}`;
const W={tRefl:{value:blackTex},uRM:{value:new THREE.Matrix4()},tH:{value:hTex},uSpl:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,99,0))}};
const waterMat=(stream)=>new THREE.ShaderMaterial({uniforms:{...U,...W},side:THREE.DoubleSide,transparent:!!stream,defines:stream?{STREAM:1}:{},vertexShader:`varying vec3 vWP;varying vec4 vR;varying vec2 vF;uniform mat4 uRM;attribute vec2 flow;void main(){vWP=position;vF=flow;vR=uRM*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp float;varying vec3 vWP;varying vec4 vR;varying vec2 vF;uniform sampler2D tRefl,tNoise,tH;uniform vec3 uSunDir,uSunCol,uAmb,uHor;uniform float uT,uRain,uWind;uniform vec4 uSpl[3];
 ${SHADOW}
 vec2 wv(vec2 p){return texture2D(tNoise,p).ba;}
 void main(){vec3 V=cameraPosition-vWP;float dist=length(V);V/=dist;vec2 f=normalize(vF),s=vec2(f.y,-f.x);vec2 q=vec2(dot(vWP.xz,s),dot(vWP.xz,f));
 #ifdef STREAM
  float spd=2.6,amp=.42,dep=.35;
 #else
  vec2 hu=vec2((vWP.x+200.)/360.,(vWP.z+190.)/360.)*(300./301.)+.5/301.;float dep=(hu.x<0.||hu.y<0.||hu.x>1.||hu.y>1.)?2.5:max(0.,-texture2D(tH,hu).r);float spd=.55+.55*smoothstep(.2,2.,dep),amp=.17+.10*uWind+.10*smoothstep(.9,.1,dep);
 #endif
  // two crossing phases carry the ripples downstream without stretching
  float c=uT*.16,a=fract(c),b=fract(c+.5);vec2 w=vec2(0.);float ka=1.-abs(2.*a-1.);
  vec2 fa=vec2(0.,(a-.5)*spd*6.),fb=vec2(.37,(b-.5)*spd*6.+3.1);w+=ka*(wv((q-fa)*vec2(.085,.052))+.7*wv((q-fa)*vec2(.31,.21))+.45*wv((q-fa)*1.1));w+=(1.-ka)*(wv((q-fb)*vec2(.085,.052)+.4)+.7*wv((q-fb)*vec2(.31,.21))+.45*wv((q-fb)*1.1));
  w*=amp*mix(1.,.28,smoothstep(20.,190.,dist));
  if(uRain>.02&&dist<60.){vec2 g=vWP.xz*2.6;for(int k=0;k<2;k++){vec2 ce=floor(g);vec2 rr=fract(sin(ce*mat2(127.1,311.7,269.5,183.3)+float(k))*43758.5);float ph=fract(uT*1.1+rr.x*9.);vec2 dl=fract(g)-.3-.4*rr;float l=length(dl);w+=dl/max(l,.03)*sin(26.*(l-ph*.5))*smoothstep(.1,0.,abs(l-ph*.45))*(1.-ph)*uRain*.5;g=g*1.31+3.7;}}
  float foam=0.;for(int k=0;k<3;k++){vec2 dl=vWP.xz-uSpl[k].xy;float t=uSpl[k].z,l=length(dl);if(t<9.){float r=t*2.3,e=exp(-t*.45)*uSpl[k].w;w+=dl/max(l,.1)*sin((l-r)*4.)*exp(-abs(l-r)*.9)*e*.5;foam+=smoothstep(1.7+t*.7,.1,l)*exp(-t*.75)*uSpl[k].w;}}
  vec3 n3=normalize(vec3(s.x*w.x+f.x*w.y,1.,s.y*w.x+f.y*w.y));float nv=clamp(dot(n3,V),.02,1.),F=.02+.98*pow(1.-nv,5.);F=mix(F,.6*F,smoothstep(60.,200.,dist)*.3);
  float sh=sunSoft(vWP+uSunDir*.05+vec3(w.x,0.,w.y)*.25);vec3 R=reflect(-V,n3);
 #ifdef STREAM
  vec3 refl=mix(uHor,uAmb,clamp(R.y,0.,1.))*.75;
 #else
  vec2 ru=vR.xy/vR.w+n3.xz*vec2(.085,.11)*(1.+2.*smoothstep(0.,60.,dist))*.75;vec3 refl=texture2D(tRefl,clamp(ru,.003,.997)).rgb;
 #endif
  vec3 E=uAmb*3.0+uSunCol*sh*max(uSunDir.y,.05);vec3 kd=vec3(.95,.20,.30);
  float path=dep*(1.+1./max(nv,.25))*.62;vec3 At=exp(-kd*path);vec2 bp=vWP.xz-V.xz/max(V.y,.3)*dep*.6+n3.xz*dep;float bn=texture2D(tNoise,bp*.13).r,b2=texture2D(tNoise,bp*.7).g;float ca=pow(1.-abs(texture2D(tNoise,bp*.23+uT*.012).b*.7+texture2D(tNoise,bp*.21-uT*.011).a*.7),5.);
  vec3 bed=vec3(.40,.36,.28)*(.35+.9*bn)*(.6+.7*b2);vec3 body=bed*E*.318*At*(1.+.55*ca*sh*smoothstep(1.8,.2,dep))+vec3(.012,.118,.092)*E*.318*(1.-exp(-path*.62))*(1.+.35*(w.x+w.y));
  float edge=smoothstep(.20,.02,dep)*smoothstep(.42,.62,texture2D(tNoise,(q-fa)*.33).r+.12*sin(uT*1.5+q.y));
 #ifdef STREAM
  edge=smoothstep(.48,.72,texture2D(tNoise,(q-fa)*.45).r*ka+texture2D(tNoise,(q-fb)*.45).g*(1.-ka))*.8;
 #else
  edge+=smoothstep(.60,.75,texture2D(tNoise,(q-fa)*vec2(.16,.07)).r*ka+texture2D(tNoise,(q-fb)*vec2(.16,.07)).r*(1.-ka))*.35*smoothstep(2.6,.8,dep);
 #endif
  foam=clamp(foam+edge,0.,1.)*(.55+.45*b2);
  vec3 H=normalize(V+uSunDir);float sp=pow(max(dot(n3,H),0.),mix(420.,120.,smoothstep(10.,120.,dist)))*sh;
  vec3 col=mix(body,refl,F)+uSunCol*sp*5.*(F+.05);col=mix(col,vec3(.80,.84,.82)*E*.318,foam);float al_=1.;
 #ifdef STREAM
  al_=smoothstep(-.03,.55,vWP.y);
 #endif
  gl_FragColor=vec4(col,al_);}`});
let river,rainM,splM,sprayM;
function buildWater(){
 const strip=(L,m)=>{const P=[],F=[],I=[];L.forEach(([xl,zl,xr,zr,y,fx,fz],i)=>{P.push(xl,y,zl,xr,y,zr);F.push(fx,fz,fx,fz);if(i){const b=i*2;I.push(b-2,b,b-1,b-1,b,b+1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('flow',new THREE.Float32BufferAttribute(F,2));g.setIndex(I);const me=new THREE.Mesh(g,m);me.frustumCulled=false;scene.add(me);return me};
 const A=[];for(let z=-470;z<=470;z+=5){const c=rc(z),d=(rc(z+1)-rc(z-1))/2;A.push([c-46,z,c+46,z,0,d,1])}river=strip(A,waterMat(0));
 const C=[];for(let i=0;i<STREAM.length-1;i++){const a=STREAM[i],b=STREAM[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,n=Math.ceil(L/2);for(let k=0;k<n+(i==STREAM.length-2);k++){const t=k/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),w=2.3,y=mix(a[2],b[2],t)-.10;if(y<-.05)continue;C.push([x-dz*w,z+dx*w,x+dz*w,z-dx*w,y,dx,dz])}}W.stream=strip(C,waterMat(1));
 // height seen from above: keeps rain out from under eaves and arches
 const rt=new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),oc=new THREE.OrthographicCamera(-180,180,180,-180,1,300);oc.position.set(-20,200,-10);oc.up.set(0,0,1);oc.lookAt(-20,0,-10);oc.updateMatrixWorld();
 const hm=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:`varying float y;void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelMatrix*p;y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'});
 const hid=[river,W.stream,dome,birds,smoke];hid.forEach(m=>m.visible=false);scene.overrideMaterial=hm;const cc=new THREE.Color();renderer.getClearColor(cc);renderer.setClearColor(0x000000,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,oc);scene.overrideMaterial=null;hid.forEach(m=>m.visible=true);renderer.setClearColor(cc,1);
 // camera looked down with +z up, so x is mirrored; copy into world-aligned axes
 const rt2=new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});blit(fsMat('uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vec2(1.-vUv.x,vUv.y));}',{t:{value:rt.texture}}),rt2);U.tRainH.value=rt2.texture;rt.dispose();
 const sky1=new THREE.WebGLRenderTarget(1024,1024,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}),sky2=sky1.clone();
 blit(fsMat(`uniform sampler2D t,g;void main(){vec2 w=vUv*360.;float y0=texture2D(g,vUv).r+.4,v=0.,v2=0.;for(int i=0;i<16;i++){float a=float(i)*.3927+.1,m=0.,m2=0.;vec2 d=vec2(cos(a),sin(a));for(int k=0;k<12;k++){float r=.5+.32*float(k)*(1.+float(k)*.42);float h=texture2D(t,(w+d*r)/360.).r;m=max(m,(h-y0)/r);m2=max(m2,(h-y0-3.5)/r);}v+=1.-m/sqrt(1.+m*m);v2+=1.-m2/sqrt(1.+m2*m2);}gl_FragColor=vec4(v/16.,v2/16.,y0-.4,1.);}`,{t:{value:rt2.texture},g:{value:hTex}}),sky1);
 // Store unfiltered roof height alongside blurred sky visibility. Both use
 // the same 1024² world grid. This saves one fragment sampler on terrain.
 blit(fsMat(`uniform sampler2D t,roof;void main(){vec4 s=vec4(0.);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++)s+=texture2D(t,vUv+vec2(x,y)*1.2/1024.);gl_FragColor=vec4(s.rgb/25.,texture2D(roof,vUv).r);}`,{t:{value:sky1.texture},roof:{value:rt2.texture}}),sky2);sky1.dispose();U.tSkyO.value=sky2.texture;
 // rain
 const r=rng(3),mk=(n,vs,fs,extra={})=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const a=new Float32Array(n*4);for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('iR',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,...extra},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'attribute vec4 iR;uniform float uT,uRain,uWind;uniform vec3 uCam;uniform sampler2D tRainH;varying vec2 q;varying float a;float gy(vec2 p){return texture2D(tRainH,vec2((p.x+200.)/360.,(p.y+190.)/360.)).r;}\n'+vs,fragmentShader:'uniform vec3 uAmb,uSunCol;varying vec2 q;varying float a;\n'+fs}));m.frustumCulled=false;m.layers.set(1);scene.add(m);return m};
 rainM=mk(9000,`void main(){q=position.xy;vec3 b=vec3(26.,20.,26.);vec3 v=vec3(1.6+4.*uWind,-(8.5+2.5*iR.w),.8+2.*uWind);vec3 p=mod(iR.xyz*b+v*uT-uCam,b)-b*.5+uCam;vec3 d=normalize(v),e=normalize(p-uCam),s=normalize(cross(d,e));float L=.26+.34*iR.w;float z=length(p-uCam);vec3 w=p-d*position.y*L+s*position.x*(.0026+z*.00055);a=step(iR.w*.98,uRain)*step(gy(p.xz),p.y)*step(-.0,p.y)*smoothstep(.4,1.6,z);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);}`,`void main(){gl_FragColor=vec4(uAmb*1.3+uSunCol*.06+.004,a*.55*max(0.,1.-q.x*q.x)*max(0.,sin(q.y*3.14159)));}`);
 splM=mk(1100,`void main(){float t=uT*2.6+iR.w*9.,k=floor(t),f=fract(t);vec2 o=fract(iR.xy+vec2(k*.618,k*.382));vec2 b=vec2(17.);vec2 p=mod(o*b-uCam.xz,b)-b*.5+uCam.xz;float y=max(gy(p),0.);q=vec2(position.x,position.y);a=step(iR.z,uRain)*(1.-f);vec3 c=vec3(p.x,y+.015,p.y);vec4 m=viewMatrix*vec4(c,1.);m.x+=position.x*(.025+.07*f);m.y+=position.y*(.03+.07*sin(f*3.14));gl_Position=a>0.&&y<uCam.y+1.?projectionMatrix*m:vec4(2.,2.,2.,1.);}`,`void main(){float d=abs(q.x*q.x*.85+.08-q.y);gl_FragColor=vec4(uAmb*1.4+uSunCol*.08+.004,a*smoothstep(.28,.0,d)*.55);}`);
 sprayM=mk(240,`uniform vec4 uS;void main(){float t=uS.z;q=position.xy*vec2(1.,2.)-vec2(0.,1.);float an=iR.x*6.283,sp=.5+3.2*iR.y;vec3 v=vec3(cos(an)*sp,3.5+7.5*iR.z*(1.-iR.y*.6),sin(an)*sp);vec3 p=vec3(uS.x,0.,uS.y)+v*t-vec3(0.,4.9*t*t,0.);a=step(0.,p.y+.05)*step(t,2.4)*uS.w;vec4 m=viewMatrix*vec4(p,1.);m.xy+=q*(.03+.09*iR.w)*(1.+t*.8);gl_Position=a>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);}`,`void main(){float d=1.-dot(q,q);if(d<0.)discard;gl_FragColor=vec4(uAmb*1.7+uSunCol*.24,a*d*.6);}`,{uS:{value:W.uSpl.value[0]}});sprayM.visible=false;
}
// mirror pass: a second camera under the plane, near plane bent onto the surface
const vC=new THREE.PerspectiveCamera(),mir={a:null,b:null},bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function mirror(y,rt,tm){const p=cam.position,f=new V3(0,0,-1).applyQuaternion(cam.quaternion),u=new V3(0,1,0).applyQuaternion(cam.quaternion);vC.position.set(p.x,2*y-p.y,p.z);
 vC.up.set(u.x,-u.y,u.z);vC.lookAt(p.x+f.x,2*y-(p.y+f.y),p.z+f.z);vC.near=cam.near;vC.far=cam.far;vC.updateMatrixWorld();vC.matrixWorldInverse.copy(vC.matrixWorld).invert();vC.projectionMatrix.copy(cam.projectionMatrix);tm.copy(bias).multiply(vC.projectionMatrix).multiply(vC.matrixWorldInverse);
 const pl=new THREE.Plane().setFromNormalAndCoplanarPoint(new V3(0,1,0),new V3(0,y,0)).applyMatrix4(vC.matrixWorldInverse),e=vC.projectionMatrix.elements,c=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),q=new THREE.Vector4((Math.sign(c.x)+e[8])/e[0],(Math.sign(c.y)+e[9])/e[5],-1,(1+e[10])/e[14]);c.multiplyScalar(2/c.dot(q));e[2]=c.x;e[6]=c.y;e[10]=c.z+1-.003;e[14]=c.w;vC.projectionMatrixInverse.copy(vC.projectionMatrix).invert();
 renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,vC)}
// render targets
let rtS,rtF,rtAO,rtC,rtF2,rtA2,bl=[],VW=1,VH=1,dyn=1,load=0,farP=new V3(0,-99,0);
function sizeAll(){const w=innerWidth,h=innerHeight,px=Math.min(devicePixelRatio||1,Q.px)*dyn;VW=Math.max(2,Math.round(w*px));VH=Math.max(2,Math.round(h*px));{const o=Math.max(px,Math.min(devicePixelRatio||1,2));renderer.setSize(Math.round(w*o),Math.round(h*o),false);finMat.uniforms.uUp.value=o>px*1.04?1:0}[rtS,rtF,rtAO,rtC,rtF2,rtA2,mir.a,mir.b,...bl].forEach(r=>r&&(r.depthTexture&&r.depthTexture.dispose(),r.dispose()));
 rtS=RT(VW,VH,{depthBuffer:true,samples:Q.msaa});rtS.depthTexture=new THREE.DepthTexture(VW,VH);rtS.depthTexture.type=THREE.UnsignedIntType;const hw2=VW>>1,hh=VH>>1;rtF=RT(hw2,hh);rtAO=RT(hw2,hh);rtF2=RT(hw2,hh);rtA2=RT(hw2,hh);smMat.uniforms.uH.value.set(1/hw2,1/hh);rtC=RT(VW,VH);
 const rw=Math.max(64,VW*Q.refl/.8|0),rh=Math.max(64,VH*Q.refl/.8|0);mir.a=RT(rw,rh,{depthBuffer:true});mir.b=RT(rw,rh,{depthBuffer:true});W.tRefl.value=mir.a.texture;bl=[];let a=hw2,b=hh;for(let i=0;i<6&&Math.min(a,b)>7;i++){bl.push(RT(a,b));a>>=1;b>>=1}
 cam.aspect=w/h;cam.fov=0;setFov()}
const PP={tD:{value:null},uPI:{value:new THREE.Matrix4()},uCW:{value:new THREE.Matrix4()},uPx:{value:new THREE.Vector2()}};
const RECON='uniform sampler2D tD;uniform mat4 uPI,uCW;uniform vec2 uPx;vec3 vpos(vec2 u,float d){vec4 p=uPI*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}float ign(vec2 p){ivec2 i=ivec2(p)&3;int k=i.x+i.y*4;const float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);return (b[k]+.5)/16.;}\n';
const aoMat=fsMat(RECON+`uniform mat4 uP;vec3 at(vec2 u){u=(floor(u/uPx)+.5)*uPx;return vpos(u,texture2D(tD,u).r);}void main(){vec2 v=(floor(vUv/uPx+.01)+.5)*uPx;float d=texture2D(tD,v).r;if(d>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vpos(v,d);vec2 e=uPx*2.;vec3 px=at(v+vec2(e.x,0.))-p,mx=p-at(v-vec2(e.x,0.)),py=at(v+vec2(0.,e.y))-p,my=p-at(v-vec2(0.,e.y));
 vec3 n=normalize(cross(abs(px.z)<abs(mx.z)?px:mx,abs(py.z)<abs(my.z)?py:my));float R=min(1.1,.25+-p.z*.05),rs=R*uP[1][1]*.5/-p.z;float a0=ign(gl_FragCoord.xy)*6.283,o=0.;
 for(int i=0;i<11;i++){float t=(float(i)+.5)/11.,a=a0+float(i)*2.39996;vec3 q=at(v+vec2(cos(a)*uPx.x/uPx.y,sin(a))*rs*sqrt(t))-p;float l=length(q);o+=max(0.,dot(q/max(l,1e-4),n)-.10-.0015*-p.z)*smoothstep(R*1.5,R*.4,l);}
 gl_FragColor=vec4(pow(clamp(1.-o/11.*1.75,0.,1.),1.25));}`,{...PP,uP:{value:new THREE.Matrix4()}});
const FG={uHz:{value:0},uMist:{value:0},uL:{value:[...Array(6)].map(()=>new V3(0,-99,0))},uLI:{value:0},uSt:{value:16}};
const fogMat=fsMat(RECON+SHADOW+`uniform sampler2D tNoise;uniform vec3 uSunDir,uSunCol,uAmb,uHor;uniform float uT,uHz,uMist,uLI,uRain,uSt;uniform vec3 uL[6];
 uniform vec4 uMq,uRm,uRh;float ind(vec3 p){vec2 e=p.xz-uRm.xy;e=abs(vec2(e.x*uRm.z-e.y*uRm.w,e.x*uRm.w+e.y*uRm.z))-uRh.xy;if(max(e.x,e.y)<0.&&p.y>uRh.z&&p.y<uRh.w)return .7;vec2 d=p.xz-uMq.xy;vec2 l=abs(vec2(d.x*uMq.z-d.y*uMq.w,d.x*uMq.w+d.y*uMq.z));return step(max(l.x,l.y),5.3)*step(16.5,p.y)*step(p.y,31.);}
 float rho(vec3 p){float m=uMist*exp(-max(p.y,0.)/7.5)*smoothstep(.25,.72,texture2D(tNoise,p.xz*.013+vec2(.004,.011)*uT).r*.7+.3*texture2D(tNoise,vec2(p.x*.04+p.y*.05,p.z*.04)-uT*.013).g);return uHz*(.00115+.0011*uRain)*exp(-max(p.y-10.,0.)/110.)+m*.036+ind(p)*.011;}
 void main(){float d=texture2D(tD,vUv).r;vec3 v=vpos(vUv,min(d,.99999));float D=d>=1.?900.:length(v);vec3 dir=normalize((uCW*vec4(normalize(v),0.)).xyz),o=uCW[3].xyz;float far=min(D,150.);
  float mu=dot(dir,uSunDir),g=.72,ph=.0796*mix(1.,(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5),.80);vec3 amb=uAmb*.95;float T=1.;vec3 L=vec3(0.);float j=ign(gl_FragCoord.xy);
  for(int i=0;i<32;i++){if(float(i)>=uSt)break;float a=(float(i)+j)/uSt;float t=far*a*a,dt=far*2.*a/uSt;vec3 p=o+dir*t;float r=rho(p)*dt;float e=exp(-r);float in_=ind(p);L+=T*(1.-e)*(uSunCol*ph*mix(3.6,9.,in_)*sunShade(p)+amb*(1.-.8*in_));T*=e;}
  if(D>150.){float k=(D-150.)*uHz*.00100*(d>=1.?.16:1.);float e=exp(-k);L+=T*(1.-e)*(uHor*.85+uSunCol*ph*1.1);T*=e;}
  // glow of lamps in damp air, integrated along the ray
  if(uLI>.001)for(int i=0;i<6;i++){vec3 q=o-uL[i];float b=dot(dir,q),c=1./sqrt(max(dot(q,q)-b*b,.02));L+=vec3(1.,.52,.19)*uLI*c*(atan((D+b)*c)-atan(b*c));}
  gl_FragColor=vec4(L,T);}`,{...PP,...U,...FG});
// both half-size layers are smoothed over exactly one jitter tile, without crossing edges in depth
const smMat=fsMat(RECON+`uniform sampler2D tI;uniform vec2 uH;void main(){float z=-vpos(vUv,texture2D(tD,vUv).r).z;vec4 s=vec4(0.);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=vUv+vec2(x,y)*uH;float q=-vpos(u,texture2D(tD,u).r).z,k=1./(.03+abs(q-z)/max(z,.1)*14.);s+=texture2D(tI,u)*k;w+=k;}gl_FragColor=s/w;}`,{...PP,tI:{value:null},uH:{value:new THREE.Vector2()}});
const compMat=fsMat(RECON+`uniform sampler2D tS,tF,tAO;uniform float uAO,uDeep,uT;uniform vec2 uH;uniform vec3 uSunCol,uAmb,uSunDir;uniform sampler2D tNoise;void main(){vec3 c=texture2D(tS,vUv).rgb;float d=texture2D(tD,vUv).r;float z=-vpos(vUv,d).z;vec4 f=vec4(0.);float ao=0.,w=0.;vec2 bs=(floor(vUv/uH-.5)+.5)*uH;for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 u=bs+vec2(x,y)*uH;vec2 bw=1.-abs(vUv-u)/uH;float q=-vpos(u,texture2D(tD,u).r).z;float k=(bw.x*bw.y+.02)/(.02+abs(q-z)/max(z,.1)*10.);f+=texture2D(tF,u)*k;ao+=texture2D(tAO,u).r*k;w+=k;}f/=w;ao/=w;ao=d>=1.?1.:mix(1.,ao,uAO);vec3 o=c*ao*f.a+f.rgb;if(uDeep>0.){vec3 v=vpos(vUv,min(d,.9999));float D=min(length(v),60.);vec3 dir=normalize((uCW*vec4(normalize(v),0.)).xyz);vec3 E=uAmb*2.6+uSunCol*max(uSunDir.y,.05);float up=max(dir.y,0.);vec2 sp=dir.xz/max(abs(dir.y),.25)*.35+uCW[3].xz*.05;
   float ray=pow(texture2D(tNoise,sp*.5+uT*.006).r*texture2D(tNoise,sp*1.3-uT*.009).g*2.6,2.2);vec3 w=vec3(.012,.115,.098)*E*(.30+.9*up*up+.55*ray*(.25+up))*exp(-uDeep*.10);if(d>=1.||dir.y>.02&&D>uDeep/max(dir.y,.02))D=min(D,uDeep/max(dir.y,.05));vec3 at=exp(-D*vec3(.62,.115,.15));o=o*at*vec3(.75,.98,.95)+w*(1.-exp(-D*.17));}
  gl_FragColor=vec4(min(o,vec3(60.)),1.);}`,{...PP,tS:{value:null},tF:{value:null},tAO:{value:null},uAO:{value:1},uDeep:{value:0},uT:U.uT,uSunCol:U.uSunCol,uAmb:U.uAmb,uSunDir:U.uSunDir,tNoise:U.tNoise,uH:smMat.uniforms.uH});
const dnMat=fsMat(`uniform sampler2D t;uniform vec2 e;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 o=(vec2(x,y)-.5)*e;vec3 s=texture2D(t,vUv+o).rgb;float k=(abs(float(x)-.5)<1.&&abs(float(y)-.5)<1.)?3.:1.;if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(0.,l-th)/max(l,1e-3);k/=1.+l*.25;}c+=s*k;W+=k;}gl_FragColor=vec4(c/W,1.);}`,{t:{value:null},e:{value:new THREE.Vector2()},th:{value:0}});
const upMat=fsMat(`uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=(texture2D(t,vUv+vec2(e.x,0.)).rgb+texture2D(t,vUv-vec2(e.x,0.)).rgb+texture2D(t,vUv+vec2(0.,e.y)).rgb+texture2D(t,vUv-vec2(0.,e.y)).rgb)*2.;c+=texture2D(t,vUv+e).rgb+texture2D(t,vUv-e).rgb+texture2D(t,vUv+vec2(e.x,-e.y)).rgb+texture2D(t,vUv+vec2(-e.x,e.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`,{t:{value:null},e:{value:new THREE.Vector2()},k:{value:1}});upMat.blending=THREE.AdditiveBlending;upMat.transparent=true;
// film looks: contrast, saturation, warmth, fade, shadow tint, highlight tint, vignette, grain, bloom
const FILM={'Slide film':[1.05,1.14,.03,.008,[.004,.006,.014],[.018,.007,-.012],.24,.012,1],'Faded print':[.90,.80,.075,.055,[.018,.004,.012],[.030,.012,-.030],.34,.034,1.1],Natural:[1.02,1.0,.0,.0,[0,0,0],[0,0,0],.18,.006,.8],Cine:[1.14,.92,-.01,.012,[-.018,.006,.018],[.028,.008,-.024],.55,.018,1.5],'Black and white':[1.20,0,.0,.01,[0,0,0],[.006,.002,-.004],.5,.036,1.1]};
const finMat=fsMat(`uniform sampler2D t,tB;uniform float uCold,uBlk,uRush,uTun,uFoam;uniform float uE,uT,uC,uSa,uW,uFd,uV,uG,uBl,uAs;uniform vec3 uLo,uHi;uniform vec2 uR;uniform float uUp,uXp;
 // enlarging to the screen: a sharp bicubic instead of the browser's blur
 vec3 big(vec2 u){vec2 s=u*uR,c=floor(s-.5)+.5,f=s-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;vec2 a=(c-1.)/uR,b=(c+o)/uR,d=(c+2.)/uR;vec3 r=texture2D(t,vec2(b.x,a.y)).rgb*w.x*w0.y+texture2D(t,vec2(a.x,b.y)).rgb*w0.x*w.y+texture2D(t,b).rgb*w.x*w.y+texture2D(t,vec2(d.x,b.y)).rgb*w3.x*w.y+texture2D(t,vec2(b.x,d.y)).rgb*w.x*w3.y;return r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);}float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
 // a film curve that lets bright colours fade toward white the way film does, instead of clipping to a hard, candy colour
 vec3 agx(vec3 v){v=mat3(.842479062,.0423282423,.0423756549,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*v;v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;v=pow(max(v,0.),vec3(1.50));v=mix(vec3(dot(v,vec3(.2126,.7152,.0722))),v,1.20);return clamp(mat3(1.196879,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297441,-.0989611768,1.15107367)*v,0.,1.);}
 void main(){vec2 p=1./uR;vec2 cv=vUv-.5;vec3 c=texture2D(t,vUv).rgb,n=texture2D(t,vUv+vec2(0.,p.y)).rgb,s=texture2D(t,vUv-vec2(0.,p.y)).rgb,e=texture2D(t,vUv+vec2(p.x,0.)).rgb,w=texture2D(t,vUv-vec2(p.x,0.)).rgb;if(uUp>.5)c=clamp(big(vUv),min(c,min(min(n,s),min(e,w))),max(c,max(max(n,s),max(e,w))));
  vec3 lm=vec3(.3,.6,.1);float l=dot(c,lm),ln=dot(n,lm),ls=dot(s,lm),le=dot(e,lm),lw=dot(w,lm),mx=max(l,max(max(ln,ls),max(le,lw))),mn=min(l,min(min(ln,ls),min(le,lw)));
  if(uAs>.5&&mx-mn>.12*mx){vec2 dr=vec2(ls-ln,le-lw);dr=dr/(abs(dr.x)+abs(dr.y)+1e-4)*p;c=mix(c,.5*(texture2D(t,vUv+dr*.7).rgb+texture2D(t,vUv-dr*.7).rgb),.75);}else{vec3 q=(n+s+e+w)*.25;c=max(c+clamp((c-q)*.38,-.12*l-.0,.12*l+.0),0.);}
  if(uRush>.01){vec2 o=cv*(.055*uRush);vec3 b=c;for(int i=1;i<8;i++)b+=texture2D(t,vUv-o*float(i)*(.55+.9*h(gl_FragCoord.xy))*.25).rgb;c=mix(c,b/8.,smoothstep(.06,.42,length(cv))*min(1.,uRush*1.6));}
  if(uCold>.01){float r=length(cv);vec2 o=cv*.045*uCold*(.4+r)+vec2(sin(vUv.y*17.+uT*2.1),cos(vUv.x*13.+uT*1.7))*.0035*uCold;vec3 b=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;b+=texture2D(t,clamp(vUv-o*(float(i)*.22)+vec2(cos(a),sin(a))*.006*uCold,.001,.999)).rgb;}c=mix(c,b/8.,min(1.,uCold*1.3));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(.62,.92,1.12),uCold*.65);c*=1.-uCold*.75*smoothstep(.18,.62,r);}
  c+=texture2D(tB,vUv).rgb*uBl;c*=uE;c*=vec3(1.+uW,1.+uW*.15,1.-uW*1.3);
  vec2 q=(vUv-.5)*vec2(min(1.,uR.x/uR.y*.8),1.);c*=1.-uV*smoothstep(.18,.75,length(q))*.85;
  c=agx(c*uXp);float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,uSa);c=mix(vec3(.46),c,uC);c+=uLo*(1.-y)*(1.-y)*2.+uHi*y*2.;c=uFd+c*(1.-uFd*1.5);
  float g=h(gl_FragCoord.xy+fract(uT*7.13)*311.)+h(gl_FragCoord.xy*.71+fract(uT*3.7)*97.)-1.;c+=g*uG*(1.15-y);if(uTun>.01)c*=1.-uTun*smoothstep(.22,.80,length(cv))*1.1;
  if(uFoam>.01){float f=0.;for(int i=0;i<4;i++){float s=float(i)*.7+1.;vec2 u=(cv*vec2(uR.x/uR.y,1.)*(5.+s*5.)-vec2(sin(uT*2.+s)*.3,uT*(2.6+s)));vec2 g=floor(u),r=fract(u)-.5;float k=h(g+s*17.);float q=length(r-(vec2(fract(k*31.),fract(k*7.))-.5)*.42),R=.05+.22*k;f+=(smoothstep(R,R*.75,q)*.35+smoothstep(R*.35,.0,abs(q-R*.86))*.6)*step(1.-uFoam*1.1,fract(k*13.));}c=mix(c,vec3(.86,.96,.95),clamp(f*.9+uFoam*uFoam*uFoam*.95*(.55+.45*texture2D(tB,vUv*.3+.2).g),0.,.96));}
  gl_FragColor=vec4(clamp(c,0.,1.)*(1.-uBlk),1.);}`,{uRush:{value:0},uTun:{value:0},uFoam:{value:0},uCold:{value:0},uBlk:{value:0},t:{value:null},tB:{value:null},uE:{value:1},uT:U.uT,uC:{value:1},uSa:{value:1},uW:{value:0},uFd:{value:0},uV:{value:0},uG:{value:0},uBl:{value:.1},uAs:{value:0},uUp:{value:0},uXp:{value:2.1},uLo:{value:new V3()},uHi:{value:new V3()},uR:{value:new THREE.Vector2()}});
let fr=0,hasPud=0,far_n=0;const fru=new THREE.Frustum(),fm=new THREE.Matrix4(),sph=new THREE.Sphere();
const seesRiver=()=>{fru.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));for(let z=-240;z<=240;z+=20){sph.center.set(rc(z),0,z);sph.radius=24;if(cam.position.distanceTo(sph.center)<190&&fru.intersectsSphere(sph))return true}return false};
function draw(P){fr++;renderer.info.reset();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();U.uCam.value.copy(cam.position);dome.position.set(0,0,0);
 aimSun();const cp=cam.position;for(const m of FINE)m.visible=cp.distanceTo(m.userData.c.center)-m.userData.c.radius<(m.userData.D==2?42:m.userData.D==1?70:200)*(Q.msaa?1:.7)&&(m.userData.D<3||(m.userData.D==3?warmF()>.35:(ramazan(S.doy)||bajramOf(S.doy))&&nightF>.3));U.uPom.value=qName=='High'||qName=='Medium'&&!coarse?1:0;
 renderer.shadowMap.needsUpdate=fr<4||fr%(1+(Q.sh<2000)+load)==0;if(renderer.shadowMap.needsUpdate){const far=fr<4||farP.distanceTo(cp)>5||(far_n=(far_n||0)+1)%4==0;sun.shadow.needsUpdate=far;if(far)farP.copy(cp)}
 const under=cam.position.y<.02;const sm=()=>{if(sun.shadow.map){U.tShadow.value=sun.shadow.map.texture;U.uShM.value.copy(sun.shadow.matrix);U.uShOn.value=1}};
 U.tPud.value=blackTex;U.uPudOn.value=0;river.visible=W.stream.visible=false;cam.layers.disable(1);const hid=[...FINE.filter(m=>m.visible),...Object.entries(CROWD).filter(([k,c])=>k!='diver').map(e=>e[1].im)];const vis=v=>hid.forEach(m=>m.visible=v);vis(false);
 const high=cam.position.y>9,every=(Q.msaa==0?3:high?2:1)+load;let did=0;if(!under&&fr%every==0&&seesRiver()){mirror(0,mir.a,W.uRM.value);did=1;sm()}
 vis(true);if(Q.pud&&wet>.3&&(!did||every==1)&&P.y>1){U.uPudY.value=P.y;mirror(P.y+.03,mir.b,U.uPudM.value);sm();hasPud=1}if(!Q.pud||wet<=.3)hasPud=0;
 river.visible=W.stream.visible=true;cam.layers.enable(1);if(hasPud){U.tPud.value=mir.b.texture;U.uPudOn.value=1}
 rainM.visible=splM.visible=U.uRain.value>.01&&!under;if(under)sprayM.visible=false;rainM.geometry.instanceCount=Q.drops;
 renderer.setRenderTarget(rtS);renderer.clear();renderer.render(scene,cam);sm();
 PP.tD.value=rtS.depthTexture;PP.uPI.value.copy(cam.projectionMatrixInverse);PP.uCW.value.copy(cam.matrixWorld);PP.uPx.value.set(1/VW,1/VH);
 if(Q.ao){aoMat.uniforms.uP.value.copy(cam.projectionMatrix);blit(aoMat,rtAO);smMat.uniforms.tI.value=rtAO.texture;blit(smMat,rtA2)}
 const dawn=Math.exp(-(((S.min-sol.rise-25)/75)**2));FG.uHz.value=wx[2]*(1+.5*dawn);FG.uMist.value=wx[3]+dawn*.22*(1-wx[4]);FG.uSt.value=Q.steps;FG.uLI.value=.0009*(1+wx[2]*.9+wx[3]*4)*sst(.25,.6,U.uNight.value);blit(fogMat,rtF);smMat.uniforms.tI.value=rtF.texture;blit(smMat,rtF2);
 const c=compMat.uniforms;c.tS.value=rtS.texture;c.tF.value=rtF2.texture;c.tAO.value=rtA2.texture;c.uAO.value=Q.ao?.92:0;c.uDeep.value=under?Math.max(.05,-cam.position.y):0;blit(compMat,rtC);
 let src=rtC;dnMat.uniforms.th.value=.85/expo;bl.forEach((r,i)=>{dnMat.uniforms.t.value=src.texture;dnMat.uniforms.e.value.set(1/src.width,1/src.height);blit(dnMat,r);dnMat.uniforms.th.value=0;src=r});renderer.autoClear=false;for(let i=bl.length-1;i>0;i--){upMat.uniforms.t.value=bl[i].texture;upMat.uniforms.e.value.set(1/bl[i].width,1/bl[i].height);upMat.uniforms.k.value=.82;blit(upMat,bl[i-1])}renderer.autoClear=true;
 const f=finMat.uniforms,F=FILM[S.film];f.t.value=rtC.texture;f.tB.value=bl[0].texture;f.uE.value=expo;f.uC.value=F[0];f.uSa.value=F[1];f.uW.value=F[2];f.uFd.value=F[3];f.uLo.value.set(...F[4]);f.uHi.value.set(...F[5]);f.uV.value=F[6];f.uG.value=F[7];f.uBl.value=.085*F[8]*(1+.7*nightF);f.uAs.value=Q.msaa?0:1;f.uR.value.set(VW,VH);blit(finMat,null)}
