-- 0050: fewer, bigger destinations (owner's decision, 11 Dec 2026)
--   Kosmaj            → Okolina Beograda   (id beograd)
--   Novi Sad          → Fruška Gora i Novi Sad (id fruska-gora)
--   Mokra Gora, Drina → Tara i Mokra Gora  (id tara)
--   Valjevo           → Divčibare i Valjevo (id divcibare)
--   Čačak             → Čačak i Guča, Golija → Golija i Ivanjica (renamed only)
-- Houses and places move to the bigger destination, then the old ones are deleted. Old links keep
-- working: the site sends /destinacije/kosmaj etc. to the new page (MERGED_DESTINATIONS in
-- lib/destinations.ts). Every destination that stays gets a photo and a story; Durmitor and Vlasina
-- (no houses yet, hidden on the site) get one too. Photos: public/images/destinations/ (cacak.jpg,
-- vlasina.jpg), credits in PHOTO_CREDITS.md.
-- Safe to run twice.

-- 1. Move houses and places ------------------------------------------------------------------
update public.houses set destination_id = 'beograd' where destination_id = 'kosmaj';
update public.houses set destination_id = 'fruska-gora' where destination_id = 'novi-sad';
update public.houses set destination_id = 'tara' where destination_id in ('mokra-gora', 'drina');
update public.houses set destination_id = 'divcibare' where destination_id = 'valjevo';

update public.places set destination_id = 'beograd' where destination_id = 'kosmaj';
update public.places set destination_id = 'fruska-gora' where destination_id = 'novi-sad';
update public.places set destination_id = 'tara' where destination_id in ('mokra-gora', 'drina');
update public.places set destination_id = 'divcibare' where destination_id = 'valjevo';

-- 2. Delete the merged destinations (nothing points at them any more) --------------------------
delete from public.destinations d
  where d.id in ('kosmaj', 'novi-sad', 'mokra-gora', 'drina', 'valjevo')
    and not exists (select 1 from public.houses h where h.destination_id = d.id);

-- 3. Names, photos, stories --------------------------------------------------------------------

-- Okolina Beograda (keeps its Unsplash photo of the Church of Saint Sava; centre = middle of its houses)
update public.destinations set
  name = 'Okolina Beograda',
  tagline_sr = 'Kosmaj, Dunav i Grocka: priroda na sat vremena od grada',
  tagline_en = 'Kosmaj, the Danube and Grocka: countryside within an hour of the city',
  story_sr = 'Za vikend u prirodi ne mora se daleko. Oko Beograda su šumoviti Kosmaj, Dunav sa sojenicama i vinogradima oko Grocke i mirna sela Barajeva i Sopota, a do svega se iz grada stiže za sat vremena ili manje.

Kosmaj je niska planina od 626 metara između Sopota i Mladenovca, prekrivena hrastom i bukvom, sa obeleženim stazama, velikim spomenikom na vrhu i manastirima Tresije i Pavlovac. Na Dunavu se leti kupa, peca i vozi čamac, a Grocka ima staru čaršiju i vinograde na brdima iznad reke.

Za izlet su tu Avala sa tornjem, Smederevska tvrđava i Oplenac u Topoli. Kuće su u vikend naseljima i selima oko grada, sa dvorištem, bazenom ili rekom, a opet dovoljno blizu da se u Beograd stigne za večeru.',
  story_en = 'A weekend in nature doesn''t have to mean a long drive. Around Belgrade lie wooded Mount Kosmaj, the Danube with its stilt houses and the vineyards around Grocka, and the quiet villages of Barajevo and Sopot, all within an hour of the city.

Kosmaj is a low mountain of 626 metres between Sopot and Mladenovac, covered in oak and beech, with marked trails, a large memorial on the summit and the Tresije and Pavlovac monasteries. On the Danube people swim, fish and take boats out in summer, and Grocka has an old bazaar street and vineyards on the hills above the river.

Mount Avala with its tower, Smederevo Fortress and Oplenac in Topola make good day trips. Houses are in weekend settlements and villages around the city, with a garden, a pool or the river, yet close enough to be in Belgrade for dinner.'
  where id = 'beograd';

-- Fruška Gora i Novi Sad (keeps its Unsplash lavender photo; centre Iriški venac from 0048)
update public.destinations set
  name = 'Fruška Gora i Novi Sad',
  tagline_sr = 'Nacionalni park nad Dunavom, manastiri, vinogradi i Novi Sad',
  tagline_en = 'A national park above the Danube, with monasteries, vineyards and Novi Sad',
  story_sr = 'Fruška gora je niska, šumovita planina u Sremu, uz desnu obalu Dunava, i najstariji nacionalni park u Srbiji, proglašen 1960. godine. Najviši vrh, Crveni čot, ima samo 539 metara, pa su staze blage i dobre za celu porodicu. U šumama lipe, hrasta i bukve krije se šesnaest manastira, među njima Krušedol, Novo Hopovo, Grgeteg i Velika Remeta, zbog čega je zovu i „srpska Sveta Gora”.

Južne padine su pod vinogradima. Sremski Karlovci su barokni gradić sa vinarijama i bermetom, a vina se probaju i u Irigu, Neradinu i okolnim selima. Za šetnju i pogled tu su Iriški venac, Stražilovo i Popovica, a za odmor u toploj vodi banja Vrdnik.

Na severnoj strani, preko Dunava, je Novi Sad: pešački centar sa Zmaj Jovinom ulicom i Trgom slobode, kej i plaža Štrand, a iznad reke Petrovaradinska tvrđava sa satom čije kazaljke idu obrnuto. Kuće su u selima na obroncima planine, uz Dunav i na obodu Novog Sada, a Beograd je na oko sat vremena vožnje.',
  story_en = 'Fruška Gora is a low, wooded mountain in Srem, on the right bank of the Danube, and the oldest national park in Serbia, declared in 1960. Its highest peak, Crveni Čot, is only 539 metres high, so the trails are gentle and good for the whole family. Hidden in its lime, oak and beech forests are sixteen monasteries, among them Krušedol, Novo Hopovo, Grgeteg and Velika Remeta, which is why it is also called "the Serbian Mount Athos".

The southern slopes are covered in vineyards. Sremski Karlovci is a small baroque town with wineries and bermet, a local dessert wine, and there are more wines to taste in Irig, Neradin and the villages around. For walks and views there are Iriški Venac, Stražilovo and Popovica, and for a soak in warm water the spa at Vrdnik.

On the north side, across the Danube, is Novi Sad: a pedestrian centre with Zmaj Jovina Street and Liberty Square, the quay and Štrand beach, and above the river Petrovaradin Fortress with its clock whose hands run backwards. Houses are in the villages on the slopes, along the Danube and on the edge of Novi Sad, and Belgrade is about an hour away by car.'
  where id = 'fruska-gora';

-- Tara i Mokra Gora (keeps its Unsplash photo; centre = middle of its houses)
update public.destinations set
  name = 'Tara i Mokra Gora',
  tagline_sr = 'Nacionalni park, kanjon Drine, Šarganska osmica i Drvengrad',
  tagline_en = 'A national park, the Drina canyon, the Šargan Eight railway and Drvengrad',
  story_sr = 'Tara je planina na zapadu Srbije, uz granicu sa Bosnom, i nacionalni park od 1981. godine. Prekrivena je gustim šumama smrče, jele i bukve, a ovde raste i Pančićeva omorika, drvo koje živi samo u ovom kraju.

Najveći doživljaj su vidikovci nad kanjonom Drine: Banjska stena, Kozja stena, Bilješka stena. Ispod njih se pruža Perućačko jezero, a nedaleko su tirkizno Zaovinsko jezero i Kućica na Drini kod Bajine Bašte. Leti se kupa, plovi i pešači obeleženim stazama; zimi je tiho, snežno i savršeno za odmor uz kamin.

Na jugu, između Tare i Zlatibora, je dolina Mokre Gore sa Šarganskom osmicom, muzejskom prugom koja se penje kroz tunele u obliku osmice, i Drvengradom, drvenim selom Emira Kusturice na Mećavniku. Kuće su oko Kaluđerskih bara i Mitrovca, u Kremnima i u Mokroj Gori, a od jednog do drugog kraja stiže se za pola sata. Za izlet je tu i Višegrad sa mostom na Drini.',
  story_en = 'Tara is a mountain in western Serbia, on the border with Bosnia, and a national park since 1981. It is covered in dense spruce, fir and beech forest, and is home to the Serbian spruce, a tree that grows only in this region.

The highlight is the viewpoints over the Drina canyon: Banjska Stena, Kozja Stena, Bilješka Stena. Below them lies Lake Perućac, and the turquoise Lake Zaovine and the little House on the Drina near Bajina Bašta are close by. In summer people swim, take boat trips and hike the marked trails; in winter it is quiet, snowy and perfect for a break by the fireplace.

To the south, between Tara and Zlatibor, lies the Mokra Gora valley with the Šargan Eight, a heritage railway that climbs through tunnels in a figure of eight, and Drvengrad, the wooden village Emir Kusturica built on Mećavnik hill. Houses are around Kaluđerske Bare and Mitrovac, in Kremna and in Mokra Gora, all within half an hour of each other. Višegrad and its bridge on the Drina make a good day trip.'
  where id = 'tara';

-- Divčibare i Valjevo (keeps its Unsplash photo; centre = middle of its houses)
update public.destinations set
  name = 'Divčibare i Valjevo',
  tagline_sr = 'Plato među borovima, vodopadi i stara valjevska čaršija',
  tagline_en = 'A plateau among pine trees, waterfalls and Valjevo''s old bazaar',
  story_sr = 'Divčibare su planinski plato na Maljenu, na oko 1.000 metara, sa pašnjacima, borovim šumama i blagim usponima, idealnim za porodice i šetnje bez napora. U okolini su vidikovci Crni vrh i Ljuti krš, vodopadi Skakalo i Skakavci i mala jezera, a zimi radi malo skijalište za decu i početnike.

Ispod planine je Valjevo, grad na Kolubari. Njegovo srce je Tešnjar, stara čaršija sa kaldrmom, zanatskim radnjama i kafanama, a nedaleko su Muselimov konak i kula Nenadovića. Reka Gradac, jedna od najčistijih u Srbiji, teče kroz kanjon sa pešačkom stazom, a blizu su Petnička pećina i Brankovina.

Kuće su na obroncima Maljena i u selima oko Valjeva, a od Divčibara do grada ima oko 40 minuta vožnje. Za izlet su tu i manastiri Ćelije i Lelić, a Beograd je na oko sat i po vožnje.',
  story_en = 'Divčibare is a mountain plateau on Mount Maljen, at about 1,000 metres, with meadows, pine forests and gentle climbs that are ideal for families and easy walks. Around it are the Crni Vrh and Ljuti Krš viewpoints, the Skakalo and Skakavci waterfalls and small lakes, and in winter a small ski area for children and beginners.

Below the mountain lies Valjevo, a town on the Kolubara river. Its heart is Tešnjar, an old bazaar quarter with cobbled streets, craft shops and taverns, and the Muselim''s Residence and the Nenadović Tower are close by. The Gradac river, one of the cleanest in Serbia, runs through a canyon with a footpath, and Petnica Cave and Brankovina are nearby.

Houses are on the slopes of Maljen and in the villages around Valjevo, and the drive from Divčibare to the town takes about 40 minutes. The Ćelije and Lelić monasteries make good day trips, and Belgrade is about an hour and a half away.'
  where id = 'divcibare';

-- Čačak i Guča (new photo: West Morava meander)
update public.destinations set
  name = 'Čačak i Guča',
  image_url = '/images/destinations/cacak.jpg',
  tagline_sr = 'Ovčarsko-kablarska klisura, manastiri, Dragačevo i Sabor trubača',
  tagline_en = 'The Ovčar-Kablar gorge, monasteries, Dragačevo and the trumpet festival',
  story_sr = 'Okolina Čačka je kraj blagih brda, voćnjaka i manastira. Najlepši deo je Ovčarsko-kablarska klisura, gde Zapadna Morava pravi čuvene meandre između planina Ovčar i Kablar. U klisuri je desetak manastira, zbog čega je zovu „srpska Sveta Gora”, a u njenom srcu je Ovčar Banja sa toplim izvorima.

Južno od Čačka je Dragačevo, kraj brda i šljivika, sa Gučom, gde se svakog avgusta održava Sabor trubača, najpoznatiji festival trubača na svetu. Van festivala sela su mirna, a domaćini su poznati po rakiji i domaćoj kuhinji.

Za šetnju i pogled tu su vidikovac na Kablaru, planina Jelica i manastir Stjenik. Kuće su u selima oko Čačka i po brdima Dragačeva, a odavde se lako stiže i do Arilja, Ivanjice i Zlatibora.',
  story_en = 'The area around Čačak is a land of gentle hills, orchards and monasteries. Its finest part is the Ovčar-Kablar gorge, where the West Morava winds in famous meanders between Mount Ovčar and Mount Kablar. The gorge has about ten monasteries and is called "the Serbian Mount Athos", and at its heart is Ovčar Banja with its hot springs.

South of Čačak lies Dragačevo, a land of hills and plum orchards, with Guča, which hosts the Trumpet Festival every August, the best-known brass band festival in the world. Outside the festival the villages are quiet, and the hosts are known for their rakija and home cooking.

For walks and views there are the viewpoint on Kablar, Mount Jelica and Stjenik Monastery. Houses are in the villages around Čačak and on the hills of Dragačevo, and Arilje, Ivanjica and Zlatibor are easy to reach from here.'
  where id = 'cacak';

-- Golija i Ivanjica (photo and story from 0048)
update public.destinations set name = 'Golija i Ivanjica' where id = 'golija';

-- Durmitor (no houses yet; keeps its Unsplash photo)
update public.destinations set
  tagline_sr = 'Glečerska jezera, kanjon Tare i vrhovi iznad Žabljaka',
  tagline_en = 'Glacial lakes, the Tara canyon and the peaks above Žabljak',
  story_sr = 'Durmitor je planinski masiv na severu Crne Gore i nacionalni park pod zaštitom UNESCO-a. Iznad Žabljaka, najvišeg grada na Balkanu, dižu se vrhovi preko 2.000 metara, sa Bobotovim kukom na 2.523 metra, a između njih su glečerska jezera, od kojih je najpoznatije Crno jezero.

Uz planinu je kanjon reke Tare, najdublji u Evropi, preko kog vodi most na Đurđevića Tari. Leti se pešači, vozi bicikl i spušta Tarom na raftingu, a zimi se skija na Savinom kuku i Štuocu.

Za prelazak granice ponesite pasoš ili ličnu kartu. Iz Beograda se do Žabljaka stiže za oko sedam sati vožnje.',
  story_en = 'Durmitor is a mountain range in northern Montenegro and a UNESCO-listed national park. Above Žabljak, the highest town in the Balkans, rise peaks of over 2,000 metres, with Bobotov Kuk at 2,523 metres, and between them lie glacial lakes, the best known being the Black Lake.

Beside the mountain runs the canyon of the Tara river, the deepest in Europe, crossed by the bridge at Đurđevića Tara. In summer people hike, cycle and raft down the Tara; in winter they ski on Savin Kuk and Štuoc.

Bring your passport or ID for the border. Žabljak is about a seven-hour drive from Belgrade.'
  where id = 'durmitor';

-- Vlasina (no houses yet; was a drawing, now a photo of the lake)
update public.destinations set
  image_url = '/images/destinations/vlasina.jpg',
  tagline_sr = 'Najviše jezero Srbije, sa plutajućim ostrvima i borovim šumama',
  tagline_en = 'Serbia''s highest lake, with floating islands and pine forests',
  story_sr = 'Vlasinsko jezero je na jugoistoku Srbije, kod Surdulice, na 1.213 metara nadmorske visine, i najviše je veće jezero u zemlji. Nastalo je sredinom 20. veka potapanjem tresetišta, a delovi treseta i danas plutaju po vodi kao mala ostrva koja vetar pomera s kraja na kraj.

Oko jezera su pašnjaci, borove šume i mala vikend naselja. Leti se kupa, peca i vozi bicikl oko obale, a zbog visine je i u najtoplijim danima prijatno sveže. Zimi jezero često zaledi i kraj postaje tih i snežan.

Ovo je mirno mesto za odmor daleko od gužve, oko četiri sata vožnje od Beograda.',
  story_en = 'Lake Vlasina is in south-eastern Serbia, near Surdulica, at 1,213 metres above sea level, and is the highest large lake in the country. It was made in the mid-20th century by flooding a peat bog, and pieces of peat still float on the water as small islands that the wind moves from one shore to the other.

Around the lake are meadows, pine forests and small weekend settlements. In summer people swim, fish and cycle around the shore, and thanks to the altitude it stays pleasantly cool even on the hottest days. In winter the lake often freezes and the area turns quiet and snowy.

It is a peaceful place for a break far from the crowds, about four hours'' drive from Belgrade.'
  where id = 'vlasina';
