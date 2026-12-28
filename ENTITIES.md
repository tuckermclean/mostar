# Entities, acts and memory

How the town keeps track of who exists, what happened and who knows about it. The code is `src/world.js` (rules, no graphics) and `src/life.js` (joins it to the bodies on screen). Run `npm test` to check the rules.

## Choices made now, so later features fit

1. **The World is plain data.** `world.js` never touches three.js, sound or the page. It can be tested in Node, saved as text, or moved to a worker or a server later.
2. **Bodies point at people, not the reverse.** A drawn figure has an `id`. The person exists whether or not anyone is drawing them, so shop owners can live "offstage".
3. **Ids are stable and generated from the seed.** `towns/lad/2` is the same Mate on every visit, so only differences are saved. Ids count per role and type, so adding a new kind of person doesn't rename the others. Changing the order in which people of one kind are created does.
4. **Everything that happens goes through `act()`.** It finds the witnesses, gives each a memory and logs the event. A feature that changes the world without an act is invisible to the town, and that's a bug.
5. **Knowledge has a source.** Every memory says whether it was `saw`, `heard` or `told`, and by whom. People only talk about what they hold.

## What an entity looks like

| Kind | Has now | Meant to grow |
| --- | --- | --- |
| person | name, age, job, home, purse, temperament (bold, chatty, curious, kind, devout), story, goals, bonds, memories | family, daily plan, needs, opinions |
| thing | type, size, price, owner, shop, place | wear, maker, history of owners, haggling |
| shop | type, owner, place | opening hours, stock, takings |
| you | purse, memories, feats, what you hold | reputation, home, debts |

## The rule

**Nobody and nothing exists without a reason.** A person has an address, a household, a trade, belongings and a plan for the day. A thing has an owner and a reason to be where it is (`why`). `npm test` checks the people; the page is generated so the rest holds too.

- `src/town.js`: numbers the houses, fills them with households (`makeHousehold`), finds a way from every door to the street, and writes each person's day (`planFor`): shifts, school, shop hours, prayers, errands, cafés, visits. People are only ever at a place, walking between two places, or indoors. Setting the clock puts everyone where their plan has them (`placeAll`).
- `src/law.js`: ownership and its consequences. `take` changes who holds a thing, not whose it is. Witnesses react as themselves: the owner chases, a neighbour shouts or runs to tell them, the militia fine you, the rest remember. Also your room, rent, food, parcels and the bicycles.

## An act

    WORLD.act('jumped', { who, to, at, see: 95, loud: 45, big: .92, data: { form, side, style } })

- `see` and `loud` are metres. `WORLD.sense` can refuse a witness: a house in the way, a mosque wall, darkness.
- `big` (0 to 1) is how much it matters. It sets how long people remember: small things fade in hours, a jump lasts for weeks.
- Two people who stop to chat pass on the strongest thing one knows and the other doesn't. It arrives weaker and marked `told`.

Acts today: `climbed`, `climbed_back`, `jumped`, `bought`, `took`, `returned`, `delivered`, `bumped`, `fined`, `worked`.

## Recognising a face

A person who sees a theft remembers the face even before an introduction. Seeing someone ride away on your property later counts too. Hearing about it can give you a story, but only seeing the person establishes recognition. Each witness reacts once per incident. Returning property restores part of the owner's trust. The face association survives the short event log and goes into the save.

Wary witnesses look over when you are nearby and in view. They decline loans and hold off on offering work for at least 24 game hours. After that, they need a bond above 0.10 to trust you again. While wary, at most one greeting per day helps rebuild trust. See `tests/recognition.test.mjs` for the rules. With the browser dependencies in [EXPERIMENT.md](EXPERIMENT.md) installed, run `python tests/week.py theft` to replay the encounter through both ways of asking to borrow a bicycle.

## Goals

A goal is data (`{k:'save', need:42000}`, `{k:'see', verb:'jumped'}`), and whether it is met is worked out from the World, never stored. During a leisure slot, a person can act on a memory, ask others for information or take paid work. `src/pursuit.js` scores offers against unmet goals. `src/intentions.js` finds opportunities, checks the route and handles arrival and interruptions. The save keeps attempts, follow-ups and shift dates. Reloading or jumping the clock drops an outing in progress. Waiting wishes still have no action provider. See [the experiment](EXPERIMENT.md).

## Limits to know about

- Memories: 24 a person. Log: 600 events, smallest dropped first.
- The save lives in one browser (`localStorage`, key `mostar78`). It isn't shared between devices.
- Moving the clock backwards doesn't erase memories of what is now the future.
- **Prices and wages are placeholders**, not researched 1978 figures. See `PRICE`, `LORE.job` and casual pay in `src/intentions.js`.
- Names, neighbourhoods, workplaces and dialogue need a check by someone from Mostar.
