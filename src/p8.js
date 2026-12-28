/* ───────── 8. Sun, moon, sky and weather ───────── */
const LAT=43.337*PI/180,LON=17.815; // Mostar; clocks on Central European Time, no summer time in 1978
const dirOf=(alt,az)=>new V3(Math.sin(az)*Math.cos(alt),Math.sin(alt),-Math.cos(az)*Math.cos(alt));
function solar(doy,min){const g=2*PI/365*(doy-1+(min/60-12)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g)),
 de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
 const ha=((min+eq+4*LON-60)/4-180)*PI/180,sa=Math.sin(LAT)*Math.sin(de)+Math.cos(LAT)*Math.cos(de)*Math.cos(ha),alt=Math.asin(sa),az=Math.atan2(-Math.sin(ha)*Math.cos(de),Math.sin(de)*Math.cos(LAT)-Math.cos(de)*Math.cos(ha)*Math.sin(LAT));
 const c=(Math.sin(-.833*PI/180)-Math.sin(LAT)*Math.sin(de))/(Math.cos(LAT)*Math.cos(de)),H=Math.acos(clamp(c,-1,1))*180/PI*4,noon=720-eq-4*LON+60;return{alt,az:(az+2*PI)%(2*PI),rise:noon-H,set:noon+H,noon,dir:dirOf(alt,az)}}
function lunar(doy,min){const d=2443509.5+doy-1+(min-60)/1440-2451545,R=PI/180,L=(218.316+13.176396*d)*R,Mm=(134.963+13.064993*d)*R,F=(93.272+13.22935*d)*R,lo=L+6.289*R*Math.sin(Mm),la=5.128*R*Math.sin(F),e=23.44*R,
 ra=Math.atan2(Math.sin(lo)*Math.cos(e)-Math.tan(la)*Math.sin(e),Math.cos(lo)),de=Math.asin(Math.sin(la)*Math.cos(e)+Math.cos(la)*Math.sin(e)*Math.sin(lo)),st=(280.46061837+360.98564737*d+LON)*R,ha=st-ra,
 alt=Math.asin(Math.sin(LAT)*Math.sin(de)+Math.cos(LAT)*Math.cos(de)*Math.cos(ha)),az=Math.atan2(-Math.sin(ha)*Math.cos(de),Math.sin(de)*Math.cos(LAT)-Math.cos(de)*Math.cos(ha)*Math.sin(LAT));
 const sl=(280.46+.9856474*d+1.915*Math.sin((357.528+.9856003*d)*R))*R;return{alt,az,dir:dirOf(alt,az),lit:(1-Math.cos(lo-sl))/2,st}}
const trans=alt=>{const a=Math.max(alt*180/PI,-1.2),m=1/(Math.sin(Math.max(a,-1.2)*PI/180)+.50572*Math.pow(a+6.07995,-1.6364));return[.060,.125,.265].map(k=>Math.exp(-m*k))};
const WX={ // cover, darkness, haze, river mist, rain, wind, lightning
 Clear:[.20,.0,.55,.06,0,.25,0],'Sunny spells':[.52,.12,.7,.08,0,.45,0],Overcast:[.92,.45,1.2,.2,0,.5,0],'River mist':[.40,.1,2.2,1,0,.08,0],Rain:[.97,.62,2.6,.45,.62,.55,0],Storm:[1,.86,3.2,.35,1,1,1]};
