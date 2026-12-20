-- Vikendly 0072: new house "Zov Golije" – two family apartments in Kuzmičevo on Golija (by Odvraćenica) –
-- added 20 Dec 2026, NOT published.
-- From the owner (Instagram @zov_golije, DM 20 Dec 2026) and their own Instagram posts:
--   * Two separate apartments in one house, 60 m² each, two bedrooms each, kitchen, dining area, living room,
--     bathroom, central heating; shared yard with a summer house (gazebo) and a barbecue; fir forest.
--   * Ground-floor apartment ("braon") for up to 7, upper-floor apartment ("zeleni") for up to 5; book one or both.
--   * Shop and restaurant 100 m away, a walking trail about 800 m away; the road is cleared in winter, no chains
--     needed. Pets not allowed.
-- Price: the owner wrote "€60 a night per apartment, add your margin on top" → €60 + 15 % = €69, every night.
-- Not clear yet – ask the owner: arrival/departure times (14 h / 10 h used for now), minimum stay, Wi-Fi,
-- parking, New Year prices, exact pin.
-- Map pin: centre of the village Kuzmičevo (OpenStreetMap); move it in admin when the owner sends the location.
-- Photos: owner's own, from their Instagram posts, public/images/houses/zov-golije/01.jpg … 24.jpg
-- (01 = cover; 02–03 outside, 04–11 ground floor, 12–20 upper floor, 21–24 balcony and winter around the house).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'zov-golije') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'zov-golije', 'Zov Golije', 'golija', 12, 4, 2,
    69, 69, 1,
    E'Zov Golije su dva porodična apartmana u selu Kuzmičevo na Goliji, kod Odvraćenice, okružena jelovom šumom. Svaki apartman ima 60 m² i dve spavaće sobe, a mogu se rezervisati posebno ili zajedno – za dve porodice ili veće društvo koje putuje zajedno.\n\nApartman u prizemlju prima do 7 osoba: ima dnevni boravak sa garniturom i TV-om, trpezariju, kuhinju, kupatilo sa veš-mašinom, spavaću sobu sa bračnim krevetom i sobu sa krevetom na sprat i još jednim krevetom. Apartman na spratu prima do 5 osoba: ima dnevni boravak, kuhinju sa trpezarijom, kupatilo sa tuš-kabinom, spavaću sobu sa bračnim krevetom i sobu sa krevetima za jednu osobu.\n\nOba apartmana imaju centralno grejanje i opremljenu kuhinju, pa se doručak, ručak i večera spremaju kad vama odgovara. Gosti dele dvorište sa letnjikovcem i roštiljem. Prostor se zagreje pre dolaska, a peškiri čekaju složeni.\n\nProdavnica i restoran su na stotinak metara, a staza za šetnju kroz šumu na oko 800 metara. Put do kuće vodi kroz jelovu šumu i čisti se i zimi, pa se stiže bez lanaca.',
    E'Zov Golije is two family apartments in the village of Kuzmičevo on Golija mountain, near Odvraćenica, surrounded by fir forest. Each apartment is 60 m² with two bedrooms, and you can book one or both – for two families or a bigger group travelling together.\n\nThe ground-floor apartment sleeps up to 7: a living room with a sofa set and TV, a dining area, a kitchen, a bathroom with a washing machine, a bedroom with a double bed and a room with a bunk bed and one more bed. The upper-floor apartment sleeps up to 5: a living room, a kitchen with a dining area, a bathroom with a shower, a bedroom with a double bed and a room with single beds.\n\nBoth apartments have central heating and an equipped kitchen, so breakfast, lunch and dinner happen when it suits you. Guests share a yard with a summer house and a barbecue. The place is warmed up before you arrive, and the towels are waiting, folded.\n\nA shop and a restaurant are about a hundred metres away, and a forest walking trail about 800 metres. The road to the house climbs through fir forest and is cleared in winter too, so you get there without snow chains.',
    false, false, false,
    '14:00', '10:00', 'Kuzmičevo 132, Golija', 43.2520324, 20.3722520, false,
    E'Cena je po apartmanu za noćenje, ista svakog dana; mogu se rezervisati i oba apartmana (do 12 osoba).\nKućni ljubimci nisu dozvoljeni.\nCentralno grejanje.\nPut do kuće se čisti i zimi, stiže se bez lanaca.',
    E'The price is per apartment per night, the same every day; you can also book both apartments (up to 12 people).\nNo pets.\nCentral heating.\nThe road to the house is cleared in winter too; no snow chains needed.',
    E'Prodavnica i restoran – oko 100 m\nŠumska staza za šetnju – oko 800 m\nDajićko jezero\nJankov kamen, najviši vrh Golije\nManastir Studenica',
    E'Shop and restaurant – about 100 m\nForest walking trail – about 800 m\nDajići lake\nJankov kamen, the highest peak of Golija\nStudenica monastery'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, (ordinality - 1)::int, u.name, u.capacity, u.weekday, u.weekend,
    false, false, false, '14:00', '10:00'
  from unnest(
    array['Apartman u prizemlju (do 7 osoba)', 'Apartman na spratu (do 5 osoba)'],
    array[7, 5],
    array[69, 69]::numeric[],
    array[69, 69]::numeric[]
  ) with ordinality as u(name, capacity, weekday, weekend, ordinality);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'hot_water', 'towels', 'heating', 'central_heating', 'kitchen', 'fridge', 'stove', 'oven',
    'cookware', 'dining_table', 'washer', 'balcony', 'garden', 'gazebo', 'outdoor_furniture', 'bbq',
    'hiking_trails', 'mountain_view', 'forest_view'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/zov-golije/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 24) as n;
end
$$;
