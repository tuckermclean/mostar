# Iva went back on Sunday

These results predate café meals. Current runs also simulate people treating one another at tables, which can change purses, memories and subsequent choices.

Mostar, July 15–21, 1978. The player is out of town. Of the 746 people here, 135 want to see a dive. What changes if they're allowed to do something about it?

## One resident, two versions of the week

In the ordinary schedule, Iva Bilić never saw a dive. In the run with planning and social contact, this happened.

| When | Recorded action |
| --- | --- |
| Saturday 18:40 | Stipe Bilić told Iva about an earlier event, e46. |
| 18:44–18:56 | Iva set out, arrived four minutes later and ran out of free time without seeing it. |
| Sunday 15:47 | Using the same tip, she set out again. |
| 15:51 | She arrived. |
| 16:11 | She saw Dragan Ilić dive, e94. |
| Monday 12:30 | She passed her own eyewitness account of e94 to Slavko Bilić. |

These are simulated event records. The game abstracts the exchange into a transfer of knowledge. No dialogue, scene or itinerary was written for Iva. To find this case, search the social run's stderr for `story h/tabhana/5/shawl1`. Times round down to game minutes. First sightings are also in [the data](experiments/week.jsonl).

## What changed across seven runs

Each row starts fresh. The five original-goal runs had the same 56 NPC dives. Counts include only those in the interested group who actually saw at least one matching event.

| Run | Firsthand witnesses / 135 | Largest interested group at one event | Deliberate observation trips |
| --- | ---: | ---: | ---: |
| control · ordinary routine | 72 | 7 | 0 |
| passive · exchange information only | 72 | 7 | 0 |
| solo · plan from personal evidence, allow paid work | 85 | 8 | 55 |
| tips · add directed exchanges and follow-ups | 127 | 19 | 287 |
| social · also allow invitations | 127 | 19 | 287 |
| shops-control · watch for completed shifts, no observation trips | 56 | 4 | 0 |
| shops-active · same goal, allow observation trips | 58 | 4 | 65 |

The social run reached all 72 baseline observers plus 55 others. Of 101 people who deliberately set out, 84 first saw the event while on a matching outing. Across those outings, 263 departures followed somebody else's report and 24 followed something heard directly. There were 203 misses. 115 people passed an account to a chosen contact. Only one invitation was accepted. Invitations added no new witnesses in this run.

All 406 savers kept their own goals. In the social run, 163 earned a total of 3,444 dinars over 287 completed shifts. None reached their savings target. People can earn only as adults. Each participating keeper pays 12 dinars for 15 game minutes from their own purse. Each person may participate once per day, and employers keep at least 75% of starting cash. All 41 daily slots filled every day. That saturation is a reason to test the economics over a longer period. The pay and funding rules are experimental assumptions. Work consists of being present and available at the shop.

## Will it transfer?

The second pair of runs changed the observation goal to `worked` for the same 135 people. Both allowed paid work and conversations, with invitations off. Both produced 287 shift completions. The first version of the planner only considered existing public waypoints. Nobody succeeded during a deliberate shop trip. Adding shopfront pavement to the public destinations for every goal allowed 45 people to make 65 trips to 32 different shops. Only two trips succeeded.

A memory of where something happened is valuable for a recurring spectacle. It's weak evidence for when a short event will recur across many different sites. The next test should estimate recurrence by time and place from a person's own history and compare it with the present rule. Check the number of wasted trips as well as the number of witnesses.

## Rules and limits

- At the start of optional time, compare feasible offers against goals, weighted by benefit, travel time and previous misses. Keep the original schedule if nothing qualifies. Departures use the town's actual walking routes. The next scheduled activity ends the opportunity.
- For any `see` goal, match the verb to a memory from the last seven days within three hours of the current time of day. Use a nearby public vantage point and allow at least five minutes there. An outing can last the rest of the free slot. Only direct sight counts. A miss discourages another attempt, with a two-hour cooldown.
- Conversations sample people together at home or nearby outdoors every ten game minutes between 07:00 and 22:00. Evidence keeps its source. There is no lookup of future events or another person's private schedule. A report can start a trip. It cannot satisfy a sighting.
- `save` uses visible jobs. Other kinds of goals need an offer provider, a way to score the outcome and a world condition for success. `wait` is still passive. This is a one-decision planner, with no language model.
- One seed (1978), one dry week, one time scale. This tests behavior in one generated town. The test drives the actual people loop with the player offstage. Each step covers 0.25 game minutes at one game minute per second, 40,320 steps per week. Sky updates every 30 game minutes. The run skips GPU draw calls. Timing of animated events can change at other clock rates. Counts measure having witnessed something at least once, even if the person forgets it later.
- The harness checks leisure slots at departure and verifies finite positions and unchanged total cash each day. JSONL includes per-day totals, event counts, destinations, first sightings in absolute game minutes and earnings by ID.

## Reproduce from the source tree

Apply the patch to commit `e5c12c83bb7916f2e015e6559ba53f784792ecab` in tuckermclean/mostar. From the repository root run

```sh
npm ci
npm run build
npm test
python -m pip install playwright
python -m playwright install chromium
python tests/week.py control passive solo tips social shops-control shops-active > week.jsonl 2> week.log
```

To use a local Chromium binary or Three.js module set `CHROMIUM` or `THREE_MODULE`. The test serves the build on loopback. Each browser context starts with a fresh save.

## Invisible streets

The original terrain program used 17 active texture units including two shadow maps. The full material now stores the roof height in the unused alpha channel of the sky visibility texture, preserving the unfiltered height with a texel fetch. Its count dropped to 16. The river draws its own animated bed, which can show through when the terrain fails.

A simpler material keeps the terrain geometry, road map and basic surface textures and omits effects such as puddle reflections and parallax. It can be selected with `?ground=simple`. Run `python tests/ground.py http://127.0.0.1:8000/` against the served game to exercise both paths and simulate shader rejection. The test writes three screenshots in the working directory. The test machine uses Chromium software rendering with 32 available texture units. The affected Intel laptop still needs a physical check.
