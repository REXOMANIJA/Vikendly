-- 0034: the guide, second pass (owner asked for richer texts and better photos, 7 Dec 2026).
-- Longer texts (history, origin, what you see) and newly chosen photos, for every destination of the guide.
-- Texts written by Claude from Wikipedia and NP Tara sources, in our own words – owner checks them.
-- Photos: Wikimedia Commons and Flickr, free licences, chosen by the owner, author + licence shown on each photo (PHOTO_CREDITS.md).
-- Safe to run twice. A text or photo changed in admin → Mesta is never overwritten: only the 0033
-- drafts are replaced.

-- Longer place texts (up to 6000 characters)
alter table public.places drop constraint if exists places_text_check;
alter table public.places add constraint places_text_check check (
  char_length(name_sr) between 2 and 80 and char_length(name_en) <= 80
  and char_length(description_sr) <= 6000 and char_length(description_en) <= 6000
  and char_length(link_url) <= 500 and char_length(image_credit) <= 200
);

-- Veliki Stolac is on the Bosnian side of the Drina (no road from Tara): hidden until checked
update public.places set is_published = false where slug = 'veliki-stolac' and description_sr = 'Najviši vrh Tare (1.673 m), za ljubitelje dužih uspona.';

-- Texts
update public.places set description_sr = 'Banjska stena je najpoznatiji vidikovac na Tari i jedan od najlepših u Srbiji. Nalazi se na oko 1.065 metara nadmorske visine, na samoj ivici kanjona Drine, oko šest kilometara od Mitrovca. Sa stene se pruža pogled duboko nadole na Perućačko jezero, zelene vijuge kanjona i planine na bosanskoj strani reke.

Ime je dobila po Banjskom vrelu, hladnom kraškom izvoru koji je nekada izbijao u njenom podnožju. Vrelo je potopljeno 1966. godine, kada je izgradnjom brane kod Perućca nastalo jezero.

Ispod vidikovca spušta se Banjsko točilo, strmi žleb dug oko 1.300 metara. U 19. veku njime su se stabla spuštala sa planine do Drine; u Perućcu su se vezivala u splavove i Drinom i Savom plovila sve do Beograda. Danas je vidikovac uređen, sa ogradom i durbinom, a do njega vodi kratka šumska staza od parkinga.', description_en = 'Banjska Stena is the best-known viewpoint on Tara and one of the finest in Serbia. It stands at about 1,065 metres on the very edge of the Drina canyon, some six kilometres from Mitrovac. From the rock you look far down onto Lake Perućac, the green bends of the canyon and the mountains on the Bosnian side of the river.

It takes its name from Banjsko Vrelo, a cold karst spring that once rose at its foot. The spring was flooded in 1966, when the dam at Perućac created the lake.

Below the viewpoint runs Banjsko Točilo, a steep chute about 1,300 metres long. In the 19th century logs were slid down it from the mountain to the Drina; at Perućac they were tied into rafts and floated down the Drina and the Sava all the way to Belgrade. Today the viewpoint has a railing and a telescope, and a short forest path leads to it from the car park.', updated_at = now()
  where slug = 'banjska-stena' and description_sr = 'Najpoznatiji vidikovac na Tari: sa stene iznad kanjona puca pogled na Drinu i Perućačko jezero, duboko ispod. Do njega vodi kratka šetnja kroz šumu od parkinga.';
update public.places set description_sr = 'Kozja stena je vidikovac na severozapadnom obodu Tare, nad kanjonom Drine, nedaleko od Banjske stene. Sa nje se vidi dolina Drine i Perućačko jezero, a u daljini planine Republike Srpske.

Mirnija je i manje posećena od Banjske stene, pa je pogodna za one koji žele isti prizor kanjona bez gužve.', description_en = 'Kozja Stena is a viewpoint on the north-western rim of Tara, above the Drina canyon and not far from Banjska Stena. It looks over the Drina valley and Lake Perućac, with the mountains of Republika Srpska in the distance.

It is quieter and less visited than Banjska Stena, a good choice for the same canyon view without the crowds.', updated_at = now()
  where slug = 'kozja-stena' and description_sr = 'Vidikovac nad kanjonom Drine, manje poznat i mirniji od Banjske stene.';
update public.places set description_sr = 'Sokolarica je vidikovac iznad kanjona reke Rače, u blizini Kaluđerskih bara. Kanjon Rače je jedno od najdivljijih mesta na Tari: reka je usekla duboku dolinu između krečnjačkih stena, obraslih borom i smrčom, a jutarnja magla se ovde često zadržava među liticama.

Rača teče ka istoimenom manastiru i Drini, a obeležena planinarska staza od Kaluđerskih bara do manastira Rača prolazi ovim krajem.', description_en = 'Sokolarica is a viewpoint above the canyon of the river Rača, close to Kaluđerske Bare. The Rača canyon is one of the wildest corners of Tara: the river has cut a deep valley between limestone cliffs covered in pine and spruce, and morning mist often lingers among the rocks.

The Rača flows on towards the monastery of the same name and the Drina, and the marked trail from Kaluđerske Bare to Rača Monastery passes through this area.', updated_at = now()
  where slug = 'vidikovac-sokolarica' and description_sr = 'Stena sa pogledom na šume Tare, nedaleko od Kaluđerskih bara.';
update public.places set description_sr = 'Crnjeskovo je vidikovac na ivici kanjona reke Rače, nedaleko od Kaluđerskih bara, najpoznatijeg turističkog centra Tare. Sa njega se pogled spušta niz strme stene kanjona, a preko šumovitih grebena vidi se dolina Drine i Bajina Bašta.

Do vidikovca se stiže lako, kratkom šetnjom, pa je to jedno od omiljenih mesta za posmatranje zalaska sunca. U jesen, kada bukove šume promene boju, ovaj deo Tare je posebno upečatljiv.', description_en = 'Crnjeskovo is a viewpoint on the rim of the Rača canyon, not far from Kaluđerske Bare, the best-known resort on Tara. From here the view drops down the canyon''s steep cliffs, and beyond the forested ridges you can see the Drina valley and Bajina Bašta.

It is easy to reach with a short walk, which makes it a favourite place to watch the sunset. In autumn, when the beech forests change colour, this part of Tara is especially striking.', updated_at = now()
  where slug = 'vidikovac-crnjeskovo' and description_sr = 'Lak vidikovac blizu Kaluđerskih bara, sa pogledom ka Bajinoj Bašti i dolini Drine. Lep za zalazak sunca.';
update public.places set description_sr = 'Osluša je vidikovac na severnom obodu Tare, iznad Bajine Bašte. Sa njega se pruža širok pogled na dolinu Drine: grad, polja i reku koja vijuga ka severu, a s druge strane planine u Bosni i Hercegovini.

Vidikovac je uređen, sa klupama, stolovima i drvenim vidikovcem-senicom, a oko njega je istoimeno izletište i vikend naselje. Zbog visine i položaja često se nalazi iznad oblaka, kada se dolina Drine zabeli od magle, što je prizor zbog kog mnogi dolaze rano ujutru.', description_en = 'Osluša is a viewpoint on the northern rim of Tara, above Bajina Bašta. It offers a wide view of the Drina valley: the town, the fields and the river winding north, with the mountains of Bosnia and Herzegovina on the other side.

The viewpoint has benches, tables and a wooden gazebo, and around it lies a picnic area and holiday settlement of the same name. Thanks to its height it is often above the clouds when fog fills the Drina valley below, a sight many people come for early in the morning.', updated_at = now()
  where slug = 'vidikovac-oslusa' and description_sr = 'Vidikovac na kraju šumske staze, sa pogledom na Drinu i planine Bosne.';
update public.places set description_sr = 'Bilješka stena je vidikovac na zapadnom delu Tare, nad Perućačkim jezerom. Odavde se vidi jedan od najlepših delova kanjona Drine, gde se tirkizna voda jezera provlači između strmih, šumovitih obala, a na drugoj strani se dižu planine Republike Srpske.

Manje je poznata od Banjske stene, ali je pogled jednako snažan. Na vidikovcu je drvena brvnara za odmor i zaklon od vetra.', description_en = 'Bilješka Stena is a viewpoint on the western part of Tara, above Lake Perućac. It looks over one of the most beautiful stretches of the Drina canyon, where the turquoise water of the lake winds between steep wooded banks, with the mountains of Republika Srpska rising on the other side.

It is less famous than Banjska Stena, but the view is just as powerful. There is a wooden hut at the viewpoint for a rest and shelter from the wind.', updated_at = now()
  where slug = 'biljeska-stena' and description_sr = 'Vidikovac na zapadnom delu Tare, iznad Perućačkog jezera.';
update public.places set description_sr = 'Zaovinsko jezero leži na južnim padinama Tare, kod sela Zaovine, na oko 880 metara nadmorske visine. Veštačko je: nastalo je između 1975. i 1983. godine, kada je reka Beli Rzav pregrađena branom kod vrha Kik. Duboko je i do 110 metara, a poznato je po tirkiznoj boji i čistoj vodi, koja se posle prečišćavanja koristi i za piće.

Jezero je deo reverzibilne hidroelektrane „Bajina Bašta“. Kada je potrebno više struje, voda iz njega cevovodom kroz planinu pada stotinak metara niže, do turbina na Drini; kada struje ima viška, voda se pumpa nazad gore. Zato nivo jezera primetno oscilira, pa se ponekad vide svetle, ogoljene obale.

Okolina jezera je od 2008. godine zaštićena kao Predeo izuzetnih odlika Zaovine, a od 2015. pripada Nacionalnom parku Tara. Ovde je zabeleženo oko 600 biljnih vrsta, polovina čitave flore Tare. Upravo u ovom kraju je botaničar Josif Pančić 1875. godine otkrio Pančićevu omoriku, četinar koji u prirodi raste samo u području srednjeg toka Drine.', description_en = 'Lake Zaovine lies on the southern slopes of Tara, by the village of Zaovine, at about 880 metres above sea level. It is man-made: it was created between 1975 and 1983, when the river Beli Rzav was dammed near Kik peak. It is up to 110 metres deep and known for its turquoise colour and clean water, which after treatment is also used for drinking.

The lake is part of the Bajina Bašta pumped-storage power plant. When more electricity is needed, its water drops through a pipeline inside the mountain to the turbines on the Drina; when there is a surplus, water is pumped back up. That is why the level of the lake varies noticeably, sometimes revealing pale, bare shores.

Since 2008 the area around the lake has been protected as the Zaovine Landscape of Outstanding Features, and since 2015 it has been part of Tara National Park. Some 600 plant species have been recorded here, half of all the flora of Tara. It was in this area, in 1875, that the botanist Josif Pančić discovered the Serbian spruce, a conifer that grows in the wild only along the middle course of the Drina.', updated_at = now()
  where slug = 'zaovinsko-jezero' and description_sr = 'Veštačko jezero tirkizne boje među šumama Tare. Leti se ovde kupa, a obala je dobra za šetnju i piknik.';
update public.places set description_sr = 'Perućačko jezero je veštačko jezero na Drini, u kanjonu koji reka useca između Tare i planina na bosanskoj strani. Nastalo je 1966. godine, kada je kod Perućca završena brana hidroelektrane „Bajina Bašta“, visoka 90 metara. Elektranu je te godine pustio u rad Josip Broz Tito, a ona je i danas najveći hidroenergetski objekat na Drini.

Jezero se proteže pedesetak kilometara uzvodno, sve do Višegrada. Duboko je u proseku oko 60 metara, a obale su mu u kanjonskom delu strme i stenovite, pa voda već nekoliko metara od obale postaje duboka. Sredinom jezera ide granica između Srbije i Bosne i Hercegovine.

Leti je jezero mesto za kupanje, vožnju čamcem i ribolov, a kroz kanjon se organizuju vožnje brodićem do najlepših delova Drine. U julu se u ovom kraju održava Drinska regata, jedna od najvećih turističkih manifestacija na rekama Srbije. Najlepši pogled na jezero pruža se odozgo, sa vidikovaca Banjska stena i Bilješka stena.', description_en = 'Lake Perućac is a reservoir on the Drina, in the canyon the river cuts between Tara and the mountains on the Bosnian side. It was created in 1966, when the 90-metre dam of the Bajina Bašta hydroelectric plant was completed at Perućac. The plant was opened that year by Josip Broz Tito and is still the largest hydropower facility on the Drina.

The lake stretches some fifty kilometres upstream, as far as Višegrad. Its average depth is about 60 metres, and in the canyon its banks are steep and rocky, so the water becomes deep just a few metres from the shore. The border between Serbia and Bosnia and Herzegovina runs down the middle of the lake.

In summer the lake is a place for swimming, boating and fishing, and boat trips run through the canyon to the finest stretches of the Drina. Every July the area hosts the Drina Regatta, one of the largest river festivals in Serbia. The best view of the lake is from above, from the Banjska Stena and Bilješka Stena viewpoints.', updated_at = now()
  where slug = 'perucacko-jezero' and description_sr = 'Jezero na Drini ispod Tare: kupanje, vožnja čamcem kroz kanjon i letnje regate.';
update public.places set description_sr = 'Vrelo je reka u Perućcu, na desnoj obali Drine, poznata kao jedna od najkraćih reka u Evropi. Duga je tačno 365 metara, onoliko koliko godina ima dana, pa je u narodu zovu i reka Godina. Izvire kao snažno kraško vrelo u podnožju Tare: voda je kišnica i sneg koji su se procedili kroz krečnjak planinskog platoa, pa je reka bistra i hladna, oko 10 °C i usred leta.

Iako tako kratka, Vrelo ima sve što imaju i velike reke: moćan izvor, pritoku, mostove, ribnjak i vodenicu. Završava se vodopadom visokim oko deset metara, kojim se uz huk uliva u Drinu, a oko vodopada se diže oblak sitnih kapi, pa je ovde sveže i za najvećih vrućina.

Za reku se vezuju i lepa verovanja: pošto Godina nikada ne menja dužinu, kaže se da mladi treba da dođu na njene obale pre venčanja, kako bi i njihova ljubav ostala nepromenjena. Uz reku je istoimeni restoran sa terasama nad vodom, u hladu stoletnog drveća.', description_en = 'Vrelo is a river at Perućac, on the right bank of the Drina, known as one of the shortest rivers in Europe. It is exactly 365 metres long, as many metres as there are days in a year, which is why locals also call it the River Year. It rises as a powerful karst spring at the foot of Tara: its water is rain and snow that have filtered through the limestone plateau above, so the river is clear and cold, around 10 °C even in midsummer.

Short as it is, Vrelo has everything a big river has: a mighty source, a tributary, bridges, a fish pond and a watermill. It ends in a waterfall about ten metres high, roaring into the Drina, and the cloud of fine spray around it keeps the place cool on the hottest days.

Lovely beliefs are tied to the river: because the River Year never changes its length, it is said that couples should visit its banks before they marry, so that their love too stays unchanged. By the river is a restaurant of the same name, with terraces over the water in the shade of century-old trees.', updated_at = now()
  where slug = 'vrelo-perucac' and description_sr = 'Kratka reka koja izvire iz stene i odmah se uliva u Drinu kao mali vodopad. Kažu da je dugačka 365 metara, po metar za svaki dan u godini.';
update public.places set description_sr = 'Kućica na Drini, drvena kućica na usamljenoj steni usred reke, simbol je Bajine Bašte i jedan od najfotografisanijih prizora u Srbiji. Nalazi se oko dva kilometra od centra grada.

Priča počinje u leto 1968. godine, kada je grupa bajinobaštanskih mladića na steni napravila zaklon od sunca od dasaka sa obližnje srušene šupe. Jesenja Drina je daske odnela, ali je ideja ostala, pa je naredne godine, 1969, sagrađena prva prava kućica. Materijal se do stene prevozio čamcima i kajacima, a veće grede puštane su niz reku nekoliko kilometara uzvodno i hvatane u vodi.

Drina je kućicu više puta rušila i odnosila, poslednji put u velikoj poplavi decembra 2010, ali je uvek iznova podizana; sadašnja stoji od 2011. godine, na betonskim gredama izlivenim na steni. Za generacije meštana bila je mesto kupanja i odmora, a iz druženja na njoj nastao je i prvi kajakaški klub u Bajinoj Bašti. Fotografije kućice obišle su svet i dovele u ovaj kraj mnoge putnike.', description_en = 'The House on the Drina, a small wooden house on a lone rock in the middle of the river, is the symbol of Bajina Bašta and one of the most photographed sights in Serbia. It stands about two kilometres from the town centre.

The story begins in the summer of 1968, when a group of local boys built a sunshade on the rock from the boards of a nearby collapsed shed. The autumn Drina carried the boards away, but the idea stayed, and the next year, 1969, the first real house was built. The material was brought to the rock by boat and kayak, while the larger beams were floated down the river from a few kilometres upstream and caught in the water.

The Drina has knocked down and swept away the house several times, most recently in the great flood of December 2010, but it has always been rebuilt; the present house has stood since 2011 on concrete beams cast into the rock. For generations of locals it was a place to swim and rest, and the friendships formed on it led to the founding of the first kayak club in Bajina Bašta. Photographs of the house have travelled the world and brought many visitors to the area.', updated_at = now()
  where slug = 'kucica-na-drini' and description_sr = 'Drvena kućica na steni usred Drine kod Bajine Bašte, jedan od najfotografisanijih prizora u Srbiji.';
update public.places set description_sr = 'Manastir Rača leži u podnožju Tare, na reci Rači, oko šest kilometara od Bajine Bašte. Prema predanju, podigao ga je srpski kralj Dragutin u poslednjoj četvrtini 13. veka; crkva je posvećena Vaznesenju Gospodnjem i, kako se navodi u starim zapisima, sagrađena je po uzoru na crkvu Svetog Ahilija u Arilju, Dragutinovu zadužbinu.

Rača je najpoznatija po prepisivačkoj školi. U 16. i 17. veku ovde je radila čitava generacija monaha-pisara, takozvanih račana, koji su prepisivali i ukrašavali bogoslužbene knjige. Kada su Turci krajem 17. veka spalili manastir, monasi su se u Velikoj seobi povukli na sever, u današnju Mađarsku, i tamo nastavili rad; najpoznatiji među njima je Gavrilo Stefanović Venclović, jedan od najznačajnijih srpskih pisaca svog vremena.

Manastir je više puta stradao i obnavljan. U Drugom svetskom ratu u Rači je kratko čuvano Miroslavljevo jevanđelje, najvredniji srpski rukopis. Danas je manastir spomenik kulture od velikog značaja, a svake godine, prve nedelje oktobra, ovde se održavaju duhovne svečanosti „Dani Rače ukraj Drine“.', description_en = 'Rača Monastery lies at the foot of Tara, on the river Rača, about six kilometres from Bajina Bašta. According to tradition it was founded by the Serbian king Dragutin in the last quarter of the 13th century; its church is dedicated to the Ascension and, as old records say, was built after the model of the Church of St Achillius in Arilje, Dragutin''s endowment.

