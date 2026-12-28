/* ───────── 2. The lie of the land: Neretva gorge, Radobolja stream, streets ─────────
   x = east, z = south, y = metres above the summer river. The Neretva runs north to south; plan is condensed, bridge is 1:1. */
const GX0=-200,GZ0=-190,GS=360,GN=300,CELL=GS/GN;
const rc=z=>z<0?-.0011*z*z:-.0006*z*z;
const hw=z=>14.2+4.8*sst(8,38,Math.abs(z))+1.6*(vn(z*.06,7)-.5)*sst(20,40,Math.abs(z));
// name, surface, width, points [x,z,y]
const ST=[
 ['Kujundžiluk','c',4.4,[[17,0,17.3],[26,1,17.2],[34,-10,17],[38,-30,17],[38,-38,17],[38,-60,17],[38,-95,17],[40,-125,17],[40,-160,17.2],[38,-190,17.4]]],
 ['East bank','c',4,[[26,1,17.2],[36,14,17],[40,45,16.8],[40,52,16.8],[39,80,16.4],[39,90,16.2],[36,135,15.5],[34,170,15]]],
 ['Steps to the river','p',2.6,[[40,52,16.8],[33,64,12],[29.5,52,7],[25,40,2.2],[24,30,1.8]]],
 ['Up to the high street','c',3.6,[[38,-38,17],[62,-42,20.4],[92,-40,25]]],
 ['Mahala lane','c',3,[[39,80,16.4],[65,84,20.4],[92,80,25]]],
 ['High street','a',8,[[96,-190,24.6],[93,-90,25],[92,-40,25],[92,30,25],[92,80,25],[95,170,24]]],
 ['Hillside lane','c',3,[[93,-90,25],[122,-94,31],[156,-100,38]]],
 ['Church lane','c',3,[[92,30,25],[117,25,30],[128,21,34]]],
 ['Bridge lane','c',4.4,[[-19,0,17.3],[-30,1,17],[-46,7,16.6],[-70,20,16],[-86,32,15.2],[-115,34,15.5],[-160,36,16],[-200,38,16.5]]],
 ['Kriva Ćuprija','p',2.6,[[-86,32,15.2],[-92,42,14.8]]],
 ['Tabhana','c',3.4,[[-92,58,14.8],[-90,72,15.2],[-66,82,15.5],[-48,96,15],[-44,130,14.5],[-44,170,14]]],
 ['West bank','c',3.8,[[-30,1,17],[-42,-14,16.8],[-47,-45,16.5],[-55,-90,16.5],[-70,-140,16.5],[-78,-190,16.5]]],
 ['Down to the divers’ shore','p',2.6,[[-46,7,16.6],[-54,22,12.4],[-43,29,8],[-30,25,4],[-22,19,2]]],
];
const STREAM=[[-200,64,14.2],[-140,62,13],[-105,53,11.8],[-92,50,11.4],[-72,51,9.6],[-56,49,6.5],[-40,47,3],[-26,45,.6],[-8,45,-1]];
const PADS=[[17,-126,18,17],[-17,17,8,1.7],[-52,60,6,13.6],[138,10,16,34.5],[112,-62,6,29]];
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return[Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),a[2]+(b[2]-a[2])*t,t]};
function nearStreet(x,z){let best=1e9,r=null;for(const s of ST){const p=s[3];for(let i=0;i<p.length-1;i++){const d=segD(x,z,p[i],p[i+1]);const e=d[0]-s[2]/2;if(e<best){best=e;r={d:e,y:d[1],s,i,a:p[i],b:p[i+1]}}}}return r}
function rawH(x,z){
 const c=rc(z),d=Math.abs(x-c),w=hw(z),s=d-w,az=Math.abs(z),east=x>c;
 const n1=fbm(x*.11,z*.11,4)-.47,n2=fbm(x*.35+9,z*.35,3)-.44;
 let bank=east?17+Math.max(0,x-48)*.17+Math.max(0,x-170)*.10:16.6+Math.max(0,-x-150)*.02;
 bank+=n1*1.2;
 let y;
 if(s<0)y=-Math.min(3.4,.5-s*.55)+n2*.5;
 else{
  const near=1-sst(7,15,az),south=(!east)?sst(8,13,z)*(1-sst(34,52,z)):sst(24,32,z)*(1-sst(46,58,z))*.7;
  const beach=mix(mix(3.2,9.5,south),2,near),cl=mix(3.2,3,near),top=mix(11.5,16.4,near)+n1*5*(1-near);
  const bt=.15+Math.min(s,beach)*.17+n2*1.0*sst(0,2,s);const n3=(vn(x*.8,z*.8)-.5)*1.5+(vn(x*.23+4,z*.23)-.5)*2.6;
  y=mix(bt,top+n2*2.4,sst(beach,beach+cl,s+n2*2.2+n3*(1-near)));
  y=mix(y,bank,sst(beach+cl,beach+cl+mix(8,3,near),s+n1*2));
 }
 return y;
}
// far country: Velež to the east, Hum to the south-west, bare karst all round
function farH(x,z){const r=Math.hypot(x,z),c=rc(clamp(z,-420,420)),d=Math.abs(x-c);
 const rise=sst(230,2500,r),a=Math.atan2(z,x);
 const velez=Math.exp(-Math.pow((a+.25)/.75,2))*400,hum=Math.exp(-Math.pow((Math.abs(a)-2.55)/.42,2)*(z>0?1:3))*520*(1-sst(1500,2600,r)*.6),rest=250;
 const rid=.55+.9*fbm(x*.0021+3,z*.0021+8,6)-.38*Math.abs(fbm(x*.0052+31,z*.0052+4,4)-.47)*2.2+.10*fbm(x*.03,z*.03,3);
 return Math.pow(rise,1.5)*(rest+velez+hum)*rid*sst(30,260,d);}
