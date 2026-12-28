"""Smoke-test the packaged game on a running server with the default shader,
the explicit override and a simulated driver rejection of the main shader."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8000/'
with sync_playwright() as api:
    browser=api.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for mode in ('normal','simple','reject'):
        page=browser.new_page(viewport={'width':540,'height':360},has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script('window.__hold=1')
        if mode=='reject':
            page.add_init_script("""{
              const proto=WebGL2RenderingContext.prototype, source=proto.shaderSource;
              proto.shaderSource=function(shader,text){
                if(text.includes('tSplat')&&text.includes('tPud')){
                  text+='\\n#error Test rejected terrain\\n';
                  window.rejected=true;
                }
                source.call(this,shader,text);
              };
            }""")
        page.goto(url+('?ground=simple' if mode=='simple' else ''))
        page.wait_for_function('!!window.__m',timeout=180000)
        page.evaluate("""()=>{
          const m=window.__m;
          m.start();m.goTo('West gate');m.tick(.04);m.draw({y:m.ME.y});
        }""")
        if mode=='reject':
            assert page.evaluate('window.rejected')
        counts=page.evaluate("""()=>{
          const {renderer}=window.__m,gl=renderer.getContext(),counts=[];
          for(const {program} of renderer.info.programs){
            if(!gl.getProgramParameter(program,gl.LINK_STATUS))continue;
            const u=Array.from({length:gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)},
              (_,i)=>gl.getActiveUniform(program,i));
            if(u.some(x=>x.name==='tSplat'))counts.push(u.filter(x=>x.type===gl.SAMPLER_2D||x.type===gl.SAMPLER_CUBE||x.type===gl.SAMPLER_2D_SHADOW).reduce((n,x)=>n+x.size,0));
          }
          return counts;
        }""")
        print(mode,counts,errors,flush=True)
        assert counts and max(counts)<=(16 if mode=='normal' else 8) and not errors
        page.screenshot(path=str(Path('ground-'+mode+'.jpg')),timeout=90000)
        page.close()
    browser.close()
