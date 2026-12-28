"""Run unattended weeks or the staged 'theft' interaction in the built town. Uses the same dependencies as shot.py."""
import os, json, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
three = Path(os.environ.get('THREE_MODULE',root/'node_modules/three/build/three.module.min.js')).read_text()
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for arm in sys.argv[1:] or ['control','passive','solo','tips','social']:
        assert arm in ('control','solo','social','passive','tips','shops-control','shops-active','theft')
        page = browser.new_page(viewport={'width':320,'height':240},has_touch=True)
        page.on('pageerror',lambda err:print(err,file=sys.stderr))
        page.on('console',lambda msg:print(msg.text,file=sys.stderr) if msg.type=='log' else None)
        page.route('**/three.module.min.js',lambda route:route.fulfill(body=three,
                   content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
        page.route('**/fonts.g**',lambda route:route.abort())
        # Keep the actual town and geometry. Skip only GPU draw calls.
        page.add_init_script('''window.__hold=1;
          for(const k of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced'])
            WebGL2RenderingContext.prototype[k]=()=>{};''')
        print('loading',arm,file=sys.stderr)
        page.goto('http://127.0.0.1:%d/index.html'%server.server_port)
        page.wait_for_function('window.__m || document.querySelector("#go").textContent.includes("could not")',timeout=180000)
        print(page.evaluate((root/'tests/terrain.js').read_text()),file=sys.stderr)
        script='theft.js' if arm=='theft' else 'week.js'
        result=page.evaluate((root/'tests'/script).read_text(),arm)
        print(json.dumps(result,ensure_ascii=False),flush=True)
        page.close()
    browser.close()
server.shutdown()
