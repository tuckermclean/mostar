import sys,os,json,subprocess,atexit
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h=open(ROOT+'/people/view.html').read().replace('/*P7A*/',open(ROOT+'/src/p7a.js').read())
P=open(ROOT+'/src/p7.js').read()
def cut(a,b):
    i=P.index(a);return P[i:P.index(b,i)+len(b)]
h=h.replace('/*LIVE*/',cut('const FACEV=`','`;')+'\nconst FRAGA=`'+cut('float sl=vT.w;','hi-e.y));}}')+'`;')
h=h.replace('/*FRAG*/','')
srv=subprocess.Popen(['python3','-m','http.server','8124','--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);atexit.register(srv.kill)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1500,'height':760})
    pg.on('console',lambda m:print(m.type,m.text[:900]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]))
    pg.route('**/view',lambda r:r.fulfill(body=h,content_type='text/html'));pg.goto('http://127.0.0.1:8124/view');pg.wait_for_function('window.__ok',timeout=60000)
    for l in open(sys.argv[1]):
        n,js=l.rstrip('\n').split('|',1);pg.evaluate('()=>{'+js+'}');pg.screenshot(path=f'/tmp/v_{n}.jpg',type='jpeg',quality=88)
    b.close()
