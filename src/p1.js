import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
/* ───────── 1. Core: maths, renderer, shared uniforms, generated PBR textures ───────── */
const $=s=>document.getElementById(s), V3=THREE.Vector3, PI=Math.PI;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(h2(i,j),h2(i+1,j),a),mix(h2(i,j+1),h2(i+1,j+1),a),b)};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s};
const coarse=matchMedia('(pointer:coarse)').matches;
const QUAL={
 Low:{px:coarse?1.2:.8,sh:1024,msaa:0,refl:.3,ao:0,steps:10,npc:58,pud:0,drops:2500,lamps:3},
 Medium:{px:coarse?1.6:1.05,sh:1536,msaa:4,refl:.42,ao:1,steps:16,npc:104,pud:1,drops:5000,lamps:4},
 High:{px:1.6,sh:2048,msaa:4,refl:.55,ao:1,steps:26,npc:150,pud:1,drops:9000,lamps:6}};
let qName=coarse?'Medium':'High', Q=QUAL[qName];
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;
$('view').appendChild(renderer.domElement);
const MAXA=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(68,1,.1,5200);
cam.layers.enable(1); // layer 1: things left out of the mirror passes (rain)
const blackTex=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);blackTex.needsUpdate=true;
// every material shares these
const U={tNoise:{value:null},uT:{value:0},uAut:{value:0},uPom:{value:0},uMq:{value:new THREE.Vector4(0,0,1,0)},uRm:{value:new THREE.Vector4(0,0,1,0)},uRh:{value:new THREE.Vector4(-9,-9,0,0)},uWet:{value:0},uRain:{value:0},uNight:{value:0},uWind:{value:.3},uSunDir:{value:new V3(0,1,0)},uSunCol:{value:new THREE.Color(1,1,1)},
 uAmb:{value:new THREE.Color(.2,.25,.3)},uHor:{value:new THREE.Color(.4,.5,.6)},tRainH:{value:blackTex},tSkyO:{value:blackTex},tPud:{value:blackTex},uPudM:{value:new THREE.Matrix4()},uPudY:{value:0},uPudOn:{value:0},
 tShadow:{value:blackTex},uShM:{value:new THREE.Matrix4()},uShOn:{value:0},uCam:{value:new V3()}};

const fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),fsScene=new THREE.Scene(),fsQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fsQuad.frustumCulled=false;fsScene.add(fsQuad);
function blit(mat,rt){fsQuad.material=mat;renderer.setRenderTarget(rt);renderer.render(fsScene,fsCam)}
const fsMat=(frag,uniforms={},defines={})=>new THREE.ShaderMaterial({uniforms,defines,depthTest:false,depthWrite:false,blending:THREE.NoBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 vUv;\n'+frag});

/* Sunlight: a wide shadow map for the town and a fine one that travels with the viewer, both softly filtered.
   Sunlit stone then throws some of that light back into the shade: a few looks into the wide map ask how sunny it is just in front of each surface. */
{const C=THREE.ShaderChunk;let q=C.shadowmap_pars_fragment;const a=q.indexOf('float getShadow('),b=q.indexOf('#if defined( SHADOWMAP_TYPE_PCF )',a),e=q.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',b);
 q=q.slice(0,b)+`#if defined( SHADOWMAP_TYPE_PCF )
  {vec2 tx=1./shadowMapSize,uv=shadowCoord.xy*shadowMapSize-.5,f=fract(uv);uv=(floor(uv)+.5)*tx;float z=shadowCoord.z;shadow=0.;
  for(int y=-1;y<=2;y++){float wy=y==-1?1.-f.y:y==2?f.y:1.;for(int x=-1;x<=2;x++){float wx=x==-1?1.-f.x:x==2?f.x:1.;shadow+=wx*wy*texture2DCompare(shadowMap,uv+vec2(x,y)*tx,z);}}shadow/=9.;}
 `+q.slice(e);
 q=q.replace('varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];','varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];\n#if NUM_DIR_LIGHT_SHADOWS > 1\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif');C.shadowmap_pars_fragment=q;
 let l=C.lights_fragment_begin;const i=l.indexOf('#pragma unroll_loop_start',l.indexOf('DirectionalLight directionalLight;')),j=l.indexOf('#pragma unroll_loop_end',i)+23;
 l=l.slice(0,i)+`directionalLight=directionalLights[0];getDirectionalLightInfo(directionalLight,directLight);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){vec3 nc=vDirectionalShadowCoord[1].xyz;vec2 e_=abs(nc.xy-.5);float k_=smoothstep(.495,.43,max(e_.x,e_.y))*step(nc.z,1.),s_=1.;
  if(k_<1.){directionalLightShadow=directionalLightShadows[0];s_=getShadow(directionalShadowMap[0],directionalLightShadow.shadowMapSize,1.,directionalLightShadow.shadowBias,1.,vDirectionalShadowCoord[0]);}
  if(k_>0.){directionalLightShadow=directionalLightShadows[1];s_=mix(s_,getShadow(directionalShadowMap[1],directionalLightShadow.shadowMapSize,1.,directionalLightShadow.shadowBias,1.,vDirectionalShadowCoord[1]),k_);}directLight.color*=s_;}
 #endif
 RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
`+l.slice(j);
 l=l.replace('#if defined( RE_IndirectSpecular )',`#if defined( RE_IndirectDiffuse ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
 if(receiveShadow){vec3 wn=inverseTransformDirection(geometryNormal,viewMatrix),sd_=inverseTransformDirection(directionalLights[0].direction,viewMatrix),tg=normalize(abs(wn.y)<.8?vec3(-wn.z,0.,wn.x):vec3(1.,0.,0.)),bt=cross(wn,tg);float lit=0.;vec4 c0=vDirectionalShadowCoord[0];
  for(int i=0;i<5;i++){vec3 o_=wn*(i==0?1.1:i<3?2.2:3.6)+tg*(i==1?1.6:i==2?-1.6:i==3?2.6:i==4?-2.6:0.)+bt*(i==3?1.2:i==4?-1.2:0.);o_.y-=.6*(1.-abs(wn.y))*length(o_)*.5;vec3 q_=c0.xyz+(directionalShadowMatrix[0]*vec4(o_,0.)).xyz;lit+=texture2DCompare(directionalShadowMap[0],q_.xy,q_.z-.0035);}
  irradiance+=directionalLights[0].color*vec3(.62,.52,.39)*(lit/5.)*(.22+.42*clamp(sd_.y,0.,1.))*(.80-.30*wn.y);}
 #endif
 #if defined( RE_IndirectSpecular )`);C.lights_fragment_begin=l}

const NOISE=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vnP(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=h21(mod(i,per)),b=h21(mod(i+vec2(1,0),per)),c=h21(mod(i+vec2(0,1),per)),d=h21(mod(i+1.,per));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbP(vec2 uv,vec2 f,int o){float s=0.,a=.5;for(int i=0;i<8;i++){if(i>=o)break;s+=a*vnP(uv*f+float(i)*7.,f);f*=2.;a*=.5;}return s;}
vec4 voP(vec2 p,vec2 per,float j){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per);vec2 r=g+.5+(h22(c)-.5)*j-f;float d=dot(r,r);if(d<a){b=a;a=d;id=c;}else if(d<b)b=d;}
 return vec4(sqrt(a),sqrt(b),id);}`;
// Each surface writes linear albedo a, height h (metres-ish), roughness r, occlusion o.
const SURF={
ashlar:[1.0,`float n=8.;float row=floor(uv.y*n);float rh=h11(row+3.);float x=uv.x*4.+rh*1.7;float jit=.0;
 float col=floor(x),fx=fract(x);float cut=.5+.32*(h21(vec2(mod(col,4.),row))-.5);float sub=step(cut,fx);bool sp=h21(vec2(mod(col,4.),row)+9.)>.35;
 float lx=sp?(sub<.5?fx/cut:(fx-cut)/(1.-cut)):fx;float wx=sp?(sub<.5?cut:1.-cut):1.;float id=h21(vec2(mod(col,4.)+(sp?sub*7.:0.),row)+31.);
 float ex=min(lx,1.-lx)*wx/4.,ey=min(fract(uv.y*n),1.-fract(uv.y*n))/n;float ch=fbP(uv,vec2(40.),3)*.006;float e=min(ex,ey)-ch*.7;
 float m=smoothstep(.0005,.0055,e);float pit=smoothstep(.62,.8,fbP(uv,vec2(90.),3));float big=fbP(uv,vec2(5.),5),st=fbP(uv,vec2(26.,3.),4);
 h=m*(.75+.25*id)+.10*fbP(uv,vec2(30.),4)-.18*pit*m;
 a=mix(vec3(.60,.52,.40),vec3(.76,.69,.57),id);a*=.80+.38*big;a=mix(a,a*vec3(.62,.62,.60),smoothstep(.48,.75,st)*.55);a*=mix(.55,1.,m);a*=1.-.22*pit;
 r=.86-.10*id;o=mix(.45,1.,m)*(1.-.25*pit);`],
pave:[.8,`vec4 v=voP(uv*vec2(5.,6.),vec2(5.,6.),.75);float e=v.y-v.x;float m=smoothstep(.015,.10,e-.05*fbP(uv,vec2(24.),3));float id=h21(v.zw+5.);
 h=m*(.8+.2*id)+.06*fbP(uv,vec2(18.),4);a=mix(vec3(.50,.46,.39),vec3(.70,.65,.56),id)*(.78+.42*fbP(uv,vec2(7.),5));a*=mix(.42,1.,m);r=mix(.95,.42+.2*fbP(uv,vec2(9.),4),m);o=mix(.4,1.,m);`],
rubble:[1.25,`vec2 w=vec2(vnP(uv*6.,vec2(6.)),vnP(uv*6.+3.,vec2(6.)))*.35;vec4 v=voP(uv*vec2(8.,17.)+w,vec2(8.,17.),.72);float e=v.y-v.x;float m=smoothstep(.0,.11,e+.05*fbP(uv,vec2(30.),3)-.02);float id=h21(v.zw+2.);float f=fbP(uv,vec2(20.),5);
 h=m*(.55+.45*id)+.25*f;vec3 c=mix(vec3(.42,.38,.31),vec3(.70,.64,.53),id);c=mix(c,vec3(.55,.42,.31),step(.88,h21(v.zw+8.))*.6);a=mix(vec3(.56,.51,.42)*(.62+.6*f),c*(.68+.65*f),m);r=.92;o=mix(.72,1.,m);`],
cobble:[1.5,`vec2 w=vec2(vnP(uv*7.,vec2(7.)),vnP(uv*7.+3.,vec2(7.)))*.5;vec4 v=voP(uv*20.+w,vec2(20.),.62);float e=v.y-v.x;float dome=1.-smoothstep(.0,.62,v.x);float m=smoothstep(.02,.20,e);float id=h21(v.zw+1.);float f=fbP(uv,vec2(14.),5);
 h=m*(.35+.65*sqrt(max(dome,0.)))+.1*f+.12*id*m;vec3 c=mix(vec3(.30,.28,.25),vec3(.60,.56,.48),id*id);c=mix(c,vec3(.44,.33,.26),step(.9,h21(v.zw+4.)));a=mix(vec3(.17,.145,.105)*(.6+.8*f),c*(.75+.5*f),m);a=mix(a,vec3(.12,.16,.05),(1.-m)*smoothstep(.5,.7,fbP(uv,vec2(4.),4))*.7);
 r=mix(.97,.50+.25*id,m);o=mix(.35,1.,m);`],
plaster:[.35,`float b=fbP(uv,vec2(4.),6),f=fbP(uv,vec2(38.),4);float cr=abs(fbP(uv+.02*f,vec2(5.),5)-.5);float crack=1.-smoothstep(.0,.006,cr)*1.;crack*=step(.55,fbP(uv,vec2(3.),2));
 float tro=fbP(uv,vec2(9.,30.),4);h=.4*b+.25*f+.3*tro-.22*crack;float peel=smoothstep(.66,.70,fbP(uv,vec2(6.),6));a=vec3(.93,.91,.86)*(.82+.28*b);a=mix(a,vec3(.60,.52,.42)*(.7+.5*f),peel*.7);h-=peel*.5;a*=1.-.22*crack;r=.93;o=1.-.15*crack;`],
slab:[1.5,`float n=5.;float y=uv.y*n;float row=floor(y),fy=fract(y);float x=uv.x*4.+h11(row+1.)*3.;x+=.12*sin(uv.x*6.2832*3.+row);float c=mod(floor(x),4.),fx=fract(x);float id=h21(vec2(c,row)+3.);float ed=min(fx,1.-fx);float f=fbP(uv,vec2(12.),6);
 float lip=fy+.10*(f-.5)+.08*(id-.5);float m=smoothstep(.0,.05,ed)*smoothstep(.0,.06,lip);h=m*(1.1-.85*fy+.25*id)+.22*f;a=mix(vec3(.42,.41,.37),vec3(.68,.65,.58),id)*(.6+.7*f);
 float li=smoothstep(.60,.68,fbP(uv,vec2(22.),5));a=mix(a,vec3(.48,.40,.17),li*.45*step(.4,id));a=mix(a,vec3(.19,.18,.16),smoothstep(.52,.70,fbP(uv,vec2(9.),5))*.45);a*=mix(.32,1.,m);r=.9;o=mix(.4,1.,m);`],
tile:[1.2,`float n=6.,k=9.;float y=uv.y*n,row=floor(y),fy=fract(y),x=uv.x*k,c=mod(floor(x),k),fx=fract(x);float id=h21(vec2(c,row));float w=sin(fx*3.14159);float f=fbP(uv,vec2(16.),5);
 h=w*.9+(1.-fy)*.45+.08*f;a=mix(vec3(.40,.155,.075),vec3(.66,.32,.17),id)*(.65+.7*f);a=mix(a,vec3(.25,.22,.18),smoothstep(.55,.75,fbP(uv,vec2(7.),5))*.5);float m=smoothstep(.0,.16,w)*smoothstep(.0,.07,fy);a*=mix(.3,1.,m);r=.88;o=mix(.35,1.,m);`],
wood:[.6,`float n=6.;float x=uv.x*n,c=mod(floor(x),n),fx=fract(x);float id=h11(c+4.);float g=fbP(vec2(uv.x+.01*sin(uv.y*12.566+id*9.),uv.y+id),vec2(64.,4.),5),g2=fbP(uv,vec2(130.,6.),3);float m=smoothstep(.0,.05,min(fx,1.-fx));
 h=m*(.7+.3*id)+.35*g+.15*g2;a=mix(vec3(.20,.125,.07),vec3(.40,.27,.165),g)*(.75+.5*id);a*=mix(.3,1.,m)*(.8+.35*g2);r=.80;o=mix(.4,1.,m);`],
rock:[2.4,`vec2 w=vec2(fbP(uv,vec2(3.),4),fbP(uv+.37,vec2(3.),4))-.5;vec2 q=uv+w*.16;float s=fbP(vec2(q.x,q.y),vec2(4.,14.),6),r1=1.-abs(2.*fbP(q,vec2(6.),6)-1.),cr=1.-smoothstep(0.,.014,abs(fbP(q+.2,vec2(7.,5.),5)-.5));float f=fbP(uv,vec2(30.),5);
 h=.8*s+.9*r1+.3*f-.12*cr;a=mix(vec3(.36,.33,.28),vec3(.66,.61,.52),clamp(s*1.1+r1*.25-.15,0.,1.))*(.7+.55*f);a=mix(a,vec3(.20,.185,.165),smoothstep(.5,.72,fbP(uv,vec2(18.,2.),5))*.6);a=mix(a,vec3(.55,.39,.24),smoothstep(.58,.75,fbP(uv+.5,vec2(5.),5))*.4);a*=1.-.16*cr;r=.92;o=clamp(.55+.45*r1-.1*cr,0.,1.);`],
ground:[1.0,`float f=fbP(uv,vec2(9.),6),g=fbP(uv,vec2(60.,60.),4);vec4 v=voP(uv*22.,vec2(22.),.9);float peb=step(.72,h21(v.zw))*(1.-smoothstep(.2,.34,v.x));float gr=smoothstep(.42,.58,fbP(uv+.3,vec2(5.),5));float bl=pow(fbP(uv,vec2(120.,50.),3),1.5);
 a=mix(vec3(.36,.29,.20)*(.6+.8*f),mix(vec3(.17,.19,.07),vec3(.40,.37,.17),bl)*(.6+.9*g),gr);a=mix(a,vec3(.58,.54,.47),peb*.8);h=.5*f+.35*g*gr+.5*peb+.4*bl*gr;r=.96;o=.7+.3*f;`],
copper:[.35,`vec4 v=voP(uv*14.,vec2(14.),.6);h=.6*v.x+.05*fbP(uv,vec2(8.),4);float s=fbP(uv,vec2(5.),6);a=vec3(1.)*(.72+.42*s);r=.22+.30*smoothstep(.4,.7,s);o=1.;`],
cloth:[.25,`vec2 p=uv*64.;float w=abs(sin(p.x*3.14159))*step(.5,fract((floor(p.x)+floor(p.y))*.5))+abs(sin(p.y*3.14159))*(1.-step(.5,fract((floor(p.x)+floor(p.y))*.5)));float f=fbP(uv,vec2(6.),5);h=.35*w+.3*f;a=vec3(.86)*(.8+.35*f)*(.85+.2*w);r=.95;o=1.;`]};
const TEX={};
function makeSurf(name,res){
 const [bump,code]=SURF[name];
 const mk=()=>{const t=new THREE.WebGLRenderTarget(res,res,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,anisotropy:MAXA});return t};
 const A=mk(),N=mk(),body=NOISE+`void surf(vec2 uv,out vec3 a,out float h,out float r,out float o){a=vec3(.5);h=0.;r=.9;o=1.;${code}}`;
 const a=fsMat(body+'void main(){vec3 a;float h,r,o;surf(vUv,a,h,r,o);gl_FragColor=vec4(sqrt(clamp(a,0.,1.)),clamp(h*.5,0.,1.));}');
 const n=fsMat(body+`void main(){vec3 a;float h,r,o,hx,hy,q,s;float e=1.5/${res}.;surf(vUv,a,h,r,o);surf(fract(vUv+vec2(e,0.)),a,hx,q,s);surf(fract(vUv+vec2(0.,e)),a,hy,q,s);
 vec2 g=vec2(h-hx,h-hy)*${(bump*2.6).toFixed(2)};vec3 nn=normalize(vec3(g,1.));gl_FragColor=vec4(nn.xy*.5+.5,r,o);}`);
 blit(a,A);blit(n,N);a.dispose();n.dispose();TEX[name]={A:A.texture,N:N.texture};
}
/* Scanned stone, wood and plaster (Poly Haven and ambientCG, public domain), regraded to Herzegovina limestone.
   Files: _d colour, _m normal xy + roughness, _o occlusion + height. Packed on the GPU into the same two maps the drawn surfaces use. */
const SCAN=['ashlar','rubble','quay','cobble','pave','plaster','slab','wood','rock','ground','shore','tile'];
const loadImg=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('missing '+u));i.src=u});
async function scanSurf(name,dir){try{const im=await Promise.all(['_d.webp','_m.jpg','_o.jpg'].map(s=>loadImg(`tex/${dir}/${name}${s}`)));
  const T=im.map(i=>{const t=new THREE.Texture(i);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}),res=im[0].width,mk=()=>new THREE.WebGLRenderTarget(res,res,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,anisotropy:MAXA}),A=mk(),N=mk(),u={d:{value:T[0]},m:{value:T[1]},o:{value:T[2]}};
  const a=fsMat('uniform sampler2D d,m,o;void main(){vec3 c=pow(texture2D(d,vUv).rgb,vec3(2.2));gl_FragColor=vec4(sqrt(c),texture2D(o,vUv).g);}',u),n=fsMat('uniform sampler2D d,m,o;void main(){vec3 q=texture2D(m,vUv).rgb;gl_FragColor=vec4(q,texture2D(o,vUv).r);}',u);blit(a,A);blit(n,N);a.dispose();n.dispose();T.forEach(t=>t.dispose());TEX[name]={A:A.texture,N:N.texture}}
 catch(e){const f={quay:'rubble',shore:'ground',linen:'cloth'}[name]||name;if(!TEX[f])makeSurf(f,512);TEX[name]=TEX[f]}}
let tNoise; // tileable: r fbm, g fbm offset, ba wave slope
function makeNoise(){const t=new THREE.WebGLRenderTarget(512,512,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,depthBuffer:false,type:THREE.HalfFloatType});
 blit(fsMat(NOISE+`float w(vec2 u){return fbP(u+.06*vec2(fbP(u,vec2(5.),3),fbP(u+.5,vec2(5.),3)),vec2(7.),6);}void main(){float e=1./512.;float a=w(vUv);gl_FragColor=vec4(fbP(vUv,vec2(6.),7),fbP(vUv+.41,vec2(9.),6),(w(vUv+vec2(e,0.))-a)*40.,(w(vUv+vec2(0.,e))-a)*40.);}`),t);tNoise=t.texture;U.tNoise.value=tNoise}

/* How light meets a surface. The stock shading gives every dull thing the same faint clear coat, brightest at grazing angles, and that coat is what
   reads as plastic. Each surface now says how much of it shows (gSpec) and what it is made of: 0 mineral or wood, 1 skin, 2 cloth, 3 hair (gStrand = lie of the hair). */
{const C=THREE.ShaderChunk;C.lights_physical_pars_fragment='float gSpec=1.;int gKind=0;vec3 gStrand=vec3(0.,1.,0.);\n'+C.lights_physical_pars_fragment
 .replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );\n\treflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`
  {vec3 l=directLight.direction,v=geometryViewDir,n=geometryNormal;float sNL=dot(n,l),NV=saturate(dot(n,v));vec3 lam=BRDF_Lambert(material.diffuseColor);
  if(gKind==1){vec3 w=vec3(.26,.12,.08);reflectedLight.directDiffuse+=directLight.color*lam*saturate((sNL+w)/((1.+w)*(1.+w)));PhysicalMaterial b=material;b.roughness=max(.26,material.roughness*.55);
   reflectedLight.directSpecular+=irradiance*(BRDF_GGX(l,v,n,material)*.80+BRDF_GGX(l,v,n,b)*.20);}
  else if(gKind==3){float tl=dot(gStrand,l),tv=dot(gStrand,v),d=sqrt(max(0.,1.-tl*tl))*sqrt(max(0.,1.-tv*tv))-tl*tv;d=max(d,0.);float s1=pow(d,60.)*.022,s2=pow(max(0.,d-.02*tl),18.)*.05;
   reflectedLight.directDiffuse+=directLight.color*lam*mix(dotNL,sqrt(max(0.,1.-tl*tl))*smoothstep(-.35,.5,sNL),.45);reflectedLight.directSpecular+=directLight.color*smoothstep(-.1,.4,sNL)*gSpec*(vec3(s1)+material.diffuseColor*s2*4.);}
  else{float s2=gKind==2?.30:.40*smoothstep(.25,.5,material.roughness),s=dot(l,v)-dotNL*NV,t=s>0.?1./max(max(dotNL,NV),.05):1.;float on=1.-.5*s2/(s2+.33)+.45*s2/(s2+.09)*s*t;
   reflectedLight.directDiffuse+=irradiance*lam*on*(1.+.42*s2);reflectedLight.directSpecular+=irradiance*BRDF_GGX(l,v,n,material);
   if(gKind==2)reflectedLight.directDiffuse+=directLight.color*(lam*.8+.006)*pow(1.-NV,3.)*smoothstep(-.3,.7,sNL);}}`)
 .replace('reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;','reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance*(gKind==2?1.+.9*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),3.):1.);');
 if(!C.lights_physical_pars_fragment.includes('gKind==3'))console.error('light patch missed');
 C.lights_physical_fragment+='\nmaterial.specularColor*=gSpec;material.specularF90*=gSpec;'}

/* PBR material: albedo / height / normal / roughness / occlusion from TEX, UVs in metres, rain darkens and glosses it */
const MATS=[];
const PBR_HEAD=`
varying vec3 vWP;uniform float uWet,uT,uRain;uniform sampler2D tNoise;
vec3 pertN(vec3 eye,vec3 n,vec2 uv,vec3 m,float fd){vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);return normalize(T*(m.x*sc)*fd+B*(m.y*sc)*fd+n*m.z);}
vec3 wN(vec3 n){return normalize((vec4(n,0.)*viewMatrix).xyz);}
uniform vec4 uMq,uRm,uRh;uniform float uPom;float inRm(vec3 p){vec2 d=p.xz-uRm.xy;vec2 l=abs(vec2(d.x*uRm.z-d.y*uRm.w,d.x*uRm.w+d.y*uRm.z))-uRh.xy;return smoothstep(.14,.02,max(l.x,l.y))*step(uRh.z-.2,p.y)*step(p.y,uRh.w+.05);}
float indoor(vec3 p){float r_=inRm(p);if(r_>0.)return r_;vec2 d=p.xz-uMq.xy;vec2 l=abs(vec2(d.x*uMq.z-d.y*uMq.w,d.x*uMq.w+d.y*uMq.z));return smoothstep(5.75,5.3,max(l.x,l.y))*step(16.5,p.y)*step(p.y,33.);}
uniform sampler2D tSkyO;vec4 skyO(vec2 p){return texture2D(tSkyO,vec2((p.x+200.)/360.,(p.y+190.)/360.));}
// how much sky a point sees: low in a lane little, up by the eaves more; walls look out over the street in front of them
float skyVis(vec3 p,vec3 n){vec4 o=skyO(p.xz+n.xz*.9);float up=p.y-o.b;float v=mix(o.r,o.g,smoothstep(.3,3.6,up));v=mix(v,1.,smoothstep(3.5,13.,up));return mix(.30,1.,sqrt(clamp(v,0.,1.)))*(1.-.22*(1.-abs(n.y)))*mix(1.,.62,max(0.,-n.y));}
// a map seen from afar averages its bumps away and turns glossy; put the lost roughness back
float farRo(float r,vec2 u,float res,float b){vec2 a=dFdx(u),c=dFdy(u);float k=clamp(log2(max(1.,sqrt(max(dot(a,a),dot(c,c)))*res))*.22,0.,1.);return min(1.,sqrt(r*r+b*k));}
// dry, dusty things hardly shine at all; polished, wet and greasy ones do
float dull(float r,float cav){return mix(1.,.20,smoothstep(.38,.86,r))*mix(.25,1.,cav);}
float openSky(vec3 p){
 ivec2 size_=textureSize(tSkyO,0);
 ivec2 cell=clamp(ivec2((p.xz+vec2(200.,190.))/360.*vec2(size_)),ivec2(0),size_-ivec2(1));
 return smoothstep(-.7,-.3,p.y-texelFetch(tSkyO,cell,0).a);
}
`;
function patchV(s){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 w_=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 w_=instanceMatrix*w_;
 #endif
 vWP=(modelMatrix*w_).xyz;}`)}
