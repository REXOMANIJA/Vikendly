-- Vikendly 0038: new complex "Naše Brdo Ivanjica" (Seosko turističko domaćinstvo Bešević), Sveštica near
-- Ivanjica – added 10 Dec 2026, NOT published. Not the same place as the house "Nase Brdo Guča" (Čačak).
-- Details from their site nasebrdo.rs (owner said to use the site's text and photos, 10 Dec 2026):
-- 7 log cabins of 60 m², each rented whole: living room with a sofa bed, tea kitchen with a fridge (no stove),
-- bathroom with a shower downstairs, upstairs a bedroom with a double bed and one with two single beds,
-- Wi-Fi, cable TV, terrace. Price €60 per day per cabin (listing says 4 people; cabin pages say 5 with the
-- sofa bed – confirm with the owner). At about 700 m, 2 km from the centre of Ivanjica, view over the town.
-- Outdoor pool 10 × 5 m (150 cm deep) with a hot tub, restaurant "Naša krčma", bar, playground with a
-- children's zip line, private parking. Arrival 14–20 h, departure by 10 h. No pets. Cot and high chair on request.
-- Photos: from nasebrdo.rs, in public/images/houses/nase-brdo-ivanjica/01.jpg … 27.jpg (01 = cover), none with people.
-- Map pin: centre of the village Sveštica (OpenStreetMap) – the team should move it to the complex in admin.
-- Uses the destination "Golija" from 0037 (falls back to creating it if 0037 has not run).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'golija', 'golija', 'Golija', 'SR', 13, '/images/houses/vila-avramovic/03.jpg'
where not exists (select 1 from public.destinations where id = 'golija');

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'nase-brdo-ivanjica') then
    return;
  end if;

  -- House fields follow the units (as admin's save does): 7 cabins × 4 = 28 people, €60 a cabin
  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'nase-brdo-ivanjica', 'Naše Brdo Ivanjica', 'golija', 28, 14, 7,
    60, 60, 1,
    'Naše Brdo je seosko turističko domaćinstvo porodice Bešević, na brdu iznad Ivanjice, na oko 700 metara nadmorske visine i samo dva kilometra od centra grada. Okruženo je Golijom, Mučnjem i Javorom, a iz svake brvnare se pruža pogled na Ivanjicu i okolna brda. Kompleks čini sedam drvenih brvnara od po 60 m², koje se iznajmljuju cele. U prizemlju svake je dnevna soba sa kaučem na razvlačenje, trpezarija sa malom čajnom kuhinjom i frižiderom i kupatilo sa tuš kabinom, a na spratu dve spavaće sobe – jedna sa bračnim krevetom, druga sa dva odvojena kreveta. Tu su brz Wi-Fi, kablovska televizija i terasa. Usred kompleksa je otvoreni bazen 10 × 5 metara sa hidromasažnom kadom i ležaljkama, restoran „Naša krčma” sa domaćom kuhinjom i panoramskim pogledom, bar i igralište sa dečjim zip lajnom. Parking je u okviru kompleksa. Idealno za porodice sa decom i za veća društva koja žele više brvnara jednu do druge.',
    'Naše Brdo is the Bešević family''s rural guest farm on a hill above Ivanjica, at about 700 metres and just two kilometres from the town centre. It is surrounded by the Golija, Mučanj and Javor mountains, and every cabin looks out over Ivanjica and the hills around it. The complex has seven 60 m² wooden log cabins, each rented as a whole. On the ground floor there is a living room with a sofa bed, a dining area with a small tea kitchen and a fridge, and a bathroom with a shower; upstairs there are two bedrooms – one with a double bed, the other with two single beds. There is fast Wi-Fi, cable TV and a terrace. In the middle of the complex there is a 10 × 5 metre outdoor pool with a hot tub and sun loungers, the restaurant "Naša krčma" serving homemade food with a panoramic view, a bar and a playground with a children''s zip line. Parking is inside the complex. Ideal for families with children and for larger groups who want several cabins side by side.',
    false, false, false,
    '14:00', '10:00', 'Sveštica bb, 32250 Ivanjica', 43.5927083, 20.2345428, false,
    E'Cena je za celu brvnaru po noći.\nDolazak od 14 do 20 h, odlazak do 10 h.\nKućni ljubimci nisu dozvoljeni.\nKrevetac i stolica za hranjenje beba – na zahtev, javite unapred.\nBrvnare imaju čajnu kuhinju (bez šporeta); hrana u restoranu „Naša krčma” uz doplatu.\nIzleti po Ivanjici i okolini mogu da se dogovore unapred.',
    E'The price is for the whole cabin per night.\nArrival from 2 pm to 8 pm, departure by 10 am.\nNo pets.\nBaby cot and high chair on request – let the hosts know in advance.\nThe cabins have a tea kitchen (no stove); meals in the restaurant "Naša krčma" at extra cost.\nTrips around Ivanjica can be arranged in advance.',
    E'Centar Ivanjice – 2 km\nPark prirode Golija, Mučanj i Javor\nReka Moravica\nHadži-Prodanova pećina',
    E'Ivanjica town centre – 2 km\nGolija Nature Park, Mučanj and Javor mountains\nThe Moravica river\nHadži-Prodan''s Cave'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, n - 1, format('Brvnara %s', n), 4, 60, 60, false, false, false, '14:00', '10:00'
  from generate_series(1, 7) as n;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'pool', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'towels', 'bed_linen', 'kitchenette', 'fridge', 'dining_table',
    'large_dining', 'pool', 'hot_tub', 'sun_loungers', 'terrace', 'garden', 'covered_area',
    'outdoor_furniture', 'playground', 'crib', 'high_chair', 'mountain_view', 'city_view',
    'forest_view', 'parking', 'homemade_food'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/nase-brdo-ivanjica/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 27) as n;
end
$$;
