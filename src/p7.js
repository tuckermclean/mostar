/* ───────── 7. Townspeople ───────── */
const MQ={x:20,z:-122,yaw:-2.409,c:Math.cos(-2.409),s:Math.sin(-2.409),y:17.12}; // Koski Mehmed-pašina, turned so the mihrab faces Mecca (bearing 138°)
U.uMq.value.set(MQ.x,MQ.z,MQ.c,MQ.s);
const mqW=(lx,lz)=>[MQ.x+MQ.c*lx+MQ.s*lz,MQ.z-MQ.s*lx+MQ.c*lz], mqL=(x,z)=>{const dx=x-MQ.x,dz=z-MQ.z;return[MQ.c*dx-MQ.s*dz,MQ.s*dx+MQ.c*dz]};
const inMosque=(x,z,y=17)=>{const[l,m]=mqL(x,z);return Math.abs(l)<5.32&&Math.abs(m)<5.45&&y>15};
function floorAt(x,z,yr=1e9){let y=gH(x,z);if(Math.abs(x)<19&&Math.abs(z)<2.0){const d=deckY(x);if(yr>d-2.2)y=Math.max(y,d)}if(Math.abs(x+92)<1.4&&Math.abs(z-50)<8.2){const d=deckK(z);if(yr>d-1.6)y=Math.max(y,d)}if(Math.abs(x-MQ.x)<16&&Math.abs(z-MQ.z)<16){const[l,m]=mqL(x,z);if(Math.abs(l)<6.3&&m>-6.3&&m<10.9)y=Math.max(y,MQ.y)}return y}
const PT={lad:{jacket:1},lad2:{jacket:1},worker:{},coat:{coat:1,flare:1,must:1,hat:'beret'},elder:{jacket:1,hat:'beret',must:1},lady:{fem:1,skirt:1,jacket:1,hair:'bob',heel:1,stock:1},nana:{fem:1,dimije:1,scarf:1,longS:1},shawl:{fem:1,coat:1,skirt:1,long:1,scarf:1},girl:{fem:1},boy:{longS:1,flare:1},kid:{fem:1,coat:1,skirt:1,hair:'bob',stock:1},diver:{trunks:1},tourist:{shorts:1,hat:'sun',cam:1,glasses:1},officer:{hat:'cap',jacket:1,tie:1},smith:{apron:1,vest:1,hat:'beret',must:1,longS:1},mum:{fem:1,coat:1,skirt:1,hair:'bun',bag:1,stock:1},imam:{robe:1,turban:1,beard:1,must:1}};
const CROWD={},NPC=[];let umb;
const SKIN=[[.60,.37,.25],[.66,.42,.29],[.53,.32,.21],[.70,.46,.33]],HAIR=[[.03,.02,.015],[.06,.035,.02],[.12,.07,.035],[.20,.13,.07],[.40,.385,.37]],
 SHIRT=[[.85,.83,.78],[.45,.22,.08],[.18,.28,.40],[.50,.10,.07],[.60,.44,.14],[.20,.28,.18],[.42,.30,.21],[.65,.50,.38],[.11,.19,.21],[.70,.65,.50]],WOOL=[[.055,.06,.075],[.16,.11,.075],[.10,.10,.105],[.24,.19,.13],[.07,.085,.12],[.19,.17,.14],[.13,.08,.06],[.30,.27,.22]],PANTS=[[.07,.08,.12],[.17,.12,.075],[.20,.18,.14],[.09,.09,.095],[.26,.21,.15],[.08,.12,.22]],ACC=[[.04,.04,.05],[.11,.07,.05],[.28,.07,.06],[.22,.13,.07],[.09,.11,.17]],FLOR=[[.30,.08,.09],[.12,.16,.28],[.28,.22,.12],[.14,.20,.13],[.22,.12,.24]];