Rača is best known for its school of copyists. In the 16th and 17th centuries a whole generation of monk-scribes, the so-called Račani, worked here copying and decorating liturgical books. When the Ottomans burned the monastery at the end of the 17th century, the monks withdrew north in the Great Migration, to present-day Hungary, and continued their work there; the best known of them is Gavrilo Stefanović Venclović, one of the most important Serbian writers of his time.

The monastery has been destroyed and restored several times. During the Second World War the Miroslav Gospel, the most precious Serbian manuscript, was briefly kept at Rača. Today the monastery is a cultural monument of great importance, and every year, in the first week of October, it hosts the spiritual festival "Days of Rača by the Drina".', updated_at = now()
  where slug = 'manastir-raca' and description_sr = 'Manastir iz 13. veka u podnožju Tare, poznat po prepisivačkoj školi.';
update public.places set description_sr = 'Mramorje je srednjovekovna nekropola stećaka na ulazu u Perućac, između Drine i puta. Stećci su veliki kameni nadgrobni spomenici koji se javljaju samo na zapadnom Balkanu, u Bosni i Hercegovini, zapadnoj Srbiji, Crnoj Gori i Hrvatskoj, i predstavljaju jedinstvenu pojavu srednjovekovne umetnosti.

Groblje je nastalo u 14. veku i nekada je imalo oko dvesta stećaka isklesanih od tvrdog krečnjaka; najveći su dugi i do dva metra. Danas ih je sačuvano devedesetak: ploče, sanduci i sarkofazi sa krovom na dve vode, takozvani sljemenjaci. Poređani su u pravilne redove, uglavnom u pravcu zapad–istok. Natpisa nema, a na retkima su uklesani motivi kruga, polumeseca, mača i štita.

Mramorje u Perućcu je od 2016. godine, zajedno sa još 27 nekropola u četiri države, upisano na UNESCO listu svetske baštine pod nazivom „Stećci – srednjovekovni nadgrobni spomenici“. U Srbiji je ovaj spomenik kulture od izuzetnog značaja.', description_en = 'Mramorje is a medieval necropolis of stećci at the entrance to Perućac, between the Drina and the road. Stećci are large stone tombstones found only in the western Balkans, in Bosnia and Herzegovina, western Serbia, Montenegro and Croatia, and they are a unique phenomenon of medieval art.

The graveyard dates from the 14th century and once had some two hundred stećci carved from hard limestone, the largest up to two metres long. About ninety survive today: slabs, chests and gabled tombs. They are set in regular rows, mostly facing west to east. There are no inscriptions, and only a few bear carved motifs of a circle, crescent, sword or shield.

Since 2016 Mramorje at Perućac, together with 27 other necropolises in four countries, has been on the UNESCO World Heritage List as "Stećci Medieval Tombstone Graveyards". In Serbia it is a cultural monument of exceptional importance.', updated_at = now()
  where slug = 'stecci-mramorje' and description_sr = 'Srednjovekovni nadgrobni spomenici – stećci – kod Perućca, na UNESCO listi svetske baštine.';
update public.places set description_sr = 'Zborište je jedan od najviših vrhova Tare, visok 1.544 metra, na južnom delu planine iznad Zaovina. Prepoznaje se po pravilnom obliku piramide, koji se vidi izdaleka.

Sa vrha se pruža pogled na veliki deo Tare, Zaovinsko jezero, Zlatibor i planine u Bosni i Hercegovini. Do Zborišta vode obeležene planinarske staze sa Kaluđerskih bara i Mitrovca, kroz guste četinarske šume i planinske livade, pa je uspon na vrh jedna od klasičnih celodnevnih tura na Tari.', description_en = 'Zborište is one of the highest peaks of Tara, 1,544 metres high, on the southern part of the mountain above Zaovine. It is easy to recognise by its regular pyramid shape, visible from afar.

From the top there is a view over much of Tara, Lake Zaovine, Zlatibor and the mountains of Bosnia and Herzegovina. Marked hiking trails lead to Zborište from Kaluđerske Bare and Mitrovac, through dense conifer forest and mountain meadows, and the climb is one of the classic full-day hikes on Tara.', updated_at = now()
  where slug = 'zboriste' and description_sr = 'Vrh od 1.546 m na koji vodi obeležena staza sa Kaluđerskih bara i Mitrovca.';
update public.places set description_sr = 'Skakavac je mali vodopad u šumi u blizini Kaluđerskih bara, na jednom od potoka koji se slivaju ka kanjonu Rače. Najbogatiji je vodom u proleće, kada se topi sneg, i posle kiša.

Do njega se stiže kraćom šetnjom kroz šumu, pa je zgodan cilj za porodičnu turu sa Kaluđerskih bara.', description_en = 'Skakavac is a small waterfall in the forest near Kaluđerske Bare, on one of the streams flowing down towards the Rača canyon. It carries the most water in spring, when the snow melts, and after rain.

It can be reached with a short walk through the forest, which makes it a handy goal for a family outing from Kaluđerske Bare.', updated_at = now()
  where slug = 'skakavac-tara' and description_sr = 'Mali vodopad u šumi blizu Kaluđerskih bara.';
update public.places set description_sr = 'Obeležena planinarska staza br. 9, duga oko šest kilometara, od Mitrovca do vidikovca Banjska stena, najpoznatijeg vidikovca Tare. Vodi uglavnom kroz mešovitu šumu smrče, jele i bukve, blagim usponima i spustovima, a završava se na steni nad kanjonom Drine, sa pogledom na Perućačko jezero.

Mitrovac je odmaralište u srcu Nacionalnog parka i polazna tačka za više staza Nacionalnog parka; tu se nalazi i centar za posetioce parka.', description_en = 'Marked hiking trail no. 9, about six kilometres long, from Mitrovac to Banjska Stena, the best-known viewpoint on Tara. It runs mostly through mixed forest of spruce, fir and beech, with gentle ups and downs, and ends on the rock above the Drina canyon, looking over Lake Perućac.

Mitrovac is a resort in the heart of the national park and the starting point for several trails in the national park; the park''s visitor centre is also here.', updated_at = now()
  where slug = 'staza-mitrovac-banjska-stena' and description_sr = 'Obeležena planinarska staza br. 9, kroz šumu do najpoznatijeg vidikovca Tare.';
update public.places set description_sr = 'Kratka obeležena planinarska staza br. 2, duga oko 3,6 kilometara, od Kaluđerskih bara do Jarevca, kroz šumu i planinske livade. Teren je blag, pa je staza pogodna za porodice sa decom i za laganu šetnju. Stazu održava Planinarski klub „Tara“.

Kaluđerske bare su najstariji turistički centar Tare. Organizovani turizam ovde su još između dva svetska rata započeli igumani manastira Rača, koji su podigli prve objekte za odmor, a gosti su iz Kremana dolazili konjskom zapregom.', description_en = 'Short marked hiking trail no. 2, about 3.6 kilometres long, from Kaluđerske Bare to Jarevac, through forest and mountain meadows. The terrain is gentle, so the trail suits families with children and an easy walk. It is maintained by the Tara mountaineering club.

Kaluđerske Bare is the oldest resort on Tara. Organised tourism here was started between the two world wars by the abbots of Rača Monastery, who built the first holiday lodgings; guests came from the railway at Kremna by horse and cart.', updated_at = now()
  where slug = 'staza-kaludjerske-bare-jarevac' and description_sr = 'Kratka obeležena staza br. 2, laka i dobra za porodice.';
update public.places set description_sr = 'Obeležena planinarska staza br. 3 od Kaluđerskih bara do manastira Rača. Spušta se kroz šumu i pored kanjona reke Rače, jednog od najlepših delova Tare, i završava kod manastira iz 13. veka, u podnožju planine.

Staza vodi uglavnom nizbrdo, pa se za povratak često organizuje prevoz. Usput se mogu obići vidikovci nad kanjonom Rače, Crnjeskovo i Sokolarica.', description_en = 'Marked hiking trail no. 3 from Kaluđerske Bare to Rača Monastery. It descends through the forest and along the canyon of the river Rača, one of the most beautiful parts of Tara, and ends at the 13th-century monastery at the foot of the mountain.

The trail runs mostly downhill, so transport is often arranged for the way back. Along the way you can visit the viewpoints over the Rača canyon, Crnjeskovo and Sokolarica.', updated_at = now()
  where slug = 'staza-kaludjerske-bare-raca' and description_sr = 'Obeležena staza br. 3, nizbrdo kroz šumu do manastira Rača.';
update public.places set description_sr = 'Obeležena planinarska staza br. 1 od Kaluđerskih bara do vrha Zborište (1.544 m), jednog od najviših vrhova Tare. Vodi kroz guste četinarske šume i preko planinskih livada, a sa vrha se vidi Zaovinsko jezero, veliki deo Tare i planine u Bosni i Hercegovini.

Staza je duga i zahteva celodnevno pešačenje i dobru kondiciju, pa je namenjena iskusnijim planinarima.', description_en = 'Marked hiking trail no. 1 from Kaluđerske Bare to Zborište peak (1,544 m), one of the highest peaks of Tara. It leads through dense conifer forest and across mountain meadows, and the top looks over Lake Zaovine, much of Tara and the mountains of Bosnia and Herzegovina.

The trail is long and takes a full day of walking and good fitness, so it is meant for more experienced hikers.', updated_at = now()
  where slug = 'staza-kaludjerske-bare-zboriste' and description_sr = 'Obeležena staza br. 1 do vrha Zborište, za ceo dan pešačenja.';
update public.places set description_sr = 'Obeležena planinarska staza br. 20, duga oko sedam kilometara, od Sedaljke do vidikovca Banjska stena, kroz šume severozapadnog dela Tare. Završava se na najpoznatijem vidikovcu planine, nad kanjonom Drine i Perućačkim jezerom, odakle se pogled pruža na desetine kilometara uzvodno i nizvodno.

Usput staza prolazi kroz mešovite šume smrče, jele i bukve, tipične za Nacionalni park Tara.', description_en = 'Marked hiking trail no. 20, about seven kilometres long, from Sedaljka to the Banjska Stena viewpoint, through the forests of north-western Tara. It ends at the mountain''s best-known viewpoint, above the Drina canyon and Lake Perućac, with views stretching for dozens of kilometres up and down the river.

Along the way it passes through the mixed spruce, fir and beech forests typical of Tara National Park.', updated_at = now()
  where slug = 'staza-sedaljka-banjska-stena' and description_sr = 'Obeležena staza br. 20 do Banjske stene, sa druge strane.';
update public.places set description_sr = 'Drvengrad, poznat i kao Mećavnik ili Küstendorf, etno-selo je na brdu Mećavnik iznad Mokre Gore, na razmeđi Zlatibora i Tare. Podigao ga je filmski reditelj Emir Kusturica početkom 2000-ih, prvobitno za potrebe snimanja filma „Život je čudo”, a zatim ga je razvio u stalno naselje sa smeštajem, restoranima i bioskopom.

Brdo Mećavnik uzdiže se oko 110 metara iznad dna mokrogorske kotline, na oko 680 metara nadmorske visine, u visini stanice Jatare na pruzi Šarganska osmica. Selo je zamišljeno kao mali drveni grad: od ulazne kapije vodi glavna ulica, a na njenom kraju stoji drvena crkva Svetog Save, građena po uzoru na ruske crkve brvnare. Središnji trg je popločan drvenim kockama i železničkim pragovima i okružen brvnarama, od kojih su mnoge prenete iz okolnih sela.

Ulice i zgrade nose imena ličnosti iz sveta filma, književnosti i sporta. Svakog januara u Drvengradu se održava međunarodni filmski i muzički festival Küstendorf, posvećen pre svega mladim autorima.', description_en = 'Drvengrad, also known as Mećavnik or Küstendorf, is a village built of wood on Mećavnik hill above Mokra Gora, between Zlatibor and Tara. Film director Emir Kusturica built it in the early 2000s, first as a set for his film "Life Is a Miracle", and then turned it into a permanent village with rooms, restaurants and a cinema.

Mećavnik rises about 110 metres above the floor of the Mokra Gora valley, at around 680 metres, level with Jatare station on the Šargan Eight railway. The village is laid out as a small wooden town: a main street runs from the entrance gate to the wooden church of Saint Sava, modelled on Russian log churches. The central square is paved with wooden blocks and railway sleepers and surrounded by log houses, many of them brought from villages nearby.

Streets and buildings are named after figures from film, literature and sport. Every January Drvengrad hosts the Küstendorf international film and music festival, devoted above all to young film-makers.', updated_at = now()
  where slug = 'drvengrad' and description_sr = 'Drveno selo na brdu Mećavnik koje je podigao Emir Kusturica: brvnare, mala crkva, bioskop i pogled na Mokru Goru.';
update public.places set description_sr = 'Šarganska osmica je muzejsko-turistička pruga uskog koloseka (760 mm) između Mokre Gore i stanice Šargan Vitasi. To je obnovljena brdska deonica nekadašnje pruge Užice – Višegrad – Sarajevo, dela čuvene „bosanske pruge” uskog koloseka, koja je kroz ove planine prolazila od 1925. do 1974. godine, kada je saobraćaj ugašen.

Teren između Mokre Gore i prevoja Šargan je toliko strm da graditelji nisu mogli da vode prugu pravo uz padinu. Zato ona savladava visinsku razliku u velikim petljama, kroz niz tunela i preko mostova; posmatrana sa planine, trasa ima oblik broja osam, po čemu je dobila ime. Danas važi za jedan od najzanimljivijih primera brdske železnice u Evropi.

Obnova je završena 2003. godine, a prvi muzejski voz sa parnom lokomotivom krenuo je 1. septembra iste godine. Danas pruga pripada Muzeju železnice Srbije: voz „Nostalgija” saobraća od aprila do oktobra i u vreme novogodišnjih praznika, a leti preveze desetine hiljada putnika. Pruga prolazi kroz Park prirode Mokra Gora – Šargan.', description_en = 'The Šargan Eight is a narrow-gauge (760 mm) heritage railway between Mokra Gora and Šargan Vitasi station. It is the restored mountain section of the old Užice – Višegrad – Sarajevo line, part of the famous narrow-gauge "Bosnian railway", which ran through these mountains from 1925 until traffic stopped in 1974.

The ground between Mokra Gora and the Šargan pass is so steep that the builders could not take the line straight up the slope. Instead it climbs in wide loops, through a series of tunnels and over bridges; seen from the mountain, the route forms the figure eight that gives it its name. It is regarded as one of the most remarkable mountain railways in Europe.

The restoration was finished in 2003, and the first heritage train with a steam locomotive left on 1 September that year. Today the line belongs to the Railway Museum of Serbia: the "Nostalgija" train runs from April to October and over the New Year holidays, carrying tens of thousands of passengers each summer. The line crosses the Mokra Gora – Šargan nature park.', updated_at = now()
  where slug = 'sarganska-osmica' and description_sr = 'Muzejska pruga uskog koloseka koja se penje u obliku osmice, sa tunelima i mostovima. Vožnja starim vozom traje oko dva i po sata.';
update public.places set description_sr = 'Vidikovac Krst osmice nalazi se na padinama iznad Mokre Gore, na trasi Šarganske osmice. Sa njega se vidi ono po čemu je pruga poznata: kako se uski kolosek, da bi savladao strm uspon prema prevoju Šargan, uvija u petlje i prolazi sam ispod sebe, tako da njegova trasa na planini ispisuje broj osam.

Pogled obuhvata mokrogorsku dolinu, padine Tare i Zlatibora i, u daljini, Drvengrad na brdu Mećavnik. Najlepši je kada muzejski voz „Nostalgija” prolazi petljama ispod vidikovca, što se leti dešava nekoliko puta dnevno.', description_en = 'Krst Osmice viewpoint lies on the slopes above Mokra Gora, along the Šargan Eight railway. From here you can see what the line is famous for: to climb the steep ascent to the Šargan pass, the narrow track winds into loops and passes beneath itself, so that its route traces a figure eight on the mountainside.

The view takes in the Mokra Gora valley, the slopes of Tara and Zlatibor and, in the distance, Drvengrad on Mećavnik hill. It is at its best when the "Nostalgija" heritage train runs through the loops below, which in summer happens several times a day.', updated_at = now()
  where slug = 'krst-osmice' and description_sr = 'Vidikovac iznad Mokre Gore sa pogledom na petlje Šarganske osmice.';
update public.places set description_sr = 'Most Mehmed-paše Sokolovića, poznat i kao Stari most u Višegradu, jedno je od najznačajnijih dela osmanske arhitekture na Balkanu. Podignut je od 1571. do 1577. godine preko Drine, na mestu gde je put iz Bosne vodio ka Carigradu. Projektovao ga je Mimar Sinan, glavni graditelj Osmanskog carstva i jedan od najvećih arhitekata svog vremena, a dao ga je podići Mehmed-paša Sokolović, veliki vezir trojice sultana, rodom iz sela Sokolovići nedaleko od Višegrada.

Kameni most ima jedanaest lukova i dug je gotovo 180 metara. Tokom vekova više puta je popravljan; u Prvom svetskom ratu porušena su dva njegova okna, a potpuno je obnovljen tek pred Drugi svetski rat. Godine 2007. upisan je na UNESCO-ovu listu svetske baštine.

Most je svetsku slavu stekao romanom „Na Drini ćuprija” Ive Andrića, koji kroz priču o mostu prati četiri veka života Višegrada. Andrić je 1961. godine dobio Nobelovu nagradu za književnost.', description_en = 'The Mehmed Paša Sokolović Bridge, also called the Old Bridge in Višegrad, is one of the finest works of Ottoman architecture in the Balkans. It was built between 1571 and 1577 across the Drina, where the road from Bosnia led on to Constantinople. It was designed by Mimar Sinan, chief architect of the Ottoman Empire and one of the greatest builders of his age, and commissioned by Mehmed Paša Sokolović, grand vizier to three sultans, who was born in the village of Sokolovići not far from Višegrad.

The stone bridge has eleven arches and is almost 180 metres long. It was repaired many times over the centuries; two of its spans were destroyed in the First World War, and it was only fully restored just before the Second. In 2007 it was added to the UNESCO World Heritage List.

The bridge became world famous through Ivo Andrić''s novel "The Bridge on the Drina", which follows four centuries of life in Višegrad through the story of the bridge. Andrić received the Nobel Prize in Literature in 1961.', updated_at = now()
  where slug = 'most-visegrad' and description_sr = 'Kameni most na Drini u Višegradu iz 16. veka, na UNESCO listi, poznat iz romana „Na Drini ćuprija“ (Bosna i Hercegovina, ponesite pasoš ili ličnu kartu).';
