/* What there is, and what is thought of it. Data only: no rule in here, and no rule elsewhere may name anything in here (tests/kinds.test.mjs checks).
   A thing is what can be done with it and what happens to it: it covers a part of the body, wears out by walking, is made of other things, cools, goes stale,
   gets used up at so much a day, draws current. Add a line and the town starts wearing it, buying it, running out of it, mending it and minding it.

   is       broader kind; properties are inherited              slot,covers  where it is worn and what it hides; layer:'under' if it only counts beneath
   wear     {by:'km'|'days', life}; mend {by: trade or 'home', din, max}     who  who has one: {age,fem,fam,type,job,w}
   home     what a household gets through a day: {adult} or {house}, share of homes, without: appliance that makes it unnecessary
   made     {by: trade, of:{kind:amount}}  heat {from,tau}  keeps  minutes until it is stale    from  who sells it: an institution or a trade
   draws    kWh a day        share  part of homes that have one                 worn,out  what people say when it is worn through or run out
   Prices are invented unless ENTITIES.md says otherwise. */
const KINDS={
 thing:{},
 /* worn */
 garment:{is:'thing',from:'razvitak',maker:'Đuro Salaj cotton, sewn in Mostar',wear:{by:'days',life:420},mend:{by:'home',din:0,max:3},price:180,shape:'heap',size:'cloth',
  marks:['A name tape inside, half picked out.','One button is not like the others.','Taken in at the seam, and let out again.','A burn the size of a pinhead, from a cigarette that wasn’t theirs.','The pocket has been resewn from the inside.','The label says a size nobody in this house is.']},
 footwear:{is:'garment',slot:'feet',covers:['feet'],maker:'Borovo, Vukovar',wear:{by:'km',life:800},mend:null,shape:'pair',size:'foot',worn:['Propao mi đon. Čuvaj se kiše, kažu.','I’ve gone through the sole. Stay out of the rain, they tell me.'],
  marks:['The left heel is worn on the outside. The right one isn’t.','The lace on the left has been broken and knotted.','A folded piece of newspaper under the insole, for the fit.','Lime dust in the welt that no brush gets out.','A name inked under the tongue: {name}.','One eyelet is missing and has been for some time.','Newer laces than shoes.','A size too big. They were on offer.','Handed down from {elder}. The initials inside are not theirs.']},
 leathered:{is:'footwear',mend:{by:'leather',din:90,max:4}},
 patike:{is:'footwear',bs:'Platnene patike',en:'canvas plimsolls',wear:{by:'km',life:450},price:120,who:[{age:[0,14],w:7}]},
 startas:{is:'footwear',bs:'Startas',en:'Startas canvas shoes',wear:{by:'km',life:620},price:190,since:1976.3,who:[{age:[14,27],w:6}]},
 borosana:{is:'footwear',bs:'Borosana',en:'Borosana work shoes',wear:{by:'km',life:1100},price:260,since:1969,who:[{fem:1,age:[18,99],job:['salaj','duhan','ucit','trg','kaf','pek'],w:9}]},
 cipele:{is:'leathered',bs:'Kožne cipele',en:'leather lace-ups',wear:{by:'km',life:850},price:420,who:[{age:[14,27],fem:0,w:4},{age:[27,99],w:8}]},
 radne:{is:'leathered',bs:'Radne cipele',en:'work boots',maker:'issued at the plant',wear:{by:'km',life:1300},price:380,who:[{job:['soko','voz','ink'],age:[18,99],w:14}]},
 sluzbene:{is:'leathered',bs:'Službene cipele',en:'uniform shoes',maker:'issued by the militia',wear:{by:'km',life:1000},price:400,who:[{job:['mil'],w:999}]},
 salonke:{is:'leathered',bs:'Salonke',en:'court shoes',maker:'bought on a day trip to Trieste',wear:{by:'km',life:520},price:480,who:[{type:['lady'],w:8}]},
 opanci:{is:'leathered',bs:'Opanci',en:'leather opanci',maker:'made by hand in the bazaar',wear:{by:'km',life:700},price:180,who:[{type:['shawl'],w:40},{type:['elder'],w:1.5}]},
 sandale:{is:'leathered',bs:'Sandale',en:'leather sandals',wear:{by:'km',life:600},price:220,who:[{age:[0,99],w:2},{fem:1,age:[14,60],w:3}]},
 carape:{is:'garment',slot:'socks',layer:'under',covers:['feet'],bs:'Čarape',en:'socks',maker:'knitted at home, or Ključ, Sarajevo',wear:{by:'km',life:300},mend:{by:'home',din:0,max:4},price:25,who:[{w:1}],marks:['Darned at the heel in a wool that nearly matches.','One is longer than the other now.']},
 gace:{is:'garment',slot:'under',layer:'under',covers:['hips'],bs:'Gaće',en:'underwear',wear:{by:'days',life:260},mend:{by:'home',din:0,max:1},price:40,who:[{w:1}],marks:['Boiled every Monday since they were bought.']},
 pantalone:{is:'garment',slot:'legs',covers:['legs','hips'],bs:'Pantalone',en:'trousers',price:320,who:[{fem:0,age:[14,99],w:6},{fem:1,age:[14,40],w:1.5}],marks:['A bicycle clip has left its line on the right ankle.','The knees are thinner than the rest.','The turn-ups hold a little sawdust.']},
 farmerke:{is:'garment',slot:'legs',covers:['legs','hips'],bs:'Farmerke',en:'jeans from Trieste',maker:'Ponte Rosso market, Trieste',wear:{by:'days',life:700},price:450,who:[{age:[14,30],w:5}],marks:['Worn in the bath once, to make them fit.','The label is on the outside, where people can see it.']},
 kratke:{is:'garment',slot:'legs',covers:['legs','hips'],bs:'Kratke pantalone',en:'short trousers',price:90,who:[{fem:0,age:[0,14],w:8}],marks:['Grass on the seat that has survived every wash.']},
 suknja:{is:'garment',slot:'legs',covers:['legs','hips'],bs:'Suknja',en:'a skirt',price:240,who:[{fem:1,age:[0,99],w:6}],marks:['The hem was let down this spring. You can see where it was.']},
 dimije:{is:'garment',slot:'legs',covers:['legs','hips'],bs:'Dimije',en:'dimije',maker:'sewn at home, nine metres of it',wear:{by:'days',life:900},price:260,who:[{fem:1,fam:['a'],age:[56,99],w:12}],marks:['The cloth was bought for curtains.']},
 kosulja:{is:'garment',slot:'torso',covers:['torso'],bs:'Košulja',en:'a shirt',price:170,who:[{fem:0,age:[14,99],w:6}],marks:['The collar has been turned.','A pen has leaked in the pocket, once.']},
 majica:{is:'garment',slot:'torso',covers:['torso'],bs:'Majica',en:'a cotton top',price:80,who:[{age:[0,30],w:5}],marks:['Velež won the day this was last clean.']},
 bluza:{is:'garment',slot:'torso',covers:['torso'],bs:'Bluza',en:'a blouse',price:190,who:[{fem:1,age:[14,99],w:7}],marks:['The top button is sewn on with black thread.']},
 uniforma:{is:'garment',slot:'torso',covers:['torso'],bs:'Bluza milicije',en:'a uniform tunic',maker:'issued by the militia',price:500,who:[{job:['mil'],w:999}],marks:['The number has been polished more than the buttons.']},
 beretka:{is:'garment',slot:'head',covers:['head'],bs:'Francuska kapa',en:'a beret',wear:{by:'days',life:2600},price:70,who:[{fem:0,age:[50,99],w:5}],marks:['It has taken the shape of one head and would fit no other.']},
 samija:{is:'garment',slot:'head',covers:['head'],bs:'Šamija',en:'a headscarf',wear:{by:'days',life:900},price:60,who:[{fem:1,age:[50,99],w:8}],marks:['One corner is softer than the rest, from being chewed by somebody’s grandchild.']},
 ahmedija:{is:'garment',slot:'head',covers:['head'],bs:'Ahmedija',en:'a fez with a white band',wear:{by:'days',life:3000},price:200,who:[{job:['imam'],w:999}],marks:['The band is rewound every Thursday night.']},
 kaput:{is:'garment',slot:'over',covers:['torso','hips','legs'],bs:'Kaput',en:'a coat',wear:{by:'days',life:2200},price:900,who:[{w:1}],marks:['There is a tram ticket in the lining.']},
 cebe:{is:'garment',slot:'over',covers:['torso','hips','legs'],bs:'Ćebe',en:'a grey blanket',maker:'property of the station',price:150,who:[]},
 /* used up */
 provision:{is:'thing',unit:'g',from:'razvitak',lend:1},
 kafa_sirova:{is:'provision',bs:'Sirova kafa',en:'green coffee',price:.10,pack:10000,keepsake:'sack'},
 kafa:{is:'provision',bs:'Kafa',en:'coffee',price:.14,pack:250,made:{by:'cafe',of:{kafa_sirova:1.19}},home:{adult:6.3},out:['Ostali smo bez kafe. Bez kafe se ne može ni misliti.','We’re out of coffee. You can’t even think without coffee.']},
 secer:{is:'provision',bs:'Šećer',en:'sugar',price:.014,pack:1000,home:{adult:60},out:['Nemamo ni kocke šećera u kući.','There isn’t a lump of sugar in the house.']},
 brasno:{is:'provision',bs:'Brašno',en:'flour',price:.007,pack:5000,bulk:50000,from:'zito',home:{adult:110},out:['Nestalo nam brašna.','We’re out of flour.']},
 ulje:{is:'provision',bs:'Ulje',en:'cooking oil',unit:'ml',price:.022,pack:1000,home:{adult:28}},
 so:{is:'provision',bs:'So',en:'salt',price:.004,pack:1000,home:{adult:9}},
 sir:{is:'provision',bs:'Sir',en:'cheese',price:.05,pack:500,bulk:10000,from:'hepok',home:{adult:18}},
 orasi:{is:'provision',bs:'Orasi',en:'walnuts',price:.11,pack:2000,from:'privreda'},
 meso:{is:'provision',bs:'Mljeveno meso',en:'minced beef',price:.075,pack:5000,from:'hepok',keeps:2880,lend:0},
 luk:{is:'provision',bs:'Luk',en:'onions',price:.008,pack:5000,from:'privreda'},
 smokve:{is:'provision',bs:'Smokve',en:'figs',price:.02,pack:4000,from:'privreda',keeps:2880,lend:0},
 cumur:{is:'provision',bs:'Ćumur',en:'charcoal',price:.006,pack:20000,from:'privreda',lend:0},
 drva:{is:'provision',bs:'Drva',en:'firewood',unit:'kg',price:1.1,pack:200,from:'privreda',lend:0,home:{house:4.5,without:'sporet'},out:['Drva su nam pri kraju, a zima tek dolazi.','We’re nearly through the firewood, and winter’s still to come.']},
 sapun:{is:'provision',bs:'Sapun',en:'soap',unit:'pieces',price:9,pack:2,home:{adult:.03},lend:0},
 cigarete:{is:'provision',bs:'Cigarete',en:'cigarettes',unit:'pieces',price:.45,pack:20,from:'duhan',lend:0,home:{house:17,share:.55},out:['Je l’ imaš cigaru? Nestalo mi.','Have you got a cigarette? I’m out.']},
 somun:{is:'provision',bs:'Somun',en:'flatbread',unit:'pieces',price:5,pack:1,from:'pekara',keeps:1200,lend:0,heat:{from:96,tau:26},made:{by:'pekara',of:{brasno:85,so:1.5}},home:{adult:.8},out:['Nije bilo hljeba kad smo došli.','There was no bread left when we got there.']},
 sirnica:{is:'provision',bs:'Sirnica',en:'cheese pie',unit:'pieces',price:15,keeps:900,lend:0,heat:{from:92,tau:40},made:{by:'pekara',of:{brasno:90,sir:60,ulje:10}}},
 baklava:{is:'provision',bs:'Baklava',en:'walnut pastry',unit:'pieces',price:10,keeps:7200,lend:0,made:{by:'cafe',of:{brasno:28,secer:36,orasi:17,ulje:9}}},
 /* draws current */
 appliance:{is:'thing',supply:'struja'},
 frizider:{is:'appliance',en:'fridge',share:.64,draws:1.05},tv:{is:'appliance',en:'television',share:.66,draws:.42},sporet:{is:'appliance',en:'electric cooker',share:.60,draws:1.0,each:.42},
 bojler:{is:'appliance',en:'water heater',share:.42,draws:1.15,each:.55,blame:['To je onaj bojler.','It’s that water heater.']},masina:{is:'appliance',en:'washing machine',share:.44,kids:.12,draws:.30},
 usisivac:{is:'appliance',en:'vacuum cleaner',share:.35,draws:.05},pegla:{is:'appliance',en:'iron',share:.93,draws:.10},radio:{is:'appliance',en:'radio',share:.92,draws:.06},grijalica:{is:'appliance',en:'electric heater',share:.36,draws:0,cold:7},
 /* found about the place: who made it, and what is on the side nobody looks at. # is a number, {y} a year */
 fildzan:{is:'thing',maker:['Porcelain, Jugokeramika, Zaprešić','Porcelain, Titov Veles'],marks:['A thumbprint in the glaze under the foot, from whoever dipped it.','A hair crack that has been there since the kiln.','The seconds mark, half rubbed off.']},
 copperware:{is:'thing',craft:'copper',marks:['The tinning inside was done in one go and shows where he turned it.','Two hammer strokes closer together than the rest. Somebody spoke to him.','A tiny punch mark by the handle: his, not his father’s.']},
 dzezva:{is:'copperware'},ibrik:{is:'copperware'},tepsija:{is:'copperware'},
 bicikl:{is:'thing',vehicle:1,maker:['Rog, Ljubljana','Partizan, Subotica'],marks:['Frame number # under the crank, under the dirt.','A coin wedged beneath the saddle clip to stop it squeaking.','The back tyre is newer than the front. It always is.']},
 auto:{is:'thing',vehicle:1,maker:['Zastava, Kragujevac'],marks:['Under the driver’s seat: a comb, a hotel pencil, forty-one dinars nobody knows about.','The spare has never been out of the boot.','Someone has written a mileage on the door post and the word “ulje”.']},
 cilim:{is:'thing',maker:['By hand, Stolac','By hand, Sarajevo','By hand, Gacko'],marks:['On the back you can see where she ran out of one red and started another.','One row goes the wrong way. It was left in on purpose, or that is what is said.']},
 sto:{is:'thing',maker:['A joiner’s shop across the river'],marks:['Underneath in pencil: “kafana, 6 kom.”','A folded beer mat under one foot.','A ring from every glass since {y}.']},
 klupa:{is:'thing',maker:['The town workshop'],marks:['The boards were painted on the side you can see.','Two sets of initials, one crossed out.']},
 lampa:{is:'thing',maker:['Cast in Ilijaš'],marks:['The hatch at the bottom is held by a screw that doesn’t belong to it.','A swallow’s nest was scraped off the bracket in the spring.']},
 anything:{is:'thing',maker:['Here in the bazaar','In a factory nobody here has seen'],marks:['The side against the wall is a different colour.','A price in pencil, older than the money.']}};
