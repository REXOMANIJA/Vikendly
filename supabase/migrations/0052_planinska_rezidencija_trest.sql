-- Vikendly 0052: new house "Planinska rezidencija Trest" in Vitovnica (Homolje) and the new destination
-- "Homolje" – added 11 Dec 2026, NOT published.
-- Details from the owner (WhatsApp, 10 Dec 2026): three separate apartments, rented one by one or all
-- together; 12 people, up to 6 more on extra beds.
--   Apartman 1: terrace with barbecue and outdoor kitchen, dining room, bathroom, bedroom upstairs with a
--     double bed and two single beds, extra bed in the dining room.
--   Apartman 2: terrace, kitchen, bathroom, a double bed and a single bed.
--   Apartman 3: two bedrooms (double bed; double + single), big dining room, kitchen, bathroom, terrace with
--     barbecue, extra beds.
--   All: TV and Wi-Fi, equipped kitchens, hot water, wood heating with fireplaces, terraces, parking.
-- Arrival from 15 h, departure by 11 h (from their listings on booking sites).
-- PRICES ARE OUR PROPOSAL (the owner sent none): per apartment per night, weekdays / Friday–Saturday:
--   Apartman 1 (4 people) €50 / €60, Apartman 2 (3) €40 / €45, Apartman 3 (5) €60 / €70 → whole residence
--   for 12: €150 / €175. Confirm them with the owner (and our 15 %) in admin before publishing.
-- Photos: the owner's own (sent on WhatsApp), in public/images/houses/planinska-rezidencija-trest/01.jpg …
-- 25.jpg (01 = cover).
-- Map pin: centre of the village Vitovnica (OpenStreetMap) – the house is in the hamlet Trest, near the
-- monastery; the team should move the pin to the house in admin.
-- Destination "Homolje": photo of the Homolje mountains (Тајга, CC BY-SA 3.0, Wikimedia Commons,
-- public/images/destinations/homolje.jpg), tagline and story; no guide places yet (to-do in LAUNCH_CHECKLIST).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'homolje', 'homolje', 'Homolje', 'SR', 14, '/images/destinations/homolje.jpg'
where not exists (select 1 from public.destinations where id = 'homolje');

update public.destinations set
  lat = coalesce(lat, 44.1975),
  lng = coalesce(lng, 21.7883),
  tagline_sr = 'Šume, izvori i pećine Homoljskih planina na istoku Srbije',
  tagline_en = 'Forests, springs and caves of the Homolje mountains in eastern Serbia',
  story_sr = 'Homolje je planinski kraj na istoku Srbije, između Petrovca na Mlavi, Žagubice i Kučeva. Homoljske planine su prekrivene bukovim i hrastovim šumama, a najviši vrh, Štubej, ima 940 metara. Kraj je retko naseljen i miran, sa razbacanim selima, pašnjacima i čistim vazduhom.

Ispod planina izviru reke i vrela. Najpoznatije je vrelo Mlave kod Žagubice, duboko modro jezerce iz kog reka izlazi u punoj snazi, a kod Krupaja je izvor sa malim vodopadom. U okolini su Hajdučka pećina, Gornjačka klisura sa manastirom Gornjak i manastir Vitovnica, jedan od najstarijih u ovom delu Srbije.

Homolje je poznato po domaćoj hrani, medu i siru, i po vlaškim običajima koji se ovde i danas čuvaju. Leti se pešači, bere bilje i kupa u rekama, a zimi se odmara uz kamin. Od Beograda je udaljeno oko dva sata vožnje, a do Srebrnog jezera i Đerdapa se stiže za sat i po.',
  story_en = 'Homolje is a mountain region in eastern Serbia, between Petrovac na Mlavi, Žagubica and Kučevo. The Homolje mountains are covered in beech and oak forests, and the highest peak, Štubej, is 940 metres high. The area is thinly populated and quiet, with scattered villages, meadows and clean air.

Rivers and springs rise beneath the mountains. The best known is the source of the Mlava near Žagubica, a deep blue pool from which the river flows out at full strength, and near Krupaj there is a spring with a small waterfall. Nearby are the Hajdučka cave, the Gornjak gorge with Gornjak monastery, and Vitovnica monastery, one of the oldest in this part of Serbia.