function pbr(tex,o={}){const w=o.metal||o.porous===0?null:{grain:1,polish:.18,...o.wear};
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??1,metalness:o.metal??0,side:o.side??THREE.FrontSide});
 m.defines={...m.defines,USE_UV:''};m.envMapIntensity=1;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{tA:{value:TEX[tex].A},tN:{value:TEX[tex].N},tChA:{value:TEX.rubble.A},tChN:{value:TEX.rubble.N}});patchV(s);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D tA,tN${w?.chip?',tChA,tChN':''};`+PBR_HEAD)
  .replace('#include <map_fragment>',`vec2 tuv=vUv*${(1/(o.size??2)).toFixed(4)};
   ${o.pom?`{float pd=length(vViewPosition);if(uPom>.5&&pd<13.){vec3 eye=-vViewPosition,Nn=normalize(vNormal)*(gl_FrontFacing?1.:-1.);vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 q1p=cross(q1,Nn),q0p=cross(Nn,q0),T=q1p*s0.x+q0p*s1.x,Bt=q1p*s0.y+q0p*s1.y;vec3 V=normalize(vViewPosition);vec3 vt=vec3(dot(V,normalize(T+1e-9)),dot(V,normalize(Bt+1e-9)),max(dot(V,Nn),.22));
     vec2 gx=dFdx(tuv),gy=dFdy(tuv),st=-vt.xy/vt.z*${((o.pom)/(o.size??2)).toFixed(4)}*(1.-smoothstep(7.,13.,pd))/12.;float ly=0.,h=0.,ph=0.;for(int i=0;i<12;i++){h=1.-texture2DGradEXT(tA,tuv,gx,gy).a;if(ly>=h)break;ph=h-ly;tuv+=st;ly+=1./12.;}float k=(ly-h)/max(ly-h+ph,1e-3);tuv-=st*clamp(k,0.,1.);}}`:''}vec4 tA_=texture2D(tA,tuv),tN_=texture2D(tN,tuv);
   float mac=texture2D(tNoise,vec2(vWP.x+vWP.z,vWP.y*1.3+vWP.z*.5)*.021).r;vec3 gN=wN(normalize(vNormal));vec3 alb=tA_.rgb*tA_.rgb;vec4 av_=texture2D(tA,tuv,6.);${o.calm?`alb=mix(alb,av_.rgb*av_.rgb,${o.calm.toFixed(2)});`:''}
   float mid=texture2D(tNoise,vec2(vWP.x+vWP.z*.8,vWP.y+vWP.z*.35)*.13).g,pd_=length(vViewPosition),nr_=1.-smoothstep(4.,14.,pd_),rel_=tA_.a-av_.a;vec2 gb_=vec2(0.);float dry_=0.;float ro_=roughness*tN_.b,cav_=tN_.a;
   ${w?`{vec2 gu=vUv*1.3;vec4 g4=texture2D(tNoise,gu);vec4 g5=textureLod(tNoise,gu,3.);float gr_=g4.r-g5.r;gb_=(g4.ba-g5.ba)*nr_;alb*=1.+gr_*${(2.6*w.grain).toFixed(2)}*nr_;ro_+=gr_*1.6*nr_;
    // worn high spots, dusty hollows, smears a hand wide and patches a wall wide
    float sm_=texture2D(tNoise,vUv*vec2(.37,.29)+mid*.2).g;ro_+=((mid-.5)*.50+(mac-.5)*.30+(sm_-.5)*.55)*${(w.var??1).toFixed(2)};ro_-=clamp(rel_*2.4,-.25,1.)*${w.polish.toFixed(2)}*smoothstep(.35,.6,sm_*.6+mid*.4);}`:''}
   ${w?.dry?`{float l_=dot(alb,vec3(.34));float d_=clamp(smoothstep(.36,.62,mid)*.75+.25*max(gN.y,0.)+(tA_.a-.5)*.6,0.,1.)*${w.dry.toFixed(2)};vec3 fi=texture2D(tA,tuv*3.3).rgb,fa=texture2D(tA,tuv*3.3,6.).rgb;alb*=mix(1.,clamp(dot(fi*fi,vec3(1.))/max(dot(fa*fa,vec3(1.)),1e-3),.5,1.7),.55*nr_);alb=mix(alb,l_*vec3(1.42,1.27,1.10),d_);dry_=d_;ro_+=d_*.16;}`:''}
   bool wall_=abs(gN.y)<.5;float hx_=dot(vWP.xz,normalize(vec2(gN.z,-gN.x)+1e-5));
   ${w?.streak?`if(wall_){float st=texture2D(tNoise,vec2(hx_*.42,vWP.y*.020+.3)).r,st2=texture2D(tNoise,vec2(hx_*1.3,vWP.y*.05)).g;float k=smoothstep(.47,.68,st*.62+st2*.38)*${w.streak.toFixed(2)};alb*=mix(vec3(1.),vec3(.60,.565,.50),k);ro_+=k*.06;}`:''}
   ${w?.chip?`if(wall_){float c0=texture2D(tNoise,vec2(hx_*.115,vWP.y*.125)+.17).g+(texture2D(tNoise,vec2(hx_,vWP.y)*.9).r-.5)*.16;c0-=.014+.078*smoothstep(.2,2.6,vWP.y-skyO(vWP.xz+gN.xz*.5).b);float c=smoothstep(.655,.665,c0),rim=smoothstep(.628,.655,c0)*(1.-c);vec2 cu=vec2(hx_,vWP.y)*.43;vec4 rA=texture2D(tChA,cu),rN=texture2D(tChN,cu);
     alb=mix(alb*mix(vec3(1.),vec3(1.05,1.02,.96),rim),rA.rgb*rA.rgb*vec3(.98,.93,.84)*mix(.66,1.,smoothstep(.665,.70,c0)),c);tN_=mix(tN_,rN,c);cav_=tN_.a;ro_=mix(ro_,.95,c);gb_*=1.-c;gb_.y+=rim*.0;}`:''}
   diffuseColor.rgb*=alb*mix(.74,1.24,mac)*mix(.84,1.14,mid);
   if(abs(gN.y)<.5&&vWP.y>1.){float up_=vWP.y-skyO(vWP.xz+gN.xz*.5).b;if(up_>-.6&&up_<2.6){float gr=(1.-smoothstep(.0,.35+1.5*mid*mac*2.,up_));diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.52,.46),gr*.85);}}
   float wet_=uWet*(.40+.60*max(gN.y,0.));${o.open?'wet_*=openSky(vWP);':''}diffuseColor.rgb*=mix(1.,.52,wet_*${o.porous??1}.0);`)
  .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.55,.15))*vec3(1.38,1.18,.98),dry_*.75);')
  .replace('#include <roughnessmap_fragment>',`ro_=farRo(clamp(ro_,.06,1.),tuv,1024.,${((o.bump??1)*.10).toFixed(3)});float roughnessFactor=mix(ro_,.16,wet_*(.35+.55*max(gN.y,0.)));gSpec=${o.metal?'1.':'mix(dull(ro_,cav_*cav_),1.,wet_)'};`)
  .replace('#include <normal_fragment_maps>',`{vec2 nn_=tN_.rg*2.-1.+gb_*${(w?.34*w.grain:0).toFixed(3)};nn_*=${(o.bump??1).toFixed(2)}*mix(1.,.55,wet_);normal=pertN(-vViewPosition,normal,vUv,vec3(nn_,sqrt(max(.05,1.-dot(nn_,nn_)))),faceDirection);}`)
  .replace('#include <aomap_fragment>',`float inn_=indoor(vWP),ind_=mix(1.55*skyVis(vWP,gN),.34,inn_);reflectedLight.indirectDiffuse*=tN_.a*ind_;reflectedLight.indirectSpecular*=tN_.a*tN_.a*ind_*mix(.8,1.,inn_);`);
  if(o.patch)o.patch(s)};
 m.customProgramCacheKey=()=>tex+JSON.stringify([o.size,o.open,o.porous,o.bump,o.key,o.side,o.pom,o.calm,o.wear]);MATS.push(m);return m}