// the order people dress in. A slot already covered (a dress over the legs) is skipped; p is the chance of bothering
const SLOTS=[['under',1],['socks',.8],['legs',1],['torso',1],['feet',1],['head',.6]];
/* what is put in front of you: price, how filling, and what it uses up */
const dishes={
 somun:{bs:'Somun',en:'Flatbread',price:5,food:.22,uses:{somun:1}},
 sirnica:{bs:'Sirnica',en:'Cheese pie',price:15,food:.44,uses:{sirnica:1}},
 voce:{bs:'Smokve',en:'Figs in a paper cone',price:8,food:.22,uses:{smokve:220}},
 kafa:{bs:'Kafa',en:'Bosnian coffee',price:6,food:.12,cup:true,lingers:1,uses:{kafa:7,secer:8}},
 baklava:{bs:'Baklava',en:'Walnut pastry',price:10,food:.20,uses:{baklava:1}},
 cevap:{bs:'Ćevapi u somunu',en:'Grilled beef in flatbread with onion',price:28,food:.60,uses:{meso:130,somun:1,luk:30,cumur:60}}};
/* trades: what a kind of shop offers, how many it expects to sell (a seat turns over so many times), what it can do, and its hours if they are its own */
const TRADES={
 cafe:{en:'Café',serves:{kafa:{seat:11},baklava:{seat:1.2}},haunt:1,draws:7.5},
 pekara:{en:'Bakery',serves:{somun:{day:90},sirnica:{day:70}},draws:3.5,hours:[150,690],before:'aksam',every:40,job:'pek'},
 fruit:{en:'Fruit stall',serves:{voce:{day:30}},draws:1.6},
 grill:{en:'Grill',serves:{cevap:{day:60}},draws:.3},
 leather:{en:'Leather goods',draws:.8},copper:{en:'Coppersmith',draws:.8},post:{en:'Postcards',draws:.8},rug:{en:'Rug shop',draws:.8}};
