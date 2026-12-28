// Run in the built page after boot. Count active sampler array elements, not just names.
()=>{
  const {renderer}=window.__m, gl=renderer.getContext();
  const terrain=[];
  for(const {program} of renderer.info.programs){
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const uniforms=Array.from({length:gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)},
       (_,i)=>gl.getActiveUniform(program,i));
    if(!uniforms.some(u=>u.name==='tSplat'))continue;
    const types=[gl.SAMPLER_2D,gl.SAMPLER_CUBE,gl.SAMPLER_2D_SHADOW,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_3D];
    const count=uniforms.filter(u=>types.includes(u.type)).reduce((sum,u)=>sum+u.size,0);
    if(count>16)throw Error('Terrain uses '+count+' texture units');
    terrain.push(count);
  }
  if(!terrain.length)throw Error('No terrain program');
  return {terrain,limit:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)};
}