const JACK=[[.13,.11,.05],[.16,.10,.05],[.06,.08,.13],[.20,.17,.11],[.08,.09,.08]];
const wool=t=>PT[t].jacket||PT[t].coat;
// walking graph from the street list
const ND=[],ADJ=[];
{const id=(x,z)=>{for(let i=0;i<ND.length;i++)if(Math.hypot(ND[i][0]-x,ND[i][1]-z)<1)return i;ND.push([x,z]);ADJ.push([]);return ND.length-1},link=(a,b,w)=>{if(a!=b&&!ADJ[a].some(q=>q[0]==b)){ADJ[a].push([b,w]);ADJ[b].push([a,w])}};
 for(const s of ST){let p=null;for(const q of s[3]){const i=id(q[0],q[1]);if(p!==null)link(p,i,s[1]=='a'?0:s[2]);p=i}}link(id(-19,0),id(17,0),3);link(id(-92,42),id(-92,58),1.8);link(id(-92,58),id(-90,72),3)}
const nearNode=(x,z)=>{let b=0,d=1e9;ND.forEach((n,i)=>{const e=Math.hypot(n[0]-x,n[1]-z);if(e<d){d=e;b=i}});return b};
function route(a,b){const D=ND.map(()=>1e9),Pv=[],S=new Set(ND.keys());D[a]=0;while(S.size){let u=-1;for(const i of S)if(u<0||D[i]<D[u])u=i;S.delete(u);if(u==b)break;for(const[v]of ADJ[u]){const w=D[u]+Math.hypot(ND[u][0]-ND[v][0],ND[u][1]-ND[v][1]);if(w<D[v]){D[v]=w;Pv[v]=u}}}const R=[b];while(R[0]!=a&&Pv[R[0]]!==undefined)R.unshift(Pv[R[0]]);return R}
const SMALL={boy:.72,kid:.68};
function addNPC(type,o){const r=o.r,pick=a=>a[r()*a.length|0],v=c=>{const k=.8+r()*.4;return c.map(x=>x*k)},old=type=='elder'||type=='nana'||type=='shawl';const n={type,x:o.x,z:o.z,y:o.y??0,yaw:o.yaw??0,ph:r()*6,am:0,pose:o.pose??0,pose2:0,mixP:0,sd:r(),sc:HGT[type]/1.78*(.965+r()*.07),sp:old?.8:1.05+r()*.35,mode:o.mode||'spot',role:o.role||type,off:(r()-.5)*2,...o.x_,sit:o.sit,
  col:[v(pick(SKIN)),v(o.shirt||(type=='imam'?[.05,.055,.065]:type=='kid'?pick([[.45,.08,.07],[.12,.20,.34],[.42,.30,.12]]):type=='lady'?pick([[.40,.10,.10],[.16,.24,.30],[.42,.33,.20],[.12,.20,.16]]):type=='lad2'?pick(JACK):wool(type)||type=='nana'?pick(WOOL):pick(SHIRT))),v(o.pants||(type=='nana'||type=='shawl'?pick(FLOR):type=='lady'?pick(WOOL):pick(PANTS))),v(o.hair||(type=='elder'||type=='imam'?HAIR[4]:HAIR[r()*4|0])),v(o.acc||(type=='nana'||type=='shawl'?pick([[.75,.72,.66],[.55,.50,.46],[.16,.14,.17],[.42,.16,.14],[.62,.58,.40]]):type=='imam'?[.30,.03,.03]:pick(ACC)))]};n.i=NPC.length;NPC.push(n);return n}
let DIV;const CONG=[];
// the parapet diver is news too: heads turn, breath is held, hands come together
function diverSeen(n,t){if(!n.out)return;const near=(R,f)=>{for(const m of NPC)if(m!=n&&m.out&&m.mode!='cong'&&Math.hypot(m.x-n.x,m.z-n.z)<R)f(m)};
 if(n.st=='stand'&&n.t>12&&!n.hush){n.hush=1;near(34,m=>{if(m.sd<.8)lookAt(m,n.x,n.y+1.5,n.z,7)})}
 if(n.st=='fly'){n.hush=0;if(!n.told){n.told=1;where();WORLD.act('jumped',{who:n.id,at:[n.x,n.y,n.z],see:75,loud:30,big:.5,data:{form:.95,side:1}});if(Math.hypot(ME.x-n.x,ME.z-n.z)<60)at3('ooh',new V3(n.x,18,n.z),{ref:9,g:.6})}near(75,m=>{if(m.sd<.9)lookAt(m,n.x,Math.max(0,n.y),n.z+.5,1.2)})}
 if(n.st=='under'&&n.told){n.told=0;near(45,m=>{if(m.sd<.75)joy(m,m.sd<.2?24:22,3.5+3*m.sd)});if(Math.hypot(ME.x-n.x,ME.z-n.z)<70)at3('cheer',new V3(0,18,1),{ref:8,g:.45,wait:.7})}}
