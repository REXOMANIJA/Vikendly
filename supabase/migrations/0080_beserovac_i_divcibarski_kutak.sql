-- Vikendly 0080: two houses and the destination "Loznica i Banja Koviljača" – added 23 Dec 2026, both NOT published.
--
-- A) DRAFT of "Planinske kuće Beserovac", Baščeluci near Loznica. From the owners on WhatsApp (23 Dec 2026): 31 photos
--    and the address only. From their Instagram @planinskekucebeserovacsn: A-frame houses with a pool and a hot tub,
--    view of the city lights, for couples, families, friends and celebrations; places nearby.
--    NOT KNOWN YET, left at 0: PRICES, NUMBER OF PEOPLE, bedrooms, bathrooms; also unknown: minimum stay, times, pets.
--    Times 14/10 are assumed. Once the owners answer, split it into units if the two houses are rented separately.
--    Map pin: their street in Baščeluci from OpenStreetMap (approximate).
-- B) "Divčibarski kutak", Divčibare. From our colleague on WhatsApp (23 Dec 2026): 2 bedrooms, 8 adults (Booking says 6),
--    beds and rooms as in the text below. The rest from Booking: size, equipment, pin, times, no pets.
--    PRICE: €100 per night is Booking's price for 6 adults (checked for 25–27 and 29–31 Jan 2027, both €200 for 2 nights)
--    – the owner still has to confirm the price and the price for 8.
--
-- No owner phones (the code is public on GitHub): add them in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'loznica', 'loznica', 'Loznica i Banja Koviljača', 'SR', 17, '/images/destinations/loznica.jpg'
where not exists (select 1 from public.destinations where id = 'loznica');

update public.destinations set
  lat = coalesce(lat, 44.5333),
  lng = coalesce(lng, 19.2258),
  tagline_sr = 'Drina, Gučevo i Vukov Tršić',
  tagline_en = 'The Drina, Mount Gučevo and Vuk''s village of Tršić',
  story_sr = E'Loznica leži na zapadu Srbije, u Jadru, nedaleko od Drine i granice sa Bosnom i Hercegovinom. Ovo je kraj blagih brda, šuma i reke, a do njega se iz Beograda i Novog Sada lako stiže i za vikend.\n\nU obližnjem Tršiću rođen je Vuk Karadžić. Njegova spomen-kuća, drvene kuće i staze pored potoka čine jedno od najlepših etno-sela u Srbiji, a svake godine u septembru ovde se održava Vukov sabor. U blizini je i manastir Tronoša, okružen šumom.\n\nBanja Koviljača, na obali Drine, poznata je po lekovitoj vodi, velikom parku i Kur-salonu. Iznad banje se diže Gučevo, planina sa šumskim stazama, vidikovcima i spomenikom borcima iz Prvog svetskog rata.',
  story_en = E'Loznica lies in western Serbia, in the Jadar region, not far from the Drina and the border with Bosnia and Herzegovina. This is a land of gentle hills, woods and the river, easy to reach for a weekend from Belgrade or Novi Sad.\n\nVuk Karadžić, the reformer of the Serbian language, was born in nearby Tršić. His memorial house, the wooden cottages and the paths by the stream make it one of the loveliest ethno villages in Serbia, and every September it hosts the Vukov sabor festival. Close by is the Tronoša monastery, surrounded by woods.\n\nBanja Koviljača, on the bank of the Drina, is known for its healing water, its large park and the Kur-salon. Above the spa rises Gučevo, a mountain with forest trails, viewpoints and a memorial to the soldiers of the First World War.'
where id = 'loznica' and coalesce(story_sr, '') = '';