const HOUSES_OF={struja:'Elektro-Hercegovina',razvitak:'Razvitak, department store and wholesaler',privreda:'Employers and shops across town',zito:'Žitopromet, flour',hepok:'HEPOK, meat and dairy',duhan:'Tobacco factory'};
/* supplies that come down a wire or a pipe and are read off a meter */
const SUPPLIES={struja:{bs:'Struja',en:'electricity',unit:'kWh',price:.92}}; // the 1978 household average in neighbouring Croatia
/* ── Customs. What is right where, how much it matters, and in what way ──
   at      kinds of place it holds in; not: places it doesn't       wearing/bare/under   a worn kind, a part left bare, a part with only underthings over it
   doing   something being done        when  a condition of the day        over   smaller matters this one swallows
   g       how grave. The rest say what sort of thing it is, and who will feel it how is left to each person:
   sacred  offends the devout     decency  offends the proper     exposed  makes the kind sorry for you     forgive  a stranger may not have known     funny  makes some laugh
   shield  children are taken out of sight of it        law  the militia's business, with its fine */
const CUSTOMS={
 naked:{at:['street','bridge','porch','mosque','shore'],bare:'hips',over:['undressed','shirtless','barefoot','socks','mosqueskin'],g:1,sacred:.5,decency:1,exposed:1,funny:.85,shield:1,law:300,
  en:'walking about with nothing on',told:['bez igdje ičega na sebi','without a stitch on'],
  say:{anger:[['Sram te bilo! Ovdje žive ljudi!','Shame on you! People live here!'],['Obuci se! Djeca gledaju!','Put something on! There are children!']],horror:[['Kuku meni! Bože sačuvaj!','Oh Lord! God preserve us!'],['Ne gledaj, ne gledaj tamo!','Don’t look, don’t look over there!']],
   pity:[['Šta ti je, dušo? Ko ti je ovo uradio?','What’s happened to you, love? Who did this to you?'],['Dođi ovamo. Ogrni se, pobogu.','Come here. Wrap yourself up, for God’s sake.']],mirth:[['Ljudi, neko je izgubio opkladu!','Everybody, someone’s lost a bet!'],['Je li to nova moda iz Trsta?','Is that the new fashion from Trieste?']]},
  later:{anger:['S tobom nemam o čemu pričati. Vidio je to cijeli komšiluk.','I’ve nothing to say to you. The whole neighbourhood saw it.'],horror:['Bože, to si ti. Ne mogu te ni pogledati.','God, it’s you. I can’t even look at you.'],pity:['Jesi li bolje? Mislim na tebe od onog dana.','Are you better? I’ve been thinking of you since that day.'],mirth:['O, danas u robi! Ne prepoznah te.','Oh, dressed today! I didn’t recognise you.']}},
 undressed:{at:['street','bridge','porch','mosque'],under:'hips',over:['shirtless','barefoot','socks','mosqueskin'],g:.62,sacred:.4,decency:.9,exposed:.7,funny:1,
  en:'going out in underwear',told:['u samim gaćama','in nothing but underwear'],
  say:{anger:[['Gaće se nose ispod nečega!','Those go underneath something!']],horror:[['Bože, u gaćama nasred ulice.','God, in underwear in the middle of the street.']],pity:[['Jesu li te pokrali? Čekaj, imam nešto da obučeš.','Were you robbed? Wait, I’ve something you can put on.']],mirth:[['Plaža ti je na onu stranu!','The beach is that way!']]},
  later:{anger:['Vidim, danas nosiš i pantalone. Bilo je vrijeme.','I see you’re wearing trousers today. About time.'],horror:['Radije ne bih o onome.','I’d rather not talk about that.'],pity:['Jesu li ti našli stvari?','Did they find your things?'],mirth:['Kako je bilo na plaži?','How was the beach?']}},
 shod:{at:['mosque'],wearing:'footwear',g:.74,sacred:1,decency:.25,forgive:1.05,funny:.10,sorry:'imam',
  en:'walking on the mosque carpet in shoes',told:['u cipelama po džamijskom ćilimu','over the mosque carpet in shoes'],
  say:{anger:[['Cipele! Na ćilimu! Izlazi!','Shoes! On the carpet! Out!'],['Ljudi ovdje spuštaju čelo na pod!','People put their foreheads to this floor!']],horror:[['Estagfirullah. Gdje se ovdje klanja…','Astaghfirullah. Where people pray…']],pity:[['Cipele, molim te. Ostavljaju se kraj vrata.','Shoes, please. We leave them by the door.'],['Ne mari, nije se znalo. Izuj se pa slobodno uđi.','You didn’t know. Take them off and you’re welcome.']],mirth:[['U cipelama u džamiju. Majka te nije učila.','Into a mosque with shoes on. Your mother never taught you.']]},
  later:{anger:['Onaj ćilim pamti, a pamtim i ja.','That carpet remembers, and so do I.'],horror:['Na tom mjestu se klanja. Ne mogu to zaboraviti.','People pray on that spot. I can’t forget it.'],pity:['Znaš sad za cipele. Dođi opet.','You know about the shoes now. Come again.'],mirth:['Pazi da se izuješ i pred krevet.','Mind you take them off for bed, too.']}},
 mosqueskin:{at:['mosque'],bare:'torso',g:.55,sacred:.9,decency:.5,forgive:.6,funny:.2,sorry:'imam',en:'standing in the mosque half dressed',told:['bez košulje u džamiji','in the mosque with no shirt on'],
  say:{anger:[['Ovo nije plaža.','This is not a beach.']],pity:[['Obuci košulju, pa uđi.','Put a shirt on, then come in.']]}},
 ridden:{at:['mosque'],doing:'riding',g:.95,sacred:1,decency:.6,funny:.5,sorry:'imam',en:'riding into the mosque',told:['na točkovima u džamiju','into the mosque on wheels'],say:{anger:[['Jesi li pri sebi?!','Are you out of your mind?!']]}},
 ran:{at:['mosque'],doing:'running',g:.34,sacred:.8,decency:.4,forgive:.5,funny:.3,en:'running in the mosque',told:['trčeći po džamiji','running about the mosque'],say:{anger:[['Polako! Ovo je džamija.','Slowly! This is a mosque.']],pity:[['Polako, ne bježi ti niko.','Slowly. Nobody’s chasing you.']]}},
 fastbreaker:{at:['street','bridge'],doing:'eating',when:'fasting',g:.30,sacred:1,forgive:.8,funny:.1,en:'eating in the street in the fast',told:['s hranom u ruci usred posta','eating in the street in the middle of the fast'],
  say:{anger:[['Barem se skloni. Ljudi poste.','At least step out of sight. People are fasting.']],pity:[['Neka, neka. Prijatno ti bilo.','It’s all right. Enjoy it.']]}},
 shirtless:{at:['street'],bare:'torso',g:.20,decency:.7,sacred:.2,funny:.5,exposed:.2,en:'going shirtless in the bazaar',told:['bez košulje kroz čaršiju','through the bazaar with no shirt'],say:{anger:[['Košulju! Ovo je čaršija.','A shirt! This is the bazaar.']],mirth:[['Vruće, a?','Hot, is it?']]}},
 socks:{at:['street','bridge'],under:'feet',g:.18,funny:1,exposed:.5,decency:.1,en:'going about in socks',told:['u čarapama po kaldrmi','in socks on the cobbles'],say:{mirth:[['Ode neko u tuđim cipelama!','Somebody’s walked off in your shoes!']],pity:[['Pokvasićeš noge.','You’ll get your feet wet.']]}},
 barefoot:{at:['street','bridge'],bare:'feet',g:.20,exposed:1.1,funny:.3,decency:.2,en:'going barefoot',told:['bez cipela po kaldrmi','barefoot on the cobbles'],say:{pity:[['Bez cipela po kamenu? Prehladićeš se.','No shoes, on this stone? You’ll catch a chill.']],mirth:[['Bez cipela, kao u ratu.','No shoes, like in the war.']]}}};
// what is said when a custom has no words of its own
const FEELINGS={anger:[['Šta to radiš?','What do you think you’re doing?']],horror:[['Bože sačuvaj.','God preserve us.']],pity:[['Je li ti dobro?','Are you all right?']],mirth:[['Vidi ti njega!','Would you look at that!']]};
