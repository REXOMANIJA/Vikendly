-- Vikendly 0058: new listing "Vila Valjevska Oaza" in Degurić near Valjevo – added 13 Dec 2026, NOT published.
-- Details from the owner (WhatsApp, 12 Dec 2026): four apartments, each with its own bathroom, a French bed and an
-- extra bed, 10–15 people in all; rented only as a whole. Big living room, shared kitchen and dining area, extra
-- toilet, billiards. Outdoor pool and hot tub (seasonal), sun loungers, garden furniture, an amphitheatre, room for
-- tents and pagodas, tables and chairs to rent; the yard takes about 70–80 people at events. A glazed private café
-- space (30–40 people, heaters and a stove, all year round, smoking allowed there) can be rented on its own. Live
-- music and DJ allowed, music until 23:30. No smoking inside the villa. Private parking for 10–12 cars.
-- Divčibare about 40 km, Belgrade (EXPO) about 80 km.
-- Owner prices (guide prices, "the final price is agreed with the owner"): whole villa with overnight stay from
-- €600 a day; celebrations and events €400–1,000 depending on size and length; team building €1,000 a day
-- (from €800 a day for more than three days).
-- Vikendly prices (our share on top, as for Ruža vetrova – 500 → 590): villa €690 a night; glazed café space
-- up to 40 people €460; yard with the pool for events up to 50 people €690, up to 80 people €1,150.
-- These are OUR PROPOSALS from the owner's ranges: confirm them with the owner before publishing.
-- Not given yet: check-in/out times, minimum stay, pets, deposit (rules say "po dogovoru").
-- Photos: the owner's own, sent on WhatsApp (36 of 77, none with guests), in
-- public/images/houses/vila-valjevska-oaza/01.jpg … 36.jpg (01 = cover, the estate from the air).
-- Map pin: the centre of the village Degurić (no exact address yet).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'vila-valjevska-oaza') then
    return;
  end if;

  -- House fields follow the units (as admin's save does): 15 beds, events up to 80, cheapest night €690
  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'vila-valjevska-oaza', 'Vila Valjevska Oaza', 'divcibare', 15, 80, 4, 4,
    690, 690, 1,
    'Vila Valjevska Oaza je imanje u Deguriću, na samom obodu Valjeva, napravljeno da u njemu podjednako uživaju porodice, velika društva i firme. Kameno-drvena vila okružena je zelenilom, a sa terasa se pruža pogled na brda oko Valjeva. Vila ima četiri zasebna apartmana, svaki sa svojim kupatilom, francuskim ležajem i dodatnim ležajem, pa u njoj komotno spava od 10 do 15 osoba. Izdaje se isključivo cela, tako da je celo imanje samo vaše. Prostrani dnevni boravak sa kaminom i bilijarom, zajednička kuhinja i trpezarija za ceo sto društva i dodatni toalet čine je idealnom za duža okupljanja. Napolju vas čekaju bazen nepravilnog oblika i đakuzi (u sezoni), ležaljke, baldahini za odmor u hladu, ognjište, ljuljaške, sto za stoni tenis, amfiteatar sa mestom za sedenje i natkrivene letnjikovce sa dugačkim stolovima. Kad padne mrak, celo dvorište zasija pod svetlima, pa su večeri uz bazen posebna priča. Posebna vrednost vile je zastakljeni privatni kafić za 30 do 40 osoba, sa grejalicama i peći, koji se koristi tokom cele godine – i to je jedini deo imanja gde je dozvoljeno pušenje. Kafić se može iznajmiti i sam, bez noćenja, za rođendane, žurke i druženja. Dvorište sa bazenom prima i proslave do 70–80 osoba, uz mogućnost postavljanja šatora i pagoda i iznajmljivanja dodatnih stolova i stolica. Dozvoljeni su muzika uživo i DJ, do 23:30. Vila je odlična i za team building i poslovna okupljanja: smeštaj, prostor za rad i druženje i sadržaji za opuštanje na jednom mestu. Privatni parking za 10 do 12 automobila je odmah uz vilu. Od Divčibara vas deli oko 40 km, a od Beograda oko sat vremena vožnje.',
    'Vila Valjevska Oaza is an estate in Degurić, right on the edge of Valjevo, made for families, big groups and companies alike. The stone-and-wood villa is surrounded by greenery, and its terraces look out over the hills around Valjevo. It has four separate apartments, each with its own bathroom, a French bed and an extra bed, so 10 to 15 people sleep there comfortably. It is rented only as a whole, so the entire estate is yours. A spacious living room with a fireplace and a billiard table, a shared kitchen and dining room for the whole group and an extra toilet make it ideal for longer get-togethers. Outside there is a free-form pool and a hot tub (in season), sun loungers, canopy beds in the shade, a fire pit, swings, a table-tennis table, an amphitheatre with seating and covered summer houses with long tables. After dark the whole garden lights up, and evenings by the pool are something special. A highlight is the glazed private café for 30 to 40 people, with heaters and a stove, used all year round – the only part of the estate where smoking is allowed. The café can also be rented on its own, without an overnight stay, for birthdays, parties and get-togethers. The garden with the pool takes parties of up to 70–80 people, with room for tents and pagodas and extra tables and chairs to rent. Live music and DJs are allowed until 11:30 pm. The villa is also ideal for team building and business events: accommodation, space to work and socialise and ways to relax, all in one place. Private parking for 10 to 12 cars is right next to the villa. Divčibare is about 40 km away, and Belgrade about an hour''s drive.',
    true, false, true,
    '14:00', '11:00', 'Degurić, Valjevo', 44.2428517, 19.8946472, false,
    E'Vila se izdaje samo cela (4 apartmana, 10–15 osoba).\nZastakljeni kafić i dvorište sa bazenom mogu se iznajmiti i za proslave bez noćenja.\nMuzika, muzika uživo i DJ dozvoljeni do 23:30.\nPušenje je dozvoljeno samo u zastakljenom kafiću, u vili nije.\nBazen i đakuzi rade u sezoni (leti).\nTeam building i poslovni događaji: od €1.150 po danu, za više od tri dana povoljnije.\nVreme dolaska i odlaska, depozit i način plaćanja po dogovoru.',
    E'The villa is rented only as a whole (4 apartments, 10–15 people).\nThe glazed café and the garden with the pool can also be rented for parties without an overnight stay.\nMusic, live music and DJs allowed until 11:30 pm.\nSmoking is allowed only in the glazed café, not in the villa.\nThe pool and hot tub are open in season (summer).\nTeam building and business events: from €1,150 a day, less for more than three days.\nArrival and departure times, deposit and payment on request.',
    E'Degurić, na obodu Valjeva\nValjevo – nekoliko minuta vožnje\nDivčibare – oko 40 km\nBeograd (Expo) – oko 80 km, oko 1 h vožnje',
    E'Degurić, on the edge of Valjevo\nValjevo – a few minutes by car\nDivčibare – about 40 km\nBelgrade (Expo) – about 80 km, about 1 h by car'
  )
  returning id into v_id;

  -- The whole villa with beds: up to 15 people, day limit 80 (info only)
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values (
    v_id, 0, 'Cela vila sa noćenjem', 15, 80, 690, 690,
    true, false, true, '14:00', '11:00',
    '[]'::jsonb, '[]'::jsonb, false
  );

  -- Party-only spaces, rented without an overnight stay
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values
  (
    v_id, 1, 'Zastakljeni kafić', 0, 40, 0, 0,
    true, false, true, '14:00', '11:00',
    '[{"max_guests": 40, "weekday_price": 460, "weekend_price": 460}]'::jsonb, '[]'::jsonb, true
  ),
  (
    v_id, 2, 'Dvorište sa bazenom za proslave', 0, 80, 0, 0,
    true, false, true, '14:00', '11:00',
    '[{"max_guests": 50, "weekday_price": 690, "weekend_price": 690},
      {"max_guests": 80, "weekday_price": 1150, "weekend_price": 1150}]'::jsonb, '[]'::jsonb, true
  );

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'pool', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'ac', 'heating', 'fireplace', 'hot_water', 'kitchen', 'fridge', 'dining_table', 'large_dining',
    'pool', 'hot_tub', 'sun_loungers', 'terrace', 'balcony', 'garden', 'gazebo', 'covered_area', 'outdoor_furniture',
    'fire_pit', 'outdoor_lighting', 'billiards', 'ping_pong', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/vila-valjevska-oaza/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 36) as n;
end
$$;
