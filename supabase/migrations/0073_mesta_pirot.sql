-- 0073: places for the destination "Pirot i Stara planina" (20 Dec 2026)
-- Checked every house (published and hidden) and every destination for nearby places.
-- The only real gap: the new destination "pirot" (0070) had no places of its own, and Vila TiM u Dolini Mira
-- (Sukovo) showed only Jerma gorge and Poganovo. Other short lists (Trest, Luna kuća, Vila Avramović, Merlin House,
-- Tošanić) are short because the drives are long – the places exist.
-- Pins: Wikidata / sr.wikipedia. Rosomač: pin at the village, the canyon is beside it.
-- Photos: chosen by the owner on 20 Dec 2026 from Wikimedia Commons (public/images/places/<slug>.jpg, credits in PHOTO_CREDITS.md).
-- After running: admin → Mesta → measure travel times.
-- Safe to run twice: a place whose slug already exists is skipped.

insert into public.places
  (slug, name_sr, name_en, kind, importance, lat, lng, description_sr, description_en, destination_id, link_url, route, route_km, route_source, image_url, image_credit)
values
  ('manastir-sukovo', 'Manastir Sukovo', 'Sukovo Monastery', 'monastery', 2, 43.04276, 22.66483, 'Manastir Sukovo se nalazi 18 kilometara istočno od Pirota, kod sela Sukova, na desnoj obali reke Jerme, u podnožju brda Carev kamen. Crkva je posvećena Uspenju Presvete Bogorodice, a manastir pripada Eparhiji niškoj i spomenik je kulture od velikog značaja.

Manastir je kroz vekove više puta rušen i obnavljan. Današnja crkva podignuta je od 1857. do 1859. godine, prema predanju zahvaljujući pirotskom begu Sali-begu, kao zahvalnost za ozdravljenje sina, a oslikana je 1869. godine. Mirno mesto pored reke, lepo za kratku šetnju.', 'Sukovo Monastery lies 18 kilometres east of Pirot, near the village of Sukovo, on the right bank of the Jerma river at the foot of the hill called Carev Kamen. Its church is dedicated to the Dormition of the Mother of God; the monastery belongs to the Eparchy of Niš and is a cultural monument of great importance.

Over the centuries the monastery was destroyed and rebuilt several times. Today''s church was built between 1857 and 1859 – according to tradition thanks to Sali-beg of Pirot, in gratitude for his son''s recovery – and painted in 1869. It is a quiet place by the river, nice for a short walk.', 'pirot', '', null, null, '', '/images/places/manastir-sukovo.jpg', 'Foto: Misa.stefanovic.07, CC BY-SA 4.0, Wikimedia Commons'),
  ('pirotski-grad', 'Pirotski grad (Momčilov grad)', 'Pirot Fortress', 'fortress', 3, 43.15908, 22.58141, 'Pirotski grad, poznat i kao Momčilov grad ili Kale, tvrđava je na obali Nišave u samom Pirotu. Na ovom mestu je još u rimsko doba stajalo utvrđenje Turres, koje je čuvalo veliki put Via Militaris od Beograda do Carigrada. Srednjovekovno utvrđenje podignuto je za vreme kneza Lazara, a tvrđava je vojsci služila sve do prve polovine 20. veka.

Grad ima Gornji, Srednji i Donji deo, sa kulama i bedemima koji su dobro očuvani. Arheolozi su ovde pronašli tragove naselja starog oko 5.000 godina. Tvrđava je spomenik kulture od velikog značaja, a sa nje se pruža lep pogled na Pirot i dolinu Nišave.', 'Pirot Fortress, also called Momčilov Grad or Kale, stands on the bank of the Nišava in the town of Pirot. In Roman times the fort of Turres stood here, guarding the great Via Militaris road from Belgrade to Constantinople. The medieval fortress was built under Prince Lazar, and it was used by the army until the first half of the 20th century.

The fortress has an Upper, Middle and Lower town, with well-preserved towers and walls. Archaeologists have found traces of a settlement about 5,000 years old here. It is a cultural monument of great importance, with a fine view over Pirot and the Nišava valley.', 'pirot', '', null, null, '', '/images/places/pirotski-grad.jpg', 'Foto: BuhaM, CC BY-SA 4.0, Wikimedia Commons'),
  ('manastir-temska', 'Manastir Temska', 'Temska Monastery', 'monastery', 2, 43.26852, 22.56132, 'Manastir Svetog Đorđa u Temskoj nalazi se dvadesetak kilometara od Pirota, na putu prema Toplom Dolu, na levoj obali reke Temštice, u podnožju brda. Podignut je u 14. veku i od 1948. godine je spomenik kulture od velikog značaja.

Crkva ima osnovu upisanog krsta i osmostranu kupolu i jedna je od najstarijih crkava ovog tipa, građena u moravskom stilu. Unutrašnjost je oslikana u dva navrata, prvi put 1576. godine. Danas je ovo ženski manastir. Lako se obilazi usput, na putu ka Staroj planini.', 'The Monastery of St George at Temska lies about twenty kilometres from Pirot, on the road to Topli Do, on the left bank of the Temštica river at the foot of a hill. It was built in the 14th century and has been a cultural monument of great importance since 1948.

The church has an inscribed-cross plan with an octagonal dome and is one of the oldest churches of this type, built in the Morava style. Its interior was painted in two phases, the first in 1576. Today it is a convent. It is easy to visit on the way to Stara Planina.', 'pirot', '', null, null, '', '/images/places/manastir-temska.jpg', 'Foto: Marko Osmanović, CC BY 4.0, Wikimedia Commons'),
  ('zavojsko-jezero', 'Zavojsko jezero', 'Lake Zavoj', 'lake', 3, 43.24220, 22.67089, 'Zavojsko jezero se nalazi oko 17 kilometara severno od Pirota, na reci Visočici, između Stare planine i Vidliča. Nastalo je 1963. godine, kada je ogromno klizište sa padina Stare planine zatrpalo dolinu i napravilo prirodnu branu, a jezero je potopilo selo Zavoj, po kome je dobilo ime. Prirodnu branu je kasnije zamenila brana hidroelektrane.

Jezero je okruženo planinama i retko naseljenim selima, kao što su Pakleštica, Bela i Gostuša, pa je ovde mirno i zeleno. Omiljeno je izletište Piroćanaca i Nišlija, za šetnju, pecanje i odmor uz vodu.', 'Lake Zavoj lies about 17 kilometres north of Pirot, on the Visočica river, between Stara Planina and Vidlič. It was formed in 1963, when a huge landslide from the slopes of Stara Planina blocked the valley and made a natural dam; the lake flooded the village of Zavoj, which gave it its name. The natural dam was later replaced by a hydroelectric dam.

The lake is surrounded by mountains and thinly populated villages such as Pakleštica, Bela and Gostuša, so it is quiet and green. It is a favourite day-trip spot for people from Pirot and Niš, for walks, fishing and rest by the water.', 'pirot', '', null, null, '', '/images/places/zavojsko-jezero.jpg', 'Foto: Geograf208, CC BY-SA 4.0, Wikimedia Commons'),
  ('midzor', 'Midžor', 'Midžor', 'peak', 3, 43.39389, 22.68194, 'Midžor je vrh Stare planine na granici Srbije i Bugarske, visok 2.169 metara – najviši vrh Srbije van Kosova i Metohije i najviši vrh zapadnog dela Balkanskih planina. Do ranih 1990-ih bio je u pograničnoj zoni i nedostupan, pa je priroda oko njega ostala netaknuta.

Na vrh se najčešće penje sa Babinog zuba, markiranom stazom preko travnatih grebena. Uspon traje nekoliko sati i za njega je potrebna dobra kondicija i lepo vreme. Sa vrha se po vedrom danu vidi daleko u Srbiju i Bugarsku.', 'Midžor is a peak of Stara Planina on the border between Serbia and Bulgaria, 2,169 metres high – the highest peak in Serbia outside Kosovo and the highest of the western Balkan Mountains. Until the early 1990s it lay in a closed border zone, so the nature around it has stayed untouched.

It is usually climbed from Babin Zub, on a marked trail over grassy ridges. The climb takes several hours and needs good fitness and good weather. On clear days the summit looks far over Serbia and Bulgaria.', 'pirot', '', null, null, '', '/images/places/midzor.jpg', 'Foto: Borislav Mitov, CC BY-SA 4.0, Wikimedia Commons'),
  ('babin-zub', 'Babin zub', 'Babin Zub', 'ski', 3, 43.36889, 22.60833, 'Babin zub je izletište i skijalište na Staroj planini, na oko 1.550 metara nadmorske visine. Ime je dobio po obližnjem stenovitom vrhu visokom 1.758 metara, odakle počinje uspon na Midžor, najviši vrh Srbije.

Ovde su skijaške staze, planinski dom i hotel, a zimi ima mnogo snega. U nižem delu raste subalpska bukova šuma, zaštićena kao deo Parka prirode Stara planina, a u okolini su brojni izvori. Leti je Babin zub polazna tačka za šetnje i planinarenje po grebenima Stare planine.', 'Babin Zub is a resort and ski area on Stara Planina, at about 1,550 metres above sea level. It is named after the nearby rocky peak of 1,758 metres, where the climb to Midžor, Serbia''s highest peak, begins.

There are ski slopes, a mountain lodge and a hotel, and plenty of snow in winter. Lower down grows a subalpine beech forest, protected as part of the Stara Planina Nature Park, and there are many springs around. In summer Babin Zub is the starting point for walks and hikes along the ridges of Stara Planina.', 'pirot', '', null, null, '', '/images/places/babin-zub.jpg', 'Foto: DjordjeMarkovic, CC BY-SA 4.0, Wikimedia Commons'),
  ('piljski-vodopad', 'Piljski vodopad', 'Pilj Waterfall', 'waterfall', 2, 43.32650, 22.72164, 'Piljski vodopad se nalazi na Staroj planini, u klisuri Piljskog potoka, pritoke Toplodolske reke, na oko 1.450 metara nadmorske visine, ispod vrhova Čungulj i Kurtul. Vodopad je kaskadni, sa manjim gornjim i višim donjim slapom, a u podnožju je malo jezerce sa velikim virom.

U blizini su i neki od najviših vodopada u Srbiji, Čungulj i Kurtulski skok. Do vodopada se stiže pešice, planinskim stazama iz okoline Toplog Dola, pa je ovo izlet za ljubitelje prirode i planinarenja. Najlepši je u proleće, kada ima najviše vode.', 'Pilj Waterfall lies on Stara Planina, in the gorge of the Pilj stream, a tributary of the Toplodolska river, at about 1,450 metres above sea level, below the peaks of Čungulj and Kurtul. It is a cascade, with a smaller upper fall and a taller lower one, and a small pool with a large whirlpool at its foot.

Some of Serbia''s tallest waterfalls, Čungulj and Kurtulski Skok, are nearby. It is reached on foot, on mountain paths from around Topli Do, so it is an outing for nature lovers and hikers. It is at its finest in spring, when there is the most water.', 'pirot', '', null, null, '', '/images/places/piljski-vodopad.jpg', 'Foto: Bancika, CC BY-SA 4.0, Wikimedia Commons'),
  ('rosomac', 'Rosomač i Rosomački vrh', 'Rosomač village and viewpoint', 'viewpoint', 2, 43.16683, 22.85633, 'Rosomač je malo selo Stare planine, tridesetak kilometara od Pirota, uz samu granicu, kroz koje protiče Rosomačka reka sa svojim kanjonom. U selu je crkva Svete Petke, a prema legendi prvi ga je naselio deda Divljan iz okoline Sofije.

Iznad sela je Rosomački vrh, koji meštani zovu Kukla, na 1.260 metara – lako dostupan vidikovac. Asfaltnim putem ka selu, pa šumskim putem do vrha, stiže se do mesta sa kog se vidi na sve četiri strane: dole sela Brlog, Dojkinci i Jelovica, a gore vrhovi Stare planine – Babin zub, Midžor, Kopren i drugi.', 'Rosomač is a small village of Stara Planina, about thirty kilometres from Pirot, right by the border, with the Rosomačka river and its canyon running through it. The village has a church of St Petka, and legend says it was first settled by grandfather Divljan from near Sofia.

Above the village is Rosomač peak, which locals call Kukla, at 1,260 metres – an easily reached viewpoint. Along the paved road to the village and then a forest track to the top, you reach a spot that looks out in all four directions: below, the villages of Brlog, Dojkinci and Jelovica; above, the peaks of Stara Planina – Babin Zub, Midžor, Kopren and others.', 'pirot', '', null, null, '', '/images/places/rosomac.jpg', 'Foto: Nikola Veljković, CC BY-SA 4.0, Wikimedia Commons')
on conflict (slug) do nothing;

-- If this file ran before the photos were added: fill empty photos only.
update public.places p set image_url = v.url, image_credit = v.credit
from (values
  ('manastir-sukovo', '/images/places/manastir-sukovo.jpg', 'Foto: Misa.stefanovic.07, CC BY-SA 4.0, Wikimedia Commons'),
  ('pirotski-grad', '/images/places/pirotski-grad.jpg', 'Foto: BuhaM, CC BY-SA 4.0, Wikimedia Commons'),
  ('manastir-temska', '/images/places/manastir-temska.jpg', 'Foto: Marko Osmanović, CC BY 4.0, Wikimedia Commons'),
  ('zavojsko-jezero', '/images/places/zavojsko-jezero.jpg', 'Foto: Geograf208, CC BY-SA 4.0, Wikimedia Commons'),
  ('midzor', '/images/places/midzor.jpg', 'Foto: Borislav Mitov, CC BY-SA 4.0, Wikimedia Commons'),
  ('babin-zub', '/images/places/babin-zub.jpg', 'Foto: DjordjeMarkovic, CC BY-SA 4.0, Wikimedia Commons'),
  ('piljski-vodopad', '/images/places/piljski-vodopad.jpg', 'Foto: Bancika, CC BY-SA 4.0, Wikimedia Commons'),
  ('rosomac', '/images/places/rosomac.jpg', 'Foto: Nikola Veljković, CC BY-SA 4.0, Wikimedia Commons')
) as v(slug, url, credit)
where p.slug = v.slug and p.image_url is null;