// a face at work: jaw, lips, corners of the mouth and brows, moved in the head's own space before the bones
const FACEV=`vec4 pal(int k);vec3 live(vec3 p,float lay){if(lay>5.5&&lay!=11.&&lay!=7.)return p;vec4 A=pal(5),B=pal(6),C=pal(7);if(p.y<A.z-.10||p.z<A.w-.12||p.y>A.y+.05)return p;float dm=p.y-A.z,ax=abs(p.x);
 if(lay==7.){if(ax<.031&&p.y<A.z+.02)p.y-=B.w*.006;return p;}
 float low=smoothstep(.0016,-.0040,dm),j=B.w*low*smoothstep(.066,.022,ax)*smoothstep(A.w-.105,A.w-.05,p.z)*smoothstep(-.090,-.055,dm);p.y-=j*.0135*(1.-.60*smoothstep(.004,.027,ax)*smoothstep(-.016,-.006,dm));p.z-=j*.0040;
 p.y+=B.w*.0020*smoothstep(-.0005,.003,dm)*smoothstep(.016,.007,dm)*smoothstep(.028,.012,ax);
 float c=exp(-pow((ax-.027)/.012,2.)-pow(dm/.013,2.))*step(A.w-.05,p.z);p.y+=C.y*c*.0052;p.x+=sign(p.x)*C.y*c*.0024;p.z-=C.y*c*.0015;
 float b=smoothstep(.013,.004,abs(p.y-A.y-.021))*smoothstep(.055,.042,ax)*step(A.w-.07,p.z);p.y+=C.x*b*.0042;return p;}
`;
function people(){const r=rng(230);
 const w=['lad','coat','lady','elder','nana','girl','mum','worker','lad2','boy','shawl','lady','elder','mum','officer','kid','lad','nana','coat','girl','lad2','worker'];
 const near=[nearNode(38,-30),nearNode(38,-60),nearNode(-46,7),nearNode(-30,1),nearNode(17,0),nearNode(38,-95),nearNode(-70,20),nearNode(26,1),nearNode(-90,72),nearNode(62,-42),nearNode(40,45),nearNode(40,-125),nearNode(-47,-45)];
 const fix=(p,yaw,pose,type,role,x={})=>addNPC(type,{r,x:p.x,z:p.z,y:p.y,yaw,pose,role,...x});
 for(const s of SPOTS){if(s.smith)fix(s.p,s.yaw,3,'smith','smith',{sit:1,shirt:SHIRT[0],acc:[.09,.06,.05]});else if(s.cook)fix(s.p,s.yaw,6,'smith','cook',{shirt:SHIRT[0],acc:[.10,.10,.11]});else if(s.swim)fix(s.p,s.yaw,7,'diver','bather',{sit:1,pants:[[.5,.05,.04],[.05,.12,.35],[.6,.4,.05]][r()*3|0]});else fix(s.p,s.yaw,1,['lad2','mum','worker','lad'][r()*4|0],'towns')}
 const seats=SEATS.filter(()=>r()<.50);seats.slice(0,34).forEach(s=>fix(s.p,s.yaw,2,['elder','lad2','girl','elder','worker','lad','lady'][r()*7|0],s.cafe?'cafe':'towns',{sit:1}));
 const at=(x,z,yaw,pose,type,role,o={})=>addNPC(type,{r,x,z,y:floorAt(x,z),yaw,pose,role,...o});
 at(-1.6,.75,0,4,'tourist','tourist');at(1.6,1.1,-.5,1,'lady','watch');at(2.6,.9,-1,0,'lad2','watch');at(-2.7,1.2,.7,0,'girl','watch');at(3.6,-1.2,PI,0,'boy','watch');at(-26.8,3.5,1.2,1,'coat','watch');
 at(-19.6,17.6,.9,0,'diver','diver',{pants:[.45,.05,.05]});at(-18.4,15.7,1.5,1,'diver','diver',{pants:[.05,.1,.3]});at(-21,19.6,1.4,1,'boy','towns');at(87.4,-36.5,1.2,0,'officer','officer',{shirt:[.10,.14,.20],pants:[.09,.12,.17],acc:[.05,.06,.09]});at(37.2,-20,-PI/2,1,'nana','towns');at(38.1,-20.2,PI/2,1,'shawl','towns');at(39.2,-127.5,-PI/2,0,'elder','towns');at(-91.2,50.6,PI/2,1,'girl','tourist');
 for(let i=0;i<4;i++)at(-88+Math.sin(i*1.6)*2.2+3,71+Math.cos(i*1.6)*2,i*1.6+PI,0,i%2?'kid':'boy','kid',{x_:{play:i}});
 DIV=addNPC('diver',{r,x:0,z:1.98,y:deckY(0)+.92,yaw:0,pose:5,role:'jumper',pants:[.5,.04,.04],mode:'dive'});DIV.t=0;DIV.st='stand';
 for(let i=0;i<60;i++){const type=w[i%w.length],k=near[r()*near.length|0],nb=ADJ[k][r()*ADJ[k].length|0][0],t=r();const n=addNPC(type,{r,x:mix(ND[k][0],ND[nb][0],t),z:mix(ND[k][1],ND[nb][1],t),mode:'walk',role:type=='officer'?'officer':'towns',...(type=='officer'?{shirt:[.10,.14,.20],pants:[.09,.12,.17],acc:[.05,.06,.09]}:{})});n.from=k;n.to=nb;n.y=floorAt(n.x,n.z)}
 congregation(r);
 // one material for everybody; a person is a row of the bone texture, drawn near (full) or far (light)
 const V=q=>{q.uniforms.tBone={value:boneT};q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+BODYV).replace('#include <beginnormal_vertex>','bones();vec3 objectNormal=mat3(bM_)*normal;')};
 const m=new THREE.MeshStandardMaterial({roughness:.8});m.onBeforeCompile=q=>{V(q);Object.assign(q.uniforms,U);q.uniforms.tLN={value:TEX.linen.N};q.uniforms.tLA={value:TEX.linen.A};q.uniforms.tP={value:peopleT};
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vK;varying vec2 vU;flat varying vec4 vT,vFb;'+FACEV).replace('#include <begin_vertex>','float lt=floor(aL.x+.5),lay=mod(lt,24.),tn=floor(lt/24.);vFb=pal(6);vec3 transformed=(bM_*vec4(live(position*2.4,lay),1.)).xyz;vec4 ac=pal(2);vT=vec4(tn<.5?vec3(1.):pal(int(tn)-1).rgb,lay);if(ac.w<.5&&tn==3.&&(lay==14.||lay==6.))vT=vec4(.20,.19,.175,11.);if(lay==7.)vT.rgb=pal(4).rgb;vU=uv*8.;vK=position*2.4+pal(0).w*vec3(3.1,1.7,2.3);').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nuniform mediump sampler2DArray tP;varying vec3 vK;varying vec2 vU;flat varying vec4 vT,vFb;uniform float uWet,uT;uniform sampler2D tLN,tLA;
${PBR_HEAD.replace('uniform float uWet,uT,uRain;','uniform float uRain;')}`).replace('#include <map_fragment>',`float sl=vT.w;bool eye_=sl==7.;float lid_=0.;vec4 tx=texture(tP,vec3(eye_?clamp(vU-vFb.yz*.5*step(vU.x,1.5),.02,.98):vU,sl));
   if(eye_){if(vU.x>1.5){tx=vec4(.16,.035,.03,0.);}else{vec2 e=vU*2.-1.;float hi=mix(.40,-.62,vFb.x)-e.x*e.x*.35,lo=mix(-.66,-.52,vFb.x)+e.x*e.x*.2;lid_=max(step(hi,e.y),step(e.y,lo));if(lid_>.5)tx=vec4(vT.rgb*mix(.86,.30,smoothstep(.10,.0,e.y-hi)*step(hi,e.y)),0.);else tx.rgb*=mix(.55,1.,smoothstep(.0,.22,hi-e.y));}}bool skin_=sl<6.5,hair_=sl>14.5&&sl<20.5,cloth_=sl>7.5&&sl<13.5||sl>20.5;vec3 cc=tx.rgb;if(hair_){if(tx.a<.36)discard;cc*=vT.rgb*1.35;}else cc*=mix(vec3(1.),vT.rgb,tx.a);
   vec2 fu=vec2(vK.x*1.2+vK.z*.8,vK.y);float fold=texture2D(tNoise,vec2(vK.x*.9+vK.z*.7,vK.y*.30)).g;float th_=texture2D(tNoise,vK.xy*3.+vK.z*2.).r;if(cloth_){cc*=.88+.24*fold;cc*=.90+.20*th_;if(sl!=13.){vec3 wv=texture2D(tLA,fu*7.).rgb,wa=texture2D(tLA,fu*7.,6.).rgb;float wd=1.-smoothstep(1.5,7.,length(vViewPosition));cc*=mix(1.,clamp(dot(wv*wv,vec3(1.))/dot(wa*wa,vec3(1.)),.4,1.8),.60*wd);cc*=1.+(texture2D(tNoise,fu*3.1).r-textureLod(tNoise,fu*3.1,2.5).r)*2.2*wd;}}if(skin_)cc*=vec3(.93,.90,.90)+vec3(.14,.20,.20)*th_;
   float ro_=skin_?.40+.36*texture2D(tNoise,vK.xy*7.+vK.z*3.).g:hair_?.62:sl==7.?(lid_>.5||vU.x>1.5?.5:.08):sl==14.?.34+.4*th_:.94;diffuseColor.rgb=cc*mix(1.,.68,uWet*(skin_?0.:1.));vec2 nn_=cloth_?texture2D(tLN,fu*7.).rg*2.-1.:vec2(0.);`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=ro_;gKind=skin_||lid_>.5?1:hair_?3:cloth_?2:0;gSpec=skin_?.62:cloth_?mix(.16,.7,uWet):hair_?.8:1.;`)
   .replace('#include <normal_fragment_maps>','if(skin_&&length(vViewPosition)<5.){vec4 p4=texture2D(tNoise,vK.xy*9.+vK.z*5.);normal=pertN(-vViewPosition,normal,vK.xy*9.,vec3(p4.ba*.10,1.),faceDirection);}if(hair_){vec3 dn=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz,bk=cross(normal,dn);float sh=(dot(tx.rgb,vec3(.33))-.35)*.9+(texture2D(tNoise,vK.xz*4.).r-.5)*.5;gStrand=normalize(dn-normal*(dot(dn,normal)-sh*.35)+vec3(1e-4));}if(cloth_&&length(vViewPosition)<30.){vec2 fg=vec2(texture2D(tNoise,vec2(vK.x*.9+vK.z*.7+.012,vK.y*.30)).g-fold,texture2D(tNoise,vec2(vK.x*.9+vK.z*.7,vK.y*.30+.012)).g-fold)*1.1;normal=pertN(-vViewPosition,normal,fu,vec3(nn_*.45-fg,1.),faceDirection);}')
   .replace('#include <emissivemap_fragment>','if(skin_)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.030,.012,.008)*max(max(directionalLights[0].color.r,directionalLights[0].color.g)*.5,.02);')
   .replace('#include <aomap_fragment>','{float ind_=mix(1.5*skyVis(vWP,vec3(0.,1.,0.)),.40,indoor(vWP));reflectedLight.indirectDiffuse*=ind_;reflectedLight.indirectSpecular*=ind_;}')};m.customProgramCacheKey=()=>'body';
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=q=>{V(q);q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','bones();vec3 transformed=(bM_*vec4(position*2.4,1.)).xyz;')};d.customProgramCacheKey=()=>'bodyd';
 for(const t of new Set(NPC.map(n=>n.type))){const im=new THREE.Group();const L=BODY[t].geo.map(g=>{const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.customDepthMaterial=d;q.visible=false;im.add(q);return q});scene.add(im);CROWD[t]={im,L,n:[0,0]}}
 B.d={};const sv=B.m.clone();B.m.identity();const pr=[];for(let k=0;k<=5;k++)pr.push([.56*Math.cos(k/5*1.5),.30*Math.sin(k/5*1.5)]);B.lathe('cloth',-.15,1.22,.27,[[.007,0],[.007,1.06]],5,[.05,.035,.02],0,2*PI,1);B.lathe('cloth',-.15,2.02,.27,pr,8,[.09,.09,.10],0,2*PI,1);B.lathe('cloth',-.15,2.0,.27,pr.map(p=>[p[0]*.99,p[1]]).reverse(),8,[.05,.05,.055],0,2*PI,1);const b=Object.values(B.d)[0];B.d={};B.m.copy(sv);umb=new THREE.InstancedMesh(rawGeo(b),M.cloth,64);umb.frustumCulled=false;umb.castShadow=true;umb.count=0;scene.add(umb);
}
const rawGeo=b=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);return g};
const angD=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
let splashes=[],bodyR=16,peopleT;const FWD=new V3(),CM=[1,2,4,3,0];
const warmF=()=>sst(125,165,S.doy)*(1-sst(262,285,S.doy)); // is anyone swimming at this time of year
function stepPeople(dt,t,P,env){ // env: {night, rain, frozen}
 for(const k in CROWD)CROWD[k].n=[0,0];let un=0,full=0;const rm=Q.msaa?(Q.npc>120?16:10):5,cap=Q.msaa?(Q.npc>120?16:8):4;cam.getWorldDirection(FWD);const fz=env.frozen;
 const share=clamp(1-.80*env.night-.55*env.rain-(S.min<390&&!bajramOf(S.doy)?.5:0),.06,1),limit=Q.npc*(1-.15*load),warm=warmF()>.4,call=servicePull();let drawn=0;
 stepCong(dt,t);stepChats(dt,t,P);
 for(const n of NPC){
  if(fz&&n.mode!='cong')continue;
  const dx=P.x-n.x,dz=P.z-n.z,pd=Math.hypot(dx,dz);
  if(n.mode!='cong')n.out=n.mode=='walk'?n.sd<share*(1-call*.6):n.role=='bather'||n.role=='jumper'||n.role=='diver'?warm&&env.rain<.25&&env.night<.35:n.type=='tourist'?warm&&env.night<.4&&n.sd<share*1.3:n.role=='cafe'||n.role=='watch'?n.sd<share*1.25*(1-call*.7)&&S.min>420:n.role=='smith'||n.role=='cook'?env.night<.75&&S.min>465&&call<.3&&!(bajramOf(S.doy)):n.role=='kid'?env.night<.5&&env.rain<.4&&S.min>(bajramOf(S.doy)?380:470):n.sd<share*1.4;
  if(n.task)n.out=true;if(n.joy&&(n.joy.s-=dt)<=0){n.joy=null;n.smile=n.jaw=n.brow=0}
  if(n.task)stepTask(n,dt,t,P);else if(n.chat){const m=BYID[n.chat.w];n.am+=(0-n.am)*Math.min(1,dt*8);n.yaw+=angD(n.yaw,Math.atan2(m.x-n.x,m.z-n.z))*Math.min(1,dt*5);n.pose=n.chat.me==(Math.floor(t/2.3)&1)?1:0}
  else if(n.talk>0){n.talk-=dt;if(!n.sit&&n.mode!='dive'&&n.mode!='cong'){n.yaw+=angD(n.yaw,Math.atan2(dx,dz))*Math.min(1,dt*6);n.am+=(0-n.am)*Math.min(1,dt*8);if(n.type!='tourist')n.pose=1}if(n.talk<=0)n.pose=n.pose0??n.pose}
  else if(n.mode=='walk'){const A=ND[n.from],C=ND[n.to],L=Math.hypot(C[0]-A[0],C[1]-A[1])||1,ux=(C[0]-A[0])/L,uz=(C[1]-A[1])/L,lw=(ADJ[n.from].find(q=>q[0]==n.to)||[0,3])[1],o=lw?n.off*lw*.36:(n.off>0?4.7:-4.7);
   const ahead=Math.min(L,((n.x-A[0])*ux+(n.z-A[1])*uz)+1.6),tx=A[0]+ux*ahead-uz*o,tz=A[1]+uz*ahead+ux*o;let gx=tx-n.x,gz=tz-n.z;if((n.x-A[0])*ux+(n.z-A[1])*uz>L-1){const nb=ADJ[n.to].filter(q=>q[0]!=n.from),nx=nb.length?nb[(h2(n.i*7+n.to,t|0)*nb.length)|0][0]:n.from;n.from=n.to;n.to=nx}
   const wetR=env.rain>.25&&!(n.sd%.1<.075);let sp=n.sp*(wetR?2.0:env.rain>.4?1.2:1);n.pose=wetR?26:0;if(pd<1.5){const s=(dx*Math.cos(n.yaw)-dz*Math.sin(n.yaw))>0?-1:1;gx+=Math.cos(n.yaw)*s*2;gz-=Math.sin(n.yaw)*s*2;if(pd<.75)sp=0}
   n.yaw+=angD(n.yaw,Math.atan2(gx,gz))*Math.min(1,dt*4);n.x+=Math.sin(n.yaw)*sp*dt;n.z+=Math.cos(n.yaw)*sp*dt;const fy=floorAt(n.x,n.z,n.y+1);n.y+=(fy-n.y)*Math.min(1,dt*12);n.am+=((sp?1:0)-n.am)*Math.min(1,dt*6);n.ph+=dt*sp*4.6/n.sc}
  else if(n.play!==undefined){const a=t*.9+n.play*1.57;const tx=-86+Math.cos(a)*(2.4+Math.sin(t*.7+n.play)),tz=74+Math.sin(a*1.3)*2.2;const gx=tx-n.x,gz=tz-n.z,d=Math.hypot(gx,gz);if(d>.2){n.yaw+=angD(n.yaw,Math.atan2(gx,gz))*Math.min(1,dt*6);const s=Math.min(2.4,d*2);n.x+=Math.sin(n.yaw)*s*dt;n.z+=Math.cos(n.yaw)*s*dt;n.am=Math.min(1,s/2);n.ph+=dt*s*6}n.y=floorAt(n.x,n.z)}
  else if(n.mode=='dive')stepDiver(n,dt,t);
  if(!n.out||pd>150||drawn>=limit)continue;
  if(pd>9&&-(dx*FWD.x+dz*FWD.z)<-4&&fr>5)continue; // well behind the viewer
  const C=CROWD[n.type],b=BODY[n.type],l=pd<bodyR&&n!==undefined?0:1,r=drawn++;if(!l)full++;const um=env.rain>.25&&(n.mode=='walk'||n.walking)&&n.sd%.1<.075&&un<64;
  if(pd<42)attend(n,dt,t,P,pd);const p0=n.pose;if(n.joy&&n.mode!='cong'&&!(n.sit&&n.joy.p>24))n.pose=n.sit?p0:n.joy.p;poseBody(b,n,t,r,n.sc*1.78/b.h,um);n.pose=p0;const w=(r*BW+60)*4;faceOf(n,b,w+20,t);for(let k=0;k<5;k++){const c=n.col[CM[k]];BTX[w+k*4]=c[0];BTX[w+k*4+1]=c[1];BTX[w+k*4+2]=c[2];BTX[w+k*4+3]=1}BTX[w+3]=n.sd;if(n.mode=='cong'&&!n.walking)BTX[w+11]=0; // shoes stay at the mosque door
  C.L[l].geometry.attributes.iR.array[C.n[l]++]=r;if(um){_p.set(n.x,n.y,n.z);_e.set(0,n.yaw,0,'YXZ');_s.setScalar(n.sc);umb.setMatrixAt(un++,_m.compose(_p,_q.setFromEuler(_e),_s))}
 }
 bodyR=full>cap?Math.max(2.5,bodyR*.97):Math.min(rm,bodyR*1.01+.01);boneT.needsUpdate=true;
 for(const k in CROWD){const C=CROWD[k];C.L.forEach((q,l)=>{q.visible=C.n[l]>0;q.geometry.instanceCount=C.n[l];q.geometry.attributes.iR.needsUpdate=true})}umb.count=un;umb.visible=un>0;umb.instanceMatrix.needsUpdate=true;_s.setScalar(1);
}
function stepDiver(n,dt,t){n.t+=dt;diverSeen(n,t);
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
