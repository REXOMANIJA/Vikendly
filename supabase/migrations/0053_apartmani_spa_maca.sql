-- Vikendly 0053: new listing "Apartmani Spa Maca" in Petrovaradin (Novi Sad) – added 11 Dec 2026, NOT published.
-- From the owner (WhatsApp, 11 Dec 2026): apartments in Preradovićeva street in Petrovaradin, 3 km from the
-- centre of Novi Sad – studios, a studio apartment, two-room, three-room and penthouse apartment; the pool and
-- the space around it can be rented for parties; near Petrovaradin market, 1 min walk from the bus station,
-- 5 min from the railway station; parking in the building; discretion; drinks brought to the room.
-- From their public listings (topsmestaj.com, tvojvikend.com, ludikamen.rs, apartmani-u-beogradu.com):
-- 5 apartments (standard studio, studio with a starry-sky ceiling, two-bedroom with a jacuzzi bath,
-- three-bedroom, penthouse), about 20 people; indoor salt-water pool at about 32 °C, sauna, salt room, garden;
-- parties up to 100 people; 21+; no smoking, no pets; arrival from 14 h, departure by 11 h; pool for overnight
-- guests €15 per person extra.
-- Party prices (pool and garden) as published on topsmestaj.com: up to 10 people €560, 15 €780, 20 €1,000,
-- 30 €1,460; more (up to 100) on request.
-- APARTMENT CAPACITIES AND PRICES ARE OUR ESTIMATE (the owner sent none; their listing says "from €110,
-- weekends from €150"): Studio 2 people €50/60, Studio sa zvezdanim nebom 2 €60/70, Dvosoban sa đakuzijem 4
-- €80/100, Trosoban 6 €100/130, Penthaus 6 €110/150 (weekday / Fri–Sat). Confirm with the owner in admin.
-- Photos: owner's own – 7 sent on WhatsApp and 13 from their gallery on ludikamen.rs – in
-- public/images/houses/apartmani-spa-maca/01.jpg … 20.jpg (01 = cover), none with guests.
-- Map pin: Preradovićeva 97 (OpenStreetMap).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'apartmani-spa-maca') then
    return;
  end if;

  -- House fields follow the units (as admin's save does): 20 beds, the pool takes 30, cheapest €50 / €60
  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'apartmani-spa-maca', 'Apartmani Spa Maca', 'fruska-gora', 20, 30, null, 5,
    50, 60, 1,
    'Apartmani Spa Maca su u Petrovaradinu, u Preradovićevoj ulici, nadomak Petrovaradinske pijace i tri kilometra od centra Novog Sada. Srce objekta je zatvoreni bazen sa slanom vodom, zagrejan na oko 32 °C tokom cele godine, sa ležaljkama, đakuzi mlaznicama i salonom za druženje uz bazen. Tu su i sauna, slana soba i uređeno dvorište sa baštenskim garniturama. Na raspolaganju je pet apartmana: standardni studio, studio sa zvezdanim nebom, dvosobni apartman sa đakuzi kadom, trosobni apartman i penthaus, za ukupno dvadesetak osoba. Apartmani su moderno uređeni, sa klimom, TV-om, Wi-Fi-jem i kuhinjom. Bazen i prostor oko njega mogu se iznajmiti za proslave – rođendane, devojačke i momačke večeri, krštenja i manja venčanja – za 10 do 30 osoba, a za veća slavlja i do 100, uz pomoć oko dekoracije i keteringa. Parking je u sklopu objekta, pod video nadzorom, a piće se može dostaviti u sobu. Autobuska stanica u Petrovaradinu je na minut hoda, a železnička na pet minuta. Idealno za proslave uz bazen i za spa vikend u dvoje ili sa društvom.',
    'Apartmani Spa Maca are in Petrovaradin, in Preradovićeva street, near the Petrovaradin market and three kilometres from the centre of Novi Sad. At their heart is an indoor salt-water pool, heated to about 32 °C all year round, with sun loungers, jacuzzi jets and a lounge by the water. There is also a sauna, a salt room and a landscaped garden with outdoor furniture. Five apartments are available: a standard studio, a studio with a starry-sky ceiling, a two-room apartment with a jacuzzi bath, a three-room apartment and a penthouse, for about twenty people in all. The apartments are modern, with air conditioning, TV, Wi-Fi and a kitchen. The pool and the space around it can be rented for celebrations – birthdays, hen and stag parties, christenings and small weddings – for 10 to 30 people, or up to 100 for bigger parties, with help with decoration and catering. Parking is on site under video surveillance, and drinks can be brought to your room. The Petrovaradin bus station is a minute''s walk away and the railway station five minutes. Ideal for pool parties and for a spa weekend for two or with friends.',
    true, false, false,
    '14:00', '11:00', 'Preradovićeva 97, Petrovaradin', 45.2432998, 19.8819098, false,
    E'Samo za goste starije od 21 godine.\nDolazak od 14 h, odlazak do 11 h.\nCena apartmana je za noćenje; korišćenje bazena za goste koji noće uz doplatu po osobi.\nProslave uz bazen: cena zavisi od broja ljudi (do 10, 15, 20 ili 30 osoba); za veća slavlja, do 100 osoba, cena na upit.\nZabranjeno pušenje u apartmanima. Kućni ljubimci nisu dozvoljeni.',
    E'Guests aged 21 and over only.\nArrival from 2 pm, departure by 11 am.\nApartment prices are per night; overnight guests pay extra per person to use the pool.\nPool parties: the price depends on the number of people (up to 10, 15, 20 or 30); for bigger parties, up to 100 people, price on request.\nNo smoking in the apartments. No pets.',
    E'Petrovaradinska pijaca – par minuta hoda\nAutobuska stanica – 1 min hoda, železnička – 5 min\nPetrovaradinska tvrđava\nCentar Novog Sada – oko 3 km\nFruška gora – oko 20 min vožnje',
    E'Petrovaradin market – a few minutes'' walk\nBus station – 1 min walk, railway station – 5 min\nPetrovaradin Fortress\nNovi Sad city centre – about 3 km\nFruška Gora – about 20 min by car'
  )
  returning id into v_id;

  -- Apartments (estimated – confirm with the owner)
  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, (ordinality - 1)::int, u.name, u.capacity, u.weekday, u.weekend,
    false, false, false, '14:00', '11:00'
  from unnest(
    array['Studio', 'Studio sa zvezdanim nebom', 'Dvosoban apartman sa đakuzijem', 'Trosoban apartman', 'Penthaus'],
    array[2, 2, 4, 6, 6],
    array[50, 60, 80, 100, 110]::numeric[],
    array[60, 70, 100, 130, 150]::numeric[]
  ) with ordinality as u(name, capacity, weekday, weekend, ordinality);

  -- Pool and garden for parties (party-only): prices by size, same every day
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values (
    v_id, 5, 'Bazen i dvorište za proslave', 0, 30, 0, 0,
    true, false, false, '14:00', '11:00',
    '[{"max_guests": 10, "weekday_price": 560, "weekend_price": 560},
      {"max_guests": 15, "weekday_price": 780, "weekend_price": 780},
      {"max_guests": 20, "weekday_price": 1000, "weekend_price": 1000},
      {"max_guests": 30, "weekday_price": 1460, "weekend_price": 1460}]'::jsonb,
    '[]'::jsonb, true
  );

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'pool', 'apartment']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'ac', 'heating', 'hot_water', 'towels', 'bed_linen', 'hair_dryer', 'iron', 'kitchen',
    'fridge', 'cookware', 'indoor_pool', 'heated_pool', 'hot_tub', 'sauna', 'salt_room', 'sun_loungers',
    'garden', 'outdoor_furniture', 'billiards', 'parking', 'outdoor_cameras'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/apartmani-spa-maca/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 20) as n;
end
$$;
