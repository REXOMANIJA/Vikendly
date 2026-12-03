-- Vikendly 0031: "Top Hill Vista" on Tara (Zaovine, zaseok Sekulić) – added 3 Dec 2026, NOT published.
-- Details from the house's own website tophillvista.rs (read 3 Dec 2026): whole A-frame house,
-- 150 m² on two floors, up to 9 guests, 4 bedrooms (double beds + one single, plus a sofa bed),
-- 1 bathroom with shower + a separate toilet, living room with a glass wall to the forest and a
-- fireplace, kitchen with island and dining area, bar with a wine fridge, terrace and balcony with
-- a view of Tara, summer kitchen / 20 m² summer house with a built-in barbecue, WiFi, private parking,
-- coffee machine. Spa centre (sauna) is "coming soon" – not listed as an amenity until it opens.
-- Check-in 14–21 h, check-out by 11 h, at least 2 nights, pets on request with a fee, no smoking,
-- cash on arrival, children under 4 free. Meals (half or full board) from restaurant Nagramak, 250 m.
-- Prices from the site's own calendar: €190 a night on weekdays and €210 on weekends for up to
-- 4 guests, + €7 (weekdays) / €8 (weekends) per extra guest, up to 9 guests.
-- Holiday prices from the same calendar: New Year 29 Dec 2026 – 3 Jan 2027 €350 a night for up to 4
-- (+€10 per extra guest), at least 3 nights; January 6–30 2027 €270 for up to 4 (+€8), at least 2.
-- Photos: the owner's own, from tophillvista.rs, all 30 house photos (only the picture of the lit
-- logo sign was left out), in public/images/houses/top-hill-vista/01.webp … 30.webp (01 = cover).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
--
-- If a house called "Top Hill …" was already made in admin, this does NOT make a second one: it
-- replaces that house's photos with these 30, fills in the texts (description, rules, distances),
-- adds the amenities and the map pin if missing, and keeps its name, prices and capacity.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
  v_new boolean := false;
  v_desc_sr text := 'Top Hill Vista je moderna A-frame kuća na Tari, u zaseoku Sekulić u Zaovinama, na ivici Nacionalnog parka – među smrčama, sa pogledom na šumu i vrhove Tare. Cela kuća od 150 m² na dva sprata je samo vaša i prima do devet osoba: četiri spavaće sobe sa bračnim krevetima (u jednoj je i krevet za jednu osobu) i kauč na razvlačenje, kupatilo sa tuš kabinom i poseban toalet. Srce kuće je dnevna soba sa kaminom i staklenim zidom prema šumi – zimi gledate sneg, leti zelenilo. Kuhinja je potpuno opremljena, sa drvenim ostrvom i trpezarijom, a uz nju je bar sa vinskim frižiderom. Napolju su terasa i balkon sa visećom foteljom, letnja kuhinja i letnjikovac od 20 m² sa zidanim roštiljem i kompletnim priborom. Ima WiFi, aparat za kafu i privatan parking. Zaovinsko jezero i Mitrovac su na 15-ak minuta vožnje, a vidikovci nad kanjonom Drine na dvadesetak. Obroci (polupansion ili pansion) mogu se naručiti iz restorana Nagramak, 250 m od kuće. Odlična za porodice, društvo, proslave i Novu godinu.';
  v_desc_en text := 'Top Hill Vista is a modern A-frame house on Tara, in the hamlet of Sekulić in Zaovine, on the edge of the National Park – among spruce trees, looking out over the forest and the peaks of Tara. The whole 150 m² house on two floors is yours and sleeps up to nine: four bedrooms with double beds (one also has a single bed) and a sofa bed, a bathroom with a shower and a separate toilet. The heart of the house is the living room with a fireplace and a glass wall facing the forest – snow in winter, green in summer. The kitchen is fully equipped, with a wooden island and a dining area, next to a bar with a wine fridge. Outside there is a terrace, a balcony with a hanging chair, a summer kitchen and a 20 m² summer house with a built-in barbecue and full barbecue kit. There is WiFi, a coffee machine and private parking. Zaovine lake and Mitrovac are about 15 minutes by car, and the viewpoints over the Drina canyon about twenty. Meals (half or full board) can be ordered from the Nagramak restaurant, 250 m away. Great for families, groups of friends, celebrations and New Year.';
  v_rules_sr text := E'Dolazak od 14 do 21 h, odlazak do 11 h.\nNajmanje 2 noći.\nCena važi za do 4 osobe; svaka sledeća osoba 7 € (radnim danima) ili 8 € (vikendom) po noći, najviše 9 osoba.\nDeca do 4 godine ne plaćaju; krevetac za bebu do 2 godine besplatno. Pomoćni ležajevi nisu dostupni.\nKućni ljubimci na upit, uz doplatu.\nPušenje u kući nije dozvoljeno.\nProslave (rođendan, momačko ili devojačko veče) – uz dogovor sa domaćinom.\nPlaćanje gotovinom pri dolasku.\nPolupansion ili pansion na upit (restoran Nagramak, 250 m).';
  v_rules_en text := E'Arrival from 2 pm to 9 pm, departure by 11 am.\nAt least 2 nights.\nThe price is for up to 4 guests; each extra guest €7 (weekdays) or €8 (weekends) a night, up to 9 guests.\nChildren under 4 stay free; a baby cot (under 2) is free. No extra beds.\nPets on request, for a fee.\nNo smoking in the house.\nCelebrations (birthdays, stag or hen parties) – by arrangement with the host.\nCash payment on arrival.\nHalf or full board on request (Nagramak restaurant, 250 m).';
  v_near_sr text := E'Restoran Nagramak – 250 m (donosi obroke)\nRestoran Kod Bana – 1 km\nMitrovac, info centar NP Tara – 7 km (15 min)\nZaovinsko jezero – 9 km (18 min)\nVidikovac Banjska stena – 11 km (25 min)\nPerućac i reka Vrelo – 19 km (30 min)\nDrvengrad, Mokra Gora – 19 km (45 min)\nŠarganska osmica – 21 km (50 min)\nManastir Rača – 22 km (45 min)\nKaluđerske bare – 24 km (40 min)\nKućica na Drini, Bajina Bašta – 33 km (45 min)';
  v_near_en text := E'Nagramak restaurant – 250 m (delivers meals)\nKod Bana restaurant – 1 km\nMitrovac, Tara National Park info centre – 7 km (15 min)\nZaovine lake – 9 km (18 min)\nBanjska stena viewpoint – 11 km (25 min)\nPerućac and the Vrelo river – 19 km (30 min)\nDrvengrad, Mokra Gora – 19 km (45 min)\nŠargan Eight railway – 21 km (50 min)\nRača monastery – 22 km (45 min)\nKaluđerske bare – 24 km (40 min)\nHouse on the Drina, Bajina Bašta – 33 km (45 min)';