Homolje is known for home-made food, honey and cheese, and for Vlach customs that are still kept here today. In summer people hike, pick herbs and swim in the rivers; in winter they rest by the fireplace. It is about two hours'' drive from Belgrade, and Silver Lake and the Iron Gates are an hour and a half away.'
where id = 'homolje' and story_sr = '';

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'planinska-rezidencija-trest') then
    return;
  end if;

  -- House fields follow the units (as admin's save does): 12 people, cheapest apartment €40 / €45
  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'planinska-rezidencija-trest', 'Planinska rezidencija Trest', 'homolje', 12, 4, 3,
    40, 45, 1,
    'Planinska rezidencija Trest je u zaseoku Trest u selu Vitovnica, u srcu Homoljskih planina, okružena šumom, mirom i čistim planinskim vazduhom, nadomak manastira Vitovnica. Čine je tri zasebna apartmana koja se mogu iznajmiti pojedinačno ili zajedno, za ukupno 12 osoba, a uz pomoćne ležajeve i do 18. Apartman 1 ima spavaću sobu na spratu sa bračnim i dva manja kreveta, trpezariju, kupatilo i terasu sa roštiljem i spoljnom kuhinjom. Apartman 2 ima bračni i jedan manji krevet, kuhinju, kupatilo i terasu. Apartman 3 ima dve spavaće sobe (bračni krevet, odnosno bračni i manji krevet), prostranu trpezariju, kuhinju, kupatilo i terasu sa roštiljem. Unutrašnjost je uređena u drvetu, sa ručno rađenim nameštajem, a greje se na drva, uz kamine. Svaki apartman ima TV, Wi-Fi i opremljenu kuhinju za samostalno spremanje hrane, a gosti imaju parking. Iz rezidencije se pešači šumskim i planinskim stazama, do izvora i vidikovaca, a u blizini su Hajdučka pećina i Gornjačka klisura. Idealno za porodice, društvo i veće grupe koje žele odmor u prirodi, leti u hladovini šume, a zimi uz vatru u kaminu.',
    'Planinska rezidencija Trest is in the hamlet of Trest in the village of Vitovnica, in the heart of the Homolje mountains, surrounded by forest, peace and clean mountain air, close to Vitovnica monastery. It is made up of three separate apartments that can be rented one by one or together, for 12 people in all, or up to 18 with extra beds. Apartment 1 has an upstairs bedroom with a double bed and two smaller beds, a dining room, a bathroom and a terrace with a barbecue and an outdoor kitchen. Apartment 2 has a double bed and a smaller bed, a kitchen, a bathroom and a terrace. Apartment 3 has two bedrooms (a double bed; a double and a smaller bed), a spacious dining room, a kitchen, a bathroom and a terrace with a barbecue. The interiors are finished in wood with handmade furniture, and heating is by wood, with fireplaces. Every apartment has a TV, Wi-Fi and an equipped kitchen for cooking your own meals, and there is parking for guests. From the residence you can walk forest and mountain trails to springs and viewpoints, and the Hajdučka cave and the Gornjak gorge are nearby. Ideal for families, friends and larger groups who want a break in nature – in the shade of the forest in summer and by the fire in winter.',
    false, false, false,
    '15:00', '11:00', 'Trest 90, Vitovnica, Petrovac na Mlavi', 44.3766149, 21.5358637, false,
    E'Cena je po apartmanu za noćenje; može se rezervisati i cela rezidencija.\nDolazak od 15 h, odlazak do 11 h.\nUz pomoćne ležajeve rezidencija prima do 6 osoba više – doplatu i raspored javljamo uz potvrdu termina.\nGrejanje na drva, uz kamine.',
    E'The price is per apartment per night; you can also book the whole residence.\nArrival from 3 pm, departure by 11 am.\nWith extra beds the residence takes up to 6 more people – we tell you the extra cost and the layout when we confirm the dates.\nWood heating, with fireplaces.',
    E'Manastir Vitovnica – u blizini\nHajdučka pećina\nGornjačka klisura i manastir Gornjak\nPetrovac na Mlavi – oko 20 min vožnje\nBeograd – oko 2 h vožnje',
    E'Vitovnica monastery – nearby\nHajdučka cave\nGornjak gorge and Gornjak monastery\nPetrovac na Mlavi – about 20 min by car\nBelgrade – about 2 h by car'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, (ordinality - 1)::int, u.name, u.capacity, u.weekday, u.weekend,
    false, false, false, '15:00', '11:00'
  from unnest(
    array['Apartman 1', 'Apartman 2', 'Apartman 3'],
    array[4, 3, 5],
    array[50, 40, 60]::numeric[],
    array[60, 45, 70]::numeric[]
  ) with ordinality as u(name, capacity, weekday, weekend, ordinality);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'heating', 'fireplace', 'wood_stove', 'firewood', 'kitchen', 'fridge',
    'stove', 'cookware', 'dining_table', 'large_dining', 'terrace', 'outdoor_furniture', 'bbq',
    'summer_kitchen', 'hiking_trails', 'mountain_view', 'forest_view', 'secluded', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/planinska-rezidencija-trest/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 25) as n;
end
$$;
