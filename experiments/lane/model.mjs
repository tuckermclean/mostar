// Load the exact two scripts joined into the browser module by build.sh.
import {readFileSync} from 'node:fs';
const source=['world','neighbourhood'].map(name=>
 readFileSync(new URL(`../../src/${name}.js`,import.meta.url),'utf8')).join('\n');
export const {create,routes,expectation}=Function(source+';return Neighbourhood')();
export function simulate(data,seed,cfg={},record=null){
 const engine=create(data,seed,cfg,record);
 for(let i=0;i<48*(cfg.days??14);i++)engine.step();
 return engine.result();
}
