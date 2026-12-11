-- 0048: destinations Novi Sad, Valjevo, Vrnjačka Banja, Golija, Fruška Gora
--  * new cover photos for Novi Sad, Valjevo, Vrnjačka Banja (the uploaded ones were paid stock
--    photos from Shutterstock / Adobe Stock / Alamy, or of unknown origin) and Golija (it used a
--    house photo). Files in public/images/destinations/, Wikimedia Commons, CC BY-SA 4.0,
--    credits in PHOTO_CREDITS.md and under the photo (lib/photo-credits.ts).
--    Fruška Gora keeps its Unsplash photo (checked: free licence).
--  * short guide text (tagline + story, sr/en) in the same style as Tara and Zlatibor.
--  * centre pin for Fruška Gora (Iriški venac) and Golija (Ivanjica), only when empty.
-- Safe to run twice.

-- Photos ---------------------------------------------------------------------------------------
update public.destinations set image_url = '/images/destinations/novi-sad.jpg' where id = 'novi-sad';
update public.destinations set image_url = '/images/destinations/valjevo.jpg' where id = 'valjevo';
update public.destinations set image_url = '/images/destinations/vrnjacka-banja.jpg' where id = 'vrnjacka-banja';
update public.destinations set image_url = '/images/destinations/golija.jpg' where id = 'golija';

-- Centre pins (used for "places by time from the centre") -------------------------------------
update public.destinations set lat = 45.1479, lng = 19.8585 where id = 'fruska-gora' and lat is null;
update public.destinations set lat = 43.5814, lng = 20.2297 where id = 'golija' and lat is null;

-- Fruška Gora ----------------------------------------------------------------------------------
update public.destinations set
  tagline_sr = 'Nacionalni park nad Dunavom, manastiri, vinogradi i Sremski Karlovci',
  tagline_en = 'A national park above the Danube, with monasteries, vineyards and Sremski Karlovci',
  story_sr = 'Fruška gora je niska, šumovita planina u Sremu, uz desnu obalu Dunava, i najstariji nacionalni park u Srbiji, proglašen 1960. godine. Najviši vrh, Crveni čot, ima samo 539 metara, pa su staze blage i dobre za celu porodicu. U šumama lipe, hrasta i bukve krije se šesnaest manastira, među njima Krušedol, Novo Hopovo, Grgeteg i Velika Remeta, zbog čega je zovu i „srpska Sveta Gora”.

Južne padine su pod vinogradima. Sremski Karlovci su barokni gradić sa vinarijama i bermetom, a vina se probaju i u Irigu, Neradinu i okolnim selima. Za šetnju i pogled tu su Iriški venac, Stražilovo i Popovica, a za odmor u toploj vodi banja Vrdnik.

Novi Sad i Petrovaradinska tvrđava su na dvadesetak minuta vožnje, a Beograd na oko sat vremena. Kuće su u selima na obroncima planine i uz Dunav, mirne, a opet blizu svega.',
  story_en = 'Fruška Gora is a low, wooded mountain in Srem, on the right bank of the Danube, and the oldest national park in Serbia, declared in 1960. Its highest peak, Crveni Čot, is only 539 metres high, so the trails are gentle and good for the whole family. Hidden in its lime, oak and beech forests are sixteen monasteries, among them Krušedol, Novo Hopovo, Grgeteg and Velika Remeta, which is why it is also called "the Serbian Mount Athos".

The southern slopes are covered in vineyards. Sremski Karlovci is a small baroque town with wineries and bermet, a local dessert wine, and there are more wines to taste in Irig, Neradin and the villages around. For walks and views there are Iriški Venac, Stražilovo and Popovica, and for a soak in warm water the spa at Vrdnik.

Novi Sad and Petrovaradin Fortress are about twenty minutes away by car, and Belgrade about an hour. Houses are in the villages on the slopes and along the Danube: quiet, yet close to everything.'
  where id = 'fruska-gora';

-- Golija ---------------------------------------------------------------------------------------
update public.destinations set
  tagline_sr = 'Park prirode, bukove šume i planinska sela oko Ivanjice',
  tagline_en = 'A nature park, beech forests and mountain villages around Ivanjica',
  story_sr = 'Golija je prostrana planina na jugozapadu Srbije, između Ivanjice, Raške i Novog Pazara. Ceo masiv je park prirode, a sa okolinom manastira Studenica čini UNESCO rezervat biosfere „Golija–Studenica”. Najviši vrh je Jankov kamen, na 1.833 metra, odakle se za lepa vremena vide Kopaonik, Javor i Zlatibor.