const S={min:5*60+45,doy:246,speed:1/60,rate:1/60,weather:'Sunny spells',film:'Slide film',snd:1};let indF=0; // Ramazanski bajram, Sunday 3 September 1978, shortly before the namaz
const wx=WX.Clear.slice();let wet=0,flash=0,nextBolt=6;
const RT=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
const skyLUT=RT(256,128,{wrapS:THREE.RepeatWrapping});
const lutMat=fsMat(`uniform vec3 uSun;const float R0=6360.,R1=6460.;const vec3 bR=vec3(5.8,13.5,33.1)*1e-3;const float bM=5.5e-3;const vec3 bO=vec3(.65,1.881,.085)*1e-3;
 vec2 hit(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
 vec3 dens(float h){return vec3(exp(-h/8.),exp(-h/1.2),max(0.,1.-abs(h-25.)/15.));}
 vec3 T(vec3 d){return exp(-(bR*d.x+bM*1.1*d.y+bO*d.z));}
 void main(){float az=vUv.x*6.28318,v=vUv.y*2.-1.,el=sign(v)*v*v*1.5708;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));d.y=max(d.y,.002);d=normalize(d);vec3 o=vec3(0.,R0+.06,0.);
  float L=hit(o,d,R1).y,ds=L/22.;vec3 od=vec3(0.),sr=vec3(0.),sm=vec3(0.),ms=vec3(0.);
  for(int i=0;i<22;i++){float t=(float(i)+.5)/22.;t=t*t;float dt=ds*2.*(float(i)+.5)/22.;vec3 p=o+d*L*t;float h=length(p)-R0;vec3 q=dens(h)*dt;od+=q;vec2 g=hit(p,uSun,R0);float lit=g.x>0.&&g.x<1e8?0.:1.;
   float Ls=hit(p,uSun,R1).y;vec3 ol=vec3(0.);for(int j=0;j<7;j++){float u=(float(j)+.5)/7.;ol+=dens(length(p+uSun*Ls*u*u)-R0)*Ls*2.*u/7.;}
   vec3 a=T(od+ol)*lit;sr+=a*q.x;sm+=a*q.y;float mu=normalize(p).y;ms+=T(od)*(q.x*bR+q.y*bM)*smoothstep(-.22,.25,uSun.y)*.075*vec3(.75,.9,1.1);}
  float m=dot(d,uSun),pr=.0597*(1.+m*m),g=.76,pm=.1194*(1.-g*g)*(1.+m*m)/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));gl_FragColor=vec4(10.*(sr*bR*pr+sm*bM*pm+ms),1.);}`,{uSun:{value:new V3()}});