// limestone does not weather smoothly: ridges, gullies and ledges on everything above the town
const ridge=(x,z)=>{let s=0,a=1,f=1/420,w=1;for(let i=0;i<5;i++){let n=1-Math.abs(vn(x*f+i*31.7,z*f+i*17.3)*2-1);n*=n;s+=n*a*w;w=clamp(n*1.7);a*=.5;f*=2.07}return s};
const crag=(x,z,y)=>{const k=sst(75,300,y);if(k<=0)return 0;const r=ridge(x,z);return k*((r-.75)*(13+y*.028)+7*(Math.abs(((y+r*20)/31)%1-.5)-.25))};
function blendH(x,z){
 let y=rawH(x,z)+farH(x,z);
 for(const p of PADS){const d=Math.hypot(x-p[0],z-p[1]);y=mix(p[3],y,sst(p[2],p[2]+4.5,d))}
 // stream bed, then streets
 let sd=1e9,sy=0;for(let i=0;i<STREAM.length-1;i++){const q=segD(x,z,STREAM[i],STREAM[i+1]);if(q[0]<sd){sd=q[0];sy=q[1]}}
 let W=0,Y=0,mxw=0;
 for(const s of ST){const p=s[3];for(let i=0;i<p.length-1;i++){const q=segD(x,z,p[i],p[i+1]),e=q[0]-s[2]/2;if(e<5){const w=1-sst(.7,s[1]=='p'?3:5,e);if(w>0){const k=w*w*w+1e-4;W+=k;Y+=k*q[1];mxw=Math.max(mxw,w)}}}}
 if(W)y=mix(y,Y/W,mxw);
 if(sd<14)y=Math.min(y,sy-.55+.12*sd+Math.max(0,sd-2.6)*1.5+(vn(x*.6,z*.6)-.5)*.5);
 return y;
}
const HG=new Float32Array((GN+1)*(GN+1));
for(let j=0;j<=GN;j++)for(let i=0;i<=GN;i++)HG[j*(GN+1)+i]=blendH(GX0+i*CELL,GZ0+j*CELL);
function gH(x,z){ // exactly the drawn triangles
 const u=(x-GX0)/CELL,v=(z-GZ0)/CELL;if(u<0||v<0||u>=GN||v>=GN)return blendH(x,z);
 const i=u|0,j=v|0,f=u-i,g=v-j,n=GN+1,a=HG[j*n+i],b=HG[j*n+i+1],c=HG[(j+1)*n+i],d=HG[(j+1)*n+i+1];
 return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);
}
const hTex=(()=>{const n=GN+1,a=new Uint16Array(n*n);const t=new THREE.DataTexture(a,n,n,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;return t})();
// paint which paving goes where: r cobble, g dressed stone, b asphalt
const splat=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d',{willReadFrequently:true}),k=1024/GS;g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.setTransform(k,0,0,k,-GX0*k,-GZ0*k);g.lineJoin=g.lineCap='round';g.globalCompositeOperation='lighter';
 for(const [t,col]of[['a','#00f'],['c','#f00'],['p','#0f0']]){const l=document.createElement('canvas');l.width=l.height=1024;const q=l.getContext('2d');q.setTransform(k,0,0,k,-GX0*k,-GZ0*k);q.lineJoin=q.lineCap='round';q.strokeStyle=col;q.fillStyle=col;
  for(const s of ST)if(s[1]==t){q.lineWidth=s[2]+(t=='c'?1.8:.4);q.beginPath();s[3].forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.stroke()}
  if(t=='p'){q.fillRect(9,-137,27.5,9);q.fillRect(31,-137,5.5,24);q.beginPath();q.arc(-23,0,4,0,7);q.arc(21,0,4,0,7);q.fill();q.beginPath();q.arc(138,10,12,0,7);q.fill()}
  if(t=='c'){q.beginPath();q.arc(38,-44,7,0,7);q.fill();q.beginPath();q.arc(-46,6,6,0,7);q.fill();q.beginPath();q.arc(-90,74,6,0,7);q.fill()}
  g.setTransform(1,0,0,1,0,0);g.drawImage(l,0,0)}
 const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=MAXA;return t})();
