// Three batches for the whole population. Local +Z is forward.
function animalRenderer(bodies){
 const count=bodies.length;
 function batch(geometry,material,n){
  const mesh=new THREE.InstancedMesh(geometry,material,n*count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled=false;scene.add(mesh);return mesh;
 }
 const matte=new THREE.MeshLambertMaterial({flatShading:true});
 const round=batch(new THREE.SphereGeometry(1,9,6),matte,34);
 const tips=batch(new THREE.ConeGeometry(1,1,5),matte,2);
 const shadows=batch(new THREE.CircleGeometry(1,12),new THREE.MeshBasicMaterial({
  color:0x281c18,transparent:true,opacity:.29,depthWrite:false}),1);
 const root=new THREE.Object3D(),part=new THREE.Object3D(),matrix=new THREE.Matrix4(),tint=new THREE.Color();
 function draw(mesh,c,x,y,z,w,h,d,pitch=0,roll=0){
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(pitch,0,roll);
  part.updateMatrix();matrix.multiplyMatrices(root.matrix,part.matrix);
  mesh.setMatrixAt(mesh.count,matrix);
  if(c!=null)mesh.setColorAt(mesh.count,tint.setHex(c));
  mesh.count++;
 }
 const ball=(...v)=>draw(round,...v);
 const cream=0xffe2b6,black=0x211d24;
 function cat(b,t){
  const coat=[0xe88737,0x413734,0xe6d5b7,0x80746a,0xba5626,0x423e41][b.index%6];
  const stripe=[0x90431b,black,0x817161,0x474142,0x773223,black][b.index%6];
  const moving=!!b.trip,phase=t*10,bob=moving?.012*Math.cos(phase*2):.005*Math.sin(t*3);
  const head=.35+bob-(b.peck?.16+.035*Math.sin(t*9):0);
  ball(coat,0,.233+bob,0,.111,.13,.276);
  ball(cream,0,.212+bob,.148,.088,.115,.121);
  ball(coat,0,head,.25,.121,.116,.117);
  for(const side of [-1,1]){
   draw(tips,coat,side*.076,head+.107,.233,.056,.137,.053,-.12,-side*.16);
   ball(cream,side*.03,head-.037,.343,.042,.036,.039);
   ball(0xdde36c,side*.053,head+.016,.35,.021,.022,.014);
   ball(black,side*.053,head+.016,.362,.008,.018,.005);
   for(const end of [-1,1]){
    const stride=moving?side*end*Math.sin(phase):0;
    const x=side*.061,z=end*.152+.055*stride,y=.035*Math.max(0,side*end*Math.cos(phase))*moving;
    ball(coat,x,.126+y,z,.044,.13,.048,-stride*.42);
    ball(cream,x,.032+y,z+.016+stride*.042,.043,.033,.051);
   }
  }
  ball(0x713e33,0,head-.018,.38,.022,.014,.013);
  for(let j=0;j<3;j++)ball(stripe,0,.31+bob,-.11+j*.085,.09,.057,.021);
  for(let j=0;j<8;j++){
   const f=j/7;
   ball(j%3===1?stripe:coat,.095*f*Math.sin(t*2-f*2),.27+.32*f,-.216-.18*Math.sin(f*2),.03,.052,.04,-.72+f);
  }
 }
 function pigeon(b,t){
  const wing=[0x97a2af,0xc5bebe,0x737e93,0xebe4d8][b.index%4];
  const neck=0x326863,slate=0x404357,foot=0xd36248;
  const flight=b.trip?Math.sin(PI*clamp(b.trip.t/5.6)):0;
  const nod=b.peck?.104+.052*Math.sin(t*11):.009*Math.sin(t*5);
  const z=.096+nod*.45+.011*Math.sin(t*6);
  ball(0x788198,0,.127,0,.079,.089,.147,-.25);
  ball(slate,0,.119,-.137,.071,.021,.127,-.1);
  ball(neck,0,.192-nod*.54,z,.062,.09,.063,.3+nod*6);
  ball(slate,0,.255-nod,z+.02,.059,.056,.061);
  draw(tips,0xeab378,0,.247-nod,z+.095,.022,.067,.025,PI/2+.25);
  for(const side of [-1,1]){
   ball(0xffab37,side*.049,.261-nod,z+.043,.011,.012,.012);
   ball(black,side*.056,.261-nod,z+.043,.007,.008,.008);
   ball(foot,side*.029,.034,.018,.009,.036,.01);
   ball(foot,side*.029,.009,.04,.018,.008,.037);
   const f=clamp(flight*5),angle=.94*Math.sin(t*21);
   const x=side*(.055+.125*f*Math.cos(angle)),y=.145+.125*f*Math.sin(angle);
   ball(wing,x,y,-.038,.039+.132*f,.054-.031*f,.143-.067*f,-.06,side*f*angle);
   for(const bar of [-.087,-.049])ball(slate,x+side*.015,y+.004,bar,.029+.07*f,.051-.023*f,.012,0,side*f*angle);
  }
 }
 const batches=[round,tips,shadows];
 return t=>{
  for(const m of batches)m.count=0;
  for(const b of bodies){
   const [x,y,z]=b.e.at;
   if((cam.position.x-x)**2+(cam.position.z-z)**2>90**2)continue;
   const bird=b.e.type==='pigeon';
   const ground=b.lift&&b.trip?floorAt(x,z):y;
   root.position.set(x,ground+.018,z);root.rotation.y=b.yaw;root.updateMatrix();
   draw(shadows,null,0,0,0,bird?.123:.19,bird?.19:.334,1,-PI/2);
   root.position.y=y+.018;root.updateMatrix();
   (bird?pigeon:cat)(b,t+b.index*1.92);
  }
  for(const m of batches){
   m.instanceMatrix.needsUpdate=true;
   if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
 };
}
