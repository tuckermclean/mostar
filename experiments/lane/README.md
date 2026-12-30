# Bridge lane · Who came back?

**Remembering a place helped. Recognising an individual could make things worse.** The experiment and the playable town now advance the same [decision engine](../../src/neighbourhood.js). The numbers below describe the controlled 14-site scenario.

Read the [protocol](protocol.md), [paired comparisons](results/comparisons.md), and [1,600 seed-level results](results/seeds.csv). Each trial has 46 actors, 14 days and 48 decision rounds per day. That is 49,459,200 decisions in the final batch, excluding development runs. Sample size for a paired comparison is 100 seeds.

## Two traces

**Seed 1, G, day two.** Cat 5 (id 20) crossed the same edge 14 consecutive times, starting at 10:40 (tick 65). All 14 moves scored highest on the strength of a familiar individual at the destination. At 11:00 Adult 12 gave it somun at the bakery. It immediately headed back to the café. At 14:00 Adult 2 gave it sirnica there. It immediately left for the bakery. Its hunger after its own turns went from 76 at 10:40 to 90 at 15:00, despite two transfers. Cat 5 received food from Adult 2 fourteen times in this run. This example was selected after inspection.

**Seed 1, safe vs pulse.** The first movement divergence was Pigeon 24 (id 45) at the bins at 05:00 on day six. In safe, Adult 3 was the strongest cue at the grill, which won by 0.217 to 0.197. In pulse, four cats were there at decision time. The risk cost tipped the choice to the café. This contrast isolates a change in the perceived cost of a destination. The response to risk was designed. Which opportunity a particular agent passes up, where it goes and what that costs across the population were measured.

## Results and failures

* **Place memory** reduced late travel per 100 points of relief from 31.02 to 29.97 edges (96/100 seeds) and mean late hunger from 54.64 to 52.28 (100/100). This is a comparison between policies. Within C, travel did not improve over the two weeks.
* **Risk** cut pigeon co-location with cats from 62.26% to 20.26% of pigeon-ticks during days 6–9. Once the signal ended it rebounded to 61.88% vs 63.28% in safe. Avoidance raised mean pigeon hunger by 2.88 points over the full run. No attacks were simulated.
* **Scarcity** reduced transfers from 728 to 354 and raised hunger from 47.20 to 67.46. Unused input fell from 223 units per run to nearly zero. There was no theft under either policy. This model makes taking unattractive whenever purchase is feasible, and exhausting a source removes both options. Zero theft cannot support a conclusion about morality.
* **Generosity** changed the focal non-vendor's mean transfers from 0 to 93.78 and unique recipients from 0 to 30.52. These are deliberately extreme settings. The low bid cannot beat the stay threshold. Generosity is an input, and these counts do not establish affection.
* **Identity** made a familiar individual beat the last place of transfer in 18,161 of 28,060 directed pair probes. The probe compares two otherwise equal abstract options with the stored place score and an individual cue, then masks the cue on the same brain. Its zero masked wins follow from the scoring rule. It measures the strength of a learned cue, not independent evidence of attachment. In actual trajectories, G had fewer repeat transfers than anonymous (447 vs 475), no clear increase in repeat share, and 6.49 points more hunger. Pigeons bore the largest penalty (+10.27).
* **Information exchange** produced about 196 tips per run, without a clear average hunger benefit. Agents can pass along stale estimates.
* **Transfer** added thirst and a public fountain through configuration. Agents got 66,040 points of thirst relief per run but hunger rose by 6.42. Relief per edge across different numbers of needs is not comparable. A separate test runs a one-agent power network with new topology, vocabulary and no merchants. Relabelling the original scenario preserves all 30,912 decisions in seed 1.

## Investigating the loop

G reinforces successful encounters. It discounts familiarity overnight but ignores fruitless visits. A destination can score more highly than using a resource already at hand. The engine has no scripted route between businesses. Two exploratory arms used the same seeds after inspecting the pilot.

|Policy|Mean hunger ↓|Immediate reversals|Repeat share|
|---|---:|---:|---:|
|Ignore identities|40.71|5,470|61.50%|
|Recognise individuals|47.20|7,600|61.34%|
|Also value staying|65.99|5,231|67.03%|
|Halve an expectation after a miss|40.68|5,655|62.21%|

Staying improved a misleading proxy while hunger got worse. In feedback, a move motivated by a familiar individual creates a prediction. If that individual supplies nothing by the end of the mover's next turn, the estimate halves. Hunger fell in every seed vs G. Against ignoring identities the mean difference was −0.04 with an approximate paired 95% interval of −0.19 to +0.11. The small gain in repeat share (+0.72 percentage points) merits a held-out test. The evidence supports learning from failed predictions. It does not establish that recognition improves survival.

## Reproduce