Planina je poznata po gustim bukovim i smrčevim šumama, livadama sa starim katunima i malim planinskim jezerima, kao što je Dajićko jezero. Leti se šeta, bere borovnica i vozi bicikl, u jesen šume postanu crvene i žute, a zimi je tiho i snežno.

Kuće su u selima oko Ivanjice, na 800 do 1.000 metara, kao što su Kumanica i Sveštica. Ivanjica je gradić na reci Moravici, sa kamenim mostom i slapom u centru, a za izlet su blizu manastir Kovilje, Arilje sa crkvom Svetog Ahilija i manastir Gradac.',
  story_en = 'Golija is a wide mountain in south-western Serbia, between Ivanjica, Raška and Novi Pazar. The whole range is a nature park, and together with the area around Studenica Monastery it forms the "Golija–Studenica" UNESCO biosphere reserve. The highest peak is Jankov Kamen, at 1,833 metres, from where on a clear day you can see Kopaonik, Javor and Zlatibor.

The mountain is known for its dense beech and spruce forests, meadows with old shepherds'' huts and small mountain lakes such as Lake Dajić. In summer people walk, pick blueberries and ride bikes; in autumn the forests turn red and yellow, and in winter it is quiet and snowy.

Houses are in the villages around Ivanjica, at 800 to 1,000 metres, such as Kumanica and Sveštica. Ivanjica is a small town on the Moravica river, with a stone bridge and a waterfall in its centre, and Kovilje Monastery, Arilje with the Church of St Achillius and Gradac Monastery are all close by for a day out.'
  where id = 'golija';

-- Novi Sad -------------------------------------------------------------------------------------
update public.destinations set
  tagline_sr = 'Dunav, Petrovaradinska tvrđava i vojvođanski mir, na pragu Fruške gore',
  tagline_en = 'The Danube, Petrovaradin Fortress and the calm of Vojvodina, on the edge of Fruška Gora',
  story_sr = 'Novi Sad je drugi grad po veličini u Srbiji, na levoj obali Dunava, preko puta Fruške gore. Centar je pešački i lako se obilazi peške: Zmaj Jovina i Dunavska ulica, Trg slobode sa Gradskom kućom i katedralom, i Dunavski park. Preko Varadinskog mosta je Petrovaradinska tvrđava, sa podzemnim galerijama i satom čije kazaljke idu obrnuto, a sa njenih bedema pruža se najlepši pogled na grad i reku.

Leti se kupa na plaži Štrand i šeta kejom pored Dunava, a ostatak godine grad je miran, pun kafića, pekara i vojvođanske kuhinje.

Za izlet su na korak Sremski Karlovci, manastiri i vinarije Fruške gore i salaši u okolini. Beograd je na oko sat vremena kolima, a brzim vozom za nešto više od pola sata. Kuće su na obodu grada i u selima oko njega, za mirniji vikend van gradske vreve.',
  story_en = 'Novi Sad is the second-largest city in Serbia, on the left bank of the Danube, across from Fruška Gora. Its centre is pedestrian and easy to explore on foot: Zmaj Jovina and Dunavska streets, Liberty Square with the City Hall and the cathedral, and the Danube Park. Across the Varadin Bridge stands Petrovaradin Fortress, with underground galleries and a clock whose hands run backwards, and its walls give the best view of the city and the river.

In summer people swim at Štrand beach and stroll along the Danube quay; the rest of the year the city is calm, full of cafés, bakeries and Vojvodina cooking.

Sremski Karlovci, the monasteries and wineries of Fruška Gora and the old farmsteads (salaši) around the city are all an easy day out. Belgrade is about an hour away by car, or just over half an hour by fast train. Houses are on the edge of the city and in the villages around it, for a quieter weekend away from the bustle.'
  where id = 'novi-sad';

