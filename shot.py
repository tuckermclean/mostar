import re,sys,json,os
ROOT=os.path.dirname(os.path.abspath(__file__))
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]);H=int(sys.argv[2]);jobs=[]
for l in open(sys.argv[3]):
    if re.match(r"^\w+\|",l): jobs.append(l.rstrip("\n").split("|",1))
    elif l.strip(): jobs[-1][1]+=l.rstrip("\n")  # [name, js]
touch=len(sys.argv)>4
three=open(ROOT+'/node_modules/three/build/three.module.min.js').read()
import subprocess,atexit
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);atexit.register(srv.kill)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=touch,is_mobile=touch)
    pg=c.new_page()
    pg.on('console',lambda m:print(m.type,m.text[:1500]) if m.type in('error','warning','log') else None)
    pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:600]))
    pg.route('**/three.module.min.js',lambda r:r.fulfill(body=three,content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
    pg.route('**/fonts.g**',lambda r:r.abort())
    pg.add_init_script('window.__hold=1')
    pg.goto('http://127.0.0.1:8123/index.html')
    pg.wait_for_function('window.__m||document.querySelector("#go").textContent.includes("could not")',timeout=280000)
    import time
    for n,js in jobs:
        t=time.time();r=pg.evaluate('async()=>{const m=window.__m;if(!m)return "noboot";'+js+'}')
        pg.screenshot(path=f'{ROOT}/{n}.jpg',type='jpeg',quality=85,timeout=120000)
        print(n,str(r).replace("\\n","\n"),round(time.time()-t,1))
    b.close()
