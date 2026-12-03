-- Vikendly 0029: new house "Premećki konak" in Premeća near Čačak – added 3 Dec 2026, NOT published.
-- Details from the owner (text sent 3 Dec 2026) and its Booking.com page (premecki-konak):
-- whole house for up to 5, 2 bedrooms with double beds + sofa in the living room, kitchen, bathroom,
-- Wi-Fi, 2 TVs, air conditioning, 36 m² covered terrace with a hot tub, seasonal outdoor pool,
-- barbecue, the Petnica stream runs through the yard. Categorised with 4 stars.
-- Prices from the owner: €70 per night on weekdays, €90 on weekends (Friday and Saturday nights).
-- New Year offer from the owner: €360 for 30 Dec 2026 – 3 Jan 2027 (4 nights, = €90 a night),
-- arrival from 10 h, departure by 15 h.
-- Photos: from the Booking.com page (owner said to use his photos), in
-- public/images/houses/premecki-konak/01.jpg … 18.jpg (01 = cover). Photos with people, map
-- screenshots and logo pictures were left out.
-- Also adds the destination "Čačak" (a house photo as its picture until the team adds a better one).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'cacak', 'cacak', 'Čačak', 'SR', 12, '/images/houses/premecki-konak/04.jpg'
where not exists (select 1 from public.destinations where id = 'cacak');

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'premecki-konak') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'premecki-konak', 'Premećki konak', 'cacak', 5, 2, 1,
    70, 90, 1,
    'Premećki konak je u selu Premeća, na obroncima Jelice, između Čačka i Kraljeva. Kuća je okružena zelenilom, a kroz dvorište protiče rečica Petnica – žubor vode, cvrkut ptica i blizina šume daju ovom mestu poseban mir. Gostima je na raspolaganju cela kuća, bez drugih gostiju na imanju. Kategorisana je sa četiri zvezdice i prima do pet osoba: ima dve spavaće sobe sa francuskim ležajevima, dnevni boravak sa kaučem, opremljenu kuhinju i kupatilo. Tu su Wi-Fi, dva televizora i klima. Velika natkrivena terasa od 36 m² sa đakuzijem namenjena je zajedničkim obrocima i odmoru, a leti je u dvorištu i bazen. Ima i roštilj i parking u dvorištu. Idealno za porodice.',
    'Premećki konak is in the village of Premeća, on the slopes of Jelica mountain, between Čačak and Kraljevo. The house is surrounded by greenery and the little Petnica stream runs through the yard – the sound of water, birdsong and the nearby forest make it a truly peaceful place. Guests have the whole house to themselves, with no other guests on the property. It is rated four stars and sleeps up to five: two bedrooms with double beds, a living room with a sofa, a fully equipped kitchen and a bathroom. There is Wi-Fi, two TVs and air conditioning. The large 36 m² covered terrace with a hot tub is made for shared meals and relaxing, and in summer there is a pool in the yard. There is also a barbecue and parking in the yard. Ideal for families.',
    false, true, false,
    '15:00', '11:00', 'Selo Premeća, Čačak', 43.766161, 20.437213, false,
    E'Dolazak od 15 do 18 h – javite domaćinu unapred kada stižete.\nOdlazak do 11 h.\nBez žurki i proslava (ni momačkih ni devojačkih večeri).\nKućni ljubimci su dozvoljeni uz najavu, bez doplate.\nPušenje u kući nije dozvoljeno.\nPlaćanje gotovinom.',
    E'Arrival from 3 pm to 6 pm – let the host know in advance when you arrive.\nDeparture by 11 am.\nNo parties or celebrations (no stag or hen parties).\nPets are welcome on request, free of charge.\nNo smoking in the house.\nCash payment.',
    E'Rečica Petnica – teče kroz dvorište\nČačak i Kraljevo – kuća je između njih, na obroncima Jelice\nAerodrom Morava (Lađevci) – 19 km',
    E'The Petnica stream – runs through the yard\nČačak and Kraljevo – the house is between them, on the slopes of Jelica\nMorava Airport (Lađevci) – 19 km'
  )
  returning id into v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['family', 'pool']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'ac', 'kitchen', 'fridge', 'dining_table', 'washer', 'hot_water', 'towels',
    'bed_linen', 'crib', 'hot_tub', 'pool', 'terrace', 'covered_area', 'garden', 'outdoor_furniture',
    'bbq', 'fenced_yard', 'river_access', 'forest_view', 'secluded', 'bikes', 'parking',
    'private_entrance'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  -- New Year: €360 for 4 nights (30 Dec – 2 Jan nights, leaving 3 Jan) = €90 a night, at least 4 nights
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price, min_nights)
  values (v_id, null, 'Nova godina – dolazak od 10 h, odlazak do 15 h', '2026-12-30', '2027-01-02', 90, 4);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/premecki-konak/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 18) as n;
end
$$;
