import{build,BN}from'./make.mjs';import{CAST,head}from'./cast.mjs';import fs from'fs';
const out='/home/claude/w/ppl/';fs.mkdirSync(out,{recursive:true});const bufs=[],meta={bones:BN,types:{}};let off=0;
const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),p=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(p));const o=off;off+=b.length+p;return o};
for(const k in CAST){const q=build(CAST[k]);meta.types[k]={J:q.info.J.flat().map(x=>+x.toFixed(4)),h:+q.info.height.toFixed(3),face:[q.info.eyeL[0],q.info.eyeL[1],q.info.mouth[1],q.info.mouth[2]].map(x=>+x.toFixed(4)),hand:q.info.hand.map(h=>[...h.d,...h.n,h.len].map(x=>+x.toFixed(3))),lod:q.packs.map(p=>({n:p.n,i:p.I.length,I:put(p.I),pos:put(p.pos),nr:put(p.nr),uv:put(p.uv),ji:put(p.ji),jw:put(p.jw)}))}}
meta.bin=Buffer.concat(bufs).toString('base64');fs.writeFileSync(out+'people.json',JSON.stringify(meta));console.log('bin',off/1e6,'MB');
const faces={};for(const[n,k]of Object.entries({faceA:'lad',faceB:'coat',faceO:'elder',faceW:'lady',faceN:'nana',faceK:'boy'})){const q=build({...CAST[k],dress:e=>head(e,0,-.32)},'raw'),f=q.parts.find(p=>p.name=='face');
 // how hollow each point is: used to shade creases and sockets
 const I=q.bodyN.I,P=q.bodyN.P,N=q.bodyN.N,nb=new Map();for(let i=0;i<I.length;i+=3)for(let a=0;a<3;a++){const v=I[i+a];let s=nb.get(v);if(!s)nb.set(v,s=new Set());s.add(I[i+(a+1)%3]);s.add(I[i+(a+2)%3])}let C=new Float32Array(19158);for(const[v,s]of nb){let x=0,y=0,z=0;for(const u of s){x+=P[u*3];y+=P[u*3+1];z+=P[u*3+2]}const n=s.size;C[v]=((x/n-P[v*3])*N[v*3]+(y/n-P[v*3+1])*N[v*3+1]+(z/n-P[v*3+2])*N[v*3+2])*1000}for(let t=0;t<2;t++){const D=C.slice();for(const[v,s]of nb){let x=C[v];for(const u of s)x+=C[u];D[v]=x/(s.size+1)}C=D}
 faces[n]={P:f.P,N:f.N,UV:f.UV,I:f.I,C:f.V.map(v=>C[v]),info:q.info}}
fs.writeFileSync('/tmp/faces.json',JSON.stringify(faces));