update public.places set description_sr = 'Andrićgrad, poznat i kao Kamengrad, deo je Višegrada podignut na ušću Rzava u Drinu, nadomak Mosta Mehmed-paše Sokolovića. Zamisao je reditelja Emira Kusturice, a za posetioce je otvoren 5. jula 2012. godine. Posvećen je Ivi Andriću, piscu romana „Na Drini ćuprija” i dobitniku Nobelove nagrade.

Gradić je sagrađen od kamena i ima pedesetak zgrada u kojima se prepliću stilovi različitih epoha, od vizantijskog i osmanskog do austrougarskog. Tu su gradsko pozorište, bioskop, zgrada gimnazije, stari han, trgovi, dućani i Andrićev institut, otvoren 2013. godine. Crkvu posvećenu Svetom caru Lazaru i kosovskim mučenicima osveštao je patrijarh srpski na Vidovdan 2014. godine.

Na Trgu Nikole Tesle stoji spomenik Ivi Andriću. Ulice i trgovi nose imena ličnosti iz srpske istorije i kulture, a šetnja kroz Andrićgrad obično se spaja sa obilaskom starog mosta.', description_en = 'Andrićgrad, also called Kamengrad ("Stone Town"), is a quarter of Višegrad built where the Rzav flows into the Drina, close to the Mehmed Paša Sokolović Bridge. It was conceived by film director Emir Kusturica and opened to visitors on 5 July 2012. It is dedicated to Ivo Andrić, author of "The Bridge on the Drina" and Nobel Prize winner.

The little town is built of stone and has some fifty buildings mixing the styles of different eras, from Byzantine and Ottoman to Austro-Hungarian. It has a town theatre, a cinema, a grammar-school building, an old inn, squares, shops and the Andrić Institute, opened in 2013. Its church, dedicated to Holy Tsar Lazar and the Kosovo martyrs, was consecrated by the Serbian Patriarch on St Vitus'' Day 2014.

A monument to Ivo Andrić stands in Nikola Tesla Square. The streets and squares are named after figures from Serbian history and culture, and a walk through Andrićgrad is usually combined with a visit to the old bridge.', updated_at = now()
  where slug = 'andricgrad' and description_sr = 'Kameni gradić u Višegradu posvećen Ivi Andriću, odmah pored mosta.';
update public.places set description_sr = 'Manastir Dobrun nalazi se na reci Rzav, nedaleko od Višegrada, ispod ostataka istoimenog srednjovekovnog utvrđenja. Jedan je od najstarijih manastira na prostoru današnje Bosne i Hercegovine i pripada Srpskoj pravoslavnoj crkvi.

Manastirska crkva posvećena je Blagovestima i značajna je vlasteoska zadužbina iz vremena kralja, potom cara Stefana Dušana. Prema natpisu koji je nekada stajao iznad ulaza i nosio datum 1343. godine, crkvu je podigao župan Pribil, a pripratu je dogradio i oslikao njegov sin, župan Petar, koji se zamonašio pod imenom Jovan. Među freskama su najpoznatiji portreti cara Dušana i carice Jelene.

Manastir je tokom vekova više puta stradao i obnavljan. Danas je aktivan, a sa okolinom čini mirnu celinu na putu između Mokre Gore i Višegrada.', description_en = 'Dobrun Monastery stands on the River Rzav near Višegrad, below the remains of a medieval fortress of the same name. It is one of the oldest monasteries in what is now Bosnia and Herzegovina and belongs to the Serbian Orthodox Church.

The monastery church is dedicated to the Annunciation and is an important noble foundation from the time of Stefan Dušan, first king and then emperor of Serbia. According to an inscription that once stood above the entrance, dated 1343, the church was built by župan Pribil, and the narthex was added and painted by his son, župan Petar, who became a monk under the name Jovan. The best-known frescoes are the portraits of Emperor Dušan and Empress Jelena.

The monastery was damaged and rebuilt several times over the centuries. It is an active monastery today, and with its surroundings forms a quiet stop on the road between Mokra Gora and Višegrad.', updated_at = now()
  where slug = 'manastir-dobrun' and description_sr = 'Manastir iz 14. veka u kanjonu Rzava, na putu od Mokre Gore ka Višegradu.';
update public.places set description_sr = 'Zlatiborsko jezero je malo veštačko jezero u samom centru naselja Zlatibor, nekadašnjih Kraljevih Voda. Napravljeno je 1947. godine, dugo je oko 150 i široko oko 50 metara, a puni ga planinski potok Obudovica. Meštani ga u šali zovu „Zlatiborsko more”.

Jezero je srce turističkog mesta. Obala je popločana i uređena za šetnju, sa klupama i visokim borovima, a u neposrednoj blizini su tržni centar, pijaca, pošta i autobuska stanica. Leti se na jezeru vozi čamcima i pedalinama, a zimi se obično zaledi.

Odavde polazi i panoramska gondola ka Torniku, najvišem vrhu Zlatibora, pa je jezero prirodna polazna tačka za upoznavanje planine.', description_en = 'Lake Zlatibor is a small artificial lake in the very centre of the resort of Zlatibor, formerly known as Kraljeve Vode. It was made in 1947, is about 150 metres long and 50 metres wide, and is fed by the mountain stream Obudovica. Locals jokingly call it "the Zlatibor sea".

The lake is the heart of the resort. Its shore is paved and laid out for walking, with benches and tall pines, and the shopping centre, market, post office and bus station are all close by. In summer there are rowing and pedal boats; in winter the lake usually freezes.

The panoramic gondola to Tornik, the highest peak of Zlatibor, also starts here, making the lake a natural starting point for exploring the mountain.', updated_at = now()
  where slug = 'zlatiborsko-jezero' and description_sr = 'Malo jezero u centru Zlatibora (Kraljeve vode), okruženo šetalištem, kafićima i borovima.';
update public.places set description_sr = 'Gold gondola je panoramska kabinska žičara koja povezuje centar Zlatibora sa ski-centrom Tornik, na najvišem vrhu planine. Duga je oko devet kilometara i ubraja se među najduže panoramske gondole na svetu. Otvorena je početkom 2020-ih, kao deo razvoja Zlatibora u planinsko odmaralište koje radi tokom cele godine.

Kabine polaze sa donje stanice nedaleko od Zlatiborskog jezera i, uz usputne stanice, prelaze preko zlatiborskih pašnjaka, borovih šuma i Ribničkog jezera, pa se postepeno penju do vrha Tornik na oko 1.490 metara. Vožnja traje oko pola sata i tokom nje se vidi gotovo ceo Zlatibor, a po vedrom vremenu i planine Tara, Zlatar i Javor.

Zimi gondola dovozi skijaše na staze Tornika, a leti je jedan od najlepših načina da se planina vidi odozgo.', description_en = 'The Gold Gondola is a panoramic cable car linking the centre of Zlatibor with the Tornik ski centre on the mountain''s highest peak. It is about nine kilometres long and counts among the longest panoramic gondolas in the world. It opened in the early 2020s, as part of turning Zlatibor into a mountain resort that works all year round.

The cabins leave from the lower station near Lake Zlatibor and, with stations along the way, cross Zlatibor''s pastures, pine woods and Lake Ribnica before climbing to the top of Tornik at about 1,490 metres. The ride takes around half an hour and shows almost the whole of Zlatibor, and on clear days the mountains of Tara, Zlatar and Javor as well.

In winter the gondola takes skiers to the Tornik slopes; in summer it is one of the finest ways to see the mountain from above.', updated_at = now()
  where slug = 'gold-gondola' and description_sr = 'Jedna od najdužih panoramskih gondola na svetu: od centra Zlatibora do vrha Tornik, sa pogledom na ceo Zlatibor.';
update public.places set description_sr = 'Tornik je najviši vrh Zlatibora, visok 1.496 metara, i mesto najvećeg zlatiborskog skijališta. Ski-centar se nalazi na visinama između 1.100 i 1.400 metara, oko 15 kilometara od centra Zlatibora, a njime upravlja javno preduzeće „Skijališta Srbije”.

Skijalište ima četiri staze, sve sa sistemom za veštački sneg i kategorisane po pravilima Međunarodne skijaške federacije (FIS). Skijaše prevoze šestosedna žičara i dva ski-lifta, a tu su i poligon za početnike i staza za tubing. Od otvaranja panoramske gondole iz centra Zlatibora, do Tornika se može stići i bez automobila.

Leti je Tornik odredište za šetnju i pešačenje: sa vrha se pruža pogled na čitav Zlatibor, Ribničko jezero, a po vedrom danu i na planine u Bosni i Crnoj Gori.', description_en = 'Tornik is the highest peak of Zlatibor, at 1,496 metres, and home to the mountain''s largest ski area. The ski centre lies between 1,100 and 1,400 metres, about 15 kilometres from the centre of Zlatibor, and is run by the state company "Ski Resorts of Serbia".

It has four runs, all with snowmaking and graded to International Ski Federation (FIS) standards. Skiers are carried by a six-seat chairlift and two drag lifts, and there is also a beginners'' area and a tubing run. Since the panoramic gondola from the centre of Zlatibor opened, Tornik can be reached without a car.

In summer Tornik is a place for walks and hikes: from the top there is a view over all of Zlatibor and Lake Ribnica, and on a clear day as far as the mountains of Bosnia and Montenegro.', updated_at = now()
  where slug = 'tornik' and description_sr = 'Najviši vrh Zlatibora i skijalište, zimi za skijanje, leti za šetnju i pogled.';
update public.places set description_sr = 'Stopića pećina je jedna od najznamenitijih pećina u Srbiji. Nalazi se na istočnoj strani Zlatibora, između sela Trnava i Rožanstvo, na putu od Zlatibora ka Sirogojnu. Ime je dobila po obližnjem zaseoku Stopići.

To je rečna pećina: kroz nju protiče Trnavski potok, koji ju je vekovima i izdubio. Ulaz je impresivan, širok 35 i visok 18 metara, a pećina je, bez najmlađih kanala, duga oko 1.700 metara. Najpoznatiji su njeni bigreni kadovi – nizovi kamenih kada ispunjenih vodom, koje se stepenasto spuštaju kroz pećinu i ubrajaju se među najlepše u Srbiji.

Pećinu je prvi pisano pomenulo Srpsko geološko društvo 1901. godine, a prva naučna istraživanja obavio je Jovan Cvijić između 1909. i 1913. godine. Danas je uređena za obilazak, sa stazom i osvetljenjem, a deo pećine prolazi se po mostićima iznad potoka.', description_en = 'Stopića Cave is one of the best-known caves in Serbia. It lies on the eastern side of Zlatibor, between the villages of Trnava and Rožanstvo, on the road from Zlatibor to Sirogojno. It is named after the nearby hamlet of Stopići.

It is a river cave: the Trnava stream flows through it and carved it out over the ages. The entrance is striking, 35 metres wide and 18 metres high, and without its youngest passages the cave is about 1,700 metres long. It is best known for its travertine pools – rows of stone basins filled with water that step down through the cave and are among the most beautiful in Serbia.

The cave was first mentioned in writing by the Serbian Geological Society in 1901, and the first scientific survey was made by Jovan Cvijić between 1909 and 1913. Today it is open to visitors, with a path and lighting, and part of the way leads over small bridges above the stream.', updated_at = now()
  where slug = 'stopica-pecina' and description_sr = 'Velika pećina sa kamenim kadama punim vode, uređena za posetu sa stazom i mostićima.';
update public.places set description_sr = 'Gostiljski vodopad nalazi se u selu Gostilje, na istočnoj strani Zlatibora, oko 25 kilometara od centra Zlatibora. Visok je oko 20 metara i ubraja se među najviše i najposećenije vodopade u Srbiji.

Vodopad stvara reka Katušnica, koja se preko krečnjačkog odseka obrušava u nekoliko mlazova i dalje teče kroz kanjon pun manjih slapova i virova. Okolina je pokrivena bukovom i borovom šumom i bogata lekovitim biljem, a selo leži na oko 1.000 metara nadmorske visine, okruženo visovima Zaboja, Borkovac i Rađenov omar.

Uz vodopad je uređen izletnički kompleks sa stazama, mostićima i vidikovcima, a pešačka staza vodi niz kanjon Katušnice. Do Gostilja se sa Zlatibora stiže preko Rudina ili Tić-polja, a iz Užica preko Sirogojna; svi putevi su obeleženi.', description_en = 'Gostilje Waterfall lies in the village of Gostilje on the eastern side of Zlatibor, about 25 kilometres from the centre of the resort. It is about 20 metres high and is among the tallest and most visited waterfalls in Serbia.

It is formed by the Katušnica river, which drops over a limestone ledge in several streams and continues through a canyon full of smaller cascades and pools. The surroundings are covered in beech and pine forest and rich in medicinal herbs, and the village lies at about 1,000 metres, ringed by the hills of Zaboja, Borkovac and Rađenov Omar.

An excursion area with paths, footbridges and viewpoints has been laid out by the falls, and a walking trail follows the Katušnica canyon downstream. Gostilje is reached from Zlatibor via Rudine or Tić-Polje, and from Užice via Sirogojno; all the roads are signposted.', updated_at = now()
  where slug = 'vodopad-gostilje' and description_sr = 'Vodopad visok oko 20 metara u selu Gostilje, sa stazom duž potoka i manjim slapovima.';
update public.places set description_sr = 'Muzej na otvorenom „Staro selo” u Sirogojnu jedno je od najznačajnijih kulturnih mesta na Zlatiboru i spomenik kulture. Osnovan je 1979. godine na površini od četiri i po hektara, a čine ga stare zlatiborske kuće i pomoćne zgrade prenete iz sela sa svih strana planine.

Ideja je potekla od dizajnerke ručno pletenih džempera Dobrile Smiljanić, čija je radionica Sirogojno učinila poznatim u svetu, i arhitekte Ranka Findrika, proučavaoca narodnog graditeljstva. U muzeju se vidi kako je izgledalo zlatiborsko domaćinstvo u 19. i početkom 20. veka: brvnare sa strmim krovovima od šindre, sobe, vajati, mlekari, ambari i vodenica, opremljeni predmetima iz svakodnevnog života.

Sa crkvom Svetih apostola Petra i Pavla iz 18. veka, muzej čini jedinstvenu celinu. Deo kuća prilagođen je smeštaju i radionicama starih zanata, a 2014. godine muzej je bio nominovan za nagradu za najbolji evropski muzej.', description_en = 'The "Staro Selo" open-air museum in Sirogojno is one of the most important cultural sites on Zlatibor and a protected monument. It was founded in 1979 on four and a half hectares and is made up of old Zlatibor houses and farm buildings brought from villages all over the mountain.

The idea came from Dobrila Smiljanić, designer of hand-knitted sweaters whose workshop made Sirogojno known around the world, and the architect Ranko Findrik, a scholar of vernacular building. The museum shows what a Zlatibor homestead looked like in the 19th and early 20th centuries: log houses with steep shingle roofs, living rooms, sleeping huts, dairies, granaries and a watermill, furnished with objects from everyday life.

Together with the 18th-century church of the Holy Apostles Peter and Paul, the museum forms a single whole. Some of the houses have been adapted for guests and for workshops of traditional crafts, and in 2014 the museum was nominated for the European Museum of the Year award.', updated_at = now()
  where slug = 'sirogojno' and description_sr = 'Muzej na otvorenom: brvnare, ambari i radionice zlatiborskog sela kakvo je bilo nekad. Poznato i po vunenim džemperima.';
update public.places set description_sr = 'Potpećka pećina nalazi se u selu Potpeće, oko 14 kilometara jugoistočno od Užica, u podnožju Drežničke gradine. Zaštićena je kao spomenik prirode, a poznata je pre svega po ulazu: potkovičasti otvor u strmoj krečnjačkoj litici visok je 50 metara, pa je to najviši pećinski ulaz u Srbiji.

Pećina je izvorskog tipa. Nastala je radom voda koje poniru u Drežničkoj dolini, a po izlasku iz pećine stvaraju rečicu Petnicu, pritoku Đetinje. Ima dva sprata kanala: stariju, suvu Gornju pećinu, i mlađu Donju pećinu, kroz koju voda i danas povremeno teče. Kanali su ukrašeni kristalnim nakitom, salivima i stubovima.

U delu pećine blizu ulaza pronađeni su tragovi ljudi iz mlađeg kamenog doba: keramika, kremeno oruđe i obrađeni jelenski rogovi. Pećinu su istraživali Jovan Žujović, Jovan Cvijić i Radenko Lazarević, a danas je uređena za obilazak.', description_en = 'Potpeć Cave lies in the village of Potpeće, about 14 kilometres south-east of Užice, at the foot of Drežnička Gradina hill. It is protected as a natural monument and best known for its entrance: a horseshoe-shaped opening in a sheer limestone cliff, 50 metres high, the tallest cave entrance in Serbia.

It is a spring cave, carved by waters that sink in the Drežnik valley and, after leaving the cave, form the Petnica stream, a tributary of the Đetinja. It has two levels of passages: the older, dry Upper Cave and the younger Lower Cave, where water still flows at times. The passages are decorated with crystal formations, flowstone and columns.

Near the entrance, traces of people from the New Stone Age were found: pottery, flint tools and worked deer antler. The cave was explored by Jovan Žujović, Jovan Cvijić and Radenko Lazarević, and is now open to visitors.', updated_at = now()
  where slug = 'potpecka-pecina' and description_sr = 'Pećina sa jednim od najvećih ulaza u Srbiji, kod Užica.';
update public.places set description_sr = 'Užički grad, poznat i kao Stari grad, srednjovekovna je tvrđava na visokoj, strmoj steni iznad Đetinje, koju reka sa tri strane okružuje. Podignuta je najverovatnije u drugoj polovini 14. veka, da štiti Užice i karavanski put koji je dolinom Đetinje povezivao Moravsku Srbiju sa Bosnom.

Tvrđava je bila sedište moćne vlastelinske porodice Vojinovića, najpre velikog župana Vojislava, a zatim Nikole Altomanovića. U novembru 1373. godine u njoj su Altomanovića opsele udružene snage kneza Lazara, bosanskog bana Tvrtka i ugarskog kralja; posle kratke opsade se predao, a njegove zemlje su pobednici podelili. Kasnije je grad bio u rukama Osmanlija, a u 19. veku je napušten i vekovima stajao u ruševinama.

Poslednjih godina tvrđava se obnavlja. Prva faza, obnova Gornjeg grada, završena je krajem 2023. godine, pa je tvrđava ponovo otvorena za posetioce. Sa zidina se pruža pogled na Užice i kanjon Đetinje.', description_en = 'Užice Fortress, also called the Old Town, is a medieval stronghold on a high, steep rock above the Đetinja, which surrounds it on three sides. It was most likely built in the second half of the 14th century to guard Užice and the caravan road that ran along the Đetinja valley linking Moravian Serbia with Bosnia.

It was the seat of the powerful Vojinović noble family, first of grand župan Vojislav and then of Nikola Altomanović. In November 1373 Altomanović was besieged here by the combined forces of Prince Lazar, the Bosnian ban Tvrtko and the King of Hungary; after a short siege he surrendered and the victors divided his lands. The town later passed to the Ottomans, and in the 19th century it was abandoned and lay in ruins for a long time.