-- A) Planinske kuće Beserovac (draft)
do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'planinske-kuce-beserovac') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'planinske-kuce-beserovac', 'Planinske kuće Beserovac', 'loznica', 0, 0, 0,
    0, 0, 1,
    E'Planinske kuće Beserovac su drvene A-frame kuće u Baščelucima, na brdu iznad Loznice, sa bazenom, đakuzijem i pogledom na svetla grada.\n\nU prizemlju su dnevna soba sa velikom ugaonom garniturom i televizorom, trpezarijski sto, opremljena kuhinja i kupatilo sa tušem, a na spratu spavaća soba sa bračnim krevetom i velikim prozorom. Kuća ima peć i klima-uređaj.\n\nOko bazena su ležaljke i suncobrani, a dvorište je uveče osvetljeno. Kuće su pogodne za odmor u dvoje, porodice i društvo, kao i za rođendane, momačke i devojačke večeri, godišnjice i druga slavlja.',
    E'Planinske kuće Beserovac are wooden A-frame houses in Baščeluci, on a hill above Loznica, with a pool, a hot tub and a view of the city lights.\n\nDownstairs there is a living room with a large corner sofa and a TV, a dining table, an equipped kitchen and a bathroom with a shower; upstairs a bedroom with a double bed and a large window. The house has a stove and air conditioning.\n\nAround the pool there are sun loungers and parasols, and the yard is lit in the evening. The houses suit couples, families and groups of friends, as well as birthdays, stag and hen nights, anniversaries and other celebrations.',
    true, false, false,
    '14:00', '10:00', 'Baščeluci, Loznica', 44.515869, 19.2271895, false,
    '', '',
    E'Tršić\nManastir Tronoša\nBanja Koviljača\nGučevo\nReka Drina\nManastir Čokešina',
    E'Tršić\nTronoša monastery\nBanja Koviljača\nMount Gučevo\nThe Drina river\nČokešina monastery'
  )
  returning id into v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['pool', 'party', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'hot_water', 'heating', 'ac', 'kitchen', 'fridge', 'stove', 'oven', 'dining_table',
    'pool', 'hot_tub', 'sun_loungers', 'garden', 'outdoor_furniture', 'outdoor_lighting', 'city_view'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/planinske-kuce-beserovac/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 21) as n;
end
$$;

-- B) Divčibarski kutak
do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'divcibarski-kutak') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'divcibarski-kutak', 'Divčibarski kutak', 'divcibare', 8, 2, 1,
    100, 100, 1,
    E'Divčibarski kutak je vikendica od 80 m² na Divčibarama, okružena borovima, blizu male ski staze i staze za sankanje. Do centra se peške stiže za oko 15 minuta.\n\nU suterenu je posebna velika kuhinja sa trpezarijskim stolom, garniturom i peći na drva, iz koje se izlazi na natkrivenu terasu sa stolom i ljuljaškom. Iznad nje je dnevna soba sa jednim krevetom, kaučem na rasklapanje, kaminom, televizorom i malom kuhinjom, kao i kupatilo i terasa.\n\nNa spratu su dve spavaće sobe: jedna sa francuskim ležajem, druga sa tri odvojena kreveta. U kući može da boravi 8 odraslih, a dečji krevetac je dostupan na zahtev, bez doplate. Tu su i Wi-Fi, klima-uređaj, veš-mašina i besplatan parking kod kuće.',
    E'Divčibarski kutak is an 80 m² holiday house in Divčibare, surrounded by pine trees, close to the small ski slope and the sledding run. The centre is about a 15-minute walk away.\n\nIn the basement there is a separate large kitchen with a dining table, sofas and a wood stove, opening onto a covered terrace with a table and a swing chair. Above it are the living room with a single bed, a fold-out sofa, a fireplace, a TV and a small kitchen, plus the bathroom and a terrace.\n\nUpstairs there are two bedrooms: one with a French bed, the other with three single beds. The house sleeps 8 adults, and a cot is available on request, free of charge. There is also Wi-Fi, air conditioning, a washing machine and free parking by the house.',
    false, false, false,
    '13:00', '11:00', 'Divčibare', 44.0987817, 19.9879303, false,
    '', '',
    E'Mala ski staza i staza za sankanje – u blizini\nCentar Divčibara – 900 m\nCrni vrh – oko 30 minuta peške',
    E'Small ski slope and sledding run – close by\nCentre of Divčibare – 900 m\nCrni vrh – about a 30-minute walk'
  )
  returning id into v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'washer', 'heating', 'ac', 'fireplace', 'wood_stove', 'kitchen', 'kitchenette', 'fridge', 'stove', 'oven',
    'cookware', 'dining_table', 'terrace', 'balcony', 'garden', 'covered_area', 'outdoor_furniture', 'parking', 'near_ski', 'crib'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/divcibarski-kutak/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 17) as n;
end
$$;