function buildTerrain(){
 for(const h of HOUSES)if(h.fy!==undefined){const R=Math.hypot(h.hx,h.hz);for(let j=Math.max(0,((h.z-R-GZ0)/CELL)|0);j<=Math.min(GN,(h.z+R-GZ0)/CELL+1);j++)for(let i=Math.max(0,((h.x-R-GX0)/CELL)|0);i<=Math.min(GN,(h.x+R-GX0)/CELL+1);i++){const dx=GX0+i*CELL-h.x,dz=GZ0+j*CELL-h.z;if(Math.abs(h.c*dx-h.s*dz)<h.hx-.15&&Math.abs(h.s*dx+h.c*dz)<h.hz-.25)HG[j*(GN+1)+i]=Math.min(HG[j*(GN+1)+i],h.fy-.18)}}
 for(let i=0;i<HG.length;i++)hTex.image.data[i]=THREE.DataUtils.toHalfFloat(HG[i]);hTex.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});m.defines={...m.defines};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{tCA:{value:TEX.cobble.A},tCN:{value:TEX.cobble.N},tRA:{value:TEX.rock.A},tRN:{value:TEX.rock.N},tGA:{value:TEX.ground.A},tGN:{value:TEX.ground.N},tPA:{value:TEX.pave.A},tPN:{value:TEX.pave.N},tSA:{value:TEX.shore.A},tSplat:{value:splat}});
  patchV(s);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uPudM;varying vec4 vPud;varying vec3 vGN;').replace('#include <project_vertex>','#include <project_vertex>\nvPud=uPudM*vec4(transformed,1.);vGN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSA,tCA,tCN,tRA,tRN,tGA,tGN,tPA,tPN,tSplat,tPud;uniform float uPudY,uPudOn;varying vec4 vPud;varying vec3 vGN;'+PBR_HEAD)
  .replace('#include <map_fragment>',`
   vec3 gN=normalize(vGN);vec2 suv=vec2((vWP.x+200.)/360.,(vWP.z+190.)/360.);vec4 sp=texture2D(tSplat,suv);if(suv.x<0.||suv.y<0.||suv.x>1.||suv.y>1.)sp=vec4(0);
   float nz=texture2D(tNoise,vWP.xz*.043).r,nf=texture2D(tNoise,vWP.xz*.31).g;
   sp.rgb=smoothstep(.36,.62,sp.rgb+(nf-.5)*.34);
   float dist=length(vViewPosition);
   vec4 A=texture2D(tGA,vWP.xz*.42),N=texture2D(tGN,vWP.xz*.42);vec3 n=vec3(N.r*2.-1.,1.,N.g*2.-1.);float ro=N.b,ao=N.a;vec3 al=A.rgb*A.rgb*mix(.75,1.25,nz);
   float shore=smoothstep(3.6,1.2,vWP.y+nf*1.5);{vec4 S_=texture2D(tSA,vWP.xz*.42);al=mix(al,S_.rgb*S_.rgb,shore);n=mix(n,vec3((S_.a-.5)*.5,1.,(S_.a-.5)*.5),shore);ro=mix(ro,.82,shore);}
   // cliffs and bare karst, projected from the sides
   float steep=smoothstep(.80,.62,gN.y+(nf-.5)*.25);float far=smoothstep(170.,420.,length(vWP.xz));steep=max(steep,far*smoothstep(.40,.66,nz+.25*(1.-gN.y)+.1));
   vec3 bw=pow(abs(gN),vec3(4.));bw/=bw.x+bw.y+bw.z;float rs=mix(.155,.022,far);
   vec4 r1=texture2D(tRA,vWP.zy*rs)*bw.x+texture2D(tRA,vWP.xy*rs)*bw.z+texture2D(tRA,vWP.xz*rs)*bw.y;
   vec2 rx=texture2D(tRN,vWP.zy*rs).rg*2.-1.,rz=texture2D(tRN,vWP.xy*rs).rg*2.-1.,ry=texture2D(tRN,vWP.xz*rs).rg*2.-1.;float rao=texture2D(tRN,vWP.xy*rs).a;
   vec3 rn=normalize(gN+(vec3(0.,rx.y,rx.x)*bw.x+vec3(rz.x,rz.y,0.)*bw.z+vec3(ry.x,0.,ry.y)*bw.y)*1.2);
   vec3 nn=normalize(gN+vec3(n.x,0.,n.z)*.8);vec3 rockC=r1.rgb*r1.rgb*mix(.85,1.15,nz);rockC=mix(rockC,rockC*vec3(.55,.60,.50),smoothstep(1.4,.1,vWP.y)*(1.-far));
   al=mix(al,rockC,steep);nn=normalize(mix(nn,rn,steep));ro=mix(ro,.92,steep);ao=mix(ao,rao,steep);
   if(far>.001){float a1=texture2D(tNoise,vWP.xz*.0031).r,a2=texture2D(tNoise,vWP.xz*.013).g,a3=texture2D(tNoise,vWP.xz*.06+vWP.y*.02).r;
    // pale beds and dark ledges, scree in the gullies, maquis thinning out with height
    float bed=texture2D(tNoise,vec2(vWP.y*.021+a1*.8,.37)).r;vec3 lime=mix(vec3(.20,.195,.185),vec3(.38,.365,.335),smoothstep(.30,.68,bed*.6+a2*.55))*(.72+.56*a3);lime=mix(lime,vec3(.40,.35,.28),smoothstep(.55,.72,a1)*.35);
    float veg=smoothstep(.42,.60,a2*.62+a1*.42+.30*(gN.y-.72)-vWP.y*.00030+.10*(a3-.5));vec3 maq=mix(vec3(.052,.070,.030),vec3(.115,.120,.052),a3)*(.8+.5*nf);
    al=mix(al,mix(lime,maq,veg*.93),far);ro=mix(ro,.95,far);ao=mix(ao,1.,far);vec3 bn=vec3(texture2D(tNoise,vWP.xz*.021).b,0.,texture2D(tNoise,vWP.xz*.021).a);nn=normalize(mix(nn,gN+bn*.55*(1.-.5*veg),far*.85));}
   vec2 cu=vWP.xz*.42;if(uPom>.5&&dist<11.&&sp.r>.2){vec3 V=normalize(cameraPosition-vWP);vec2 gx=dFdx(cu),gy=dFdy(cu),st=-V.xz/max(V.y,.25)*.030*.42*(1.-smoothstep(6.,11.,dist))/10.;float ly=0.;for(int i=0;i<10;i++){if(ly>=1.-texture2DGradEXT(tCA,cu,gx,gy).a)break;cu+=st;ly+=.1;}}
   vec4 cA=texture2D(tCA,cu),cN=texture2D(tCN,cu);{vec3 av=texture2D(tCA,cu,7.).rgb;av=mix(av,vec3(dot(av,vec3(.34)))*vec3(1.03,1.,.95),.6);cA.rgb=mix(cA.rgb,av,.42);}vec2 c2=cN.rg*2.-1.;
   al=mix(al,cA.rgb*cA.rgb*mix(.8,1.15,nz),sp.r);nn=normalize(mix(nn,normalize(gN+vec3(c2.x,0.,c2.y)*1.15),sp.r));ro=mix(ro,cN.b,sp.r);ao=mix(ao,cN.a,sp.r);
   vec4 pA=texture2D(tPA,vWP.xz*.42),pN=texture2D(tPN,vWP.xz*.42);vec2 p2=pN.rg*2.-1.;
   al=mix(al,pA.rgb*pA.rgb,sp.g);nn=normalize(mix(nn,normalize(gN+vec3(p2.x,0.,p2.y)),sp.g));ro=mix(ro,pN.b,sp.g);ao=mix(ao,pN.a,sp.g);
   vec3 asp=vec3(.175,.170,.162)*(.7+.6*nf)*mix(.85,1.2,nz);al=mix(al,asp,sp.b);nn=normalize(mix(nn,normalize(gN+vec3(n.x,0.,n.z)*.25),sp.b));ro=mix(ro,.88,sp.b);ao=mix(ao,1.,sp.b);
   // tops of the stones rubbed smooth where people walk, grit and dust in between; stains and spills
   {float nr=1.-smoothstep(4.,16.,dist);vec4 g4=texture2D(tNoise,vWP.xz*1.3);vec4 g5=textureLod(tNoise,vWP.xz*1.3,3.);float g1=g4.r-g5.r;g4.ba-=g5.ba;al*=1.+g1*2.6*nr;nn=normalize(nn+vec3(g4.b,0.,g4.a)*.20*nr);
    float hs=mix(mix(A.a,cA.a,sp.r),pA.a,sp.g),st=texture2D(tNoise,vWP.xz*.17+.4).r,pv=max(sp.r,sp.g),rub=smoothstep(.42,.62,nz*.55+st*.45)*pv;
    ro+=(nf-.5)*.45+(st-.5)*.45+g1*1.1*nr;ro-=rub*smoothstep(.40,.75,hs)*.34;ro=farRo(clamp(ro,.2,1.),cu,1024.,.12);
    float dust=pv*(1.-smoothstep(.25,.55,hs))*smoothstep(.40,.60,nf*.5+st*.5);al=mix(al,vec3(.36,.315,.245)*(.75+.5*st),dust*.55*(1.-uWet));al*=mix(1.,.66,smoothstep(.58,.70,texture2D(tNoise,vWP.xz*.09+.7).g)*pv*.7);
    al=mix(al,al*vec3(1.10,1.04,.92),rub*.6);}
   float paved=max(sp.r,max(sp.g,sp.b));
   float sky=openSky(vWP),wet_=uWet*sky;al*=mix(1.,.40,wet_);
   float hgt=mix(A.a,cA.a,sp.r);float pud=smoothstep(.50,.66,uWet*.52+(nz-.5)*1.5-(hgt-.35)*.35+.12*sp.b)*smoothstep(.955,.99,gN.y)*sky*smoothstep(.25,.7,uWet)*mix(.35,1.,paved);
   nn=normalize(mix(nn,gN,pud*.96));
   if(uRain>.02&&pud>.02&&dist<26.){vec2 g=vWP.xz*3.2;vec2 c=floor(g);vec2 rr=fract(sin(c*mat2(127.1,311.7,269.5,183.3))*43758.5);float ph=fract(uT*1.3+rr.x*7.);vec2 dl=fract(g)-.3-.4*rr;float l=length(dl);float rg=sin(24.*(l-ph*.5))*smoothstep(.09,.0,abs(l-ph*.45))*(1.-ph);nn.xz+=dl/max(l,.02)*rg*uRain*.35*pud;nn=normalize(nn);}
   diffuseColor.rgb=al;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(ro,.32,wet_*.6),.04,pud);gSpec=mix(dull(ro,ao*ao),1.,max(wet_,pud));')
  .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nn,0.)).xyz);')
  .replace('#include <aomap_fragment>','ao=mix(ao,1.,pud);float sv_=length(vWP.xz)<175.?1.5*skyVis(vWP,vec3(0.,1.,0.)):1.;reflectedLight.indirectDiffuse*=ao*sv_;reflectedLight.indirectSpecular*=ao*ao*sv_;')
  .replace('#include <opaque_fragment>',`if(uPudOn>.5&&pud>.01){vec2 ru=vPud.xy/vPud.w+nn.xz*.05;float near_=smoothstep(.9,.25,abs(vWP.y-uPudY));float F=.03+.97*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),5.);
    vec3 rf=texture2D(tPud,clamp(ru,.002,.998)).rgb;outgoingLight=mix(outgoingLight,outgoingLight*.55+rf*(F*1.15+.03),pud*near_);}
   #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'terrain';
 // Keep the same surface and street map if the driver rejects the full material.
 // A URL override also covers drivers that link the shader but render no pixels.
 function simpleGround(){
  m.customProgramCacheKey=()=>'terrain-simple';
  m.onBeforeCompile=s=>{
   patchV(s);
   Object.assign(s.uniforms,{tGA:{value:TEX.ground.A},tCA:{value:TEX.cobble.A},
     tPA:{value:TEX.pave.A},tSplat:{value:splat}});
   s.fragmentShader=s.fragmentShader.replace('#include <common>',
    '#include <common>\nvarying vec3 vWP;uniform sampler2D tGA,tCA,tPA,tSplat;')
    .replace('#include <map_fragment>',`
     vec2 roadUV=(vWP.xz+vec2(200.,190.))/360.;
     vec3 weights=texture2D(tSplat,roadUV).rgb;
     if(any(lessThan(roadUV,vec2(0.)))||any(greaterThan(roadUV,vec2(1.))))weights=vec3(0.);
     vec2 uvG=vWP.xz*.42;
     vec3 baseG=mix(texture2D(tGA,uvG).rgb,texture2D(tCA,uvG).rgb,weights.r);
     baseG=mix(baseG,texture2D(tPA,uvG).rgb,weights.g);
     diffuseColor.rgb=mix(baseG*baseG,vec3(.175,.17,.162),weights.b);
     gSpec=.15;`);
  };
  m.needsUpdate=true;
 }
 if(new URLSearchParams(location.search).get('ground')==='simple')simpleGround();
 else {
  const previous=renderer.debug.onShaderError;
  renderer.debug.onShaderError=(gl,program,vs,fs)=>{
   if(previous)previous(gl,program,vs,fs);
   else console.error('WebGL shader error',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));
   if(!gl.getShaderSource(fs)?.includes('tSplat'))return;
   renderer.debug.onShaderError=previous;
   console.warn('Terrain shader failed. Switching to simple ground.');
   queueMicrotask(simpleGround);
  };
 }
 const C=5,per=GN/C,grp=[];
 for(let cj=0;cj<C;cj++)for(let ci=0;ci<C;ci++){const n=per+1,P=new Float32Array(n*n*3),No=new Float32Array(n*n*3),I=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const gi=ci*per+i,gj=cj*per+j,k=(j*n+i)*3,H=(a,b)=>HG[clamp(b,0,GN)*(GN+1)+clamp(a,0,GN)];P[k]=GX0+gi*CELL;P[k+1]=H(gi,gj);P[k+2]=GZ0+gj*CELL;
   const v=new V3(H(gi-1,gj)-H(gi+1,gj),2*CELL,H(gi,gj-1)-H(gi,gj+1)).normalize();No[k]=v.x;No[k+1]=v.y;No[k+2]=v.z;
   if(i<per&&j<per){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(No,3));g.setIndex(I);const me=new THREE.Mesh(g,m);me.receiveShadow=me.castShadow=true;scene.add(me);grp.push(me)}
 // surrounding country, coarse polar grid
 {const R=[],lite=coarse;for(let r=150;r<4300;r*=lite?1.033:1.024)R.push(r);const A=lite?360:560,P=[],I=[];
  R.forEach((r,j)=>{for(let i=0;i<=A;i++){const t=i/A*2*PI,x=-20+Math.cos(t)*r,z=-10+Math.sin(t)*r;const inside=x>GX0+1&&x<GX0+GS-1&&z>GZ0+1&&z<GZ0+GS-1;const y0=blendH(x,z);P.push(x,y0+(r>330?crag(x,z,y0):0)-(inside?Math.min(9,.5+.45*Math.min(x-GX0,GX0+GS-x,z-GZ0,GZ0+GS-z)):.0),z)}});
  for(let j=0;j<R.length-1;j++)for(let i=0;i<A;i++){const a=j*(A+1)+i,b=a+A+1;I.push(a,a+1,b,a+1,b+1,b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // cut into sectors so that hills behind you cost nothing
  const S=10,w=A/S;for(let s=0;s<S;s++){const K=[],n=w+1,Q=new Float32Array(n*R.length*3),M=new Float32Array(n*R.length*3);R.forEach((_,j)=>{for(let i=0;i<n;i++){const a=(j*(A+1)+s*w+i)*3,b=(j*n+i)*3;for(let k=0;k<3;k++){Q[b+k]=g.attributes.position.array[a+k];M[b+k]=g.attributes.normal.array[a+k]}if(j<R.length-1&&i<w){const c=j*n+i,d=c+n;K.push(c,c+1,d,c+1,d+1,d)}}});const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(Q,3));h.setAttribute('normal',new THREE.BufferAttribute(M,3));h.setIndex(K);scene.add(new THREE.Mesh(h,m))}}
}
