# Mostar, 1978

A walk around Stari Grad and Stari Most in the browser, on Ramazanski bajram, 1398 / 3 September 1978. It runs in real time by default: the sun, the prayer times and the ezan from every minaret follow the clock over Mostar.

## Run it

It has to be served, not opened as a file:

    python3 -m http.server

then open http://localhost:8000. Three.js 0.169 loads from jsDelivr. PCs start on High, phones on Medium with smaller textures, and quality drops by itself if the frame rate does.

If the streets are invisible, try http://localhost:8000/?ground=simple to force the reduced terrain material. The game also tries this automatically on terrain shader link failure.

## Breakfast

The bakery at Kujundžiluk 18 is lit from half past two in the morning and sells until about half past eleven. In Ramazan it opens again before sunset. Somun and sirnica come out every 40 minutes, so they're hot, then warm. A packed one goes cold. Cafés sell coffee and baklava when the keeper is in, and the grill sells ćevapi when the cook is. Orange marks on the map show who is serving now.

Pack something and talk to someone nearby to share it. They'll remember.

## Who else is on Bridge lane?

Start at **West gate** and look towards the arch. On a fresh morning you can see a ginger cat and pigeons among the pedestrians. They move on their own. Search **Animals** in the World atlas for `mačka` or `golub` (also `cat` or `pigeon`). Open **Record** for hunger, the last decision and familiar individuals. The network links animals to the people they recognise.

The [Bridge lane experiment](experiments/lane/README.md) and the game call the same decision engine. The game puts six cats and 24 pigeons on the actual streets. Local residents can spend money, eat, share and leave scraps. Try eating a somun near the birds. They can notice crumbs, weigh danger and remember where they found them. A visit or a gift is never guaranteed.

## Explore the town

Open **Settings → World atlas** or press **O**. The game pauses while the atlas is open. The network starts with you at the centre. Follow a labelled line by selecting its other end. Dashed lines mean proximity and gold curves connect neighbours to one another. Filter by type or page through a large set of links at the bottom. Drag to pan and use the wheel or buttons to zoom. Select the centre or **Record** for details, **Overview** for the town map, and **Back** to retrace your steps.

Search for `somun` or select **Food** to find a dish and see where it's served right now. A meal links its participants, dish and vendor when there is one. The town remembers who paid, who ate together and who took a portion away.

Try searching for `osman hadzic`. Pick the café keeper on Bridge lane, follow his bicycle to its recent history, then follow an event back to its witnesses. **Your record** shows who remembers your face. The atlas gives you a view of the whole simulation, including things your character hasn't learned. It rebuilds when opened and shows only events the town still retains.

**Settings → Reset game** asks for confirmation before erasing the local town save and reloading. Cancel or press Escape to keep playing. A reset affects tabs sharing that save in this browser. Custom recordings stay on the device.

## Publish to GitHub Pages

Choose **GitHub Actions** under **Settings → Pages** in the repository. Pull requests to `main` test and build the site. A push to `main` or a manual run on `main` deploys it. The published game includes a local copy of Three.js and uses relative asset paths.

To reproduce the Pages build and run its browser test from the repository root, use Node 24 and Python with Playwright and Chromium installed.

    npm ci
    npm test
    npm run site
    python3 tests/atlas.py

The browser test serves `dist/` under `/mostar/` on a temporary local server. Use the `CHROMIUM` environment variable to select a specific browser executable. It skips GPU draw calls and checks the network, event history, cancellation, storage errors, reset and a shared breakfast.

## What's where

| Path | What it is |
| --- | --- |
| `index.html` | The built game. Don't edit it by hand |
| `src/` | The parts it is built from, in order: core and materials, terrain and streets, geometry builder, bridge and mosque, houses and cars, plants and birds, bodies and poses, people, prayers, sky and weather, water and film look, movement, sound and controls |
| `build.sh` | Joins `src/` into `index.html` and checks the script parses |
| `tex/hi`, `tex/lo` | Surface scans, two sizes |
| `ppl/` | The townspeople: meshes at two detail levels, faces and fabrics |
| `snd/` | Voices |
| `audio/` | Makes the stand-in voices (`sing.py`) and crowd sounds (`crowd.py`) |
| `tests/` | Checks for the world rules |
| `people/` | Builds `ppl/`: who they are and what they wear (`cast.mjs`), fitting and simplifying (`make.mjs`), export, painting, and a test viewer. Expects the MakeHuman kit from [lohanidamodar/makehuman-threejs](https://github.com/lohanidamodar/makehuman-threejs) in `/tmp/kit`, with `node_modules` linked into it |
| `tools/textures.py` | Turns the source scans into `tex/` (expects them in `/tmp/ph`) |
| `shot.py`, `q.sh`, `sheet.py` | Takes test screenshots with Playwright (`npm install` first) |

## The town remembers

Residents can use free time to follow leads and earn money. See [a week without the player](EXPERIMENT.md) for the comparison, limitations and test commands.

People, goods and events are entities: see [ENTITIES.md](ENTITIES.md). `npm test` checks the rules.

## How you carry yourself

Take your shoes off at the mosque door. Nobody will stop you from keeping them on, or from walking down Kujundžiluk with nothing on at all. People will see it, each in their own way, and they'll remember. Tap the clock (or T) for what you have on. What you take off stays where you left it.

Open the World atlas (O) on any person, home, shop or object to see what they wear, what's in the cupboard and what nobody has looked at. If there's one cup of coffee standing by a café door, ask who it's for. See `ENTITIES.md` for how it all works and which numbers are sourced.

## Known stand-ins

- **Voices** are synthesised. Real recordings can be loaded under Settings and stay on that device.
- **Qur'an recitation** is left silent until there is a real recording.
- **Prices, wages and people's stories** are invented until someone who was there corrects them.
- **Weather** is invented, not the 1978 record.

## Credits

- Surface scans: [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com) (RoofingTiles007), CC0.
- People: [MakeHuman](http://www.makehumancommunity.org) base body, rig and garments, CC0. Garment authors: MRT (toigo), Namuhekam, and the MakeHuman team (Data Collection AB, Joel Palmius, Jonas Hauquier). Only pieces marked CC0 in their own files were used.
- [meshoptimizer](https://github.com/zeux/meshoptimizer), MIT.
- [Three.js](https://threejs.org), MIT.

## The living town

`src/town.js` gives everyone an address and a day; `src/law.js` handles owning, taking, riding, work, rent and food. See `ENTITIES.md`. Surnames, addresses, wages, rent and prices are invented and need a check by someone from Mostar.

See [Bridge lane](experiments/lane/README.md) for the headless neighbourhood experiment, matched results and replay instructions.
