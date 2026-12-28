# Mostar, 1978

A walk around Stari Grad and Stari Most in the browser, on Ramazanski bajram, 1398 / 3 September 1978. It runs in real time by default: the sun, the prayer times and the ezan from every minaret follow the clock over Mostar.

## Run it

It has to be served, not opened as a file:

    python3 -m http.server

then open http://localhost:8000. Three.js 0.169 loads from jsDelivr. PCs start on High, phones on Medium with smaller textures, and quality drops by itself if the frame rate does.

If the streets are invisible, try http://localhost:8000/?ground=simple to force the reduced terrain material. The game also tries this automatically on terrain shader link failure.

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
