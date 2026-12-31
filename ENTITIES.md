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

Acts today: `broke a custom`, `climbed`, `climbed_back`, `jumped`, `bought`, `took`, `returned`, `delivered`, `bumped`, `fined`, `worked`.

## Recognising a face

A person who sees a theft remembers the face even before an introduction. Seeing someone ride away on your property later counts too. Hearing about it can give you a story, but only seeing the person establishes recognition. Each witness reacts once per incident. Returning property restores part of the owner's trust. The face association survives the short event log and goes into the save.

Wary witnesses look over when you are nearby and in view. They decline loans and hold off on offering work for at least 24 game hours. After that, they need a bond above 0.10 to trust you again. While wary, at most one greeting per day helps rebuild trust. See `tests/recognition.test.mjs` for the rules. With the browser dependencies in [EXPERIMENT.md](EXPERIMENT.md) installed, run `python tests/week.py theft` to replay the encounter through both ways of asking to borrow a bicycle.

## Goals

A goal is data (`{k:'save', need:42000}`, `{k:'see', verb:'jumped'}`), and whether it is met is worked out from the World, never stored. During a leisure slot, a person can act on a memory, ask others for information or take paid work. `src/pursuit.js` scores offers against unmet goals. `src/intentions.js` finds opportunities, checks the route and handles arrival and interruptions. The save keeps attempts, follow-ups and shift dates. Reloading or jumping the clock drops an outing in progress. Waiting wishes still have no action provider. See [the experiment](EXPERIMENT.md).

## What things are, and what is made of them

No rule names a thing. `src/vocabulary.js` says what there is, as data: 70-odd kinds, each with a broader kind it inherits from and what can be done with it. `src/ledger.js` and `src/customs.js` know only what the properties mean. `tests/kinds.test.mjs` fails if either file names anything in the vocabulary, and adds clogs, honey and an electric pump as data alone to check that they get worn, mended, eaten and billed.

| Property | What follows from it |
|---|---|
| `covers`, `slot`, `layer` | Who is dressed, and in what state |
| `wear: {by, life}`, `mend` | Wears out by walking or by days. Mended at home or by a trade, otherwise replaced |
| `who` | Which people tend to have one: age, trade, faith, dress |
| `home`, `pack`, `lend` | A household gets through it, buys more, or knocks next door when the shops are shut |
| `made: {by, of}` | A trade makes it from other things, as far as its stores go |
| `heat`, `keeps` | It cools, and it goes stale |
| `draws`, `share` | It uses current, and is in this share of homes |
| `marks` | What is on the side nobody looks at |

To add something to the world, add a line. A new *property* needs a rule.

**Nothing is made up until someone looks.** Details are worked out from the entity's id and from what is already true of it, so they are the same every time and cost nothing until read. Only change is stored, in `e.sv`. Time you skip is lived through from everyone's plans, up to 40 days.

- **Shops** sell what they have the makings of, order more when low, and turn people away when out. Bread is baked from half past two in the morning, from flour that was delivered, and isn't kept for the next day.
- **Meters.** A reader does the whole town in 21 working days. If someone with money is in, they pay at the door. If not, a slip goes under it.
- **Regulars.** Showing up is what warms a café keeper to someone, and each pair has a limit. A friend gets a cup set out before their hour. Nothing guarantees they come. You can become one.

## Customs

A custom is data too: where it holds, what breaks it (something worn, a part left bare, something being done), how grave it is, and in what way. It never says who reacts how.

`customs.feel(person, actor, custom)` works that out from the person's boldness, kindness, sociability, devotion and age, what they already think of you, how often they've seen it, and the cold. The result is anger, horror, pity, laughter or a shrug. For nakedness in the street the town splits about 35, 29, 22 and 14 per cent across the first four. Children under 14 are taken indoors and say nothing.

- Each witness reacts once, when they can see you. People at prayer don't turn round. They speak afterwards.
- The kindest put a coat round you. It is theirs, and they would like it back.
- Some matters are for the militia. Someone has to see you or tell them.
- What a person felt is kept (`sv.felt`), comes up when you next talk, travels as gossip, and wears on what they think of you. Enough of it and the town has a name for you.
- Saying sorry works once per offence, better with the kind, worse for a habit. The imam can speak for you.
- Clothes you take off stay where you left them.
- The townspeople are held to the same rules. The shoes by the mosque door are one pair for each person inside.

The reactions and their weights are invented. What counts as an offence, and the words for it, need a check by someone from Mostar.

## Figures

| Figure | Used | Where from |
|---|---|---|
| Electricity | 0.92 din a kWh | 1978 household average in SR Croatia, [Ivanović 1988](https://hrcak.srce.hr/file/332966). Bosnia set its own, not found |
| Use | about 1,900 kWh a home a year | Mostar 855 (1966) and 978 (1967), Bosnia 1,180 (1970), [Sarač-Rujanac](https://iis.unsa.ba/wp-content/uploads/Prilozi51ClanciiraspraveDzenitaSaracRujanac.pdf), drawn on by hand to 1978 |
| Fridges, televisions, washing machines | 64, 66, 44% of homes | Raised by hand from 1973 figures: [Đelmo](https://www.muzejhercegovine.com/wp-content/uploads/2025/04/Hercegovina-br18-9.-Azra-DJjelmo-MODERNIZACIJA-I-OBLIKOVANJE-POTROSACKE-KULTURE-U-MOSTARU-RANIH-1970-IH.pdf) for Herzegovina, [YU Historija](https://yuhistorija.com/society_txt01c.html) for Yugoslavia |
| Razvitak, HEPOK, Žitopromet, Đuro Salaj | who supplies what | All four were in Mostar (Đelmo). What each one sells here is invented |
| Elektro-Hercegovina | the power company | Named in the 1960s, later merged (Sarač-Rujanac). The 1978 name is unchecked |
| Paying a meter reader at the door | | Assumed. Ask someone who remembers |
| Every other price, amount and lifetime in `vocabulary.js` | | Invented |

## Limits to know about

- Memories: 24 a person. Log: 600 events, smallest dropped first.
- The save lives in one browser (`localStorage`, key `mostar78`). It isn't shared between devices.
- Moving the clock backwards doesn't erase memories of what is now the future.
- **Prices and wages are placeholders**, not researched 1978 figures. See `PRICE`, `LORE.job` and casual pay in `src/intentions.js`.
- Names, neighbourhoods, workplaces and dialogue need a check by someone from Mostar.