const SK={tLUT:{value:skyLUT.texture},uSun:{value:new V3(0,1,0)},uMoon:{value:new V3()},uMLit:{value:1},uCov:{value:.2},uDark:{value:0},uStar:{value:0},uST:{value:0},uFlash:{value:0},uEnv:{value:0},uGnd:{value:new THREE.Color()},uSC:{value:new THREE.Color()},uHaze:{value:.5},uDim:{value:1}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,...SK},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`precision highp float;varying vec3 vD;uniform sampler2D tLUT,tNoise;uniform vec3 uSun,uMoon,uGnd,uSC,uAmb;uniform float uMLit,uCov,uDark,uStar,uST,uFlash,uEnv,uT,uWind,uHaze,uDim;
 vec3 lut(vec3 d){float el=asin(clamp(d.y,-1.,1.));return texture2D(tLUT,vec2(atan(d.x,-d.z)/6.28318,.5+.5*sign(el)*sqrt(abs(el)/1.5708))).rgb;}
 float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float cl(vec2 p){float n=texture2D(tNoise,p*.11).r*.58+texture2D(tNoise,p*.31+.3).g*.27+texture2D(tNoise,p*.83+.7).r*.15;return n;}
 void main(){vec3 d=normalize(vD);vec3 dd=vec3(d.x,max(d.y,.004),d.z);vec3 c=lut(normalize(dd));float mu=dot(d,uSun);
  float grey=dot(c,vec3(.3,.5,.2));
  // night: moonlit air, stars turning about the pole
  float up=max(d.y,0.);float night=uStar;c+=night*(vec3(.0035,.0055,.011)*(1.+1.2*(1.-up))+vec3(.012,.006,.002)*pow(1.-up,9.)+vec3(.010,.014,.022)*uMLit*max(uMoon.y,0.)*(1.+2.*pow(max(dot(d,uMoon),0.),12.)));
  if(night>.02&&uEnv<.5){float a=uST,la=.7564;vec3 q=vec3(d.x*cos(a)+dot(d,vec3(0.,cos(la),sin(la)))*sin(a)*1.,dot(d,vec3(0.,sin(la),-cos(la))),0.);vec3 e1=vec3(1,0,0),e2=vec3(0.,cos(la),sin(la)),e3=vec3(0.,sin(la),-cos(la));vec3 s=vec3(dot(d,e1),dot(d,e2),dot(d,e3));s.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*s.xy;vec3 g=s*140.,i=floor(g),f=fract(g)-.5;float h=hs(i);float st=step(.988,h)*smoothstep(.32,.0,length(f))*pow(fract(h*911.),3.)*5.;float mw=smoothstep(.35,.0,abs(dot(s,normalize(vec3(.45,.75,-.48)))))*texture2D(tNoise,s.xz*.9+.2).r;c+=night*night*smoothstep(-.0,.2,d.y)*(st*vec3(.9,.95,1.)*.35+mw*vec3(.010,.011,.015));}
  if(uEnv<.5){float sd=smoothstep(.99986,.99993,mu);c+=sd*uSC*60.*smoothstep(-.02,.0,d.y);float md=dot(d,uMoon);if(md>.99985){vec3 x=normalize(cross(vec3(0,1,0),uMoon)),y=cross(uMoon,x);vec2 u=vec2(dot(d,x),dot(d,y))/.0165;float r=dot(u,u);if(r<1.){vec3 n=u.x*x+u.y*y-uMoon*sqrt(1.-r);float ph=smoothstep(-.05,.15,dot(n,uSun));c=mix(c,c+vec3(.85,.82,.72)*ph*(.6+.6*texture2D(tNoise,u*.16+.3).r),smoothstep(1.,.85,r));}}}
  // clouds: one sheet at height, lit from the sun side
  vec3 cb=uSC*.10+uAmb*1.1;if(d.y>.008){vec2 p=d.xz/(d.y+.09)*.55+uT*vec2(.0035,.0018)*(1.+3.*uWind);float n=cl(p),t=mix(.78,.20,uCov),den=smoothstep(t,t+.17,n);float n2=cl(p+normalize(uSun.xz+1e-4)*.13*(1.-abs(uSun.y)*.6));float lit=clamp(.55+(n-n2)*5.,0.,1.);float thick=smoothstep(t+.04,t+.34,n);
   float sil=pow(max(mu,0.),14.)*(1.-thick);vec3 cc=uAmb*(1.25-.5*thick)+uSC*(.05+.16*lit*(1.-.55*thick)+sil*.6);cc*=mix(1.,.30,uDark*(.45+.55*thick));cc+=uFlash*vec3(.7,.75,1.)*thick*.8;float fade=smoothstep(.008,.13,d.y);c=mix(c,cc,den*fade*.96);cb=cc;}
  c=mix(c,vec3(grey)*.6+cb*.55,smoothstep(.55,1.,uCov)*(1.-smoothstep(.0,.25,d.y))*.85);
  if(uEnv>.5&&d.y<0.)c=mix(c,uGnd,smoothstep(.0,-.12,d.y));
  if(uEnv<.5)c*=mix(1.,uDim,smoothstep(.55,.0,d.y)*.75+.25);gl_FragColor=vec4(max(c,0.)+uFlash*vec3(.10,.11,.15),1.);}`});