In recent years the fortress has been restored. The first phase, the Upper Town, was completed at the end of 2023, and the fortress is open to visitors again. The walls give a view over Užice and the Đetinja canyon.', updated_at = now()
  where slug = 'uzicki-grad' and description_sr = 'Srednjovekovna tvrđava na steni iznad Đetinje i Užica, sa pogledom na grad.';
update public.places set description_sr = 'Spomen-kompleks Kadinjača nalazi se na prevoju između sela Volujac i Zaglavak, nedaleko od Užica. Podignut je u znak sećanja na 29. novembar 1941. godine, kada se ovde Radnički bataljon Užičkog partizanskog odreda, pod komandom Andrije Đurovića, borio protiv mnogo jačih nemačkih snaga koje su napadale slobodnu teritoriju poznatu kao „Užička republika”. Gotovo svi borci bataljona su poginuli, a Nemci su istog dana ušli u Užice.

Kompleks je građen u više faza, od 1952. do 1979. godine. Najpre je podignut spomenik u obliku piramide sa kosturnicom boraca, a konačni izgled memorijal je dobio 1979. godine: put kroz amfiteatar, „aleja” kamenih ploča i skulptura koja se penje uz padinu, i spomen-dom. Iste godine proglašen je za spomenik kulture od izuzetnog značaja.

Kadinjača je danas deo Narodnog muzeja Užice. Osim kao memorijal, poznata je i kao primer jugoslovenske spomeničke arhitekture u kojoj se priroda i skulptura spajaju u jednu celinu.', description_en = 'The Kadinjača memorial complex stands on the pass between the villages of Volujac and Zaglavak, not far from Užice. It commemorates 29 November 1941, when the Workers'' Battalion of the Užice Partisan Detachment, commanded by Andrija Đurović, fought far stronger German forces attacking the liberated territory known as the "Republic of Užice". Almost every soldier of the battalion was killed, and the Germans entered Užice the same day.

The complex was built in several stages between 1952 and 1979. First came a pyramid-shaped monument over an ossuary of the fallen, and the memorial took its final form in 1979: a path through an amphitheatre, an "alley" of stone slabs and sculpture climbing the slope, and a memorial hall. That same year it was declared a cultural monument of exceptional importance.

Kadinjača is now part of the National Museum of Užice. Beyond its role as a memorial, it is known as an example of Yugoslav memorial architecture in which landscape and sculpture are joined into one.', updated_at = now()
  where slug = 'kadinjaca' and description_sr = 'Veliki spomenik iz Drugog svetskog rata na prevoju između Užica i Bajine Bašte.';
update public.places set description_sr = 'Kanjon Uvca nalazi se u jugozapadnoj Srbiji, na području opština Nova Varoš i Sjenica, i deo je Specijalnog rezervata prirode Uvac, zaštićenog od 1971. godine. Reka je ovde usekla duboke meandre u krečnjak: dolina je mestimično duboka i do 350 metara, a reka pravi petlje toliko oštre da se gotovo vraća sama sebi.

Najpoznatiji prizor kanjona vidi se sa vidikovca Molitva, sa kog se meandri, danas ispunjeni vodom akumulacionog jezera, pružaju jedan za drugim između strmih zelenih padina. Ovaj pogled je postao jedan od zaštitnih znakova Srbije.

Uvac je poznat i kao dom beloglavog supa, velike ptice lešinara koja se nalazi na grbu Srbije. Zahvaljujući dugogodišnjoj zaštiti, ovde živi jedna od najvećih kolonija ove vrste na Balkanu. U okolini su i brojne pećine; najveća je Ušačka pećina, čiji je istraženi deo dug preko šest kilometara. Kanjon se obilazi čamcem i pešačkim stazama.', description_en = 'The Uvac canyon lies in south-west Serbia, in the municipalities of Nova Varoš and Sjenica, and is part of the Uvac Special Nature Reserve, protected since 1971. Here the river has cut deep meanders into the limestone: in places the valley is up to 350 metres deep, and the river bends so sharply that it almost turns back on itself.

The canyon''s best-known view is from the Molitva viewpoint, where the meanders, now filled by the water of a reservoir, stretch one after another between steep green slopes. The view has become one of the symbols of Serbia.

Uvac is also known as the home of the griffon vulture, the large bird that appears on Serbia''s coat of arms. Thanks to many years of protection, one of the largest colonies of the species in the Balkans lives here. There are also many caves nearby; the largest, Ušačka Cave, has more than six kilometres of explored passages. The canyon is visited by boat and on foot.', updated_at = now()
  where slug = 'uvac-molitva' and description_sr = 'Meandri reke Uvac, jedan od najlepših prizora u Srbiji, i dom beloglavog supa. Najlepši pogled je sa vidikovca Molitva.';
update public.places set description_sr = 'Ribničko jezero nalazi se oko osam kilometara od centra Zlatibora, na putu prema Torniku. Veštačko je, drugo po veličini na Zlatiboru: dugo je oko dva kilometra, a površina mu je oko 0,4 kvadratna kilometra. Nastalo je 1971. godine, kada je reka Crni Rzav kod sela Ribnica pregrađena branom, da bi se Zlatibor i Čajetina snabdevali pijaćom vodom.

Jezero je okruženo četinarskom šumom. Voda je vrlo čista, ali deluje tamno zbog tamnog kamena kojim je pokriveno dno. U njemu žive klen, pastrmka, šaran, linjak i som, pa je omiljeno mesto za ribolov i šetnju; kupanje je zvanično zabranjeno, jer je jezero izvor pijaće vode.

Iznad jezera prolazi panoramska gondola od centra Zlatibora do Tornika, sa koje se jezero najlepše vidi.', description_en = 'Lake Ribnica lies about eight kilometres from the centre of Zlatibor, on the road to Tornik. It is artificial and the second largest lake on Zlatibor: about two kilometres long, with an area of some 0.4 square kilometres. It was created in 1971, when the Crni Rzav river was dammed near the village of Ribnica to supply drinking water to Zlatibor and Čajetina.

The lake is surrounded by conifer forest. Its water is very clean but looks dark because of the dark stone on the bottom. Chub, trout, carp, tench and catfish live in it, making it a popular place for fishing and walks; swimming is officially forbidden, as the lake is a source of drinking water.

The panoramic gondola from the centre of Zlatibor to Tornik passes over the lake, and gives the finest view of it.', updated_at = now()
  where slug = 'ribnicko-jezero' and description_sr = 'Malo jezero u šumi ispod Tornika, mirno mesto za šetnju i pecanje.';
update public.places set description_sr = 'Čigota je vrh na Zlatiboru visok 1.422 metra, jedan od najviših na planini, istočno od centra Zlatibora. Pripada blago zaobljenim, travnatim visovima po kojima je Zlatibor prepoznatljiv, sa razbacanim borovima i kolibama na padinama.

Sa vrha se pruža širok pogled na zlatiborsku visoravan, Tornik, Ribničko jezero i okolne planine. Zbog čistog vazduha i blage klime, po Čigoti je dobila ime i poznata zlatiborska bolnica i lečilište. Padine vrha koriste se i za paraglajding, a do njega vode šumski putevi i pešačke staze.', description_en = 'Čigota is a peak on Zlatibor, 1,422 metres high and one of the highest on the mountain, east of the centre of the resort. It is one of the gently rounded, grassy summits Zlatibor is known for, with scattered pines and huts on its slopes.

The top gives a wide view over the Zlatibor plateau, Tornik, Lake Ribnica and the surrounding mountains. Because of the clean air and mild climate, Zlatibor''s well-known hospital and health resort is named after Čigota. Its slopes are also used for paragliding, and forest roads and footpaths lead to the summit.', updated_at = now()
  where slug = 'cigota' and description_sr = 'Vrh na Zlatiboru (1.422 m) sa širokim pogledom, poznat po čistom vazduhu i poletištu za paraglajding.';
update public.places set description_sr = 'Pančićev vrh je najviši vrh Kopaonika i centralne Srbije, visok 2.017 metara. Nekada se zvao Milanov vrh, po kralju Milanu Obrenoviću, a današnje ime nosi po Josifu Pančiću, najvećem srpskom botaničaru i prirodnjaku 19. veka, koji je Kopaonik istraživao i voleo više od svih planina.

Pančić je umro 1888. godine i sahranjen je u Beogradu, ali je želeo da počiva na Kopaoniku. Njegova želja ispunjena je 1951. godine, kada su ga planinari, povodom 50 godina planinarstva u Srbiji, u kovčegu od omorike preneli na vrh i sahranili u mauzolej koji je projektovao arhitekta Vladimir Vladisavljević. To je prvi spomenik kulture podignut na nekoj planini u Srbiji.

Mauzolej je oštećen u bombardovanju 1999. godine, a kasnije je obnovljen kamenom iz istog kamenoloma. Sa vrha se po vedrom vremenu vide planine Srbije, Kosova, Crne Gore i Bugarske. Do njega leti vodi pešačka staza, a zimi žičara.', description_en = 'Pančić''s Peak is the highest point of Kopaonik and of central Serbia, at 2,017 metres. It was once called Milan''s Peak, after King Milan Obrenović, and today bears the name of Josif Pančić, the greatest Serbian botanist and naturalist of the 19th century, who studied Kopaonik and loved it above all other mountains.

Pančić died in 1888 and was buried in Belgrade, but he had wished to rest on Kopaonik. His wish was fulfilled in 1951 when, to mark 50 years of mountaineering in Serbia, climbers carried him to the summit in a coffin of Serbian spruce and laid him in a mausoleum designed by the architect Vladimir Vladisavljević. It was the first cultural monument built on a mountain in Serbia.

The mausoleum was damaged in the 1999 bombing and was later restored with stone from the same quarry. On clear days the summit looks out over the mountains of Serbia, Kosovo, Montenegro and Bulgaria. A footpath leads up in summer, and a chairlift in winter.', updated_at = now()
  where slug = 'pancicev-vrh' and description_sr = 'Najviši vrh Kopaonika (2.017 m), sa mauzolejem botaničara Josifa Pančića i pogledom na pola Srbije.';
update public.places set description_sr = 'Ski-centar Kopaonik je najveće skijalište u Srbiji. Prva žičara podignuta je 1964. godine, a od 1981. centar ima međunarodni status koji mu je dodelila Međunarodna skijaška federacija (FIS). Veliki razvoj usledio je osamdesetih godina, kada su na Suvom rudištu izgrađeni hoteli i apartmanska naselja sa hiljadama ležaja.

Posebnost Kopaonika je to što su hoteli i apartmani smešteni odmah uz staze i žičare, pa se na skije staje ispred vrata. Skijalište ima dvadesetak žičara i ski-liftova i više od 40 kilometara staza različite težine za alpsko skijanje, uz staze za nordijsko skijanje, snoubord park i osvetljenu stazu za noćno skijanje. Nekoliko staza ispunjava FIS standarde za takmičenja.

Sezona traje od decembra do aprila, uz pomoć sistema za veštački sneg. Leti se isti prostor koristi za pešačenje, vožnju bicikla i obilazak Nacionalnog parka Kopaonik.', description_en = 'Kopaonik Ski Centre is the largest ski area in Serbia. Its first lift was built in 1964, and since 1981 it has had international status granted by the International Ski Federation (FIS). It grew rapidly in the 1980s, when hotels and apartment complexes with thousands of beds were built at Suvo Rudište.

What sets Kopaonik apart is that hotels and apartments stand right by the runs and lifts, so you put your skis on at the door. The resort has around twenty chairlifts and drag lifts and more than 40 kilometres of alpine runs of all levels, plus cross-country trails, a snowboard park and a floodlit run for night skiing. Several runs meet FIS standards for racing.

The season lasts from December to April, helped by snowmaking. In summer the same area is used for hiking, cycling and exploring Kopaonik National Park.', updated_at = now()
  where slug = 'ski-centar-kopaonik' and description_sr = 'Najveće skijalište u Srbiji. Leti: biciklističke staze, šetnje i žičare do vrhova.';
update public.places set description_sr = 'Orlove stene su stenoviti greben na severnoj strani Kopaonika, nedaleko od centra planine. Sa njih se pruža širok pogled preko šumovitih padina ka dolinama i planinama severno od Kopaonika, pa su jedno od omiljenih mesta za kraću šetnju iz turističkog naselja.

Kao i veći deo planine, Orlove stene se nalaze u Nacionalnom parku Kopaonik, osnovanom 1981. godine zbog izuzetnog bogatstva biljnog sveta, starih šuma smrče i jele i retkih vrsta koje rastu samo ovde. Zato se na stazama treba držati obeleženih pravaca.', description_en = 'Orlove Stene ("Eagle Rocks") is a rocky ridge on the northern side of Kopaonik, not far from the centre of the mountain. It offers a wide view over forested slopes towards the valleys and mountains north of Kopaonik, and is a favourite spot for a short walk from the resort.

Like most of the mountain, it lies within Kopaonik National Park, founded in 1981 for its exceptional plant life, old spruce and fir forests and rare species that grow only here. Walkers should therefore keep to the marked paths.', updated_at = now()
  where slug = 'orlove-stene' and description_sr = 'Stene na severu Kopaonika sa širokim pogledom, lepo mesto za šetnju od centra.';
update public.places set description_sr = 'Suvo rudište je vrh od 1.976 metara odmah pored Pančićevog vrha i ime najvišeg dela Kopaonika, na kom se nalazi turističko naselje sa hotelima i žičarama. Ime čuva sećanje na rudarenje po kome je planina poznata: Kopaonik je ime dobio po rudnicima koji su se ovde „kopali” još u srednjem veku.

Ispod vrha leži staro rudno polje, najveće ležište ovog tipa praćeno rudom gvožđa, sa velikim površinskim kopom u obliku amfiteatra i nizom podzemnih rovova. Danas iz napuštenih rudničkih prostorija ističe podzemna voda.

Na Suvom rudištu se osamdesetih godina razvio savremeni ski-centar. Do vrha leti vodi žičara, a sa njega se pruža pogled na Pančićev vrh i ceo planinski masiv.', description_en = 'Suvo Rudište is a 1,976-metre peak right next to Pančić''s Peak and the name of the highest part of Kopaonik, where the resort with its hotels and lifts stands. The name ("dry mine") recalls the mining the mountain is known for: Kopaonik itself is named after the mines that were dug ("kopati") here as early as the Middle Ages.

Below the summit lies an old ore field, the largest deposit of its type with iron ore, with a large open pit shaped like an amphitheatre and a network of underground galleries. Today groundwater flows out of the abandoned workings.

A modern ski centre grew up at Suvo Rudište in the 1980s. In summer a chairlift runs to the top, which looks out over Pančić''s Peak and the whole massif.', updated_at = now()
  where slug = 'suvo-rudiste' and description_sr = 'Vrh od 1.976 m odmah pored Pančićevog vrha, do kog leti vodi žičara.';
update public.places set description_sr = 'Vidikovac Tri klupe nalazi se na stazi na zapadnoj strani Kopaonika, na mestu gde su postavljene tri klupe okrenute ka dolini. Sa njega se pogled pruža na zapad, preko šumovitih grebena i dolina ka planinama zapadne Srbije.

Mesto je omiljeno za zalazak sunca, kada se planinski vrhovi redom gube u izmaglici. Do vidikovca vodi lagana šetnja obeleženom stazom kroz šumu smrče, u okviru Nacionalnog parka Kopaonik.', description_en = 'Tri Klupe ("Three Benches") viewpoint lies on a path on the western side of Kopaonik, where three benches face out over the valley. The view stretches west over forested ridges and valleys towards the mountains of western Serbia.

It is a favourite spot at sunset, when the ranges fade one after another into the haze. An easy walk along a marked path through spruce forest, within Kopaonik National Park, leads to the viewpoint.', updated_at = now()
  where slug = 'tri-klupe' and description_sr = 'Tri klupe na stazi sa pogledom na zapad, omiljene za zalazak sunca.';
update public.places set description_sr = 'Nebeske stolice, poznate i kao Crkvina, arheološki su lokalitet na oko 1.800 metara nadmorske visine, ispod istoimenog uzvišenja i samog Pančićevog vrha. To je jedno od najviših nalazišta iz kasne antike i ranog hrišćanstva na Balkanu.

Istraživanja započeta 1998. godine otkrila su ostatke građevina i reprezentativne bazilike neobične osnove, u čijoj je unutrašnjosti pronađen ranohrišćanski mozaik. Prema dosadašnjim saznanjima, ovde je od 3. do 6. veka postojalo najpre malo kasnoantičko naselje, koje se u 5. ili 6. veku razvilo u važno hrišćansko svetilište.

Tragova iz srednjeg veka nema, pa se smatra da je mesto napušteno u vreme seobe naroda i da posle toga više nije korišćeno. Sa lokaliteta se pruža pogled na veći deo Kopaonika.', description_en = 'Nebeske Stolice ("Heavenly Chairs"), also called Crkvina, is an archaeological site at about 1,800 metres, below the hill of the same name and Pančić''s Peak itself. It is one of the highest late-Roman and early Christian sites in the Balkans.

Excavations begun in 1998 uncovered the remains of buildings and a fine basilica with an unusual plan, inside which an early Christian mosaic was found. As far as is known, a small late-Roman settlement stood here from the 3rd to the 6th century and grew in the 5th or 6th century into an important Christian sanctuary.

No medieval remains have been found, so the site is thought to have been abandoned during the Migration Period and never used again. It looks out over much of Kopaonik.', updated_at = now()
  where slug = 'nebeske-stolice' and description_sr = 'Ostaci srednjovekovne crkve visoko na planini, sa pogledom na okolne vrhove.';
update public.places set description_sr = 'Crvene bare su malo planinsko jezero iznad turističkog centra Kopaonika, okruženo šumom smrče i planinskim livadama. Mirno je i udaljeno od staza i žičara, pa je omiljen cilj za kratku šetnju.

Jezero se nalazi u Nacionalnom parku Kopaonik, u kom su ovakva vlažna staništa posebno zaštićena zbog biljaka koje na njima rastu. Najlepše je leti i u rano jesen, kada su livade oko njega u cvetu ili u jesenjim bojama.', description_en = 'Crvene Bare ("Red Ponds") is a small mountain lake above the Kopaonik resort, surrounded by spruce forest and alpine meadows. It is quiet and away from the runs and lifts, which makes it a popular goal for a short walk.

The lake lies within Kopaonik National Park, where wet habitats like this are specially protected for the plants that grow there. It is at its best in summer and early autumn, when the meadows around it are in flower or turning colour.', updated_at = now()
  where slug = 'crvene-bare' and description_sr = 'Malo jezero iznad centra Kopaonika, mirno mesto za šetnju.';