Run from the repository root with Node 24 and Python 3. No external packages are required for these experiments.

    npm test
    cd experiments/lane
    node run.mjs batch results
    python3 analyse.py
    node run.mjs trace out 1 G
    node run.mjs trace out 1 safe
    node run.mjs trace out 1 pulse
    node replay.mjs out/Bridge-lane.html

Open the generated HTML locally. It contains all decisions of seed 1 for G, anonymous and feedback. The export verifies those runs against the CSV. The narrative and comparisons are fixed to this published experiment. Regenerate the tables and update the text before reusing the template for different runs. Set JOBS to control parallelism (default 4). Trace rows are in execution order. IDs are zero-based, and tick 0 is day one at 05:00. A decision's need is recorded immediately after that actor's turn. Aggregate hunger is sampled after the whole round.

## How the game uses the experiment

[The runner](model.mjs) steps the engine 48 times a day. [The street adapter](../../src/street.js) supplies the town's clock, street connections, actual residents, opening hours, prices and purses. Both load the needs, resources and profiles in [lane.json](lane.json). The town uses the feedback policy. The 1,600 recorded trials are never loaded into the game.

* Human schedules and the existing pursuit planner still control walking. The engine uses the position of each available resident to decide whether to buy, use, give, learn or wait. An absent vendor cannot sell to an autonomous buyer. The player's existing self-service bread stands still work.
* Free-moving actors bid for their next edge every six seconds of play. Travel takes 5.6 seconds and a moving actor is unavailable for exchanges. Hunger advances with game minutes. A time jump updates needs and supplies at the next round without replaying every missed journey.
* Player purchases draw from the same finite batches of somun, sirnica and ćevapi. Eating a compatible dish near a street node introduces the corresponding residue. Other dishes remain outside the finite inventory. The player controls their own actions.
* [Animal meshes](../../src/fauna.js) follow those decisions. The high flock remains scenery. World saves retain stock, ties, travel progress, needs and the shuffled decision order. Resetting the town clears them.
* Run `npm test` and `npm run site` at the repository root, then `python tests/atlas.py` with Playwright and Chromium installed. The browser check includes a real menu purchase, sharing, atlas lookups and reloading during motion.

## Model boundaries

* [Scenario inputs](lane.json) specify 12 adults, 4 children, 6 cats, 24 pigeons and a 14-site graph. The sites are abstract localities. Houses are starting nodes, there are no interiors, and no one teleports home overnight. Access, mobility, compatible materials, portion size, conversion yields, signalling, risk sensitivity and propensity to transfer are parameters. Materials and gain numbers are abstract units, with no nutritional or historical claim.
* [The engine](../../src/neighbourhood.js) never inspects group or item names to select an action. It scores generic use, collection, acquisition, taking, transfer, movement and staying. Agents move one permitted edge, see local and adjacent opportunities, and follow memories beyond that range. Ties reinforce direct benefits. Only co-located agents can transfer or exchange information. A transfer immediately benefits the recipient. There is no consent model. A tip copies a discounted estimate, without language. No conversational LLM is present.
* Finite inputs arrive each dawn. Remaining stock, loose units and carried units expire then. Loss during use can convert one material into another. Unit balances, nonnegative inventories, capacity, bounded needs and money are checked each day. A counter requires an owner on site during a shift. Owners travel to work by a priority bid and remain during the shift. A is random among feasible actions. There is no manufacturing chain, independent work choice, interpersonal moral reasoning, off-hours metabolism, mortality or predation.
* A through G add utility, location memory, perceived danger, individual familiarity, transfers plus ownership costs, then communication. In safe and pulse only the strength of the risk signal changes. Anonymous removes individual attraction while retaining transfers. Low and high vary actor 3's generosity. Scarce scales daily input to 70%. Extra adds a second need and supply. Stay and feedback are separate changes to G. Seed-matched shuffles and exploration noise are independent of prior choices. The iteration order of feasible actions can affect tie breaks.
* A pilot setup error suppressed the measured actor's default generosity. The pilot was discarded. Tests now verify that selecting an actor for measurement cannot affect decisions. The first 1,500 corrected rows reproduced byte-for-byte after adding the last exploratory arm.
* CSV fields use the following units. `lack` is mean first-need deficit (0–100), `lateLack` covers the second week. `early`, `late` and `travel` are graph edges per 100 relief points. Group suffixes 0–3 follow the profile order. `gain` and `unmet` suffixes index needs. `during`, `before` and `after` are co-location percentages. `repeat` counts transfers after a pair's first, `pairs` counts directed giving pairs, `subject` and `reach` describe actor 3. `unused` includes expired units and ending stock. `familiar` counts movements won by a familiar cue. `eligible`, `prefer` and `baseline` describe the two-option probe. Other action counts are totals per run.