begin
  -- Already in the database? (made by this migration, or by hand in admin)
  select id into v_id from public.houses
  where slug = 'top-hill-vista' or name ilike 'top hill%'
  order by (slug = 'top-hill-vista') desc, created_at
  limit 1;

  if v_id is null then
    v_new := true;
    insert into public.houses (
      slug, name, destination_id, capacity, bedrooms, bathrooms,
      weekday_price, weekend_price, min_nights,
      description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
      check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
    ) values (
      'top-hill-vista', 'Top Hill Vista', 'tara', 9, 4, 1,
      225, 250, 2,
      v_desc_sr, v_desc_en, true, true, false,
      '14:00', '11:00', 'Sekulić 209B, 31250 Zaovine, Bajina Bašta', 43.89364, 19.44103, false,
      v_rules_sr, v_rules_en, v_near_sr, v_near_en
    )
    returning id into v_id;

    -- Smaller groups: €190 / €210 for up to 4, then +€7 / +€8 per guest (9 guests = the house price above)
    insert into public.house_price_tiers (house_id, max_guests, weekday_price, weekend_price)
    select v_id, g, 190 + (g - 4) * 7, 210 + (g - 4) * 8 from generate_series(4, 8) as g;
  else
    -- A house made by hand: new texts and pin, keep its name, prices and capacity
    update public.houses set
      description_sr = v_desc_sr,
      description_en = v_desc_en,
      rules_sr = v_rules_sr,
      rules_en = v_rules_en,
      nearby_sr = v_near_sr,
      nearby_en = v_near_en,
      lat = coalesce(lat, 43.89364),
      lng = coalesce(lng, 19.44103),
      address = coalesce(nullif(address, ''), 'Sekulić 209B, 31250 Zaovine, Bajina Bašta')
    where id = v_id;
  end if;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'family', 'party']) as c
  where exists (select 1 from public.categories where id = c)
  on conflict do nothing;

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'smart_tv', 'hot_water', 'heating', 'fireplace',
    'kitchen', 'fridge', 'coffee_machine', 'cookware', 'dining_table',
    'terrace', 'balcony', 'hammock', 'gazebo', 'covered_area', 'outdoor_furniture', 'outdoor_lighting',
    'bbq', 'summer_kitchen', 'crib', 'mountain_view', 'forest_view', 'hiking_trails',
    'parking', 'homemade_food'
  ]) as a
  where exists (select 1 from public.amenities where id = a)
  on conflict do nothing;

  -- Holiday prices from the site's calendar (only if the house has none yet)
  if not exists (select 1 from public.house_special_prices where house_id = v_id) then
    insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price, min_nights)
    values
      (v_id, null, 'Nova godina – cena za do 4 osobe, +10 € po osobi više', '2026-12-29', '2027-01-02', 350, 3),
      (v_id, null, 'Januar – cena za do 4 osobe, +8 € po osobi više', '2027-01-06', '2027-01-29', 270, 2);
  end if;

  -- All 30 photos (replaces any photos the house had)
  delete from public.house_photos where house_id = v_id;
  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/top-hill-vista/%s.webp', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 30) as n;

  raise notice 'Top Hill Vista: % (house id %)', case when v_new then 'new house added' else 'existing house updated' end, v_id;
end
$$;