const dome=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),skyMat);dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
const envScene=new THREE.Scene();{const d=new THREE.Mesh(dome.geometry,skyMat);d.frustumCulled=false;envScene.add(d)}
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null,envKey='';
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;const sc=sun.shadow.camera;sc.left=sc.bottom=-78;sc.right=sc.top=78;sc.near=1;sc.far=460;sun.shadow.bias=-.0007;sun.shadow.normalBias=.07;sun.shadow.mapSize.set(Q.sh,Q.sh);sun.shadow.autoUpdate=false;const sunN=new THREE.DirectionalLight(0,1);sunN.castShadow=true;{const c=sunN.shadow.camera;c.left=c.bottom=-21;c.right=c.top=21;c.near=1;c.far=330;sunN.shadow.bias=-.00014;sunN.shadow.normalBias=.028;sunN.shadow.mapSize.set(Q.sh,Q.sh)}scene.add(sun,sun.target,sunN,sunN.target);const shN=new V3();
const lampL=[];for(let i=0;i<Q.lamps;i++){const l=new THREE.PointLight(0xffa04c,0,15,2);scene.add(l);lampL.push(l)}
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1);scene.add(hemi);let sol,lun,expo=.6,nightF=0,sunVis=1,shC=new V3();
function sky(dt,t,force){
 sol=solar(S.doy,S.min);lun=lunar(S.doy,S.min);
 const w=WX[S.weather],k=force?1:1-Math.exp(-dt/3.5);for(let i=0;i<7;i++)wx[i]+=(w[i]-wx[i])*k;
 const rain=clamp((wx[4]-.12)/.5)*wx[4];wet=clamp(wet+(rain>.05?dt*(.05+.10*rain):-dt*.012*(1+2*Math.max(0,sol.dir.y))));if(force)wet=w[4]>0?1:0;
 // passing clouds dim the sun
 const cv=wx[0],pass=sst(.42,.62,fbm(t*.02*(1+2*wx[5]),3.3,3)+(cv-.5)*.55);sunVis+=((1-sst(.72,.97,cv)*.985)*(1-pass*.72*sst(.3,.5,cv))-sunVis)*(force?1:Math.min(1,dt));
 const T=trans(sol.alt),up=sst(-.022,.03,sol.dir.y),E=T.map(v=>v*10*up*sunVis),Em=E[0]+E[1]+E[2];nightF=sst(.10,-.13,sol.alt);
 const mE=.42*lun.lit*sst(-.02,.25,lun.dir.y)*nightF*(1-.9*sst(.5,1,cv)),useMoon=mE*2.8>Em;
 const D=useMoon?lun.dir:sol.dir;U.uSunDir.value.copy(D);if(D.y<.03)U.uSunDir.value.setY(.03).normalize();
 if(useMoon)U.uSunCol.value.setRGB(mE*.72,mE*.86,mE*1.1);else U.uSunCol.value.setRGB(...E);
 sun.color.copy(U.uSunCol.value);sun.intensity=1;
 // ambient, analytic: clear blue skylight, white cloud light, dusk glow, night floor
 const day=sst(-.16,.45,sol.dir.y),dk=1-.62*wx[1],mo=lun.lit*Math.max(0,lun.dir.y)*nightF,g=sst(.55,.95,cv),l=t=>Math.max(t,0),low=sst(.35,-.02,sol.dir.y)*day;
 const A=[mix(.30,.62,g),mix(.46,.66,g),mix(.78,.72,g)].map((v,i)=>v*day*day*dk*.85+[.10,.045,.03][i]*low*2*(1-g)+[.010,.014,.024][i]*nightF+[.012,.018,.030][i]*mo+flash*[.5,.55,.8][i]);
 U.uAmb.value.setRGB(...A);U.uHor.value.setRGB(A[0]*1.1+E[0]*.035,A[1]*1.1+E[1]*.032,A[2]*1.05+E[2]*.03);
 hemi.intensity=1.35;hemi.color.setRGB(A[0]*.7+E[0]*.016,A[1]*.7+E[1]*.016,A[2]*.65+E[2]*.014);hemi.groundColor.setRGB(A[0]*.45+E[0]*.018,A[1]*.42+E[1]*.016,A[2]*.33+E[2]*.012);
 U.uNight.value=clamp(nightF*1.15+sst(.55,1,wx[1])*.42*(1-nightF));U.uWind.value=wx[5];U.uRain.value=rain;U.uWet.value=wet;
 SK.uSun.value.copy(sol.dir);SK.uMoon.value.copy(lun.dir);SK.uMLit.value=lun.lit;SK.uCov.value=cv;SK.uDark.value=wx[1];SK.uStar.value=nightF;SK.uST.value=lun.st;SK.uFlash.value=flash;SK.uSC.value.setRGB(...T.map(v=>v*10*sst(-.06,.02,sol.dir.y)*(1-.8*g)+(useMoon?mE*.5:0)));SK.uHaze.value=wx[2];SK.uDim.value=1-.62*Math.exp(-(((sol.alt-.05)/.16)**2))*(1-.7*g);
 SK.uGnd.value.setRGB(...[.36,.32,.25].map((a,i)=>a*(E[i]*Math.max(0,sol.dir.y)/PI*.8+A[i]*.8)));
 U.uAut.value=sst(262,300,S.doy)*(1-.0)+(S.doy<100?1-sst(72,100,S.doy):0);for(const m of LEAFM)m.alphaTest=.42+.16*sst(300,330,S.doy)+(S.doy<100?.16*(1-sst(80,100,S.doy)):0);
 // exposure follows the light the way a camera meter would
 const key=(Em/3*Math.max(.12,sol.dir.y+.1)+(A[0]+A[1]+A[2])/3*PI)/PI*.5,want=clamp(mix(.40,.52,sst(.05,.5,sol.dir.y))/Math.pow(key+.004,.72),.36,5.4)*(1-.34*wx[1]*(1-nightF))*mix(1,nightF>.5?1.0:1.75,indF);expo+=(want-expo)*(force?1:Math.min(1,dt*1.5));
 if(wx[6]>.5&&!matchMedia('(prefers-reduced-motion:reduce)').matches){nextBolt-=dt;if(nextBolt<0){flash=1;nextBolt=5+Math.random()*13;thunder(.6+Math.random()*2.4)}}flash=Math.max(0,flash-dt*(flash>.55?7:2.2));
 const key2=[Math.round(sol.alt*(sol.alt<.25?90:35)),Math.round(sol.az*12),Math.round(cv*8),Math.round(wx[1]*6),Math.round(sunVis*5),Math.round(mo*8)].join();
 if(key2!=envKey&&(force||envT<=0)){envKey=key2;envT=1.2;lutMat.uniforms.uSun.value.copy(sol.dir);blit(lutMat,skyLUT);const f=SK.uFlash.value;SK.uFlash.value=0;SK.uEnv.value=1;const n=pmrem.fromScene(envScene,.02,.1,50);SK.uEnv.value=0;SK.uFlash.value=f;if(envRT)envRT.dispose();envRT=n;scene.environment=n.texture;scene.environmentIntensity=1.25}envT-=dt;
}
let envT=0;
function aimSun(){const f=new V3();cam.getWorldDirection(f);f.y=0;f.normalize().multiplyScalar(34);shC.copy(cam.position).add(f);shC.y=Math.min(shC.y,17)*.6+4;
 const D=U.uSunDir.value,s=156/Q.sh,q=new THREE.Matrix4().lookAt(D,new V3(),new V3(0,1,0)),qi=q.clone().invert();shC.applyMatrix4(qi);shC.x=Math.round(shC.x/s)*s;shC.y=Math.round(shC.y/s)*s;shC.applyMatrix4(q);sun.target.position.copy(shC);sun.position.copy(shC).addScaledVector(D,230);sun.updateMatrixWorld();sun.target.updateMatrixWorld();
 const s2=42/Q.sh;f.normalize().multiplyScalar(13);shN.copy(cam.position).add(f);shN.applyMatrix4(qi);shN.x=Math.round(shN.x/s2)*s2;shN.y=Math.round(shN.y/s2)*s2;shN.applyMatrix4(q);sunN.target.position.copy(shN);sunN.position.copy(shN).addScaledVector(D,200);sunN.updateMatrixWorld();sunN.target.updateMatrixWorld()}
