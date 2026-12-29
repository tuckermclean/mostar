// Publish only the game. Use relative URLs so it also works under /mostar/.
import {cpSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8');
const url='https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js';
if(!html.includes(url))throw Error('Update the Three.js import in the site build');
rmSync('dist',{recursive:true,force:true});
mkdirSync('dist');
for(const dir of ['ppl','tex','snd'])cpSync(dir,'dist/'+dir,{recursive:true});
cpSync('node_modules/three/build/three.module.min.js','dist/three.module.min.js');
cpSync('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
writeFileSync('dist/index.html',html.replace(url,'./three.module.min.js'));
