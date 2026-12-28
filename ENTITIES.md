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

## An act

    WORLD.act('jumped', { who, to, at, see: 95, loud: 45, big: .92, data: { form, side, style } })

- `see` and `loud` are metres. `WORLD.sense` can refuse a witness: a house in the way, a mosque wall, darkness.
- `big` (0 to 1) is how much it matters. It sets how long people remember: small things fade in hours, a jump lasts for weeks.
- Two people who stop to chat pass on the strongest thing one knows and the other doesn't. It arrives weaker and marked `told`.

Acts today: `climbed`, `climbed_back`, `jumped`, `bought`. Lines for `drove_at` and `swam` are written but nothing triggers them yet.

## Goals

A goal is data (`{k:'save', need:42000}`, `{k:'see', verb:'jumped'}`), and whether it is met is worked out from the World, never stored. People have goals and talk about them, but do **not** act on them yet. Next step: a planner that turns the strongest goal into an errand (`sendTo`), a few people per second.

## Limits to know about

- Memories: 24 a person. Log: 600 events, smallest dropped first.
- The save lives in one browser (`localStorage`, key `mostar78`). It isn't shared between devices.
- Moving the clock backwards doesn't erase memories of what is now the future.
- **Prices and wages are placeholders**, not researched 1978 figures. They are all in `PRICE` and `LORE.job`.
- Names, neighbourhoods, workplaces and dialogue need a check by someone from Mostar.