update public.places set description_sr = 'Manastir Studenica je jedna od najvažnijih srpskih srednjovekovnih zadužbina i od 1986. godine na UNESCO-ovoj listi svetske baštine. Osnovao ju je 1186. godine veliki župan Stefan Nemanja, rodonačelnik dinastije Nemanjića, kao svoju grobnu crkvu. Nalazi se u dolini reke Studenice, 57 kilometara južno od Kraljeva.

Kada se Nemanja zamonašio i otišao na Svetu Goru, njegov sin Sava je 1206. godine postao iguman Studenice i od nje stvorio duhovno, kulturno i bolničko središte srpske države. Ovde je oko 1208. napisao Studenički tipik, pravila manastirskog života, sa žitijem svog oca.

U manastirskom krugu su četiri crkve. Najveća je Bogorodičina crkva, građena od belog mermera, u kojoj se nalazi Nemanjin grob; njene freske iz 1208–1209. godine, među kojima je čuveno Raspeće, ubrajaju se među vrhove vizantijskog slikarstva. Kraljevu crkvu podigao je kralj Milutin 1314. godine. Manastir je i danas aktivan.', description_en = 'Studenica Monastery is one of the most important Serbian medieval foundations and has been on the UNESCO World Heritage List since 1986. It was founded in 1186 by grand župan Stefan Nemanja, founder of the Nemanjić dynasty, as his burial church. It stands in the valley of the Studenica river, 57 kilometres south of Kraljevo.

When Nemanja became a monk and left for Mount Athos, his son Sava became abbot of Studenica in 1206 and made it the spiritual, cultural and medical centre of the Serbian state. Here, around 1208, he wrote the Studenica Typikon, the rules of monastic life, together with the life of his father.

There are four churches within the walls. The largest, the Church of the Virgin, built of white marble, holds Nemanja''s tomb; its frescoes of 1208–1209, including the famous Crucifixion, rank among the finest Byzantine painting. The King''s Church was built by King Milutin in 1314. The monastery is still active today.', updated_at = now()
  where slug = 'studenica' and description_sr = 'Zadužbina Stefana Nemanje iz 12. veka, jedan od najvažnijih srpskih manastira, na UNESCO listi.';
update public.places set description_sr = 'Jošanička Banja je banjsko mesto u dolini reke Jošanice, na istočnim obroncima Kopaonika, oko 24 kilometra od skijališta. Leži na oko 550 metara nadmorske visine i ima odlike klimatskog lečilišta, a poznata je po termalnim izvorima čija je voda među najtoplijima u Srbiji.

Mesto je okruženo šumama, a posebna vrednost je banjski borik, šuma crnog bora na oko 29 hektara, uređena za šetnju i odmor. Banjski park i staze služe gostima koji dolaze na lečenje i rekreaciju.

U obližnjem selu Koprivnica rođena je Milunka Savić, jedna od najodlikovanijih žena-ratnika u istoriji Prvog svetskog rata; u selu se nalazi njena rodna kuća.', description_en = 'Jošanička Banja is a spa town in the valley of the Jošanica river, on the eastern foothills of Kopaonik, about 24 kilometres from the ski area. It lies at about 550 metres, has the qualities of a climatic health resort and is known for thermal springs whose water is among the hottest in Serbia.

The town is surrounded by forest, and its particular treasure is the spa pinewood, about 29 hectares of black pine laid out for walks and rest. The spa park and paths serve guests who come for treatment and recreation.

The nearby village of Koprivnica is the birthplace of Milunka Savić, one of the most decorated women soldiers of the First World War; her birth house stands in the village.', updated_at = now()
  where slug = 'josanicka-banja' and description_sr = 'Banja u podnožju Kopaonika sa toplim izvorima.';
update public.places set description_sr = 'Crni vrh je jedan od najviših vrhova planine Maljen, visok 1.098 metara, odmah iznad turističkog mesta Divčibare. Po visini je drugi na planini, posle Kraljevog stola (1.104 m). Ime je dobio po gustoj, tamnoj šumi crnog bora kojom su pokrivene njegove padine.

Divčibare su planinska visoravan na oko 980 metara, 38 kilometara južno od Valjeva. Prema predanju, ime („devojačke bare”) potiče od mlade čobanice koja se udavila u nabujalom potoku, a pominje se već u turskom popisu iz 1476. godine. Knez Miloš Obrenović je posle Drugog srpskog ustanka otkupio čitavu visoravan od turskog age i često ju je obilazio.

Sa Crnog vrha pruža se pogled na ceo plato Divčibara, Maljen i okolne planine zapadne Srbije. Do vrha vodi kratka šetnja iz centra mesta.', description_en = 'Crni Vrh ("Black Peak") is one of the highest summits of the Maljen mountain, at 1,098 metres, right above the resort of Divčibare. It is the second highest on the mountain, after Kraljev Sto (1,104 m), and takes its name from the dense, dark black-pine forest on its slopes.

Divčibare is a mountain plateau at about 980 metres, 38 kilometres south of Valjevo. According to legend its name ("the maidens'' ponds") comes from a young shepherdess who drowned in a swollen stream, and it already appears in an Ottoman census of 1476. After the Second Serbian Uprising, Prince Miloš Obrenović bought the whole plateau from a Turkish aga and often visited it.

Crni Vrh looks out over the whole Divčibare plateau, Maljen and the surrounding mountains of western Serbia. A short walk from the centre of the resort leads to the top.', updated_at = now()
  where slug = 'crni-vrh-divcibare' and description_sr = 'Vrh iznad Divčibara sa krstom i pogledom na ceo plato.';
update public.places set description_sr = 'Vidikovac Velika pleća nalazi se na rubu divčibarske visoravni, na mestu gde se Maljen strmo spušta ka severu. Odavde se pogled pruža preko dolina i nižih brda ka Valjevu i dalje, po vedrom danu sve do ravnice.

Severne strane Maljena građene su od krečnjaka i ispresecane rasedima, pa se planina na ovoj strani završava naglim odsecima, zbog čega su vidikovci na rubu platoa posebno upečatljivi. Do Velike pleće vodi obeležena staza iz centra Divčibara.', description_en = 'Velika Pleća viewpoint lies on the edge of the Divčibare plateau, where Maljen drops steeply to the north. From here the view stretches over valleys and lower hills towards Valjevo and beyond, on a clear day as far as the plain.

The northern sides of Maljen are made of limestone cut by faults, so the mountain ends in sudden escarpments on this side, which makes the viewpoints along the plateau''s edge especially striking. A marked path leads to Velika Pleća from the centre of Divčibare.', updated_at = now()
  where slug = 'velika-plec' and description_sr = 'Vidikovac na rubu platoa, sa pogledom ka Valjevu.';
update public.places set description_sr = 'Ljuti krš je stenoviti greben na planini Maljen, nedaleko od Divčibara, iznad kanjona Crne reke. Sa njega se pruža širok pogled na šumovite padine Maljena i dolinu reke ispod.

Preko Ljutog krša vodi pešačka staza od Divčibara do kanjona Crne reke, strogog rezervata prirode. Crna reka je duga oko osam kilometara i na njoj su dva vodopada, a u okolini su još tri zaštićena područja: Čalački potok, Zabalac i Vražji vir. Šume ovde čine beli i crni bor, jela, smrča i breza, a krajem aprila padine prekriju narcisi, najlepši cvet Maljena.', description_en = 'Ljuti Krš is a rocky ridge on Maljen, not far from Divčibare, above the canyon of the Crna Reka ("Black River"). It gives a wide view over the forested slopes of Maljen and the valley below.

A footpath from Divčibare to the Crna Reka canyon, a strict nature reserve, crosses Ljuti Krš. The river is about eight kilometres long and has two waterfalls, and three more protected areas lie nearby: Čalački Potok, Zabalac and Vražji Vir. The forests are of Scots and black pine, fir, spruce and birch, and at the end of April the slopes are covered in narcissus, Maljen''s loveliest flower.', updated_at = now()
  where slug = 'ljuti-krs' and description_sr = 'Stenoviti vidikovac sa širokim pogledom i malim vodopadom u blizini.';
update public.places set description_sr = 'Skakalo je vodopad na reci Manastirici, na Divčibarama, nedaleko od puta koji od Mionice vodi ka ovom planinskom mestu. Visok je oko 30 metara i ubraja se među najviše vodopade u Srbiji.

Manastirica izvire između Velikog brda i Orlovca sa jedne i masiva Kraljevog stola, najvišeg vrha Maljena, sa druge strane. Ispod glavnog, vertikalnog pada voda se probija kroz ogromne nagomilane stene i pravi još dva manja slapa.

Vodopad je najlepši u proleće i posle kiša, kada je pun vode; tada je do samog podnožja glavnog slapa teško prići. Do njega vodi šumska staza.', description_en = 'Skakalo is a waterfall on the Manastirica river at Divčibare, not far from the road that leads up to the resort from Mionica. It is about 30 metres high and ranks among the tallest waterfalls in Serbia.

The Manastirica rises between Veliko Brdo and Orlovac on one side and the massif of Kraljev Sto, the highest peak of Maljen, on the other. Below the main vertical drop, the water forces its way through huge piled-up boulders and forms two smaller falls.

The waterfall is at its best in spring and after rain, when it is full of water; at those times it is hard to get right to the foot of the main fall. A forest path leads to it.', updated_at = now()
  where slug = 'skakalo' and description_sr = 'Vodopad u šumi severno od Divčibara, do kog vodi obeležena staza.';
update public.places set description_sr = 'Vražji vir je mali vodopad i duboki vir u šumi na planini Maljen, nedaleko od Divčibara. Zaštićen je kao rezervat prirode i jedan je od nekoliko zaštićenih predela oko kanjona Crne reke.

Potok se ovde obrušava preko stena u tamni, okrugli vir, po kome je mesto dobilo ime. Okolina je pokrivena mešovitom šumom bora, jele i breze, a do vira vodi kratka šumska staza, pogodna i za šetnju sa decom.', description_en = 'Vražji Vir ("Devil''s Pool") is a small waterfall and deep pool in the forest on Maljen, not far from Divčibare. It is protected as a nature reserve and is one of several protected areas around the Crna Reka canyon.

Here a stream drops over the rocks into a dark, round pool that gives the place its name. The surroundings are mixed forest of pine, fir and birch, and a short forest path leads to the pool, easy enough for a walk with children.', updated_at = now()
  where slug = 'vrazji-vir' and description_sr = 'Mali vodopad i vir u šumi, blizu centra Divčibara.';
update public.places set description_sr = 'Skakavci su niz slapova u šumi južno od Divčibara, na južnim padinama Maljena. Potok se ovde spušta preko više krečnjačkih stepenika, praveći kaskade i male virove.

Mesto je mirno i malo posećeno, pa je pogodno za one koji žele da Maljen upoznaju daleko od centra Divčibara. Slapovi su najbogatiji vodom u proleće, kada se topi sneg.', description_en = 'Skakavci is a series of cascades in the forest south of Divčibare, on the southern slopes of Maljen. Here a stream drops over several limestone steps, forming falls and small pools.

The place is quiet and little visited, which suits those who want to get to know Maljen away from the centre of Divčibare. The falls carry the most water in spring, when the snow melts.', updated_at = now()
  where slug = 'skakavci' and description_sr = 'Niz slapova u šumi južno od Divčibara.';
update public.places set description_sr = 'Čalačko jezero je malo jezero među borovima na Divčibarama, nedaleko od centra mesta. Okruženo je šumom i livadama, pa je omiljeno mesto za mirnu šetnju i odmor, naročito sa decom.

Jezero leži u kraju Čalačkog potoka, jednog od zaštićenih predela oko kanjona Crne reke na Maljenu. Najlepše je u kasno proleće i leto, a zimi se zaledi i postane deo snežnog pejzaža visoravni.', description_en = 'Čalačko Lake is a small lake among the pines of Divčibare, not far from the centre of the resort. It is surrounded by forest and meadows, making it a favourite place for a quiet walk and a rest, especially with children.

It lies in the area of Čalački Potok, one of the protected areas around the Crna Reka canyon on Maljen. It is loveliest in late spring and summer; in winter it freezes and becomes part of the plateau''s snowy landscape.', updated_at = now()
  where slug = 'calacko-jezero' and description_sr = 'Malo jezero među borovima, lepo za šetnju sa decom.';
update public.places set description_sr = 'Rodna kuća vojvode Živojina Mišića nalazi se u selu Struganik kod Mionice, na putu od Valjeva ka Divčibarama. Spomenik je kulture od velikog značaja. Ovde je 1855. godine rođen Živojin Mišić, trinaesto dete Radovana i Anđelije Mišić, koji će postati jedan od najvećih srpskih vojskovođa.

Mišić je učestvovao u svim ratovima koje je Srbija vodila od 1876. do 1918. godine i bio je profesor strategije na Vojnoj akademiji. Najveću slavu stekao je u Kolubarskoj bici 1914. godine: kao komandant Prve armije pokrenuo je kontraofanzivu na Suvoboru i Maljenu, odmah ispod svog rodnog kraja, koja je dovela do proterivanja austrougarske vojske iz Srbije. Posle te bitke unapređen je u čin vojvode.

Okućnica je obnovljena u izvornom obliku: kuću-polubrvnaru dinarskog tipa okružuju pomoćne zgrade, a u njoj je postavka o životu i ratnom putu vojvode Mišića.', description_en = 'The birth house of Vojvoda Živojin Mišić stands in the village of Struganik near Mionica, on the road from Valjevo to Divčibare. It is a protected cultural monument of great importance. Živojin Mišić was born here in 1855, the thirteenth child of Radovan and Anđelija Mišić, and went on to become one of Serbia''s greatest military commanders.

Mišić fought in every war Serbia waged between 1876 and 1918 and taught strategy at the Military Academy. His greatest fame came in the Battle of Kolubara in 1914: as commander of the First Army he launched the counter-offensive on Suvobor and Maljen, just above his native village, which drove the Austro-Hungarian army out of Serbia. After the battle he was promoted to the rank of vojvoda (field marshal).

The homestead has been restored to its original form: the Dinaric half-log house is surrounded by farm buildings and holds an exhibition on the life and campaigns of Vojvoda Mišić.', updated_at = now()
  where slug = 'kuca-vojvode-misica' and description_sr = 'Kuća u Struganiku u kojoj je rođen vojvoda Živojin Mišić, danas spomen-muzej.';
update public.places set description_sr = 'Kablar je planina visoka 889 metara, na severnoj strani Ovčarsko-kablarske klisure, oko 18 kilometara od Čačka. Sa svojim krečnjačkim liticama strmo se spušta ka Zapadnoj Moravi, a sa susednim Ovčarom, od kog ga deli samo dva i po kilometra vazdušne linije, čini jedan od najlepših predela zapadne Srbije. Oba vrha se po vedrom danu vide i sa viših delova Beograda.

Najpoznatiji prizor sa Kablara je pogled na meandre Morave, koja se ispod planine uvija u gotovo zatvorene petlje, i na jezero Međuvršje. Na padinama planine, u šumi, smešteno je nekoliko Ovčarsko-kablarskih manastira, a do vrha vode obeležene planinarske staze.

U blizini vrha, na 879 metara, uređen je novi vidikovac sa staklenim platformama, poznat i kao Kablar Skywalk. Građen je od 2023. do 2025. godine, a za posetioce je otvoren 30. jula 2026. godine.', description_en = 'Kablar is a mountain 889 metres high on the north side of the Ovčar-Kablar gorge, about 18 kilometres from Čačak. Its limestone cliffs drop steeply to the West Morava, and together with neighbouring Ovčar, only two and a half kilometres away as the crow flies, it forms one of the finest landscapes in western Serbia. On a clear day both peaks can be seen from the higher parts of Belgrade.

The best-known view from Kablar is of the Morava''s meanders, which loop almost into closed circles below the mountain, and of Lake Međuvršje. Several of the Ovčar-Kablar monasteries stand in the forest on its slopes, and marked hiking trails lead to the top.

Near the summit, at 879 metres, a new viewpoint with glass platforms has been built, also known as the Kablar Skywalk. It was built between 2023 and 2025 and opened to visitors on 30 July 2026.', updated_at = now()
  where slug = 'kablar' and description_sr = 'Vrh iznad Ovčarsko-kablarske klisure; sa vidikovca se vide čuveni meandri Zapadne Morave.';
update public.places set description_sr = 'Ovčarsko-kablarska klisura je klisura Zapadne Morave između planina Ovčar i Kablar, oko 18 kilometara zapadno od Čačka. Duga je oko 20 kilometara, a najveća dubina joj je 710 metara. Reka je ovde usekla duboke, uklještene meandre, pa se kroz klisuru uvija između strmih šumovitih strana. Zaštićena je kao predeo izuzetnih odlika prve kategorije.

Morava je u klisuri pregrađena dvema branama, kod Ovčar Banje i Međuvršja, pa su nastala dva veštačka jezera. Uz reku su Ovčar Banja, sa termalnim izvorima, i stara pruga uskog koloseka, čija je trasa danas pešačka i biciklistička staza.

Klisura je poznata i kao „Srpska Sveta Gora”: na obalama reke i padinama planina nalazi se deset manastira, uglavnom iz vremena posle pada srednjovekovne Srbije pod Osmanlije, kada su ovde monasi našli zaklon. Zajedno čine jedinstven spomenički kompleks, a mnogi od njih su i danas aktivni.', description_en = 'The Ovčar-Kablar gorge is the gorge of the West Morava between the Ovčar and Kablar mountains, about 18 kilometres west of Čačak. It is about 20 kilometres long and up to 710 metres deep. Here the river has carved deep, entrenched meanders and winds between steep wooded sides. It is protected as a landscape of outstanding features of the first category.

The Morava is dammed twice in the gorge, at Ovčar Banja and at Međuvršje, creating two artificial lakes. Along the river lie Ovčar Banja, with its thermal springs, and the old narrow-gauge railway, whose route is now a footpath and cycle track.

The gorge is also known as the "Serbian Mount Athos": ten monasteries stand on the river banks and mountain slopes, most from the period after medieval Serbia fell to the Ottomans, when monks found refuge here. Together they form a unique group of monuments, and many are still active.', updated_at = now()
  where slug = 'ovcarsko-kablarska-klisura' and description_sr = 'Klisura Zapadne Morave između Ovčara i Kablara, sa desetak manastira („srpska Sveta Gora“), stazama i vožnjom brodićem.';
update public.places set description_sr = 'Ovčar je planina visoka 985 metara na južnoj strani Ovčarsko-kablarske klisure, oko 10 kilometara zapadno od Čačka vazdušnom linijom. Sa Kablarom, sa kojim je razdvaja Zapadna Morava, čini klisuru po kojoj je kraj poznat. Zanimljivo je da se dve planine, udaljene svega dva i po kilometra, nalaze u različitim predelima: Ovčar na ivici Dinarskog sistema, a Kablar već na obodu Šumadije.

