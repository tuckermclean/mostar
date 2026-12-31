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
    page.wait_for_function("document.querySelector('#atlasRaw pre').textContent")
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
    click('#atlasList [data-ref^="shop/"]')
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

    # Enter via the real start button on Bajram morning. The baker has been up since half past two.
    click('#go')
    page.wait_for_selector('#intro', state='detached')
    ev('__m.tick(.04)')
    ev("""() => {const m=__m,c=m.counters.find(c=>c.type==='pekara');if(!c.open)throw Error('no baker');
      Object.assign(m.ME,{x:c.x+Math.sin(c.n.yaw)*1.2,z:c.z+Math.cos(c.n.yaw)*1.2,y:c.y,yaw:c.n.yaw+Math.PI});for(let i=0;i<12;i++)m.tick(.05)}""")
    stall = '#hint button:has-text("Buy food")'
    assert 'Bakery' in page.inner_text(stall)
    click(stall)
    assert 'hot from the oven' in page.inner_text('#foodMenu') or 'warm' in page.inner_text('#foodMenu')
    assert 'Self-service' not in page.content()
    stock = '() => __m.street.engine.sources.reduce((n,s)=>n+s.stock,0)'
    before = ev(stock)
    click('#foodChoices div:has-text("Sirnica") button:has-text("Pack")')
    assert ev(stock) == before-10
    assert ev("__m.YOU.purse===285 && __m.YOU.sv.pack==='sirnica'")
    assert ev("__m.WORLD.log.at(-1).data.dish==='Sirnica'")
    # Bring a resident into talking range of the player and use conversation actions.
    guest = ev("""() => {
      const m=__m, p=m.ME;
      for(const q of m.NPC)q.out=false;
      const n=m.NPC.find(q=>m.ent(q).age>21&&m.ent(q).job==='soko');
      Object.assign(n,{x:p.x+Math.sin(p.yaw)*.7,y:p.y,z:p.z+Math.cos(p.yaw)*.7,out:true,here:null,mode:'spot',task:null});
      m.talk();
      m.acts().find(a=>a[0]==='Have you eaten?')[1]();
      return n.id;
    }""")
    click('#foodChoices button:has-text("Split Sirnica")')
    assert 'Half for you' in page.inner_text('#foodMenu')
    assert ev("!__m.YOU.sv.pack && __m.WORLD.log.at(-1).verb==='shared food'")
    assert ev("id=>JSON.parse(localStorage.mostar78).p[id].sv.shared.key", guest) == 'sirnica'
    click('#foodChoices button:has-text("What’s on your mind?")')
    assert page.inner_text('#foodSub')
    click('#foodClose')
    page.keyboard.press('o')
    assert 'ate with' in page.inner_text('#network')
    click('#atlasBrowse')
    page.fill('#atlasSearch','sirnica')
    click('#atlasList [data-ref="dish/sirnica"]')
    page.wait_for_selector('#network [data-ref^="shop/"]')
    assert 'served at' in page.inner_text('#network')
    click('#recordTab')
    assert 'Bakery' in page.inner_text('#atlasContent')
    click('#atlasClose')
    # No second crowd. Visible bodies, decisions, atlas and save refer to the same IDs.
    assert ev("""() => {
      const m=__m,s=m.street,animals=m.WORLD.all('animal');
      return animals.filter(a=>a.type==='cat').length===6 &&
        animals.filter(a=>a.type==='pigeon').length===24 &&
        s.entities.length===m.NPC.length+30 &&
        s.bodies.every(b=>m.WORLD.get(b.e.id)===b.e&&b.e.hunger===s.engine.agents[b.id].needs[0]) &&
        s.engine.sites.some(x=>x.loose.some(Boolean));
    }""")
    page.keyboard.press('o')
    click('#atlasBrowse')
    page.fill('#atlasSearch','macka')
    click('#atlasList [data-ref="cat/0"]')
    click('#recordTab')
    assert 'Hunger' in page.inner_text('#atlasContent')
    click('#atlasBrowse')
    page.fill('#atlasSearch','pigeon')
    click('#atlasList [data-ref="pigeon/0"]')
    assert 'Golub' in page.inner_text('#atlas')
    click('#atlasClose')
    state = ev("""() => {
      const m=__m,s=m.street;
      const b=s.bodies.find(b=>b.trip),start=b.e.at.slice();
      for(let i=0;i<40;i++)m.tick(.05);
      if(!b.e.at.some((v,i)=>v!==start[i]))throw Error('Body did not move');
      m.WORLD.dirty=1;m.saveWorld();
      return s.save();
    }""")
    page.reload(wait_until='domcontentloaded', timeout=60000)
    page.wait_for_function('!!window.__m', timeout=180000)
    assert ev('__m.street.save()') == state
    print('Verified living animals, movement, meal residue, atlas and reload')
    assert not errors, errors
    print('Bought breakfast at spawn, shared it in conversation and found the link in the atlas')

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
