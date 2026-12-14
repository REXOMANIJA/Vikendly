-- 0064: places close to houses whose "Šta je u blizini" list was short (14 Dec 2026)
-- Checked every house: most short lists come from long drives (mountain and sand roads), not missing places.
-- Three houses had a real gap close by:
--   Luna kuća (Devojački Bunar) showed nothing  → Devojački Bunar (the resort itself, ~400 m)
--   Vila Ruža vetrova (Berkasovo) showed 2      → Sotsko jezero (~6 km)
--   Kutak u Vraniću (Vranić) showed 3 Belgrade sights only → Lipovička šuma (~9 km)
-- Photos chosen by the owner (Wikimedia Commons, free licences, credits in PHOTO_CREDITS.md).
-- Pins: Wikidata (Devojački Bunar), sr.wikipedia (Sotsko jezero), en.wikipedia (Lipovica Forest).
-- After running: admin → Mesta → measure travel times, so the times are real, not estimated.
-- Safe to run twice: a place whose slug already exists is skipped.

insert into public.places
  (slug, name_sr, name_en, kind, importance, lat, lng, description_sr, description_en, destination_id, link_url, route, route_km, route_source, image_url, image_credit)
values
  ('devojacki-bunar', 'Devojački Bunar', 'Devojački Bunar', 'nature', 2, 44.99132, 20.95269, 'Devojački Bunar je izletište i vikend-naselje na severnom obodu Deliblatske peščare, u opštini Alibunar. Zvanično nije posebno naselje, već deo Banatskog Karlovca. Ovo je najposećenije turističko mesto peščare, poznato po čistom vazduhu i borovoj šumi.

Na izletištu su bazeni, restoran, staze za šetnju i trčanje i sportski tereni, a od 1969. godine ovde se svake godine okuplja likovna kolonija. O neobičnom imenu narod priča više legendi o devojci i bunaru. Odavde počinju šetnje kroz šumu i pesak peščare, koja je zaštićena kao specijalni rezervat prirode.', 'Devojački Bunar ("the Maiden''s Well") is a resort and weekend settlement on the northern edge of the Deliblato Sands, in the municipality of Alibunar. Officially it is not a separate village but part of Banatski Karlovac. It is the most visited spot in the sands, known for its clean air and pine forest.

The resort has swimming pools, a restaurant, walking and running paths and sports fields, and an artists'' colony has met here every year since 1969. Several folk legends about a girl and a well explain the unusual name. Walks into the forest and sand of the Deliblato Sands, a special nature reserve, start from here.', 'deliblatska-pescara', '', null, null, '', '/images/places/devojacki-bunar.jpg', 'Foto: Petkovic Boris, CC BY-SA 4.0, Wikimedia Commons'),
  ('sotsko-jezero', 'Sotsko jezero', 'Lake Sot', 'lake', 2, 45.15828, 19.33516, 'Sotsko jezero je malo veštačko jezero na zapadnim obroncima Fruške gore, istočno od sela Sot, desetak kilometara od Šida. Napravljeno je 1977. godine branom na potoku Šidina i ima oko 20 hektara. Njime upravlja Nacionalni park Fruška gora.

Jezero je okruženo šumovitim brdima sa hrastom, grabom i četinarima i livadama, pa je omiljeno mesto za pecanje, kampovanje, šetnju i odmor u tišini, a na njemu žive i labudovi. Kupanje nije uređeno i na više mesta je zabranjeno, pa se treba držati oznaka. U blizini su manastiri Privina Glava i Sveta Petka.', 'Lake Sot is a small man-made lake on the western slopes of Fruška Gora, east of the village of Sot, about ten kilometres from Šid. It was made in 1977 by damming the Šidina stream and covers about 20 hectares. It is managed by Fruška Gora National Park.

The lake is surrounded by wooded hills of oak, hornbeam and conifers, and by meadows, which makes it a favourite place for fishing, camping, walks and quiet rest; swans live on it too. Swimming is not organised and is forbidden in several places, so follow the signs. The Privina Glava and Sveta Petka monasteries are nearby.', 'fruska-gora', '', null, null, '', '/images/places/sotsko-jezero.jpg', 'Foto: Jovancavic, CC BY-SA 4.0, Wikimedia Commons'),
  ('lipovicka-suma', 'Lipovička šuma', 'Lipovica Forest', 'nature', 2, 44.63639, 20.40333, 'Lipovička šuma je velika šuma na severnim padinama Parcanskog visa, dvadesetak kilometara južno od centra Beograda, većim delom u opštini Barajevo. Prostire se na oko 12 kvadratnih kilometara. Iako joj ime znači „mala lipova šuma”, u njoj preovlađuju hrastovi sladun i cer.

Deo šume, Dugi rt, zaštićen je 2013. godine kao spomenik prirode. Ovo je omiljeno izletište Beograđana, sa stazama za šetnju i vožnju bicikla, mestima za piknik i restoranima uz Ibarsku magistralu. U šumi žive srne, zečevi i fazani.', 'Lipovica Forest is a large forest on the northern slopes of Parcanski Vis, about twenty kilometres south of central Belgrade, mostly in the municipality of Barajevo. It covers about 12 square kilometres. Although its name means "small linden wood", it is mainly Hungarian oak and Turkey oak.

Part of the forest, Dugi Rt, was protected as a natural monument in 2013. It is a favourite day-trip spot for people from Belgrade, with paths for walking and cycling, picnic spots and restaurants along the Ibar road. Roe deer, hares and pheasants live in the forest.', 'beograd', '', null, null, '', '/images/places/lipovicka-suma.jpg', 'Foto: Mickey Mystique, CC BY-SA 3.0, Wikimedia Commons')
on conflict (slug) do nothing;

-- If this file already ran without photos: fill the empty photo of these three places.
update public.places p set image_url = v.url, image_credit = v.credit
from (values
  ('devojacki-bunar', '/images/places/devojacki-bunar.jpg', 'Foto: Petkovic Boris, CC BY-SA 4.0, Wikimedia Commons'),
  ('sotsko-jezero', '/images/places/sotsko-jezero.jpg', 'Foto: Jovancavic, CC BY-SA 4.0, Wikimedia Commons'),
  ('lipovicka-suma', '/images/places/lipovicka-suma.jpg', 'Foto: Mickey Mystique, CC BY-SA 3.0, Wikimedia Commons')
) as v(slug, url, credit)
where p.slug = v.slug and p.image_url is null;