U davnoj prošlosti na Ovčaru je postojao vulkan, danas ugašen. Na vrhu se nalaze televizijski predajnik i vidikovac sa pogledom na Čačak i Moravsku dolinu; predajnik je uništen u bombardovanju 1999. godine i kasnije obnovljen.

Deo planine zaštićen je kao prirodno dobro. Na njenim padinama, uz reku, nalaze se manastiri Sretenje, Vavedenje i Preobraženje, a do vrha vode putevi i planinarske staze.', description_en = 'Ovčar is a mountain 985 metres high on the south side of the Ovčar-Kablar gorge, about 10 kilometres west of Čačak as the crow flies. With Kablar, from which it is separated by the West Morava, it forms the gorge the region is known for. Curiously, the two mountains, only two and a half kilometres apart, belong to different regions: Ovčar to the edge of the Dinaric system, Kablar already to the rim of Šumadija.

Long ago Ovčar was a volcano, now extinct. On the summit stand a television transmitter and a viewpoint over Čačak and the Morava valley; the transmitter was destroyed in the 1999 bombing and later rebuilt.

Part of the mountain is protected as a natural heritage site. The monasteries of Sretenje, Vavedenje and Preobraženje stand on its slopes by the river, and roads and hiking trails lead to the top.', updated_at = now()
  where slug = 'ovcar' and description_sr = 'Planina na drugoj strani klisure, sa stazama do vrha (985 m).';
update public.places set description_sr = 'Manastir Blagoveštenje nalazi se pod Kablarom, uzvodno uz Moravu, na levoj obali reke, iznad hidrocentrale kod Ovčar Banje. Jedan je od Ovčarsko-kablarskih manastira, pripada Eparhiji žičkoj i spomenik je kulture od velikog značaja.

Vreme nastanka crkve nije sasvim jasno. Pojedini arhitektonski elementi ukazuju na doba raške škole, 12. i 13. vek, dok natpis iznad ulaza govori o kasnijoj obnovi. Crkva ima osnovu u obliku krsta, sa apsidom na istoku i osmostranim kubetom zidanim od tesane sige, a uz zapadnu stranu je u novije vreme dodat trem sa drvenim stubovima. Vuk Karadžić je zabeležio da se deo oltara nekada srušio i bio ponovo nazidan.

U manastirskom krugu su konaci iz različitih vremena. Danas je to ženski manastir, a sa terase se pruža pogled na klisuru i Moravu.', description_en = 'Blagoveštenje (Annunciation) Monastery stands below Kablar, upstream along the Morava on the left bank, above the hydro plant near Ovčar Banja. It is one of the Ovčar-Kablar monasteries, belongs to the Eparchy of Žiča and is a cultural monument of great importance.

The date of the church is not entirely clear. Some architectural features point to the Raška school of the 12th and 13th centuries, while the inscription above the entrance speaks of a later renewal. The church is cross-shaped, with an apse to the east and an octagonal dome built of cut tufa, and a porch with wooden columns was added to the west side in more recent times. Vuk Karadžić recorded that part of the altar had once collapsed and been rebuilt.

The monastery grounds contain lodgings from different periods. Today it is a convent, and its terrace looks out over the gorge and the Morava.', updated_at = now()
  where slug = 'manastir-blagovestenje' and description_sr = 'Jedan od manastira Ovčarsko-kablarske klisure, u podnožju Kablara.';
update public.places set description_sr = 'Manastir Nikolje nalazi se u selu Rošci, u podnožju Kablara, u Ovčarsko-kablarskoj klisuri, nedaleko od Ovčar Banje. Jedan je od najvažnijih manastira „Srpske Svete Gore”.

Ktitor crkve nije poznat, ali je manastir postojao već krajem 15. veka: ikona koja se danas čuva u Narodnom muzeju u Beogradu naslikana je u Nikolju 1489. godine. Crkva je mala i neobična po tome što se u nju ulazi sa južne strane; njene freske potiču iz 1587. i 1637. godine, a deo iz 19. veka. Vuk Karadžić je zabeležio predanje da je ovde nekada živelo i 300 monaha.

Manastir je više puta stradao od Turaka. U njemu je sa porodicom utočište našao Miloš Obrenović, koji je 1817. godine u porti podigao konak što i danas nosi njegovo ime. Odavde potiče i čuveno Nikoljsko jevanđelje, srpski rukopis iz 14. veka koji se danas čuva u Dablinu.', description_en = 'Nikolje Monastery stands in the village of Rošci, at the foot of Kablar in the Ovčar-Kablar gorge, not far from Ovčar Banja. It is one of the most important monasteries of the "Serbian Mount Athos".

The founder of the church is unknown, but the monastery already existed in the late 15th century: an icon now kept in the National Museum in Belgrade was painted at Nikolje in 1489. The church is small and unusual in being entered from the south; its frescoes date from 1587 and 1637, with some from the 19th century. Vuk Karadžić recorded a tradition that as many as 300 monks once lived here.

The monastery was damaged by the Ottomans several times. Miloš Obrenović took refuge here with his family, and in 1817 he built a lodging in the courtyard that still bears his name. The famous Nikolje Gospel, a 14th-century Serbian manuscript now kept in Dublin, also comes from here.', updated_at = now()
  where slug = 'manastir-nikolje' and description_sr = 'Manastir na obali Morave u klisuri, među najstarijima u ovom kraju.';
update public.places set description_sr = 'Manastir Stjenik nalazi se pod planinom Jelicom, ispod brda Stjenik, u selu Banjica nedaleko od Čačka. Posvećen je rođenju Svetog Jovana Krstitelja, slava manastira je Ivanjdan, a spomenik je kulture.

Prema predanju, manastir su podigla braća Mrnjavčevići pre Maričke bitke 1371. godine, u kojoj su poginuli. Stara crkva je izgorela, a današnja je sagrađena 1802. godine, pošto su čačanski i požeški knezovi od beogradskog vezira izmolili dozvolu za obnovu. Crkva je skromnih razmera i gotovo bez ukrasa. U njoj se čuvaju mošti Svetog Jovana Stjeničkog, monaha kog su Turci pogubili 1462. godine.

Ispod velike stene u blizini manastira nalaze se pećine koje su verovatno služile kao isposnice, jer ovaj kraj ima dugu monašku tradiciju. Tu izbija i jako vrelo, za koje narod veruje da je lekovito.', description_en = 'Stjenik Monastery lies below the Jelica mountain, under Stjenik hill, in the village of Banjica not far from Čačak. It is dedicated to the Nativity of St John the Baptist, its feast day is Ivanjdan, and it is a protected cultural monument.

According to tradition, the monastery was built by the Mrnjavčević brothers before the Battle of Maritsa in 1371, in which they were killed. The old church burned down, and the present one was built in 1802, after the local leaders of Čačak and Požega obtained permission from the vizier in Belgrade to rebuild it. The church is modest in size and almost without decoration. It holds the relics of St John of Stjenik, a monk executed by the Ottomans in 1462.

Below a large rock near the monastery are caves that probably served as hermitages, for this area has a long monastic tradition. A strong spring rises there too, which local people believe has healing powers.', updated_at = now()
  where slug = 'manastir-stjenik' and description_sr = 'Mali manastir u šumi južno od Čačka, nedaleko od Premeće.';
update public.places set description_sr = 'Gradina na planini Jelici je višeslojni arheološki lokalitet u Dragačevu, oko osam kilometara jugozapadno od Čačka. Na vrhu brda nađeni su tragovi iz starijeg gvozdenog doba, ali je najznačajniji grad podignut ovde u 6. i početkom 7. veka, u ranovizantijsko doba, a život je nastavljen i u ranom srednjem veku, otprilike do 9. veka.

Gradina je jedno od najranije poznatih arheoloških nalazišta u Srbiji: pažnju istraživača privlači od 1843. godine. Janko Šafarik ju je 1865. smatrao rimskim utvrđenjem, a Feliks Kanic je ostavio jedinu skicu nalazišta pre početka iskopavanja. Sistematska istraživanja vode se od 1980-ih godina, pod rukovodstvom profesora Mihaila Milinkovića.

Otkriveni su ostaci bedema, kula, više crkava i stambenih zgrada. Sa vrha se pruža pogled na Čačak, Ovčar, Kablar i Moravsku dolinu.', description_en = 'Gradina on the Jelica mountain is a multi-layered archaeological site in the Dragačevo region, about eight kilometres south-west of Čačak. Traces from the Early Iron Age have been found on the hilltop, but its most important phase is a fortified town built here in the 6th and early 7th centuries, in the early Byzantine period, and life continued into the early Middle Ages, until around the 9th century.

Gradina is one of the earliest known archaeological sites in Serbia, drawing researchers since 1843. Janko Šafarik took it for a Roman fort in 1865, and Felix Kanitz left the only sketch of the site made before excavation. Systematic excavations have been carried out since the 1980s under Professor Mihailo Milinković.

Remains of walls, towers, several churches and houses have been uncovered. The summit looks out over Čačak, Ovčar, Kablar and the Morava valley.', updated_at = now()
  where slug = 'gradina-jelica' and description_sr = 'Ostaci ranovizantijskog grada na vrhu Jelice, sa pogledom na Čačak.';
update public.places set description_sr = 'Međuvršje je najveće veštačko jezero na Zapadnoj Moravi, na izlasku iz Ovčarsko-kablarske klisure. Nastalo je izgradnjom betonske brane za malu hidroelektranu Međuvršje, uzvodno od železničkog mosta na trasi nekadašnje pruge uskog koloseka Užice – Čačak.

Jezero leži na oko 273 metra nadmorske visine i pri visokom vodostaju dugo je do 11 kilometara, a najdublje je, oko 20 metara, kod same brane. Vijuga između Ovčara i Kablara, prateći meandre Morave, i upotpunjuje pejzaž klisure; najlepše se vidi odozgo, sa vidikovca na Kablaru.

Obale su uglavnom šumovite i slabo naseljene. Na desnoj obali je uređena staza za sportski ribolov, a jezero je omiljeno mesto ribolovaca i izletnika iz Čačka.', description_en = 'Međuvršje is the largest artificial lake on the West Morava, where the river leaves the Ovčar-Kablar gorge. It was created by a concrete dam for the small Međuvršje hydro plant, upstream of the railway bridge on the route of the old Užice – Čačak narrow-gauge line.

The lake lies at about 273 metres; at high water it is up to 11 kilometres long, and it is deepest, about 20 metres, right by the dam. It winds between Ovčar and Kablar, following the Morava''s meanders, and completes the landscape of the gorge; it is best seen from above, from the viewpoint on Kablar.

Its shores are mostly wooded and sparsely settled. A stretch for sport fishing has been laid out on the right bank, and the lake is a favourite with anglers and day-trippers from Čačak.', updated_at = now()
  where slug = 'jezero-meduvrsje' and description_sr = 'Jezero na Moravi na kraju klisure, za šetnju i pecanje.';
update public.places set description_sr = 'Ovčar Banja je malo banjsko mesto na Zapadnoj Moravi, na ulazu u Ovčarsko-kablarsku klisuru, oko 18 kilometara od Čačka. Poznata je po termalnim izvorima tople vode i po bigrenim slapovima, kamenim kaskadama koje je voda iz izvora vekovima taložila uz reku.

Banja leži između Ovčara i Kablara, uz jezero koje je nastalo izgradnjom hidroelektrane Ovčar Banja. Gradnja elektrane planirana je od početka 20. veka, ali su je odložili ratovi i ekonomska kriza, pa je počela tek 1946. godine; mašinska sala sagrađena je u samoj planini Kablar.

Ovčar Banja je dobra polazna tačka za obilazak klisure i Ovčarsko-kablarskih manastira, od kojih je nekoliko udaljeno svega par kilometara. Kroz mesto prolazi i trasa stare pruge uskog koloseka, danas uređena kao staza za šetnju i vožnju bicikla.', description_en = 'Ovčar Banja is a small spa town on the West Morava, at the entrance to the Ovčar-Kablar gorge, about 18 kilometres from Čačak. It is known for its thermal springs and for its travertine cascades, stone terraces that the spring water has deposited along the river over the centuries.

The spa lies between Ovčar and Kablar, beside the lake created by the Ovčar Banja hydro plant. The plant was planned from the early 20th century, but wars and the economic crisis delayed it, and building only began in 1946; its turbine hall was built inside Kablar mountain itself.

Ovčar Banja is a good base for exploring the gorge and the Ovčar-Kablar monasteries, several of which are only a few kilometres away. The route of the old narrow-gauge railway also passes through the town and is now a path for walking and cycling.', updated_at = now()
  where slug = 'ovcar-banja' and description_sr = 'Mala banja u srcu Ovčarsko-kablarske klisure, sa toplim izvorima, uz Zapadnu Moravu i železničku stanicu.';
update public.places set description_sr = 'Jahorina je planina iznad Sarajeva, većim delom u opštini Pale, u Republici Srpskoj, i jedan od najpoznatijih ski-centara na Balkanu. Pripada Dinarskom planinskom sistemu, a od Sarajeva je udaljena oko 30 kilometara.

Planina je poznata po obilju kvalitetnog snega: sneg prosečno leži oko 175 dana godišnje, od oktobra do kraja maja, a zimi može biti visok i do tri metra. Na Zimskim olimpijskim igrama u Sarajevu 1984. godine na Jahorini su održane alpske discipline za žene, što je ski-centru donelo međunarodnu slavu.

Skijalište ima staze različite težine, od blagih padina Rajske doline za početnike do strmih takmičarskih staza, i savremene žičare koje vode do najvišeg vrha, Ogorjelice. Posebnost planine je Gola Jahorina, travnata visoravan duga petnaestak kilometara, dok su niži delovi pokriveni gustom četinarskom šumom.', description_en = 'Jahorina is a mountain above Sarajevo, mostly in the municipality of Pale in Republika Srpska, and one of the best-known ski resorts in the Balkans. It belongs to the Dinaric Alps and lies about 30 kilometres from Sarajevo.

The mountain is known for plentiful, good snow: on average it lies for about 175 days a year, from October to the end of May, and in winter it can be up to three metres deep. At the 1984 Winter Olympics in Sarajevo, the women''s alpine events were held on Jahorina, which brought the resort international fame.

The ski area has runs of every level, from the gentle slopes of Rajska Dolina for beginners to steep racing runs, and modern lifts that reach the highest peak, Ogorjelica. A special feature of the mountain is Gola Jahorina, a grassy plateau some fifteen kilometres long, while the lower slopes are covered in dense conifer forest.', updated_at = now()
  where slug = 'ski-centar-jahorina' and description_sr = 'Olimpijsko skijalište iz 1984. godine, danas najveći ski centar u Bosni i Hercegovini. Leti: žičare, šetnje i avanturistički park.';
update public.places set description_sr = 'Ogorjelica je najviši vrh Jahorine, visok 1.916 metara. Uzdiže se iznad skijališta i Gole Jahorine, travnate visoravni koja se proteže petnaestak kilometara, pa je i zimi i leti najviša tačka sa koje se vidi čitava planina.

Zimi do vrha vode žičare, a sa njega počinju neke od najdužih i najzahtevnijih staza Jahorine. Leti se na Ogorjelicu stiže pešačkim stazama preko planinskih livada; sa vrha se po vedrom vremenu vide Sarajevsko polje, Trebević, Bjelašnica, Treskavica i planine istočne Bosne.', description_en = 'Ogorjelica is the highest peak of Jahorina, at 1,916 metres. It rises above the ski area and Gola Jahorina, a grassy plateau some fifteen kilometres long, and is the highest point from which the whole mountain can be seen, winter and summer alike.

In winter, lifts run to the top, where some of Jahorina''s longest and most demanding runs begin. In summer the summit is reached on footpaths across mountain meadows; on clear days it looks out over the Sarajevo plain, Trebević, Bjelašnica, Treskavica and the mountains of eastern Bosnia.', updated_at = now()
  where slug = 'ogorjelica' and description_sr = 'Najviši vrh Jahorine (1.916 m), do kog leti vodi žičara i staza.';
update public.places set description_sr = 'Košuta je jedan od visokih vrhova Jahorine, u blizini Ogorjelice, na grebenu iznad skijališta. Sa njega se pruža širok pogled na Golu Jahorinu i planine oko Sarajeva.

Zimi su padine Košute deo skijaškog područja, a leti je vrh cilj lepe planinske šetnje preko travnatih grebena, sa kojih se vide šume nižih delova Jahorine i doline prema Palama.', description_en = 'Košuta is one of the high peaks of Jahorina, near Ogorjelica, on the ridge above the ski area. It gives a wide view over Gola Jahorina and the mountains around Sarajevo.

In winter the slopes of Košuta are part of the ski area, and in summer the peak is the goal of a fine mountain walk along grassy ridges overlooking the forests of Jahorina''s lower slopes and the valleys towards Pale.', updated_at = now()
  where slug = 'kosuta-vrh' and description_sr = 'Vrh od 1.907 m sa širokim pogledom na planine oko Sarajeva.';
update public.places set description_sr = 'Baščaršija je stara sarajevska čaršija i istorijsko i kulturno središte grada. Nastala je 1462. godine, kada je Isa-beg Isaković, osnivač osmanskog Sarajeva, podigao han i oko njega niz dućana, i povezao ga mostom preko Miljacke sa tadašnjim središtem naselja. Ime potiče od turske reči „baš”, što znači glavni: glavna čaršija.

Oko trga su se razvile ulice zanatlija, svaka nazvana po svom zanatu, a mnoge od njih postoje i danas: kazandžije, kujundžije, sarači. U velikom požaru u 19. veku čaršija je izgubila veći deo svoje površine, pa je danas dvostruko manja nego nekada.

Na Baščaršiji i u njenoj blizini nalaze se Gazi Husrev-begova džamija, Sahat-kula i drvena česma Sebilj, zaštitni znak Sarajeva. Danas je to najposećeniji deo grada, sa dućanima, ćevabdžinicama i kafanama.', description_en = 'Baščaršija is Sarajevo''s old bazaar and the historic and cultural heart of the city. It was founded in 1462, when Isa-beg Isaković, founder of Ottoman Sarajevo, built an inn with a row of shops around it and linked it by a bridge over the Miljacka with the settlement''s centre of the time. The name comes from the Turkish "baş", meaning main: the main bazaar.

Streets of craftsmen grew up around the square, each named after its trade, and many survive today: coppersmiths, goldsmiths, saddlers. In a great fire in the 19th century the bazaar lost much of its area, and today it is half the size it once was.

In and around Baščaršija stand the Gazi Husrev-beg Mosque, the Clock Tower and the wooden Sebilj fountain, a symbol of Sarajevo. Today it is the most visited part of the city, full of shops, ćevapi grills and cafés.', updated_at = now()
  where slug = 'bascarsija' and description_sr = 'Stara čaršija Sarajeva sa Sebiljem, zanatskim ulicama i ćevabdžinicama, oko sat vremena vožnje od Jahorine.';
