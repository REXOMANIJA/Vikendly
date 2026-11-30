-- Vikendly 0028: new house "Vila Ami" in Kremna (near Mokra Gora) – added 30 Nov 2026, NOT published.
-- Details from its Booking.com page (kremanska-oaza): 75 m², 2 bedrooms (1 double + 1 single,
-- 2 singles = 5 people), 1 bathroom, fireplace, kitchen, washing machine, balcony, terrace,
-- garden, barbecue and outdoor fireplace, views of the mountain and the river; rated 9.8 (51 reviews).
-- Prices: Booking.com, free-cancellation price for a weekend in December, per night:
-- 5 people €54, up to 3 €46, up to 2 €38 – confirm them with the owner and correct in admin.
-- Photos: the owner's own, from the Booking.com page (owner agreed, 30 Nov 2026), in
-- public/images/houses/vila-ami-kremna/01.jpg … 15.jpg (01 = cover).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'vila-ami-kremna') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'vila-ami-kremna', 'Vila Ami', 'mokra-gora', 5, 2, 1,
    54, 54, 1,
    'Topla kuća od 75 m² u mirnoj ulici u Kremni, na obroncima Tare, sa pogledom na planinu i reku. Ima dve spavaće sobe – u jednoj bračni i jedan francuski krevet, u drugoj dva kreveta – pa je za do pet osoba. Dnevna soba ima kamin, a kuhinja šporet sa rernom, frižider, aparat za kafu i toster; tu je i mašina za veš. Ispred kuće su terasa i balkon, a u dvorištu roštilj, ognjište i sto za obedovanje napolju. Domaćini su stariji bračni par, a gosti posebno hvale njihovu ljubaznost, čistoću i mir. Odlično polazište za Mokru Goru, Drvengrad i Šargansku osmicu.',
    'A warm 75 m² house on a quiet street in Kremna, on the slopes of Tara, with a view of the mountain and the river. It has two bedrooms – one with a double and a single bed, the other with two single beds – so it sleeps up to five. The living room has a fireplace, and the kitchen has a stove with an oven, a fridge, a coffee machine and a toaster; there is also a washing machine. In front of the house there are a terrace and a balcony, and in the garden a barbecue, a fire pit and a table for eating outside. The hosts are an older couple, and guests especially praise their kindness, the cleanliness and the peace. A great base for Mokra Gora, Drvengrad and the Šargan Eight railway.',
    false, false, false,
    '14:00', '11:00', 'Miloje Bešlića, Kremna', 43.846539, 19.568155, false,
    E'Dolazak od 14 do 22 h – javite domaćinima unapred kada stižete.\nOdlazak do 11 h.\nBez žurki i proslava.\nKućni ljubimci nisu dozvoljeni.\nPlaćanje samo gotovinom.',
    E'Arrival from 2 pm to 10 pm – let the hosts know in advance when you arrive.\nDeparture by 11 am.\nNo parties or celebrations.\nNo pets.\nCash payment only.',
    E'Železnička stanica Šargan-Vitasi (Šarganska osmica) – 3,4 km\nMokra Gora i Drvengrad – oko 10 minuta kolima\nNacionalni park Tara – kuća je na njenim obroncima',
    E'Šargan-Vitasi railway station (Šargan Eight) – 3.4 km\nMokra Gora and Drvengrad – about 10 minutes by car\nTara National Park – the house is on its slopes'
  )
  returning id into v_id;

  -- Smaller groups pay less (per night)
  insert into public.house_price_tiers (house_id, max_guests, weekday_price, weekend_price)
  values (v_id, 2, 38, 38), (v_id, 3, 46, 46);

  insert into public.house_categories (house_id, category_id)
  values (v_id, 'mountain'), (v_id, 'family');

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'fireplace', 'kitchen', 'oven', 'fridge', 'coffee_machine', 'kettle', 'toaster',
    'washer', 'towels', 'bed_linen', 'hair_dryer', 'iron', 'high_chair', 'balcony', 'terrace',
    'garden', 'outdoor_furniture', 'bbq', 'fire_pit', 'mountain_view', 'river_view', 'parking',
    'private_entrance', 'gazebo'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/vila-ami-kremna/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 15) as n;
end
$$;
