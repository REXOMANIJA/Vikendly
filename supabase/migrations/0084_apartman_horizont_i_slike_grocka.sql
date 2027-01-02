-- Vikendly 0084: "Apartman Horizont" on Divčibare and new photos for Naša kuća Grocka – written 2 Jan 2027.
--
-- 1) Apartman Horizont, Divčibare – NOT published. From the owner on WhatsApp (23 and 30 Dec 2026): 42 m², living room,
--    bedroom, kitchen, bathroom, terrace facing the ski slope, parking, 3rd floor with a lift, max 4 people,
--    minimum 2 nights, check-in 15–18 h, check-out 8–10 h, deposit €50 in cash, no smoking, no parties, pets by
--    agreement and for an extra charge, quiet 20–07 h. Registered ("kategorisan").
--    Price: €80 a night; in January €100, "can be agreed depending on nights and people" (owner's prices).
--    €80 outside January is our reading of two messages – the owner still has to confirm it.
--    Pin: the building in the owner's photos has the sign "Kota 992" (OpenStreetMap). Equipment: seen in the photos.
--    Not known: Wi-Fi.
-- 2) Naša kuća Grocka – 11 new photos from the owner (1 Jan 2027), placed after the first three.
--
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Photos are live only after upload. Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'apartman-horizont-divcibare') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'apartman-horizont-divcibare', 'Apartman Horizont', 'divcibare', 4, 1, 1,
    80, 80, 2,
    E'Apartman Horizont nalazi se na Divčibarama, na trećem spratu novije zgrade sa liftom. Sa terase se pruža pogled na ski stazu i borovu šumu.\n\nApartman ima 42 m²: dnevnu sobu sa velikom garniturom i televizorom, kuhinju sa stolom za ručavanje, spavaću sobu sa bračnim krevetom i kupatilo sa tušem. Može da primi najviše 4 osobe.\n\nU dnevnoj sobi je klima-uređaj, a uz zgradu je parking. Apartman je kategorisan i svi gosti se prijavljuju.',
    E'Apartman Horizont is in Divčibare, on the third floor of a newer building with a lift. The terrace looks out over the ski slope and the pine forest.\n\nThe apartment has 42 m²: a living room with a large sofa and a TV, a kitchen with a dining table, a bedroom with a double bed and a bathroom with a shower. It takes up to 4 people.\n\nThere is air conditioning in the living room and parking by the building. The apartment is officially registered, and all guests are registered on arrival.',
    false, true, false,
    '15:00', '10:00', 'Divčibare', 44.1129112, 19.9918346, false,
    E'Prijava od 15 do 18 h, odjava od 8 do 10 h.\nDepozit za slučaj štete: 50 €, u gotovini po dolasku, vraća se na dan odjave.\nKućni ljubimci po dogovoru, uz doplatu.\nTišina od 20 do 7 h.\nCena može da se dogovori u zavisnosti od broja noći i osoba.',
    E'Check-in from 3 pm to 6 pm, check-out from 8 am to 10 am.\nDamage deposit: €50, in cash on arrival, returned on the day of check-out.\nPets by agreement, for an extra charge.\nQuiet hours from 8 pm to 7 am.\nThe price can be agreed depending on the number of nights and people.',
    E'Ski staza – vidi se sa terase',
    E'Ski slope – seen from the terrace'
  )
  returning id into v_id;

  -- January 2027, per night
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
  values (v_id, null, 'Januar', '2027-01-01', '2027-01-31', 100);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['apartment', 'mountain']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'hot_water', 'bed_linen', 'wardrobe', 'heating', 'ac', 'kitchen', 'fridge', 'stove', 'microwave',
    'cookware', 'dining_table', 'terrace', 'outdoor_furniture', 'parking', 'elevator', 'near_ski', 'forest_view'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/apartman-horizont-divcibare/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 15) as n;
end
$$;

-- Naša kuća Grocka: 11 new photos after the first three
do $$
declare
  v_id uuid;
begin
  select id into v_id from public.houses where slug = 'nasa-kuca-grocka';
  if v_id is null or exists (
    select 1 from public.house_photos where house_id = v_id and url like '/images/houses/nasa-kuca-grocka/%'
  ) then
    return;
  end if;

  update public.house_photos set sort_order = sort_order + 11 where house_id = v_id and sort_order >= 3;

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/nasa-kuca-grocka/%s.jpg', lpad(n::text, 2, '0')), n + 2
    from generate_series(1, 11) as n;
end
$$;