update public.places set description_sr = 'Olimpijska staza za bob i sankanje na Trebeviću izgrađena je za Zimske olimpijske igre u Sarajevu 1984. godine. Betonska staza dužine oko 1,3 kilometra vijuga niz šumovitu padinu Trebevića, planine koja se uzdiže neposredno iznad Sarajeva.

Tokom rata od 1992. do 1995. godine Trebević se našao na liniji fronta i staza je teško oštećena; korišćena je i kao vojni položaj. Posle rata nije obnovljena za takmičenja, pa je danas napuštena, prekrivena grafitima i obrasla šumom, što je čini jednim od najneobičnijih i najfotografisanijih mesta u okolini Sarajeva.

Staza je omiljena za šetnju i vožnju biciklom. Do Trebevića se iz centra grada ponovo stiže žičarom, obnovljenom 2018. godine, a sa planine se pruža pogled na čitav grad.', description_en = 'The Olympic bobsleigh and luge track on Trebević was built for the 1984 Winter Olympics in Sarajevo. The concrete track, about 1.3 kilometres long, winds down the wooded slope of Trebević, the mountain rising directly above Sarajevo.

During the war of 1992–1995 Trebević lay on the front line and the track was badly damaged; it was also used as a military position. It was never restored for racing after the war, and today it is abandoned, covered in graffiti and overgrown by the forest, which makes it one of the most unusual and most photographed places around Sarajevo.

The track is popular for walks and cycling. Trebević can again be reached from the city centre by cable car, restored in 2018, and the mountain gives a view over the whole city.', updated_at = now()
  where slug = 'trebevic-bob-staza' and description_sr = 'Napuštena betonska staza za bob i sankanje sa Olimpijade 1984, danas puna grafita i omiljena za šetnju, iznad Sarajeva.';
update public.places set description_sr = 'Vrelo Bosne je izvor reke Bosne, u podnožju planine Igman, na periferiji Sarajeva, nedaleko od Ilidže. Voda izbija iz više kraških vrela i razliva se u mrežu potoka, između kojih su mala ostrva povezana drvenim mostićima.

Prostor oko izvora uređen je kao park još u vreme Austrougarske. Od Ilidže do vrela vodi Velika aleja, oko tri i po kilometra duga, sa stablima kestena i platana zasađenim u austrougarsko doba, kojom se i danas može proći peške ili fijakerom. U parku žive patke i labudovi, a tu su i izletišta i restorani.

Vrelo Bosne je od 2006. godine zaštićeno kao spomenik prirode, na površini od 603 hektara. U zaštićenom području su i Rimski most na Plandištu i lokalitet Crkvine sa nekropolom stećaka i ostacima crkve iz 9. veka.', description_en = 'Vrelo Bosne is the source of the River Bosna, at the foot of Mount Igman on the outskirts of Sarajevo, near Ilidža. The water rises from several karst springs and spreads into a web of streams, with small islands between them linked by wooden footbridges.

The area around the source was laid out as a park as early as Austro-Hungarian times. The Great Avenue, about three and a half kilometres long and lined with chestnut and plane trees planted in that period, leads from Ilidža to the spring and can still be walked or ridden in a horse-drawn carriage. Ducks and swans live in the park, and there are picnic spots and restaurants.

Since 2006 Vrelo Bosne has been protected as a natural monument covering 603 hectares. The protected area also includes the Roman Bridge at Plandište and the Crkvine site with a necropolis of stećci and the remains of a 9th-century church.', updated_at = now()
  where slug = 'vrelo-bosne' and description_sr = 'Park sa izvorima reke Bosne na rubu Sarajeva: potoci, mostići, labudovi i dugačka aleja do koje se ide fijakerom.';
update public.places set description_sr = 'Beogradska tvrđava, sa parkom Kalemegdan, nalazi se na grebenu iznad ušća Save u Dunav i predstavlja najstariji deo Beograda. Na ovom mestu utvrđenje postoji gotovo dve hiljade godina: najpre kao rimski logor Singidunum, potom kao vizantijsko utvrđenje, srednjovekovna prestonica Srbije u vreme despota Stefana Lazarevića i Đurđa Brankovića, i najzad kao austrijska i osmanska artiljerijska tvrđava 17. i 18. veka. Ime Kalemegdan potiče od turskih reči za tvrđavu i polje.

Tvrđava je podeljena na Gornji i Donji grad, sa kapijama, kulama, bedemima, crkvama Ružicom i Svetom Petkom, Rimskim bunarom i nizom muzeja. Na vrhu Gornjeg grada stoji spomenik Pobednik, rad Ivana Meštrovića iz 1928. godine, koji je postao jedan od simbola Beograda.

Tvrđava je 1979. godine proglašena za spomenik kulture od izuzetnog značaja. Ulaz je besplatan, i to je najposećenije mesto u Beogradu, sa najlepšim pogledom na ušće dveju reka, Novi Beograd i Zemun.', description_en = 'Belgrade Fortress, with Kalemegdan Park, stands on a ridge above the confluence of the Sava and the Danube and is the oldest part of Belgrade. A fortress has stood here for almost two thousand years: first the Roman camp of Singidunum, then a Byzantine stronghold, the medieval capital of Serbia under Despot Stefan Lazarević and Đurađ Branković, and finally an Austrian and Ottoman artillery fortress of the 17th and 18th centuries. The name Kalemegdan comes from the Turkish words for fortress and field.

The fortress is divided into the Upper and Lower Town, with gates, towers, ramparts, the churches of Ružica and Sveta Petka, the Roman Well and several museums. At the top of the Upper Town stands the Victor monument, the work of Ivan Meštrović from 1928, which has become one of the symbols of Belgrade.

In 1979 the fortress was declared a cultural monument of exceptional importance. Entry is free, and it is the most visited place in Belgrade, with the finest view of the meeting of the two rivers, New Belgrade and Zemun.', updated_at = now()
  where slug = 'kalemegdan' and description_sr = 'Tvrđava i park na ušću Save u Dunav, najlepši pogled u Beogradu.';
update public.places set description_sr = 'Avalski toranj je telekomunikacioni i turistički toranj na planini Avali, oko 16 kilometara južno od centra Beograda. Prvi toranj, visok skoro 203 metra, građen je od 1961. do 1964. godine i pušten u rad 1965. Projektovali su ga arhitekte Uglješa Bogunović i Slobodan Janjić sa konstruktorom Milanom Krstićem, a bio je jedinstven u svetu po preseku u obliku jednakostraničnog trougla, koji podseća na srpski tronožac.

Toranj je srušen 29. aprila 1999. godine u NATO bombardovanju. Obnovljen je po prvobitnom izgledu i ponovo otvoren 21. aprila 2010. godine. Sa vidikovca na vrhu pogled obuhvata Beograd, Šumadiju i Vojvodinu, a po vedrom vremenu i planine Rudnik i Kosmaj.

Na samom vrhu Avale, nedaleko od tornja, nalazi se Spomenik Neznanom junaku, delo Ivana Meštrovića iz 1938. godine, podignut u čast srpskih vojnika poginulih u ratovima od 1912. do 1918.', description_en = 'Avala Tower is a telecommunications and observation tower on Mount Avala, about 16 kilometres south of central Belgrade. The first tower, almost 203 metres high, was built between 1961 and 1964 and went into service in 1965. Designed by the architects Uglješa Bogunović and Slobodan Janjić with the engineer Milan Krstić, it was unique in the world for its cross-section in the shape of an equilateral triangle, recalling a traditional Serbian three-legged stool.

The tower was destroyed on 29 April 1999 in the NATO bombing. It was rebuilt to its original design and reopened on 21 April 2010. From the observation deck the view takes in Belgrade, Šumadija and Vojvodina, and on clear days the Rudnik and Kosmaj mountains.

On the very top of Avala, not far from the tower, stands the Monument to the Unknown Hero, the work of Ivan Meštrović from 1938, honouring the Serbian soldiers who fell in the wars of 1912–1918.', updated_at = now()
  where slug = 'avalski-toranj' and description_sr = 'Toranj na Avali sa vidikovcem na oko 120 metara, okružen šumom za šetnju.';
update public.places set description_sr = 'Ada Ciganlija je nekadašnje rečno ostrvo na Savi, u Beogradu, koje je nasipima pretvoreno u poluostrvo, i najveće gradsko izletište. Pregrađivanjem rukavca Save nastalo je Savsko jezero, dugo oko četiri kilometra, sa uređenim šljunkovitim plažama, pa je Ada leti glavno beogradsko kupalište.

U prošlosti je Ada bila daleka periferija grada, važna samo u vreme ratova; tokom opsade Beograda 1789. godine ovde je bio najveći logor austrijske vojske. Knez Miloš Obrenović ju je 1821. godine proglasio državnim dobrom.

Danas je to prostor od oko osam kvadratnih kilometara sa šumom, sportskim terenima, stazama za šetnju i bicikl, restoranima i splavovima. Na Adi živi veliki broj ptica i biljnih vrsta, a deo poluostrva je zaštićen. Iznad njenog vrha prelazi Most na Adi, jedan od novih simbola Beograda.', description_en = 'Ada Ciganlija is a former river island on the Sava in Belgrade, joined to the bank by embankments to form a peninsula, and the city''s largest recreation area. Damming a side channel of the Sava created Lake Sava, about four kilometres long, with laid-out gravel beaches, making Ada Belgrade''s main bathing place in summer.

In the past Ada was a remote edge of the city, important only in wartime; during the siege of Belgrade in 1789 the largest camp of the Austrian army stood here. In 1821 Prince Miloš Obrenović declared it state property.

Today it covers about eight square kilometres of forest, sports grounds, walking and cycling paths, restaurants and river rafts. Many species of birds and plants live on Ada, and part of the peninsula is protected. The Ada Bridge, one of Belgrade''s new landmarks, crosses above its tip.', updated_at = now()
  where slug = 'ada-ciganlija' and description_sr = 'Jezero i plaže na Savi, beogradsko „more“: kupanje, bicikl, sportovi na vodi.';
update public.places set description_sr = 'Smederevska tvrđava podignuta je na ušću Jezave u Dunav, od 1428. godine, po naređenju despota Đurđa Brankovića, kao nova prestonica Srpske despotovine posle gubitka Beograda. Po uzoru na bedeme Carigrada, sagrađena je kao vodena tvrđava u ravnici, okružena Dunavom, Jezavom i veštačkim šancem, što je čini jedinstvenom u srpskoj srednjovekovnoj arhitekturi.

Ima oblik trougla, sa Malim gradom, despotovim dvorom, u severnom uglu i prostranim Velikim gradom. Sa površinom od oko 10 hektara unutar bedema, jedna je od najvećih tvrđava ove vrste u Evropi. Na bedemima je 25 kula.

Tvrđava je odolela turskim opsadama 1454. i 1456. godine, ali je 1459. godine pala, čime je prestala da postoji srednjovekovna srpska država. Teško je oštećena u eksploziji municije 1941. godine i u bombardovanjima u Drugom svetskom ratu. Danas je uređena za posete i u njoj se održavaju festivali.', description_en = 'Smederevo Fortress was built from 1428 where the Jezava flows into the Danube, on the orders of Despot Đurađ Branković, as the new capital of the Serbian Despotate after the loss of Belgrade. Modelled on the walls of Constantinople, it was built as a water fortress on flat ground, enclosed by the Danube, the Jezava and an artificial moat, which makes it unique in Serbian medieval architecture.

It is triangular, with the Small Town, the despot''s palace, in the northern corner and the spacious Great Town. With some 10 hectares inside its walls, it is one of the largest fortresses of its kind in Europe. Its walls have 25 towers.

The fortress withstood Ottoman sieges in 1454 and 1456, but fell in 1459, which marked the end of the medieval Serbian state. It was badly damaged by an ammunition explosion in 1941 and by bombing in the Second World War. Today it is open to visitors and hosts festivals.', updated_at = now()
  where slug = 'smederevska-tvrdjava' and description_sr = 'Jedna od najvećih srednjovekovnih tvrđava u Evropi, na obali Dunava.';
update public.places set description_sr = 'Hram Svetog Save na Vračaru najveći je srpski pravoslavni hram i jedan od najvećih pravoslavnih hramova na svetu. Posvećen je Svetom Savi, osnivaču samostalne Srpske pravoslavne crkve, a podignut je na mestu za koje se veruje da je 1595. godine Sinan-paša spalio njegove mošti, prenete iz manastira Mileševa.

Zamisao o hramu potekla je još u 19. veku. Projekat su izradili arhitekte Bogdan Nestorović i Aleksandar Deroko, a gradnja je počela 1935. godine. Prekinuli su je Drugi svetski rat i posleratne decenije, pa su radovi nastavljeni tek 1985. godine; kupola teška oko četiri hiljade tona podignuta je na svoje mesto 1989. godine.

Spolja je hram obložen belim mermerom, a unutrašnjost je ukrašena velikim mozaicima, na kojima se radilo decenijama. Ispod hrama je kripta sa crkvom posvećenom Svetom knezu Lazaru. Hram sa platoom i parkom čini jedan od najprepoznatljivijih prizora Beograda.', description_en = 'The Church of Saint Sava on Vračar is the largest Serbian Orthodox church and one of the largest Orthodox churches in the world. It is dedicated to Saint Sava, founder of the independent Serbian Orthodox Church, and stands where his relics, brought from Mileševa Monastery, are believed to have been burned by Sinan Pasha in 1595.

The idea of the church goes back to the 19th century. It was designed by the architects Bogdan Nestorović and Aleksandar Deroko, and construction began in 1935. It was halted by the Second World War and the decades that followed, resuming only in 1985; the dome, weighing about four thousand tonnes, was lifted into place in 1989.

Outside, the church is faced in white marble, and inside it is decorated with vast mosaics that took decades to complete. Beneath it is a crypt with a church dedicated to Holy Prince Lazar. With its plateau and park, the church is one of the most recognisable sights of Belgrade.', updated_at = now()
  where slug = 'hram-svetog-save' and description_sr = 'Jedna od najvećih pravoslavnih crkava na svetu, na Vračaru, sa raskošnim mozaicima u unutrašnjosti.';
update public.places set description_sr = 'Kula Gardoš, poznata i kao Kula Sibinjanin Janka, stoji na brdu Gardoš iznad Dunava, u starom jezgru Zemuna. Visoka je 36 metara i podignuta 1896. godine kao jedna od četiri Milenijumske kule, koje su ugarske vlasti sagradile na krajnjim tačkama kraljevstva u čast hiljadu godina od dolaska Mađara u Panoniju. Zemunska kula označavala je najjužniju tačku Ugarske.

Kula je sagrađena na ostacima srednjovekovne zemunske tvrđave, koja je vekovima čuvala ovaj prelaz preko Dunava. Narodni naziv duguje Janku Sibinjaninu, ugarskom vojskovođi Janošu Hunjadiju, koji je umro u Zemunu 1456. godine, posle odbrane Beograda od Turaka. Od svih Milenijumskih kula van današnje Mađarske, jedino je zemunska sačuvana.

Posle obnove, u kuli su galerija i postavka posvećena Milutinu Milankoviću, a sa vidikovca na vrhu pruža se pogled od 360 stepeni na Dunav, Zemun i Beograd. Do nje se stiže šetnjom kroz stare zemunske uličice.', description_en = 'Gardoš Tower, also known as the Tower of Sibinjanin Janko, stands on Gardoš hill above the Danube in the old centre of Zemun. It is 36 metres high and was built in 1896 as one of four Millennium Towers that the Hungarian authorities raised at the far corners of the kingdom to mark a thousand years since the Magyars settled in Pannonia. The Zemun tower marked Hungary''s southernmost point.

It was built on the remains of Zemun''s medieval fortress, which for centuries guarded this crossing of the Danube. Its popular name comes from Sibinjanin Janko, the Hungarian commander John Hunyadi, who died in Zemun in 1456 after defending Belgrade against the Ottomans. Of all the Millennium Towers outside present-day Hungary, only the Zemun tower survives.

After restoration, the tower houses a gallery and an exhibition on Milutin Milanković, and its viewing gallery gives a 360-degree view of the Danube, Zemun and Belgrade. It is reached on foot through the old lanes of Zemun.', updated_at = now()
  where slug = 'kula-gardos' and description_sr = 'Kula na brdu iznad starog Zemuna, sa pogledom na Dunav i Beograd. Ispod nje su uske ulice i riblji restorani na keju.';
update public.places set description_sr = 'Vinča – Belo brdo je arheološko nalazište na desnoj obali Dunava, u selu Vinča, oko 14 kilometara jugoistočno od centra Beograda. Ovde su ostaci najvećeg praistorijskog naselja u Srbiji i jednog od najznačajnijih neolitskih nalazišta u Evropi. Ime Belo brdo dobilo je po svetloj boji lesne terase na kojoj leži.

Naselje je postojalo u mlađem kamenom dobu, u 6. i 5. milenijumu pre nove ere, i po njemu je cela jedna praistorijska kultura jugoistočne Evrope nazvana vinčanska. Njeni ljudi su živeli u kućama od pletera i blata, bavili se zemljoradnjom, a za sobom su ostavili čuvene glinene figurine, posude i znakove urezane u keramiku.

Na nalazište je 1893. godine pažnju skrenuo geolog Jovan Žujović, a profesor Miloje Vasić je ovde 1908. godine započeo prva sistematska arheološka iskopavanja u Srbiji. Istraživanja traju i danas, a nalazište je delimično uređeno za posete.', description_en = 'Vinča – Belo Brdo is an archaeological site on the right bank of the Danube, in the village of Vinča, about 14 kilometres south-east of central Belgrade. It holds the remains of the largest prehistoric settlement in Serbia and one of the most important Neolithic sites in Europe. The name Belo Brdo ("White Hill") comes from the pale loess terrace on which it lies.

The settlement existed in the New Stone Age, in the 6th and 5th millennia BC, and a whole prehistoric culture of south-eastern Europe, the Vinča culture, is named after it. Its people lived in houses of wattle and daub and farmed the land, and they left behind famous clay figurines, vessels and signs incised into pottery.

The geologist Jovan Žujović drew attention to the site in 1893, and in 1908 Professor Miloje Vasić began the first systematic archaeological excavations in Serbia here. Research continues today, and the site is partly laid out for visitors.', updated_at = now()
  where slug = 'vinca-belo-brdo' and description_sr = 'Ostaci naselja starog oko 7.000 godina na obali Dunava, po kome je cela praistorijska vinčanska kultura dobila ime.';
update public.places set description_sr = 'Kosmaj je planina visoka 626 metara, oko 50 kilometara južno od Beograda, na severnom rubu Šumadije. Pokrivena je gustom listopadnom šumom i ima tri vrha, a zbog blizine grada omiljeno je izletište Beograđana.

