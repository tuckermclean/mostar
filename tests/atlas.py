"""Serve the Pages build under /mostar/ and check the atlas and reset with Playwright."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(page):
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route('**/fonts.g**', lambda r: r.abort())
    # Load the actual game and local Three.js, keeping time under test control.
    page.add_init_script("""window.__hold=1;
        for(const k of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced'])
          WebGL2RenderingContext.prototype[k]=()=>{};""")
    page.goto(f'http://127.0.0.1:{server.server_port}/mostar/')
    page.wait_for_function('!!window.__m', timeout=180000)
    page.set_default_timeout(6000)
    click = page.click
    ev = page.evaluate
    owner = ev("""() => {
      const m=__m, w=m.WORLD, bike=w.get('bike/1'), owner=w.get(bike.owner);
      m.start(); m.where();
      w.take(m.YOU,bike,m.YOU.at);
      w.seeTheft(owner,bike);
      w.giveBack(m.YOU,bike,m.YOU.at);
      m.saveWorld();
      localStorage.setItem('unrelated','keep');
      return owner.id;
    }""")
    save = ev('localStorage.mostar78')
    assert json.loads(save)['p'][owner]['faces']['you']['thing'] == 'bike/1'
    click('#menuB')
    click('#openAtlas')
    assert ev("""() => {
      const m=__m,t=m.S.min;
      m.loop.stop=true; m.loop(performance.now()+500);
      return m.S.min===t && atlas.open;
    }""")
    assert 'You' in page.inner_text('#network .hub')
    assert 'wary of you' in page.inner_text('#network')
    click(f'#network [data-ref="{owner}"]')
    assert 'wary of' in page.inner_text('#network')
    click('#network [data-ref="bike/1"]')
    assert 'owned by' in page.inner_text('#network')
    click('#network [data-ref]:has-text("Returned")')
    assert 'recipient' in page.inner_text('#network')
    click('#atlasBack')
    assert 'Bicycle' in page.inner_text('#network .hub')
    page.fill('#atlasSearch', 'osman hadzic')
    click(f'#atlasList [data-ref="{owner}"]')
    page.select_option('#netScope','thing')
    click('#netNext')
    assert ev('!netPrev.disabled')
    click('#netPrev')
    click('#network .hub')
    assert 'Wary' in page.inner_text('#atlasContent')
    click('#atlasRaw summary')
    assert json.loads(page.inner_text('#atlasRaw pre'))['id'] == owner
    click('#atlasContent [data-ref="bike/1"]')
    assert 'Returned' in page.inner_text('#atlasContent')
    click('#atlasContent [data-ref]:has-text("Returned")')
    assert 'Recipient' in page.inner_text('#atlasContent')
    click('#atlasBack')
    assert 'Bicycle' in page.inner_text('#atlasContent h1')
    click('#atlasHome')
    click('#atlasContent [data-ref="you"]')
    assert 'Who remembers your face' in page.inner_text('#atlasContent')
    click(f'#atlasContent [data-ref="{owner}"]')
    assert 'Wary' in page.inner_text('#atlasContent')
    page.keyboard.press('Escape')
    page.wait_for_selector('#atlas', state='hidden')
    page.set_viewport_size({'width': 390, 'height': 780})
    page.keyboard.press('o')
    click('#atlasBrowse')
    page.fill('#atlasSearch','osman hadzic')
    click(f'#atlasList [data-ref="{owner}"]')
    page.wait_for_selector('#network [data-ref="bike/1"]')
    click('#atlasHome')
    click('#atlasContent [data-kind="shop"]')
    click('#atlasList [data-ref]')
    assert 'Proprietor' in page.inner_text('#atlasContent')
    click('#atlasContent .row:has-text("Address") [data-ref^="h/"]')
    assert 'Residents' in page.inner_text('#atlasContent')
    click('#atlasContent [data-ref^="street/"]')
    assert 'Addresses' in page.inner_text('#atlasContent')
    click('#atlasClose')
    assert ev('localStorage.mostar78') == save
    print('Atlas passed on desktop and mobile', flush=True)

    # Recordings use a separate IndexedDB store.
    recording = """write => new Promise((resolve,reject)=>{
      const o=indexedDB.open('mostar',1);
      o.onupgradeneeded=()=>o.result.createObjectStore('a');
      o.onsuccess=()=>{
        const s=o.result.transaction('a','readwrite').objectStore('a');
        const q=write?s.put('recording','atlas-test'):s.get('atlas-test');
        q.onsuccess=()=>resolve(q.result);
        q.onerror=()=>reject(q.error);
      };
    })"""
    ev(recording, True)
    click('#menuB')
    click('#resetGame')
    assert ev("document.activeElement.id") == 'cancelReset'
    page.keyboard.press('Escape')
    click('#resetGame')
    click('#cancelReset')
    assert ev('localStorage.mostar78') == save
    click('#resetGame')
    ev("window.removeSaved=Storage.prototype.removeItem; Storage.prototype.removeItem=()=>{throw Error()}; void 0")
    click('#confirmReset')
    assert page.is_visible('#resetError') and ev('localStorage.mostar78') == save
    ev('Storage.prototype.removeItem=window.removeSaved; void 0')
    with page.expect_navigation(wait_until='domcontentloaded', timeout=60000):
        click('#confirmReset')
    page.wait_for_function('!!window.__m', timeout=180000)
    assert ev('localStorage.mostar78===undefined && __m.WORLD.n===0')
    assert ev('localStorage.unrelated') == 'keep'
    assert ev(recording, False) == 'recording'
    assert not errors, errors
    print('Reset passed with cancellation, storage failure and preserved audio')


with TemporaryDirectory() as directory, sync_playwright() as api:
    (Path(directory)/'mostar').symlink_to(root/'dist', target_is_directory=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=directory)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = api.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        try:
            check(browser.new_page(viewport={'width': 1220, 'height': 780}, has_touch=True))
        finally:
            browser.close()
            server.shutdown()