-- Valjevo --------------------------------------------------------------------------------------
update public.destinations set
  tagline_sr = 'Tešnjar, kristalni Gradac i planine Maljen i Povlen na dohvat ruke',
  tagline_en = 'Tešnjar, the crystal-clear Gradac river and the Maljen and Povlen mountains close at hand',
  story_sr = 'Valjevo je grad u zapadnoj Srbiji, na reci Kolubari, okružen planinama Maljen, Povlen i Medvednik. Njegovo srce je Tešnjar, stara čaršija iz 18. i 19. veka sa kaldrmom, zanatskim radnjama i kafanama, gde se svakog avgusta održavaju Tešnjarske večeri. U blizini su Muselimov konak, vezan za Prvi srpski ustanak, i kula Nenadovića na brdu iznad grada.

Najveći prirodni dragulj je reka Gradac, jedna od najčistijih u Srbiji. Uz nju vodi staza kroz kanjon, leti se kupa u brzacima, a nedaleko je i Petnička pećina. Brankovina, selo prote Mateje Nenadovića i Desanke Maksimović, udaljena je petnaestak minuta.

Divčibare su na oko 40 minuta vožnje, a za izlet su tu i manastiri Ćelije i Lelić. Kuće su u selima oko grada i na obroncima planina, okružene šumom i voćnjacima, a Beograd je na oko sat i po vožnje autoputem.',
  story_en = 'Valjevo is a town in western Serbia on the Kolubara river, surrounded by the Maljen, Povlen and Medvednik mountains. Its heart is Tešnjar, an old bazaar quarter from the 18th and 19th centuries with cobbled streets, craft shops and taverns, which hosts the Tešnjar Evenings festival every August. Nearby are the Muselim''s Residence, linked to the First Serbian Uprising, and the Nenadović Tower on the hill above the town.

Its greatest natural treasure is the Gradac river, one of the cleanest in Serbia. A path follows it through the canyon, people swim in its rapids in summer, and Petnica Cave is close by. Brankovina, the village of Archpriest Mateja Nenadović and the poet Desanka Maksimović, is about fifteen minutes away.

Divčibare is about 40 minutes by car, and the Ćelije and Lelić monasteries make good day trips. Houses are in the villages around the town and on the mountain slopes, among forests and orchards, and Belgrade is about an hour and a half away on the motorway.'
  where id = 'valjevo';

-- Vrnjačka Banja -------------------------------------------------------------------------------
update public.destinations set
  tagline_sr = 'Najpoznatija banja Srbije: parkovi, mineralni izvori i Goč iznad nje',
  tagline_en = 'Serbia''s best-known spa town: parks, mineral springs and Mount Goč above it',
  story_sr = 'Vrnjačka Banja je najposećenija banja u Srbiji, smeštena u podnožju planine Goč, između Kraljeva i Kruševca. Poznata je po mineralnim izvorima – Topla voda, Snežnik, Slatina i Jezero – iz kojih se pije voda za zdravlje, i po velikom parku sa starim drvećem, fontanama i šetalištem uz Vrnjačku reku.

U šetnji se obiđu Most ljubavi sa katancima, Japanski vrt i zamak Belimarković, danas muzej. Leto je vreme Vrnjačkog karnevala, Festivala filmskog scenarija i Lovefesta, a van sezone banja je mirna i dobra za odmor uz bazene i wellness.

Iznad banje je Goč, šumovita planina sa stazama za šetnju i malim skijalištem, a za izlet su blizu manastiri Žiča i Ljubostinja i vinogorje oko Trstenika. Kuće su na obroncima Goča i u selima oko banje, na nekoliko minuta od centra.',
  story_en = 'Vrnjačka Banja is the most visited spa town in Serbia, at the foot of Mount Goč, between Kraljevo and Kruševac. It is known for its mineral springs – Topla Voda, Snežnik, Slatina and Jezero – whose water people drink for their health, and for its large park with old trees, fountains and a promenade along the Vrnjačka river.

A walk takes in the Bridge of Love with its padlocks, the Japanese Garden and the Belimarković Castle, now a museum. Summer brings the Vrnjci Carnival, the Film Script Festival and Lovefest; out of season the town is quiet and good for a break with pools and wellness.

Above the town rises Goč, a wooded mountain with walking trails and a small ski slope, and Žiča and Ljubostinja monasteries and the vineyards around Trstenik make easy day trips. Houses are on the slopes of Goč and in the villages around the spa, a few minutes from the centre.'
  where id = 'vrnjacka-banja';