Na Malom visu, jednom od vrhova, stoji Spomenik Kosmajskom partizanskom odredu, poznat i kao „Iskra slobode”. Podignut je 1971. godine u čast odreda koji je od 1941. do 1944. godine delovao na ovom području. Autori su vajar Vojin Stojić i arhitekta Gradimir Medaković. Spomenik čini pet betonskih krakova visokih 30 metara, koji simbolizuju ustaničku iskru, a između njih je kružni postament sa simbolom večne vatre.

Zbog visine i položaja na vrhu, spomenik se vidi iz daleka i postao je znak raspoznavanja kosmajskog kraja. Ubraja se među najpoznatije primere jugoslovenske spomeničke skulpture. Na Kosmaju su i manastiri Pavlovac i Tresije i spomen-kosturnica na Belom kamenu.', description_en = 'Kosmaj is a mountain 626 metres high, about 50 kilometres south of Belgrade, on the northern edge of Šumadija. It is covered in dense broadleaf forest and has three summits, and being so close to the city it is a favourite outing for people from Belgrade.

On Mali Vis, one of the summits, stands the Monument to the Kosmaj Partisan Detachment, also known as the "Spark of Freedom". It was built in 1971 to honour the detachment that fought in this area from 1941 to 1944. Its authors were the sculptor Vojin Stojić and the architect Gradimir Medaković. The monument is made of five concrete arms 30 metres high, symbolising the spark of the uprising, with a circular base between them bearing the symbol of an eternal flame.

Because of its height and hilltop position, the monument can be seen from afar and has become the landmark of the Kosmaj area. It ranks among the best-known examples of Yugoslav memorial sculpture. Kosmaj is also home to the Pavlovac and Tresije monasteries and the ossuary at Beli Kamen.', updated_at = now()
  where slug = 'kosmaj-vrh' and description_sr = 'Najviši vrh planine (626 m), u šumi, sa velikim spomenikom palim borcima Kosmajskog odreda iz Drugog svetskog rata. Do vrha vode šumske staze.';
update public.places set description_sr = 'Spomen-kosturnica na Belom kamenu nalazi se na šumskom putu ka vrhu Kosmaja. Podseća na boj na Kosmaju u decembru 1914. godine, koji se često smatra odlučujućim za ishod Kolubarske bitke.

U jesen 1914. godine austrougarska vojska pokrenula je novu ofanzivu na Srbiju i zauzela Beograd. Nova linija odbrane uspostavljena je na Kosmaju, pod komandom generala Mihaila Živkovića. Početkom decembra ovde su vođene žestoke borbe, često prsa u prsa, bajonetima i bombama, ali neprijatelj nije uspeo da probije srpske položaje. Ubrzo je usledila srpska kontraofanziva na Kolubari, a Beograd je oslobođen 15. decembra 1914. godine.

U kosturnici, sazidanoj od trajnog kamena, počivaju posmrtni ostaci srpskih vojnika poginulih u ovim borbama. Mesto je mirno i skriveno u šumi.', description_en = 'The ossuary at Beli Kamen stands on a forest road towards the summit of Kosmaj. It commemorates the battle of Kosmaj in December 1914, often considered decisive for the outcome of the Battle of Kolubara.

In the autumn of 1914 the Austro-Hungarian army launched a new offensive against Serbia and took Belgrade. A new line of defence was set up on Kosmaj under General Mihailo Živković. In early December fierce fighting took place here, often hand to hand, with bayonets and grenades, but the enemy could not break the Serbian positions. The Serbian counter-offensive on the Kolubara soon followed, and Belgrade was liberated on 15 December 1914.

The ossuary, built of durable stone, holds the remains of Serbian soldiers killed in these battles. It is a quiet place hidden in the forest.', updated_at = now()
  where slug = 'spomen-kosturnica-beli-kamen' and description_sr = 'Spomen-kosturnica kosmajskim borcima iz 1914. godine, na severnoj strani planine.';
update public.places set description_sr = 'Manastir Pavlovac, posvećen Svetom Nikoli, nalazi se na južnoj padini Kosmaja, u selu Koraćica. Ime je dobio po selu Pavlovci, u čijem se ataru nalazio do 1690. godine. Pripada Eparhiji šumadijskoj i spomenik je kulture od velikog značaja.

Podignut je po naredbi despota Stefana Lazarevića, a gradili su ga učenici Rada Borovića, despotovog dvorskog graditelja. U manastiru je despot 1425. godine izdao jednu povelju dubrovačkim trgovcima. Posle pada despotovine manastir je bio u ruševinama, obnovljen je u drugoj polovini 16. veka, a u turskim popisima beleži se sa četiri monaha.

U Pavlovcu je patrijarh Arsenije Čarnojević služio jednu od poslednjih liturgija pre Velike seobe Srba 1690. godine. Monasi nisu otišli sa narodom, pa su ih Turci pobili, a manastir spalili. Obnovljen je kasnije, a danas je aktivan.', description_en = 'Pavlovac Monastery, dedicated to Saint Nicholas, stands on the southern slope of Kosmaj in the village of Koraćica. It is named after the village of Pavlovci, on whose land it stood until 1690. It belongs to the Eparchy of Šumadija and is a cultural monument of great importance.

It was built on the orders of Despot Stefan Lazarević by pupils of Rade Borović, the despot''s court builder. In 1425 the despot issued a charter to merchants from Dubrovnik at the monastery. After the fall of the Despotate it lay in ruins, was restored in the second half of the 16th century, and appears in Ottoman censuses with four monks.

At Pavlovac, Patriarch Arsenije Čarnojević celebrated one of his last liturgies before the Great Migration of the Serbs in 1690. The monks did not leave with the people, and the Ottomans killed them and burned the monastery. It was later rebuilt and is active today.', updated_at = now()
  where slug = 'manastir-pavlovac' and description_sr = 'Srednjovekovni manastir na istočnoj padini Kosmaja, mirno mesto u šumi.';
update public.places set description_sr = 'Oplenac je brdo iznad Topole na kome se nalazi Zadužbina kralja Petra I: crkva Svetog Đorđa, mauzolej dinastije Karađorđević, sa kraljevskim vinogradima, vinarijom i kućama. Ime brda potiče od oplena, drvenih delova volovskih kola koji su se pravili od hrasta i cera, kojima je brdo nekada bilo pokriveno.

Kralj Petar I izabrao je 1903. godine vrh Oplenca, na 337 metara, za svoju zadužbinu. Gradnja crkve po projektu arhitekte Koste J. Jovanovića počela je 1910. godine; prekinuli su je balkanski ratovi i Prvi svetski rat, pa je završena tek 1930. godine, pod kraljem Aleksandrom. Crkva je spolja obložena belim mermerom sa Venčaca, a unutrašnjost je gotovo u celini prekrivena mozaicima koji prenose freske iz srpskih srednjovekovnih manastira.

U crkvi i kripti sahranjeni su vožd Karađorđe, kralj Petar I, kralj Aleksandar i drugi članovi kraljevske porodice. U podnožju brda, u Topoli, nalaze se ostaci Karađorđevog grada sa konakom.', description_en = 'Oplenac is a hill above Topola that holds the Foundation of King Petar I: the Church of Saint George, mausoleum of the Karađorđević dynasty, together with the royal vineyards, winery and houses. The name comes from "oplen", the wooden parts of ox carts once made from the oak and Turkey oak that covered the hill.

In 1903 King Petar I chose the top of Oplenac, at 337 metres, for his foundation. Building of the church, designed by the architect Kosta J. Jovanović, began in 1910; it was interrupted by the Balkan Wars and the First World War, and finished only in 1930, under King Aleksandar. The church is faced outside with white marble from Venčac, and its interior is almost entirely covered with mosaics reproducing frescoes from Serbian medieval monasteries.

Karađorđe, leader of the First Serbian Uprising, King Petar I, King Aleksandar and other members of the royal family are buried in the church and its crypt. At the foot of the hill, in Topola, are the remains of Karađorđe''s town with his residence.', updated_at = now()
  where slug = 'oplenac' and description_sr = 'Zadužbina kralja Petra I na brdu iznad Topole: crkva Svetog Đorđa sa mozaicima i grobnicom dinastije Karađorđević, okružena vinogradima.';

-- Photos
update public.places set image_url = '/images/places/banjska-stena-2.jpg', image_credit = 'Foto: Gorana Gomirac (VMRS), CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'banjska-stena' and coalesce(image_url, '') in ('', '/images/places/banjska-stena.jpg');
update public.places set image_url = '/images/places/perucacko-jezero-2.jpg', image_credit = 'Foto: Aleksandar Cocek, CC BY-SA 2.0, Flickr'
  where slug = 'perucacko-jezero' and coalesce(image_url, '') in ('', '/images/places/perucacko-jezero.jpg');
update public.places set image_url = '/images/places/zaovinsko-jezero-2.jpg', image_credit = 'Foto: Earlywho, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'zaovinsko-jezero' and coalesce(image_url, '') in ('', '/images/places/zaovinsko-jezero.jpg');
update public.places set image_url = '/images/places/kucica-na-drini-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'kucica-na-drini' and coalesce(image_url, '') in ('', '/images/places/kucica-na-drini.jpg');
update public.places set image_url = '/images/places/vrelo-perucac-2.jpg', image_credit = 'Foto: TarjaMitrovic, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'vrelo-perucac' and coalesce(image_url, '') in ('', '/images/places/vrelo-perucac.jpg');
update public.places set image_url = '/images/places/manastir-raca-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'manastir-raca' and coalesce(image_url, '') in ('', '/images/places/manastir-raca.jpg');
update public.places set image_url = '/images/places/stecci-mramorje-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'stecci-mramorje' and coalesce(image_url, '') in ('', '/images/places/stecci-mramorje.jpg');
update public.places set image_url = '/images/places/vidikovac-oslusa-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'vidikovac-oslusa' and coalesce(image_url, '') in ('', '/images/places/vidikovac-oslusa.jpg');
update public.places set image_url = '/images/places/vidikovac-crnjeskovo-2.jpg', image_credit = 'Foto: Vladimir Mijailović, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'vidikovac-crnjeskovo' and coalesce(image_url, '') in ('', '/images/places/vidikovac-crnjeskovo.jpg');
update public.places set image_url = '/images/places/biljeska-stena-2.jpg', image_credit = 'Foto: Bojana Stulic, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'biljeska-stena' and coalesce(image_url, '') in ('', '/images/places/biljeska-stena.jpg');
update public.places set image_url = '/images/places/vidikovac-sokolarica-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'vidikovac-sokolarica' and coalesce(image_url, '') in ('', '/images/places/vidikovac-sokolarica.jpg');
update public.places set image_url = '/images/places/zboriste-2.jpg', image_credit = 'Foto: Гојко031, CC BY 3.0, Wikimedia Commons'
  where slug = 'zboriste' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/staza-mitrovac-banjska-stena-2.jpg', image_credit = 'Foto: Vladimir Mijailović, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'staza-mitrovac-banjska-stena' and coalesce(image_url, '') in ('', '/images/places/staza-mitrovac-banjska-stena.jpg');
update public.places set image_url = '/images/places/staza-sedaljka-banjska-stena-2.jpg', image_credit = 'Foto: Gzanag, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'staza-sedaljka-banjska-stena' and coalesce(image_url, '') in ('', '/images/places/staza-sedaljka-banjska-stena.jpg');
update public.places set image_url = '/images/places/staza-kaludjerske-bare-raca-2.jpg', image_credit = 'Foto: Vesna Mijailović, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'staza-kaludjerske-bare-raca' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/staza-kaludjerske-bare-zboriste-2.jpg', image_credit = 'Foto: Гојко031, CC BY 3.0, Wikimedia Commons'
  where slug = 'staza-kaludjerske-bare-zboriste' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/staza-kaludjerske-bare-jarevac-2.jpg', image_credit = 'Foto: Bnikolic.092, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'staza-kaludjerske-bare-jarevac' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/drvengrad-2.jpg', image_credit = 'Foto: young shanahan, CC BY 2.0, Flickr'
  where slug = 'drvengrad' and coalesce(image_url, '') in ('', '/images/places/drvengrad.jpg');
update public.places set image_url = '/images/places/sarganska-osmica-2.jpg', image_credit = 'Foto: Fortunato32, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'sarganska-osmica' and coalesce(image_url, '') in ('', '/images/places/sarganska-osmica.jpg');
update public.places set image_url = '/images/places/krst-osmice-2.jpg', image_credit = 'Foto: Гојко031, CC BY 3.0, Wikimedia Commons'
  where slug = 'krst-osmice' and coalesce(image_url, '') in ('', '/images/places/krst-osmice.jpg');
update public.places set image_url = '/images/places/most-visegrad-2.jpg', image_credit = 'Foto: Jocelyn Erskine-Kellie, CC BY-SA 2.0, Flickr'
  where slug = 'most-visegrad' and coalesce(image_url, '') in ('', '/images/places/most-visegrad.jpg');
update public.places set image_url = '/images/places/andricgrad-2.jpg', image_credit = 'Foto: Branevgd, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'andricgrad' and coalesce(image_url, '') in ('', '/images/places/andricgrad.jpg');
update public.places set image_url = '/images/places/zlatiborsko-jezero-2.jpg', image_credit = 'Foto: Bukephalos, javno dobro, Wikimedia Commons'
  where slug = 'zlatiborsko-jezero' and coalesce(image_url, '') in ('', '/images/places/zlatiborsko-jezero.jpg');
update public.places set image_url = '/images/places/gold-gondola-2.jpg', image_credit = 'Foto: Shixart1985, CC BY 2.0, Wikimedia Commons'
  where slug = 'gold-gondola' and coalesce(image_url, '') in ('', '/images/places/gold-gondola.jpg');
update public.places set image_url = '/images/places/tornik-2.jpg', image_credit = 'Foto: Pears34love, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'tornik' and coalesce(image_url, '') in ('', '/images/places/tornik.jpg');
update public.places set image_url = '/images/places/stopica-pecina-2.jpg', image_credit = 'Foto: Lukder, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'stopica-pecina' and coalesce(image_url, '') in ('', '/images/places/stopica-pecina.jpg');
update public.places set image_url = '/images/places/sirogojno-2.jpg', image_credit = 'Foto: WhiteWriter, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'sirogojno' and coalesce(image_url, '') in ('', '/images/places/sirogojno.jpg');
update public.places set image_url = '/images/places/potpecka-pecina-2.jpg', image_credit = 'Foto: Михаило Јовановић, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'potpecka-pecina' and coalesce(image_url, '') in ('', '/images/places/potpecka-pecina.jpg');
update public.places set image_url = '/images/places/uzicki-grad-2.jpg', image_credit = 'Foto: BrankaVV, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'uzicki-grad' and coalesce(image_url, '') in ('', '/images/places/uzicki-grad.jpg');
update public.places set image_url = '/images/places/cigota-2.jpg', image_credit = 'Foto: Svjetlopis, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'cigota' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/pancicev-vrh-2.jpg', image_credit = 'Foto: Ratko Bozovic, CC BY 2.0, Wikimedia Commons'
  where slug = 'pancicev-vrh' and coalesce(image_url, '') in ('', '/images/places/pancicev-vrh.jpg');
update public.places set image_url = '/images/places/ski-centar-kopaonik-2.jpg', image_credit = 'Foto: Mister No, CC BY 3.0, Wikimedia Commons'
  where slug = 'ski-centar-kopaonik' and coalesce(image_url, '') in ('', '/images/places/ski-centar-kopaonik.jpg');
update public.places set image_url = '/images/places/nebeske-stolice-2.jpg', image_credit = 'Foto: Misa.stefanovic.07, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'nebeske-stolice' and coalesce(image_url, '') in ('', '/images/places/nebeske-stolice.jpg');
update public.places set image_url = '/images/places/studenica-2.jpg', image_credit = 'Foto: BrankaVV, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'studenica' and coalesce(image_url, '') in ('', '/images/places/studenica.jpg');
update public.places set image_url = '/images/places/kablar-2.jpg', image_credit = 'Foto: Vladimir Mijailović, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'kablar' and coalesce(image_url, '') in ('', '/images/places/kablar.jpg');
update public.places set image_url = '/images/places/manastir-blagovestenje-2.jpg', image_credit = 'Foto: BrankaVV, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'manastir-blagovestenje' and coalesce(image_url, '') in ('', '/images/places/manastir-blagovestenje.jpg');
update public.places set image_url = '/images/places/manastir-stjenik-2.jpg', image_credit = 'Foto: Ванилица, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'manastir-stjenik' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/jezero-meduvrsje-2.jpg', image_credit = 'Foto: BrankaVV, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'jezero-meduvrsje' and coalesce(image_url, '') in ('', '/images/places/jezero-meduvrsje.jpg');
update public.places set image_url = '/images/places/ovcar-banja-2.jpg', image_credit = 'Foto: AirWolf, CC BY-SA 4.0, Wikimedia Commons'
  where slug = 'ovcar-banja' and coalesce(image_url, '') in ('', '/images/places/ovcar-banja.jpg');
update public.places set image_url = '/images/places/ski-centar-jahorina-2.jpg', image_credit = 'Foto: vladotesanovic, CC BY 2.0, Flickr'
  where slug = 'ski-centar-jahorina' and coalesce(image_url, '') in ('', '/images/places/ski-centar-jahorina.jpg');
update public.places set image_url = '/images/places/bascarsija-2.jpg', image_credit = 'Foto: Inkey, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'bascarsija' and coalesce(image_url, '') in ('', '/images/places/bascarsija.jpg');
update public.places set image_url = '/images/places/vrelo-bosne-2.jpg', image_credit = 'Foto: Goran Has, CC BY 2.0, Flickr'
  where slug = 'vrelo-bosne' and coalesce(image_url, '') in ('', '/images/places/vrelo-bosne.jpg');
update public.places set image_url = '/images/places/avalski-toranj-2.jpg', image_credit = 'Foto: Ivan Radic, CC BY 2.0, Flickr'
  where slug = 'avalski-toranj' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/smederevska-tvrdjava-2.jpg', image_credit = 'Foto: Mihailo Fostikov, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'smederevska-tvrdjava' and coalesce(image_url, '') in ('', '/images/places/smederevska-tvrdjava.jpg');
update public.places set image_url = '/images/places/hram-svetog-save-2.jpg', image_credit = 'Foto: Mario T., CC BY-SA 2.0, Flickr'
  where slug = 'hram-svetog-save' and coalesce(image_url, '') in ('', '/images/places/hram-svetog-save.jpg');
update public.places set image_url = '/images/places/vinca-belo-brdo-2.jpg', image_credit = 'Foto: Sanja2509, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'vinca-belo-brdo' and coalesce(image_url, '') in ('', '');
update public.places set image_url = '/images/places/manastir-pavlovac-2.jpg', image_credit = 'Foto: Dragica Žolnaj, CC BY-SA 3.0, Wikimedia Commons'
  where slug = 'manastir-pavlovac' and coalesce(image_url, '') in ('', '/images/places/manastir-pavlovac.jpg');
